import type { BookingSettings } from "@/lib/sanity/queries";
import { isValidEmail } from "@/lib/validation";

/** Shared by the modal, the contact page and `POST /api/contact`. */
export type Party = {
  adults: number;
  children: number;
  childrenAges: Array<number | null>;
};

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

export const WHATSAPP_URL = "https://wa.me/393207171841";
