---
name: SafePlate
description: Green and off-white recipe comparison with an editorial homepage and a compact, ruled workspace.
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
    fontFamily: Instrument Serif
  body:
    fontFamily: Manrope
rounded:
  label: "0.25rem"
  control: "0.45rem"
  panel: "0.75rem"
---

# SafePlate design

## Colors

Off-white page `#f7f8f1`, paper `#fffef9`, forest ink `#153b2d`, and muted text `#526257`. Deep forest `#103a2c` carries primary actions and the homepage example. Lime `#d8ef96` highlights the selected allergen in that example. Pale sage separates tools and results with no recorded allergen match. Amber identifies recorded conflicts.

## Typography

Use locally hosted Manrope throughout the application. The homepage headline uses Instrument Serif, with an italic accent word. Recipe comparisons use tabular figures for times, quantities, and counts.

## Layout

The homepage shows a real recipe comparison from the seed data. The Recipe Network uses a sidebar and a ruled list with consistent status and timing columns. Recipe details give the profile result its own summary beside the title, then show ingredients and substitution paths in separate columns. On small screens, filters precede results and each row shows the result before cooking time, difficulty, and cuisine.

## Components

Use thin warm-gray rules, compact corners, and text labels alongside status icons. Reserve filled buttons for primary actions. Focus uses a two-pixel green outline. Page content is visible at load. The How it works steps reveal in order as they enter view and respect reduced-motion settings.
