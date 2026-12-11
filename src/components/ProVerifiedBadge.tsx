import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProVerifiedBadgeProps {
  showLabel?: boolean;
  size?: "xs" | "sm";
  className?: string;
}

export default function ProVerifiedBadge({
  showLabel = true,
  size = "sm",
  className,
}: ProVerifiedBadgeProps) {
  const iconClassName = size === "xs" ? "size-3" : "size-3.5";
  const label = "Verified FlowFrame Pro member";

  if (!showLabel) {
    return (
      <span
        className={cn("inline-flex shrink-0 text-sky-500 dark:text-sky-400", className)}
        title={label}
        aria-label={label}
        role="img"
      >
        <BadgeCheck className={iconClassName} strokeWidth={2.4} />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wide text-sky-400",
        className,
      )}
      title={label}
      aria-label={label}
      role="img"
    >
      <BadgeCheck className={iconClassName} strokeWidth={2.4} />
      <span>Pro</span>
    </span>
  );
}
