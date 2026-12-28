import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { adminApi, type Credit } from "@/api/admin";
import { Badge, ListPage } from "@/components/list";
import { Button } from "@/components/ui";
import { formatPrice } from "@/lib/format";
import { PaymentDialog } from "./MoneyDialogs";

const today = () => new Date().toISOString().slice(0, 10);
const overdue = (credit: Credit) => credit.credit_due_date !== null && credit.credit_due_date < today();

export default function CreditsPage() {
  const query = useQuery({ queryKey: ["credits"], queryFn: ({ signal }) => adminApi.credits(signal) });
  const [paying, setPaying] = useState<Credit | null>(null);
  return (
    <>
      <ListPage
        title="Crédits"
        subtitle="Ventes à crédit non soldées."
        query={query}
        rowKey={(c) => c.id}
        searchText={(c) => `${c.client_name} ${c.id}`}
        filters={[{ value: "retard", label: "En retard", match: overdue }]}
        columns={[
          { header: "Client", cell: (c) => <><span className="font-bold">{c.client_name}</span><br /><span className="text-slate-500">Vente n° {c.id}</span></> },
          { header: "Échéance", cell: (c) => (c.credit_due_date ? <>{new Date(c.credit_due_date).toLocaleDateString("fr-FR")} {overdue(c) && <Badge tone="red">En retard</Badge>}</> : "—") },
          { header: "Total", right: true, cell: (c) => formatPrice(c.total) },
          { header: "Reste", right: true, cell: (c) => <span className="font-bold">{formatPrice(c.remaining)}</span> },
          { header: "Action", right: true, cell: (c) => <Button variant="secondary" onClick={() => setPaying(c)}>Versement</Button> },
        ]}
      />
      {paying && <PaymentDialog saleId={paying.id} remaining={paying.remaining} onClose={() => setPaying(null)} />}
    </>
  );
}
