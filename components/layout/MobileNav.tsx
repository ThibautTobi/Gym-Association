"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/association", label: "L'association" },
  { href: "/activites", label: "Activités" },
  { href: "/horaires", label: "Horaires" },
  { href: "/actualites", label: "Actualités" },
  { href: "/contact", label: "Contact" },
];

const TRANSITION_MS = 300;

/**
 * Phases du menu, pour animer l'entrée ET la sortie :
 * - closed : rien n'est affiché
 * - enter  : panneau affiché mais encore à l'état de départ
 * - open   : panneau visible (l'icône est une croix)
 * - exit   : animation de fermeture en cours (l'icône redevient un burger)
 */
type Status = "closed" | "enter" | "open" | "exit";

/**
 * Barre de l'icône : 3 px d'épaisseur, identique pour les deux barres.
 * La couleur suit le texte (currentColor) : primary au repos, accent au survol.
 */
const bar =
  "absolute right-0 block h-[3px] rounded-full bg-current transition-all duration-300 ease-out motion-reduce:transition-none";

/**
 * Icône à deux traits, alignés à droite :
 * - fermé : un trait long en haut, un trait plus court en dessous
 *   (il s'allonge au survol du bouton) ;
 * - ouvert : les deux traits se rejoignent au centre et pivotent en croix.
 *
 * Toutes les positions sont des pixels entiers (0 / 4 / 8 px dans un
 * conteneur de 11 px) pour que les deux traits restent parfaitement nets.
 */
function MenuIcon({ open }: { open: boolean }) {
  return (
    <span aria-hidden="true" className="relative block h-[11px] w-6">
      {/* Trait du haut (long) */}
      <span
        className={`${bar} w-6 ${open ? "top-[4px] rotate-45" : "top-0"}`}
      />

      {/* Trait du bas (court) */}
      <span
        className={`${bar} ${
          open ? "top-[4px] w-6 -rotate-45" : "top-[8px] w-3.5 group-hover:w-5"
        }`}
      />
    </span>
  );
}

/** Bouton sans bordure : seule l'icône change de couleur. */
const buttonClass =
  "group inline-flex size-11 items-center justify-center rounded-lg text-primary transition-colors duration-200 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export default function MobileNav() {
  const [status, setStatus] = useState<Status>("closed");
  const pathname = usePathname();
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const rendered = status !== "closed";
  const visible = status === "open";

  const openMenu = () => setStatus("enter");
  const closeMenu = () => setStatus("exit");

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // enter -> open : attend deux images pour que la transition se déclenche
  useEffect(() => {
    if (status !== "enter") return;

    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setStatus("open"));
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [status]);

  // exit -> closed : laisse jouer l'animation de fermeture
  useEffect(() => {
    if (status !== "exit") return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const timer = window.setTimeout(
      () => setStatus("closed"),
      reduceMotion ? 0 : TRANSITION_MS,
    );

    return () => window.clearTimeout(timer);
  }, [status]);

  // Échap : ferme le menu et rend le focus au bouton d'ouverture
  useEffect(() => {
    if (!rendered) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setStatus("exit");
        openButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [rendered]);

  // Menu affiché : bloque le défilement de la page, focus sur la croix
  useEffect(() => {
    if (!rendered) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [rendered]);

  // Ferme le menu si l'écran passe en mode desktop
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");

    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setStatus("closed");
    };

    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);

  const getLinkClassName = (href: string) =>
    [
      "inline-flex min-h-11 items-center rounded-md px-4 text-lg font-medium",
      "underline-offset-8 decoration-2 decoration-accent",
      "transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      isActive(href)
        ? "text-primary underline"
        : "text-primary hover:text-accent hover:underline",
    ].join(" ");

  return (
    <div className="flex items-center justify-center md:hidden">
      {/* Bouton d'ouverture (icône à deux traits) */}
      <button
        ref={openButtonRef}
        type="button"
        onClick={openMenu}
        aria-expanded={rendered}
        aria-controls="mobile-navigation"
        aria-label="Ouvrir le menu"
        className={buttonClass}
      >
        <MenuIcon open={false} />
      </button>

      {rendered &&
        createPortal(
          <>
            {/*
              Voile : un clic en dehors du panneau ferme le menu.
              Rendu dans <body> (portail), car le backdrop-blur du header
              empêche `fixed` de couvrir toute la page.
            */}
            <div
              aria-hidden="true"
              onClick={closeMenu}
              className={`fixed inset-0 z-55 bg-black/40 transition-opacity duration-300 motion-reduce:transition-none ${
                visible ? "opacity-100" : "opacity-0"
              }`}
            />

            {/* Panneau : part du haut de la page (top 0) et recouvre le header */}
            <div
              id="mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Menu de navigation"
              className={`fixed inset-x-0 top-0 z-60 max-h-dvh overflow-y-auto rounded-b-2xl border-b bg-background shadow-xl transition duration-300 ease-out motion-reduce:transition-none ${
                visible
                  ? "translate-y-0 opacity-100"
                  : "-translate-y-4 opacity-0"
              }`}
            >
              {/* Barre du haut : titre à gauche, bouton à droite */}
              <div className="flex h-16 items-center justify-between px-4 sm:px-6">
                {/* Même icône : deux traits -> croix à l'ouverture, croix -> deux traits à la fermeture */}
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeMenu}
                  aria-label="Fermer le menu"
                  className={buttonClass}
                >
                  <MenuIcon open={visible} />
                </button>
              </div>

              <nav aria-label="Navigation mobile">
                <ul className="flex flex-col items-center gap-1 px-4 pb-8 pt-2">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={closeMenu}
                        aria-current={isActive(href) ? "page" : undefined}
                        className={getLinkClassName(href)}
                      >
                        {label}
                      </Link>
                    </li>
                  ))}

                  <li className="mt-4">
                    <Link
                      href="/essai"
                      onClick={closeMenu}
                      aria-current={isActive("/essai") ? "page" : undefined}
                      className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-6 text-center font-semibold text-primary-foreground underline-offset-8 decoration-2 decoration-white transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 aria-[current=page]:underline"
                    >
                      Séance d&apos;essai gratuite
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
          </>,
          document.body,
        )}
    </div>
  );
}
