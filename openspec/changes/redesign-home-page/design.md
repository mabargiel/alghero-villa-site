# Design

## Context

See proposal.md (Why). Current state:

- **`src/app/[locale]/page.tsx`** renders, from top to bottom:
  - the hero: a centered logo, a slogan, a `BookingBar` over `HeroMedia` (photo rotation or video, with a light variant for slow connections);
  - `AreaHighlights` (4 cards);
  - the villa, garden, mini-gallery, beaches and location split sections;
  - Amenities (6 icons);
  - `CtaSection`.
- **Images come from Sanity:**
  - `hero` holds `images[]`, `mobileImage`, `video` and `videoLight`;
  - `homeSection` documents are keyed `property | interiors | garden | beaches | location`;
  - `areaHighlight` holds 4 images;
  - `miniGallery` holds exactly 5 images.
  - Queries use ISR with a 300 s revalidate.
- **Texts** live in `app/messages/{en,it,pl,es,fr,de}.json` (next-intl). `en` is the default locale.
- **The footer** is inline in `src/app/[locale]/layout.tsx`.
- **Layout reference:** "Monte Calvia – podgląd strony głównej" (desktop 960 px frame, phone 390 px frame). Copy and photo files come from the PRD tables.

## Goals / Non-Goals

**Goals**
- Match the preview's layout on desktop and phone, using the existing tokens (`--brand`, `--surface`, `--accent-*`) and fonts.
- Let the owner swap every home image in Studio without touching code.
- Keep the LCP element a poster or photo, never the video.

**Non-Goals**
- Moving page copy into Sanity.
- A CMS-driven list of reviews.
- Changing `/gallery`, `/location` or `/contact` layouts, apart from the `/villa` additions listed in the proposal.

## Decisions

### D1. One reusable split section instead of five bespoke blocks
Verandas, Villa, Garden, Beaches and Location share one layout: an image and a text block side by side on desktop, stacked on phone with the image first. One `SplitSection` component covers all five, with these props:
- `imageSide: 'left' | 'right'`;
- `tone: 'plain' | 'cream'`;
- `objectPosition` (Garden uses `50% 10%` to crop out the road);
- an optional CTA, either a link or a button;
- optional children (the Location distance table).

*Alternative:* keep the current per-section markup in `page.tsx`. Rejected, because five near-copies of 40 lines each are what made the current page hard to change.

### D2. Hero: media chosen by breakpoint, video never downloaded on phone
- **Desktop** renders `<video autoplay muted loop playsinline preload="metadata" poster=…>`. It is mounted only when `matchMedia('(min-width: 768px)')` matches and reduced motion is not requested.
- **Phone** renders only a `next/image` of the portrait photo, `priority` and `object-position: 50% 0%`.

The video element is created client-side, after the media query check. `display:none` would still download the file.

The existing `videoLight` switch for slow connections stays.

**Update after the first design review:** until a better film exists, the hero shows a slideshow of `heroImages`. The video field stays optional and, when filled, takes over on desktop. Only the first photo loads with the page; the others are requested two seconds later and shown only once loaded, so the first photo stays the LCP candidate. A pause button covers WCAG 2.2.2.

Contrast comes from photo choice and local shading. The owner rejected darkened photos, so there is no overlay over the whole image: `.hero-text-scrim` shades only the text block, the navigation and the scroll hint and fades out around them, and the text has a soft shadow. Photos with deep blue, green or dusk tones work best; very bright photos (white walls, pale sky behind the text) should not be used in the hero.

*Alternative:* `<source media>` inside `<video>`. Rejected, because Safari ignores `media` on `<source>`.

**Call-to-action colour:** over the hero and in the navigation the "Check availability" button is gold (`--accent-warm` with `--deep-olive` text, 7.9:1), because a cream button blends with the white logo and text. On light backgrounds the button stays green.

### D3. Sanity: one `homePage` singleton replaces `homeSection`, `areaHighlight` and the hero image list
Images are grouped per section in a single document, so the owner sees the page top to bottom in one form:

```
homePage {
  heroImages: mediaImage[1..6]      // slideshow, in order
  heroMobile: mediaImage            // 786×1320 portrait
  heroVideo: file (mp4), heroVideoLight: file (mp4)
  verandas, villa, garden, beaches, location: mediaImage
  tiles: { outdoorKitchen, sportsCourt, bedrooms, relaxationArea }: mediaImage
  gallery: mediaImage[5]
  hostPhoto: mediaImage             // square, shown in a circle
}
```

Field titles and help text are in Polish, like the rest of the Studio. `mediaImage` already carries alt text and hotspot.

Migration: a one-off script copies today's assets into the new slots (hero mobile, property → villa, garden, beaches, location, the 4 area images → tiles where they map, mini-gallery → gallery). Agata then replaces them with the PRD files. The old types are deleted in the same change.

*Alternative:* add more `sectionKey` values to `homeSection`. Rejected, because a list of loose documents keyed by a radio button is exactly the "hard to use" Studio UX the user wants gone.

### D4. Wide vs. tall gallery photos come from the image's aspect ratio
- A photo whose `metadata.dimensions.aspectRatio` is 1.2 or more spans 2 columns of a 7-column grid at 250 px height.
- On phone, the gallery is a `scroll-snap-type: x mandatory` strip: wide items are about 350 px wide and tall items about 200 px.
- With a 2-wide + 3-tall set the grid adds up to exactly 7 columns. Any other mix still renders, with the grid using `grid-auto-flow: dense` and the last row allowed to be short.

*Alternative:* a "wide" checkbox per image. Rejected, because it is one more thing for the owner to get wrong.

### D5. Carousels are CSS scroll-snap plus a little JS
The reviews and the phone gallery use native horizontal scroll with `scroll-snap`.
- Desktop arrows call `scrollBy` by one card width.
- Phone dots reflect the active card through an `IntersectionObserver`.
- About 2.5 cards are visible on desktop, achieved with a card width of `calc((100% - 2 * gap) / 2.5)`.

No carousel library is used: the behaviour is small, and native scroll gives touch momentum and accessibility for free. Arrows are `<button>`s with translated `aria-label`s, and the track has `role="region"` with a translated label.

### D6. "New 2027" is a code constant
`src/config/features.ts` exports `SHOW_RELAXATION_AREA_NEW = true`. It gates three things:
- the badge in the highlights strip;
- the badge on the tile;
- the line under the tiles.

The user decided Sanity holds only images and pricing, so turning it off is a one-line PR.

### D7. Reviews are static translation data
`messages/*.json` → `reviews.items[]` holds `{ quote, author, source }`. EN keeps each review in its original wording. PL shows the Polish originals of Danuta's and Patrycja's reviews, and the other locales use translations. The PRD says not to show "Translated from …". Order and count are the same in all locales, and the array is read with `t.raw`.

### D8. Copy rules
- Every new key lands in all 6 files in the same commit.
- Removed keys are deleted everywhere, and the code references go with them.
- Superhost wording: "Airbnb Superhost since 2020". The host account has held the status since 2020, so this stays true without yearly edits.
- No internal tooling or process details appear in guest-facing copy.

### D9. Colours fixed at the token level
`--muted` and `--accent-sky` were darkened so they reach 4.5:1 on every light surface, instead of patching single components. `--star` (review stars) and `--field-border` (form controls) reach 3:1 on white. Text is no longer dimmed with opacity.

## Risks / Trade-offs

- [The hero video is large] → `preload="metadata"`, the poster renders first, and `videoLight` serves slow connections. The final video is swapped in Studio without a deploy.
- [Removing the hero booking bar may lower date entry from the hero] → the "Check availability" button opens the same modal, which now shows real availability (see `availability-and-pricing-cms`).
- [Migration overwrites nothing but changes document types] → the new singleton is created next to the old documents. The old schema types are removed only after the new page is verified on a preview deploy.
- [Six-locale copy volume] → the AI translations are reviewed by eye on the preview deploy for each locale before merge.

## Migration Plan

1. CMS: add `homePage`, then deploy the Studio.
2. Run the copy script on the `production` dataset (Sanity datasets are already split into dev and production).
3. App: ship the new home page behind a preview deploy and check it at 390, 768, 1366 and 1920 px.
4. Merge. Agata uploads the PRD photos into the new slots.
5. In a follow-up commit, remove `homeSection`, `areaHighlight` and the hero `images[]` field.

Rollback: revert the app commit. The old Sanity documents stay untouched until step 5.
