import { useQuery } from "@tanstack/react-query";
import { type Client, operationsApi } from "@/api/operations";
import { Badge, ListPage } from "@/components/list";

const TYPES: Record<string, string> = { bar: "Bar", restaurant: "Restaurant", cafeteria: "Cafétéria", boutique: "Boutique", autre: "Autre" };

export default function ClientsPage() {
  const query = useQuery({ queryKey: ["clients"], queryFn: ({ signal }) => operationsApi.clients(signal) });
  return (
    <ListPage
      title="Clients"
      subtitle="Établissements clients et leurs points de livraison."
      query={query}
      rowKey={(client) => client.id}
      searchText={(c) => `${c.business_name} ${c.manager_name} ${c.user.email} ${c.user.phone ?? ""} ${c.address}`}
      filters={Object.entries(TYPES).map(([value, label]) => ({ value, label, match: (c: Client) => c.establishment_type === value }))}
      columns={[
        { header: "Établissement", cell: (c) => <><span className="font-bold">{c.business_name}</span><br /><span className="text-slate-500">{c.manager_name}</span></> },
        { header: "Type", cell: (c) => <Badge tone="gray">{TYPES[c.establishment_type] ?? c.establishment_type}</Badge> },
        { header: "Contact", cell: (c) => <>{c.user.phone ?? "—"}<br /><span className="text-slate-500">{c.user.email}</span></> },
        { header: "Adresse", cell: (c) => c.address || "—" },
        { header: "Points de livraison", right: true, cell: (c) => c.delivery_points.length },
      ]}
    />
  );
}
