import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { adminApi } from "@/api/admin";
import { Alert, Button, Card, Field, Spinner } from "@/components/ui";
import { formatPrice } from "@/lib/format";

function Ranking({ title, rows }: { title: string; rows: Array<{ key: number; name: string; detail: string; amount: number | string }> }) {
  return (
    <Card>
      <h2 className="font-extrabold">{title}</h2>
      {rows.length === 0 && <p className="mt-3 text-sm text-slate-600">Aucune donnée ce mois-ci.</p>}
      <ol className="mt-3 divide-y-2 divide-slate-100">
        {rows.map((row, index) => (
          <li key={row.key} className="flex items-center gap-3 py-2.5 text-sm">
            <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-brand-100 font-extrabold">{index + 1}</span>
            <span className="min-w-0 flex-1"><span className="block truncate font-bold">{row.name}</span><span className="text-slate-600">{row.detail}</span></span>
            <span className="whitespace-nowrap tabular-nums">{formatPrice(row.amount)}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

export default function ReportsPage() {
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const query = useQuery({ queryKey: ["report", month], queryFn: ({ signal }) => adminApi.monthlyReport(month, signal), enabled: month !== "" });
  const data = query.data;
  return (
    <div className="printable space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">Rapport mensuel</h1>
        <div className="flex items-end gap-3">
          <Field label="Mois" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
          <Button variant="secondary" disabled={!data} onClick={() => window.print()}>Imprimer / PDF</Button>
        </div>
      </header>
      {query.isError && <Alert>{query.error.message}</Alert>}
      {query.isFetching && !data && <Spinner className="size-7" />}
      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Chiffre d'affaires", formatPrice(data.revenue)],
              ["Encaissé", formatPrice(data.collected)],
              ["Reste à encaisser", formatPrice(data.remaining)],
              ["Ventes", `${data.sales_count} (${data.breakdown.direct} directes, ${data.breakdown.deliveries} livraisons)`],
            ].map(([label, value]) => (
              <Card key={label}>
                <p className="text-sm font-bold text-slate-600">{label}</p>
                <p className="mt-2 text-xl font-extrabold">{value}</p>
              </Card>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Ranking title="Meilleures boissons" rows={data.top_drinks.map((d) => ({ key: d.drink_id, name: d.drink_name, detail: `${d.quantity} unités`, amount: d.amount }))} />
            <Ranking title="Meilleurs livreurs" rows={data.top_agents.map((a) => ({ key: a.agent_id, name: a.name, detail: `${a.deliveries} livraisons`, amount: a.amount }))} />
          </div>
        </>
      )}
    </div>
  );
}
