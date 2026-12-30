import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

/** "Read more →" style link used across the home page. */
export default function TextLink({
  href,
  children,
}: Readonly<{ href: string; children: ReactNode }>) {
  return (
    <Link
      href={href}
      className="inline-flex items-center text-base font-medium text-[var(--accent-sky)] underline-offset-4 hover:underline"
    >
      {children} →
    </Link>
  );
}
