# Compliance audit river-level-card — 13 December 2026

Status: **public** since 17 December 2026, after a repeated check of licences, data use and privacy over the full git
history (17 December 2026: no personal data, domains, IP addresses or tokens in any commit, tag or image).
Version: 0.1.0. Sources read on 13 December 2026.

## 1. Licences and data

| Item | Outcome | Source / evidence |
|---|---|---|
| Code licence | MIT, OSI approved, no restriction on commercial use | `LICENSE` |
| Third-party code | None (own SVG chart, no libraries, fonts or images) | `THIRD_PARTY_NOTICES.md` |
| Data | The card contains no data itself and fetches nothing. Licence and terms belong to the integration that provides the sensor (RWS integrations show their own attribution) | README "Data and licences" |
| README images | Generated demo data (`docs/screenshots/demo_states.py`), no real measuring station; screenshots from a clean test HA | `docs/images/` |

## 2. Data usage and privacy

- **0 external requests**, measured with Playwright in a clean HA 2026.12.2: while rendering (en/nl, light/dark,
  desktop/mobile) and while adding/editing in the editor, the card made no outside request at all. (HA's own card
  picker loads preview images from demo.home-assistant.io; that is HA core, not this card.)
- `scripts/build.py` fails on `fetch(`, `XMLHttpRequest`, `WebSocket`, `import(`, `sendBeacon` or any URL other
  than the own repo, and on private IPs and local paths. An optional privacy guard checks the whole repository for
  terms that are supplied outside it (environment variable `PRIVACY_TERMS` or the git-ignored file
  `privacy-terms.local.txt`), so no personal terms are stored in the repository itself.
- The git history was rewritten once (13 December 2026) to remove an earlier version of that guard, which listed the
  terms in the repository. All tags were recreated on the rewritten history.
- History: one `history/history_during_period` WS call per card (on load or when the entity/hours change); after
  that, new states are added locally. No polling.
- No data from the author's own installation in code, README or images.

## 3. HA guidelines for custom cards

Source: https://developers.home-assistant.io/docs/frontend/custom-ui/custom-card/ (13 December 2026).

| Requirement | Status |
|---|---|
| `setConfig` throws an Error on invalid config | ✅ (thresholds not a list, threshold without a number, invalid unit, entity not a string). An empty `entity` shows a hint instead of an error, so the card picker and editor stay usable |
| `hass` setter: only update what changed | ✅ only when its own entities, locale or theme change |
| `getCardSize` | ✅ |
| `getGridOptions` (sections view) | ✅ columns 12, min 6, rows auto |
| `getStubConfig` | ✅ finds a water level sensor itself (unit mm/cm/m and a name with water/level/waterstand/…), preferring the measured sensor; otherwise an empty entity with a hint |
| `window.customCards` with `preview: true` and `documentationURL` | ✅ |
| Visual editor (`getConfigForm`) | ✅ including a list of stages via the object selector (`multiple`, `fields`), tested: adding a stage via the dialog works |
| `ha-card` + theme variables | ✅ light and dark tested |
| i18n | ✅ en/nl via `hass.locale`, number format, time format and time zone from HA (`number_format`, `time_format`, `time_zone`) |
| Accessibility | SVG with `role="img"` and `aria-label` |

## 4. Marketplace requirements

Sources: https://hacs.xyz/docs/publish/start/, https://hacs.xyz/docs/publish/plugin/, https://hacs.xyz/docs/publish/include/ (13 December 2026).

| Requirement | Status |
|---|---|
| `hacs.json` with `name`, `filename`, `homeassistant` | ✅ (`homeassistant: 2026.12.0`, the tested version) |
| JS file named after the repo (`river-level-card.js`) in `dist/` | ✅ |
| Validation action `hacs/action` (category plugin) | ✅ in `validate.yml` (runs on every push now that the repository is public) |
| Real GitHub release with the JS file | ✅ `release.yml` on tag `v*.*.*` (releases v0.1.0 to v0.2.0) |
| Description, topics, issues enabled, image in README | ✅ description/topics at creation; images in `docs/images/` |
| Name conflict in the catalogue | None: no `river-level-card` in the `hacs/default` plugin list (checked 13 December 2026) |
| After publishing | Validation action on the public repository and installation as a Marketplace custom repository (type Dashboard) |

## 5. Test in a clean HA (sandbox LXC 107)

- HA 2026.12.2 (Python 3.14.10), clean config, container `water-ha`, port 8141.
- Integrations: **physje/waterinfo 3.2.0** (Arnhem Nederrijn, Nijmegen Waal; Nijmegen has a forecast sensor with
  `Forecast: [{Time, Value}]`, 144 points every 10 min, unit cm) and **DCSBL rws_watertemperature 2026.9.1**
  (Grave boven, `water_level` in cm, without a forecast). Both formats work in the card.
- Side finding: `scipy==1.16.3` installs and loads without errors under Python 3.14.10; the scipy error previously
  suspected in waterinfo is **not** reproducible in this setup (so no issue to file).
  waterinfo does log `ERROR ... No forecast for GET_WATHTEVERWACHT at Nijmegen, Waal` (tide sensors at a river
  location); not investigated, not reported.
- Card picker (en/nl): card found, the stub picks a real water level sensor, editor + adding a stage works, saving works.
- Rendering en/nl × light/dark × desktop/mobile: **0 console errors/warnings, 0 external requests**, tooltip works.

## 6. Conclusion

Licences, data and privacy: in order. HA guidelines: in order. Marketplace: ready; the validation action and the
installation as a custom repository are checked on the public repository. Published on 17 December 2026 with the
owner's agreement.
