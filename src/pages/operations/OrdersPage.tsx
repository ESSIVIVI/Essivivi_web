import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { operationsApi, type Sale } from "@/api/operations";
import { ListPage } from "@/components/list";
import { Button } from "@/components/ui";
import { formatDateTime, formatPrice } from "@/lib/format";
import { CreditDialog } from "@/pages/finance/MoneyDialogs";
import { StatusBadge } from "./labels";
import { OrderDialog } from "./OrderDialog";

export default function OrdersPage() {
  const query = useQuery({ queryKey: ["orders"], queryFn: ({ signal }) => operationsApi.orders(signal), refetchInterval: 30_000 });
  const [selected, setSelected] = useState<Sale | null>(null);
  const [credit, setCredit] = useState<number | null>(null);

  return (
    <>
      <ListPage
        title="Commandes"
        subtitle="Suivez les livraisons et attribuez-les aux livreurs."
        query={query}
        rowKey={(order) => order.id}
        searchText={(order) => `${order.id} ${order.client_name} ${order.agent_name ?? ""} ${order.delivery_address}`}
        filters={[
          { value: "attente", label: "En attente", match: (o) => o.status === "en_attente" },
          { value: "attribuer", label: "À attribuer", match: (o) => o.status === "payee" },
          { value: "route", label: "En livraison", match: (o) => o.status === "acceptee" },
          { value: "livrees", label: "Livrées", match: (o) => o.status === "livree" },
        ]}
        columns={[
          { header: "N°", cell: (o) => <span className="font-bold">#{o.id}</span> },
          { header: "Client", cell: (o) => o.client_name },
          { header: "Date", cell: (o) => <span className="whitespace-nowrap text-slate-600">{formatDateTime(o.created_at)}</span> },
          { header: "Livreur", cell: (o) => o.agent_name ?? "—" },
          { header: "Statut", cell: (o) => <StatusBadge status={o.status} /> },
          { header: "Total", right: true, cell: (o) => formatPrice(o.total) },
          { header: "Action", right: true, cell: (o) => <div className="flex justify-end gap-2">{o.status === "en_attente" && <Button variant="ghost" onClick={() => setCredit(o.id)}>Crédit</Button>}<Button variant="secondary" aria-label={`Ouvrir la commande ${o.id}`} onClick={() => setSelected(o)}>Ouvrir</Button></div> },
        ]}
      />
      <OrderDialog order={selected} onClose={() => setSelected(null)} onChange={setSelected} />
      {credit !== null && <CreditDialog saleId={credit} onClose={() => setCredit(null)} />}
    </>
  );
}
