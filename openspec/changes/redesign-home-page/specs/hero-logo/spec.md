## REMOVED Requirements

### Requirement: Hero displays centered logo instead of text badge
**Reason**: The hero is specified as a whole in one place.
**Migration**: The large centered logo is defined by `home-page-layout` → "Hero text and call to action".

### Requirement: Navigation logo is hidden on home page
**Reason**: The logo is now hidden only at the top of the home page.
**Migration**: Replaced by `home-page-layout` → "Navigation adapts to the hero logo".

### Requirement: Hero content alignment after logo swap
**Reason**: It describes spacing around the removed hero booking bar.
**Migration**: Hero layout is defined by `home-page-layout` → "Full-screen hero with a photo slideshow", "Animated scroll hint" and "Hero text and call to action".
