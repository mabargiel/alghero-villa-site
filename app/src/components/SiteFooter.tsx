import { getTranslations } from "next-intl/server";
import CookiePreferencesButton from "@/components/CookiePreferencesButton";
import { Link } from "@/i18n/navigation";
import { WHATSAPP_URL } from "@/lib/inquiry";

const MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=Villa+Monte+Calvia+Alghero";

const linkClass = "transition hover:text-[var(--brand)]";

export default async function SiteFooter() {
  const t = await getTranslations("footer");
  const common = await getTranslations("common");

  return (
    <footer className="w-full bg-[var(--background)] text-sm">
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
        <div className="grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
          <div className="space-y-1 text-[var(--muted)]">
            <h2 className="mb-2 font-semibold text-[var(--foreground)]">
              Villa Monte Calvia
            </h2>
            <p>{t("address")}</p>
            <p>CIN: IT090003C2000T8152</p>
          </div>

          <div>
            <h2 className="mb-2 font-semibold text-[var(--foreground)]">
              {t("contactTitle")}
            </h2>
            <ul className="space-y-1.5 text-[var(--muted)]">
              <li>
                <a href="tel:+393207171841" className={linkClass}>
                  +39 320 717 1841
                </a>
              </li>
              <li>
                <a href="tel:+48500290390" className={linkClass}>
                  +48 500 290 390
                </a>
              </li>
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
                <a href="mailto:contact@montecalvia.com" className={linkClass}>
                  contact@montecalvia.com
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/villamontecalvia/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  Instagram @villamontecalvia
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
            <h2 className="mb-2 font-semibold text-[var(--foreground)]">
              {t("infoTitle")}
            </h2>
            <ul className="space-y-1.5 text-[var(--muted)]">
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

        <div className="mt-8 flex flex-col gap-2 border-t border-[var(--surface-strong)] pt-6 text-xs text-[var(--muted)] md:flex-row md:justify-between">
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
