"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ShieldCheck } from "lucide-react";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/days/1", label: "Days", match: "/days" },
  { href: "/use-cases", label: "Use cases" },
  { href: "/prompts", label: "Prompt library" },
  { href: "/lab", label: "Analytics lab" },
  { href: "/toolkit", label: "Toolkit" },
  { href: "/resources", label: "Resources" },
  { href: "/assistant", label: "AI assistant" },
];

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (n: (typeof NAV)[number]) => (n.href === "/" ? path === "/" : path.startsWith(n.match ?? n.href));

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--line)] bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-extrabold tracking-tight">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-orange-400 text-white shadow-lg shadow-fuchsia-500/30">
            <ShieldCheck className="size-5" />
          </span>
          <span className="hidden leading-tight sm:block">
            AI Quality Audit
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-600">Academy</span>
          </span>
        </Link>
        <nav className="ml-auto hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                isActive(n)
                  ? n.href === "/assistant"
                    ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
                    : "bg-violet-100 text-violet-800"
                  : n.href === "/assistant"
                    ? "text-fuchsia-700 hover:bg-fuchsia-50"
                    : "text-[var(--ink-2)] hover:bg-violet-50 hover:text-[var(--ink)]"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <button className="ml-auto rounded-lg p-2 lg:hidden" aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="grid gap-1 border-t border-[var(--line)] bg-white px-4 py-3 lg:hidden">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={`rounded-lg px-3 py-2 font-semibold ${isActive(n) ? "bg-violet-100 text-violet-800" : ""}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
