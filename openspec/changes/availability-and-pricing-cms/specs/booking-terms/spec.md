## ADDED Requirements

### Requirement: Booking terms are published
The House Rules page SHALL contain a "Booking terms" section, translated into all site languages, covering the advance payment, cancellation, the refundable deposit and the tourist tax. The 50 % payment SHALL be called "advance payment", not "deposit".

#### Scenario: Terms content
- **WHEN** the Booking terms section is shown
- **THEN** it states 50 % by bank transfer after the owner confirms and the balance by bank transfer 30 days before arrival, or the full amount at once for later bookings
- **AND** free cancellation up to 45 days before arrival, 50 % from 44 to 31 days, and no refund from 30 days
- **AND** the refundable deposit paid by bank transfer at least 7 days before arrival or in cash at check-in, refunded by bank transfer to the paying account within 3 days after departure
- **AND** the tourist tax paid in cash at check-in

#### Scenario: Deposit amount follows the settings
- **WHEN** the deposit in the booking settings is 1000 €
- **THEN** the Booking terms section states a refundable deposit of 1000 €

### Requirement: House Rules do not contradict the booking terms
No other part of the House Rules page SHALL state a different deposit amount, deposit deadline or cancellation rule than the Booking terms section.

#### Scenario: Old deposit wording removed
- **WHEN** the House Rules page is shown in any language
- **THEN** it does not mention a 500 € deposit or a 3-day deposit deadline

### Requirement: Terms are linked from the inquiry forms
The inquiry form in the availability modal and on the contact page SHALL link to the Booking terms section. The link SHALL open in a new tab so the form keeps its state.

#### Scenario: Guest reads the terms mid-form
- **WHEN** the guest clicks "Booking terms" while filling in the form
- **THEN** the terms open in a new tab and the form keeps every value entered
