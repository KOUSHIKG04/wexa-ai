---
name: SafePlate
description: Green and off-white recipe comparison arranged like a kitchen notebook.
colors:
  paper: "#f7f8f1"
  sheet: "#fffef9"
  ink: "#153b2d"
  forest: "#103a2c"
  green: "#28664a"
  body-ink: "#526257"
  rule: "#d3dbce"
  sage: "#ecf0e5"
  lime: "#d8ef96"
  match-ink: "#784813"
  match-paper: "#f8eedc"
  clear-ink: "#22593e"
  clear-paper: "#e8f1e6"
  forest-rule: "#557261"
  forest-path: "#789480"
  forest-text: "#e0ebde"
  forest-muted: "#c9d8c9"
  match-on-forest: "#ffdb9f"
  rule-strong: "#a9b7a7"
  match-rule: "#e2cda7"
typography:
  display:
    fontFamily: Manrope
  body:
    fontFamily: Manrope
rounded:
  label: "0.25rem"
  control: "0.45rem"
  button: "0.5rem"
  inset: "0.625rem"
  panel: "0.75rem"
  tabTrack: "0.875rem"
  masthead: "1rem"
---

# SafePlate design

## Colors

Off-white page `#f7f8f1`, paper `#fffef9`, forest ink `#153b2d`, and muted text `#526257`. Deep forest `#103a2c` carries primary actions and the footer. The logo pairs a lime `#d8ef96` plate with a deep forest rim and cutlery. Pale sage separates tools and results with no recorded allergen match. Amber identifies recorded conflicts.

## Typography

Use locally hosted Manrope throughout the application. The homepage headline uses size and line breaks to establish hierarchy. Recipe comparisons use tabular figures for times, quantities, and counts.

## Layout

The homepage pairs a short heading with links to the Indian and Western recipe collections. The Recipe Network places search on the left and cuisine tabs on the right in a shared toolbar, and a full-width sage allergen panel above paginated recipe cards. Indian recipes are selected by default. Recipe details use a paper-colored overview beside an allergen summary in a two-thirds and one-third split, followed by a compact ingredient card grid and substitutions grouped by the ingredient they replace. On small screens, the cuisine tabs move below search, allergen choices wrap into three columns, and recipe cards stack into a single column on narrow screens.

## Components

Use spacing and surface color to separate sections. Use compact corners and text labels alongside status icons. Pair ingredient quantities with their ingredient names and highlight matches in amber. Reserve filled buttons for primary actions. Focus uses a two-pixel green outline. Page content is visible at load. The How it works steps reveal in order as they enter view and respect reduced-motion settings.
