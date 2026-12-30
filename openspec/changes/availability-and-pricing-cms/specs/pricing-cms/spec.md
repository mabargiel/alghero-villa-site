## REMOVED Requirements

### Requirement: Base pricing ranges
**Reason**: Replaced by price periods with a priority, which can overlap.
**Migration**: Each range becomes a price period with priority 1 (migration script).

### Requirement: Promotions nested within base ranges
**Reason**: Nested promotions were the hardest part of the CMS to use; a promotion is now an ordinary period with a higher priority.
**Migration**: Each promotion becomes a price period with priority 2 marked as a promotion; percentage promotions are converted to a nightly price.

### Requirement: Additional fees and included items
**Reason**: The only fees the site uses are the cleaning fee and the refundable deposit; they become fixed fields in the booking settings.
**Migration**: See "Booking settings" below.

### Requirement: Perks
**Reason**: Perks ("car available") are no longer shown on the site.
**Migration**: None; the field is deleted.

## ADDED Requirements

### Requirement: Price periods with priority
The pricing document SHALL hold a list of price periods. Each has a name, a first night, a last night, a nightly price in euro and a priority from 1 to 9. The nightly price of a date SHALL be the price of the highest-priority period that covers it. A date covered by no period SHALL have no price and SHALL NOT be bookable. Two periods with the same priority SHALL NOT cover the same date. Each period SHALL appear in the list as its name, dates, price and priority.

#### Scenario: Higher priority wins
- **WHEN** "Lato" (1 Jul–31 Aug, 1215 €, priority 1) and "Promocja" (10–12 Jul, 1000 €, priority 2) are published
- **THEN** the nights of 10, 11 and 12 Jul cost 1000 € and the other summer nights cost 1215 €

#### Scenario: Same-priority overlap is rejected
- **WHEN** the owner tries to publish two priority-1 periods that share 31 Aug
- **THEN** the CMS blocks publishing and names both periods in a Polish error message

#### Scenario: Last night must not precede the first
- **WHEN** a period's last night is before its first night
- **THEN** the CMS blocks publishing with a Polish error message

### Requirement: Promotion periods
A price period SHALL be markable as a promotion. When a promotion period sets a night's price, the site SHALL show the price of the next-highest-priority period covering that night as the original price, and SHALL mark the night as a promotion in the calendar.

#### Scenario: Promotion shows the original price
- **WHEN** a stay includes 10–12 Jul and "Promocja" is marked as a promotion
- **THEN** the price review shows 3 × 1215 € struck through next to 3 × 1000 €

### Requirement: Manual blocks
The pricing document SHALL hold a list of blocks, each with a first night, a last night and a private note. Blocked nights SHALL be unavailable on the site.

#### Scenario: Owner adds a block
- **WHEN** the owner publishes a block for 1–7 Sep with the note "remont"
- **THEN** those nights cannot be selected on the site and the note is not shown to guests

### Requirement: Booking settings
The pricing document SHALL hold booking settings: the cleaning and linen fee per stay, the minimum number of nights, the check-in window, the check-out time, the refundable deposit amount, the maximum number of adults and the maximum number of people. The CMS SHALL prefill them with 450 €, 7 nights, 16:00–22:00, 10:00, 1000 €, 10 adults and 12 people.

#### Scenario: Owner changes the minimum stay
- **WHEN** the owner sets the minimum stay to 5 nights and publishes
- **THEN** the site accepts 5-night stays after the next content refresh

### Requirement: Pricing editor is in Polish and grouped
All field titles, help texts and validation messages of the pricing document SHALL be in Polish. Its fields SHALL be grouped as "Ceny", "Blokady" and "Ustawienia rezerwacji".

#### Scenario: Owner opens the pricing document
- **WHEN** the owner opens the pricing document in the CMS
- **THEN** the three groups are shown with Polish labels and a help text explaining that the higher priority wins
