## ADDED Requirements

### Requirement: Studio calendar view
The CMS SHALL offer a "Kalendarz" view showing 12 months from the current month. Each day SHALL show the nightly price a guest would see. Busy days from the Hospitable export, manual blocks and days without a price SHALL each be visually distinct. Busy days SHALL show no guest details. The view SHALL be read-only.

#### Scenario: Owner reviews July
- **WHEN** the owner opens "Kalendarz" and scrolls to July 2027
- **THEN** every July day shows its guest price, reserved days are greyed, blocked days are marked as blocked, and unpriced days are outlined

#### Scenario: Busy days have no personal data
- **WHEN** the owner looks at a reserved day
- **THEN** the view shows that the day is busy, without any guest name or contact

### Requirement: Day details explain the price
Selecting a day in the "Kalendarz" view SHALL show which price period sets that day's price, the other periods that also cover the day, and a link to edit them. For a blocked day it SHALL show the block's note.

#### Scenario: Promotion overrides the season
- **WHEN** the owner selects 10 Jul 2027, covered by "Lato" (priority 1, 1215 €) and "Promocja" (priority 2, 1000 €)
- **THEN** the details show "Promocja · 1000 €" as the price in effect and "Lato · 1215 €" as overridden

### Requirement: Same prices as the site
The prices shown in the "Kalendarz" view SHALL be computed by the same rules as the prices shown to guests on the site.

#### Scenario: Prices match
- **WHEN** the owner reads a day's price in "Kalendarz"
- **THEN** a guest selecting a stay that includes that night is charged that price for it
