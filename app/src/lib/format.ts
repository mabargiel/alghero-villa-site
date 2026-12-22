/**
 * Formats a price as a whole-number decimal in the given locale, without a
 * currency symbol (used where the "€" sits in a translated sentence).
 */
export function formatPrice(locale: string, amount: number): string {
  return new Intl.NumberFormat(locale, {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

/** A whole-euro amount with the symbol after it, e.g. "8 955 €". */
export function formatEuro(locale: string, amount: number): string {
  return `${formatPrice(locale, amount)} €`;
}
