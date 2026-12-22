"use client";

import { MessageCircle, Users } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  MAX_CHILD_AGE,
  findPartyProblem,
  resizeAges,
  type Party,
} from "@/lib/inquiry";
import { WHATSAPP_URL } from "@/lib/contactInfo";
import { FIELD_CLASS, fieldBorder } from "./formStyles";
import type { BookingSettings } from "@/lib/sanity/queries";

type PartyInputProps = Readonly<{
  value: Party;
  onChange: (party: Party) => void;
  settings: BookingSettings;
  showErrors: boolean;
}>;

/**
 * Age fields are positional: children are only added or removed at the end,
 * so the 1-based slot number is a stable identity for each field.
 */
function childSlots(ages: Array<number | null>) {
  return ages.map((age, i) => ({ slot: i + 1, age }));
}

export default function PartyInput({
  value,
  onChange,
  settings,
  showErrors,
}: PartyInputProps) {
  const t = useTranslations("pricing");
  const problem = findPartyProblem(value, settings);
  const tooMany = problem === "tooMany";
  const maxChildren = Math.max(settings.maxPeople - 1, 0);

  function setChildren(children: number) {
    onChange({
      ...value,
      children,
      childrenAges: resizeAges(value.childrenAges, children),
    });
  }

  function setAge(index: number, raw: string) {
    const childrenAges = [...value.childrenAges];
    childrenAges[index] = raw === "" ? null : Number(raw);
    onChange({ ...value, childrenAges });
  }

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-2 text-sm font-medium text-[var(--muted)]">
          <span className="flex items-center gap-2">
            <Users className="h-4 w-4" aria-hidden="true" />
            {t("adultsLabel")}
          </span>
          <select
            value={value.adults}
            onChange={(e) =>
              onChange({ ...value, adults: Number(e.target.value) })
            }
            className={`${FIELD_CLASS} ${fieldBorder(false)}`}
          >
            {Array.from(
              { length: settings.maxAdults + 1 },
              (_, i) => i + 1,
            ).map((count) => (
              <option key={count} value={count}>
                {count > settings.maxAdults ? `${count}+` : count}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium text-[var(--muted)]">
          {t("childrenLabel")}
          <select
            value={value.children}
            onChange={(e) => setChildren(Number(e.target.value))}
            className={`${FIELD_CLASS} ${fieldBorder(false)}`}
          >
            {Array.from({ length: maxChildren + 1 }, (_, i) => i).map(
              (count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ),
            )}
          </select>
        </label>
      </div>

      {value.children > 0 && (
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium text-[var(--muted)]">
            {t("childrenAgesLabel")}
          </legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {childSlots(value.childrenAges).map(({ slot, age }) => {
              const invalid = showErrors && age === null;
              return (
                <label
                  key={slot}
                  className="grid gap-1 text-xs text-[var(--muted)]"
                >
                  {t("childAgeLabel", { number: slot })}
                  <select
                    value={age ?? ""}
                    onChange={(e) => setAge(slot - 1, e.target.value)}
                    aria-invalid={invalid || undefined}
                    className={`${FIELD_CLASS} px-3 py-2 ${fieldBorder(invalid)}`}
                  >
                    <option value="">–</option>
                    {Array.from({ length: MAX_CHILD_AGE + 1 }, (_, i) => i).map(
                      (years) => (
                        <option key={years} value={years}>
                          {years}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              );
            })}
          </div>
          {showErrors && problem === "childAge" && (
            <p className="text-sm text-rose-700" role="alert">
              {t("childAgeError")}
            </p>
          )}
        </fieldset>
      )}

      {tooMany && (
        <div
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-[var(--foreground)]"
          role="alert"
        >
          <p>{t("largerParties", { max: settings.maxPeople })}</p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-2 font-semibold text-[var(--brand)] underline underline-offset-2"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}
