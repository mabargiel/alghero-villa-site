## ADDED Requirements

### Requirement: Guest reviews carousel
The home page SHALL show a "Guest reviews" section with a rating line, "★ 5.0 on Google · ★ 5.0 on Airbnb · Airbnb Superhost since 2020", and a horizontal row of review cards. Each card SHALL show five stars, the quote, the author's first name and the source platform. On desktop about two and a half cards SHALL be visible, with previous and next arrow buttons. On narrow viewports the cards SHALL be swiped sideways, with dots under them showing the current card.

#### Scenario: Desktop arrows move the row
- **WHEN** the visitor clicks the next arrow on a desktop viewport
- **THEN** the row scrolls forward by one card

#### Scenario: Phone dots follow the swipe
- **WHEN** the visitor swipes to the second card on a 390 px wide viewport
- **THEN** the second dot is shown as active

#### Scenario: Controls are accessible
- **WHEN** a keyboard or screen-reader user reaches the section
- **THEN** the arrows are focusable buttons with translated labels and the card row has a translated accessible name

### Requirement: Review content
The carousel SHALL contain, in order, the reviews from Michal (Google), Danuta (Airbnb) and Patrycja M (Google), with the wording given in the PRD. The reviews SHALL be available in all 6 locales in the same order. Where a review was written in Polish, the Polish locale SHALL show the original wording. No locale SHALL show a "translated from" note. New reviews SHALL be added as further cards without layout changes.

#### Scenario: Polish original in the Polish locale
- **WHEN** the home page is shown in Polish
- **THEN** Danuta's and Patrycja's cards show their original Polish reviews

#### Scenario: Adding a fourth review
- **WHEN** a fourth review is added to every locale
- **THEN** the carousel shows it as the fourth card and, on phone, a fourth dot
