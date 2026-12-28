import type { PeriodRow } from "@/api/stats";

export interface Month {
  key: string; // AAAA-MM
  short: string;
  long: string;
  total: number;
}

const SHORT = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });
const LONG = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });

/** Les `count` derniers mois, ventes additionnées toutes boissons confondues ; un mois sans vente vaut 0. */
export function lastMonths(rows: PeriodRow[], count: number, today = new Date()): Month[] {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - (count - 1 - i), 1));
    const key = date.toISOString().slice(0, 7);
    const total = rows.filter((row) => row.period.startsWith(key)).reduce((sum, row) => sum + Number(row.total_amount), 0);
    return { key, short: SHORT.format(date), long: LONG.format(date), total };
  });
}
