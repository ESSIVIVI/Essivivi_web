import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { Alert, Button, Card, Spinner } from "@/components/ui";
import { formatDateTime } from "@/lib/format";

export default function NotificationsPage() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["notifications"], queryFn: ({ signal }) => adminApi.notifications(signal), refetchInterval: 30_000 });
  const read = useMutation({ mutationFn: adminApi.readNotification, onSuccess: () => void client.invalidateQueries({ queryKey: ["notifications"] }) });
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-3xl font-extrabold tracking-tight">Notifications</h1>
      {query.isError && <Alert>{query.error.message}</Alert>}
      {read.isError && <Alert>{read.error.message}</Alert>}
      {query.isPending && <Spinner className="size-7" />}
      {query.data?.length === 0 && <Card>Aucune notification.</Card>}
      {query.data?.map((n) => (
        <Card key={n.id} className={n.read_at ? "opacity-70" : "bg-brand-100!"}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-extrabold">{n.title}</h2>
              <p className="text-sm">{n.body}</p>
              <p className="mt-1 text-xs text-slate-600">{formatDateTime(n.created_at)}</p>
            </div>
            {!n.read_at && <Button variant="secondary" onClick={() => read.mutate(n.id)}>Marquer comme lue</Button>}
          </div>
        </Card>
      ))}
    </div>
  );
}
