import { getTranslations } from "next-intl/server";
import CookiePreferencesButton from "@/components/CookiePreferencesButton";
import SocialIcon from "@/components/SocialIcon";
import { Link } from "@/i18n/navigation";
import {
  CONTACT_EMAIL,
  PHONES,
  SOCIAL_LINKS,
  WHATSAPP_URL,
} from "@/lib/contactInfo";

const MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=Villa+Monte+Calvia+Alghero";

const linkClass =
  "underline-offset-4 transition hover:text-[var(--brand)] hover:underline";

export default async function SiteFooter() {
  const t = await getTranslations("footer");
  const common = await getTranslations("common");

  return (
    <footer className="w-full border-t border-[var(--surface-strong)] bg-[var(--background)] text-base">
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
        <div className="grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
          <div className="space-y-1 text-[var(--foreground)]">
            <h2 className="mb-2 font-sans font-bold text-[var(--foreground)] not-italic">
              Villa Monte Calvia
            </h2>
            <p>{t("address")}</p>
            <p>CIN: IT090003C2000T8152</p>
            <ul className="flex gap-3 pt-4">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.icon}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand)] text-white transition hover:bg-[var(--brand-hover)]"
                  >
                    <SocialIcon name={social.icon} className="h-5 w-5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-sans font-bold text-[var(--foreground)] not-italic">
              {t("contactTitle")}
            </h2>
            <ul className="space-y-1.5 text-[var(--foreground)]">
              {PHONES.map((phone) => (
                <li key={phone.href}>
                  <a href={phone.href} className={linkClass}>
                    {phone.display}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
                  {CONTACT_EMAIL}
                </a>
              </li>
              <li>
                <Link href="/contact" className={linkClass}>
                  {t("contactForm")}
                </Link>
              </li>
              <li>
                <a
                  href={MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {t("map")}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 font-sans font-bold text-[var(--foreground)] not-italic">
              {t("infoTitle")}
            </h2>
            <ul className="space-y-1.5 text-[var(--foreground)]">
              <li>
                <Link href="/house-rules" className={linkClass}>
                  {common("houseRules")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className={linkClass}>
                  {common("privacyPolicy")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className={linkClass}>
                  {common("cookiePolicy")}
                </Link>
              </li>
              <li>
                <CookiePreferencesButton />
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[var(--surface-strong)] pt-6 text-sm text-[var(--foreground)] md:flex-row md:justify-between">
          <p>{t("copyright", { year: new Date().getFullYear() })}</p>
          <p>
            {t("credit")}{" "}
            <a
              href="https://github.com/mabargiel/alghero-villa-site"
              target="_blank"
              rel="noreferrer"
              className={linkClass}
            >
              Mateusz Bargiel
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
