## REMOVED Requirements

### Requirement: Cleaning fee included in displayed total
**Reason**: The cleaning and linen fee is now a separate amount from the booking settings (450 €), added to the stay total.
**Migration**: Replaced by "Stage 2 shows the full stay price".

### Requirement: Refundable deposit remains visible
**Reason**: The deposit amount was hard-coded (800 €); it now comes from the booking settings.
**Migration**: Replaced by "Stage 2 shows the full stay price".

### Requirement: Stage 1 collects stay parameters
**Reason**: A single guest count (1–12) is replaced by adults, children and children's ages.
**Migration**: Replaced by "Stage 1 collects dates and party".

### Requirement: Stage 2 reviews pricing with explicit framing
**Reason**: The layout changes: cleaning is added to the total, the deposit and the tourist tax come from settings and fixed text.
**Migration**: Replaced by "Stage 2 shows the full stay price".

### Requirement: Stage 3 collects contact info and submits inline
**Reason**: New fields (purpose of stay, acceptance of terms), phone becomes required, new submit wording and an availability conflict state.
**Migration**: Replaced by "Stage 3 sends a booking request".

## ADDED Requirements

### Requirement: Stage 1 collects dates and party
Stage 1 SHALL contain the collapsed date input, the number of adults (required, 1 to the maximum adults setting), the number of children (0 or more) with an age field for each child, the calendar legend, the advance button and the progress indicator. It SHALL NOT show a price.

#### Scenario: Ages appear per child
- **WHEN** the guest sets children to 2
- **THEN** two age fields appear and both must be filled with an age from 0 to 17 before moving on

### Requirement: Larger parties are referred to WhatsApp
When adults exceed the maximum adults setting, or adults plus children exceed the maximum people setting, Stage 1 SHALL show "For larger parties, please contact Agata directly" with a WhatsApp link and SHALL NOT allow moving on.

#### Scenario: Party too large
- **WHEN** the guest selects 10 adults and 3 children with a maximum of 12 people
- **THEN** the larger-parties message with a WhatsApp link is shown and the advance button is disabled

### Requirement: Stage 2 shows the full stay price
Stage 2 SHALL show the stay with its full price, including the cleaning and linen fee, together with the check-in and check-out times and the refundable deposit from the booking settings, the tourist tax note and a link to the Booking terms. Per-segment lines SHALL appear only when a promotion applies. Stage 2 SHALL NOT show discount percentages or comparisons with other platforms.

#### Scenario: Seven summer nights
- **WHEN** the guest reviews 7 nights at 1215 € with a 450 € cleaning fee
- **THEN** Stage 2 shows a stay header with dates, nights and guests
- **AND** the total line "7 nights · 8 955 € total – everything included (cleaning and linen)"
- **AND** "Check-in 16:00–22:00 · check-out by 10:00"
- **AND** in small print "Tourist tax (€2 per person per night, children under 12 exempt, max. 7 nights) is paid in cash at check-in."

#### Scenario: Deposit from settings
- **WHEN** the deposit setting is 1000 €
- **THEN** Stage 2 shows a refundable deposit of 1000 € in its own section

### Requirement: Stage 3 sends a booking request
Stage 3 SHALL contain:
- name, e-mail and phone or WhatsApp (all required; the phone accepts a country code);
- purpose of stay and message (both optional);
- a required checkbox accepting the House Rules and the Privacy Policy, with links to both;
- a hidden spam trap field.

The submit button SHALL read "Send booking request" (translated), with the note "This is a request, not a confirmed booking. Agata will reply personally within 24 hours." under it.

#### Scenario: Required fields
- **WHEN** the guest submits without a phone number or without ticking the acceptance box
- **THEN** submission is blocked and the missing field is marked with a translated message

#### Scenario: Successful request
- **WHEN** the request is accepted by the server
- **THEN** the modal shows the confirmation state

### Requirement: Dates taken while filling in the form
When the server rejects a request because the dates are no longer available, Stage 3 SHALL tell the guest that the dates were just taken and SHALL offer a button that returns to Stage 1 with the dates cleared and every other field kept.

#### Scenario: Dates booked meanwhile
- **WHEN** another reservation for the same nights appears between opening the calendar and submitting
- **THEN** the guest sees the "dates were just taken" message and can go back to choose new dates without retyping their details
