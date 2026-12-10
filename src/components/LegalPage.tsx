"use client";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import LegalMarkdown from "@/components/LegalMarkdown";
import { useThemeStore } from "@/store/useThemeStore";

export default function LegalPage({
  content,
  badgeText = "Legal",
}: {
  content: string;
  badgeText?: string;
}) {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[color:var(--foreground)] transition-colors duration-200">
      <SiteHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        badgeText={badgeText}
      />
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <LegalMarkdown content={content} />
      </main>
      <SiteFooter />
    </div>
  );
}
