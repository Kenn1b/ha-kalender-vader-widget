const M = Modifier, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
// The wallpaper: dark navy, steel rings, ice blue glow. Gold marks a birthday, silver a holiday.
const NAVY_HI = ColorProvider("#1A2A38", "#132230"), NAVY_LO = ColorProvider("#0D1720", "#080F16");
const INK = "#F2F6FA", SOFT = "#AFC0CE", STEEL = "#7F93A6", STEEL_HI = "#C9D4DE", FACE = "#101C27", ICE = "#7CCBF2", GOLD = "#FFC857", KEY = "#24384A";
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const pill = (text, onClick, fill, ink, m = M, high = 40) => Button(m.height(high), { onClick, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ horizontal: 14 }) }, say(text, 15, SemiBold));
// The BGLD-SYSTEM mark as a small stamp: steel ring, ice blue arc, a house with a 2-unit server inside.
const stamp = z => Canvas(M.size(z).semantics({ contentDescription: "BGLD-SYSTEM" }), { viewport: [100, 100] }, c => {
  c.drawCircle({ color: STEEL, radius: 45, center: Offset(50, 50), style: Stroke({ width: 1.4 }) });
  c.drawPath({ path: Path("M50 13 A37 37 0 1 1 15.2 37.4"), color: ICE, style: Stroke({ width: 1.8, cap: StrokeCap.Round }) });
  c.drawPath({ path: Path("M29 51 L50 32 L71 51 M35 46 V70 H65 V46"), color: ICE, style: Stroke({ width: 1.6, cap: StrokeCap.Round, join: StrokeJoin.Round }) });
  c.drawPath({ path: Path("M43 53 H57 M43 62 H57"), color: STEEL_HI, style: Stroke({ width: 1.4, cap: StrokeCap.Round }) }); });
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const line = (width = 2, dash, cap = StrokeCap.Round) => ({ style: Stroke({ width, cap, ...(dash ? { pathEffect: PathEffect.dashPathEffect(dash) } : {}) }) });

// The weather symbol, from parts.js.
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, s, cloud, sun, wet = cloud, night = false) => kind === "clear" ? Icon(night ? "moonFilled" : "sunFilled", M.size(s), { tint: sun, contentDescription: kind }) : Canvas(M.size(s).semantics({ contentDescription: kind }), { viewport: [20, 20] }, d => {
  const fill = (k, color) => d.drawPath({ path: Path(SKY_GLYPHS[k]), color }), rule = (k, color, w = 13) => d.drawPath({ path: Path(SKY_GLYPHS[k]), color, ...line(s / w) });
  if (kind === "partly") { fill("low", cloud); fill(night ? "moon" : "sun", sun); if (!night) rule("rays", sun, 16); } else if (kind === "cloud") fill("mid", cloud); else { fill("high", cloud); if (kind === "storm") fill(kind, sun); else rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13); } });

// Dates, from parts.js.
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// A steel ring as on the wallpaper: face, metal rim, dashed inner circle, a glowing arc, and a node in the middle.
const ring = (d, color, inner, says) => Box(M.size(d).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center },
  Canvas(M.size(d), { viewport: [100, 100] }, c => {
    const mid = Offset(50, 50);
    c.drawCircle({ color: FACE, radius: 49, center: mid });
    c.drawCircle({ color: STEEL, radius: 47, center: mid, style: Stroke({ width: Math.max(2, d * 0.05) }) });
    c.drawCircle({ color: STEEL_HI, radius: 37, center: mid, alpha: 0.45, style: Stroke({ width: 1, pathEffect: PathEffect.dashPathEffect([3, 4]) }) });
    c.drawArc({ color, startAngle: -90, sweepAngle: 290, useCenter: false, topLeft: Offset(9, 9), size: Size(82, 82), style: Stroke({ width: Math.max(2, d * 0.045), cap: StrokeCap.Round }) });
  }), inner);

// ===== INSTÄLLNINGAR – byt till dina egna entiteter i Home Assistant =====
// CALS: dina kalendrar (1:a = vanliga händelser, 2:a = födelsedagar, 3:e = helgdagar)
// SKY: väderentiteten, TOMORROW: en input_text med morgondagens prognos (valfri)
const EVENTS = "ha_config_get_calendar_events", STATE = "ha_get_state", EVERY = 30, LATE = (EVERY - 1) * 60000;
const CALS = ["calendar.proton_kalender", "calendar.proton_kalender_fodelsedagar", "calendar.helgdagar_i_sverige"];
const SKY = "weather.smhi_home", TOMORROW = "input_text.vader_imorgon";
const Q_W = { entity_id: [SKY, TOMORROW], fields: ["state", "attributes"] };
const seen = r => { if (!r.text) return r.data; try { return JSON.parse(r.text) } catch { return JSON.parse('[' + r.text.replace(/}\n{/g, '},{') + ']') } };
// The time of the person's own clock, as Home Assistant takes it: "2026-12-18T12:00:00", rounded down to the hour.
const hourText = (ms, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms))) p[type] = value;
  return p.year + "-" + p.month + "-" + p.day + "T" + p.hour + ":00:00"; };
const SKIES = { sunny: ["clear", "Sol"], "clear-night": ["clear", "Klart"], partlycloudy: ["partly", "Halvklart"], cloudy: ["cloud", "Mulet"], fog: ["fog", "Dimma"], rainy: ["rain", "Regn"], pouring: ["rain", "Skyfall"],
  snowy: ["snow", "Snö"], "snowy-rainy": ["snow", "Snöblandat"], hail: ["snow", "Hagel"], lightning: ["storm", "Åska"], "lightning-rainy": ["storm", "Åskregn"], windy: ["cloud", "Blåsigt"], "windy-variant": ["cloud", "Blåsigt"] };
const eventsOf = (r, zone) => { const d = seen(r), list = d && typeof d === "object" ? d.events : null;
  if (!Array.isArray(list)) throw new Error(EVENTS + " gav en annan form");
  return list.filter(e => e && e.start && typeof e.summary === "string" && e.status !== "cancelled").map(e => {
    const allDay = !!e.start.date && !e.start.dateTime, t = allDay ? null : Date.parse(e.start.dateTime), end = allDay ? null : Date.parse(e.end && e.end.dateTime);
    const desc = typeof e.description === "string" ? e.description : "";
    const kind = /^(allmän )?helgdag/i.test(desc) ? "holiday" : allDay && /FREQ=YEARLY/.test(e.rrule || "") ? "birthday" : "event";
    return { id: (e.uid || e.summary) + "|" + (e.start.date || e.start.dateTime), title: e.summary.trim() || "Händelse", allDay, kind,
      day: allDay ? dayOf(e.start.date, zone) : dayOf(t, zone), endDay: allDay ? dayOf((e.end && e.end.date) || e.start.date, zone) : null, t, end: isNaN(end) ? t : end };
  }).filter(e => !isNaN(e.day)); };
const weatherOf = r => { const d = seen(r), states = d && typeof d === "object" ? (d.data && d.data.states) || d.states : null;
  if (!states || typeof states !== "object") throw new Error(STATE + " gav en annan form");
  const w = states[SKY] || {}, a = w.attributes || {}, c = typeof a.temperature === "number" ? a.temperature : null;
  const unitF = /F/.test(a.temperature_unit || "");
  const text = id => (states[id] && typeof states[id].state === "string" && !/^(unknown|unavailable)$/.test(states[id].state) ? states[id].state : "");
  return { sky: typeof w.state === "string" ? w.state : "", tempC: c === null ? null : unitF ? (c - 32) * 5 / 9 : c, tomorrow: text(TOMORROW) }; };
// An empty answer (the phone's own check of a tap that loads) leaves the state as it is: readAll gives null.
const isEmpty = r => !r || (!r.text && r.data == null);
// The coming week: render shows today's, and the next ones fill up a short day.
const readAll = async ctx => {
  const from = hourText(ctx.now, ctx.timeZone), to = hourText(ctx.now + 7 * DAY, ctx.timeZone), all = new Map();
  for (const id of CALS) { const r = await connector.call(EVENTS, { entity_id: id, start: from, end: to, max_results: 15 }); if (isEmpty(r)) return null;
    for (const e of eventsOf(r, ctx.timeZone)) if (!all.has(e.id)) all.set(e.id, e); }
  const events = [...all.values()].sort((a, b) => a.day - b.day || (a.allDay ? 0 : 1) - (b.allDay ? 0 : 1) || (a.t || 0) - (b.t || 0)).slice(0, 40);
  const rw = await connector.call(STATE, Q_W); if (isEmpty(rw)) return null;
  return { events, w: weatherOf(rw) };
};
const keep = (ctx, b) => { const s = ctx.state; s.events = b.events; s.w = b.w; s.at = ctx.now; if (s.twoTaps && !s.armed) s.byTap = s.twoTaps = false; s.armed = null; };

widget = {
  initialState: { events: [], w: null, at: 0, unit: null, byTap: false, twoTaps: false, armed: null },
  refreshMinutes: EVERY,
  // The person asked for no Refresh button: it loads by itself every 30 minutes.
  leftOut: { small: ["refresh"], wide: ["refresh"], tall: ["refresh"], large: ["refresh"] },
  async load(ctx) {
    if (ctx.state.byTap) return;
    let b;
    try { b = await readAll(ctx); }
    catch (e) { if (/changes things/.test(e.message || "")) { ctx.state.byTap = true; return; } throw e; }
    if (b) keep(ctx, b);
  },
  // New pictures at midnight (the date ring and today's list), and as each of today's events ends.
  timeline(ctx) { const s = ctx.state, a = s.armed, out = midnights(ctx.now, 3);
    if (a && a.until > ctx.now) out.push({ at: a.until, state: { armed: null } });
    for (const e of s.events) if (!e.allDay && e.end > ctx.now && e.end < ctx.now + DAY) out.push({ at: e.end + 1000, state: {} });
    return out.sort((x, y) => x.at - y.at).slice(0, 30); },
  actions: {
    unit(ctx) { const now = ctx.state.unit ?? ctx.units.temperature; ctx.state.unit = now === "fahrenheit" ? "celsius" : "fahrenheit"; },
    async refresh(ctx) {
      if (!ctx.state.byTap) { await widget.load(ctx); return; }
      let b;
      try { b = await readAll({ ...ctx, now: Math.floor(ctx.now / 3600000) * 3600000 }); }
      catch (e) { if (!e.declined) throw e; if (e.confirm) { ctx.state.armed = { id: "load", until: ctx.now + 20000 }; ctx.state.twoTaps = true; } else ctx.state.armed = null; return; }
      if (b) keep(ctx, b);
    },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), s = ctx.state, small = ctx.size === "small", zone = ctx.timeZone;
    const flat = H < 160 && W >= 250, side = W >= 250 && H < 280 && !flat, narrow = W < 250, row1 = flat || side;
    const failed = !!ctx.loadError && ctx.now - s.at > LATE;
    const today = dayOf(ctx.now, zone), tp = partsOf(today);
    // Today's date: its number in the ring; weekday and month for TalkBack.
    const ringSays = "Idag " + sayDay(today, "sv-SE", { weekday: "long", day: "numeric", month: "long" });
    const dateRing = d => ring(d, ICE, Text(String(tp.n), M.width(Math.round(d * 0.6)), { fontSize: Math.round(d * 0.36), fontWeight: Bold, color: INK, letterSpacing: 0, maxLines: 1, textAlign: TextAlign.Center, autoSize: TextAutoSize.StepBased({ minFontSize: 11, maxFontSize: Math.round(d * 0.36) }) }), ringSays);
    // The weather now: symbol and temperature. A tap on the temperature switches °C and °F.
    const w = s.w, unit = s.unit ?? ctx.units.temperature, F = unit === "fahrenheit";
    const sky = w && SKIES[w.sky] ? SKIES[w.sky] : null;
    const temp = w && typeof w.tempC === "number" ? Math.round(F ? w.tempC * 9 / 5 + 32 : w.tempC) + (F ? "°F" : "°C") : "–";
    const night = (() => { const h = +formatOf("en-US", { timeZone: zone, hour: "2-digit", hourCycle: "h23" }).format(new Date(ctx.now)); return h < 7 || h >= 17; })();
    const skyIcon = z => sky ? skyGlyph(sky[0], z, STEEL_HI, GOLD, ICE, night) : Icon("cloud", M.size(z), { tint: STEEL_HI });
    const tempBox = (size, m = M, center = false) => Box(m.heightIn({ min: 32 }).clickable(action("unit")).semantics({ contentDescription: F ? "Visa i Celsius" : "Visa i Fahrenheit" }), { contentAlignment: center ? Alignment.Center : Alignment.CenterStart },
      Text(temp, { fontSize: size, fontWeight: Bold, color: INK, letterSpacing: 0, maxLines: 1 }));
    // The temperature's size from the room it has: 0.62 x the size for each sign, with room to spare.
    const tempSize = (room, most) => Math.max(13, Math.min(most, Math.floor(room / (temp.length * 0.62 * Math.min(ctx.fontScale, 1.3)))));
    const skyWord = sky ? sky[1] : failed ? "Inget väder" : s.at ? "Okänt" : "Läser in";
    const armed = !!s.armed && s.armed.until > ctx.now;
    // No Refresh button. Only a server that will not load by itself gets a "Läs in" pill.
    const again = s.byTap ? pill(armed ? "Tryck igen" : "Läs in", action("refresh"), armed ? ICE : KEY, armed ? FACE : INK, M, 32) : null;
    const G = Brush.verticalGradient([NAVY_HI, NAVY_LO]);
    const S = c => Surface({ color: G, contentColor: INK }, c);
    // Today's calendar only: all-day events of today, and timed events of today that are not over.
    // With fewer than 2 today, the next ones to come fill up to 2, each with its day.
    const todays = s.events.filter(e => (e.allDay ? e.day <= today && e.endDay > today : e.day === today && e.end > ctx.now));
    const left = todays.length >= 2 || !side || W < 340 ? todays : todays.concat(s.events.filter(e => e.day > today).slice(0, 2 - todays.length));
    const dayName = day => { const n = day - today; if (n === 1) return "Imorgon"; const t = sayDay(day, "sv-SE", { weekday: "short" }).replace(/\./g, "") + " " + partsOf(day).n; return t[0].toUpperCase() + t.slice(1); };
    const timeOf = e => formatOf("sv-SE", { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(new Date(e.t));
    const kind = e => (e.kind === "birthday" ? [GOLD, "gift", "Födelsedag"] : e.kind === "holiday" ? [STEEL_HI, "flag", "Helgdag"] : [ICE, "calendar", "Heldag"]);
    // In 1 row (wide): the ring, then the weather column (symbol, smaller temperature under it), then today's events at the right, all from the top.
    // compact: a narrow wide cell, where the ring stands over the weather.
    const compact = side && W < 340, pad = flat ? 12 : side ? 16 : E;
    // wide (not flat, not compact): the ring with a large weather symbol beside it, and under them the temperature and tomorrow.
    const split = side && !compact, tmr = split && !!(w && w.tomorrow) && H >= 200;
    const ringD = !row1 ? 0 : compact ? Math.min(56, H - 2 * pad - 40) : split ? Math.min(96, H - 2 * pad - (tmr ? 80 : 40), Math.round((W - 2 * E) * 0.24)) : Math.min(64, H - 2 * pad, Math.round((W - 2 * E) * 0.24));
    const icoD = split ? Math.min(64, Math.max(40, Math.round(ringD * 0.72))) : 0, L = ringD + 12 + icoD;
    const wxW = !row1 ? 0 : compact ? 76 : Math.max(56, Math.round(20 * temp.length * 0.62 * Math.min(ctx.fontScale, 1.3)) + 4);
    const rowW = !row1 ? W - 2 * E : compact ? W - 2 * E - wxW - 14 : split ? W - 2 * E - L - 14 : W - 2 * E - ringD - 14 - wxW - 14 - (again ? 80 + 14 : 0);
    const twoLines = !row1 || compact, size = narrow || (row1 && rowW < 200) ? 13 : 15, tagW = Math.round(46 * Math.min(ctx.fontScale, 1.3));
    const heroH = row1 ? 0 : narrow ? (W < 150 ? 44 : small ? 56 : 64) : W < 330 ? 64 : Math.min(88, Math.max(72, Math.round(H * 0.2)));
    const tiny = narrow && W < 150, footH = narrow && again ? 32 + 12 : 0;
    let body;
    if (!left.length) {
      const big = failed ? "Ingen kalender" : s.at ? "Inget mer idag" : "Läser in";
      body = Column(M.fillMaxWidth().weight(1).background(Color(FACE).copy({ alpha: 0.7 }), RoundedCornerShape(16)).padding(small || flat ? 6 : 12), { verticalArrangement: Arrangement.spacedBy(4, middle), horizontalAlignment: Alignment.CenterHorizontally },
        H >= 200 ? Icon("calendar", M.size(20), { tint: STEEL_HI }) : null, say(big, flat || rowW < 150 ? 13 : 15, SemiBold, INK, M, { maxLines: 2, textAlign: TextAlign.Center }));
    } else {
      // wide in 1 row: rows of 48 stack from the top.
      const stackTop = row1 && !flat;
      const pitch = stackTop && !compact ? 48 : twoLines ? 52 : 40;
      const room = row1 ? H - 2 * pad - (stackTop ? (again ? 40 : 28) : 0) : H - 2 * E - heroH - (small ? 8 : 12) - footH;
      const k = stackTop ? fits(room, pitch, ctx) : Math.min(left.length, fits(room, pitch, ctx));
      // A row: the time (or a small ring for a whole day) in a fixed column, then the title; an event of a later day names its day under the title.
      const row = (i, e) => { const t = kind(e), later = e.day > today, label = later ? dayName(e.day) : "";
        const open = M.fillMaxWidth().fillParentMaxHeight(1 / k).semantics({ contentDescription: e.title + ", " + (later ? label + " " : "") + (e.allDay ? t[2] : timeOf(e)) });
        return Row(open, { horizontalArrangement: Arrangement.spacedBy(8), verticalAlignment: middle },
          e.allDay ? Box(M.width(tagW), { contentAlignment: Alignment.CenterStart }, ring(24, t[0], Icon(t[1], M.size(12), { tint: t[0], bold: true }), null)) : say(timeOf(e), 13, Bold, later ? SOFT : ICE, M.width(tagW)),
          later ? Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(2) }, say(e.title, size, SemiBold, INK, M, { maxLines: 1 }), say(label, 13, Normal, SOFT))
            : say(e.title, size, SemiBold, INK, M.weight(1), { maxLines: twoLines ? 2 : 1 })); };
      body = LazyColumn(M.fillMaxWidth().weight(1), itemsIndexed(left, { key: (i, e) => e.id }, row));
    }
    // Top right of the events: the logo as a small stamp (and "Läs in" only for a server that will not load by itself).
    const topRight = Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(8, Alignment.End), verticalAlignment: middle }, stamp(20), again);
    if (compact) return S(Row(M.fillMaxSize().padding({ horizontal: E, vertical: pad }), { horizontalArrangement: Arrangement.spacedBy(14) },
      Column(M.width(wxW).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(4), horizontalAlignment: Alignment.CenterHorizontally },
        dateRing(ringD), Row({ horizontalArrangement: Arrangement.spacedBy(4), verticalAlignment: middle }, skyIcon(20), tempBox(tempSize(wxW - 24, 17), M.width(wxW - 24)))),
      Column(M.weight(1).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(8) }, topRight, body)));
    if (split) {
      const head = Column(M.width(L).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(4) },
        Row({ horizontalArrangement: Arrangement.spacedBy(12), verticalAlignment: middle }, dateRing(ringD), skyIcon(icoD)),
        tempBox(tempSize(L, 20), M.fillMaxWidth()),
        // A no-break space before each " · ", so a line never starts with the dot.
        tmr ? say("Imorgon " + w.tomorrow.replace(/ +·/g, "\u00A0·"), 13, Normal, SOFT, M.fillMaxWidth(), { maxLines: 2 }) : null);
      return S(Row(M.fillMaxSize().padding({ horizontal: E, vertical: pad }), { horizontalArrangement: Arrangement.spacedBy(14), verticalAlignment: Alignment.Top },
        head, Column(M.weight(1).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(8) }, topRight, body))); }
    if (row1) {
      const wx = Column(M.width(wxW).fillMaxHeight(), { verticalArrangement: flat ? Arrangement.Center : Arrangement.spacedBy(4), horizontalAlignment: Alignment.CenterHorizontally },
        skyIcon(flat ? (H >= 110 ? 26 : 20) : 40), tempBox(tempSize(wxW, 20), M.fillMaxWidth(), true));
      // Under 140 dp left for the list in a low cell, the weather word stands there in its place.
      const list = !flat ? Column(M.weight(1).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(8) }, topRight, body)
        : rowW >= 140 ? Column(M.weight(1).fillMaxHeight(), { verticalArrangement: Arrangement.Center }, body) : Column(M.weight(1), rowW >= 80 ? say(skyWord, 13, Normal, SOFT, M, { maxLines: 2 }) : null);
      return S(Row(M.fillMaxSize().padding({ horizontal: E, vertical: pad }), { horizontalArrangement: Arrangement.spacedBy(14), verticalAlignment: flat ? middle : Alignment.Top },
        dateRing(ringD), wx, flat ? again : null, list)); }
    if (narrow) { const d = heroH;
      return S(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(small ? 8 : 12) },
        Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(10), verticalAlignment: middle }, dateRing(d),
          Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(0) }, skyIcon(tiny ? 18 : 24), tempBox(tempSize(W - 2 * E - d - 10, 28), M.fillMaxWidth()))),
        body, again)); }
    // Large: the date ring, the weather with its word and tomorrow, then today's events.
    const d = heroH;
    return S(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(12) },
      Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(14), verticalAlignment: middle }, dateRing(d),
        Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(2) },
          Row({ horizontalArrangement: Arrangement.spacedBy(8), verticalAlignment: middle }, skyIcon(28), tempBox(tempSize(W - 2 * E - d - 14 - 32 - 14, 28), M.weight(1))),
          say(skyWord, 13, Normal, SOFT),
          w && w.tomorrow && H >= 340 && W >= 330 ? say("Imorgon " + w.tomorrow, 13, Normal, SOFT, M, { maxLines: 2 }) : null),
        again),
      body));
  },
};
