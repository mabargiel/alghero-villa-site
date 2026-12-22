import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

/** Brand-coloured "Read more →" style link used across the home page. */
export default function TextLink({
  href,
  children,
}: Readonly<{ href: string; children: ReactNode }>) {
  return (
    <Link
      href={href}
      className="text-sm font-semibold text-[var(--brand)] hover:underline"
    >
      {children} →
    </Link>
  );
}
