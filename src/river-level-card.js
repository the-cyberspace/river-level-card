/*
 * River level card for Home Assistant
 * https://github.com/the-cyberspace/river-level-card
 *
 * Shows a water level sensor as a chart with phases (thresholds), the forecast and the trend.
 * The card only reads Home Assistant states and the Home Assistant history; it makes no requests
 * to other servers. Works with any sensor in mm, cm or m, for example the water level sensors of the
 * "Rijkswaterstaat Waterinfo" or "Rijkswaterstaat Water Temperature" integrations.
 *
 * MIT License, (c) 2026 the-cyberspace
 */
(() => {
  const RLC_VERSION = "0.2.4";
  const TAG = "river-level-card";
  const EDITOR_FORECAST_KEYS = ["Forecast", "forecast", "forecasts", "prediction", "predictions", "verwachting", "verwachtingen"];
  const TIME_KEYS = ["Time", "time", "datetime", "date_time", "timestamp", "t", "date", "tijd", "tijdstip", "start"];
  const VALUE_KEYS = ["Value", "value", "v", "y", "level", "waterlevel", "water_level", "waarde", "waterstand", "state"];
  const UNIT_TO_M = { mm: 0.001, cm: 0.01, dm: 0.1, m: 1 };
  const DEFAULT_COLORS = ["var(--info-color, #039be5)", "var(--warning-color, #ffa600)", "#ff7b00", "var(--error-color, #db4437)", "#9c27b0"];

  const I18N = {
    en: {
      card_name: "River level card",
      card_description: "Water level with phases, forecast and trend, from your existing water level sensors.",
      measured: "Measured",
      forecast: "Forecast",
      now: "now",
      rising: "Rising",
      falling: "Falling",
      steady: "Steady",
      in_hours: "in {h} h",
      forecast_based: "forecast",
      peak: "Forecast peak",
      peak_none: "No forecast",
      no_rise: "No rise expected",
      normal: "Below the first phase",
      phase_now: "Current phase",
      phase_peak: "Phase at peak",
      next_phase: "{d} below {label}",
      no_entity: "Choose a water level sensor in the card editor.",
      not_found: "Entity not available: {e}",
      unavailable: "Unavailable",
      no_data: "Not enough data to draw a chart yet",
      loading: "Loading history…",
      measured_at: "measured {t}",
      until: "until {t}",
      last_hours: "last {h} h",
      chart_label: "Water level of {name}: measured and forecast",
      // configuration errors
      err_config: "Invalid configuration",
      err_entity: "entity must be an entity ID",
      err_thresholds: "thresholds must be a list",
      err_threshold_value: "each threshold needs a numeric value",
      err_unit: "unit must be auto, m, cm or mm",
      // editor
      e_entity: "Water level sensor",
      e_name: "Name",
      e_icon: "Icon",
      e_forecast: "Forecast",
      e_forecast_entity: "Forecast sensor (empty = same sensor)",
      e_forecast_attribute: "Forecast attribute (empty = automatic)",
      e_history_attribute: "Measured series attribute (empty = Home Assistant history)",
      e_thresholds: "Phases",
      e_value: "From level (in the display unit)",
      e_label: "Name",
      e_color: "Color",
      e_display: "Display",
      e_hours_to_show: "Hours of history",
      e_unit: "Display unit",
      e_unit_auto: "Same as the sensor",
      e_datum: "Reference level label (for example NAP)",
      e_decimals: "Decimals",
      e_trend_hours: "Trend period (hours)",
      e_steady_band: "Steady margin (cm)",
      e_graph_height: "Chart height (px)",
      e_show_graph: "Show chart",
      e_language: "Language (empty = Home Assistant)",
      h_thresholds: "Each phase starts at a level. The current phase is the highest phase that has been reached.",
    },
    nl: {
      card_name: "Waterstandkaart",
      card_description: "Waterstand met fasen, verwachting en trend, op basis van je bestaande waterstandsensoren.",
      measured: "Gemeten",
      forecast: "Verwachting",
      now: "nu",
      rising: "Stijgend",
      falling: "Dalend",
      steady: "Gelijkblijvend",
      in_hours: "in {h} uur",
      forecast_based: "verwachting",
      peak: "Verwachte top",
      peak_none: "Geen verwachting",
      no_rise: "Geen stijging verwacht",
      normal: "Onder de eerste fase",
      phase_now: "Huidige fase",
      phase_peak: "Fase bij de top",
      next_phase: "{d} onder {label}",
      no_entity: "Kies een waterstandsensor in de kaarteditor.",
      not_found: "Entiteit niet beschikbaar: {e}",
      unavailable: "Niet beschikbaar",
      no_data: "Nog te weinig gegevens voor een grafiek",
      loading: "Geschiedenis laden…",
      measured_at: "gemeten {t}",
      until: "tot {t}",
      last_hours: "afgelopen {h} uur",
      chart_label: "Waterstand van {name}: gemeten en verwachting",
      err_config: "Ongeldige configuratie",
      err_entity: "entity moet een entiteit-ID zijn",
      err_thresholds: "thresholds moet een lijst zijn",
      err_threshold_value: "elke fase heeft een numerieke waarde (value) nodig",
      err_unit: "unit moet auto, m, cm of mm zijn",
      e_entity: "Waterstandsensor",
      e_name: "Naam",
      e_icon: "Icoon",
      e_forecast: "Verwachting",
      e_forecast_entity: "Verwachtingssensor (leeg = dezelfde sensor)",
      e_forecast_attribute: "Attribuut met de verwachting (leeg = automatisch)",
      e_history_attribute: "Attribuut met de gemeten reeks (leeg = Home Assistant-geschiedenis)",
      e_thresholds: "Fasen",
      e_value: "Vanaf waterstand (in de weergave-eenheid)",
      e_label: "Naam",
      e_color: "Kleur",
      e_display: "Weergave",
      e_hours_to_show: "Uren geschiedenis",
      e_unit: "Weergave-eenheid",
      e_unit_auto: "Zoals de sensor",
      e_datum: "Naam van het referentievlak (bijvoorbeeld NAP)",
      e_decimals: "Decimalen",
      e_trend_hours: "Trendperiode (uren)",
      e_steady_band: "Marge voor gelijkblijvend (cm)",
      e_graph_height: "Hoogte van de grafiek (px)",
      e_show_graph: "Grafiek tonen",
      e_language: "Taal (leeg = Home Assistant)",
      h_thresholds: "Elke fase begint bij een waterstand. De huidige fase is de hoogste fase die bereikt is.",
    },
    fr: {
      card_name: "Carte niveau d'eau",
      card_description: "Niveau d'eau avec seuils, prévision et tendance, à partir de vos capteurs de niveau d'eau existants.",
      measured: "Mesuré",
      forecast: "Prévision",
      now: "maintenant",
      rising: "En hausse",
      falling: "En baisse",
      steady: "Stable",
      in_hours: "en {h} h",
      forecast_based: "prévision",
      peak: "Pic prévu",
      peak_none: "Aucune prévision",
      no_rise: "Aucune hausse prévue",
      normal: "Sous le premier seuil",
      phase_now: "Seuil actuel",
      phase_peak: "Seuil au pic",
      next_phase: "{d} sous {label}",
      no_entity: "Choisissez un capteur de niveau d'eau dans l'éditeur de carte.",
      not_found: "Entité non disponible : {e}",
      unavailable: "Indisponible",
      no_data: "Pas encore assez de données pour tracer un graphique",
      loading: "Chargement de l’historique…",
      measured_at: "mesuré {t}",
      until: "jusqu'à {t}",
      last_hours: "dernières {h} h",
      chart_label: "Niveau d'eau de {name} : mesuré et prévision",
      err_config: "Configuration non valide",
      err_entity: "entity doit être un ID d'entité",
      err_thresholds: "thresholds doit être une liste",
      err_threshold_value: "chaque seuil nécessite une valeur numérique (value)",
      err_unit: "unit doit être auto, m, cm ou mm",
      e_entity: "Capteur de niveau d'eau",
      e_name: "Nom",
      e_icon: "Icône",
      e_forecast: "Prévision",
      e_forecast_entity: "Capteur de prévision (vide = même capteur)",
      e_forecast_attribute: "Attribut de prévision (vide = automatique)",
      e_history_attribute: "Attribut de la série mesurée (vide = historique de Home Assistant)",
      e_thresholds: "Seuils",
      e_value: "À partir du niveau (dans l'unité d'affichage)",
      e_label: "Nom",
      e_color: "Couleur",
      e_display: "Affichage",
      e_hours_to_show: "Heures d'historique",
      e_unit: "Unité d'affichage",
      e_unit_auto: "Identique au capteur",
      e_datum: "Nom du niveau de référence (par exemple NGF)",
      e_decimals: "Décimales",
      e_trend_hours: "Période de tendance (heures)",
      e_steady_band: "Marge de stabilité (cm)",
      e_graph_height: "Hauteur du graphique (px)",
      e_show_graph: "Afficher le graphique",
      e_language: "Langue (vide = Home Assistant)",
      h_thresholds: "Chaque seuil commence à un niveau. Le seuil actuel est le seuil le plus élevé atteint.",
    },
    de: {
      card_name: "Wasserstandskarte",
      card_description: "Wasserstand mit Stufen, Vorhersage und Trend, aus deinen vorhandenen Wasserstandssensoren.",
      measured: "Gemessen",
      forecast: "Vorhersage",
      now: "jetzt",
      rising: "Steigend",
      falling: "Fallend",
      steady: "Gleichbleibend",
      in_hours: "in {h} Std.",
      forecast_based: "Vorhersage",
      peak: "Erwarteter Höchststand",
      peak_none: "Keine Vorhersage",
      no_rise: "Kein Anstieg erwartet",
      normal: "Unter der ersten Stufe",
      phase_now: "Aktuelle Stufe",
      phase_peak: "Stufe beim Höchststand",
      next_phase: "{d} unter {label}",
      no_entity: "Wähle im Karteneditor einen Wasserstandssensor aus.",
      not_found: "Entität nicht verfügbar: {e}",
      unavailable: "Nicht verfügbar",
      no_data: "Noch nicht genug Daten für ein Diagramm",
      loading: "Verlauf wird geladen…",
      measured_at: "gemessen {t}",
      until: "bis {t}",
      last_hours: "letzte {h} Std.",
      chart_label: "Wasserstand von {name}: gemessen und Vorhersage",
      err_config: "Ungültige Konfiguration",
      err_entity: "entity muss eine Entitäts-ID sein",
      err_thresholds: "thresholds muss eine Liste sein",
      err_threshold_value: "jede Stufe braucht einen numerischen Wert (value)",
      err_unit: "unit muss auto, m, cm oder mm sein",
      e_entity: "Wasserstandssensor",
      e_name: "Name",
      e_icon: "Symbol",
      e_forecast: "Vorhersage",
      e_forecast_entity: "Vorhersagesensor (leer = derselbe Sensor)",
      e_forecast_attribute: "Vorhersageattribut (leer = automatisch)",
      e_history_attribute: "Attribut der Messreihe (leer = Home Assistant-Verlauf)",
      e_thresholds: "Stufen",
      e_value: "Ab Wasserstand (in der Anzeigeeinheit)",
      e_label: "Name",
      e_color: "Farbe",
      e_display: "Anzeige",
      e_hours_to_show: "Stunden Verlauf",
      e_unit: "Anzeigeeinheit",
      e_unit_auto: "Wie der Sensor",
      e_datum: "Name des Bezugsniveaus (zum Beispiel NHN)",
      e_decimals: "Nachkommastellen",
      e_trend_hours: "Trendzeitraum (Stunden)",
      e_steady_band: "Toleranz für gleichbleibend (cm)",
      e_graph_height: "Diagrammhöhe (px)",
      e_show_graph: "Diagramm anzeigen",
      e_language: "Sprache (leer = Home Assistant)",
      h_thresholds: "Jede Stufe beginnt bei einem Wasserstand. Die aktuelle Stufe ist die höchste erreichte Stufe.",
    },
  };

  const langOf = (hass, cfg) => {
    const l = String((cfg && cfg.language) || (hass && hass.locale && hass.locale.language) || (hass && hass.language) || "en").toLowerCase();
    const short = l.slice(0, 2);
    return I18N[short] ? short : "en";
  };
  const tr = (lang, key, vars) => {
    let s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    if (vars) for (const k of Object.keys(vars)) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const numLocale = (hass, lang, cfg) => {
    const nf = hass && hass.locale && hass.locale.number_format;
    if (nf === "comma_decimal") return "en-US";
    if (nf === "decimal_comma") return "de-DE";
    if (nf === "space_comma") return "fr-FR";
    if (nf === "system") return undefined;
    if (nf === "none") return "en-US";
    return langTag(hass, cfg) || lang;
  };
  // Language tag for numbers, days and times: the card option 'language' first, then the Home Assistant user language.
  // The 12/24-hour clock and the number format keep following the user settings in Home Assistant.
  const langTag = (hass, cfg) => {
    const own = cfg && typeof cfg.language === "string" ? cfg.language.trim() : "";
    if (own) {
      try { return Intl.getCanonicalLocales(own)[0]; } catch (e) { /* invalid tag: fall back to Home Assistant */ }
    }
    return (hass && hass.locale && hass.locale.language) || (hass && hass.language) || undefined;
  };
  const tzOf = (hass) => (hass && hass.locale && hass.locale.time_zone === "local") ? undefined : (hass && hass.config && hass.config.time_zone) || undefined;
  const hour12 = (hass) => {
    const f = hass && hass.locale && hass.locale.time_format;
    return f === "12" ? true : f === "24" ? false : undefined;
  };
  // width of 11 px chart text: measured with a canvas in the card font, else estimated
  let measureCtx = null, measureFont = "";
  const setMeasureFont = (family) => { measureFont = `11px ${family || "sans-serif"}`; };
  const textWidth = (s) => {
    try {
      if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
      if (measureCtx && measureFont) { measureCtx.font = measureFont; return measureCtx.measureText(String(s)).width + 4; }
    } catch (e) { /* no canvas: estimate */ }
    return String(s).length * 6.2 + 2;
  };
  const boxHit = (a, b) => a[0] < b[2] + 2 && a[2] + 2 > b[0] && a[1] < b[3] + 1 && a[3] + 1 > b[1];
  // true when a chart line (measured or forecast) runs through the box [x1, y1, x2, y2] (2 px margin)
  const lineHits = (g, box, count) => {
    const { X, Y } = g;
    let n = 0;
    for (const r of g.lines) {
      for (let i = 1; i < r.length; i++) {
        const xa = X(r[i - 1][0]), xb = X(r[i][0]), ya = Y(r[i - 1][1]), yb = Y(r[i][1]);
        if (xb < box[0] || xa > box[2] || xb === xa) continue;
        const yAt = (x) => ya + (yb - ya) * (Math.min(Math.max(x, xa), xb) - xa) / (xb - xa);
        const lo = Math.min(yAt(box[0]), yAt(box[2]), xa >= box[0] && xa <= box[2] ? ya : Infinity, xb >= box[0] && xb <= box[2] ? yb : Infinity);
        const hi = Math.max(yAt(box[0]), yAt(box[2]), xa >= box[0] && xa <= box[2] ? ya : -Infinity, xb >= box[0] && xb <= box[2] ? yb : -Infinity);
        if (lo <= box[3] + 2 && hi >= box[1] - 2) { if (!count) return true; n++; }
      }
    }
    return count ? n : false;
  };
  const cssColor = (c, i) => {
    if (!c) return DEFAULT_COLORS[Math.min(i, DEFAULT_COLORS.length - 1)];
    if (Array.isArray(c) && c.length === 3) return `rgb(${c.map(Number).join(",")})`;
    const s = String(c).trim();
    // whole value must be a colour: it ends up in a style attribute
    if (/^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([^<>"'&;{}]*\)|var\(--[^<>"'&;{}]*\))$/i.test(s)) return s;
    if (/^[a-z-]+$/i.test(s)) return `var(--${s}-color, ${s})`;
    return DEFAULT_COLORS[0];
  };

  // ---------------------------------------------------------------------------------------------
  // Parsing helpers

  const toTime = (t) => {
    if (t == null || t === "") return NaN;
    if (typeof t === "number") return t < 1e11 ? t * 1000 : t; // seconds or milliseconds
    if (t instanceof Date) return t.getTime();
    const s = String(t).trim();
    if (/^\d+(\.\d+)?$/.test(s)) return toTime(Number(s));
    return Date.parse(s);
  };
  const pick = (o, keys) => {
    for (const k of keys) if (o[k] !== undefined && o[k] !== null) return o[k];
    const lower = Object.keys(o).reduce((m, k) => (m[k.toLowerCase()] = o[k], m), {});
    for (const k of keys) if (lower[k.toLowerCase()] !== undefined && lower[k.toLowerCase()] !== null) return lower[k.toLowerCase()];
    return undefined;
  };
  // Accepts [[time, value], ...], [{Time, Value}, ...], [{datetime, value}, ...] or {time: value, ...}.
  const parseSeries = (raw) => {
    if (raw == null) return [];
    if (typeof raw === "string") {
      try { raw = JSON.parse(raw); } catch (e) { return []; }
    }
    let items = [];
    if (Array.isArray(raw)) {
      for (const it of raw) {
        if (Array.isArray(it) && it.length >= 2) items.push([toTime(it[0]), Number(it[1])]);
        else if (it && typeof it === "object") items.push([toTime(pick(it, TIME_KEYS)), Number(pick(it, VALUE_KEYS))]);
      }
    } else if (typeof raw === "object") {
      items = Object.keys(raw).map((k) => [toTime(k), Number(raw[k])]);
    }
    return items.filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1])).sort((a, b) => a[0] - b[0]);
  };
  const findForecastAttr = (attrs) => {
    if (!attrs) return undefined;
    for (const k of EDITOR_FORECAST_KEYS) if (attrs[k] !== undefined) return k;
    return undefined;
  };
  const unitFactor = (u) => UNIT_TO_M[String(u || "").trim().toLowerCase()];

  // one state line (STYLE.md section 6): kind "", "warning" or "error"; no icon = loading spinner
  const msg = (kind, icon, text) => `<div class="tc-msg${kind ? " " + kind : ""}" role="${kind ? "alert" : "status"}">${icon ? `<ha-icon icon="${icon}"></ha-icon>` : `<ha-spinner size="small"></ha-spinner>`}<span>${esc(text)}</span></div>`;

  // ---------------------------------------------------------------------------------------------
  // The card

  class RiverLevelCard extends HTMLElement {
    static getStubConfig(hass) {
      const states = (hass && hass.states) || {};
      const ids = Object.keys(states).filter((id) => id.startsWith("sensor."));
      const score = (id) => {
        const s = states[id], a = s.attributes || {};
        const u = String(a.unit_of_measurement || "").toLowerCase();
        if (!unitFactor(u)) return 0;
        const text = (id + " " + (a.friendly_name || "")).toLowerCase();
        let n = 0;
        if (/water.?level|waterstand|waterhoogte|river|rivier|tide|getij|peil/.test(text)) n += 4;
        if (findForecastAttr(a)) n -= 1; // prefer the measured sensor; a forecast sensor can be set as forecast_entity
        if (a.state_class === "measurement") n += 1;
        if (a.device_class === "distance") n += 1;
        return n >= 4 ? n : 0;
      };
      const best = ids.map((id) => [score(id), id]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0])[0];
      return best ? { entity: best[1] } : { entity: "" };
    }

    static getConfigForm() {
      // HA 2027.1: no hass lookup through the DOM; HA sets <html lang> to the user language
      const lang = langOf({ language: document.documentElement.lang || navigator.language });
      const t = (k) => tr(lang, k);
      return {
        schema: [
          { name: "entity", selector: { entity: { filter: { domain: "sensor" } } } },
          { name: "name", selector: { text: {} } },
          { name: "icon", selector: { icon: {} }, context: { icon_entity: "entity" } },
          {
            name: "thresholds",
            selector: {
              object: {
                multiple: true,
                label_field: "label",
                description_field: "value",
                fields: {
                  value: { label: t("e_value"), required: true, selector: { number: { step: "any", mode: "box" } } },
                  label: { label: t("e_label"), required: true, selector: { text: {} } },
                  color: { label: t("e_color"), selector: { ui_color: {} } },
                },
              },
            },
          },
          {
            type: "expandable", name: "", title: t("e_forecast"), flatten: true, icon: "mdi:chart-bell-curve-cumulative",
            schema: [
              { name: "forecast_entity", selector: { entity: { filter: { domain: "sensor" } } } },
              { name: "forecast_attribute", selector: { text: {} } },
              { name: "history_attribute", selector: { text: {} } },
            ],
          },
          {
            type: "expandable", name: "", title: t("e_display"), flatten: true, icon: "mdi:tune-variant",
            schema: [
              {
                type: "grid", name: "", schema: [
                  { name: "unit", selector: { select: { mode: "dropdown", options: [
                    { value: "auto", label: t("e_unit_auto") }, { value: "m", label: "m" }, { value: "cm", label: "cm" }, { value: "mm", label: "mm" }] } } },
                  { name: "datum", selector: { text: {} } },
                  { name: "hours_to_show", selector: { number: { min: 6, max: 336, step: 1, mode: "box" } } },
                  { name: "trend_hours", selector: { number: { min: 1, max: 48, step: 1, mode: "box" } } },
                  { name: "steady_band", selector: { number: { min: 0, max: 50, step: 0.5, mode: "box" } } },
                  { name: "decimals", selector: { number: { min: 0, max: 3, step: 1, mode: "box" } } },
                  { name: "graph_height", selector: { number: { min: 100, max: 500, step: 10, mode: "box" } } },
                  { name: "language", selector: { select: { mode: "dropdown", options: [{ value: "en", label: "English" }, { value: "nl", label: "Nederlands" }, { value: "fr", label: "Français" }, { value: "de", label: "Deutsch" }] } } },
                ],
              },
              { name: "show_graph", selector: { boolean: {} } },
            ],
          },
        ],
        computeLabel: (s) => {
          const map = {
            entity: "e_entity", name: "e_name", icon: "e_icon", thresholds: "e_thresholds", forecast_entity: "e_forecast_entity",
            forecast_attribute: "e_forecast_attribute", history_attribute: "e_history_attribute", unit: "e_unit", datum: "e_datum",
            hours_to_show: "e_hours_to_show", trend_hours: "e_trend_hours", steady_band: "e_steady_band", decimals: "e_decimals",
            graph_height: "e_graph_height", show_graph: "e_show_graph", language: "e_language",
          };
          return map[s.name] ? t(map[s.name]) : undefined;
        },
        computeHelper: (s) => (s.name === "thresholds" ? t("h_thresholds") : undefined),
      };
    }

    setConfig(config) {
      const err = (k) => new Error(tr(langOf(this._hass || { language: document.documentElement.lang || navigator.language }, config && typeof config === "object" ? config : null), k));
      if (!config || typeof config !== "object") throw err("err_config");
      if (config.entity !== undefined && config.entity !== "" && typeof config.entity !== "string") throw err("err_entity");
      if (config.thresholds !== undefined && config.thresholds !== null && !Array.isArray(config.thresholds)) throw err("err_thresholds");
      for (const th of config.thresholds || []) {
        if (!th || typeof th !== "object" || !Number.isFinite(Number(th.value))) throw err("err_threshold_value");
      }
      if (config.unit && !["auto", "m", "cm", "mm"].includes(config.unit)) throw err("err_unit");
      this._config = {
        hours_to_show: 48, trend_hours: 3, steady_band: 2, graph_height: 180, show_graph: true, unit: "auto",
        ...config,
      };
      this._thresholds = (this._config.thresholds || [])
        .map((th, i) => ({ value: Number(th.value), label: th.label == null ? "" : String(th.label), color: cssColor(th.color, i) }))
        .sort((a, b) => a.value - b.value);
      this._history = null;
      this._historyKey = null;
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this._dirty = true;
      if (this._hass) this._update(true);
    }

    set hass(hass) {
      const old = this._hass;
      this._hass = hass;
      if (!this._config) return;
      const c = this._config;
      const changed = !old || old.locale !== hass.locale || old.themes !== hass.themes ||
        old.states[c.entity] !== hass.states[c.entity] ||
        (c.forecast_entity && old.states[c.forecast_entity] !== hass.states[c.forecast_entity]);
      if (changed) this._update(false);
    }
    get hass() { return this._hass; }

    connectedCallback() {
      if (!this._ro && window.ResizeObserver) {
        this._ro = new ResizeObserver(() => {
          const w = Math.round(this.clientWidth);
          if (w && w !== this._width) { this._width = w; this._render(); }
        });
      }
      if (this._ro) this._ro.observe(this);
      if (this._hass && this._config) this._update(false);
    }
    disconnectedCallback() { if (this._ro) this._ro.disconnect(); }

    getCardSize() { return this._config && this._config.show_graph === false ? 2 : 5; }
    getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }

    // -------------------------------------------------------------------------------------------
    // Data

    _displayUnit() {
      const c = this._config, s = this._hass && this._hass.states[c.entity];
      if (c.unit && c.unit !== "auto") return c.unit;
      const u = String((s && s.attributes.unit_of_measurement) || "").trim();
      return unitFactor(u) ? u.toLowerCase() : (u || "");
    }
    // value in the given unit -> display unit (unchanged when one of the units is unknown)
    _conv(v, fromUnit) {
      const from = unitFactor(fromUnit), to = unitFactor(this._displayUnit());
      return from && to ? v * from / to : v;
    }

    _update(force) {
      const c = this._config, h = this._hass;
      if (!h || !c.entity) { this._render(); return; }
      const st = h.states[c.entity];
      if (st && !c.history_attribute) {
        const key = `${c.entity}|${c.hours_to_show}`;
        if (force || this._historyKey !== key) {
          this._historyKey = key;
          this._history = null;
          this._fetchHistory(key);
        } else if (this._history) {
          // append the new state locally instead of asking the history again
          const v = Number(st.state), t = Date.parse(st.last_updated || st.last_changed);
          const last = this._history[this._history.length - 1];
          if (Number.isFinite(v) && Number.isFinite(t) && (!last || t > last[0])) this._history.push([t, v]);
          const from = Date.now() - c.hours_to_show * 3600e3;
          while (this._history.length > 2 && this._history[1][0] < from) this._history.shift();
        }
      }
      this._render();
    }

    async _fetchHistory(key) {
      const c = this._config, h = this._hass;
      const end = new Date(), start = new Date(end.getTime() - c.hours_to_show * 3600e3);
      try {
        const res = await h.callWS({
          type: "history/history_during_period",
          start_time: start.toISOString(), end_time: end.toISOString(),
          entity_ids: [c.entity], minimal_response: true, no_attributes: true, significant_changes_only: false,
        });
        if (this._historyKey !== key) return;
        const rows = (res && res[c.entity]) || [];
        this._history = rows.map((r) => [((r.lu != null ? r.lu : Date.parse(r.last_updated || r.last_changed) / 1000)) * 1000, Number(r.s != null ? r.s : r.state)])
          .filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
      } catch (e) {
        if (this._historyKey !== key) return;
        this._history = []; // history not available (for example a user without access): show the card without it
      }
      this._render();
    }

    _series() {
      const c = this._config, h = this._hass, st = h.states[c.entity];
      const srcUnit = st && st.attributes.unit_of_measurement;
      let measured = [];
      if (c.history_attribute) measured = parseSeries(st && st.attributes[c.history_attribute]);
      else measured = (this._history || []).slice();
      const now = Date.now();
      const cur = st ? Number(st.state) : NaN;
      if (Number.isFinite(cur) && !c.history_attribute) {
        const t = Date.parse(st.last_updated || st.last_changed);
        const last = measured[measured.length - 1];
        if (!last || (Number.isFinite(t) && t > last[0])) measured.push([Number.isFinite(t) ? t : now, cur]);
      }
      const from = now - c.hours_to_show * 3600e3;
      measured = measured.filter((p) => p[0] >= from - 3600e3 && p[0] <= now + 60e3);
      const fst = h.states[c.forecast_entity || c.entity];
      let forecast = [];
      if (fst) {
        const attr = c.forecast_attribute || findForecastAttr(fst.attributes);
        forecast = attr ? parseSeries(fst.attributes[attr]) : [];
      }
      const fUnit = fst && fst.attributes.unit_of_measurement;
      const conv = (arr, u) => arr.map((p) => [p[0], this._conv(p[1], u || srcUnit)]);
      return {
        measured: conv(measured, srcUnit),
        forecast: conv(forecast.filter((p) => p[0] >= from), fUnit || srcUnit),
        current: Number.isFinite(cur) ? this._conv(cur, srcUnit) : NaN,
      };
    }

    _phaseOf(v) {
      let p = null;
      for (const th of this._thresholds) if (v >= th.value) p = th;
      return p;
    }
    _valueAt(series, t) {
      if (!series.length) return NaN;
      if (t <= series[0][0]) return series[0][1];
      for (let i = 1; i < series.length; i++) {
        if (series[i][0] >= t) {
          const [t0, v0] = series[i - 1], [t1, v1] = series[i];
          return t1 === t0 ? v1 : v0 + (v1 - v0) * (t - t0) / (t1 - t0);
        }
      }
      return series[series.length - 1][1];
    }
    _trend(data) {
      const c = this._config, now = Date.now(), span = c.trend_hours * 3600e3;
      const toCm = (unitFactor(this._displayUnit()) || 0.01) / 0.01;
      const m = data.measured;
      if (m.length >= 2 && m[0][0] <= now - span * 0.5) {
        const v1 = Number.isFinite(data.current) ? data.current : m[m.length - 1][1];
        const v0 = this._valueAt(m, now - span);
        return { delta: v1 - v0, cm: (v1 - v0) * toCm, hours: c.trend_hours, forecast: false };
      }
      const f = data.forecast.filter((p) => p[0] >= now - 3600e3);
      if (f.length >= 2) {
        const v0 = Number.isFinite(data.current) ? data.current : this._valueAt(f, now);
        const v1 = this._valueAt(f, now + span);
        return { delta: v1 - v0, cm: (v1 - v0) * toCm, hours: c.trend_hours, forecast: true };
      }
      return null;
    }

    // -------------------------------------------------------------------------------------------
    // Rendering

    _fmt(v, unit) {
      const c = this._config, u = unit || this._displayUnit();
      const d = c.decimals != null && c.decimals !== "" ? Number(c.decimals) : (u === "m" ? 2 : u === "cm" || u === "mm" ? 0 : 1);
      return new Intl.NumberFormat(numLocale(this._hass, this._lang, this._config), {
        minimumFractionDigits: d, maximumFractionDigits: d,
        useGrouping: !(this._hass.locale && this._hass.locale.number_format === "none"),
      }).format(v);
    }
    _fmtUnit(v) {
      const u = this._displayUnit(), d = this._config.datum ? " " + this._config.datum : "";
      return `${this._fmt(v)}${u ? " " + u : ""}${d}`;
    }
    _fmtDelta(cm) {
      const u = this._displayUnit();
      const sign = cm > 0 ? "+" : cm < 0 ? "−" : "±";
      if (u === "m" || u === "cm") {
        return `${sign}${new Intl.NumberFormat(numLocale(this._hass, this._lang, this._config), { maximumFractionDigits: Math.abs(cm) < 10 ? 1 : 0 }).format(Math.abs(cm))} cm`;
      }
      return `${sign}${this._fmt(Math.abs(cm * 0.01 / (unitFactor(u) || 0.01)))}${u ? " " + u : ""}`;
    }
    _fmtTime(t, opts) {
      try {
        return new Intl.DateTimeFormat(langTag(this._hass, this._config) || this._lang, { timeZone: tzOf(this._hass), hour12: hour12(this._hass), ...opts }).format(new Date(t));
      } catch (e) {
        return new Date(t).toLocaleString();
      }
    }

    _render() {
      if (!this.shadowRoot || !this._config) return;
      const h = this._hass, c = this._config;
      const lang = this._lang = langOf(h, c);
      const t = (k, v) => tr(lang, k, v);
      if (!h) return;
      const st = c.entity ? h.states[c.entity] : undefined;
      const name = c.name != null && c.name !== "" ? c.name : (st && st.attributes.friendly_name) || t("card_name");
      if (!c.entity) { this._paint(this._head(name, "") + msg("", "mdi:cog-outline", t("no_entity"))); return; }
      if (!st) { this._paint(this._head(name, "") + msg("warning", "mdi:alert-circle-outline", t("not_found", { e: c.entity }))); return; }

      const data = this._series();
      const cur = data.current;
      const now = Date.now();
      const phase = Number.isFinite(cur) ? this._phaseOf(cur) : null;
      const trend = this._trend(data);
      const band = Number(c.steady_band) || 0;
      const dir = !trend ? null : Math.abs(trend.cm) < band ? "steady" : trend.cm > 0 ? "rising" : "falling";
      const icon = { rising: "mdi:arrow-top-right-thick", falling: "mdi:arrow-bottom-right-thick", steady: "mdi:arrow-right-thick" }[dir] || "";

      // forecast peak
      const fut = data.forecast.filter((p) => p[0] >= now - 15 * 60e3);
      let peak = null;
      for (const p of fut) if (!peak || p[1] > peak[1]) peak = p;
      const peakPhase = peak ? this._phaseOf(peak[1]) : null;
      const rise = peak && Number.isFinite(cur) && (peak[1] - cur) * ((unitFactor(this._displayUnit()) || 0.01) / 0.01) >= band;

      // next phase above the current level
      const nextPh = Number.isFinite(cur) ? this._thresholds.find((th) => th.value > cur) : null;

      const dayOpts = { weekday: "long", hour: "2-digit", minute: "2-digit" };
      const chip = (ph, extra) => ph
        ? `<span class="chip" style="--c:${ph.color}"><i></i>${esc(ph.label || this._fmtUnit(ph.value))}${extra || ""}</span>`
        : `<span class="chip muted"><i></i>${esc(t("normal"))}</span>`;

      const at = Date.parse(st.last_updated || st.last_changed);
      const head = this._head(name, Number.isFinite(at) ? t("measured_at", { t: this._fmtTime(at, { weekday: "long", hour: "2-digit", minute: "2-digit" }) }) : "") + `
        <div class="now">
          <span class="value">${Number.isFinite(cur) ? esc(this._fmt(cur)) : esc(t("unavailable"))}</span>
          ${Number.isFinite(cur) ? `<span class="unit">${esc(this._displayUnit())}${c.datum ? " " + esc(c.datum) : ""}</span>` : ""}
          ${dir ? `<span class="trend ${dir}" title="${esc(t(dir))}"><ha-icon icon="${icon}"></ha-icon>${esc(t(dir))} · ${esc(this._fmtDelta(trend.cm))} ${esc(t("in_hours", { h: trend.hours }))}${trend.forecast ? " (" + esc(t("forecast_based")) + ")" : ""}</span>` : ""}
        </div>`;

      let facts = "";
      if (this._thresholds.length && Number.isFinite(cur)) {
        facts += `<div class="fact"><span class="k">${esc(t("phase_now"))}</span>${chip(phase)}${nextPh ? `<span class="sub">${esc(t("next_phase", { d: this._fmtDelta((nextPh.value - cur) * (unitFactor(this._displayUnit()) || 0.01) / 0.01).replace(/^[+−±]/, ""), label: nextPh.label || this._fmtUnit(nextPh.value) }))}</span>` : ""}</div>`;
      }
      if (peak) {
        facts += `<div class="fact"><span class="k">${esc(t("peak"))}</span><span class="v">${esc(this._fmtUnit(peak[1]))}</span><span class="sub">${esc(this._fmtTime(peak[0], dayOpts))}${rise ? "" : " · " + esc(t("no_rise"))}</span>${this._thresholds.length ? chip(peakPhase) : ""}</div>`;
      } else if (c.forecast_entity || c.forecast_attribute) {
        facts += `<div class="fact"><span class="k">${esc(t("peak"))}</span><span class="sub">${esc(t("peak_none"))}</span></div>`;
      }

      let chart = "";
      if (c.show_graph !== false) chart = this._chart(data, name, t);

      this._paint(`${head}${facts ? `<div class="facts">${facts}</div>` : ""}${chart}`);
      this._bindChart();
    }

    _chart(data, name, t) {
      const c = this._config, now = Date.now();
      const all = data.measured.concat(data.forecast);
      if (all.length < 2 && !c.history_attribute && this._history === null) return msg("", "", t("loading"));
      if (all.length < 2) return msg("", "mdi:information-outline", t("no_data"));
      const W = Math.max(260, (this._width || this.clientWidth || 400) - 32), H = Math.max(100, Number(c.graph_height) || 180);
      try { setMeasureFont(getComputedStyle(this).fontFamily); } catch (e) { setMeasureFont(""); }
      const L = 46, R = 10, T = 10, B = 24;
      // time axis: from the oldest point (at most hours_to_show back) to the end of the forecast
      const times = all.map((p) => p[0]);
      const x0 = Math.max(now - c.hours_to_show * 3600e3, Math.min(...times));
      const x1 = Math.max(now, Math.max(...times));
      const vals = all.filter((p) => p[0] >= x0).map((p) => p[1]);
      let y0 = Math.min(...vals), y1 = Math.max(...vals);
      const span0 = Math.max(y1 - y0, 0.0001);
      // keep thresholds inside the data range visible, plus the next one above the data when it is near
      const above = this._thresholds.find((th) => th.value > y1);
      if (above && above.value - y1 <= Math.max(span0 * 1.5, 0.3 / (unitFactor(this._displayUnit()) || 1))) y1 = above.value;
      const pad = Math.max((y1 - y0) * 0.08, 0.02 / (unitFactor(this._displayUnit()) || 1));
      y0 -= pad; y1 += pad;
      const X = (x) => L + (x - x0) / ((x1 - x0) || 1) * (W - L - R);
      const Y = (v) => T + (y1 - v) / ((y1 - y0) || 1) * (H - T - B);
      const path = (r) => r.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("");

      // horizontal grid
      const rough = (y1 - y0) / 4, mag = Math.pow(10, Math.floor(Math.log10(rough)));
      const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= rough) || rough;
      const dec = Math.max(0, -Math.floor(Math.log10(step) + 1e-9) + (step / mag === 2.5 ? 1 : 0));
      let grid = "";
      for (let v = Math.ceil(y0 / step) * step; v <= y1 + 1e-9; v += step) {
        grid += `<line class="tc-grid" x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="ax" x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${esc(new Intl.NumberFormat(numLocale(this._hass, this._lang, this._config), { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v))}</text>`;
      }
      // day ticks at local midnight in the Home Assistant time zone
      let days = "";
      const hourFmt = new Intl.DateTimeFormat("en-GB", { timeZone: tzOf(this._hass), hour: "2-digit", hourCycle: "h23" });
      const ticks = [];
      for (let tt = Math.ceil(x0 / 3600e3) * 3600e3; tt <= x1; tt += 3600e3) if (Number(hourFmt.format(new Date(tt))) === 0) ticks.push(tt);
      const perDay = ticks.length > 1 ? X(ticks[1]) - X(ticks[0]) : W;
      const wd = perDay > 95 ? "long" : "short";
      for (const tt of ticks) {
        days += `<line class="tc-grid" x1="${X(tt).toFixed(1)}" x2="${X(tt).toFixed(1)}" y1="${T}" y2="${H - B}"/>`;
        if (X(tt) < W - R - 30) days += `<text class="ax" x="${(X(tt) + 4).toFixed(1)}" y="${H - 7}">${esc(this._fmtTime(tt, { weekday: wd }))}</text>`;
      }
      const m = data.measured.filter((p) => p[0] >= x0);
      const f = data.forecast.filter((p) => p[0] >= x0);
      const fJoin = m.length && f.length && f[0][0] > m[m.length - 1][0] ? [m[m.length - 1], ...f] : f;
      const nowX = now > x0 && now < x1 ? X(now) : null;
      const g = { L, R, W, H, T, B, Y, X, y0, y1, lines: [m, fJoin], nowX };
      const thPos = this._thLabelPos(g);
      // phase bands and lines
      let bands = "";
      this._thresholds.forEach((th, i) => {
        if (th.value > y1) return;
        const top = i + 1 < this._thresholds.length ? Math.min(this._thresholds[i + 1].value, y1) : y1;
        const bottom = Math.max(th.value, y0);
        if (top > bottom) bands += `<rect class="band" style="--c:${th.color}" x="${L}" width="${W - L - R}" y="${Y(top).toFixed(1)}" height="${(Y(bottom) - Y(top)).toFixed(1)}"/>`;
        if (th.value >= y0) bands += `<line class="th" style="--c:${th.color}" x1="${L}" x2="${W - R}" y1="${Y(th.value).toFixed(1)}" y2="${Y(th.value).toFixed(1)}"/>${thPos.has(th) ? `<text class="thl" style="--c:${th.color}" x="${thPos.get(th).x.toFixed(1)}" y="${thPos.get(th).y.toFixed(1)}" text-anchor="${thPos.get(th).anchor}">${esc(this._thText(th))}</text>` : ""}`;
      });
      let nowLine = "";
      if (now > x0 && now < x1) {
        const nx = X(now), pos = this._nowLabelPos(nx, t("now"), { ...g, thBoxes: [...thPos.values()].map((v) => v.box) });
        nowLine = `<line class="tc-mark" x1="${nx.toFixed(1)}" x2="${nx.toFixed(1)}" y1="${T}" y2="${H - B}"/><text class="ax" x="${pos.x.toFixed(1)}" y="${pos.y.toFixed(1)}" text-anchor="${pos.anchor}">${esc(t("now"))}</text>`;
      }
      this._geo = { X, Y, x0, x1, L, R, W, H, T, B, points: m.map((p) => [...p, 0]).concat(f.map((p) => [...p, 1])).sort((a, b) => a[0] - b[0]) };
      const last = f.length ? f[f.length - 1][0] : null;
      return `<div class="tc-chart">
        <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("chart_label", { name }))}">
          ${bands}${grid}${days}${nowLine}
          ${m.length > 1 ? `<path class="tc-line" d="${path(m)}"/>` : ""}
          ${fJoin.length > 1 ? `<path class="tc-line forecast" d="${path(fJoin)}"/>` : ""}
          <line class="tc-cursor cross" x1="0" x2="0" y1="${T}" y2="${H - B}" visibility="hidden"/><circle class="dot" r="4" visibility="hidden"/>
          <rect class="hit" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/>
        </svg>
        <div class="tc-tip tip" hidden></div>
      </div>
      <div class="tc-legend">
        <span><i class="line"></i>${esc(t("measured"))} (${esc(t("last_hours", { h: c.hours_to_show }))})</span>
        ${f.length ? `<span><i class="line dash"></i>${esc(t("forecast"))}${last ? " " + esc(t("until", { t: this._fmtTime(last, { weekday: "long", hour: "2-digit", minute: "2-digit" }) })) : ""}</span>` : ""}
      </div>`;
    }

    _thText(th) {
      return (th.label ? th.label + " · " : "") + this._fmtUnit(th.value);
    }

    // Position of each phase label (Map threshold → {x, y, anchor, box}): the first free spot of
    // above/below its line, right/left/further inwards, that does not touch the chart lines, the now line,
    // another phase line or a label placed before. No free spot: right above the line, as before.
    _thLabelPos(g) {
      const { L, R, W, H, T, B, Y } = g;
      const out = new Map(), placed = [];
      const vis = this._thresholds.filter((th) => th.value >= g.y0 && th.value <= g.y1);
      const hlines = vis.map((th) => Y(th.value));
      // highest phase first: it is usually the most important and has the least room above
      for (const th of [...vis].reverse()) {
        const y = Y(th.value), w = textWidth(this._thText(th));
        const xs = [];
        const right = W - R - 4, left = L + 4 + w;
        for (let i = 0; i <= 12; i++) xs.push(right - (right - left) * i / 12);
        const cand = [];
        for (const xe of xs) for (const up of [true, false]) {
          const ty = up ? y - 4 : y + 12;
          cand.push({ x: xe, y: ty, anchor: "end", box: [xe - w, ty - 9, xe, ty + 2] });
        }
        const ok = (c) => {
          const b = c.box;
          if (b[1] < T || b[3] > H - B || b[0] < L) return false;
          if (placed.some((p) => boxHit(b, p))) return false;
          if (hlines.some((ly) => Math.abs(ly - y) > 0.5 && ly >= b[1] - 1 && ly <= b[3] + 1)) return false;
          if (g.nowX != null && g.nowX >= b[0] - 3 && g.nowX <= b[2] + 3) return false;
          return !lineHits(g, b);
        };
        // pass 1: everything free; pass 2: allow the now line (the now label moves out of the way)
        let pick = cand.find(ok);
        if (!pick && g.nowX != null) { const nx = g.nowX; g.nowX = null; pick = cand.find(ok); g.nowX = nx; }
        // still nothing: the spot inside the chart that crosses the fewest line segments and no other label
        if (!pick) {
          let best = Infinity;
          for (const c of cand) {
            const b = c.box;
            if (b[1] < T || b[3] > H - B || b[0] < L || placed.some((p) => boxHit(b, p))) continue;
            const n = lineHits(g, b, true);
            if (n < best) { best = n; pick = c; }
          }
        }
        pick = pick || cand[0];
        placed.push(pick.box);
        out.set(th, pick);
      }
      return out;
    }

    // Position of the "now" label next to the now line: the first spot (from the top down, right of the line first,
    // then left of it) that does not touch a phase line, a phase label or the chart line.
    _nowLabelPos(nx, text, g) {
      const { L, R, W, H, T, B, Y } = g;
      const wNow = textWidth(text);
      const boxes = g.thBoxes || [], hlines = [];
      for (const th of this._thresholds) {
        if (th.value < g.y0 || th.value > g.y1) continue;
        hlines.push(Y(th.value));
      }
      const hit = boxHit;
      const touchesLine = (box) => lineHits(g, box);
      const sides = [];
      if (nx + 4 + wNow <= W - R) sides.push({ x: nx + 4, anchor: "start", box: (y) => [nx + 4, y - 9, nx + 4 + wNow, y + 2] });
      if (nx - 4 - wNow >= L) sides.push({ x: nx - 4, anchor: "end", box: (y) => [nx - 4 - wNow, y - 9, nx - 4, y + 2] });
      if (!sides.length) sides.push({ x: nx + 4, anchor: "start", box: (y) => [nx + 4, y - 9, nx + 4 + wNow, y + 2] });
      for (let y = T + 10; y <= H - B - 3; y += 4) {
        for (const s of sides) {
          const box = s.box(y);
          if (boxes.some((b) => hit(box, b))) continue;
          if (hlines.some((ly) => ly >= box[1] - 1 && ly <= box[3] + 1)) continue;
          if (touchesLine(box)) continue;
          return { x: s.x, y, anchor: s.anchor };
        }
      }
      // no free spot: the top, on the side away from the phase labels
      const s = sides.find((v) => v.anchor === "end") || sides[0];
      return { x: s.x, y: T + 10, anchor: s.anchor };
    }

    _bindChart() {
      const sr = this.shadowRoot, hit = sr.querySelector(".hit");
      if (!hit || !this._geo) return;
      const svg = sr.querySelector("svg"), tip = sr.querySelector(".tip"), cross = sr.querySelector(".cross"), dot = sr.querySelector(".dot");
      const show = (clientX) => {
        const g = this._geo, r = svg.getBoundingClientRect();
        const tx = g.x0 + ((clientX - r.left) - g.L) / (g.W - g.L - g.R) * (g.x1 - g.x0);
        let best = null;
        for (const p of g.points) if (!best || Math.abs(p[0] - tx) < Math.abs(best[0] - tx)) best = p;
        if (!best) return;
        const x = g.X(best[0]), y = g.Y(best[1]);
        cross.setAttribute("x1", x); cross.setAttribute("x2", x); cross.setAttribute("visibility", "visible");
        dot.setAttribute("cx", x); dot.setAttribute("cy", y); dot.setAttribute("visibility", "visible");
        const lang = this._lang;
        tip.hidden = false;
        tip.textContent = `${this._fmtTime(best[0], { weekday: "long", hour: "2-digit", minute: "2-digit" })} · ${this._fmtUnit(best[1])}${best[2] ? " (" + tr(lang, "forecast_based") + ")" : ""}`;
        tip.style.left = `${Math.min(Math.max(0, x - tip.offsetWidth / 2), r.width - tip.offsetWidth)}px`;
      };
      const hide = () => { tip.hidden = true; cross.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); };
      hit.addEventListener("pointermove", (e) => show(e.clientX));
      hit.addEventListener("pointerdown", (e) => show(e.clientX));
      hit.addEventListener("pointerleave", hide);
    }

    _head(name, sub) {
      const c = this._config;
      if (c.name === "") return "";
      return `<div class="tc-head"><ha-icon class="tc-icon" icon="${esc(c.icon || "mdi:waves")}"></ha-icon>
        <div class="tc-titles"><div class="tc-title">${esc(name)}</div>${sub ? `<div class="tc-sub">${esc(sub)}</div>` : ""}</div></div>`;
    }

    _paint(body) {
      this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card>${body}</ha-card>`;
    }
  }

  const CSS = `
    :host { display: block; --tc-accent: var(--river-level-accent-color, light-dark(#3C6A8A, #93B8D2)); }
    /* tc-style 1: shared card style, see STYLE.md (keep identical in every card) */
    ha-card { box-sizing: border-box; height: 100%; overflow: hidden; padding: var(--ha-space-4, 16px); display: flex; flex-direction: column; gap: var(--ha-space-3, 12px); }
    .tc-head { display: flex; align-items: center; gap: var(--ha-space-3, 12px); min-width: 0; flex-wrap: wrap; }
    .tc-icon { flex: none; width: 36px; height: 36px; border-radius: var(--ha-border-radius-pill, 9999px); display: inline-flex; align-items: center; justify-content: center; color: var(--tc-accent); background: color-mix(in srgb, var(--tc-accent) 20%, transparent); --mdc-icon-size: 24px; }
    .tc-titles { flex: 1 1 160px; min-width: 0; display: flex; flex-direction: column; }
    .tc-title { font-size: var(--ha-font-size-l, 16px); font-weight: var(--ha-font-weight-medium, 500); line-height: var(--ha-line-height-condensed, 1.2); color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tc-sub { font-size: var(--ha-font-size-s, 12px); line-height: var(--ha-line-height-condensed, 1.2); color: var(--secondary-text-color); margin-top: 2px; overflow-wrap: anywhere; }
    .tc-aside { display: flex; align-items: center; gap: var(--ha-space-2, 8px); flex-wrap: wrap; margin-left: auto; }
    .tc-msg { display: flex; align-items: center; gap: var(--ha-space-2, 8px); padding: var(--ha-space-2, 8px) 0; font-size: var(--ha-font-size-m, 14px); line-height: var(--ha-line-height-normal, 1.6); color: var(--secondary-text-color); }
    .tc-msg > ha-icon { flex: none; --mdc-icon-size: 24px; color: var(--secondary-text-color); }
    .tc-msg.warning > ha-icon { color: var(--warning-color, #ffa600); }
    .tc-msg.error > ha-icon { color: var(--error-color, #db4437); }
    .tc-msg > ha-spinner { flex: none; --ha-spinner-indicator-color: var(--tc-accent); }
    .tc-btns { display: flex; flex-wrap: wrap; gap: 6px; }
    .tc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 32px; min-width: 32px; box-sizing: border-box; padding: 0 12px; border-radius: var(--ha-border-radius-pill, 9999px); border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); font: inherit; font-size: var(--ha-font-size-s, 12px); cursor: pointer; }
    .tc-btn[aria-pressed="true"], .tc-btn[aria-selected="true"] { background: color-mix(in srgb, var(--tc-accent) 20%, transparent); border-color: color-mix(in srgb, var(--tc-accent) 60%, transparent); }
    .tc-btn > ha-icon { --mdc-icon-size: 18px; pointer-events: none; }
    :is(button, a, input, [tabindex]):focus-visible { outline: 2px solid var(--tc-accent); outline-offset: 2px; }
    .tc-chart { position: relative; }
    .tc-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
    .tc-chart svg text { font-family: inherit; font-size: 11px; fill: var(--secondary-text-color); }
    .tc-grid { stroke: var(--divider-color); stroke-width: 1; }
    .tc-mark { stroke: var(--secondary-text-color); stroke-width: 1; stroke-dasharray: 4 3; }
    .tc-line { fill: none; stroke: var(--tc-accent); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
    .tc-line.forecast { stroke-dasharray: 6 4; }
    .tc-cursor { stroke: var(--secondary-text-color); stroke-width: 1; }
    .tc-tip { font-size: var(--ha-font-size-s, 12px); padding: 4px 8px; border-radius: var(--ha-border-radius-md, 8px); background: var(--card-background-color, #fff); color: var(--primary-text-color); border: 1px solid var(--divider-color); white-space: nowrap; pointer-events: none; }
    .tc-legend { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .tc-legend i { display: inline-block; width: 16px; height: 8px; border-radius: 2px; margin-right: 6px; vertical-align: middle; background: var(--tc-accent); }
    .tc-legend i.line { height: 0; border-radius: 0; background: none; border-top: 2px solid var(--tc-accent); }
    .tc-legend i.dash { border-top-style: dashed; }
    .tc-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 4px var(--ha-space-2, 8px); font-size: var(--ha-font-size-xs, 10px); line-height: 1.4; color: var(--secondary-text-color); }
    .tc-foot a, .tc-foot button { color: inherit; font: inherit; text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 50%, transparent); background: none; border: 0; padding: 0; cursor: pointer; }
    /* tc-style 1 end */
    .now { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 8px; }
    .value { font-size: var(--ha-font-size-3xl, 28px); font-weight: var(--ha-font-weight-medium, 500); font-variant-numeric: tabular-nums; line-height: 1.2; color: var(--primary-text-color); }
    .unit { color: var(--secondary-text-color); }
    .trend { display: inline-flex; align-items: center; gap: 2px; font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); margin-left: 4px; }
    .trend ha-icon { --mdc-icon-size: 16px; }
    .trend.rising ha-icon { color: var(--warning-color, #ffa600); }
    .trend.falling ha-icon { color: var(--success-color, #43a047); }
    .facts { display: flex; flex-wrap: wrap; gap: 8px 24px; }
    .fact { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; min-width: 0; }
    .fact .k { width: 100%; font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .fact .v { font-weight: var(--ha-font-weight-medium, 500); font-variant-numeric: tabular-nums; }
    .fact .sub { font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .chip { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border-radius: var(--ha-border-radius-pill, 9999px); font-size: var(--ha-font-size-s, 12px);
      background: color-mix(in srgb, var(--c) 18%, transparent); color: var(--primary-text-color); }
    .chip i { width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    .chip.muted { --c: var(--disabled-color, #9e9e9e); }
    .tc-chart svg { width: auto; max-width: 100%; }
    .band { fill: var(--c); opacity: 0.1; }
    .th { stroke: var(--c); stroke-width: 1; stroke-dasharray: 3 3; }
    .tc-mark { stroke-dasharray: none; }
    .dot { fill: var(--tc-accent); stroke: var(--card-background-color, #fff); stroke-width: 2; }
    .hit { fill: transparent; cursor: crosshair; touch-action: pan-y; }
    .tip { position: absolute; top: 0; }
    .tc-legend { margin-top: calc(-1 * var(--ha-space-2, 8px)); }
  `;

  if (!customElements.get(TAG)) customElements.define(TAG, RiverLevelCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === TAG)) {
    const pickerLang = langOf({ language: document.documentElement.lang || navigator.language });
    window.customCards.push({
      type: TAG,
      name: tr(pickerLang, "card_name"),
      description: tr(pickerLang, "card_description"),
      preview: true,
      documentationURL: "https://github.com/the-cyberspace/river-level-card",
    });
  }
  console.info(`%c RIVER-LEVEL-CARD %c ${RLC_VERSION} `, "color:#fff;background:#3C6A8A;font-weight:600", "color:#3C6A8A;background:#fff");
})();
