import type { ReactNode } from "react";

/** Small uppercase label above a home page section or heading. */
export default function Eyebrow({
  className = "",
  children,
}: Readonly<{ className?: string; children: ReactNode }>) {
  return (
    <p
      className={`text-xs font-semibold tracking-[0.2em] text-[var(--muted)] uppercase ${className}`}
    >
      {children}
    </p>
  );
}
