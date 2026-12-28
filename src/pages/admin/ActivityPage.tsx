import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { ListPage } from "@/components/list";
import { formatDateTime } from "@/lib/format";

export default function ActivityPage() {
  const query = useQuery({ queryKey: ["activity"], queryFn: ({ signal }) => adminApi.activity(signal) });
  return (
    <ListPage
      title="Journal d'activité"
      subtitle="Qui a fait quoi, et quand."
      query={query}
      rowKey={(a) => a.id}
      searchText={(a) => `${a.user_name ?? ""} ${a.action} ${a.entity_type}`}
      columns={[
        { header: "Date", cell: (a) => formatDateTime(a.created_at) },
        { header: "Utilisateur", cell: (a) => a.user_name ?? "Système" },
        { header: "Action", cell: (a) => <span className="font-bold">{a.action}</span> },
        { header: "Objet", cell: (a) => `${a.entity_type} ${a.entity_id ?? ""}` },
      ]}
    />
  );
}
