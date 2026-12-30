"use client";

import { Phone, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import SocialIcon from "@/components/SocialIcon";
import { CONTACT_EMAIL, PHONES, SOCIAL_LINKS } from "@/lib/contactInfo";

const VILLA_COORDS = "40.58021945061172,8.3685655685544";
const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${VILLA_COORDS}`;

const contactLinkClass =
  "inline-flex items-center gap-3 text-sm font-medium text-[var(--foreground)] transition hover:text-[var(--brand)]";

export default function ContactInfoPanel() {
  const t = useTranslations("contact");

  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="relative">
        <a
          href={DIRECTIONS_URL}
          target="_blank"
          rel="noreferrer"
          className="group relative block aspect-square overflow-hidden rounded-2xl"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/map-alghero.png"
            alt={t("mapAlt")}
            className="h-full w-full object-cover transition group-hover:brightness-95"
          />
          <span className="pointer-events-none absolute inset-2 rounded-xl border border-black/8" />
        </a>
        {/* CTA button — half outside the map */}
        <a
          href={DIRECTIONS_URL}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-2 left-1/2 z-10 -translate-x-1/2 translate-y-1/2 rounded-xl bg-[var(--brand)] px-10 py-2 text-xs font-semibold tracking-[0.15em] text-white uppercase shadow-[0_16px_34px_-12px_var(--shadow-brand)] transition hover:translate-y-[calc(50%-2px)] hover:bg-[var(--accent)] hover:shadow-[0_22px_50px_-16px_var(--shadow-brand-strong)]"
        >
          {t("getDirections")}
        </a>
      </div>

      <div className="flex flex-col gap-3">
        {PHONES.map((phone) => (
          <a key={phone.href} href={phone.href} className={contactLinkClass}>
            <Phone className="h-4 w-4 text-[var(--brand)]" strokeWidth={1.8} />
            {phone.display}
          </a>
        ))}
        <a href={`mailto:${CONTACT_EMAIL}`} className={contactLinkClass}>
          <Mail className="h-4 w-4 text-[var(--brand)]" strokeWidth={1.8} />
          {CONTACT_EMAIL}
        </a>
      </div>

      <div className="flex items-center gap-4 text-[var(--accent-sky)]">
        {SOCIAL_LINKS.map((social) => (
          <a
            key={social.icon}
            className="inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 transition hover:underline"
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <SocialIcon name={social.icon} className="h-5 w-5" />
            {social.label}
          </a>
        ))}
      </div>
    </div>
  );
}
