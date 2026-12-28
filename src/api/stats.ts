import { api } from "@/lib/api";

/** Les montants arrivent en nombre ou en chaîne selon la sérialisation : toujours passer par Number(). */
type Amount = number | string;

export interface Dashboard {
  revenue: { total: Amount; collected: Amount; remaining: Amount };
  sales: { total: number; direct: number; deliveries: number; delivered: number; cancelled: number };
  counts: { clients: number; agents: number; drinks_available: number };
  best_agent: { agent_id: number; name: string; deliveries: number; amount: Amount } | null;
  best_drink: { drink_id: number; name: string; total_quantity: number } | null;
  best_delivery_point: { delivery_point_id: number; label: string; revenue: Amount } | null;
}

export interface PeriodRow {
  period: string;
  drink_id: number;
  drink_name: string;
  total_quantity: number;
  total_amount: Amount;
}

export const statsApi = {
  dashboard: (signal?: AbortSignal) => api.get<Dashboard>("/stats/dashboard", undefined, signal),
  salesByPeriod: (start: string, signal?: AbortSignal) => api.get<PeriodRow[]>("/stats/sales-by-period", { start }, signal),
};
