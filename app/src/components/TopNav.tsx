"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import CheckAvailabilityButton from "@/components/CheckAvailabilityButton";
import LanguageMenu from "@/components/LanguageMenu";
import LogoMark from "@/components/LogoMark";

const navItems = [
  { href: "/" as const, key: "home" },
  { href: "/villa" as const, key: "villa" },
  { href: "/location" as const, key: "location" },
  { href: "/gallery" as const, key: "gallery" },
  { href: "/contact" as const, key: "contact" },
];

export default function TopNav() {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The top of the home page already has the large hero logo, so the bar starts
  // without one: menu on the left, language and booking on the right.
  const overHero = pathname === "/" && !scrolled && !isOpen;

  function handleToggle() {
    setIsOpen((prev) => !prev);
  }

  function handleClose() {
    setIsOpen(false);
  }

  return (
    <header
      className={`fixed top-0 left-0 z-30 w-full transition-colors duration-200 ${
        scrolled || isOpen
          ? "bg-[var(--deep-olive)]/90 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div
        className={`mx-auto flex min-h-20 items-center justify-between gap-3 px-4 py-3 md:min-h-24 md:gap-6 md:px-6 ${
          overHero ? "lg:px-12" : "max-w-6xl"
        }`}
      >
        <Link
          href="/"
          aria-label={t("logoAria")}
          className={overHero ? "invisible lg:hidden" : ""}
        >
          <span className="block [filter:var(--nav-logo-shadow)]">
            <LogoMark className="h-14 md:h-[72px]" />
          </span>
        </Link>

        <nav
          className={`${overHero ? "mr-auto" : "ml-auto"} hidden items-center gap-7 text-[17px] font-medium tracking-[0.06em] text-[var(--nav-text)] lg:flex`}
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative transition ${
                  isActive
                    ? "text-[var(--nav-active)]"
                    : "hover:text-[var(--nav-text-hover)]"
                }`}
              >
                {t(item.key)}
                <span
                  className={`absolute -bottom-2 left-0 h-[2px] w-[70%] origin-left rounded-full bg-[var(--nav-underline)] transition-transform duration-300 ${
                    isActive
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <LanguageMenu className="ml-auto lg:ml-0" />

        <CheckAvailabilityButton className="hidden rounded-xl bg-[var(--accent-warm)] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[var(--deep-olive)] shadow-[0_8px_20px_-10px_rgba(0,0,0,0.4)] transition hover:bg-[var(--accent-warm-hover)] lg:block" />

        <button
          className="flex items-center gap-2 rounded-full border border-[var(--nav-border)] px-3 py-2 text-xs font-semibold tracking-[0.18em] text-[var(--nav-text)] uppercase lg:hidden"
          type="button"
          aria-expanded={isOpen}
          aria-controls="mobile-nav"
          onClick={handleToggle}
        >
          {t("menu")}
          <span className="relative h-4 w-4">
            <span
              className={`absolute top-1 left-0 block h-[2px] w-4 rounded-full bg-[var(--nav-hamburger)] transition ${
                isOpen ? "translate-y-[5px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute top-1/2 left-0 block h-[2px] w-4 -translate-y-1/2 rounded-full bg-[var(--nav-hamburger)] transition ${
                isOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`absolute bottom-1 left-0 block h-[2px] w-4 rounded-full bg-[var(--nav-hamburger)] transition ${
                isOpen ? "-translate-y-[5px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      <div
        id="mobile-nav"
        className={`bg-[var(--nav-mobile-bg)] text-[var(--nav-mobile-text)] lg:hidden ${
          isOpen
            ? "max-h-96 border-t border-[var(--nav-mobile-border)]"
            : "invisible max-h-0"
        } overflow-hidden transition-all`}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-6">
          {navItems.map((item) => {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium tracking-[0.08em] text-inherit transition hover:opacity-80"
                onClick={handleClose}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
