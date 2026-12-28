import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { adminApi, type Receipt } from "@/api/admin";
import { ListPage } from "@/components/list";
import { Modal } from "@/components/Modal";
import { Alert, Button, Spinner } from "@/components/ui";
import { formatDateTime, formatPrice } from "@/lib/format";

const TYPES: Record<Receipt["type"], string> = { vente: "Reçu de vente", paiement: "Reçu de paiement", bon_livraison: "Bon de livraison" };

function ReceiptView({ id, onClose }: { id: number; onClose: () => void }) {
  const query = useQuery({ queryKey: ["receipt", id], queryFn: ({ signal }) => adminApi.receipt(id, signal) });
  const data = query.data;
  return (
    <Modal open title="Reçu" onClose={onClose}>
      {query.isError && <Alert>{query.error.message}</Alert>}
      {query.isPending && <Spinner className="size-6" />}
      {data && (
        <div className="printable space-y-3 text-sm">
          <p className="text-lg font-extrabold">ESSIVIVI-Sarl</p>
          <p>{TYPES[data.receipt.type]} {data.receipt.number}<br />{formatDateTime(data.receipt.issued_at)}</p>
          <p><strong>{data.client.business_name}</strong><br />{data.client.manager_name} {data.client.phone}</p>
          <ul className="border-y-2 border-ink py-2">
            {data.items.map((item) => (
              <li key={item.drink_name} className="flex justify-between gap-3">
                <span>{item.quantity} × {item.drink_name}</span><span>{formatPrice(item.line_total)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between font-extrabold"><span>Total</span><span>{formatPrice(data.sale.total)}</span></p>
          <p className="flex justify-between"><span>Payé</span><span>{formatPrice(data.sale.amount_paid)}</span></p>
          <p className="flex justify-between"><span>Reste</span><span>{formatPrice(data.sale.remaining)}</span></p>
        </div>
      )}
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>Fermer</Button>
        <Button className="flex-1" disabled={!data} onClick={() => window.print()}>Imprimer / PDF</Button>
      </div>
    </Modal>
  );
}

export default function ReceiptsPage() {
  const query = useQuery({ queryKey: ["receipts"], queryFn: ({ signal }) => adminApi.receipts(signal) });
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ListPage
        title="Reçus"
        subtitle="Consultez et imprimez les reçus émis."
        query={query}
        rowKey={(r) => r.id}
        searchText={(r) => `${r.number} ${r.sale_client_name}`}
        filters={Object.entries(TYPES).map(([value, label]) => ({ value, label, match: (r: Receipt) => r.type === value }))}
        columns={[
          { header: "Numéro", cell: (r) => <span className="font-bold whitespace-nowrap">{r.number}</span> },
          { header: "Type", cell: (r) => TYPES[r.type] },
          { header: "Client", cell: (r) => r.sale_client_name },
          { header: "Date", cell: (r) => formatDateTime(r.issued_at) },
          { header: "Vente", right: true, cell: (r) => formatPrice(r.sale_total) },
          { header: "Action", right: true, cell: (r) => <Button variant="secondary" aria-label={`Voir le reçu ${r.number}`} onClick={() => setOpen(r.id)}>Voir</Button> },
        ]}
      />
      {open !== null && <ReceiptView id={open} onClose={() => setOpen(null)} />}
    </>
  );
}
