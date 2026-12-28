import { useQuery } from "@tanstack/react-query";
import { type Agent, operationsApi } from "@/api/operations";
import { Badge, ListPage, type Tone } from "@/components/list";
import { formatDateTime } from "@/lib/format";

const AVAILABILITY: Record<Agent["availability"], [string, Tone]> = {
  dispo: ["Disponible", "green"],
  occupe: ["Occupé", "amber"],
  hors_service: ["Hors service", "gray"],
};

export default function AgentsPage() {
  const query = useQuery({ queryKey: ["agents"], queryFn: ({ signal }) => operationsApi.agents(signal), refetchInterval: 30_000 });
  return (
    <ListPage
      title="Agents"
      subtitle="Livreurs, zones et disponibilité."
      query={query}
      rowKey={(agent) => agent.user_id}
      searchText={(a) => `${a.user.full_name} ${a.user.email} ${a.zone}`}
      filters={Object.entries(AVAILABILITY).map(([value, [label]]) => ({ value, label, match: (a: Agent) => a.availability === value }))}
      columns={[
        { header: "Agent", cell: (a) => <><span className="font-bold">{a.user.full_name}</span><br /><span className="text-slate-500">{a.user.email}</span></> },
        { header: "Téléphone", cell: (a) => a.user.phone ?? "—" },
        { header: "Zone", cell: (a) => a.zone || "—" },
        { header: "Disponibilité", cell: (a) => <Badge tone={AVAILABILITY[a.availability]?.[1] ?? "gray"}>{AVAILABILITY[a.availability]?.[0] ?? a.availability}</Badge> },
        { header: "Dernière activité", cell: (a) => (a.last_seen ? formatDateTime(a.last_seen) : "—") },
      ]}
    />
  );
}
