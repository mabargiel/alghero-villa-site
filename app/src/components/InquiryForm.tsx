"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ContactProblem } from "@/lib/inquiry";

export type InquiryFormValues = {
  firstName: string;
  email: string;
  phone: string;
  purpose: string;
  message: string;
  acceptTerms: boolean;
  website: string;
};

export const emptyInquiryForm: InquiryFormValues = {
  firstName: "",
  email: "",
  phone: "",
  purpose: "",
  message: "",
  acceptTerms: false,
  website: "",
};

type InquiryFormProps = Readonly<{
  values: InquiryFormValues;
  onChange: (values: InquiryFormValues) => void;
  problems: ContactProblem[];
  disabled?: boolean;
}>;

function TermsLink({
  href,
  children,
}: Readonly<{ href: string; children: React.ReactNode }>) {
  return (
    <Link
      href={href}
      target="_blank"
      className="font-medium text-[var(--accent-sky)] underline underline-offset-2"
    >
      {children}
    </Link>
  );
}

export default function InquiryForm({
  values,
  onChange,
  problems,
  disabled,
}: InquiryFormProps) {
  const t = useTranslations("pricing");

  const inputClass =
    "rounded-xl border bg-white px-4 py-3 text-base text-[var(--foreground)] focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-1 focus:outline-none";
  const borderClass = (key: ContactProblem) =>
    problems.includes(key)
      ? "border-rose-300"
      : "border-[var(--surface-strong)]";
  const set =
    (field: keyof InquiryFormValues) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange({ ...values, [field]: e.target.value });

  return (
    <div className="grid gap-4">
      <label className="grid gap-2 text-sm font-medium text-[var(--muted)]">
        {t("nameLabel")} *
        <input
          name="firstName"
          required
          autoComplete="name"
          disabled={disabled}
          value={values.firstName}
          onChange={set("firstName")}
          aria-invalid={problems.includes("firstName") || undefined}
          className={`${inputClass} ${borderClass("firstName")}`}
        />
      </label>

      <label className="grid gap-2 text-sm font-medium text-[var(--muted)]">
        {t("emailLabel")} *
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          disabled={disabled}
          value={values.email}
          onChange={set("email")}
          aria-invalid={problems.includes("email") || undefined}
          className={`${inputClass} ${borderClass("email")}`}
        />
      </label>

      <label className="grid gap-2 text-sm font-medium text-[var(--muted)]">
        {t("phoneLabel")} *
        <input
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="+48 …"
          disabled={disabled}
          value={values.phone}
          onChange={set("phone")}
          aria-invalid={problems.includes("phone") || undefined}
          className={`${inputClass} ${borderClass("phone")}`}
        />
        {problems.includes("phone") && (
          <span className="text-sm text-rose-700" role="alert">
            {t("phoneError")}
          </span>
        )}
      </label>

      <label className="grid gap-2 text-sm font-medium text-[var(--muted)]">
        {t("purposeLabel")}
        <input
          name="purpose"
          maxLength={120}
          placeholder={t("purposePlaceholder")}
          disabled={disabled}
          value={values.purpose}
          onChange={set("purpose")}
          className={`${inputClass} border-[var(--surface-strong)]`}
        />
      </label>

      <label className="grid gap-2 text-sm font-medium text-[var(--muted)]">
        {t("messageLabelOptional")}
        <textarea
          name="message"
          rows={3}
          disabled={disabled}
          value={values.message}
          onChange={set("message")}
          className={`${inputClass} min-h-[88px] resize-y border-[var(--surface-strong)]`}
        />
      </label>

      <label className="flex items-start gap-3 text-sm text-[var(--muted)]">
        <input
          type="checkbox"
          name="acceptTerms"
          required
          disabled={disabled}
          checked={values.acceptTerms}
          onChange={(e) =>
            onChange({ ...values, acceptTerms: e.target.checked })
          }
          aria-invalid={problems.includes("acceptTerms") || undefined}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--brand)]"
        />
        <span
          className={
            problems.includes("acceptTerms") ? "text-rose-700" : undefined
          }
        >
          {t.rich("acceptTerms", {
            rules: (chunks) => (
              <TermsLink href="/house-rules">{chunks}</TermsLink>
            ),
            privacy: (chunks) => (
              <TermsLink href="/privacy">{chunks}</TermsLink>
            ),
            terms: (chunks) => (
              <TermsLink href="/house-rules#booking-terms">{chunks}</TermsLink>
            ),
          })}
        </span>
      </label>

      <label className="sr-only" aria-hidden="true">
        Website
        <input
          tabIndex={-1}
          autoComplete="new-password"
          className="sr-only"
          name="website"
          value={values.website}
          onChange={set("website")}
        />
      </label>
    </div>
  );
}
