import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { Icon, type IconName } from "@/components/Icon";
import { navFor } from "./nav";

const ICONS: Record<string, IconName> = {
  "/": "home",
  "/boissons": "bottle",
  "/stock": "stock",
  "/commandes": "truck",
  "/ventes": "money",
  "/clients": "home",
  "/agents": "user",
  "/paiements": "money",
  "/credits": "clock",
  "/recus": "check",
  "/rapports": "stock",
  "/utilisateurs": "user",
  "/permissions": "check",
  "/journal": "clock",
  "/parametres": "alert",
  "/notifications": "mail",
  "/invitations": "mail",
  "/profil": "user",
};

export default function AppLayout() {
  const { me, role, signOut } = useAuth();
  const { pathname } = useLocation();
  const items = navFor(role);
  const initials = `${me?.first_name?.[0] ?? ""}${me?.last_name?.[0] ?? ""}`.toUpperCase();

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[16rem_1fr]">
      <aside className="border-ink bg-brand-700 text-white md:border-r-2 md:sticky md:top-0 md:flex md:h-dvh md:flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4 md:py-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl border-2 border-ink bg-white">
              <Icon name="bottle" className="size-5 text-brand-700" />
            </span>
            <div>
              <p className="font-extrabold tracking-tight">ESSIVIVI</p>
              <p className="text-xs text-white">{me?.role.name}</p>
            </div>
          </div>
          <button type="button" onClick={() => void signOut()} aria-label="Se déconnecter" className="grid size-11 place-items-center rounded-xl hover:bg-white/10 md:hidden">
            <Icon name="logout" />
          </button>
        </div>
        <nav aria-label="Navigation principale" className="flex gap-1 overflow-x-auto px-3 pb-3 md:min-h-0 md:flex-col md:gap-1 md:overflow-y-auto">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                [
                  "flex min-h-11 shrink-0 items-center gap-3 rounded-full border-2 px-4 text-sm font-bold",
                  "focus-visible:outline-2 focus-visible:outline-white",
                  isActive ? "border-ink bg-white text-ink shadow-[3px_3px_0_var(--color-ink)]" : "border-transparent text-white hover:bg-brand-800",
                ].join(" ")
              }
            >
              <Icon name={ICONS[item.to] ?? "arrow"} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto hidden p-4 md:block">
          <div className="rounded-2xl border-2 border-ink bg-white p-3 text-ink shadow-card">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-brand-100 text-sm font-bold">{initials}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{me?.full_name}</p>
                <p className="truncate text-xs text-slate-600">{me?.email}</p>
              </div>
            </div>
            <button type="button" onClick={() => void signOut()} className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold border-2 border-ink hover:bg-brand-50">
              <Icon name="logout" className="size-4" />
              Se déconnecter
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0">
        {/* La clé relance l'animation d'entrée à chaque changement de page. */}
        <div key={pathname} className="animate-rise mx-auto w-full max-w-6xl p-4 md:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
