# Changelog

## 0.1.2 (2026-12-13)

- New icon in a light and a dark variant (`docs/images/icon-light.png`, `icon-dark.png`), part of one calm icon
  family for all projects of the-cyberspace. SVG sources in `assets/`, rendered with `scripts/render_icons.py`.
- README: the icon at the top (light or dark, following the colour scheme of the reader) and a My Home Assistant
  badge to open the repository in the Marketplace.
- No changes to the card itself.

## 0.1.1 (2026-12-13)

- French and German translations for the card, the visual editor, the card picker and the configuration errors; the
  `language` option now accepts `en`, `nl`, `fr` and `de`.
- English and Dutch texts reviewed: "Current phase", "Trend period", "Steady margin", US spelling "Color";
  Dutch "Gelijkblijvend", "Huidige fase", "Trendperiode". The card picker name and description and the configuration
  errors are now translated too.
- The tooltip label of forecast points uses its own translation instead of a lowercased word (correct for German nouns).
- New `scripts/check_i18n.py`, run by the build and CI: every language must have the same keys and placeholders as
  English.
- README: "Languages" section with how to contribute a translation, longer Dutch section.
- README: "What you can do with it" section with a minimal example and example images.

## 0.1.0 (2026-12-13)

- First release: water level card with phases (thresholds), forecast line and peak, trend, measured line from the
  Home Assistant history or an attribute, unit conversion (mm/cm/m), visual editor, English and Dutch.
