import { describe, expect, it } from "vitest";
import { lastMonths } from "./months";

const row = (period: string, total_amount: string | number) => ({ period, total_amount, drink_id: 1, drink_name: "Eau", total_quantity: 1 });

describe("ventes par mois", () => {
  it("additionne les boissons, comble les mois vides et passe l'année", () => {
    const months = lastMonths(
      [row("2026-11-01T00:00:00Z", "1000.00"), row("2026-11-01T00:00:00Z", 500), row("2025-01-01T00:00:00Z", 9)],
      3,
      new Date("2027-01-15T12:00:00Z"),
    );
    expect(months.map((m) => [m.key, m.total])).toEqual([["2026-11", 1500], ["2026-12", 0], ["2027-01", 0]]);
  });
});
