const PATHS = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10M10 19.5V14h4v5.5",
  bottle: "M10 3h4v4l2 3.5V20a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-9.5L10 7V3ZM8 13h8M8 17h8",
  stock: "M12 3 21 7.5v9L12 21l-9-4.5v-9L12 3ZM3 7.5l9 4.5 9-4.5M12 12v9",
  mail: "M4 6h16v12H4V6ZM4.5 7l7.5 6 7.5-6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20c1-3.5 4-5 7.5-5s6.500 1.500 7.500 5",
  logout: "M14 4H6v16h8M10 12h10m-3.500-3.500L20 12l-3.500 3.500",
  money: "M3 7h18v10H3V7ZM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM6.500 12h.01M17.500 12h.01",
  check: "M5 12.500 10 17.500 19 7",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.500V12l3 2",
  truck: "M3 6h11v10H3V6Zm11 4h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  arrow: "M5 12h14m-5-5 5 5-5 5",
  alert: "M12 4 21.500 20h-19L12 4Zm0 6v4.500m0 2.800v.01",
} as const;

export type IconName = keyof typeof PATHS;

/** Icônes au trait, sans dépendance. Décoratives : le texte voisin porte le sens. */
export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
