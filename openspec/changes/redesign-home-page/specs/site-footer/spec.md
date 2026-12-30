## ADDED Requirements

### Requirement: Footer columns
Every page SHALL end with a footer of three columns on desktop and one column on narrow viewports: villa details, contact, and information. Column headings SHALL be translated.

#### Scenario: Column content
- **WHEN** the footer is rendered
- **THEN** the villa column shows "Villa Monte Calvia", "SS127bis 76, 07041 Alghero (SS), Sardinia, Italy" and "CIN: IT090003C2000T8152", with Instagram and Google icon links under it
- **AND** the contact column shows "+39 320 717 1841", "+48 500 290 390", WhatsApp, "contact@montecalvia.com", "Contact form" and "Find us on the map"
- **AND** the information column shows "House Rules", "Privacy Policy", "Cookie Policy" and "Cookie preferences"

#### Scenario: Contact links work
- **WHEN** the visitor clicks a phone number, the e-mail address, WhatsApp, Instagram, "Contact form" or "Find us on the map"
- **THEN** respectively a phone call, a new e-mail, a WhatsApp chat, https://www.instagram.com/villamontecalvia/, the contact page, or a map of the villa's location opens

#### Scenario: Cookie preferences reopen the consent dialog
- **WHEN** the visitor clicks "Cookie preferences"
- **THEN** the cookie consent dialog opens

### Requirement: Footer bottom line
Below the columns, the footer SHALL show "© {current year} Villa Monte Calvia. All rights reserved." and "Designed and implemented by Mateusz Bargiel". The year SHALL be the current calendar year at render time.

#### Scenario: Year rolls over
- **WHEN** the site is rendered in 2027
- **THEN** the footer reads "© 2027 Villa Monte Calvia. All rights reserved."
