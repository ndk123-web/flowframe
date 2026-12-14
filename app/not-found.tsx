"use client";

import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/store/useThemeStore";

export default function NotFound() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[color:var(--foreground)]">
      <SiteHeader theme={theme} onToggleTheme={toggleTheme} showHomeLink />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <section className="w-full max-w-lg text-center">
          <p className="font-mono text-sm font-semibold tracking-[0.3em] text-[color:var(--accent)]">
            404
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Page not found
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[color:var(--muted)]">
            This page may have moved, or the link may be incorrect.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/">Go to homepage</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/workspace">Open workspace</Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
