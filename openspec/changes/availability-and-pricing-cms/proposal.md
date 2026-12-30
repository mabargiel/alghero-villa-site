# Proposal

## Why

The availability calendar today shows every day that has a price as free. Booked dates never show up, so guests ask about dates that are already taken. The only way to close a date is to cut a hole in the price ranges. The pricing CMS (ranges with nested promotions) is hard to use, even for the developer.

The owner's PRD (section "Rezerwacja bezpośrednia – specyfikacja") and the follow-up decisions ask for three things:
- real availability from the Hospitable calendar;
- a full stay price that includes the cleaning fee;
- a clearer inquiry with guest details.

The site stays an inquiry tool. It never books or takes payment, and the owner blocks dates in Hospitable by hand.

## What Changes

- **Availability feed**: the server reads the Hospitable iCal export, from a secret URL kept in an env var.
  - It refreshes at least every 10 minutes, re-checks when the calendar opens if the data is stale, and always re-checks on submit.
  - Only date ranges ever leave the server. The feed's guest names, phones and profiles never do.
  - The checkout day stays free for the next arrival.
- **Manual blocks in the CMS** close dates on the site without touching Hospitable.
- **BREAKING (CMS model)**: price ranges with nested promotions are replaced by a **flat list of price periods with a priority**.
  - When periods overlap, the higher priority wins.
  - A period can be marked as a promotion, in which case the price it replaces is shown struck through.
  - A day with no price is not bookable, as today.
  - The current ranges and promotions are migrated automatically.
- **Booking settings in the CMS**: cleaning and linen fee per stay (450 €), minimum nights (7), check-in and check-out times, refundable deposit (1000 €) and party limits (10 adults, 12 people).
- **Studio calendar view** ("Kalendarz"): months showing the guest price of every day, busy days from Hospitable, manual blocks, and which period sets each price.
- **Calendar for guests**: busy and blocked days are disabled and cannot be part of a selected stay. The minimum stay comes from the CMS (today it is hard-coded to 5 in code, although the spec says 7).
- **Price shown to guests**: the total for the stay includes the cleaning fee, for example "7 nights · 8 955 € total – everything included (cleaning and linen)". A small-print tourist tax note follows. No "−10%" labels and no portal comparisons.
- **Inquiry form** (in the modal and on `/contact`):
  - adults 1–10, children with an age per child, and a total of at most 12 people;
  - over the limit, the form shows a WhatsApp prompt;
  - phone or WhatsApp is **required** (**BREAKING**, reverses the phone-optional change);
  - an optional "purpose of stay" field;
  - a required consent to the House Rules and the Privacy Policy;
  - the "Send booking request" button, with a "this is a request, not a confirmed booking" note under it.
- **Emails**: the owner email subject becomes "Booking request: [dates] · [guests] · [name]". It includes the price split per period and the site language. The guest auto-reply follows the PRD template and now states dates, nights, guests and total.
- **Booking terms**: a "Booking terms" link next to the form leads to a terms block covering advance payment, cancellation, deposit and tourist tax. The House Rules text is aligned with it: today it says a 500 € deposit paid 3 days before arrival, while the modal says 800 € and the PRD says 1000 €.
- **Out of scope**: payments, writing anything to Hospitable, automatic confirmations, and storing inquiries.

## Capabilities

### New Capabilities
- `availability-feed`: reading and serving busy dates from the Hospitable iCal export and from manual blocks.
- `pricing-studio-calendar`: the read-only month view of prices and availability in Sanity Studio.
- `booking-terms`: the terms shown to guests next to the inquiry form.

### Modified Capabilities
- `pricing-cms`: periods with priorities replace ranges and promotions. Adds manual blocks and booking settings. Removes extras and perks.
- `pricing-calendar`: busy days are disabled, and the minimum stay comes from the settings.
- `pricing-modal`: Stage 1 party fields, the Stage 2 price layout (cleaning fee, deposit from settings, tourist tax), and the Stage 3 fields and submit text.
- `contact-form`: new fields, phone required, the availability re-check and the party limit on submit.
- `confirmation-email`: the guest auto-reply restates the request and the price.

## Impact

**Code (`app/`)**:
- `lib/pricing.ts` is rewritten around periods.
- New modules: `lib/availability/` (fetch, parse, merge) and the route `GET /api/availability`.
- `AvailabilityCalendar`, `PricingModal`, `PriceSummary`, `GuestCountInput`, `InquiryForm` and `ContactForm` change.
- `api/contact/route.ts` and both email templates change.
- New booking terms content, and the House Rules text changes.

**CMS (`alghero-villa-cms`)**:
- `pricingConfig` is redefined, and `pricingRange` and `pricingPromotion` are removed.
- A new Studio tool, "Kalendarz", is added.
- A one-off migration script is added.

**Config**: new Vercel env var `HOSPITABLE_ICAL_URL` (server only). The site API sends CORS headers for the Studio origin.

**Dependencies**:
- `@vercel/firewall`, for the per-IP rate limit.
- `vitest` (dev only), for unit tests of the parser and the price resolver.
- No iCal library: an in-house parser is used (design D2).

**Translations**: new `pricing.*`, `contact.*`, `confirmationEmail.*`, `ownerEmail.*` and `bookingTerms.*` keys in all 6 locales.
