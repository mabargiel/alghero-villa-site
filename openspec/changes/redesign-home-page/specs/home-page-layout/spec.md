## ADDED Requirements

### Requirement: Home page section order
The home page SHALL render these sections in order: hero, highlights strip, verandas, feature tiles, villa, garden & evenings, gallery strip, beaches, location, guest reviews, booking strip. The site footer SHALL follow. The home page SHALL NOT render an amenities section, a "Welcome to Villa Monte Calvia" CTA section, or area-highlight cards.

#### Scenario: Sections appear in the defined order
- **WHEN** a visitor opens the home page in any locale
- **THEN** the sections appear from top to bottom in the order listed above

#### Scenario: Removed sections are absent
- **WHEN** a visitor opens the home page
- **THEN** no "Amenities", "Car available" or "Welcome to Villa Monte Calvia" content is rendered

### Requirement: Hero media differs by device
On viewports 768 px and wider, the hero SHALL be full width and 800 px tall, and SHALL show the hero video looping silently. The desktop poster image SHALL be visible until the video can play. On narrower viewports, the hero SHALL show only the portrait phone photo, cropped from the top. The video file SHALL NOT be downloaded on narrow viewports. When the visitor prefers reduced motion, the poster SHALL be shown instead of the video.

#### Scenario: Desktop shows poster then video
- **WHEN** the home page loads on a 1440 px wide viewport
- **THEN** the poster image is shown immediately and the muted looping video replaces it once it can play

#### Scenario: Phone does not load the video
- **WHEN** the home page loads on a 390 px wide viewport
- **THEN** the portrait photo is shown and no request is made for the hero video file

#### Scenario: Reduced motion shows a still image
- **WHEN** the visitor's system requests reduced motion on a desktop viewport
- **THEN** the poster image is shown and the video does not play

### Requirement: Hero text and call to action
The hero SHALL show, as text over the media: a title, a subtitle and a location line, followed by a single "Check availability" button and a rating line under it. On narrow viewports the title SHALL fit on one line, the location line SHALL break into two lines, and the button SHALL span the full content width at the bottom of the hero. The hero SHALL NOT show date fields or a centered logo. All texts SHALL be translated.

#### Scenario: Hero copy in English
- **WHEN** the home page is shown in English
- **THEN** the hero reads "Quiet days, long evenings", "The whole villa, just for you", "IN ALGHERO · 5 MINUTES FROM THE TOWN CENTRE", a "Check availability" button and "★★★★★ 5.0 on Google & Airbnb"

#### Scenario: Hero button opens the availability flow
- **WHEN** the visitor clicks "Check availability" in the hero
- **THEN** the availability and pricing modal opens

### Requirement: Navigation logo is visible on every page
The top navigation SHALL show the site logo on every page, including the home page. The navigation SHALL include a "Check availability" button that opens the availability and pricing modal.

#### Scenario: Logo on the home page
- **WHEN** a visitor opens the home page
- **THEN** the navigation logo is visible in the top-left position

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
The verandas, villa, garden & evenings, beaches and location sections SHALL each show one photo next to a text block (eyebrow, title, body) on desktop, and the photo above the text on narrow viewports. The photo SHALL be on the left for verandas, garden and beaches, and on the right for villa and location. Villa and beaches SHALL use the cream background. The garden photo SHALL be cropped from the top.

#### Scenario: Stacked on phone
- **WHEN** the villa section is shown on a 390 px wide viewport
- **THEN** the photo appears first, followed by the eyebrow, title, text and "Explore the villa" button

### Requirement: Image and text section links
Each image and text section SHALL link onward: verandas and villa to the villa page (villa as a button), beaches to the beaches section of the location page, and location to the location page.

#### Scenario: Beaches link
- **WHEN** the visitor clicks "Explore the beaches"
- **THEN** the location page opens at its beaches section

### Requirement: Location distances
The location section SHALL show a list of travel times: supermarket 2 min, town centre 5 min, old town & port 10 min, beaches 10–20 min, airport 15 min, followed by an "Explore the area" link.

#### Scenario: Distances are listed
- **WHEN** the location section is shown
- **THEN** each place and its time appear as a row of the list in the active locale

### Requirement: Gallery strip
The home page SHALL show a gallery of 5 photos managed in the CMS, in the CMS order, with a "Gallery" eyebrow and a "See all photos" link to the gallery page. On desktop the photos SHALL form a single row 250 px high, where landscape photos take twice the width of portrait photos. On narrow viewports the photos SHALL form a horizontal strip that the visitor scrolls sideways.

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
