import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { operationsApi, type Sale } from "@/api/operations";
import { Modal } from "@/components/Modal";
import { Alert, Button, Field, Select } from "@/components/ui";
import { formatDateTime, formatPrice } from "@/lib/format";
import { PaymentBadge, StatusBadge } from "./labels";

function Actions({ order, onDone }: { order: Sale; onDone: (order: Sale) => void }) {
  const client = useQueryClient();
  const [agentId, setAgentId] = useState("");
  const [reason, setReason] = useState("");
  const agents = useQuery({ queryKey: ["agents"], queryFn: ({ signal }) => operationsApi.agents(signal), enabled: order.status === "payee" });
  const action = useMutation({
    mutationFn: () => (order.status === "payee" ? operationsApi.assign(order.id, Number(agentId) || undefined) : operationsApi.forceDeliver(order.id, reason.trim())),
    onSuccess: (updated) => {
      void client.invalidateQueries({ queryKey: ["orders"] });
      void client.invalidateQueries({ queryKey: ["agents"] });
      onDone(updated);
    },
  });

  if (order.status !== "payee" && order.status !== "acceptee") return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    action.mutate();
  };

  return (
    <form onSubmit={submit} className="space-y-3 border-t border-slate-100 pt-4">
      {action.isError && <Alert>{action.error.message}</Alert>}
      {order.status === "payee" ? (
        <>
          <Select label="Livreur" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
            <option value="">Choix automatique</option>
            {agents.data
              ?.filter((agent) => agent.user.is_active && agent.availability === "dispo")
              .map((agent) => (
                <option key={agent.user_id} value={agent.user_id}>
                  {agent.user.full_name} {agent.zone && `(${agent.zone})`}
                </option>
              ))}
          </Select>
          <Button type="submit" loading={action.isPending} className="w-full">Attribuer la livraison</Button>
        </>
      ) : (
        <>
          <Field label="Motif de la validation forcée" hint="5 caractères minimum. L'action est tracée." value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
          <Button type="submit" variant="danger" loading={action.isPending} disabled={reason.trim().length < 5} className="w-full">
            Forcer la validation
          </Button>
        </>
      )}
    </form>
  );
}

export function OrderDialog({ order, onClose, onChange }: { order: Sale | null; onClose: () => void; onChange: (order: Sale) => void }) {
  return (
    <Modal open={order !== null} title={order ? `Commande n° ${order.id}` : ""} onClose={onClose}>
      {order && (
        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={order.status} />
            <PaymentBadge status={order.payment_status} />
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
            <dt className="text-slate-500">Client</dt><dd className="font-semibold">{order.client_name}</dd>
            <dt className="text-slate-500">Adresse</dt><dd>{order.delivery_address || "—"}</dd>
            <dt className="text-slate-500">Livreur</dt><dd>{order.agent_name ?? "Non attribué"}</dd>
            <dt className="text-slate-500">Passée le</dt><dd>{formatDateTime(order.created_at)}</dd>
            {order.delivery_code && (<><dt className="text-slate-500">Code</dt><dd className="font-mono font-bold tracking-widest">{order.delivery_code}</dd></>)}
          </dl>
          <ul className="divide-y divide-slate-100 rounded-2xl bg-brand-50/60 px-4">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 py-2.5">
                <span>{item.quantity} × {item.drink_name}</span>
                <span className="tabular-nums">{formatPrice(item.line_total)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between text-base font-extrabold"><span>Total</span><span>{formatPrice(order.total)}</span></p>
          <Actions key={order.id} order={order} onDone={onChange} />
          <Button variant="secondary" className="w-full" onClick={onClose}>Fermer</Button>
        </div>
      )}
    </Modal>
  );
}
