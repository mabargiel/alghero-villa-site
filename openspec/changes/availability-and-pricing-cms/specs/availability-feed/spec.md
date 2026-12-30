## ADDED Requirements

### Requirement: Busy dates come from the Hospitable calendar export
The site SHALL read the villa's reservations from the Hospitable iCal export. Every event that is not cancelled SHALL make its nights busy. The nights run from the arrival date up to, but not including, the departure date, using dates in the villa's time zone (Europe/Rome). The export URL SHALL be configured on the server only and SHALL NOT be stored in the CMS or sent to browsers.

#### Scenario: Timed reservation becomes busy nights
- **WHEN** the export contains an event from 27 Jun 2027 16:00 to 6 Jul 2027 10:00 (Europe/Rome)
- **THEN** the nights of 27 Jun through 5 Jul 2027 are busy and 6 Jul 2027 is not

#### Scenario: Cancelled event is ignored
- **WHEN** the export contains an event with status cancelled
- **THEN** its dates are not busy

#### Scenario: All-day event
- **WHEN** the export contains an all-day event from 1 Nov to 1 Dec
- **THEN** the nights of 1 Nov through 30 Nov are busy

### Requirement: Manual blocks make dates busy
Dates covered by a manual block in the CMS SHALL be busy in the same way as reservations from the export. The block's note SHALL be visible only in the CMS.

#### Scenario: Owner blocks a week
- **WHEN** the owner publishes a block from 1 Sep to 7 Sep
- **THEN** the nights of 1 Sep through 7 Sep are busy on the site within a minute of the content refresh

### Requirement: Guest data never leaves the server
The availability data served to browsers and to the CMS SHALL contain only date ranges and a timestamp. Guest names, phone numbers, e-mail addresses, profile links, party sizes, reservation codes and booking sources from the export SHALL NOT be served, logged or stored.

#### Scenario: Public availability response
- **WHEN** any client requests the site's availability data
- **THEN** the response contains only busy date ranges and the time of the last update

### Requirement: Availability freshness
Availability data shown to guests SHALL be at most 10 minutes older than the last successful read of the export. When the guest opens the availability calendar and the data held by the page is older than 10 minutes, the page SHALL request fresh data. When the export cannot be read, the site SHALL keep using the last successful read.

#### Scenario: Stale data refreshed on open
- **WHEN** a guest opens the calendar 15 minutes after the page loaded its availability data
- **THEN** the page requests availability again before the guest can complete a selection

#### Scenario: Export temporarily unavailable
- **WHEN** the export returns an error
- **THEN** the calendar keeps showing the busy dates from the last successful read and guests see no error about it
