import { useQuery } from "@tanstack/react-query";
import { statsApi } from "@/api/stats";
import { Icon, type IconName } from "@/components/Icon";
import { Alert, Button, Card } from "@/components/ui";
import { formatPrice } from "@/lib/format";
import { lastMonths } from "./months";
import { RevenueChart } from "./RevenueChart";

const MONTHS = 6;

function Kpi({ icon, label, value, detail, hero }: { icon: IconName; label: string; value: string; detail: string; hero?: boolean }) {
  return (
    <div className={hero ? "rounded-3xl border-2 border-ink bg-brand-700 p-6 text-white shadow-card" : "rounded-3xl bg-white p-6 shadow-card border-2 border-ink"}>
      <div className="flex items-center justify-between gap-3">
        <p className={`text-sm font-semibold ${hero ? "text-white" : "text-slate-600"}`}>{label}</p>
        <span className={`grid size-9 place-items-center rounded-xl ${hero ? "border-2 border-ink bg-white text-brand-700" : "border-2 border-ink bg-brand-100"}`}>
          <Icon name={icon} />
        </span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight 2xl:text-3xl">{value}</p>
      <p className={`mt-1 text-xs ${hero ? "text-white" : "text-slate-500"}`}>{detail}</p>
    </div>
  );
}

function Best({ label, name, detail }: { label: string; name?: string; detail?: string }) {
  return (
    <li className="py-3.5 first:pt-0 last:pb-0">
      <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</p>
      <p className="mt-1 font-bold text-brand-950">{name || "Pas encore de données"}</p>
      {detail && <p className="text-sm text-slate-600">{detail}</p>}
    </li>
  );
}

/** Statistiques réservées aux rôles qui ont la permission `stats.dashboard` (admin, gestionnaire). */
export default function Dashboard() {
  const stats = useQuery({ queryKey: ["stats", "dashboard"], queryFn: ({ signal }) => statsApi.dashboard(signal) });
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS - 1), 1)).toISOString().slice(0, 10);
  const sales = useQuery({ queryKey: ["stats", "by-period", start], queryFn: ({ signal }) => statsApi.salesByPeriod(start, signal) });

  if (stats.isError)
    return (
      <Alert>
        {stats.error.message}{" "}
        <Button variant="secondary" onClick={() => void stats.refetch()}>Réessayer</Button>
      </Alert>
    );

  if (!stats.data)
    return (
      <div role="status" aria-label="Chargement des statistiques" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-36 animate-pulse rounded-3xl bg-slate-200/70" />)}
      </div>
    );

  const { revenue, sales: count, counts, best_agent, best_drink, best_delivery_point } = stats.data;
  const rate = Number(revenue.total) > 0 ? Math.round((Number(revenue.collected) / Number(revenue.total)) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi hero icon="money" label="Chiffre d'affaires" value={formatPrice(revenue.total)} detail={`${count.total} ventes, dont ${count.direct} directes`} />
        <Kpi icon="check" label="Encaissé" value={formatPrice(revenue.collected)} detail={`${rate} % du chiffre d'affaires`} />
        <Kpi icon="clock" label="Reste à encaisser" value={formatPrice(revenue.remaining)} detail="Sur l'ensemble des ventes" />
        <Kpi icon="truck" label="Livraisons" value={`${count.delivered} / ${count.deliveries}`} detail={`livrées · ${count.cancelled} ventes annulées`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="font-bold text-brand-950">Ventes des {MONTHS} derniers mois</h2>
          {sales.isError ? <div className="mt-4"><Alert>{sales.error.message}</Alert></div> : sales.data ? <RevenueChart months={lastMonths(sales.data, MONTHS)} /> : <div className="mt-4 h-56 animate-pulse rounded-2xl bg-slate-100" />}
        </Card>
        <Card>
          <h2 className="mb-4 font-bold text-brand-950">Les meilleurs</h2>
          <ul className="divide-y divide-slate-100">
            <Best label="Boisson" name={best_drink?.name} detail={best_drink ? `${best_drink.total_quantity} unités vendues` : undefined} />
            <Best label="Agent" name={best_agent?.name} detail={best_agent ? `${best_agent.deliveries} livraisons · ${formatPrice(best_agent.amount)}` : undefined} />
            <Best label="Point de livraison" name={best_delivery_point?.label} detail={best_delivery_point ? formatPrice(best_delivery_point.revenue) : undefined} />
          </ul>
          <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
            {counts.clients} clients · {counts.agents} agents actifs · {counts.drinks_available} boissons disponibles
          </p>
        </Card>
      </div>
    </div>
  );
}
