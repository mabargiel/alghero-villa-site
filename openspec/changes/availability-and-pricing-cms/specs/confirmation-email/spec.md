## REMOVED Requirements

### Requirement: Confirmation email content
**Reason**: The PRD auto-reply restates the request (dates, nights, guests, total), which this requirement forbade.
**Migration**: Replaced by "Booking request auto-reply content".

### Requirement: Estimated price section in confirmation email
**Reason**: The price is now a firm total for the requested stay, stated in the body of the auto-reply; requests without a price are rejected.
**Migration**: Replaced by "Booking request auto-reply content".

## ADDED Requirements

### Requirement: Booking request auto-reply content
The guest auto-reply SHALL restate the request (dates, nights, guests and total price), SHALL say that it is not yet a confirmed booking and that Agata will reply personally within 24 hours, and SHALL be in the language of the page the request came from.

#### Scenario: English auto-reply
- **WHEN** Maria requests 3–10 Jul 2027 for 6 guests in English and the total is 8 955 €
- **THEN** she receives an email with the subject "Your booking request – Villa Monte Calvia"
- **AND** the body reads "Dear Maria, Thank you for your request for 3 July 2027 – 10 July 2027 (7 nights, 6 guests). The total price for your stay is 8 955 €, everything included."
- **AND** it continues "This is not yet a confirmed booking. I will check everything and reply personally within 24 hours with the booking details and payment information."
- **AND** it is signed "Agata · Villa Monte Calvia" with "+39 320 717 1841 (WhatsApp)"

#### Scenario: Auto-reply contains no internal details
- **WHEN** the auto-reply is sent
- **THEN** it does not mention booking-management tools, calendar sync or availability checks
