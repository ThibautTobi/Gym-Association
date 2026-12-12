"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/association", label: "L'association" },
  { href: "/activites", label: "Activités" },
  { href: "/horaires", label: "Horaires" },
  { href: "/actualites", label: "Actualités" },
  { href: "/contact", label: "Contact" },
];

export default function DesktopNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const getLinkClassName = (href: string) =>
    [
      "rounded-md px-3 py-2 text-sm font-bold",
      "underline-offset-8 decoration-2 decoration-accent",
      "transition-colors duration-200",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      isActive(href)
        ? "text-primary underline"
        : "text-primary hover:text-accent hover:underline",
    ].join(" ");

  return (
    <nav
      className="hidden items-center justify-center gap-2 md:flex"
      aria-label="Navigation principale"
    >
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className={getLinkClassName(href)}
          aria-current={isActive(href) ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
