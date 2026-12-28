import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { adminApi, type Setting } from "@/api/admin";
import { Alert, Button, Card, Field, Spinner } from "@/components/ui";

const LABELS: Record<string, string> = {
  order_expiry_hours: "Annulation d'une commande non payée (heures)",
  delivery_radius_m: "Rayon de validation d'une livraison (mètres)",
  code_max_attempts: "Essais maximum pour un code",
  agent_location_max_age_s: "Ancienneté maximale d'une position GPS (secondes)",
  location_ping_interval_s: "Fréquence d'envoi de la position (secondes)",
  invitation_ttl_hours: "Validité d'une invitation (heures)",
};

function SettingsForm({ settings }: { settings: Setting[] }) {
  const client = useQueryClient();
  const [values, setValues] = useState(() => Object.fromEntries(settings.map((s) => [s.key, String(s.value)])));
  const save = useMutation({
    mutationFn: () => adminApi.saveSettings(Object.fromEntries(settings.map((s) => [s.key, typeof s.value === "number" ? Number(values[s.key]) : values[s.key]]))),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["settings"] }),
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate();
  };
  return (
    <Card className="max-w-xl">
      <form onSubmit={submit} className="space-y-4">
        {save.isError && <Alert>{save.error.message}</Alert>}
        {save.isSuccess && <Alert tone="success">Paramètres enregistrés.</Alert>}
        {settings.map((s) => (
          <Field key={s.key} label={LABELS[s.key] ?? s.key} type={typeof s.value === "number" ? "number" : "text"} min={0} required value={values[s.key]} onChange={(e) => setValues({ ...values, [s.key]: e.target.value })} />
        ))}
        <Button type="submit" loading={save.isPending}>Enregistrer</Button>
      </form>
    </Card>
  );
}

export default function SettingsPage() {
  const query = useQuery({ queryKey: ["settings"], queryFn: ({ signal }) => adminApi.settings(signal) });
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold tracking-tight">Paramètres</h1>
      {query.isError && <Alert>{query.error.message}</Alert>}
      {query.isPending && <Spinner className="size-7" />}
      {query.data && <SettingsForm settings={query.data} />}
    </div>
  );
}
