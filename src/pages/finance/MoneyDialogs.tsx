import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, type ReactNode, useState } from "react";
import { adminApi, type PayMethod } from "@/api/admin";
import { drinksApi } from "@/api/catalog";
import { operationsApi } from "@/api/operations";
import { Modal } from "@/components/Modal";
import { Alert, Button, Field, Select } from "@/components/ui";
import { formatPrice } from "@/lib/format";

/** Formulaire en fenêtre : envoi, erreur du serveur, rafraîchissement des listes puis fermeture. */
function FormDialog({ title, submitLabel, onClose, send, children }: { title: string; submitLabel: string; onClose: () => void; send: () => Promise<unknown>; children: ReactNode }) {
  const client = useQueryClient();
  const action = useMutation({
    mutationFn: send,
    onSuccess: () => {
      void client.invalidateQueries();
      onClose();
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    action.mutate();
  };
  return (
    <Modal open title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {action.isError && <Alert>{action.error.message === "stock_insuffisant" ? "Stock insuffisant pour cette vente." : action.error.message}</Alert>}
        {children}
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>Annuler</Button>
          <Button type="submit" className="flex-1" loading={action.isPending}>{submitLabel}</Button>
        </div>
      </form>
    </Modal>
  );
}

function MethodFields({ method, setMethod, reference, setReference }: { method: PayMethod; setMethod: (m: PayMethod) => void; reference: string; setReference: (r: string) => void }) {
  return (
    <>
      <Select label="Mode de paiement" value={method} onChange={(e) => setMethod(e.target.value as PayMethod)}>
        <option value="especes">Espèces</option>
        <option value="mobile_money">Mobile Money</option>
      </Select>
      {method === "mobile_money" && <Field label="Référence de la transaction" value={reference} onChange={(e) => setReference(e.target.value)} />}
    </>
  );
}

export function DirectSaleDialog({ onClose }: { onClose: () => void }) {
  const drinks = useQuery({ queryKey: ["drinks", ""], queryFn: ({ signal }) => drinksApi.list(undefined, signal) });
  const clients = useQuery({ queryKey: ["clients"], queryFn: ({ signal }) => operationsApi.clients(signal) });
  const [phone, setPhone] = useState("");
  const [lines, setLines] = useState([{ drink: "", quantity: "1" }]);
  const [method, setMethod] = useState<PayMethod>("especes");
  const [reference, setReference] = useState("");
  const total = lines.reduce((sum, line) => sum + Number(drinks.data?.find((d) => d.id === Number(line.drink))?.price ?? 0) * Number(line.quantity), 0);
  const update = (index: number, patch: Partial<(typeof lines)[number]>) => setLines(lines.map((line, i) => (i === index ? { ...line, ...patch } : line)));

  return (
    <FormDialog
      title="Nouvelle vente directe"
      submitLabel="Enregistrer"
      onClose={onClose}
      send={() =>
        adminApi.directSale({
          client_phone: phone,
          items: lines.map((line) => ({ drink_id: Number(line.drink), quantity: Number(line.quantity) })),
          payment_method: method,
          payment_reference: reference,
        })
      }
    >
      <Select label="Client" value={phone} onChange={(e) => setPhone(e.target.value)} required>
        <option value="">Choisir un client…</option>
        {clients.data?.filter((c) => c.user.phone).map((c) => (
          <option key={c.id} value={c.user.phone!}>{c.business_name} · {c.user.phone}</option>
        ))}
      </Select>
      {lines.map((line, index) => (
        <div key={index} className="grid grid-cols-[1fr_5rem_auto] items-end gap-2">
          <Select label={`Boisson ${index + 1}`} value={line.drink} onChange={(e) => update(index, { drink: e.target.value })} required>
            <option value="">Choisir…</option>
            {drinks.data?.filter((d) => d.is_available).map((d) => (
              <option key={d.id} value={d.id} disabled={lines.some((other, i) => i !== index && other.drink === String(d.id))}>
                {d.name} ({d.stock_quantity})
              </option>
            ))}
          </Select>
          <Field label="Qté" type="number" min={1} value={line.quantity} onChange={(e) => update(index, { quantity: e.target.value })} required />
          <Button variant="secondary" aria-label={`Retirer la boisson ${index + 1}`} disabled={lines.length === 1} onClick={() => setLines(lines.filter((_, i) => i !== index))}>×</Button>
        </div>
      ))}
      <Button variant="ghost" onClick={() => setLines([...lines, { drink: "", quantity: "1" }])}>+ Ajouter une boisson</Button>
      <MethodFields method={method} setMethod={setMethod} reference={reference} setReference={setReference} />
      <p className="flex justify-between text-lg font-extrabold"><span>Total</span><span>{formatPrice(total)}</span></p>
    </FormDialog>
  );
}

export function PaymentDialog({ saleId, remaining, onClose }: { saleId: number; remaining: string; onClose: () => void }) {
  const [amount, setAmount] = useState(String(Number(remaining)));
  const [method, setMethod] = useState<PayMethod>("especes");
  const [reference, setReference] = useState("");
  return (
    <FormDialog title={`Versement · vente n° ${saleId}`} submitLabel="Enregistrer" onClose={onClose} send={() => adminApi.recordPayment(saleId, { amount, method, reference })}>
      <Field label="Montant (F CFA)" type="number" min={1} max={Number(remaining)} value={amount} onChange={(e) => setAmount(e.target.value)} hint={`Reste à payer : ${formatPrice(remaining)}. À confirmer ensuite dans Paiements.`} required />
      <MethodFields method={method} setMethod={setMethod} reference={reference} setReference={setReference} />
    </FormDialog>
  );
}

export function CreditDialog({ saleId, onClose }: { saleId: number; onClose: () => void }) {
  const [upfront, setUpfront] = useState("0");
  const [due, setDue] = useState("");
  const [note, setNote] = useState("");
  return (
    <FormDialog title={`Crédit · vente n° ${saleId}`} submitLabel="Accorder le crédit" onClose={onClose} send={() => adminApi.grantCredit(saleId, { note, due_date: due || null, upfront_required: upfront || null })}>
      <Field label="Part à payer avant livraison (F CFA)" type="number" min={0} value={upfront} onChange={(e) => setUpfront(e.target.value)} hint="0 : aucun acompte." />
      <Field label="Échéance" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
      <Field label="Note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
    </FormDialog>
  );
}

export function RejectDialog({ paymentId, onClose }: { paymentId: number; onClose: () => void }) {
  const [reason, setReason] = useState("");
  return (
    <FormDialog title="Rejeter le paiement" submitLabel="Rejeter" onClose={onClose} send={() => adminApi.rejectPayment(paymentId, reason.trim())}>
      <Field label="Motif" value={reason} onChange={(e) => setReason(e.target.value)} minLength={3} maxLength={500} required />
    </FormDialog>
  );
}
