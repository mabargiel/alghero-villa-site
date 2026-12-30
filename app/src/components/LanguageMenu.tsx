"use client";

import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  it: "Italiano",
  pl: "Polski",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
};

/** Current language with a drop-down list of the others. */
export default function LanguageMenu({
  className = "",
}: Readonly<{ className?: string }>) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="language-menu"
        aria-label={`${t("language")}: ${LANGUAGE_NAMES[locale]}`}
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-1.5 py-2 text-sm font-semibold tracking-[0.08em] text-[var(--nav-text)] uppercase transition hover:text-[var(--nav-text-hover)]"
      >
        {locale}
        <ChevronDown
          className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      <ul
        id="language-menu"
        hidden={!isOpen}
        className="absolute top-full right-0 mt-2 min-w-40 rounded-xl bg-white py-2 text-base text-[var(--foreground)] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.5)]"
      >
        {routing.locales.map((loc) => (
          <li key={loc}>
            <Link
              href={pathname}
              locale={loc}
              lang={loc}
              aria-current={loc === locale || undefined}
              onClick={() => setIsOpen(false)}
              className={`block px-4 py-2 transition hover:bg-[var(--background)] ${
                loc === locale ? "font-semibold text-[var(--brand)]" : ""
              }`}
            >
              {LANGUAGE_NAMES[loc]}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
