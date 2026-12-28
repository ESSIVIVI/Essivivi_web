import { useState } from "react";
import { formatPrice } from "@/lib/format";
import type { Month } from "./months";

const COMPACT = new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 });

/** Arrondit le haut de l'axe à une valeur lisible (1, 2 ou 5 × 10ⁿ). */
function niceMax(value: number) {
  const power = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 5, 10].find((step) => step * power >= value) ?? 10) * power;
}

export function RevenueChart({ months }: { months: Month[] }) {
  const [active, setActive] = useState<string | null>(null);
  const peak = Math.max(...months.map((m) => m.total));

  if (peak <= 0) return <p className="grid h-56 place-items-center text-sm text-slate-500">Aucune vente sur cette période.</p>;

  const max = niceMax(peak);

  return (
    <div>
      <div className="relative mt-4 h-56 pl-12">
        {[1, 0.5, 0].map((ratio) => (
          <div key={ratio} className="absolute right-0 left-12 border-t border-slate-200" style={{ bottom: `${ratio * 100}%` }}>
            <span className="absolute -left-12 w-10 -translate-y-1/2 text-right text-xs text-slate-500 tabular-nums">{COMPACT.format(max * ratio)}</span>
          </div>
        ))}
        <ul className="relative flex h-full items-end gap-2">
          {months.map((month) => (
            <li key={month.key} className="relative flex h-full flex-1 items-end justify-center">
              <button
                type="button"
                aria-label={`${month.long} : ${formatPrice(month.total)}`}
                className="group flex h-full w-full items-end justify-center focus-visible:outline-2 focus-visible:outline-brand-700"
                onPointerEnter={() => setActive(month.key)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(month.key)}
                onBlur={() => setActive(null)}
              >
                <span
                  className="w-full max-w-10 rounded-t border-2 border-b-0 border-ink bg-brand-700 transition-[height,background-color] duration-700 group-hover:bg-brand-500"
                  style={{ height: `${(month.total / max) * 100}%` }}
                />
              </button>
              {active === month.key && (
                <span role="tooltip" className="pointer-events-none absolute z-10 mb-2 rounded-lg bg-brand-950 px-3 py-2 text-center text-xs whitespace-nowrap text-white shadow-lift" style={{ bottom: `${(month.total / max) * 100}%` }}>
                  <span className="block font-bold">{formatPrice(month.total)}</span>
                  <span className="text-brand-200">{month.long}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="mt-2 flex gap-2 pl-12">
        {months.map((month) => (
          <span key={month.key} className="flex-1 text-center text-xs text-slate-500">{month.short}</span>
        ))}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-brand-700">Voir les chiffres</summary>
        <table className="mt-2 w-full">
          <thead className="sr-only">
            <tr><th>Mois</th><th>Ventes</th></tr>
          </thead>
          <tbody>
            {months.map((month) => (
              <tr key={month.key} className="border-t border-slate-100">
                <th scope="row" className="py-1.5 text-left font-normal text-slate-600">{month.long}</th>
                <td className="text-right tabular-nums">{formatPrice(month.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
