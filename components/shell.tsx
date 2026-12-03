"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { useDashboard, type Theme } from "@/lib/store";
import { hrefWithQuery, parseQuery } from "@/lib/url-query";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/records", label: "Records" },
  { href: "/records/new", label: "Add record" },
  { href: "/settings", label: "Settings" },
];

export function Shell({ children }: { children: ReactNode }) {
  const theme = useDashboard((state) => state.theme);
  const setTheme = useDashboard((state) => state.setTheme);

  useEffect(() => {
    void useDashboard.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <>
      <Suspense fallback={<nav className="nav" aria-hidden="true" />}>
        <Nav theme={theme} onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")} />
      </Suspense>
      {children}
    </>
  );
}

function Nav({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const pathname = usePathname();
  const query = parseQuery(useSearchParams());

  return (
    <nav className="nav">
      {LINKS.map((link) => {
        const shareQuery = link.href === "/" || link.href === "/records";
        return (
          <Link
            key={link.href}
            href={shareQuery ? hrefWithQuery(link.href, query) : link.href}
            aria-current={pathname === link.href ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
      <button type="button" onClick={onToggleTheme}>
        {theme === "light" ? "Dark theme" : "Light theme"}
      </button>
    </nav>
  );
}
