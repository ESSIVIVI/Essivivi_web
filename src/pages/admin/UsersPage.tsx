import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi, type User } from "@/api/admin";
import type { RoleCode } from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import { Badge, ListPage } from "@/components/list";
import { Alert, Button } from "@/components/ui";

const ROLES: Record<RoleCode, string> = { admin: "Administrateur", gestionnaire: "Gestionnaire", agent: "Agent", client: "Client" };

export default function UsersPage() {
  const { me } = useAuth();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["users"], queryFn: ({ signal }) => adminApi.users(signal) });
  const action = useMutation({ mutationFn: (run: () => Promise<unknown>) => run(), onSettled: () => void client.invalidateQueries({ queryKey: ["users"] }) });
  const ask = (message: string, run: () => Promise<unknown>) => window.confirm(message) && action.mutate(run);

  return (
    <div className="space-y-4">
      {action.isError && <Alert>{action.error.message}</Alert>}
      <ListPage
        title="Utilisateurs"
        subtitle="Comptes, rôles et accès."
        query={query}
        rowKey={(u) => u.id}
        searchText={(u) => `${u.full_name} ${u.email} ${u.phone ?? ""}`}
        filters={Object.entries(ROLES).map(([value, label]) => ({ value, label, match: (u: User) => u.role_code === value }))}
        columns={[
          { header: "Nom", cell: (u) => <><span className="font-bold">{u.full_name}</span><br /><span className="text-slate-500">{u.email}</span></> },
          {
            header: "Rôle",
            cell: (u) => (
              <select
                aria-label={`Rôle de ${u.full_name}`}
                value={u.role_code}
                disabled={u.id === me?.id}
                onChange={(e) => {
                  // Lire la valeur tout de suite : React rétablit ensuite l'ancienne sur ce champ contrôlé.
                  const role = e.target.value as RoleCode;
                  ask(`Changer le rôle de ${u.full_name} ?`, () => adminApi.setUserRole(u.id, role));
                }}
                className="min-h-9 rounded-full border-2 border-ink bg-white px-3"
              >
                {Object.entries(ROLES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            ),
          },
          { header: "Compte", cell: (u) => <Badge tone={u.is_active ? "green" : "red"}>{u.is_active ? "Actif" : "Désactivé"}</Badge> },
          {
            header: "Actions",
            right: true,
            cell: (u) =>
              u.id !== me?.id && (
                <div className="flex justify-end gap-2">
                  {u.two_factor_enabled && <Button variant="ghost" onClick={() => ask(`Réinitialiser la double authentification de ${u.full_name} ?`, () => adminApi.reset2fa(u.id))}>Réinitialiser 2FA</Button>}
                  <Button variant="secondary" onClick={() => ask(`${u.is_active ? "Désactiver" : "Réactiver"} le compte de ${u.full_name} ?`, () => adminApi.setUserActive(u.id, !u.is_active))}>
                    {u.is_active ? "Désactiver" : "Réactiver"}
                  </Button>
                </div>
              ),
          },
        ]}
      />
    </div>
  );
}
