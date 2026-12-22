"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Github, Route, Sparkles } from "lucide-react";
import { site } from "@/lib/labels";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Library", match: (path: string) => path === "/" || path.startsWith("/guides") },
  { href: "/generate", label: "Live agent", match: (path: string) => path.startsWith("/generate") },
  { href: "/verification", label: "Verification", match: (path: string) => path.startsWith("/verification") },
];

export function Nav() {
  const pathname = usePathname() ?? "/";

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-zinc-50/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="focus-ring flex items-center gap-2 rounded-md">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-white">
            <Route className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-zinc-900">{site.name}</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 sm:flex" aria-label="Primary">
          {LINKS.map((link) => {
            const active = link.match(pathname);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-sm transition-colors",
                  active ? "bg-zinc-200/70 font-medium text-zinc-900" : "text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {site.repoUrl ? (
            <a
              href={site.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="focus-ring hidden items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/50 hover:text-zinc-900 sm:inline-flex"
            >
              <Github className="h-4 w-4" />
              Source
            </a>
          ) : null}
          <Link href="/generate" className="btn-primary !px-3 !py-1.5 text-[13px]">
            <Sparkles className="h-3.5 w-3.5" />
            Generate a guide
            <ArrowUpRight className="hidden h-3.5 w-3.5 opacity-70 sm:block" />
          </Link>
        </div>
      </div>
    </header>
  );
}
