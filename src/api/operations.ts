/** Commandes, ventes, clients et agents (listes non paginées côté API). */
import { api } from "@/lib/api";

export type SaleStatus = "en_attente" | "payee" | "acceptee" | "livree" | "annulee" | "terminee";

export interface Sale {
  id: number;
  type: "directe" | "livraison";
  status: SaleStatus;
  client_name: string;
  agent_name: string | null;
  delivery_address: string;
  total: string;
  amount_paid: string;
  remaining: string;
  payment_status: "impayee" | "partiellement_payee" | "soldee";
  delivery_code: string | null;
  items: Array<{ id: number; drink_name: string; quantity: number; unit_price: string; line_total: string }>;
  created_at: string;
}

export interface Client {
  id: number;
  user: { email: string; phone: string | null };
  business_name: string;
  manager_name: string;
  establishment_type: string;
  address: string;
  delivery_points: Array<{ id: number; label: string; address: string }>;
}

export interface Agent {
  user_id: number;
  user: { full_name: string; email: string; phone: string | null; is_active: boolean };
  zone: string;
  availability: "hors_service" | "dispo" | "occupe";
  last_seen: string | null;
}

export const operationsApi = {
  orders: (signal?: AbortSignal) => api.get<Sale[]>("/orders", undefined, signal),
  sales: (signal?: AbortSignal) => api.get<Sale[]>("/sales", undefined, signal),
  clients: (signal?: AbortSignal) => api.get<Client[]>("/clients", undefined, signal),
  agents: (signal?: AbortSignal) => api.get<Agent[]>("/agents", undefined, signal),
  /** Sans agentId, le serveur choisit lui-même un livreur disponible. */
  assign: (orderId: number, agentId?: number) => api.post<Sale>(`/orders/${orderId}/assign`, agentId ? { agent_id: agentId } : {}),
  forceDeliver: (orderId: number, reason: string) => api.post<Sale>(`/orders/${orderId}/force-deliver`, { reason }),
};
