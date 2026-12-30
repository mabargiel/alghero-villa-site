## REMOVED Requirements

### Requirement: Booking bar on hero section
**Reason**: The PRD replaces the hero's date bar with a single "Check availability" button (see `home-page-layout` → "Hero text and call to action").
**Migration**: The hero button, the navigation button and the booking strip open the same availability and pricing modal; dates are chosen inside the modal.

### Requirement: Booking bar shows selected dates
**Reason**: There is no booking bar left to show the dates in.
**Migration**: The selected dates are shown in the modal's date field and carried to the contact form through the shared date context (see `contact-calendar-modal`).
