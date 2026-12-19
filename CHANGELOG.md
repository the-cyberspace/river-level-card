# Changelog

## 0.2.2 (2026-12-19)

- Chart: the "now" label no longer overlaps a phase label or crosses a phase line. The card places it next to the
  now line at the first free spot from the top down (right of the line first, then left of it), clear of the phase
  labels, the phase lines and the chart line, and it never runs past the edge of the chart.

## 0.2.1 (2026-12-18)

- Documentation only (the card itself only gets the new version number): the README follows the same layout as the
  other projects of the-cyberspace (two rows of badges, one example dashboard, a short "See it in action" gallery).
  This release makes the new README visible in the Marketplace.
- `docs/compliance-audit-20261213.md` updated now that the repository is public.

## 0.2.0 (2026-12-17)

- New look, shared with the other cards of the-cyberspace (see `STYLE.md`): a header row with an icon (option
  `icon`), title and subtitle; the same spacing (16 px padding, 12 px between blocks); and the same loading, error
  and empty states (an icon and a short text below the header, a spinner while loading).
- One muted accent colour from the icon family (`#3C6A8A` light, `#93B8D2` dark), following the light or dark mode
  of Home Assistant. Override it with `--river-level-accent-color`. Everything else uses Home Assistant theme variables
  (spacing, radius, font sizes).
- Charts and legends in the shared style: 2 px lines, bands in the accent, the legend below the chart, buttons as
  outlined pills with the accent for the selected one.
- New test `tests/style.test.mjs` checks the shared style (CSS block, accent, header, states, card API).
- The header shows when the level was measured; the chart shows "Loading history…" while the history loads.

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
