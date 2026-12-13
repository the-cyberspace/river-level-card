# Compliance-audit river-level-card — 13-12-2026

Status: **repo privé**. Openbaar maken pas na "ja" van de eigenaar (eigen regel: eerst alles verifiëren).
Versie: 0.1.0. Bronnen gelezen op 13-12-2026.

## 1. Licenties en data

| Punt | Uitkomst | Bron / bewijs |
|---|---|---|
| Code-licentie | MIT, door OSI goedgekeurd, geen beperking op commercieel gebruik | `LICENSE` |
| Code van derden | Geen (eigen SVG-grafiek, geen bibliotheken, fonts of afbeeldingen) | `THIRD_PARTY_NOTICES.md` |
| Data | De kaart bevat zelf geen data en haalt niets op. Licentie en voorwaarden horen bij de integratie die de sensor levert (RWS-integraties tonen zelf hun attributie) | README "Data and licences" |
| Demo-afbeelding | Gegenereerde demodata; editor-screenshot toont een openbaar RWS-meetpunt in een test-HA | `docs/demo.png`, `docs/editor.png` |

## 2. Dataverbruik en privacy

- **0 externe requests**, gemeten met Playwright in een schone HA 2026.12.2: bij weergave (en/nl, licht/donker,
  desktop/mobiel) en tijdens het toevoegen/bewerken via de editor geen enkel request van de kaart naar buiten. (De
  kaartkiezer van HA zelf laadt voorbeeldplaatjes van demo.home-assistant.io; dat is HA-core, niet deze kaart.)
- `scripts/build.py` faalt bij `fetch(`, `XMLHttpRequest`, `WebSocket`, `import(`, `sendBeacon` of een URL anders
  dan de eigen repo, bij privé-IP's en lokale paden, en bij persoonlijke termen in het hele repo.
- Geschiedenis: één `history/history_during_period`-WS-aanroep per kaart (bij laden of wijzigen van entity/uren),
  daarna worden nieuwe states lokaal toegevoegd. Geen polling.
- Geen gegevens van de eigen installatie van de auteur in code, README of afbeeldingen.

## 3. HA-richtlijnen voor custom cards

Bron: https://developers.home-assistant.io/docs/frontend/custom-ui/custom-card/ (13-12-2026).

| Eis | Status |
|---|---|
| `setConfig` gooit een Error bij ongeldige config | ✅ (thresholds geen lijst, drempel zonder getal, ongeldige unit, entity geen string). Lege `entity` toont een hint in plaats van een fout, zodat de kaartkiezer en editor bruikbaar blijven |
| `hass`-setter: alleen bijwerken wat veranderde | ✅ alleen bij wijziging van de eigen entities, locale of thema |
| `getCardSize` | ✅ |
| `getGridOptions` (sections view) | ✅ columns 12, min 6, rows auto |
| `getStubConfig` | ✅ zoekt zelf een waterstandsensor (eenheid mm/cm/m én naam met water/level/waterstand/…), voorkeur voor de gemeten sensor; anders lege entity met hint |
| `window.customCards` met `preview: true` en `documentationURL` | ✅ |
| Visuele editor (`getConfigForm`) | ✅ incl. lijst met fasen via object-selector (`multiple`, `fields`), getest: toevoegen van een fase via de dialoog werkt |
| `ha-card` + themavariabelen | ✅ licht en donker getest |
| i18n | ✅ en/nl via `hass.locale`, getal-, tijdformaat en tijdzone uit HA (`number_format`, `time_format`, `time_zone`) |
| Toegankelijkheid | SVG met `role="img"` en `aria-label` |

## 4. Marketplace-eisen

Bronnen: https://hacs.xyz/docs/publish/start/, https://hacs.xyz/docs/publish/plugin/, https://hacs.xyz/docs/publish/include/ (13-12-2026).

| Eis | Status |
|---|---|
| `hacs.json` met `name`, `filename`, `homeassistant` | ✅ (`homeassistant: 2026.12.0`, de geteste versie) |
| JS-bestand heet naar de repo (`river-level-card.js`) in `dist/` | ✅ |
| Validatie-action `hacs/action` (category plugin) | ✅ in `validate.yml`; draait pas als de repo publiek is (de action weigert privé-repo's) |
| Echte GitHub-release met het JS-bestand | ✅ `release.yml` bij tag `v*.*.*` (privé-release v0.1.0) |
| Beschrijving, topics, issues aan, afbeelding in README | ✅ beschrijving/topics bij aanmaken; afbeelding `docs/demo.png` |
| Naamconflict in de catalogus | Geen: geen `river-level-card` in `hacs/default` plugin (gecontroleerd 13-12-2026) |
| **Nog open** | Validatie-action groen draaien (kan pas na openbaar maken), daarna nieuwe release en installatie via de echte Marketplace |

## 5. Test in een schone HA (sandbox LXC 107)

- HA 2026.12.2 (Python 3.14.10), schone config, container `water-ha`, poort 8141.
- Integraties: **physje/waterinfo 3.2.0** (Arnhem Nederrijn, Nijmegen Waal; Nijmegen heeft een verwachtingssensor met
  `Forecast: [{Time, Value}]`, 144 punten per 10 min, eenheid cm) en **DCSBL rws_watertemperature 2026.9.1**
  (Grave boven, `water_level` in cm, zonder verwachting). Beide formaten werken in de kaart.
- Bijvangst: `scipy==1.16.3` installeert en laadt zonder fout onder Python 3.14.10; de eerder vermoede
  scipy-fout bij waterinfo is in deze opstelling **niet** reproduceerbaar (dus geen issue melden).
  waterinfo logt wel `ERROR ... No forecast for GET_WATHTEVERWACHT at Nijmegen, Waal` (getijsensoren op een rivierlocatie);
  niet onderzocht, niet gemeld.
- Kaartkiezer (en/nl): kaart gevonden, stub kiest een echte waterstandsensor, editor + fase toevoegen werkt, opslaan werkt.
- Weergave en/nl × licht/donker × desktop/mobiel: **0 console-errors/warnings, 0 externe requests**, tooltip werkt.

## 6. Conclusie

Licenties, data en privacy: in orde. HA-richtlijnen: in orde. Marketplace: alles klaar behalve wat pas kan na
openbaar maken (validatie-action, release na groene run, echte Marketplace-installatie). Openbaar maken alleen na
akkoord van de eigenaar.
