import { type ReactNode, useId, useState } from "react";
import { Alert, Button, Spinner } from "./ui";

const TONES = {
  green: "bg-brand-700 text-white border-ink",
  amber: "bg-white text-ink border-ink border-dashed",
  blue: "bg-brand-100 text-ink border-ink",
  red: "bg-white text-danger border-danger",
  gray: "bg-slate-100 text-ink border-ink",
} as const;

export type Tone = keyof typeof TONES;

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap border-2 ${TONES[tone]}`}>{children}</span>;
}

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  right?: boolean;
}

interface ListPageProps<T> {
  title: string;
  subtitle: string;
  action?: ReactNode;
  query: { data?: T[]; isError: boolean; error: Error | null; refetch: () => unknown };
  columns: Column<T>[];
  rowKey: (row: T) => number;
  /** Texte dans lequel la recherche s'effectue. */
  searchText: (row: T) => string;
  filters?: Array<{ value: string; label: string; match: (row: T) => boolean }>;
}

const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Page de liste commune : recherche, filtres par onglets, tableau et états (chargement, erreur, vide). */
export function ListPage<T>({ title, subtitle, action, query, columns, rowKey, searchText, filters }: ListPageProps<T>) {
  const id = useId();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const match = filters?.find((item) => item.value === filter)?.match;
  const rows = query.data?.filter((row) => (!match || match(row)) && fold(searchText(row)).includes(fold(search.trim())));

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-950">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>
        {action}
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={id} className="sr-only">Rechercher</label>
        <input
          id={id}
          type="search"
          placeholder="Rechercher…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-h-11 w-full rounded-full border-2 border-ink bg-white px-4 text-sm focus:border-brand-600 focus:outline-2 focus:outline-brand-600/30 sm:w-72"
        />
        {filters && (
          <div role="group" aria-label="Filtrer" className="flex flex-wrap gap-1.5">
            {[{ value: "", label: "Tout" }, ...filters].map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={filter === item.value}
                onClick={() => setFilter(item.value)}
                className={`min-h-9 rounded-full px-3.5 text-sm font-semibold transition-colors ${filter === item.value ? "border-2 border-ink bg-brand-700 text-white" : "border-2 border-ink bg-white hover:bg-brand-50"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {query.isError ? (
        <Alert>
          {query.error?.message} <Button variant="secondary" onClick={() => void query.refetch()}>Réessayer</Button>
        </Alert>
      ) : !rows ? (
        <div role="status" aria-label="Chargement" className="flex justify-center py-12 text-brand-700"><Spinner className="size-7" /></div>
      ) : rows.length === 0 ? (
        <p className="rounded-3xl bg-white py-12 text-center text-sm text-slate-600 shadow-card">Aucun résultat.</p>
      ) : (
        <div className="overflow-x-auto rounded-3xl bg-white shadow-card border-2 border-ink">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="border-b-2 border-ink bg-brand-100 text-xs tracking-wide uppercase">
              <tr>
                {columns.map((column) => (
                  <th key={column.header} scope="col" className={`px-5 py-3.5 ${column.right ? "text-right" : ""}`}>{column.header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={rowKey(row)} className="transition-colors hover:bg-brand-50/60">
                  {columns.map((column) => (
                    <td key={column.header} className={`px-5 py-3.5 ${column.right ? "text-right whitespace-nowrap tabular-nums" : ""}`}>{column.cell(row)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
