/** Paiements, crédits, reçus, rapports et administration. */
import { api } from "@/lib/api";
import type { RoleCode } from "./types";

type Amount = number | string;
export type PayMethod = "especes" | "mobile_money";

export interface Payment {
  id: number;
  sale_id: number;
  client_name: string;
  amount: string;
  method: PayMethod;
  reference: string;
  status: "en_attente" | "confirme" | "rejete";
  declared_by_name: string | null;
  created_at: string;
}
export interface Credit {
  id: number;
  client_name: string;
  total: string;
  amount_paid: string;
  remaining: string;
  credit_note: string;
  credit_due_date: string | null;
  credit_granted_by_name: string | null;
}
export interface Receipt {
  id: number;
  number: string;
  type: "vente" | "paiement" | "bon_livraison";
  sale: number;
  sale_client_name: string;
  sale_total: string;
  issued_by_name: string | null;
  issued_at: string;
}
export interface ReceiptDetail {
  receipt: { number: string; type: Receipt["type"]; issued_at: string; issued_by: string | null };
  sale: { id: number; total: Amount; amount_paid: Amount; remaining: Amount };
  client: { business_name: string; manager_name: string; phone: string | null };
  items: Array<{ drink_name: string; quantity: number; unit_price: Amount; line_total: Amount }>;
  payment: { amount: Amount; method: PayMethod; reference: string } | null;
}
export interface MonthlyReport {
  sales_count: number;
  revenue: Amount;
  collected: Amount;
  remaining: Amount;
  breakdown: { direct: number; deliveries: number; delivered: number };
  top_drinks: Array<{ drink_id: number; drink_name: string; quantity: number; amount: Amount }>;
  top_agents: Array<{ agent_id: number; name: string; deliveries: number; amount: Amount }>;
}
export interface User {
  id: number;
  email: string;
  phone: string | null;
  full_name: string;
  role_code: RoleCode;
  role_name: string;
  is_active: boolean;
  two_factor_enabled: boolean;
}
export interface RoleMatrix {
  permissions: Array<{ id: number; code: string; domain: string; description: string }>;
  roles: Array<{ id: number; code: RoleCode; name: string; permissions: string[] }>;
}
export interface Activity {
  id: number;
  user_name: string | null;
  action: string;
  entity_type: string;
  entity_id: string | number | null;
  created_at: string;
}
export interface Setting {
  key: string;
  value: unknown;
  updated_by_name: string | null;
}
export interface Notification {
  id: number;
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

export const adminApi = {
  payments: (signal?: AbortSignal) => api.get<Payment[]>("/payments", undefined, signal),
  confirmPayment: (id: number) => api.post<Payment>(`/payments/${id}/confirm`),
  rejectPayment: (id: number, reason: string) => api.post<Payment>(`/payments/${id}/reject`, { reason }),
  recordPayment: (saleId: number, data: { amount: string; method: PayMethod; reference: string }) => api.post<Payment>(`/sales/${saleId}/payments`, data),
  grantCredit: (saleId: number, data: { note: string; due_date: string | null; upfront_required: string | null }) => api.post<Credit>(`/sales/${saleId}/credit`, data),
  directSale: (data: { client_phone: string; items: Array<{ drink_id: number; quantity: number }>; payment_method: PayMethod; payment_reference: string }) =>
    api.post("/sales/direct", data),
  credits: (signal?: AbortSignal) => api.get<Credit[]>("/credits", undefined, signal),
  receipts: (signal?: AbortSignal) => api.get<Receipt[]>("/receipts", undefined, signal),
  receipt: (id: number, signal?: AbortSignal) => api.get<ReceiptDetail>(`/receipts/${id}/pdf`, undefined, signal),
  monthlyReport: (month: string, signal?: AbortSignal) => api.get<MonthlyReport>("/reports/monthly", { month }, signal),
  users: (signal?: AbortSignal) => api.get<User[]>("/users", undefined, signal),
  setUserActive: (id: number, active: boolean) => api.post<User>(`/users/${id}/${active ? "activate" : "deactivate"}`),
  setUserRole: (id: number, role: RoleCode) => api.patch<User>(`/users/${id}/role`, { role }),
  reset2fa: (id: number) => api.post(`/users/${id}/reset-2fa`),
  matrix: (signal?: AbortSignal) => api.get<RoleMatrix>("/roles/matrix", undefined, signal),
  setPermission: (roleId: number, permissionId: number, enabled: boolean) => {
    const path = `/roles/${roleId}/permissions/${permissionId}`;
    return enabled ? api.put(path) : api.delete(path);
  },
  activity: (signal?: AbortSignal) => api.get<Activity[]>("/activity-log", undefined, signal),
  settings: (signal?: AbortSignal) => api.get<Setting[]>("/settings", undefined, signal),
  saveSettings: (settings: Record<string, unknown>) => api.patch<Setting[]>("/settings", { settings }),
  notifications: (signal?: AbortSignal) => api.get<Notification[]>("/notifications", undefined, signal),
  readNotification: (id: number) => api.post<Notification>(`/notifications/${id}/read`),
};
