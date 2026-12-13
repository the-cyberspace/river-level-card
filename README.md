# River level card

A Home Assistant dashboard card for **water levels**: rivers, lakes, canals or the tide. It draws your existing
water level sensor as a chart with:

- **Phases.** Your own thresholds (for example "floodplains", "high water") as coloured bands, the current phase and how
  far the water is below the next phase.
- **Forecast.** The forecast series of your integration as a dashed line, plus the **forecast peak** with its time and phase.
- **Trend.** Rising, falling or steady, with the change over the last hours (or over the coming hours from the forecast).

![River level card with demo data](docs/demo.png)

*The screenshot uses generated demo data, not a real measuring station.*

## What you can do with it / Wat kun je ermee

- See at a glance whether the river near you is rising or falling, and by how much in the last hours.
- Know in advance when the water will reach the floodplains or another phase you defined, from the forecast peak.
- Show the Rijkswaterstaat forecast for any public measuring station next to the measured level, in English or Dutch.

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

![Card for the public station Nijmegen, Waal with the Rijkswaterstaat forecast as a dashed line, Dutch dark theme](docs/images/waterinfo-forecast-nl.png)

*Real Rijkswaterstaat data for the public station Nijmegen, Waal in a test installation (13 December 2026), Dutch
and dark theme. The threshold values are examples, not official levels.*

![Card with three phases as coloured bands, the measured line, the forecast and the forecast peak](docs/images/phases-forecast-demo.png)

*Phases, trend and forecast peak, with generated demo data.*

The card has **no own data traffic**: it only reads Home Assistant states and the Home Assistant history (recorder).
It never contacts another server. You need an integration that provides the water level, for example:

| Integration | Water level sensor | Forecast |
|---|---|---|
| [Rijkswaterstaat Waterinfo](https://github.com/physje/waterinfo) (`waterinfo`) | `sensor.<location>_waterhoogte` (cm) | separate sensor `sensor.<location>_waterhoogte_verwacht`, attribute `Forecast` |
| [Rijkswaterstaat Water Temperature](https://github.com/dcsbl/home-assistant-rws-watertemperature) (`rws_watertemperature`) | `sensor.<location>_water_level` (cm, optional in its setup) | – |
| Any other sensor in `mm`, `cm` or `m` | the sensor itself | any attribute with a list of time/value pairs |

Both integrations above were tested with this card on Home Assistant 2026.12.2.

## Installation

### Home Assistant Marketplace

1. Open the Marketplace, search for **River level card** and install it. Until the card is listed, add
   `https://github.com/the-cyberspace/river-level-card` as a custom repository of type **Dashboard**.
2. Reload the browser.

### Manual

1. Download `river-level-card.js` from the [latest release](https://github.com/the-cyberspace/river-level-card/releases).
2. Copy it to `<config>/www/river-level-card.js`.
3. Add a dashboard resource (Settings → Dashboards → ⋮ → Resources): URL `/local/river-level-card.js`, type
   **JavaScript module**.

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
| `name` | friendly name | Card title. |
| `thresholds` | none | List of phases: `value` (level where the phase starts, in the display unit), `label`, optional `color` (Home Assistant colour name such as `red`, or a CSS colour). |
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
| `language` | Home Assistant language | `en` or `nl`. |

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

## Data and licences

The card itself contains no data. The data comes from the integration you choose. For the Rijkswaterstaat
integrations: Rijkswaterstaat publishes its water data as open data (see the integration's own documentation for the
licence and terms). Code: [MIT](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Nederlands (kort)

Een kaart voor waterstanden met fasen (eigen drempels), de verwachting en de trend, bovenop je bestaande
waterstandsensoren (bijvoorbeeld Rijkswaterstaat Waterinfo). De kaart haalt zelf niets op: alleen Home Assistant-states
en -geschiedenis. Visuele editor en teksten in het Nederlands en Engels.
