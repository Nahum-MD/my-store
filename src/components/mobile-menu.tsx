"use client";

import Link from "next/link";
import { useRef } from "react";

import type { NavLink } from "@/lib/navigation";

type MobileMenuProps = {
  links: readonly NavLink[];
  accountLink: NavLink;
  isAdmin: boolean;
};

/**
 * Menú móvil con <details>: abre y cierra sin JavaScript.
 * El JS solo sirve para cerrarlo al elegir un enlace.
 */
export function MobileMenu({ links, accountLink, isAdmin }: MobileMenuProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  function close() {
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  }

  return (
    <details ref={detailsRef} className="relative md:hidden">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="flex w-5 flex-col gap-1.5">
          <span className="h-px bg-ink" />
          <span className="h-px bg-ink" />
          <span className="h-px bg-ink" />
        </span>
        Menú
      </summary>

      <nav
        aria-label="Menú principal"
        className="absolute top-full left-0 mt-4 w-60 rounded-sm border border-stone-200 bg-paper p-5 shadow-lg"
      >
        <p className="eyebrow">Tienda</p>
        <ul className="mt-3 flex flex-col gap-3 text-sm">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} onClick={close} className="hover:text-accent">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-5 flex flex-col gap-3 border-t border-stone-200 pt-5 text-sm">
          <li>
            <Link href={accountLink.href} onClick={close} className="hover:text-accent">
              {accountLink.label}
            </Link>
          </li>
          {isAdmin && (
            <li>
              <Link href="/admin" onClick={close} className="hover:text-accent">
                Admin
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </details>
  );
}