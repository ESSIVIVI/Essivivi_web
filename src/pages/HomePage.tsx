import { Link } from "react-router-dom";
import { Icon, type IconName } from "@/components/Icon";
import { useAuth } from "@/auth/AuthContext";
import { navFor } from "@/layout/nav";
import Dashboard from "./home/Dashboard";

const SHORTCUTS: Record<string, { icon: IconName; text: string }> = {
  "/boissons": { icon: "bottle", text: "Catalogue des boissons et des prix." },
  "/stock": { icon: "stock", text: "Quantités en stock, réapprovisionnement et historique." },
  "/commandes": { icon: "truck", text: "Suivre et attribuer les livraisons." },
  "/ventes": { icon: "money", text: "Ventes et soldes à encaisser." },
  "/clients": { icon: "home", text: "Établissements et points de livraison." },
  "/agents": { icon: "user", text: "Zones et disponibilité des livreurs." },
  "/paiements": { icon: "money", text: "Confirmer les versements." },
  "/credits": { icon: "clock", text: "Suivre les soldes et échéances." },
  "/recus": { icon: "check", text: "Consulter et imprimer les reçus." },
  "/rapports": { icon: "stock", text: "Bilan de chaque mois." },
  "/utilisateurs": { icon: "user", text: "Comptes et rôles." },
  "/permissions": { icon: "check", text: "Droits de chaque rôle." },
  "/journal": { icon: "clock", text: "Historique des actions." },
  "/parametres": { icon: "alert", text: "Réglages de la plateforme." },
  "/notifications": { icon: "mail", text: "Vos alertes." },
  "/invitations": { icon: "mail", text: "Inviter des gestionnaires et des agents." },
  "/profil": { icon: "user", text: "Vos informations, mot de passe et double authentification." },
};

const TODAY = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "Africa/Lome" });

export default function HomePage() {
  const { me, role } = useAuth();
  const shortcuts = navFor(role).filter((item) => item.to !== "/");
  const isStaff = role === "admin" || role === "gestionnaire";

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold text-brand-700 first-letter:uppercase">{TODAY.format(new Date())}</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-brand-950">Bonjour {me?.first_name}</h1>
        <p className="mt-1 text-sm text-slate-600">{isStaff ? "Voici l'activité de votre dépôt." : "Que souhaitez-vous faire ?"}</p>
      </header>
      {isStaff && <Dashboard />}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {shortcuts.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className="group block h-full rounded-3xl bg-white p-5 shadow-card border-2 border-ink transition duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-700 group-hover:text-white">
                <Icon name={SHORTCUTS[item.to]?.icon ?? "arrow"} />
              </span>
              <h2 className="mt-4 font-bold text-brand-950">{item.label}</h2>
              <p className="mt-1 text-sm text-slate-600">{SHORTCUTS[item.to]?.text}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
