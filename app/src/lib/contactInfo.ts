/** The villa's public contact details, shown on the site and in emails. */
export const CONTACT_EMAIL = "contact@montecalvia.com";
export const WHATSAPP_URL = "https://wa.me/393207171841";

/** The first number is the Italian one, also used for WhatsApp. */
export const PHONES = [
  { display: "+39 320 717 1841", href: "tel:+393207171841" },
  { display: "+48 500 290 390", href: "tel:+48500290390" },
] as const;

export const SOCIAL_LINKS = [
  {
    icon: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/villamontecalvia/",
  },
  {
    icon: "googlemaps",
    label: "Google",
    href: "https://www.google.com/search?kgmid=/g/11yy4gd_gs&q=Villa+Monte+Calvia",
  },
] as const;
