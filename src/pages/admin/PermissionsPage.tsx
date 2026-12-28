import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { Alert, Spinner } from "@/components/ui";

export default function PermissionsPage() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["matrix"], queryFn: ({ signal }) => adminApi.matrix(signal) });
  const toggle = useMutation({
    mutationFn: (v: { role: number; permission: number; enabled: boolean }) => adminApi.setPermission(v.role, v.permission, v.enabled),
    onSettled: () => client.invalidateQueries({ queryKey: ["matrix"] }),
  });
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Rôles et permissions</h1>
        <p className="mt-1 text-sm text-slate-600">Chaque case cochée est enregistrée immédiatement.</p>
      </header>
      {toggle.isError && <Alert>{toggle.error.message}</Alert>}
      {query.isError && <Alert>{query.error.message}</Alert>}
      {query.isPending && <Spinner className="size-7" />}
      {query.data && (
        <div className="overflow-x-auto rounded-3xl border-2 border-ink bg-white shadow-card">
          <table className="w-full text-sm">
            <thead className="border-b-2 border-ink bg-brand-100">
              <tr>
                <th scope="col" className="px-5 py-3 text-left">Permission</th>
                {query.data.roles.map((role) => <th key={role.id} scope="col" className="px-3 py-3">{role.name}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {query.data.permissions.map((permission) => (
                <tr key={permission.id}>
                  <th scope="row" className="px-5 py-2.5 text-left font-normal">
                    <span className="block text-xs font-bold text-brand-700">{permission.domain}</span>
                    {permission.description}
                  </th>
                  {query.data.roles.map((role) => (
                    <td key={role.id} className="px-3 text-center">
                      <input
                        type="checkbox"
                        className="size-5 accent-brand-700"
                        aria-label={`${permission.description} : ${role.name}`}
                        checked={role.permissions.includes(permission.code)}
                        // Retirer ce droit à l'administrateur bloquerait définitivement cette page.
                        disabled={toggle.isPending || (role.code === "admin" && permission.code === "permissions.manage")}
                        onChange={(e) => toggle.mutate({ role: role.id, permission: permission.id, enabled: e.target.checked })}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
