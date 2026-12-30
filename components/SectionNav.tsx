"use client";

import { BlogLink } from "@/components/BlogLink";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "Recents" },
  { href: "/archived", label: "Archived" },
];

function normalizePath(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname || "/";
}

export function SectionNav() {
  const pathname = normalizePath(usePathname() ?? "/");

  return (
    <nav className="flex shrink-0 items-center rounded-full bg-white p-1 shadow-sm ring-1 ring-stone-200">
      {NAV_LINKS.map((link) => {
        const active =
          link.href === "/" ? (pathname === "/" || pathname === "/recent") : pathname === link.href;
        return (
          <BlogLink
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              active
                ? "bg-brand text-white shadow-sm"
                : "text-slate-600 hover:text-ink"
            }`}
          >
            {link.label}
          </BlogLink>
        );
      })}
    </nav>
  );
}
