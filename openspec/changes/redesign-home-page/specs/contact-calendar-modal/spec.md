## REMOVED Requirements

### Requirement: Date propagation from hero to contact form
**Reason**: The hero booking bar is removed, so dates can no longer be chosen in the hero.
**Migration**: Replaced by "Date propagation from the availability modal to the contact form" below.

### Requirement: Shared date range context
**Reason**: The requirement names the removed booking bar as the writer of the shared range.
**Migration**: Replaced by "Shared date range context is written by the availability modal" below.

## ADDED Requirements

### Requirement: Date propagation from the availability modal to the contact form
The contact form SHALL initialize its date range from the dates the visitor last selected in the availability and pricing modal during the same visit.

#### Scenario: Dates chosen in the modal appear on the contact page
- **WHEN** the visitor selects a date range in the availability modal and then opens the contact page
- **THEN** the contact form date field shows the previously selected dates

#### Scenario: Direct visit to the contact page
- **WHEN** the visitor opens the contact page without having selected dates
- **THEN** the contact form date field shows the "Select dates" placeholder

### Requirement: Shared date range context is written by the availability modal
The shared date context SHALL expose the selected range, a setter and the pricing configuration to all components under it. The availability and pricing modal SHALL write the visitor's selected range into it, whichever button opened the modal.

#### Scenario: Range saved from any entry point
- **WHEN** the visitor opens the modal from the navigation, the hero or the booking strip and selects a range
- **THEN** the shared range is updated with the selected dates
