import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Hero3D } from "./Hero3D";

const HIGHLIGHTS = ["Stock et catalogue à jour", "Livraisons et ventes suivies", "Accès sécurisé en deux étapes"];

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1.1fr_1fr] lg:gap-4 lg:p-4">
      <aside className="relative hidden overflow-hidden rounded-[2rem] border-2 border-ink bg-brand-700 p-12 text-white shadow-card lg:sticky lg:top-4 lg:flex lg:h-[calc(100dvh-2rem)] lg:flex-col">
        <div aria-hidden="true" className="absolute top-8 right-8 z-10 grid size-28 rotate-12 place-items-center rounded-full border-2 border-ink bg-white text-center text-ink shadow-card">
          <p className="text-2xl leading-none font-extrabold">100%<span className="block text-xs font-bold">boissons</span></p>
        </div>
        <p className="relative flex items-center gap-3 text-lg font-bold">
          <span className="grid size-11 place-items-center rounded-2xl border-2 border-ink bg-white">
            <Icon name="bottle" className="size-6 text-brand-700" />
          </span>
          ESSIVIVI-Sarl
        </p>
        <Hero3D className="relative min-h-0 flex-1" />
        <div className="animate-rise relative">
          <p className="text-4xl leading-tight font-extrabold tracking-tight">
            Vos boissons,<br />
            <span className="mt-2 inline-block -rotate-2 rounded-xl border-2 border-ink bg-white px-4 py-1 text-ink shadow-card">de l'entrepôt au comptoir.</span>
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white">
            {HIGHLIGHTS.map((text) => (
              <li key={text} className="flex items-center gap-2">
                <Icon name="check" className="size-4 text-white" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <main className="flex min-h-dvh items-center justify-center px-4 py-10">
        <div className="animate-rise w-full max-w-md space-y-7">
          <header className="text-center lg:text-left">
            <p className="text-sm font-bold tracking-widest text-brand-700 uppercase lg:hidden">ESSIVIVI-Sarl</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-brand-950">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-slate-600">{subtitle}</p>}
          </header>
          <div className="rounded-3xl border-2 border-ink bg-white p-7 shadow-lift">{children}</div>
        </div>
      </main>
    </div>
  );
}
