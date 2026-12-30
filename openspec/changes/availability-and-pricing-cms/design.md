# Design

## Context

See proposal.md (Why). Current state:

- **CMS model.** `pricingConfig` (Sanity) holds `baseRanges[]` of `{ label, startDate, endDate (inclusive), pricePerDay, promotions[] }`. A promotion is `{ label, start, end, type: percentage | fixed, value }` nested inside its range. There is also a `perks[]` field.
- **Where the config is read.** `getPricingConfig()` (ISR, 300 s) is read in `[locale]/layout.tsx` and handed to `PricingModalProvider`, so every page has it client-side. `api/contact` reads it again to price the inquiry.
- **Calendar.** `AvailabilityCalendar` disables past days and days without a price. `MIN_NIGHTS = 5` is a constant (the spec says 7). Guests are a single number from 1 to 12.
- **Fees.** `PriceSummary` hard-codes `DEPOSIT_AMOUNT = 800` and calls cleaning "included". There is no cleaning fee in the total.
- **Inquiry API.** `POST /api/contact` validates the payload, rate-limits 5 requests per 10 minutes per IP in memory, prices the stay, and sends an owner email and a guest email via Resend. It also fires a Meta Conversions API lead event, using a `consent` field for the pixel.
- **Revalidation.** `POST /api/revalidate` (Sanity webhook) calls `revalidatePath('/', 'layout')`.
- **Hospitable feed.** The feed is `reservations.ics` with `X-PUBLISHED-TTL:PT30M`. Events are timed, e.g. `DTSTART;TZID=Europe/Rome:20270627T160000` and `DTEND;TZID=Europe/Rome:20270706T100000`.
  - `SUMMARY` and `DESCRIPTION` carry guest name, phone, Airbnb profile and party size.
  - The feed carries the reservations from the portals (Airbnb, Booking, Vrbo).
  - After accepting a direct request, the owner blocks the dates once in Hospitable, which closes them on all portals. It is not yet known whether such a block also appears in this "reservations" feed.

## Goals / Non-Goals

**Goals**
- Guests can never select a stay that overlaps a reservation that is known on the server.
- The owner edits prices and blocks in a flat, readable Studio form and can see the outcome on a calendar.
- No personal data from the feed reaches a browser, a log line or the CDN.

**Non-Goals**
- Writing to Hospitable, holding dates or online payment.
- Editing prices or blocks by clicking on the Studio calendar. Version 1 of the calendar is read-only, and drag-to-block is a later change.
- Per-period minimum stay, or a "bookable from/to" window. A day without a price already means the dates are closed.
- Persisting inquiries.

## Decisions

### D1. One availability endpoint, cached for 10 minutes, bypassed on submit
`GET /api/availability` returns `{ busy: [{ from, to }], updatedAt }`:
- `from` is the first busy night.
- `to` is the checkout date, exclusive.
- Both are ISO dates with no time and are already in the villa's time zone.
- `busy` is the union of the feed's events and the CMS manual blocks, merged and sorted.

Caching:
- The feed is fetched with `fetch(HOSPITABLE_ICAL_URL, { next: { revalidate: 600, tags: ['availability'] } })`. A failed revalidation keeps serving the last good copy.
- The route itself answers with `Cache-Control: public, s-maxage=60`, so a CDN hit is at most 1 minute older than the data cache.
- **Client.** `PricingModalProvider` fetches the endpoint when the modal or the contact calendar opens, unless it already holds a response younger than 10 minutes.
- **Submit.** `POST /api/contact` reads the feed with `cache: 'no-store'` and rejects overlapping stays (D7).
- **Webhook.** `revalidateTag('availability')` is added to the Sanity webhook, so new manual blocks show up at once.

*Why 10 minutes:* Hospitable declares a 30-minute TTL, so fetching more often rarely gets new data. Fetching on every page view would add the feed's latency to the modal. The submit check closes the remaining gap.

*Alternatives:* fetch in the layout and ship the data with the HTML. Rejected, because it ties freshness to page ISR (300 s plus the webhook) and puts the data in every page's payload. A cron that writes busy days into Sanity was also rejected: it needs a write token and creates a second copy of the data.

### D2. In-house iCal parser instead of `node-ical`
The feed uses a tiny subset of RFC 5545. The parser in `lib/availability/ical.ts`:
- unfolds continuation lines;
- splits the input into `VEVENT` blocks;
- reads only `DTSTART`, `DTEND` and `STATUS`, and skips events with `STATUS:CANCELLED`;
- converts each value to a villa-local date:
  - `VALUE=DATE` values are used as is;
  - `TZID=Europe/Rome` values use the date part of the local timestamp;
  - UTC `…Z` values are converted to Europe/Rome before taking the date.

The busy nights are `[startDate, endDate)`. All other properties are dropped while parsing and are never stored.

*Why:* `node-ical` pulls in `moment-timezone` and parses every property, PII included. About 80 lines of tested code cover the real feed.

*Alternative:* `node-ical` with a post-filter. Rejected for bundle weight and because it materializes PII we do not want.

### D3. Price periods with priority
The new `pricingConfig`:

```
pricingConfig {
  periods[]: { label, startDate, endDate /* last night, inclusive */,
               pricePerNight /* € shown to guests */,
               priority /* 1–9, default 1 */, isPromotion /* bool */ }
  blocks[]:  { startDate, endDate /* last blocked night, inclusive */, note /* owner only */ }
  settings:  { cleaningFee /* 450 */, minNights /* 7 */, depositAmount /* 1000 */,
               checkInFrom /* "16:00" */, checkInUntil /* "22:00" */, checkOutBy /* "10:00" */,
               maxAdults /* 10 */, maxPeople /* 12 */ }
}
```

The price of a night is the `pricePerNight` of the highest-priority period that covers it.
- Two overlapping periods with the same priority are a validation error, so there is never a tie.
- If the winner has `isPromotion`, the "was" price is the next-highest covering period. That drives the strike-through display and the "Promotion" calendar marker.
- Nights without any covering period are unpriced and therefore not bookable.

**Studio UX:**
- The form is grouped as "Ceny", "Blokady" and "Ustawienia rezerwacji".
- Each period previews as "Lato · 1 lip – 31 sie · 1215 €/noc · priorytet 1 · promocja".
- Validation messages are in Polish and name the clashing periods.
- Fields carry help text: "Wyższy priorytet wygrywa, gdy okresy się nakładają."

*Alternatives:* keep nested promotions (rejected: this is the hard-to-use part). Use explicit per-day overrides (rejected: too many rows for a season). Sort the list and let "last one wins" (rejected: order in a list is invisible and fragile).

### D4. Booking blocks and turnover rule
A night is unavailable if it is busy in the feed, covered by a block, unpriced, or in the past. A stay `[arrival, departure)` is valid when:
- every night in it is available;
- it has at least `minNights` nights.

The departure day itself is not a night of the stay, so a guest may leave on the day another stay starts. In the calendar this means a busy night may be clicked as the end of a range but not as the start or the middle. That is a custom `disabled` matcher that depends on the current `range.from`.

### D5. Studio "Kalendarz" tool
The tool is registered in `sanity.config.ts` (`tools: [availabilityCalendarTool()]`) and built with `@sanity/ui`. It shows 12 months from the current month in a grid. Each day cell shows:
- the guest price, from the same resolver as the site, which lives in a small shared file copied into the CMS repo;
- a grey fill for busy days, without names;
- a hatched fill for manual blocks;
- a red outline for unpriced days.

Clicking a day opens a side panel with the winning period and the other periods covering that day, plus a link to edit them, or the block's note. Data comes from the Sanity client for the config and from the site's `GET /api/availability` for busy days. That route allows the Studio origins `https://*.sanity.studio` and `http://localhost:3333` through CORS.

The price resolver lives in `app/src/lib/pricing.ts`. The Studio copy is kept identical by a CI check that diffs the two files.

*Alternative:* a shared npm package. Rejected: there are two repos, a single 60-line file, and no package registry.

### D6. Price display and fees
- **Total** = Σ nightly prices + `cleaningFee`. Stage 2 shows "7 nights · 8 955 € total – everything included (cleaning and linen)".
- **Segments.** Per-segment lines appear only when a promotion applies.
- **Deposit.** The deposit comes from `settings.depositAmount` and replaces the hard-coded 800.
- **Tourist tax.** A fixed translated sentence is shown in small print.
- **What is not shown:** no discount labels and no portal comparisons.

### D7. Inquiry API contract
`POST /api/contact` body:

```
{ arriveDate, leaveDate, adults, children, childrenAges: number[], purpose?, message?,
  name, email, phone, acceptTerms: true, locale, website /* honeypot */,
  eventId?, consent? /* Meta pixel, unchanged */, fbp?, fbc? }
```

`guests = adults + children` is derived on the server, for the emails and the Meta event.

Server checks, in order:
1. rate limit;
2. honeypot;
3. required fields, including phone (`^[\d\s+()-]{6,30}$`) and `acceptTerms`;
4. party size against settings: `adults` from 1 to `maxAdults`, `adults + children` at most `maxPeople`, and `childrenAges.length === children` with each age from 0 to 17;
5. dates: `nights ≥ minNights` and every night priced;
6. availability with a fresh feed read, answering `409 { code: 'dates_unavailable' }` on overlap.

If the feed cannot be read at submit time, the inquiry is still sent and the owner email says "availability not verified". The guest sees nothing about it.

The rate limit moves to `@vercel/firewall` `checkRateLimit('booking-request')`, configured in the Vercel dashboard. The in-memory limiter stays as the fallback for local and preview runs.

*Why:* the new consent must not reuse `consent`, because that field already means pixel consent.

### D8. `/contact` uses the same form
`ContactForm` is rebuilt from the same parts as Stage 1 and Stage 3:
- the dates;
- `PartyInput` (adults, children and their ages);
- `InquiryFields`.

It posts to the same API. There is one validation module (`lib/inquiry.ts`), shared by the client and the server.

### D9. Booking terms
The booking terms are a translated block, rendered as a new `#booking-terms` section on `/house-rules`. Its numbers (`depositAmount`) are interpolated from the settings. The modal and the contact form link to it with `target="_blank"`, so the form keeps its state.

The existing House Rules paragraphs that contradict it are rewritten in all locales: the deposit of 500 € paid 3 days before arrival, and the reservation section.

## Risks / Trade-offs

- [A block set in Hospitable may not appear in the reservations feed, so the site would keep showing an accepted direct stay as free] → test it with one block before launch (task 6.2). If it does not appear, the owner also adds the same dates as a CMS block. A CMS block alone never closes the portals.
- [Hospitable may change the feed format or URL] → the parser ignores unknown properties and has unit tests on the real sample. Parse errors are logged without content, and the last good copy is served.
- [A same-day race between a portal booking and a site inquiry] → the fresh check on submit covers it. The owner still confirms by hand.
- [Making the phone required may lower inquiry volume; it was made optional in May 2026] → this is a PRD requirement. Revisit if inquiries drop.
- [The two copies of the price resolver may drift] → the CI diff check from D5.
- [The public availability endpoint reveals occupancy dates] → the same information the calendar already shows. No names, counts or sources are exposed.

## Migration Plan

1. CMS: deploy the new `pricingConfig` schema with the new fields next to the old `baseRanges`.
2. Run `scripts/migrate-pricing.ts`:
   - each range becomes a period with priority 1;
   - each promotion becomes a period with priority 2 and `isPromotion: true`, priced at `fixed` or at `round(base × (1 − pct/100))`;
   - settings get the PRD defaults.
3. Agata checks the "Kalendarz" view against the old prices.
4. App: ship the resolver, the availability endpoint and the new forms behind a preview deploy. Set `HOSPITABLE_ICAL_URL` in the Vercel Production and Preview environments. Configure the `booking-request` firewall rule.
5. Merge. Then remove `baseRanges`, `pricingRange`, `pricingPromotion`, `perks` and the old extras from the schema and the document.

Rollback: revert the app deploy. The old fields stay in the document until step 5.
