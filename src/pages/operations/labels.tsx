import type { Sale, SaleStatus } from "@/api/operations";
import { Badge, type Tone } from "@/components/list";

export const SALE_STATUS: Record<SaleStatus, [string, Tone]> = {
  en_attente: ["En attente de paiement", "amber"],
  payee: ["Payée, à attribuer", "blue"],
  acceptee: ["En livraison", "blue"],
  livree: ["Livrée", "green"],
  annulee: ["Annulée", "red"],
  terminee: ["Terminée", "green"],
};

const PAYMENT: Record<Sale["payment_status"], [string, Tone]> = {
  impayee: ["Impayée", "red"],
  partiellement_payee: ["Partielle", "amber"],
  soldee: ["Soldée", "green"],
};

export function StatusBadge({ status }: { status: SaleStatus }) {
  const [label, tone] = SALE_STATUS[status] ?? [status, "gray"];
  return <Badge tone={tone}>{label}</Badge>;
}

export function PaymentBadge({ status }: { status: Sale["payment_status"] }) {
  const [label, tone] = PAYMENT[status] ?? [status, "gray"];
  return <Badge tone={tone}>{label}</Badge>;
}
