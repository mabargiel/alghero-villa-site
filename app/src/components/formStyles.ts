/** Class strings shared by the booking forms (pricing modal and /contact). */

export const PRIMARY_BUTTON_CLASS =
  "rounded-xl bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_var(--shadow-brand)] transition hover:-translate-y-0.5 hover:bg-[var(--brand-hover)] hover:shadow-[0_12px_32px_-8px_var(--shadow-brand-strong)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";

export const FIELD_CLASS =
  "rounded-xl border bg-white px-4 py-3 text-base text-[var(--foreground)] focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-1 focus:outline-none";

/** Error-aware border for a form field. */
export function fieldBorder(invalid: boolean): string {
  return invalid ? "border-rose-300" : "border-[var(--surface-strong)]";
}
