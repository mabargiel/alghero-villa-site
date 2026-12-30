# Proposal

## Why

The owner's PRD ("Strona główna montecalvia.com – wdrożenie dla Mateusza", 7 Dec 2026, and the home-page preview mock-up) asks for a home page that sells the stay: a concrete hero, guest reviews and a direct-booking strip with the host. Today the hero is a generic slogan with a date bar, there is no social proof, and weak amenities ("Car available", "Ice maker") fill a whole section.

## What Changes

- **Home page rebuilt into 11 sections plus the footer**, in this order: hero, highlights strip, verandas, feature tiles, villa, garden & evenings, gallery strip, beaches, location, guest reviews, booking strip. The preview mock-up is the layout reference for desktop and phone.
- **Hero**: full screen, with a slideshow of CMS photos (a video can replace it on desktop later) and an animated scroll hint. A large centered villa logo is the title, with "Alghero · Sardinia, Italy" and the slogan under it, one "Check availability" button and a "★★★★★ 5.0 on Google & Airbnb" line under it.
- **BREAKING (UX)**: the hero booking bar (check-in / check-out / Book) is removed. At the top of the home page the menu sits on the left without the nav logo; after scrolling the logo and the right-hand menu return.
- **Highlights strip**: 6 items with icons. The "Relaxation area" item carries a "New 2027" badge.
- **Feature tiles**: 4 photo tiles linking to `/villa` anchors. The relaxation-area tile carries the "New 2027" badge, with one line about it under the tiles.
- **Gallery strip**: 5 photos in one row on desktop (landscape photos span 2 columns) and a swipeable strip on phone, with a "See all photos" link.
- **Guest reviews**: a horizontally scrolling card carousel (arrows on desktop, dots on phone) with a rating line. Reviews live in the translation files, so adding one is a code change.
- **Booking strip**: a green band with the host's round photo, the title "Book directly with Agata", a host line, and "Check availability" and WhatsApp buttons.
- **Footer**: 3 columns (villa and CIN, contact, information), with © and the credit below. The year is computed.
- **Removed from the home page**: the Amenities section, the "Welcome… families and groups of friends" CTA section, and the old area-highlight cards.
- **`/villa`**: shows the volleyball court photo, and the gazebo description changes to "Gazebo with a fully equipped outdoor kitchen, a long dining table and an outdoor shower."
- **Content rules**:
  - All copy is added in all 6 locales at once (AI-translated). EN stays the default locale.
  - Sanity holds only images, video and pricing. All texts stay in `app/messages/*.json`.
  - The "New 2027" switch is a code constant, not a CMS field.
- **Out of scope**: availability, pricing and the inquiry flow, which are covered by `availability-and-pricing-cms`. Also out of scope: SEO titles and hreflang (a separate PRD) and the full `/gallery` page layout.

## Capabilities

### New Capabilities
- `home-page-layout`: section order, content and responsive behavior of the home page, including the hero, highlights strip, tiles, gallery strip and booking strip.
- `guest-reviews`: the reviews carousel and its rating line.
- `site-footer`: footer structure and links.

### Modified Capabilities
- `hero-booking-bar`: removed. The hero has a single "Check availability" button instead.
- `hero-logo`: replaced by the hero and navigation requirements in `home-page-layout`.
- `area-highlights-cards`: removed, replaced by the feature tiles in `home-page-layout`.
- `contact-calendar-modal`: the shared date range is written by the availability modal instead of the removed hero booking bar.

## Impact

**Code (`app/`)**:
- `src/app/[locale]/page.tsx` is rewritten.
- New section components: hero, highlights strip, split image/text section, feature tiles, gallery strip, reviews carousel, booking strip.
- `HeroMedia.tsx` gains a photo slideshow, an optional desktop video and per-breakpoint media.
- `BookingBar.tsx`, `AreaHighlights.tsx` and `CtaSection` usage on home are deleted or unused.
- The footer in `src/app/[locale]/layout.tsx` and `TopNav.tsx` (logo on home) change.

**CMS (`alghero-villa-cms`)**:
- Home image slots for verandas, villa, garden, beaches and location, plus 4 tiles, a 5-photo gallery and the host photo.
- A hero photo list (`heroImages`) on `homePage`.
- `miniGallery` stays at 5 images. Wide photos are detected from the image aspect ratio, so no flag is needed.

**Translations**: new `home.*`, `reviews.*` and `footer.*` keys in all 6 locale files. Obsolete amenity and CTA keys are removed.

**Dependencies**: none new.
