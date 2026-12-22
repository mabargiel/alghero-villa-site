## REMOVED Requirements

### Requirement: Minimum stay enforcement
**Reason**: The minimum stay is now a booking setting in the CMS instead of a fixed number.
**Migration**: Replaced by "Minimum stay comes from the booking settings" below.

## ADDED Requirements

### Requirement: Minimum stay comes from the booking settings
The calendar SHALL enforce the minimum number of nights from the booking settings. Selecting a shorter stay SHALL show a warning naming that minimum and SHALL prevent moving on.

#### Scenario: Stay shorter than the minimum
- **WHEN** the minimum is 7 nights and the guest selects 5 nights
- **THEN** a warning "Minimum stay is 7 nights" (locale-appropriate) is shown and the guest cannot continue

### Requirement: Unavailable nights cannot be selected
The calendar SHALL treat a night as unavailable when it is in the past, has no price, is busy in the availability data, or is blocked. A selected stay SHALL NOT include any unavailable night. Unavailable days SHALL look disabled, without saying why.

#### Scenario: Reserved week is disabled
- **WHEN** the nights of 27 Jun–5 Jul 2027 are busy
- **THEN** those days are disabled and a range from 25 Jun to 3 Jul cannot be selected

### Requirement: Departure on another stay's arrival day
A guest SHALL be able to choose as the departure day the first night of a busy period, because the departure day is not a night of the stay. The same day SHALL NOT be selectable as an arrival or as a night inside the stay.

#### Scenario: Turnover day as departure
- **WHEN** the nights from 27 Jun 2027 are busy and the guest selected 20 Jun as arrival
- **THEN** 27 Jun can be selected as the departure day, giving a 7-night stay

#### Scenario: Turnover day as arrival of a busy stretch
- **WHEN** a busy stay ends with departure on 6 Jul 2027 and 6 Jul has a price
- **THEN** 6 Jul can be selected as an arrival day
