"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import SiteHeader from "@/components/SiteHeader";
import { useThemeStore } from "@/store/useThemeStore";
import { NodeSocket } from "@/components/FlowDecorations";
import { trackEvent } from "@/lib/analytics";
import { FiSearch } from "react-icons/fi";
import {
  GLOSSARY_CATEGORIES as CATEGORIES,
  GLOSSARY_CATEGORY_COLORS as CATEGORY_COLORS,
  GLOSSARY_TERMS as TERMS,
  type GlossaryTerm,
} from "@/learn/glossaryTerms";

function TermCard({ term, expanded, onToggle }: { term: GlossaryTerm; expanded: boolean; onToggle: () => void }) {
  const catColor = CATEGORY_COLORS[term.category] ?? "bg-slate-500/10 text-slate-400 border-slate-500/20";
  return (
    <motion.div
      layout
      className={`relative rounded-xl border transition-all duration-200 overflow-hidden ${
        expanded
          ? "border-[var(--accent)]/50 shadow-sm"
          : "border-[var(--border)] hover:border-[var(--accent)]/30"
      } bg-[var(--surface)]`}
    >
      <NodeSocket position="left" active={expanded} />
      <div
        onClick={onToggle}
        className="w-full text-left px-5 py-4 flex items-center gap-4 cursor-pointer select-none"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${catColor}`}>
              {term.category}
            </span>
            <h3 className="text-sm font-bold text-[color:var(--foreground)]">{term.term}</h3>
            <Link
              href={`/learn/glossary/${term.id}`}
              onClick={e => e.stopPropagation()}
              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--accent)]/10 hover:bg-[var(--accent)]/20 text-[color:var(--accent)] border border-[var(--accent)]/25 uppercase tracking-wide transition-all duration-150 relative z-10"
            >
              Deep Dive →
            </Link>
          </div>
          <p className="text-xs text-[color:var(--muted)] mt-1 leading-relaxed">{term.short}</p>
        </div>
        <span className={`shrink-0 text-[color:var(--muted)] text-sm transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}>
          ▾
        </span>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4 border-t border-[var(--border)] pt-4">
              {/* Full explanation */}
              <p className="text-sm text-[color:var(--foreground)]/80 leading-relaxed">{term.long}</p>

              {/* Example */}
              {term.example && (
                <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Example</p>
                  <p className="text-xs text-[color:var(--foreground)]/80 leading-relaxed font-mono">{term.example}</p>
                </div>
              )}

              {/* Footer: related + deep dive CTA */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                {term.related && term.related.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[color:var(--muted)]">Related:</p>
                    {term.related.map(r => (
                      <span key={r} className="text-[10px] px-2 py-0.5 rounded-full border border-[var(--border)] text-[color:var(--muted)]">{r}</span>
                    ))}
                  </div>
                )}
                <Link
                  href={`/learn/glossary/${term.id}`}
                  onClick={e => e.stopPropagation()}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)]/10 hover:bg-[var(--accent)]/20 border border-[var(--accent)]/25 px-3 py-1.5 text-xs font-bold text-[color:var(--accent)] transition-all duration-150"
                >
                  Full Deep Dive →
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function GlossaryPage() {
  const { theme, toggleTheme } = useThemeStore();

  useEffect(() => {
    trackEvent("glossary_visit");
  }, []);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return TERMS.filter(t => {
      const matchCat = activeCategory === "All" || t.category === activeCategory;
      const matchQ = !q || t.term.toLowerCase().includes(q) || t.short.toLowerCase().includes(q) || t.long.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    }).sort((a, b) => a.term.localeCompare(b.term));
  }, [query, activeCategory]);

  const countByCategory = useMemo(() => {
    const counts: Record<string, number> = { All: TERMS.length };
    TERMS.forEach(t => { counts[t.category] = (counts[t.category] ?? 0) + 1; });
    return counts;
  }, []);

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[color:var(--foreground)] relative">
      <div className="pointer-events-none absolute inset-0 -z-10 technical-grid opacity-20" />
      <div className="pointer-events-none absolute -right-32 top-0 -z-10 h-[500px] w-[500px] rounded-full bg-[var(--accent)]/10 blur-3xl" />

      <SiteHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        showHomeLink
        badgeText="Learn Academy"
      />

      {/* Breadcrumb */}
      <div className="border-b border-[var(--border)] bg-[var(--bg-elevated)]">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 h-10 flex items-center gap-2 text-xs text-[color:var(--muted)] font-mono">
          <Link href="/learn" className="hover:text-[color:var(--accent)] transition-colors">← Learn</Link>
          <span>/</span>
          <span className="text-[color:var(--accent)]">Systems Glossary</span>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-5 sm:px-8 py-12 space-y-10">

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-4 max-w-2xl"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[color:var(--muted)] font-mono">Reference</p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
              Systems <span className="grad-text">Glossary</span>
            </h1>
          </div>
          <p className="text-base text-[color:var(--muted)] leading-relaxed">
            {TERMS.length} terms across {CATEGORIES.length - 1} categories — from HTTP basics to distributed systems patterns. Search for anything.
          </p>

          {/* Search */}
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[color:var(--muted)]">
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
              </svg>
            </div>
            <input
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); setExpandedId(null); }}
              placeholder="Search terms, concepts, acronyms…"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 py-3 text-sm text-[color:var(--foreground)] placeholder:text-[color:var(--muted)] outline-none focus:border-[var(--accent)] transition-all duration-150"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--muted)] hover:text-[color:var(--foreground)] transition-colors text-lg leading-none"
              >
                ×
              </button>
            )}
          </div>
        </motion.div>

        {/* Category filters */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.06 }}
          className="flex flex-wrap gap-2"
        >
          {CATEGORIES.map(cat => {
            const count = countByCategory[cat] ?? 0;
            const active = activeCategory === cat;
            const color = CATEGORY_COLORS[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => { setActiveCategory(cat); setExpandedId(null); }}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-all duration-150 ${
                  active
                    ? cat === "All"
                      ? "border-[var(--accent)]/50 bg-[var(--accent)]/15 text-[color:var(--accent)]"
                      : `${color} opacity-100`
                    : "border-[var(--border)] bg-[var(--surface)] text-[color:var(--muted)] hover:text-[color:var(--foreground)] hover:border-[var(--border)]"
                }`}
              >
                {cat}
                <span className={`text-[9px] rounded-full px-1.5 py-0.5 ${active ? "bg-[var(--bg)]/30" : "bg-[var(--bg-elevated)]"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </motion.div>

        {/* Results */}
        <motion.div layout className="space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <div className="size-10 mx-auto rounded-xl bg-muted/30 border border-border/80 flex items-center justify-center text-muted-foreground">
                <FiSearch className="size-5" />
              </div>
              <p className="text-base font-semibold text-[color:var(--foreground)]/60">No terms match &quot;{query}&quot;</p>
              <p className="text-sm text-[color:var(--foreground)]/35">Try a shorter search or browse by category above.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 pb-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[color:var(--foreground)]/30 font-mono">
                  {filtered.length} {filtered.length === 1 ? "Term" : "Terms"}
                  {query && ` for "${query}"`}
                  {activeCategory !== "All" && ` in ${activeCategory}`}
                </p>
              </div>
              {filtered.map(term => (
                <TermCard
                  key={term.id}
                  term={term}
                  expanded={expandedId === term.id}
                  onToggle={() => setExpandedId(prev => prev === term.id ? null : term.id)}
                />
              ))}
            </>
          )}
        </motion.div>

      </div>
    </main>
  );
}
