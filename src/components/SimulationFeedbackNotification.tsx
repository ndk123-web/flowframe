"use client";

import { useEffect, useState } from "react";
import { FiMessageSquare, FiX } from "react-icons/fi";
import { useFeedbackNudgeStore } from "@/store/useFeedbackNudgeStore";
import { useFeedbackWidgetStore } from "@/store/useFeedbackWidgetStore";
import { trackEvent } from "@/lib/analytics";

export default function SimulationFeedbackNotification() {
  const thirdRunReached = useFeedbackNudgeStore((s) => s.thirdRunReached);
  const nudgeDismissed = useFeedbackNudgeStore((s) => s.nudgeDismissed);
  const dismissNudge = useFeedbackNudgeStore((s) => s.dismissNudge);
  const openFeedback = useFeedbackWidgetStore((s) => s.openFeedback);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!mounted || !thirdRunReached || nudgeDismissed) return;
    const timer = setTimeout(() => dismissNudge(), 12000);
    return () => clearTimeout(timer);
  }, [mounted, thirdRunReached, nudgeDismissed, dismissNudge]);

  if (!mounted || !thirdRunReached || nudgeDismissed) return null;

  const handleGiveFeedback = () => {
    trackEvent("feedback_clicked", {
      location: "nudge_notification",
      action: "open",
    });
    dismissNudge();
    openFeedback();
  };

  const handleDismiss = () => {
    trackEvent("feedback_clicked", {
      location: "nudge_notification",
      action: "dismiss",
    });
    dismissNudge();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 top-24 sm:top-28 z-[60] w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-3.5 pr-9 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss feedback notification"
        className="absolute right-2 top-2 rounded-md p-1 text-[color:var(--muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[color:var(--foreground)]"
      >
        <FiX className="h-3.5 w-3.5" />
      </button>

      <div className="flex items-start gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-[color:var(--accent)]">
          <FiMessageSquare className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[color:var(--foreground)]">
            How was your simulation?
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[color:var(--muted)]">
            A quick review helps us improve. Tell us what worked and what
            didn&apos;t.
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleGiveFeedback}
              className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              Give feedback
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-[11px] font-medium text-[color:var(--foreground)] transition hover:border-[var(--accent)]"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
