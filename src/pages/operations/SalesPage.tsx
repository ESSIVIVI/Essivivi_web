import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { operationsApi, type Sale } from "@/api/operations";
import { ListPage } from "@/components/list";
import { Button } from "@/components/ui";
import { formatDateTime, formatPrice } from "@/lib/format";
import { DirectSaleDialog, PaymentDialog } from "@/pages/finance/MoneyDialogs";
import { PaymentBadge } from "./labels";

export default function SalesPage() {
  const query = useQuery({ queryKey: ["sales"], queryFn: ({ signal }) => operationsApi.sales(signal) });
  const [creating, setCreating] = useState(false);
  const [paying, setPaying] = useState<Sale | null>(null);
  return (
    <>
    <ListPage
      action={<Button onClick={() => setCreating(true)}>Nouvelle vente</Button>}
      title="Ventes"
      subtitle="Toutes les ventes directes et livraisons."
      query={query}
      rowKey={(sale) => sale.id}
      searchText={(sale) => `${sale.id} ${sale.client_name}`}
      filters={[
        { value: "directe", label: "Directes", match: (s) => s.type === "directe" },
        { value: "livraison", label: "Livraisons", match: (s) => s.type === "livraison" },
        { value: "du", label: "Reste à payer", match: (s) => Number(s.remaining) > 0 && s.status !== "annulee" },
      ]}
      columns={[
        { header: "N°", cell: (s) => <span className="font-bold">#{s.id}</span> },
        { header: "Client", cell: (s) => s.client_name },
        { header: "Type", cell: (s) => (s.type === "directe" ? "Directe" : "Livraison") },
        { header: "Date", cell: (s) => <span className="whitespace-nowrap text-slate-600">{formatDateTime(s.created_at)}</span> },
        { header: "Paiement", cell: (s) => <PaymentBadge status={s.payment_status} /> },
        { header: "Total", right: true, cell: (s) => formatPrice(s.total) },
        { header: "Reste", right: true, cell: (s) => formatPrice(s.remaining) },
        { header: "Action", right: true, cell: (s) => Number(s.remaining) > 0 && s.status !== "annulee" && <Button variant="secondary" onClick={() => setPaying(s)}>Versement</Button> },
      ]}
    />
    {creating && <DirectSaleDialog onClose={() => setCreating(false)} />}
    {paying && <PaymentDialog saleId={paying.id} remaining={paying.remaining} onClose={() => setPaying(null)} />}
    </>
  );
}
