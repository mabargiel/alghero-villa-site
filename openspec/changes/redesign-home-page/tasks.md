## 1. CMS: home page images (`alghero-villa-cms`)

- [x] 1.1 Add a `homePage` singleton per design D3. It has hero poster, phone photo and video fields, the five section images, 4 tiles, a gallery of 5 and the host photo, all with Polish titles and help text. List it in the Studio structure as "Strona główna". Verify: `npm run build` in `alghero-villa-cms` passes, and the Studio shows one "Strona główna" form with the fields in page order.
- [x] 1.2 Write a one-off migration script (`scripts/migrate-home-page.ts`) that copies the current assets into the new slots on a chosen dataset without deleting the old documents. Verify: run it on the dev dataset, then open "Strona główna" and see the current photos in their slots.
- [x] 1.3 Add GROQ `getHomePage()` and its types in `app/src/lib/sanity/queries.ts`, including image dimensions for D4. Verify: `npm run build` in `app/` passes and the query returns data on the dev dataset.

## 2. Translations

- [x] 2.1 Add all new `home.*` keys to the 6 locale files: hero, highlights, the section eyebrows, titles, bodies and links, tiles, the "New for summer 2027" line, location distances, the booking strip and the nav "Check availability". EN uses the PRD wording. The other locales are translated now, with the PL review originals per D7. Verify: every new key exists in all 6 files (a script diff of key sets prints nothing).
- [x] 2.2 Add `reviews.*` (eyebrow, rating line, arrow and region labels, `items[]`) and `footer.*` (column headings, CIN, map and contact-form labels, copyright with `{year}`, credit) to all 6 locales. Verify: same key-set diff.
- [x] 2.3 Update the `/villa` gazebo description in all 6 locales to the PRD wording. Verify: `/villa#ext-summer-kitchen` shows the new sentence in EN and PL.
- [x] 2.4 Remove the obsolete keys in all locales: `amenity1–6`, `amenitiesTitle/Subtitle`, `ctaTitle/Description` (home), `heroHeadline*`, `discoverSubtitle`, `area*`, `scroll*`. Verify: `npm run lint` and `npm run build` pass with no missing-message warnings.

## 3. Building blocks

- [x] 3.1 Rework `HeroMedia` per D2: a client-side mounted desktop video with poster, a phone-only photo, the reduced-motion fallback and the `videoLight` switch. Drop the photo rotation. Verify: on the preview deploy the Network tab at 390 px shows no request for the mp4, and at 1440 px the poster paints before the video.
- [x] 3.2 Build `SplitSection` per D1 (side, tone, object position, optional CTA and children). Verify: it renders all five sections in 3.6 with correct sides and backgrounds at 390 px and 1366 px.
- [x] 3.3 Build `HighlightsStrip`, with 6 items in one row on desktop and 2×3 on phone, and `FeatureTiles`, with 4 tiles in a row on desktop and 2×2 on phone, linking to `/villa` anchors. Both read `SHOW_RELAXATION_AREA_NEW` from `src/config/features.ts`. Verify: flipping the constant to `false` removes both badges and the line under the tiles.
- [x] 3.4 Build `GalleryStrip` per D4: a 7-column grid with span derived from the aspect ratio, and a scroll-snap strip on phone. Verify: with the PRD's 2 wide + 3 tall photos the desktop row fills exactly, and at 390 px there is no page-level horizontal scroll.
- [x] 3.5 Build `ReviewsCarousel` per D5 (arrows on desktop, dots on phone, accessible labels) and `BookingStrip` (host photo in a circle, "Check availability" opening the modal, WhatsApp `https://wa.me/393207171841`). Verify: keyboard Tab reaches both arrows, and the arrows move the row by one card. The WhatsApp link opens the chat.

## 4. Page, navigation and footer

- [x] 4.1 Rewrite `src/app/[locale]/page.tsx` to render the 11 sections in the spec order, using `getHomePage()`. Remove `BookingBar`, `AreaHighlights`, Amenities and `CtaSection` from the page and delete components that are no longer used. Verify: `npm run build` passes, `npm run lint` passes with no unused imports, and the page matches the preview at 390 px and 1366 px.
- [x] 4.2 Show the logo in `TopNav` on the home page and add the nav "Check availability" button. Verify: the logo is visible on `/` and `/villa`, and the button opens the modal.
- [x] 4.3 Replace the footer in `src/app/[locale]/layout.tsx` with the 3-column footer from the `site-footer` spec. The year comes from `new Date().getFullYear()`. Verify: every link in the spec scenario works on the preview deploy, and "Cookie preferences" reopens the consent dialog.
- [ ] 4.4 Upload the volleyball court photo (B1) to the `/villa` sports-court slot. Verify: `/villa#ext-sports-court` shows it.

- [x] 4.5 Design review changes: title font, earlier card style, wider photos, hero slideshow at full screen with the scroll hint, one-row navigation with a language list, social links in the footer, contrast tokens. Verify: axe-core reports no contrast violations on any page, and the navigation stays on one row in all 6 locales at 320–1366 px.
- [x] 4.6 Second design review: large hero logo with the location line, menu on the left at the top of the home page, titles in Cormorant Garamond 500 italic, hero photos without a full overlay. Verify: measured contrast of white text on every hero photo is at least 4.5:1 (logo 3:1) at 375 and 1440 px.

## 5. Release

- [ ] 5.1 Run the migration script on `production`, deploy the Studio, and open a preview deploy of the app. Check all 6 locales at 390, 768, 1366 and 1920 px for overflow, wrong crops and untranslated strings. Verify: checklist signed off in the PR description.
- [ ] 5.2 After merge, ask Agata to upload the PRD photo set (`WDROZENIE strona glowna 12.2026`, files 01–21 and the video) into "Strona główna". Verify: the production home page shows the new photos.
- [ ] 5.3 Follow-up PR: remove the `homeSection` and `areaHighlight` schema types and the hero `images[]` field from the CMS, and delete their documents. Verify: Studio build passes and the home page is unchanged.

## Workflow follow-up

- Before archiving: the main specs `hero-booking-bar`, `hero-logo` and `area-highlights-cards` (and 29 other main specs) lack a `## Requirements` section, so `openspec archive` refuses to apply deltas to them. Fix their structure in a separate docs commit first.
