## ADDED Requirements

### Requirement: Home page section order
The home page SHALL render these sections in order: hero, highlights strip, verandas, feature tiles, villa, garden & evenings, gallery strip, beaches, location, guest reviews, booking strip. The site footer SHALL follow. The home page SHALL NOT render an amenities section, a "Welcome to Villa Monte Calvia" CTA section, or area-highlight cards.

#### Scenario: Sections appear in the defined order
- **WHEN** a visitor opens the home page in any locale
- **THEN** the sections appear from top to bottom in the order listed above

#### Scenario: Removed sections are absent
- **WHEN** a visitor opens the home page
- **THEN** no "Amenities", "Car available" or "Welcome to Villa Monte Calvia" content is rendered

### Requirement: Full-screen hero with a photo slideshow
The hero SHALL fill the whole first screen on every device; the highlights strip starts below it. The hero SHALL show the 1 to 6 photos managed in the CMS one after another, in CMS order, changing every few seconds. On viewports narrower than 768 px the portrait phone photo SHALL replace the first one. When a hero video is set in the CMS, viewports 768 px and wider SHALL show the video, looping silently, instead of the photos; narrower viewports SHALL NOT download it. A button SHALL let the visitor pause and resume the movement. When the visitor prefers reduced motion, only the first photo SHALL be shown.

#### Scenario: Photos change in order
- **WHEN** three hero photos and no video are set in the CMS
- **THEN** the hero shows them in CMS order and starts again after the last one

#### Scenario: Video replaces the photos on desktop only
- **WHEN** the owner adds a hero video
- **THEN** a 1440 px wide viewport plays it and a 390 px wide viewport keeps the photos without requesting the video file

#### Scenario: Reduced motion shows a still image
- **WHEN** the visitor's system requests reduced motion
- **THEN** only the first photo is shown

### Requirement: Animated scroll hint
The bottom of the hero SHALL show an animated scroll hint with a translated label. Clicking it SHALL scroll to the highlights strip. It SHALL stand still when the visitor prefers reduced motion.

#### Scenario: Clicking the hint
- **WHEN** the visitor clicks the scroll hint
- **THEN** the page scrolls so that the highlights strip sits right under the navigation

### Requirement: Titles and body text use separate fonts
Page and section titles SHALL use Cormorant Garamond. All other text SHALL use Lato. Home page section titles SHALL be followed by a gold underline.

#### Scenario: Section typography
- **WHEN** a home page section is shown
- **THEN** its title is set in Cormorant Garamond and its subtitle and description in Lato

### Requirement: Readable contrast
Text on every page SHALL meet WCAG 2.2 AA contrast (4.5:1, or 3:1 for large text), and form field borders SHALL have at least 3:1 contrast.

#### Scenario: Automated check
- **WHEN** an axe-core WCAG 2.2 AA run is made on any page
- **THEN** it reports no colour-contrast violations

### Requirement: Hero text and call to action
The hero SHALL show, over the media and centered: a large villa logo as the page title, a location line naming the town, region and country, and a slogan, followed by a single "Check availability" button and a rating line under it. The logo SHALL have the text alternative "Villa Monte Calvia". On narrow viewports the button SHALL span the full content width at the bottom of the hero. The hero SHALL NOT show date fields. All texts SHALL be translated.

#### Scenario: Hero copy in English
- **WHEN** the home page is shown in English
- **THEN** the hero shows the logo and reads "ALGHERO · SARDINIA, ITALY", "Quiet days, long evenings", a "Check availability" button and "★★★★★ 5.0 on Google & Airbnb"

#### Scenario: Hero button opens the availability flow
- **WHEN** the visitor clicks "Check availability" in the hero
- **THEN** the availability and pricing modal opens

### Requirement: Readable text on undarkened photos
The photos SHALL keep their own brightness: only the areas behind the text, the navigation and the scroll hint are shaded, never the whole photo. White text over the photos SHALL have a contrast of at least 4.5:1, and the large logo at least 3:1, against the shaded photo.

#### Scenario: Bright photo in the slideshow
- **WHEN** a hero photo with a blue daytime sky is shown
- **THEN** its edges keep the original brightness and the text over it meets the contrast limits

### Requirement: Navigation adapts to the hero logo
The top navigation SHALL be a single row on every page and SHALL show the site logo on the left with the menu on the right. At the top of the home page, where the hero already shows the large logo, the navigation logo SHALL be hidden and the menu SHALL sit on the left; the usual layout SHALL return once the navigation bar gets its background on scroll. The navigation SHALL offer the languages as a drop-down list to the left of the "Check availability" button and SHALL NOT contain social media links. The navigation SHALL include a "Check availability" button that opens the availability and pricing modal.

#### Scenario: Top of the home page
- **WHEN** a visitor opens the home page on a desktop
- **THEN** the navigation shows the menu on the left, the language list and the button on the right, and no logo

#### Scenario: Scrolled home page
- **WHEN** the visitor scrolls down the home page
- **THEN** the navigation shows the logo on the left and the menu on the right

#### Scenario: Changing the language
- **WHEN** the visitor opens the language list and picks "Polski"
- **THEN** the same page opens in Polish

### Requirement: Highlights strip
Directly under the hero, the home page SHALL show a strip of 6 highlights, each with an icon and a short label, on a cream background. The highlights are, in order: relaxation area, central air-conditioning, "6 bedrooms · 6 bathrooms", "Whole villa · 1 ha private grounds", gazebo with outdoor kitchen, and multi-sports court. On desktop they SHALL sit in one row. On narrow viewports they SHALL form a grid of 2 columns by 3 rows.

#### Scenario: Strip layout on phone
- **WHEN** the home page is shown on a 390 px wide viewport
- **THEN** the 6 highlights are arranged in 2 columns and 3 rows

### Requirement: "New 2027" marker
While the relaxation-area marker is enabled, the site SHALL show a "New 2027" badge on the relaxation-area highlight and on the relaxation-area tile, and SHALL show the line "New for summer 2027: …" under the feature tiles. While it is disabled, none of the three SHALL be shown, and the highlight and tile SHALL remain without the badge.

#### Scenario: Marker disabled
- **WHEN** the relaxation-area marker is disabled
- **THEN** no "New 2027" badge and no "New for summer 2027" line appear anywhere on the home page

### Requirement: Feature tiles
The home page SHALL show 4 photo tiles with captions: outdoor kitchen, multi-sports court, bedrooms & interiors, and relaxation area. Each tile SHALL link to the matching section of the villa page. Tiles SHALL sit 4 in a row on desktop and in a 2 × 2 grid on narrow viewports.

#### Scenario: Tile links to the villa section
- **WHEN** the visitor clicks the "Outdoor kitchen" tile
- **THEN** the villa page opens scrolled to the outdoor kitchen section

### Requirement: Image and text sections
The verandas, villa, garden & evenings, beaches and location sections SHALL each show one photo next to a text block (title, subtitle, body) on desktop, and the photo above the text on narrow viewports. The photo SHALL be on the left for verandas, garden and beaches, and on the right for villa and location. Villa and beaches SHALL use the cream background. The garden photo SHALL be cropped from the top. On desktop the photo SHALL always be wider than the text: about 60% of the row, and about two thirds for verandas and garden.

#### Scenario: Stacked on phone
- **WHEN** the villa section is shown on a 390 px wide viewport
- **THEN** the photo appears first, followed by the title, subtitle, text and "Explore the villa" link

### Requirement: Image and text section links
Each image and text section SHALL link onward: verandas and villa to the villa page, beaches to the beaches section of the location page, and location to the location page.

#### Scenario: Beaches link
- **WHEN** the visitor clicks "Explore the beaches"
- **THEN** the location page opens at its beaches section

### Requirement: Location distances
The location section SHALL show a list of travel times: supermarket 2 min, town centre 5 min, old town & port 10 min, beaches 10–20 min, airport 15 min, followed by an "Explore the area" link.

#### Scenario: Distances are listed
- **WHEN** the location section is shown
- **THEN** each place and its time appear as a row of the list in the active locale

### Requirement: Gallery strip
The home page SHALL show a gallery of 5 photos managed in the CMS, in the CMS order, with a "Gallery" title and a "See all photos" link to the gallery page. On desktop the photos SHALL form a single row 250 px high, where landscape photos take twice the width of portrait photos. On narrow viewports the photos SHALL form a horizontal strip that the visitor scrolls sideways. A photo SHALL enlarge within its frame when the pointer is over it.

#### Scenario: Landscape photos are wider
- **WHEN** the gallery contains 2 landscape and 3 portrait photos on a desktop viewport
- **THEN** each landscape photo is twice as wide as each portrait photo and all 5 fit in one row

#### Scenario: Phone strip scrolls sideways
- **WHEN** the gallery is shown on a 390 px wide viewport
- **THEN** the photos sit in one horizontal row that can be swiped, and the page itself does not scroll horizontally

### Requirement: Booking strip with the host
Above the footer, the home page SHALL show a green band with the title "Book directly with Agata", the host's photo in a circle, a line "Your host · Airbnb Superhost since 2020", and two buttons on one line: "Check availability" (opens the availability and pricing modal) and "WhatsApp" (opens a WhatsApp chat with +39 320 717 1841). On narrow viewports the title, photo and line SHALL stack, and the buttons SHALL stay side by side.

#### Scenario: WhatsApp button
- **WHEN** the visitor clicks "WhatsApp" in the booking strip
- **THEN** a WhatsApp chat with +39 320 717 1841 opens in a new tab or the WhatsApp app

### Requirement: Home images are editable in the CMS
Every photo on the home page and the hero video SHALL be replaceable by the owner in the CMS, without a code change. Each photo SHALL carry an alt text. The home page SHALL still render if an optional photo is missing, by omitting that photo.

#### Scenario: Owner replaces the garden photo
- **WHEN** the owner publishes a new garden photo in the CMS
- **THEN** the home page shows the new photo within the regular content refresh interval

### Requirement: No internal details in guest-facing copy
Guest-facing pages SHALL NOT mention internal tools or processes, such as booking-management software, calendar sync or data sources.

#### Scenario: Copy review
- **WHEN** any guest-facing page is rendered in any locale
- **THEN** it contains no names of internal tools and no sync or data-source wording
