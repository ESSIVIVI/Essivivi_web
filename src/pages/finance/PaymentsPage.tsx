import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { adminApi, type Payment } from "@/api/admin";
import { Badge, ListPage, type Tone } from "@/components/list";
import { Alert, Button } from "@/components/ui";
import { formatDateTime, formatPrice } from "@/lib/format";
import { RejectDialog } from "./MoneyDialogs";

const STATUS: Record<Payment["status"], [string, Tone]> = { en_attente: ["À vérifier", "amber"], confirme: ["Confirmé", "green"], rejete: ["Rejeté", "red"] };

export default function PaymentsPage() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["payments"], queryFn: ({ signal }) => adminApi.payments(signal), refetchInterval: 30_000 });
  const [rejected, setRejected] = useState<number | null>(null);
  const confirm = useMutation({ mutationFn: adminApi.confirmPayment, onSuccess: () => void client.invalidateQueries() });

  return (
    <div className="space-y-4">
      {confirm.isError && <Alert>{confirm.error.message}</Alert>}
      <ListPage
        title="Paiements"
        subtitle="Vérifiez la référence, puis confirmez ou rejetez chaque versement."
        query={query}
        rowKey={(p) => p.id}
        searchText={(p) => `${p.client_name} ${p.reference} ${p.sale_id}`}
        filters={Object.entries(STATUS).map(([value, [label]]) => ({ value, label, match: (p: Payment) => p.status === value }))}
        columns={[
          { header: "Client", cell: (p) => <><span className="font-bold">{p.client_name}</span><br /><span className="text-slate-500">Vente n° {p.sale_id}</span></> },
          { header: "Date", cell: (p) => formatDateTime(p.created_at) },
          { header: "Mode", cell: (p) => <>{p.method === "especes" ? "Espèces" : "Mobile Money"}<br /><span className="text-slate-500">{p.reference}</span></> },
          { header: "Montant", right: true, cell: (p) => formatPrice(p.amount) },
          { header: "Statut", cell: (p) => <Badge tone={STATUS[p.status][1]}>{STATUS[p.status][0]}</Badge> },
          {
            header: "Actions",
            right: true,
            cell: (p) =>
              p.status === "en_attente" && (
                <div className="flex justify-end gap-2">
                  <Button loading={confirm.isPending && confirm.variables === p.id} onClick={() => confirm.mutate(p.id)}>Confirmer</Button>
                  <Button variant="secondary" onClick={() => setRejected(p.id)}>Rejeter</Button>
                </div>
              ),
          },
        ]}
      />
      {rejected !== null && <RejectDialog paymentId={rejected} onClose={() => setRejected(null)} />}
    </div>
  );
}
