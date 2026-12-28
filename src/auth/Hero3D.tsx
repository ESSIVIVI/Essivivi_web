import { useEffect, useRef } from "react";

/** Charge la 3D à la demande, seulement sur grand écran et si WebGL existe ; sinon rien ne s'affiche. */
export function Hero3D({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window.WebGLRenderingContext === "undefined" || !window.matchMedia?.("(min-width: 1024px)").matches) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void import("./scene3d")
      .then(({ startScene }) => {
        if (!cancelled && host.current) stop = startScene(host.current);
      })
      .catch(() => {
        /* décor facultatif : la connexion fonctionne sans */
      });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className={className} />;
}
