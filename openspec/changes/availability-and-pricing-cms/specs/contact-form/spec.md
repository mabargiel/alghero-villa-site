## REMOVED Requirements

### Requirement: Contact form collects guest count
**Reason**: A single guest number is replaced by adults, children and children's ages.
**Migration**: Replaced by "Contact form collects the party".

### Requirement: Contact form collects a message
**Reason**: The PRD makes the message optional.
**Migration**: Replaced by "Contact form collects booking request details".

### Requirement: API route validates new fields
**Reason**: Validation now covers the party, the phone, acceptance of terms, the minimum stay and availability.
**Migration**: Replaced by "API route validates contact details" and "API route validates party and stay".

### Requirement: API route sends two emails on valid submission
**Reason**: Requests for unpriced dates are now rejected, so the "send without pricing data" branch no longer exists, and the owner email content changes.
**Migration**: Replaced by "API route sends owner and guest emails".

### Requirement: Phone is optional for inquiry submission
**Reason**: The PRD requires a phone or WhatsApp number with country code.
**Migration**: Replaced by "Contact form collects booking request details" and "API route validates contact details".

### Requirement: Contact form mirrors phone-optional treatment
**Reason**: The phone is required again.
**Migration**: Replaced by "Contact form collects booking request details".

## ADDED Requirements

### Requirement: Contact form collects the party
The contact form SHALL collect the number of adults (required, 1 to the maximum adults setting) and the number of children with an age for each child, with the same limits and larger-parties message as the availability modal.

#### Scenario: Same limits as the modal
- **WHEN** the guest enters 11 adults on the contact page with a maximum of 10 adults
- **THEN** the larger-parties message with a WhatsApp link is shown and the form cannot be sent

### Requirement: Contact form collects booking request details
The contact form SHALL collect name, e-mail and phone or WhatsApp (required), purpose of stay and message (optional), and a required acceptance of the House Rules and the Privacy Policy, with links to both and to the Booking terms. The submit button SHALL read "Send booking request" (translated).

#### Scenario: Message may be empty
- **WHEN** the guest submits valid dates, party and contact details with an empty message
- **THEN** the request is sent

### Requirement: API route validates contact details
The inquiry endpoint SHALL reject a request, with a translated message the form can show and without sending email, when the name, e-mail, phone or acceptance of terms is missing, the e-mail or phone format is invalid, or the spam trap field is filled.

#### Scenario: Missing phone
- **WHEN** a request arrives without a phone number
- **THEN** the endpoint rejects it and no email is sent

### Requirement: API route validates party and stay
The inquiry endpoint SHALL reject a request, without sending email, when the adults are outside 1 to the maximum adults setting, adults plus children exceed the maximum people setting, a child's age is missing or outside 0–17, the stay is shorter than the minimum nights setting, or any night has no price or is blocked.

#### Scenario: Stay shorter than the minimum
- **WHEN** a request for 5 nights arrives and the minimum is 7
- **THEN** the endpoint rejects it and no email is sent

#### Scenario: Unpriced night
- **WHEN** a request includes a night that no price period covers
- **THEN** the endpoint rejects it and no email is sent

### Requirement: Availability is re-checked on submit
Before sending any email, the inquiry endpoint SHALL read the Hospitable export without using a cached copy and SHALL reject the request with a "dates unavailable" result if any night of the stay is busy. If the export cannot be read, the endpoint SHALL accept the request and SHALL mark the owner email as "availability not verified".

#### Scenario: Conflict found on submit
- **WHEN** a new reservation in the export overlaps the requested nights
- **THEN** the endpoint returns a "dates unavailable" result and no email is sent

#### Scenario: Export unreachable on submit
- **WHEN** the export cannot be read during submission
- **THEN** both emails are sent and the owner email states that availability was not verified

### Requirement: API route sends owner and guest emails
On a valid request, the endpoint SHALL send an owner email to contact@montecalvia.com and an auto-reply to the guest. The owner email subject SHALL be "Booking request: [dates] · [guests] · [name]". Its body SHALL contain every form field, the total price, the price split per price period, and the site language the request came from.

#### Scenario: Owner email subject
- **WHEN** Maria requests 3–10 Jul 2027 for 6 guests
- **THEN** the owner email subject reads "Booking request: 3–10 Jul 2027 · 6 guests · Maria"

### Requirement: Request rate limit per address
The inquiry endpoint SHALL limit the number of requests accepted from one IP address in a time window, across all server instances, and SHALL answer over-limit requests with a translated "too many attempts" message.

#### Scenario: Repeated submissions
- **WHEN** one address sends more requests than the limit within the window
- **THEN** further requests are rejected until the window passes, regardless of which server instance handles them
