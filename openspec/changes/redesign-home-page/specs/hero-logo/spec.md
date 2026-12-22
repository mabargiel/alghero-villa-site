## REMOVED Requirements

### Requirement: Hero displays centered logo instead of text badge
**Reason**: The new hero shows the title "Quiet days, long evenings" over the media; the preview has no logo in the hero.
**Migration**: The logo is shown in the navigation on every page (see `home-page-layout` → "Navigation logo is visible on every page").

### Requirement: Navigation logo is hidden on home page
**Reason**: With no hero logo there is no duplication to avoid.
**Migration**: Replaced by `home-page-layout` → "Navigation logo is visible on every page".

### Requirement: Hero content alignment after logo swap
**Reason**: It describes spacing for the removed hero logo, booking bar and scroll indicator.
**Migration**: Hero layout is defined by `home-page-layout` → "Hero media differs by device" and "Hero text and call to action".
