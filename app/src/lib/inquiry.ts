import type { BookingSettings } from "@/lib/sanity/queries";

/** Shared by the modal, the contact page and `POST /api/contact`. */
export type Party = {
  adults: number;
  children: number;
  childrenAges: Array<number | null>;
};

export const INITIAL_PARTY: Party = {
  adults: 2,
  children: 0,
  childrenAges: [],
};

/** The contact fields of a booking request; `website` is the spam honeypot. */
export type InquiryFormValues = {
  firstName: string;
  email: string;
  phone: string;
  purpose: string;
  message: string;
  acceptTerms: boolean;
  website: string;
};

export const EMPTY_INQUIRY_FORM: InquiryFormValues = {
  firstName: "",
  email: "",
  phone: "",
  purpose: "",
  message: "",
  acceptTerms: false,
  website: "",
};

/** Whether the guest has typed anything worth asking about before closing. */
export function isInquiryDirty(form: InquiryFormValues): boolean {
  return (
    form.firstName !== "" ||
    form.email !== "" ||
    form.phone !== "" ||
    form.purpose !== "" ||
    form.message !== ""
  );
}

export type ContactDetails = {
  firstName: string;
  email: string;
  phone: string;
  acceptTerms: boolean;
};

export type PartyProblem = "adults" | "tooMany" | "childAge";
export type ContactProblem = "firstName" | "email" | "phone" | "acceptTerms";

export const MAX_CHILD_AGE = 17;
const PHONE_RE = /^\+?[\d\s()-]{6,30}$/;
// Requires a dotted domain, which the browser's `type="email"` check does not.
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{1,255}$/;

function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  return PHONE_RE.test(trimmed) && trimmed.replace(/\D/g, "").length >= 6;
}

export function partySize(party: Party): number {
  return party.adults + party.children;
}

export function findPartyProblem(
  party: Party,
  settings: BookingSettings,
): PartyProblem | null {
  if (!Number.isInteger(party.adults) || party.adults < 1) return "adults";
  if (party.adults > settings.maxAdults) return "tooMany";
  if (!Number.isInteger(party.children) || party.children < 0) return "adults";
  if (partySize(party) > settings.maxPeople) return "tooMany";
  if (party.childrenAges.length !== party.children) return "childAge";
  const agesValid = party.childrenAges.every(
    (age) =>
      typeof age === "number" &&
      Number.isInteger(age) &&
      age >= 0 &&
      age <= MAX_CHILD_AGE,
  );
  return agesValid ? null : "childAge";
}

export function findContactProblems(details: ContactDetails): ContactProblem[] {
  const problems: ContactProblem[] = [];
  if (!details.firstName.trim()) problems.push("firstName");
  if (!isValidEmail(details.email)) problems.push("email");
  if (!isValidPhone(details.phone)) problems.push("phone");
  if (!details.acceptTerms) problems.push("acceptTerms");
  return problems;
}

/** Keeps the age list the same length as the children count. */
export function resizeAges(
  ages: Array<number | null>,
  children: number,
): Array<number | null> {
  return Array.from({ length: children }, (_, i) => ages[i] ?? null);
}
