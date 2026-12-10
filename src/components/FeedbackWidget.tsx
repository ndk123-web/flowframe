"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { FiCopy, FiMessageSquare, FiSend } from "react-icons/fi";
import { useFeedbackWidgetStore } from "@/store/useFeedbackWidgetStore";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToastStore } from "@/store/useToastStore";
import { SUPPORT_EMAIL } from "@/lib/site";
import { trackEvent } from "@/lib/analytics";
import { cn } from "cn";

const CATEGORIES = [
  { id: "bug", label: "Bug Report" },
  { id: "feature", label: "Feature Request" },
  { id: "review", label: "General Review" },
] as const;

type CategoryId = (typeof CATEGORIES)[number]["id"];

export default function FeedbackWidget({ forceShow = false }: { forceShow?: boolean }) {
  const pathname = usePathname() || "";
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const open = useFeedbackWidgetStore((s) => s.open);
  const setOpen = useFeedbackWidgetStore((s) => s.setOpen);
  const [category, setCategory] = useState<CategoryId>("bug");
  const [message, setMessage] = useState("");
  const showToast = useToastStore((s) => s.showToast);

  const visible =
    forceShow ||
    normalizedPath.startsWith("/workspace") ||
    normalizedPath.startsWith("/dashboard/workspace") ||
    normalizedPath.startsWith("/learn") ||
    normalizedPath.startsWith("/scenarios");

  // Editor routes render the shared canvas action stack (feedback + Relay) and
  // the scenario canvas embeds feedback in its playback controls, so the global
  // floating trigger is hidden there to avoid a duplicate/overlap.
  const isEditorRoute =
    normalizedPath === "/workspace" ||
    /^\/dashboard\/workspace\/[^/]+\/[^/]+$/.test(normalizedPath);
  const isScenarioCanvas = /^\/scenarios\/[^/]+$/.test(normalizedPath);

  // The dialog itself stays mounted everywhere so the nudge can open it from
  // any page.
  const showFloatingTrigger = visible && !isEditorRoute && !isScenarioCanvas;

  const categoryLabel =
    CATEGORIES.find((c) => c.id === category)?.label ?? "General Review";

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      trackEvent("feedback_clicked", {
        location: "floating_widget",
        action: "open",
      });
    }
  };

  const sendViaEmail = () => {
    const subject = `FlowFrame Feedback — ${categoryLabel}`;
    const body = `Category: ${categoryLabel}\n\n${message.trim() || "(no message provided)"}`;
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    trackEvent("feedback_clicked", {
      location: "floating_widget",
      action: "send_email",
      category,
    });
    showToast("Opening your email client…", "info");
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      showToast("Email address copied", "success");
      trackEvent("feedback_clicked", {
        location: "floating_widget",
        action: "copy_email",
      });
    } catch {
      showToast(`Copy failed — email is ${SUPPORT_EMAIL}`, "info");
    }
  };

  return (
    <>
      {showFloatingTrigger && (
        <button
          type="button"
          onClick={() => handleOpenChange(true)}
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[color:var(--foreground)] shadow-lg transition hover:border-[var(--accent)] hover:text-[color:var(--accent)]"
          aria-label="Open feedback form"
        >
          <FiMessageSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Feedback</span>
        </button>
      )}

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FiMessageSquare className="h-4 w-4 text-[color:var(--accent)]" />
              Share feedback
            </DialogTitle>
            <DialogDescription>
              Found a bug or have an idea? Send it straight to our inbox.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition",
                    category === item.id
                      ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[color:var(--accent)]"
                      : "border-[var(--border)] text-[color:var(--muted)] hover:text-[color:var(--foreground)]",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your feedback, steps to reproduce, or the feature you'd like to see…"
              rows={5}
              className="resize-none"
            />

            <p className="text-[11px] text-[color:var(--muted)]">
              We&apos;ll open your email app, or you can reach us directly at{" "}
              <span className="font-mono">{SUPPORT_EMAIL}</span>.
            </p>
          </div>

          <DialogFooter className="gap-2 sm:justify-between">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyEmail}
              className="gap-1.5"
            >
              <FiCopy className="h-3.5 w-3.5" />
              Copy email
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={sendViaEmail}
              className="gap-1.5"
            >
              <FiSend className="h-3.5 w-3.5" />
              Send via Email
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
