import Link from "next/link";
import { cn } from "cn";

export default function LegalNotice({
  className,
  prefix = "By continuing",
}: {
  className?: string;
  prefix?: string;
}) {
  return (
    <p
      className={cn(
        "text-[11px] leading-relaxed text-[color:var(--muted)]",
        className,
      )}
    >
      {prefix}, you agree to FlowFrame&apos;s{" "}
      <Link
        href="/terms"
        className="underline underline-offset-2 text-[color:var(--accent)] hover:opacity-80"
      >
        Terms of Service
      </Link>
      ,{" "}
      <Link
        href="/privacy"
        className="underline underline-offset-2 text-[color:var(--accent)] hover:opacity-80"
      >
        Privacy Policy
      </Link>
      , and{" "}
      <Link
        href="/refund"
        className="underline underline-offset-2 text-[color:var(--accent)] hover:opacity-80"
      >
        Refund Policy
      </Link>
      .
    </p>
  );
}
