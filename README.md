# River level card

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-dark.png">
  <img src="docs/images/icon-light.png" alt="River level card icon: a gauge staff with two waves" width="96">
</picture>

<!-- Marketplace badge: change it to [![Marketplace: available](https://img.shields.io/badge/Marketplace-available-41BDF5)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=the-cyberspace&repository=river-level-card&category=plugin) once hacs/default pull request 16838 is merged. -->
[![Marketplace: pending approval](https://img.shields.io/badge/Marketplace-pending%20approval-orange)](https://github.com/hacs/default/pull/16838)
[![Latest release](https://img.shields.io/github/v/release/the-cyberspace/river-level-card?label=release)](https://github.com/the-cyberspace/river-level-card/releases/latest)
[![Minimum Home Assistant version (from hacs.json)](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fthe-cyberspace%2Friver-level-card%2Fmain%2Fhacs.json&query=%24.homeassistant&label=Home%20Assistant&prefix=%E2%89%A5%20&color=41BDF5&logo=homeassistant&logoColor=white)](https://github.com/the-cyberspace/river-level-card/blob/main/hacs.json)
[![Validate workflow status](https://img.shields.io/github/actions/workflow/status/the-cyberspace/river-level-card/validate.yml?branch=main&label=validate)](https://github.com/the-cyberspace/river-level-card/actions/workflows/validate.yml)
[![Licence](https://img.shields.io/github/license/the-cyberspace/river-level-card?label=licence)](https://github.com/the-cyberspace/river-level-card/blob/main/LICENSE)

[![GitHub stars](https://img.shields.io/github/stars/the-cyberspace/river-level-card?style=flat&label=stars)](https://github.com/the-cyberspace/river-level-card/stargazers)
[![Downloads of all releases](https://img.shields.io/github/downloads/the-cyberspace/river-level-card/total?label=downloads)](https://github.com/the-cyberspace/river-level-card/releases)
[![Last commit](https://img.shields.io/github/last-commit/the-cyberspace/river-level-card?label=last%20commit)](https://github.com/the-cyberspace/river-level-card/commits/main)
[![Open issues](https://img.shields.io/github/issues/the-cyberspace/river-level-card?label=open%20issues)](https://github.com/the-cyberspace/river-level-card/issues)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/phases-and-forecast-dark.png">
  <img alt="Two river level cards with generated demo data: a river with three phases as coloured bands, the measured line, the forecast as a dashed line and the forecast peak; and a lake in its normal phase with the last 48 hours" src="docs/images/phases-and-forecast-light.png">
</picture>

*Example dashboard: two River level cards with generated demo data, a river with three phases, the measured
line and the forecast peak, and a lake in its normal phase. Not a real measuring station.*

**See it in action.** Screenshot from a clean Home Assistant 2026.12 test instance, with generated demo data:
the visual card editor with a live preview.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/card-editor-dark.png">
  <img alt="The visual card editor in Home Assistant: water level sensor, forecast sensor, unit and the phase thresholds of the River level card, with a live preview" src="docs/images/card-editor-light.png" width="560">
</picture>

A Home Assistant dashboard card for **water levels**: rivers, lakes, canals or the tide. It draws your existing
water level sensor as a chart with:

- **Phases.** Your own thresholds (for example "floodplains", "high water") as colored bands, the current phase and how
  far the water is below the next phase.
- **Forecast.** The forecast series of your integration as a dashed line, plus the **forecast peak** with its time and phase.
- **Trend.** Rising, falling or steady, with the change over the last hours (or over the coming hours from the forecast).

## Installation

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=the-cyberspace&repository=river-level-card&category=plugin)

### Home Assistant Marketplace

1. Open the Marketplace, search for **River level card** and install it. Until the card is listed, add
   `https://github.com/the-cyberspace/river-level-card` as a custom repository of type **Dashboard**.
2. Reload the browser.

### Manual

1. Download `river-level-card.js` from the [latest release](https://github.com/the-cyberspace/river-level-card/releases).
2. Copy it to `<config>/www/river-level-card.js`.
3. Add a dashboard resource (Settings → Dashboards → ⋮ → Resources): URL `/local/river-level-card.js`, type
   **JavaScript module**.

## What you can do with it

- See at a glance whether the river near you is rising or falling, and by how much in the last hours.
- Know in advance when the water will reach the floodplains or another phase you defined, from the forecast peak.
- Show the Rijkswaterstaat forecast for any public measuring station next to the measured level, in English, Dutch, French or German.

Minimal example with the [Rijkswaterstaat Waterinfo](https://github.com/physje/waterinfo) integration and the public
station "Nijmegen, Waal" (copy, then change the entity IDs to your own station):

```yaml
type: custom:river-level-card
entity: sensor.nijmegen_waal_waterhoogte
forecast_entity: sensor.nijmegen_waal_waterhoogte_verwacht
unit: m
datum: NAP
thresholds:
  - value: 5
    label: Low
  - value: 7
    label: Raised
  - value: 9
    label: High
    color: red
```

The card has **no own data traffic**: it only reads Home Assistant states and the Home Assistant history (recorder).
It never contacts another server. You need an integration that provides the water level, for example:

| Integration | Water level sensor | Forecast |
|---|---|---|
| [Rijkswaterstaat Waterinfo](https://github.com/physje/waterinfo) (`waterinfo`) | `sensor.<location>_waterhoogte` (cm) | separate sensor `sensor.<location>_waterhoogte_verwacht`, attribute `Forecast` |
| [Rijkswaterstaat Water Temperature](https://github.com/dcsbl/home-assistant-rws-watertemperature) (`rws_watertemperature`) | `sensor.<location>_water_level` (cm, optional in its setup) | – |
| Any other sensor in `mm`, `cm` or `m` | the sensor itself | any attribute with a list of time/value pairs |

Both integrations above were tested with this card on Home Assistant 2026.12.2.

## Configuration

The card has a visual editor (search for "River level" in the card picker). Phases are added with **Add** in the
editor. In YAML:

```yaml
type: custom:river-level-card
entity: sensor.example_waterhoogte
forecast_entity: sensor.example_waterhoogte_verwacht
unit: m
datum: NAP
thresholds:
  - value: 9.5
    label: Floodplains
  - value: 10.5
    label: High water
    color: orange
  - value: 12
    label: Alarm
    color: red
```

The threshold values above are only an example. Use the official values for your own measuring location.

| Option | Default | Description |
|---|---|---|
| `entity` | – (required) | Water level sensor with a unit of `mm`, `cm` or `m`. |
| `name` | friendly name | Card title. Use `""` to hide the header row. |
| `icon` | `mdi:waves` | Icon in the header. |
| `thresholds` | none | List of phases: `value` (level where the phase starts, in the display unit), `label`, optional `color` (Home Assistant color name such as `red`, or a CSS color). |
| `forecast_entity` | `entity` | Sensor whose attributes contain the forecast. |
| `forecast_attribute` | automatic | Attribute with the forecast. Automatic looks for `Forecast`, `forecast`, `forecasts`, `prediction(s)`, `verwachting(en)`. |
| `history_attribute` | – | Attribute with the measured series. Without it, the measured line comes from the Home Assistant history. |
| `unit` | `auto` | Display unit: `auto` (same as the sensor), `m`, `cm` or `mm`. Values are converted. |
| `datum` | – | Label for the reference level shown after the unit, for example `NAP`. |
| `hours_to_show` | `48` | Hours of measured history in the chart. |
| `trend_hours` | `3` | Period for the trend. |
| `steady_band` | `2` | Changes smaller than this (in cm) count as "steady". |
| `decimals` | per unit | Decimals of the values (m: 2, cm/mm: 0). |
| `graph_height` | `180` | Chart height in pixels. |
| `show_graph` | `true` | Hide the chart and only show the values. |
| `language` | Home Assistant language | `en`, `nl`, `fr` or `de`. Also used for day names, dates and numbers in the card; the 12/24-hour clock and the number format still follow your Home Assistant profile. Other languages fall back to English. |

### Accepted forecast formats

The forecast (or `history_attribute`) may be any of these, with ISO times or Unix timestamps:

```yaml
Forecast: [{Time: "2026-12-14T10:00:00+00:00", Value: 571}, ...]   # Rijkswaterstaat Waterinfo
forecast: [["2026-12-14T10:00:00+00:00", 5.71], ...]
forecast: [{datetime: "...", value: 5.71}, ...]
forecast: {"2026-12-14T10:00:00+00:00": 5.71, ...}
```

The forecast uses the unit of the forecast sensor (or of `entity` when it has none) and is converted to the display unit.

## How it works

- **Measured line:** the card asks the Home Assistant history for `hours_to_show` hours of `entity` once, then adds new
  states as they arrive. Users without history access still see the card, only without the measured line.
- **Phase:** the highest threshold that the level has reached.
- **Trend:** the level now minus the level `trend_hours` ago. When there is not enough history yet, the forecast for
  the coming `trend_hours` is used and the card says so.
- **Forecast peak:** the highest forecast value from now on.

Everything is computed in the browser. The card follows the Home Assistant theme (light and dark), language, number
format, time format and time zone, and works in sections and masonry views.

## Look and theming

The card follows the shared [card style](STYLE.md) of the cards of the-cyberspace: a standard Home Assistant card
with only theme variables, so it works in every theme, light and dark. It has a header row with an icon, the same
spacing and the same loading, error and empty states as the other cards, and one muted accent colour
(`#3C6A8A` in light mode, `#93B8D2` in dark mode). Change the accent in your theme:

```yaml
my-theme:
  river-level-accent-color: "#2E7D32"
```

The phase colours are your own (`color` per phase) and are not changed by the accent.

## Data sources and attribution

The card itself contains no data. The data comes from the integration you choose. For the Rijkswaterstaat
integrations: Rijkswaterstaat publishes its water data as open data (see the integration's own documentation for the
licence and terms). Code: [MIT](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Languages

The card and its visual editor are available in **English**, **Dutch** (Nederlands), **French** (Français) and
**German** (Deutsch). The card follows the Home Assistant language of the user; set `language` to force one (texts, day names and
dates). Other languages fall back to English.

### Contributing a translation

All texts are in the `I18N` object at the top of [`src/river-level-card.js`](src/river-level-card.js).

1. Copy the `en` block, give it the two-letter language code (for example `es`) and translate the texts. Keep the keys
   and the `{placeholders}` exactly as they are.
2. Add the language to the `language` dropdown in `getConfigForm()`.
3. Run `python3 scripts/check_i18n.py` (missing or extra keys and changed placeholders fail the check, also in CI) and
   `python3 scripts/build.py`, then open a pull request.

Corrections to the existing translations are welcome too. Please follow the wording of the Home Assistant frontend
in your language.

### Nederlands

Een dashboardkaart voor waterstanden met fasen (eigen drempels), de verwachting met de verwachte top en de trend,
bovenop je bestaande waterstandsensoren (bijvoorbeeld Rijkswaterstaat Waterinfo). De kaart haalt zelf niets op: hij
leest alleen Home Assistant-states en de Home Assistant-geschiedenis.

- **Installeren:** via de Marketplace (zolang de kaart nog niet in de catalogus staat: voeg deze repository toe als
  aangepaste repository van het type **Dashboard**) of handmatig, zie [Installation](#installation).
- **Talen:** de kaart en de visuele editor zijn er in het Nederlands, Engels, Frans en Duits en volgen de taal van Home
  Assistant; met `language` kies je zelf een taal (ook
  voor dagnamen en datums).
- **Vertaling bijdragen of verbeteren:** alle teksten staan in het `I18N`-object bovenin
  `src/river-level-card.js`. Controleer je wijziging met `python3 scripts/check_i18n.py` en open een pull request,
  zie [Contributing a translation](#contributing-a-translation).

## Contributing

Bug reports, ideas, translations and pull requests are welcome. Please read the short
[contributing guide](https://github.com/the-cyberspace/.github/blob/main/CONTRIBUTING.md) first.

New ideas and extensions are always welcome. Open a
[feature request](https://github.com/the-cyberspace/river-level-card/issues/new?template=feature_request.yml) and describe what you would like to see.

This project builds on other open source projects and open data. You can find them in
[Why open source](https://the-cyberspace.github.io/open-koppelingen/en/open-source/).

## Licence

MIT, see [LICENSE](LICENSE).
