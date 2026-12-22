## 1. Price resolver and test setup

- [x] 1.1 Add `vitest` as a dev dependency in `app/` with an `npm test` script, and add it to CI next to lint and build. Verify: `npm test` runs, and CI fails on a deliberately failing test.
- [x] 1.2 Rewrite `app/src/lib/pricing.ts` around periods (design D3):
  - `resolveNight(date)` returns the winning period, the original price for promotions, or `null`;
  - `priceStay(range, config)` returns the per-period segments, the nights total, the cleaning fee and the grand total.

  Delete the old range and promotion code. Verify: unit tests cover a single season, an overlap where priority 2 wins, a promotion "was" price, a stay across two seasons, an unpriced night, and 7 × 1215 + 450 = 8955.
- [x] 1.3 Add `lib/inquiry.ts` with the shared validation (party limits, ages, phone pattern, minimum nights, required fields) used by client and server. Verify: unit tests cover each rejection rule in the `contact-form` spec and the 10 adults / 12 people limits.

## 2. Availability feed

- [x] 2.1 Implement `lib/availability/ical.ts` per D2: unfold lines, read DTSTART/DTEND/STATUS only, handle `VALUE=DATE`, `TZID=Europe/Rome` and UTC, and return `[from, to)` date pairs. Verify: unit tests use the real sample event (27.06 16:00 → 06.07 10:00 gives nights 27.06–05.07), a cancelled event, an all-day event and a folded line. A test asserts that no SUMMARY or DESCRIPTION text appears in the output.
- [x] 2.2 Implement `lib/availability/index.ts`:
  - it fetches `HOSPITABLE_ICAL_URL` with a 600 s revalidate and the `availability` tag, or with `no-store` when called for a submit;
  - it merges the feed ranges with the CMS blocks into sorted, non-overlapping ranges;
  - it returns `{ busy, updatedAt, verified }`.

  Verify: unit tests cover merging overlapping and touching ranges, and the fetch-failure path returns `verified: false`.
- [x] 2.3 Add `GET /api/availability`, returning only `{ busy, updatedAt }` with `Cache-Control: public, s-maxage=60` and CORS for `https://*.sanity.studio` and `http://localhost:3333`. Verify: `curl` on a preview deploy returns only dates, and the response headers show the cache and CORS values.
- [x] 2.4 Extend `POST /api/revalidate` to also call `revalidateTag('availability')`. Verify: publishing a block in Studio on the dev dataset shows it in `/api/availability` within a minute.
- [ ] 2.5 Add `HOSPITABLE_ICAL_URL` to `.env.example` (placeholder) and to Vercel Production and Preview. Verify: on the preview deploy, `/api/availability` returns the reservation from 27.06.2027.

## 3. CMS: pricing model and Studio calendar (`alghero-villa-cms`)

- [x] 3.1 Redefine `pricingConfig` per D3 with groups "Ceny", "Blokady" and "Ustawienia rezerwacji". It has Polish labels, help texts, defaults (450, 7, 16:00–22:00, 10:00, 1000, 10, 12), validation (last night ≥ first night, priority 1–9, no same-priority overlap naming both periods), and list previews. Keep the old fields hidden and read-only until task 5.3. Verify: `npm run build` passes. In the dev Studio, a same-priority overlap blocks publishing with a Polish message naming both periods.
- [x] 3.2 Write `scripts/migrate-pricing.ts` per the Migration Plan. Verify: on the dev dataset, every old night has the same price before and after (the script prints a per-night diff that must be empty).
- [x] 3.3 Build the "Kalendarz" Studio tool per D5: 12 months, the guest price per day, busy, blocked and unpriced styles, and a side panel with the winning and overridden periods, the block note and edit links. Use a copy of `pricing.ts`, and add a CI step that fails when the two copies differ. Verify: on the dev dataset with the migrated data, July 2027 shows 1215 € per night, the 27.06–05.07 reservation is grey, and selecting a promotion day lists both periods.

## 4. Guest-facing flow

- [x] 4.1 Extend `PricingModalProvider` to hold availability and refetch on open when it is older than 10 minutes. Feed `busy`, `blocks` and `minNights` into `AvailabilityCalendar`'s disabled matcher, with the turnover rule from D4. Remove `MIN_NIGHTS = 5`. Verify: a range ending on 27.06.2027 is selectable, a range crossing 27.06–05.07 is not, and 06.07 is selectable as an arrival. Five nights shows the 7-night warning.
- [x] 4.2 Replace `GuestCountInput` with `PartyInput` (adults, children, an age per child, the larger-parties WhatsApp message) and use it in Stage 1. Verify: 10 adults + 3 children shows the message and disables the advance button, and 2 children show two age fields.
- [x] 4.3 Rework `PriceSummary` for Stage 2 per the spec: the total including cleaning, segments only for promotions, check-in and check-out times, the deposit from settings, the tourist tax line and the Booking terms link. Remove `DEPOSIT_AMOUNT`. Verify: 7 nights in July shows "7 nights · 8 955 € total – everything included (cleaning and linen)".
- [x] 4.4 Rework `InquiryForm` for Stage 3: required phone, purpose, optional message, the `acceptTerms` checkbox with links, "Send booking request" with its note, and the "dates were just taken" state that returns to Stage 1 keeping the other fields. Verify: submitting without the phone or the checkbox is blocked, and a mocked 409 shows the message and the back button.
- [x] 4.5 Rebuild `ContactForm` from the same parts (D8) and post the same payload. Verify: `/contact` enforces the same limits and required fields as the modal, and a request from it reaches the owner inbox on preview.
- [x] 4.6 Add all new `pricing.*` and `contact.*` keys in all 6 locales, and remove the unused ones (`includedCleaning`, the old guest keys and others). Verify: a key-set diff across the locale files prints nothing, and `npm run build` shows no missing-message warnings.

## 5. Inquiry endpoint, emails and terms

- [x] 5.1 Rewrite validation in `POST /api/contact` with `lib/inquiry.ts`, the D7 payload (`adults`, `children`, `childrenAges`, `purpose`, `acceptTerms`), the price check, and a fresh availability check returning `409 { code: 'dates_unavailable' }`. Keep the Meta lead event and its `consent` field unchanged. Verify: Vitest route tests with a mocked feed cover a conflict (409, no email), an unreachable feed (accepted, owner email flagged), an unpriced night (400) and a valid request (both emails).
- [ ] 5.2 Move rate limiting to `@vercel/firewall` `checkRateLimit('booking-request')`, with the in-memory limiter as the local fallback, and configure the rule in the Vercel dashboard. Verify: on preview, the request over the limit returns 429 with the translated message.
- [ ] 5.3 Update `OwnerNotificationEmail` (the "Booking request: [dates] · [guests] · [name]" subject, all fields, the per-period split, the page language and the "availability not verified" flag) and `ConfirmationEmail` (the PRD template). Add the `ownerEmail.*` and `confirmationEmail.*` keys in all 6 locales. Verify: send both on preview and check the subject and body in EN and PL against the `confirmation-email` and `contact-form` specs.
- [x] 5.4 Add the `#booking-terms` section to `/house-rules` in all 6 locales, with the deposit interpolated from the settings. Rewrite the House Rules paragraphs that state a 500 € deposit or a 3-day deadline. Verify: `/house-rules#booking-terms` shows 1000 €, and a search of all 6 locale files for "500" and "3 days before" or its equivalents finds nothing in the House Rules.

## 6. Release

- [ ] 6.1 Run `migrate-pricing.ts` on `production`, deploy the Studio, and have Agata compare "Kalendarz" with her price list. Verify: Agata confirms by message.
- [ ] 6.2 Ask Agata to set one test block in Hospitable, then check whether it appears in `/api/availability` within 30 minutes. If it does not, add "also add a CMS block" to her process note. Verify: the outcome is written into this change's design Risks and the test block is removed.
- [ ] 6.3 Preview deploy check in EN and PL at 390 px and 1366 px: the full flow from "Check availability" to both emails, the conflict path, and the larger-parties path. Verify: checklist in the PR description.
- [ ] 6.4 After merge, remove the old `baseRanges`, `pricingRange`, `pricingPromotion`, `perks` and extras from the schema and the document. Verify: Studio build passes and prices on the site are unchanged.

## Workflow follow-up

- `pricing-cms` and most other main specs lack a `## Requirements` section, so `openspec archive` will refuse these deltas until those files are restructured.
