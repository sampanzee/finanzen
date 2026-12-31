/* Finanzen – App */
'use strict';
const C = window.FinCalc;

// ---------------------------------------------------------------- Was ist neu
const CHANGELOG = [
  {
    version: '1.6.0',
    title: 'Offene Posten',
    items: [
      ['📌', 'Fällige Abbuchungen, die im Kontoauszug fehlen, bleiben als „offene Posten“ stehen – oben auf der Prüf-Seite, mit Hinweis auf der Monatsseite.'],
      ['🔍', '„Buchung suchen“: vom offenen Posten aus die passende Abbuchung aus den geladenen Auszügen auswählen.'],
      ['⏰', 'Kommt eine Abbuchung einen Monat später, schlägt die App sie dem offenen Posten des Vormonats vor.'],
      ['✔️', '„Bezahlt, aber anders“ und „Entfällt diesmal“ haken einen Posten von Hand ab.'],
    ],
  },
  {
    version: '1.5.1',
    title: 'Kontoauszug übersichtlicher',
    items: [
      ['🗂️', 'Haushalts- und Sparkonto stehen jetzt in eigenen, aufklappbaren Blöcken.'],
      ['💬', 'Unter jedem Knopf steht, was er macht. „Passt so“ und „abhaken“ ändern nichts an der Abrechnung.'],
      ['↔️', 'Umbuchungen zwischen euren Konten werden nicht mehr geraten, sondern extra angezeigt.'],
    ],
  },
  {
    version: '1.5.0',
    title: 'Kontoauszüge prüfen',
    items: [
      ['📄', 'Monat → „Kontoauszug prüfen“: C24-Auszug (PDF) vom Haushalts- oder Sparkonto auswählen – er wird nur auf dem Handy gelesen.'],
      ['✅', 'Die App vergleicht Abbuchungen mit euren Fixkosten: passt, anderer Betrag (mit „übernehmen“), anderer Monat oder fehlt.'],
      ['🏦', 'Entnahmen und Rückbuchungen ordnet ihr per Tipp einem Topf zu – die Buchung legt die App selbst an und merkt sich die Zuordnung.'],
      ['📅', 'Eigene Überweisungen ab dem 25. zählen zur Abrechnung des Folgemonats. Eingänge und Kontostand werden dazu passend geprüft.'],
    ],
  },
  {
    version: '1.4.1',
    title: 'Klarerer Hinweis',
    items: [['🧾', 'Auslagen: Der Hinweis sagt jetzt deutlicher, dass Ausgaben aus dem Vormonat bei der Abrechnung des gewählten Monats ausgeglichen werden.']],
  },
  {
    version: '1.4.0',
    title: 'Sortieren',
    items: [
      ['↕️', 'Töpfe: Mit „Sortieren“ bringt ihr die Spartöpfe in eure eigene Reihenfolge – jeder für sich.'],
      ['🗂️', 'Fixkosten und Rücklagen lassen sich sortieren: nach Kategorie, Intervall, Jahres- oder Monatsbetrag, nächster Abbuchung, Name oder Stand.'],
      ['🤝', 'Neutralere Bezeichnungen in den Einstellungen: zahlende und ausgleichende Person.'],
    ],
  },
  {
    version: '1.3.1',
    title: 'Fixkosten ruhiger',
    items: [
      ['🏠', 'Auf der Fixkosten-Seite steht nur noch ein Link zu den Krediten – ohne Restschuld.'],
    ],
  },
  {
    version: '1.3.0',
    title: 'Kredite',
    items: [
      ['🏠', 'Neuer Bereich „Kredite“ (über die Fixkosten erreichbar): Restschuld, Zins- und Tilgungsanteil, Zinsbindung und Laufzeitende aller Kredite auf einen Blick.'],
      ['📉', 'Zeitleiste und Restschuld-Verlauf über die Jahre, pro Kredit ein Tilgungsplan nach Jahren.'],
      ['🧮', 'Was-wäre-wenn: Zins nach der Zinsbindung einstellen und Sondertilgungen ausprobieren – die App zeigt, wie viel früher ihr fertig seid und wie viel Zinsen ihr spart.'],
    ],
  },
  {
    version: '1.2.0',
    title: 'Auswertung & Kategorien',
    items: [
      ['📊', 'Neuer Reiter „Auswertung“: Ø Netto der letzten 12 Monate, Jahresnetto, wohin das Geld geht, Sparquote, Fixkosten nach Kategorien, Entnahmen aus den Töpfen und Taschengeld-Verlauf.'],
      ['🗂️', 'Fixkosten haben jetzt Kategorien. Die Liste ist danach gruppiert, Kategorien verwaltet ihr unter Einstellungen.'],
      ['📅', 'In den Einstellungen könnt ihr das Ø Netto vom Vorjahr eintragen – damit stimmt der 12-Monats-Schnitt sofort.'],
    ],
  },
  {
    version: '1.1.0',
    title: 'Tagesgeld einfacher',
    items: [
      ['🏦', 'Töpfe: oben steht jetzt, wie viel insgesamt angespart ist, wie viel davon auf dem Tagesgeld liegt und wie viel auf dem Sparkonto.'],
      ['↔️', 'Mit „Tagesgeld verschieben“ bucht ihr Geld aufs Tagesgeld oder zurück aufs Sparkonto – nicht mehr Topf für Topf.'],
      ['⚠️', 'Reicht beim Entnehmen das Geld auf dem Sparkonto nicht, sagt die App, wie viel ihr vom Tagesgeld zurückholen müsst, und trägt es auf Wunsch gleich mit ein.'],
    ],
  },
  {
    version: '1.0.0',
    title: 'Willkommen bei Finanzen',
    items: [
      ['📅', 'Monat: Gehälter eintragen und sofort sehen, wie viel Taschengeld jeder bekommt und wer wem was überweist.'],
      ['🏦', 'Töpfe: Antippen zeigt den Stand. Entnehmen oder Einzahlen geht direkt dort.'],
      ['🧾', 'Auslagen: Was ihr für den Haushalt vorgestreckt habt, wird zum Monatswechsel automatisch ausgeglichen.'],
      ['📶', 'Funktioniert auch ohne Netz und gleicht sich danach von selbst ab.'],
    ],
  },
];

// ---------------------------------------------------------------- Hilfen
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EUR = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const NUM = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const NUM1 = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });
const eur = (v) => EUR.format(Math.round((Number(v) || 0) * 100) / 100 + 0);
const plain = (v) => (v === null || v === undefined || v === '' ? '' : NUM.format(Number(v)));
function parseMoney(s) {
  let t = String(s ?? '').replace(/[€\s]/g, '');
  if (!t) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); // 4.470 = viertausendvierhundertsiebzig
  const n = Number(t);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MSHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const monthName = (ym) => (C.isYm(ym) ? `${MONTHS[C.calMonth(ym) - 1]} ${ym.slice(0, 4)}` : '—');
const monthShort = (ym) => (C.isYm(ym) ? `${MSHORT[C.calMonth(ym) - 1]} ${ym.slice(2, 4)}` : '—');
const todayYm = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const IV_LABEL = { 1: 'monatlich', 3: 'vierteljährlich', 6: 'halbjährlich', 12: 'jährlich', 0: 'individuell' };
function loadJSON(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } }
function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* voll */ } }
function cmpVersion(a, b) {
  const pa = String(a || '0').split('.').map(Number);
  const pb = String(b || '0').split('.').map(Number);
  for (let i = 0; i < 3; i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d; }
  return 0;
}
const ICON = {
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  pig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7c-1-1.5-3.3-3-7-3-5 0-8 3-8 7 0 2 1 3.5 2 4.5V20h3v-2h4v2h3v-3c1.2-.6 2.2-1.5 2.7-2.5H21v-4h-1.5c-.2-.6-.5-1.2-.5-1.5z"/><path d="M16 10h.01"/></svg>',
  receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v18l2.5-1.5L10 21l2-1.5 2 1.5 2.5-1.5L19 21V3l-2.5 1.5L14 3l-2 1.5L10 3 7.5 4.5z"/><path d="M9 9h6M9 13h6"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
};

// ---------------------------------------------------------------- Zustand
let me = null;
let users = [];
let recs = {};
let rev = 0;
let outbox = [];
let prefs = loadJSON('fin.prefs', {});
let model = null;
let online = true;
let authed = false;

function loadUserData() {
  const d = loadJSON('fin.data', null);
  if (d && me && d.user === me.id) { recs = d.recs || {}; rev = d.rev || 0; users = d.users || []; }
  else { recs = {}; rev = 0; users = []; }
  outbox = loadJSON('fin.outbox', []);
}
function persist() {
  saveJSON('fin.data', { user: me && me.id, recs, rev, users });
  saveJSON('fin.outbox', outbox);
}
function savePrefs() { saveJSON('fin.prefs', prefs); }
function rebuild() { model = C.createModel(Object.values(recs)); }
const S = () => model.settings;
const P = (k) => esc(model.persons[k]);
function curMonth() {
  if (C.isYm(prefs.month)) return prefs.month;
  return todayYm();
}
function setMonth(m) { prefs.month = m; savePrefs(); render(); }

// ---------------------------------------------------------------- Server
async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let data = {};
  try { data = await res.json(); } catch { /* leer */ }
  if (!res.ok) { const e = new Error(data.error || `Fehler ${res.status}`); e.status = res.status; throw e; }
  return data;
}
function setOnline(v) {
  online = v;
  document.body.classList.toggle('offline', !v);
}

function change(kind, id, data, deleted = false) {
  if (deleted) delete recs[id];
  else recs[id] = { id, kind, data };
  outbox = outbox.filter((o) => o.id !== id);
  outbox.push({ id, kind, data: deleted ? {} : data, deleted });
  persist();
  rebuild();
  render();
  sync();
}

let syncing = false;
let again = false;
async function flush() {
  while (outbox.length) {
    const batch = outbox.slice(0, 200);
    await api('POST', '/api/ops', { ops: batch });
    const sent = new Set(batch);
    outbox = outbox.filter((o) => !sent.has(o));
    persist();
  }
}
async function sync() {
  if (!authed) return;
  if (syncing) { again = true; return; }
  syncing = true;
  try {
    await flush();
    const d = await api('GET', `/api/sync?since=${rev}`);
    const pending = new Set(outbox.map((o) => o.id));
    if (d.full) for (const id of Object.keys(recs)) if (!pending.has(id)) delete recs[id];
    for (const r of d.records) {
      if (pending.has(r.id)) continue;
      if (r.deleted) delete recs[r.id];
      else recs[r.id] = { id: r.id, kind: r.kind, data: r.data };
    }
    rev = d.rev;
    users = d.users || users;
    persist();
    rebuild();
    setOnline(true);
    migrate();
    renderSoft();
  } catch (e) {
    if (e.status === 401) { authed = false; showAuth('login'); return; }
    setOnline(false);
  } finally {
    syncing = false;
    if (again) { again = false; setTimeout(sync, 50); }
  }
}
const DEFAULT_CATS = [
  ['c-auto', 'Auto', /kfz|opel|toyota/i],
  ['c-haus', 'Haus & Wohnen', /hauskredit|grundsteuer|gebäudevers|wasser|abfall|strom|\bgas\b|telefon|internet/i],
  ['c-kinder', 'Kinder', /hort|schulgeld|gitarre|musikschule|mensa|kleidung kinder|taschengeld kinder|klassenkasse|elternarbeit|lebara|kieferorth/i],
  ['c-vers', 'Versicherungen & Vorsorge', /^bu\b|bu-|conti|rlv|wwk|hausrat|haftpflicht|unfall|adac/i],
  ['c-abo', 'Beiträge & Abos', /ärztekammer|\bdba\b|tsv|rundfunk|prime/i],
  ['c-ges', 'Gesundheit', /gesundheit|kontaktlinsen/i],
  ['c-sonst', 'Sonstiges', /reserve/i],
];
const CAT_ORDER = ['c-haus', 'c-kinder', 'c-vers', 'c-auto', 'c-abo', 'c-ges', 'c-sonst'];
function changeMany(list) {
  for (const { kind, id, data } of list) {
    recs[id] = { id, kind, data };
    outbox = outbox.filter((o) => o.id !== id);
    outbox.push({ id, kind, data, deleted: false });
  }
  persist();
  rebuild();
  render();
  sync();
}
function migrate() {
  // 1.2: Kategorien für Fixkosten vorbelegen
  if (recs.settings && !Array.isArray(recs.settings.data.categories)) {
    const cats = CAT_ORDER.map((id) => { const c = DEFAULT_CATS.find((x) => x[0] === id); return { id, name: c[1] }; });
    const list = [{ kind: 'settings', id: 'settings', data: { ...recs.settings.data, categories: cats } }];
    for (const f of model.fix) {
      if (f.cat) continue;
      const hit = DEFAULT_CATS.find((c) => c[2].test(f.name || ''));
      if (!hit) continue;
      const data = { ...recs[f.id].data, cat: hit[0] };
      list.push({ kind: 'fix', id: f.id, data });
    }
    changeMany(list);
    return;
  }
  // 1.1: Tagesgeld nicht mehr pro Topf, sondern als ein Betrag
  if (recs.settings && !model.tgMigrated && model.pot.some((p) => Number(p.tr))) {
    saveSettings({ tgStart: Math.round(model.tgStart * 100) / 100 });
  }
}
let es = null;
function connectEvents() {
  if (es) es.close();
  es = new EventSource('/api/events');
  es.addEventListener('rev', (e) => { setOnline(true); if (Number(e.data) !== rev || outbox.length) sync(); });
  es.onerror = () => setOnline(false);
}
window.addEventListener('online', () => sync());
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });

// ---------------------------------------------------------------- Oberfläche: Grundgerüst
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [page, arg] = h.split('/');
  return { page: page || 'monat', arg: arg ? decodeURIComponent(arg) : '' };
}
const TABS = [
  ['monat', 'Monat', ICON.cal],
  ['toepfe', 'Töpfe', ICON.pig],
  ['auslagen', 'Auslagen', ICON.receipt],
  ['fixkosten', 'Fixkosten', ICON.list],
  ['auswertung', 'Auswertung', ICON.chart],
];
function monthBar() {
  const m = curMonth();
  return `<div class="monthbar">
    <button class="iconbtn" data-action="month-prev" aria-label="Vormonat">${ICON.left}</button>
    <label class="monthpick"><span>${monthName(m)}</span><input type="month" value="${m}" data-action="month-pick"></label>
    <button class="iconbtn" data-action="month-next" aria-label="Nächster Monat">${ICON.right}</button>
  </div>`;
}
function header(title, opts = {}) {
  return `<header class="top">
    ${opts.back ? `<button class="iconbtn" data-action="back" aria-label="Zurück">${ICON.back}</button>` : '<span class="brand">€</span>'}
    <h1>${esc(title)}</h1>
    <span class="dot" title="offline"></span>
    <a class="iconbtn" href="#/einstellungen" aria-label="Einstellungen">${ICON.gear}</a>
  </header>${opts.month ? monthBar() : ''}`;
}
function nav(active) {
  return `<nav class="tabs">${TABS.map(([k, label, icon]) => `<a href="#/${k}" class="${k === active ? 'on' : ''}">${icon}<span>${label}</span></a>`).join('')}</nav>`;
}

function render() {
  if (!authed || !model) return;
  const r = route();
  const main = $('#main');
  const scroll = main.scrollTop;
  const samePage = main.dataset.page === `${r.page}/${r.arg}`;
  let html;
  if (!model.start && r.page !== 'einstellungen') html = viewWelcome();
  else {
    switch (r.page) {
      case 'toepfe': html = viewPots(); break;
      case 'topf': html = viewPot(r.arg); break;
      case 'auslagen': html = viewExpenses(); break;
      case 'fixkosten': html = viewFix(); break;
      case 'auswertung': html = viewStats(); break;
      case 'kredite': html = viewLoans(); break;
      case 'auszug': html = viewBank(); break;
      case 'kredit': html = viewLoan(r.arg); break;
      case 'einstellungen': html = viewSettings(); break;
      default: html = viewMonth();
    }
  }
  const tab = { topf: 'toepfe', einstellungen: '', kredite: 'fixkosten', kredit: 'fixkosten', auszug: 'monat' }[r.page] ?? r.page;
  main.innerHTML = html + nav(tab);
  main.dataset.page = `${r.page}/${r.arg}`;
  if (samePage) main.scrollTop = scroll;
  checkChangelog();
}
// Neu zeichnen, aber nicht während jemand tippt
let softTimer = null;
function renderSoft() {
  const a = document.activeElement;
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#main').contains(a)) {
    clearTimeout(softTimer);
    softTimer = setTimeout(renderSoft, 800);
    return;
  }
  if (!$('#sheet').hidden) { refreshSheetPreview(); }
  render();
}

// ---------------------------------------------------------------- Ansicht: Willkommen
function viewWelcome() {
  return `${header('Finanzen')}
  <div class="content">
    <section class="card">
      <h2>Los geht's</h2>
      <p>Es sind noch keine Daten da. Am einfachsten: die Vorlage-Datei importieren, dann sind alle Fixkosten und Töpfe schon drin.</p>
      <a class="btn primary wide" href="#/einstellungen">Zu den Einstellungen</a>
    </section>
  </div>`;
}

// ---------------------------------------------------------------- Ansicht: Monat
function moneyInput(attrs, own, carriedValue) {
  return `<input class="money" inputmode="decimal" autocomplete="off" ${attrs}
    value="${own === null ? '' : esc(plain(own))}" placeholder="${carriedValue === null ? '0,00' : esc(plain(carriedValue))}">`;
}
function viewMonth() {
  const m = curMonth();
  const r = model.month(m);
  const rec = model.months[m] || {};
  const own = (id) => (rec.inc && rec.inc[id] !== undefined && rec.inc[id] !== null && rec.inc[id] !== '' ? Number(rec.inc[id]) : null);
  const incRows = (pk) => r.inc.filter((x) => x.line.person === pk).map((x) => `
      <label class="row">
        <span>${esc(x.line.label)}${x.carried && x.line.carry ? '<small>wie Vormonat</small>' : ''}</span>
        ${moneyInput(`data-inc="${esc(x.line.id)}"`, own(x.line.id), x.line.carry ? x.value : null)}
      </label>`).join('');
  const hhOwn = rec.hh !== undefined && rec.hh !== null && rec.hh !== '' ? Number(rec.hh) : null;
  const before = m < model.start;
  const a = P('a');
  const b = P('b');
  const ausg = r.ausgleich;
  const ausgRow = ausg >= 0
    ? `<div class="xfer big"><div><b>${b} → ${a}</b><small>Ausgleich</small></div><b>${eur(ausg)}</b></div>`
    : `<div class="xfer big"><div><b>${a} → ${b}</b><small>Ausgleich</small></div><b>${eur(-ausg)}</b></div>`;
  return `${header('Monat', { month: true })}
  <div class="content">
    ${before ? `<p class="note">Dieser Monat liegt vor dem Startmonat (${monthName(model.start)}).</p>` : ''}
    <section class="card">
      <h2>Einnahmen</h2>
      <div class="grp">${a}</div>${incRows('a')}
      <div class="grp">${b}</div>${incRows('b')}
      <div class="grp">Haushalt</div>
      <label class="row"><span>Haushaltsgeld${r.hhCarried ? '<small>wie Vormonat</small>' : ''}</span>${moneyInput('data-hh', hhOwn, r.hh)}</label>
    </section>

    <section class="card hero">
      ${r.salaryIn
        ? `<div class="hero-label">Taschengeld je Person</div><div class="hero-value ${r.tg < 0 ? 'neg' : ''}">${eur(r.tg)}</div>`
        : '<div class="hero-label">Taschengeld je Person</div><div class="hero-hint">Erst die Gehälter eintragen</div>'}
    </section>

    <section class="card">
      <h2>Überweisungen</h2>
      <div class="xfer"><div>${a} → Haushaltskonto<small>Fixkosten${r.extraFix ? ` + extra ${eur(r.extraFix)}` : ''}</small></div><b>${eur(r.toHaushalt)}</b></div>
      <div class="xfer"><div>${a} → Sparkonto<small>Sparraten${r.extraSpar ? ` + extra ${eur(r.extraSpar)}` : ''}</small></div><b>${eur(r.toSpar)}</b></div>
      <div class="xfer"><div>${a} → Haushaltsgeld</div><b>${eur(r.hh)}</b></div>
      ${r.salaryIn ? ausgRow : `<div class="xfer muted"><div>${b} → ${a}<small>Ausgleich – nach Eintragen der Gehälter</small></div><b>–</b></div>`}
      <details class="calc" ${prefs.openCalc ? 'open' : ''} data-action="toggle-calc">
        <summary>So wird gerechnet</summary>
        <div class="calc-rows">
          <div><span>Einnahmen ${a}</span><span>${eur(r.incA)}</span></div>
          <div><span>Einnahmen ${b}</span><span>${eur(r.incB)}</span></div>
          <div class="sum"><span>Einnahmen gesamt</span><span>${eur(r.total)}</span></div>
          <div><span>− Fixkosten</span><span>${eur(r.fix)}</span></div>
          ${r.extraFix ? `<div><span>− Extra aufs Haushaltskonto</span><span>${eur(r.extraFix)}</span></div>` : ''}
          <div><span>− Sparraten</span><span>${eur(r.spar)}</span></div>
          ${r.extraSpar ? `<div><span>− Extra aufs Sparkonto</span><span>${eur(r.extraSpar)}</span></div>` : ''}
          <div><span>− Haushaltsgeld</span><span>${eur(r.hh)}</span></div>
          <div><span>− Auslagen ${a}</span><span>${eur(r.auslA)}</span></div>
          <div><span>− Auslagen ${b}</span><span>${eur(r.auslB)}</span></div>
          <div class="sum"><span>Rest</span><span>${eur(r.rest)}</span></div>
          <div class="sum"><span>÷ 2 = Taschengeld je Person</span><span>${eur(r.tg)}</span></div>
          <div class="gap"></div>
          <div><span>Einnahmen ${b}</span><span>${eur(r.incB)}</span></div>
          <div><span>− Auslagen ${b} (wird erstattet)</span><span>${eur(r.auslB)}</span></div>
          <div><span>− Taschengeld ${b}</span><span>${eur(r.tg)}</span></div>
          <div class="sum"><span>= Ausgleich an ${a}</span><span>${eur(ausg)}</span></div>
          <div class="gap"></div>
          <div class="muted"><span>${a} behält: Taschengeld + eigene Auslagen</span><span>${eur(r.aKeeps)}</span></div>
        </div>
      </details>
    </section>

    <section class="card">
      <div class="h2row"><h2>Auslagen</h2><button class="btn small" data-action="exp-new">${ICON.plus}Auslage</button></div>
      ${r.exps.length ? r.exps.map(expRow).join('') : '<p class="muted small">Keine Auslagen in diesem Monat.</p>'}
      ${r.exps.length ? `<div class="totals"><span>${a}: ${eur(r.auslA)}</span><span>${b}: ${eur(r.auslB)}</span></div>` : ''}
    </section>

    ${r.dues.length ? `<section class="card">
      <h2>Diesen Monat fällig</h2>
      ${r.dues.map((d) => `<a class="line" href="#/topf/${esc(d.item.id)}"><span>${esc(d.item.name)}</span><b>${eur(d.amount)}</b></a>`).join('')}
      <p class="muted small">Wird vom Haushaltskonto abgebucht, das Geld ist dafür zurückgelegt.</p>
    </section>` : ''}

    <section class="card">
      <h2>Kontostände Ende ${MONTHS[C.calMonth(m) - 1]}</h2>
      ${kontoBlock('Haushaltskonto', r.sollH, r.istH, 'istH')}
      ${kontoBlock('Sparkonto', r.sollS, r.istS, 'istS')}
      <div class="line"><span class="muted">Dazu auf Tagesgeld</span><span>${eur(r.tagesgeld)}</span></div>
      ${openItems().length ? `<a class="line warn tap" href="#/auszug"><span>⚠ ${openItems().length} ${openItems().length === 1 ? 'Abbuchung' : 'Abbuchungen'} noch nicht abgehakt</span><b>ansehen ›</b></a>` : ''}
      <a class="btn wide" href="#/auszug">📄 Kontoauszug prüfen</a>
    </section>
  </div>`;
}
function kontoBlock(label, soll, ist, field) {
  const diff = ist === null ? null : ist - soll;
  return `<div class="konto">
    <div class="line"><b>${label}</b><span>Soll ${eur(soll)}</span></div>
    <label class="row"><span class="muted">Ist laut Bank</span>${moneyInput(`data-ist="${field}"`, ist, null)}</label>
    ${diff === null ? '' : `<div class="line ${Math.abs(diff) < 0.005 ? 'ok' : 'warn'}"><span>Differenz</span><b>${Math.abs(diff) < 0.005 ? 'passt ✓' : eur(diff)}</b></div>`}
  </div>`;
}
function expRow(e) {
  return `<button class="line tap" data-action="exp-edit" data-id="${esc(e.id)}">
    <span><span class="who who-${e.person === 'b' ? 'b' : 'a'}">${P(e.person === 'b' ? 'b' : 'a')}</span> ${esc(e.text || 'Auslage')}</span><b>${eur(e.amount)}</b></button>`;
}

// ---------------------------------------------------------------- Ansicht: Töpfe
function viewPots() {
  const m = curMonth();
  const pots = orderedPots();
  const sum = pots.reduce((t, p) => t + model.balance(p, 'pot', m), 0);
  const rl = model.fix.filter((f) => Number(f.interval) !== 1);
  const rlMode = FIX_SORTS.some(([k]) => k === upref().rlSort) ? upref().rlSort : 'cat';
  const tg = model.tgBalance(m);
  const moves = model.bookingsFor(model.TG).filter((b) => b.month === m);
  return `${header('Töpfe', { month: true })}
  <div class="content">
    <section class="card">
      <div class="line"><span>Summe aller Töpfe</span><b>${eur(sum)}</b></div>
      <div class="line"><span>davon auf Tagesgeld</span><span>${eur(tg)}</span></div>
      <div class="line sum"><span>auf dem Sparkonto</span><b class="${sum - tg < -0.005 ? 'neg' : ''}">${eur(sum - tg)}</b></div>
      ${moves.map((b) => `<button class="line tap small" data-action="tg-edit" data-id="${esc(b.id)}">
        <span class="muted">${b.type === 'in' ? 'Aufs Tagesgeld' : 'Zurück aufs Sparkonto'}${b.text ? ` · ${esc(b.text)}` : ''}</span><span>${eur(b.amount)}</span></button>`).join('')}
      <button class="btn wide" data-action="tg-new">↔ Tagesgeld verschieben</button>
    </section>
    <section class="card">
      <div class="h2row"><h2>Spartöpfe</h2>${sortingPots
        ? '<button class="btn small primary" data-action="pot-sort-done">Fertig</button>'
        : `<span class="btns"><button class="btn small" data-action="pot-sort">↕ Sortieren</button><button class="btn small" data-action="pot-new">${ICON.plus}Topf</button></span>`}</div>
      ${sortingPots ? `<p class="muted small">Am Griff ≡ ziehen oder mit den Pfeilen verschieben.</p><div class="sortlist">${pots.map((p, i) => `<div class="pot sortrow" data-id="${esc(p.id)}">
          <span class="handle" aria-label="Ziehen">≡</span><div class="grow"><b>${esc(p.name)}</b></div>
          <button class="iconbtn" data-action="pot-move" data-id="${esc(p.id)}" data-d="-1" aria-label="Nach oben" ${i ? '' : 'disabled'}>${ICON.up}</button>
          <button class="iconbtn down" data-action="pot-move" data-id="${esc(p.id)}" data-d="1" aria-label="Nach unten" ${i < pots.length - 1 ? '' : 'disabled'}>${ICON.up}</button>
        </div>`).join('')}</div>` : pots.map((p) => {
        const bal = model.balance(p, 'pot', m);
        const rate = model.potRate(p, m);
        return `<a class="pot" href="#/topf/${esc(p.id)}">
          <div><b>${esc(p.name)}</b><small>${rate ? `${eur(rate)} / Monat` : 'keine Rate'}</small></div>
          <b class="${bal < 0 ? 'neg' : ''}">${eur(bal)}</b></a>`;
      }).join('') || '<p class="muted small">Noch keine Töpfe.</p>'}
      <div class="line sum"><span>Summe</span><b>${eur(sum)}</b></div>
    </section>
    <section class="card">
      <h2>Rücklagen Fixkosten</h2>
      ${rl.length ? sortSelect('rlSort', rlMode, true) : ''}
      ${sortFix(rl, rlMode, m).map((g) => (g.name ? `<div class="grp catgrp"><span>${esc(g.name)}</span><span></span></div>` : '') + g.items.map((f) => `<a class="pot" href="#/topf/${esc(f.id)}">
          <div><b>${esc(f.name)}</b><small>${esc(fixSubFor(f, m, rlMode))}</small></div>
          ${fixRight(f, m, rlMode, true)}</a>`).join('')).join('') || '<p class="muted small">Keine.</p>'}
    </section>
  </div>`;
}
function dueMonths(f) {
  const iv = Number(f.interval);
  if (!(iv > 1)) return '';
  const d = Number(f.due) || 12;
  const out = [];
  for (let k = 0; k < 12 / iv; k++) out.push(MSHORT[((d - 1 + k * iv) % 12 + 12) % 12]);
  return `fällig ${out.join(', ')}`;
}
function fixSub(f, m) {
  const amt = C.valueAt(f.amounts, m);
  const iv = Number(f.interval) || 0;
  if (amt === null) return 'noch nicht aktiv';
  if (iv === 0) return `${eur(amt)} / Monat zurücklegen`;
  if (iv === 1) return `${eur(amt)} monatlich`;
  return `${eur(amt)} ${IV_LABEL[iv]} · ${dueMonths(f)}`;
}
function findItem(id) {
  const pot = model.pot.find((p) => p.id === id);
  if (pot) return { item: pot, kind: 'pot' };
  const fix = model.fix.find((p) => p.id === id);
  if (fix) return { item: fix, kind: 'fix' };
  return null;
}
function viewPot(id) {
  const f = findItem(id);
  if (!f) return `${header('Topf', { back: true })}<div class="content"><p class="muted">Nicht gefunden.</p></div>`;
  const { item, kind } = f;
  const m = curMonth();
  const bal = model.balance(item, kind, m);
  const books = model.bookingsFor(id).slice().sort((x, y) => (y.month || '').localeCompare(x.month || '') || (Number(y.t) || 0) - (Number(x.t) || 0));
  const hist = [];
  const start = model.start;
  for (let i = 0; i < 12; i++) {
    const mm = C.addMonths(m, -i);
    if (mm < start) break;
    hist.push([mm, model.balance(item, kind, mm)]);
  }
  const sub = kind === 'pot'
    ? `${model.potRate(item, m) ? `${eur(model.potRate(item, m))} / Monat` : 'keine Rate'}`
    : fixSub(item, m);
  return `${header(item.name, { back: true, month: true })}
  <div class="content">
    <section class="card hero">
      <div class="hero-label">Stand Ende ${MONTHS[C.calMonth(m) - 1]}</div>
      <div class="hero-value ${bal < -0.005 ? 'neg' : ''}">${eur(bal)}</div>
      <div class="hero-sub">${esc(sub)}</div>
      ${item.note ? `<p class="hero-note">${esc(item.note)}</p>` : ''}
    </section>
    <div class="actions3">
      <button class="btn" data-action="book-new" data-id="${esc(id)}" data-type="out">Entnehmen</button>
      <button class="btn" data-action="book-new" data-id="${esc(id)}" data-type="in">Einzahlen</button>
      <button class="btn" data-action="book-new" data-id="${esc(id)}" data-type="adj">Korrigieren</button>
    </div>
    <section class="card">
      <h2>Buchungen</h2>
      ${books.length ? books.map((bk) => `<button class="line tap" data-action="book-edit" data-id="${esc(bk.id)}">
        <span><small class="muted">${monthShort(bk.month)}</small> ${esc(bk.text || { out: 'Entnahme', in: 'Einzahlung', adj: 'Korrektur' }[bk.type] || '')}</span>
        <b class="${C.bookDelta(bk) < 0 ? 'neg' : 'pos'}">${C.bookDelta(bk) > 0 ? '+' : ''}${eur(C.bookDelta(bk))}</b></button>`).join('')
        : '<p class="muted small">Noch keine Entnahmen oder Einzahlungen.</p>'}
    </section>
    <section class="card">
      <h2>Verlauf</h2>
      ${hist.map(([mm, v]) => `<div class="line"><span>${monthName(mm)}</span><span class="${v < -0.005 ? 'neg' : ''}">${eur(v)}</span></div>`).join('')}
    </section>
    <button class="btn wide" data-action="${kind === 'pot' ? 'pot-edit' : 'fix-edit'}" data-id="${esc(id)}">Bearbeiten</button>
  </div>`;
}

// ---------------------------------------------------------------- Ansicht: Auslagen
function viewExpenses() {
  const m = curMonth();
  const r = model.month(m);
  return `${header('Auslagen', { month: true })}
  <div class="content">
    <p class="note">Was ihr für den Haushalt im ${MONTHS[C.calMonth(C.addMonths(m, -1)) - 1]} aus eigener Tasche bezahlt habt, wird hier eingetragen und bei der Abrechnung von ${monthName(m)} ausgeglichen.</p>
    <section class="card">
      ${r.exps.length ? r.exps.map(expRow).join('') : '<p class="muted small">Noch keine Auslagen in diesem Monat.</p>'}
      <div class="totals"><span>${P('a')}: ${eur(r.auslA)}</span><span>${P('b')}: ${eur(r.auslB)}</span></div>
    </section>
    <button class="fab" data-action="exp-new" aria-label="Auslage eintragen">${ICON.plus}</button>
  </div>`;
}

// ---------------------------------------------------------------- Ansicht: Fixkosten
function viewFix() {
  const m = curMonth();
  const r = model.month(m);
  const fixMode = FIX_SORTS.some(([k]) => k === upref().fixSort && k !== 'bal') ? upref().fixSort : 'cat';
  return `${header('Fixkosten', { month: true })}
  <div class="content">
    <section class="card hero small">
      <div class="hero-label">Monatlich aufs Haushaltskonto</div>
      <div class="hero-value">${eur(r.fix)}</div>
      <div class="hero-sub">Soll-Kontostand Ende ${MONTHS[C.calMonth(m) - 1]}: ${eur(r.sollH)}</div>
    </section>
    ${loanTeaser()}
    <section class="card">
      <div class="h2row"><h2>Posten</h2><button class="btn small" data-action="fix-new">${ICON.plus}Posten</button></div>
      ${sortSelect('fixSort', fixMode)}
      ${sortFix(model.fix, fixMode, m).map((g) => (g.name ? `<div class="grp catgrp"><span>${esc(g.name)}</span><span>${eur(g.sum)}</span></div>` : '') + g.items.map((f) => `<button class="pot tap" data-action="fix-edit" data-id="${esc(f.id)}">
          <div><b>${esc(f.name)}</b><small>${esc(fixSubFor(f, m, fixMode))}</small></div>
          ${fixRight(f, m, fixMode, false)}</button>`).join('')).join('') || '<p class="muted small">Noch keine Fixkosten.</p>'}
    </section>
  </div>`;
}

// ---------------------------------------------------------------- Sortierung (pro Person)
let sortingPots = false;
const uprefId = () => `u-${me ? me.id : 0}`;
function upref() { return (recs[uprefId()] && recs[uprefId()].data) || {}; }
function setUpref(patch) { change('upref', uprefId(), { ...upref(), ...patch }); }
function orderedPots() {
  const ord = upref().potOrder || [];
  const pos = (id) => { const i = ord.indexOf(id); return i < 0 ? 1e6 : i; };
  return model.pot.map((p, i) => ({ p, i })).sort((a, b) => (pos(a.p.id) - pos(b.p.id)) || (a.i - b.i)).map((x) => x.p);
}
const FIX_SORTS = [
  ['cat', 'Kategorie'], ['iv', 'Intervall'], ['year', 'Jahresbetrag'], ['month', 'Monatsbetrag'],
  ['due', 'Nächste Abbuchung'], ['name', 'Name (A–Z)'], ['bal', 'Stand der Rücklage'],
];
function nextDue(f, m) {
  const iv = Number(f.interval) || 0;
  if (iv <= 0) return null;
  for (let k = 0; k < 13; k++) { const mm = C.addMonths(m, k); if (model.fixInfo(f, mm).due) return mm; }
  return null;
}
function sortFix(items, mode, m) {
  const rate = (f) => model.fixInfo(f, m).rate;
  const sub = (list) => list.reduce((t, f) => t + rate(f), 0);
  if (mode === 'iv') {
    const order = [[1, 'Monatlich'], [3, 'Vierteljährlich'], [6, 'Halbjährlich'], [12, 'Jährlich'], [0, 'Individuell']];
    return order.map(([k, n]) => ({ name: n, items: items.filter((f) => (Number(f.interval) || 0) === k) }))
      .filter((g) => g.items.length).map((g) => ({ ...g, sum: sub(g.items) }));
  }
  if (mode === 'cat') {
    const groups = model.categories.map((c) => ({ id: c.id, name: c.name, items: [] }));
    const none = { id: '', name: 'Ohne Kategorie', items: [] };
    for (const f of items) (groups.find((x) => x.id === f.cat) || none).items.push(f);
    return [...groups, none].filter((g) => g.items.length).map((g) => ({ ...g, sum: sub(g.items) }));
  }
  const list = items.slice();
  const byName = (a, b) => String(a.name).localeCompare(String(b.name), 'de');
  if (mode === 'year' || mode === 'month') list.sort((a, b) => (rate(b) - rate(a)) || byName(a, b));
  else if (mode === 'due') list.sort((a, b) => ((nextDue(a, m) || '9999') .localeCompare(nextDue(b, m) || '9999')) || byName(a, b));
  else if (mode === 'bal') list.sort((a, b) => (model.balance(b, 'fix', m) - model.balance(a, 'fix', m)) || byName(a, b));
  else list.sort(byName);
  return [{ name: '', items: list }];
}
function sortSelect(key, value, withBal) {
  return `<label class="sortsel"><span>Sortieren:</span><select data-sort="${key}">${FIX_SORTS.filter(([k]) => withBal || k !== 'bal')
    .map(([k, l]) => `<option value="${k}" ${value === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
}
function fixRight(f, m, mode, isRl) {
  if (isRl) {
    const bal = model.balance(f, 'fix', m);
    return `<b class="${bal < -0.005 ? 'neg' : ''}">${eur(bal)}</b>`;
  }
  const r = model.fixInfo(f, m).rate;
  if (mode === 'year') return `<span class="right"><b>${eur(r * 12)}</b><small>pro Jahr</small></span>`;
  return `<span class="right"><b>${eur(r)}</b><small>pro Monat</small></span>`;
}
function fixSubFor(f, m, mode) {
  if (mode === 'due') { const d = nextDue(f, m); return `${fixSub(f, m)}${d && Number(f.interval) > 1 ? ` · nächste: ${monthShort(d)}` : ''}`; }
  return fixSub(f, m);
}

function fixGroups() {
  const groups = model.categories.map((c) => ({ id: c.id, name: c.name, items: [] }));
  const none = { id: '', name: 'Ohne Kategorie', items: [] };
  for (const f of model.fix) {
    const g = groups.find((x) => x.id === f.cat) || none;
    g.items.push(f);
  }
  return [...groups, none].filter((g) => g.items.length);
}

// ---------------------------------------------------------------- Ansicht: Kredite
const LOAN_CLS = ['k1', 'k3', 'k5', 'k2', 'k4'];
function restzeit(fromYm, toYm) {
  const d = C.idx(toYm) - C.idx(fromYm);
  if (d <= 0) return 'abgelaufen';
  const y = Math.floor(d / 12);
  const mo = d % 12;
  return `noch ${y ? `${y} ${y === 1 ? 'Jahr' : 'Jahre'}` : ''}${y && mo ? ' ' : ''}${mo ? `${mo} ${mo === 1 ? 'Monat' : 'Monate'}` : ''}`;
}
function loanCalc(l) {
  const base = C.loanSchedule(l, false);
  const hasPlan = !!(l.plan && (Number(l.plan.yearly) > 0 || Number(l.plan.once) > 0));
  const plan = hasPlan ? C.loanSchedule(l, true) : base;
  const now = todayYm();
  const restNow = C.loanBalanceAt(l, plan, now);
  // aktuelle Rate aufteilen (nächster Monat im Plan ab heute)
  const next = plan.rows.find((r) => r.m >= now) || plan.rows[0];
  return { base, plan, hasPlan, restNow, next };
}
function loanTeaserInner() {
  const now = todayYm();
  const ls = model.loans.map((l) => ({ l, c: loanCalc(l) }));
  const total = ls.reduce((t, x) => t + x.c.restNow, 0);
  const ends = ls.map((x) => x.c.plan.endMonth);
  const last = ends.includes(null) ? null : ends.sort().slice(-1)[0];
  const nextZb = ls.map((x) => x.l.zbEnd).filter((z) => C.isYm(z) && z >= now).sort()[0];
  return `<a class="line tap" href="#/kredite"><span>Restschuld gesamt</span><b>${eur(total)}</b></a>
    ${nextZb ? `<div class="line small"><span>Nächstes Zinsbindungsende</span><span>${monthName(nextZb)}</span></div>` : ''}
    <div class="line small"><span>Alles abbezahlt</span><span>${last ? monthName(last) : '–'}</span></div>
    <a class="btn wide" href="#/kredite">Zu den Krediten</a>`;
}
function loanTeaser() {
  // bewusst ohne Beträge – die Restschuld steht erst im Kreditbereich
  return `<a class="card linkcard" href="#/kredite"><span>🏠 Kredite</span><span class="muted">${ICON.right}</span></a>`;
}
function viewLoans() {
  const now = todayYm();
  const ls = model.loans.map((l, i) => ({ l, c: loanCalc(l), cls: LOAN_CLS[i % LOAN_CLS.length] }));
  const total = ls.reduce((t, x) => t + x.c.restNow, 0);
  const rateSum = ls.reduce((t, x) => t + (x.c.next ? x.c.next.pay : 0), 0);
  const intSum = ls.reduce((t, x) => t + (x.c.next ? x.c.next.interest : 0), 0);
  const futureInt = ls.reduce((t, x) => t + x.c.plan.rows.filter((r) => r.m >= now).reduce((a, r) => a + r.interest, 0), 0);
  const anyPlan = ls.some((x) => x.c.hasPlan);
  const ends = ls.map((x) => x.c.plan.endMonth);
  const lastEnd = ends.includes(null) ? null : ends.slice().sort().slice(-1)[0];
  // Zeitleiste
  let body = '';
  if (ls.length) {
    const starts = ls.map((x) => (C.isYm(x.l.start) ? x.l.start : x.l.restDate)).filter(C.isYm);
    const lo = Math.min(C.idx(now), ...starts.map(C.idx));
    const hiEnd = ls.map((x) => x.c.plan.endMonth || C.addMonths(now, 12 * 40));
    const hi = Math.max(C.idx(now) + 12, ...hiEnd.map(C.idx));
    const pos = (ym) => ((C.idx(ym) - lo) / (hi - lo)) * 100;
    const y0 = Math.ceil(lo / 12);
    const y1 = Math.floor(hi / 12);
    const step = (y1 - y0) > 24 ? 10 : 5;
    const ticks = [];
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) ticks.push(y);
    const tl = `<div class="tl">
      ${ls.map((x) => {
        const st = C.isYm(x.l.start) ? x.l.start : x.l.restDate;
        const en = x.c.plan.endMonth || ymOfIdx(hi);
        const zb = C.isYm(x.l.zbEnd) ? x.l.zbEnd : null;
        return `<div class="tl-row"><span class="tl-name">${esc(x.l.name)}</span><div class="tl-track">
          <i class="tl-all ${x.cls}" style="left:${pos(st)}%;width:${Math.max(1, pos(en) - pos(st))}%"></i>
          ${zb ? `<i class="tl-zb ${x.cls}" style="left:${pos(st)}%;width:${Math.max(1, Math.min(pos(zb), pos(en)) - pos(st))}%"></i>` : ''}
        </div></div>`;
      }).join('')}
      <div class="tl-axis">${ticks.map((y) => `<span style="left:${pos(`${y}-01`)}%">${y}</span>`).join('')}<i class="tl-now" style="left:${pos(now)}%"></i></div>
    </div>
    <div class="legend"><span><i class="tlz"></i>Zinsbindung</span><span><i class="tla"></i>Restlaufzeit danach</span><span><i class="tln"></i>heute</span></div>`;
    // Restschuld-Verlauf (Jahresende)
    const years = [];
    for (let y = Number(now.slice(0, 4)); y <= Math.min(y1, Number(now.slice(0, 4)) + 45); y++) years.push(y);
    const colsData = years.map((y) => ({
      label: y % 5 === 0 ? String(y).slice(2) : '', title: String(y),
      parts: ls.map((x) => ({ v: C.loanBalanceAt(x.l, x.c.plan, `${y}-12`), cls: x.cls })),
    })).filter((c, i, arr) => i === 0 || arr[i - 1].parts.some((p) => p.v > 0));
    body = `<section class="card"><h2>Zeitleiste</h2>${tl}</section>
      <section class="card"><h2>Restschuld je Jahresende</h2>
        ${columns(colsData)}
        <div class="legend">${ls.map((x) => `<span><i class="${x.cls}"></i>${esc(x.l.name)}</span>`).join('')}</div>
        ${anyPlan ? '<p class="muted small">Inklusive der geplanten Sondertilgungen.</p>' : ''}
      </section>`;
  }
  return `${header('Kredite', { back: true })}
  <div class="content">
    <section class="card hero">
      <div class="hero-label">Restschuld heute</div>
      <div class="hero-value">${eur(total)}</div>
      ${ls.length ? `<div class="hero-sub">Raten ${eur(rateSum)} / Monat · davon Zinsen ${eur(intSum)}, Tilgung ${eur(rateSum - intSum)}</div>` : ''}
    </section>
    ${ls.length ? `<section class="card">
      <div class="line"><span>Alles abbezahlt</span><b>${lastEnd ? monthName(lastEnd) : 'nie (Rate zu klein)'}</b></div>
      <div class="line"><span>Zinsen noch zu zahlen</span><b>${eur(futureInt)}</b></div>
    </section>` : ''}
    <section class="card">
      <div class="h2row"><h2>Kredite</h2><button class="btn small" data-action="loan-new">${ICON.plus}Kredit</button></div>
      ${ls.map((x) => `<a class="pot" href="#/kredit/${esc(x.l.id)}">
        <div><b><i class="sw ${x.cls}"></i>${esc(x.l.name)}</b><small>${plain(x.l.zins)} % · ${C.isYm(x.l.zbEnd) ? `Zinsbindung bis ${monthShort(x.l.zbEnd)}` : 'Zins fest bis Ende'} · ${x.c.plan.endMonth ? `fertig ${monthShort(x.c.plan.endMonth)}` : 'endet nie'}</small></div>
        <b>${eur(x.c.restNow)}</b></a>`).join('') || '<p class="muted small">Noch keine Kredite. Mit „+ Kredit“ anlegen – die Werte stehen im Jahreskontoauszug.</p>'}
    </section>
    ${body}
  </div>`;
}
const ymOfIdx = (i) => C.ymOf(i);
function diffMonths(a, b) {
  if (!a || !b) return '';
  const d = C.idx(a) - C.idx(b);
  if (!d) return 'gleich';
  const y = Math.floor(Math.abs(d) / 12);
  const mo = Math.abs(d) % 12;
  return `${d < 0 ? '−' : '+'}${y ? `${y} J` : ''}${y && mo ? ' ' : ''}${mo ? `${mo} M` : ''}`;
}
function viewLoan(id) {
  const l = model.loans.find((x) => x.id === id);
  if (!l) return `${header('Kredit', { back: true })}<div class="content"><p class="muted">Nicht gefunden.</p></div>`;
  const now = todayYm();
  const c = loanCalc(l);
  const base = c.base;
  const plan = c.plan;
  const zb = C.isYm(l.zbEnd) ? l.zbEnd : null;
  const futureInt = (s) => s.rows.filter((r) => r.m >= now).reduce((a, r) => a + r.interest, 0);
  const orig = Number(l.original) || 0;
  const paid = orig ? Math.max(0, orig - c.restNow) : 0;
  const p = l.plan || {};
  const over = Number(l.sonderMax) > 0 && (Number(p.yearly) || 0) > Number(l.sonderMax);
  return `${header(l.name, { back: true })}
  <div class="content">
    <section class="card hero">
      <div class="hero-label">Restschuld heute</div>
      <div class="hero-value">${eur(c.restNow)}</div>
      <div class="hero-sub">${plain(l.zins)} % Sollzins · Rate ${eur(l.rate)}</div>
      ${c.next ? `<div class="hero-sub">davon Zinsen ${eur(c.next.interest)}, Tilgung ${eur(c.next.tilg)}</div>` : ''}
    </section>
    ${orig ? `<section class="card"><div class="line"><span>Abbezahlt</span><b>${eur(paid)} von ${eur(orig)}</b></div>
      <div class="hbar-track big"><i class="k2" style="width:${Math.min(100, (paid / orig) * 100)}%"></i></div>
      <p class="muted small">${Math.round((paid / orig) * 100)} % getilgt${C.isYm(l.start) ? ` seit ${monthName(l.start)}` : ''}</p></section>` : ''}
    <section class="card">
      <div class="line"><span>Zinsbindung bis</span><b>${zb ? monthName(zb) : 'bis zum Ende fest'}</b></div>
      ${zb ? `<div class="line small"><span></span><span class="muted">${restzeit(now, zb)}</span></div>
        <div class="line"><span>Restschuld am Ende der Zinsbindung</span><b>${base.restAtZb !== null ? eur(base.restAtZb) : '–'}</b></div>` : ''}
      ${C.isYm(l.tilgFrei) && l.tilgFrei >= now ? `<div class="line"><span>Tilgungsfrei bis</span><b>${monthName(l.tilgFrei)}</b></div>` : ''}
      <div class="line"><span>Abbezahlt (ohne Sondertilgung)</span><b>${base.endMonth ? monthName(base.endMonth) : 'nie – Rate zu klein'}</b></div>
      ${base.endMonth ? `<div class="line small"><span></span><span class="muted">${restzeit(now, base.endMonth)}</span></div>` : ''}
      <div class="line"><span>Zinsen noch zu zahlen</span><b>${eur(futureInt(base))}</b></div>
      ${zb ? `<p class="muted small">Nach der Zinsbindung gerechnet mit ${plain(l.anschlussZins ?? l.zins)} %${Number(l.anschlussRate) > 0 ? ` und ${eur(l.anschlussRate)} Rate` : ' und gleicher Rate'}.</p>` : ''}
      ${l.restDate ? `<p class="muted small">Stand laut Bank: ${eur(l.rest)} Ende ${monthName(l.restDate)}.</p>` : ''}
    </section>

    <section class="card whatif">
      <h2>Was wäre, wenn …</h2>
      ${zb ? `<label class="row"><span>Zins nach Zinsbindung (%)</span><input class="money" inputmode="decimal" data-loan="${esc(l.id)}" data-lf="anschlussZins" value="${esc(plain(l.anschlussZins ?? l.zins))}"></label>
      <label class="row"><span>Rate nach Zinsbindung<small>leer = gleiche Rate</small></span><input class="money" inputmode="decimal" data-loan="${esc(l.id)}" data-lf="anschlussRate" value="${esc(plain(l.anschlussRate))}" placeholder="${esc(plain(l.rate))}"></label>` : ''}
      <label class="row"><span>Sondertilgung jedes Jahresende</span><input class="money" inputmode="decimal" data-loan="${esc(l.id)}" data-lp="yearly" value="${esc(plain(p.yearly))}" placeholder="0,00"></label>
      <label class="row"><span>Einmalige Sondertilgung</span><input class="money" inputmode="decimal" data-loan="${esc(l.id)}" data-lp="once" value="${esc(plain(p.once))}" placeholder="0,00"></label>
      <label class="row"><span>… im Monat</span><input type="month" class="monthin" data-loan="${esc(l.id)}" data-lp="onceMonth" value="${esc(p.onceMonth || '')}"></label>
      ${over ? `<p class="warnbox">Mehr als das vereinbarte Sondertilgungsrecht (${eur(l.sonderMax)} pro Jahr).</p>` : ''}
      ${c.hasPlan ? `<div class="cmp">
        <div class="cmp-h"><span></span><span>ohne</span><span>mit</span></div>
        <div><span>Abbezahlt</span><span>${base.endMonth ? monthShort(base.endMonth) : 'nie'}</span><b>${plan.endMonth ? monthShort(plan.endMonth) : 'nie'}</b></div>
        ${base.endMonth && plan.endMonth ? `<div><span></span><span></span><b class="pos">${diffMonths(plan.endMonth, base.endMonth)}</b></div>` : ''}
        <div><span>Zinsen noch</span><span>${eur(futureInt(base))}</span><b>${eur(futureInt(plan))}</b></div>
        <div><span>Ersparnis</span><span></span><b class="pos">${eur(futureInt(base) - futureInt(plan))}</b></div>
        ${zb ? `<div><span>Rest Ende Zinsbindung</span><span>${base.restAtZb !== null ? eur(base.restAtZb) : '–'}</span><b>${plan.restAtZb !== null ? eur(plan.restAtZb) : '–'}</b></div>` : ''}
        <div><span>Sondertilgungen gesamt</span><span></span><b>${eur(plan.totalSonder)}</b></div>
      </div>` : '<p class="muted small">Trag eine Sondertilgung ein, dann siehst du hier den Vergleich.</p>'}
    </section>

    <section class="card">
      <h2>Restschuld je Jahresende${c.hasPlan ? ' (mit Sondertilgung)' : ''}</h2>
      ${columns(plan.yearly.map((y) => ({ label: Number(y.y) % 5 === 0 ? y.y.slice(2) : '', title: y.y, parts: [{ v: y.rest, cls: 'k1' }] })))}
    </section>

    <section class="card">
      <h2>Tilgungsplan nach Jahren</h2>
      <div class="plan"><div class="plan-h"><span>Jahr</span><span>Zinsen</span><span>Tilgung</span><span>Rest</span></div>
      ${plan.yearly.map((y) => `<div class="${zb && y.y === zb.slice(0, 4) ? 'zbrow' : ''}"><span>${y.y}</span><span>${eur(y.interest)}</span><span>${eur(y.tilg + y.sonder)}</span><span>${eur(y.rest)}</span></div>`).join('')}
      </div>
      ${zb ? `<p class="muted small">Markiert: Jahr, in dem die Zinsbindung endet.</p>` : ''}
    </section>
    <button class="btn wide" data-action="loan-edit" data-id="${esc(l.id)}">Kredit bearbeiten</button>
  </div>`;
}
function loanSheet(id) {
  const l = id ? model.loans.find((x) => x.id === id) : null;
  const mi = (name, v) => `<input type="month" name="${name}" value="${esc(v || '')}">`;
  openSheet(l ? 'Kredit bearbeiten' : 'Neuer Kredit', `
    ${field('Name', `<input name="name" value="${esc(l ? l.name : '')}" ${l ? '' : 'autofocus'} autocomplete="off">`)}
    <div class="grp">Aktueller Stand (aus dem Kontoauszug)</div>
    ${field('Restschuld', moneyField('rest', l ? l.rest : null))}
    ${field('Stand Ende Monat', mi('restDate', l ? l.restDate : C.addMonths(todayYm(), -1)), 'z. B. Dezember 2026 beim Jahreskontoauszug zum 31.12.')}
    ${field('Sollzins (%)', moneyField('zins', l ? l.zins : null))}
    ${field('Monatliche Rate', moneyField('rate', l ? l.rate : null))}
    ${field('Zinsbindung bis', mi('zbEnd', l ? l.zbEnd : ''), 'Leer lassen, wenn der Zins bis zum Ende fest ist (z. B. Bauspardarlehen)')}
    ${field('Zins nach Zinsbindung (%)', moneyField('anschlussZins', l ? (l.anschlussZins ?? 4) : 4), 'Annahme für die Anschlussfinanzierung')}
    <div class="grp">Optional</div>
    ${field('Ursprünglicher Betrag', moneyField('original', l ? l.original : null))}
    ${field('Beginn', mi('start', l ? l.start : ''))}
    ${field('Tilgungsfrei bis', mi('tilgFrei', l ? l.tilgFrei : ''), 'z. B. tilgungsfreie Anlaufjahre bei der KfW')}
    ${field('Sondertilgungsrecht pro Jahr', moneyField('sonderMax', l ? l.sonderMax : null))}
    ${field('Notiz', `<input name="note" value="${esc(l ? l.note : '')}" autocomplete="off">`)}
  `, (f) => {
    const name = need(f.name.value.trim(), 'Bitte einen Namen eingeben');
    const rest = need(parseMoney(f.rest.value), 'Bitte die Restschuld eingeben');
    const restDate = need(C.isYm(f.restDate.value) ? f.restDate.value : '', 'Bitte den Monat des Stands angeben');
    const zins = need(parseMoney(f.zins.value), 'Bitte den Sollzins eingeben');
    const rate = need(parseMoney(f.rate.value), 'Bitte die monatliche Rate eingeben');
    const ym = (v) => (C.isYm(v) ? v : null);
    const nid = l ? l.id : uid('l');
    change('loan', nid, {
      ...(l || {}), id: undefined, name, rest, restDate, zins, rate,
      zbEnd: ym(f.zbEnd.value), anschlussZins: parseMoney(f.anschlussZins.value),
      original: parseMoney(f.original.value), start: ym(f.start.value), tilgFrei: ym(f.tilgFrei.value),
      sonderMax: parseMoney(f.sonderMax.value), note: f.note.value.trim(),
      order: l ? l.order : nextOrder(model.loans),
    });
    if (!l) location.hash = `#/kredit/${nid}`;
  }, l ? { del: () => { change('loan', l.id, null, true); location.hash = '#/kredite'; }, delAsk: `Kredit „${l.name}“ löschen?` } : {});
}

// ---------------------------------------------------------------- Kontoauszug prüfen
const FB = window.FinBank;
const BANK_OWN_DEFAULT = ['C24 Smartkonto', 'Haushaltsausgaben', 'Urlaubsausgaben', 'Sparen für Geldanlage', 'Fixkosten', 'Sparen'];
function bankCfg() {
  const b = (S() && S().bank) || {};
  return {
    cutoff: Number(b.cutoff) || 25,
    fixAcc: b.fixAcc || 'Fixkosten',
    sparAcc: b.sparAcc || 'Sparen',
    own: Array.isArray(b.own) ? b.own : [...BANK_OWN_DEFAULT, model.persons.a, model.persons.b],
    rules: Array.isArray(b.rules) ? b.rules : [],
  };
}
function saveBank(patch) { saveSettings({ bank: { ...((S() && S().bank) || {}), ...bankCfg(), ...patch } }); }
const bankState = { list: [], override: {}, busy: false, error: '' };
let pdfjsLib = null;
async function loadPdfJs() {
  if (!pdfjsLib) {
    pdfjsLib = await import('/vendor/pdfjs/pdf.min.mjs');
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
  }
  return pdfjsLib;
}
async function bankLoadFiles(files) {
  bankState.busy = true; bankState.error = ''; render();
  try {
    const lib = await loadPdfJs();
    for (const f of files) {
      const pages = await FB.pdfLines(lib, new Uint8Array(await f.arrayBuffer()));
      const st = FB.parseStatement(pages);
      if (!st.month || !st.txs.length) throw new Error(`„${f.name}“ sieht nicht wie ein C24-Kontoauszug aus.`);
      bankState.list = bankState.list.filter((x) => !(x.account === st.account && x.month === st.month));
      bankState.list.push(st);
      if (acctKey(st) === 'fix' && model.start && st.month >= model.start) markSeen(st.month);
    }
    bankState.list.sort((a, b) => a.month.localeCompare(b.month) || a.account.localeCompare(b.account));
  } catch (e) {
    bankState.error = e.message || 'Die Datei konnte nicht gelesen werden.';
  }
  bankState.busy = false;
  render();
}
const ownTokens = () => bankCfg().own.map((o) => FB.norm(o).split(' ').filter(Boolean)).filter((t) => t.length);
function isOwn(who) {
  const w = FB.norm(who).split(' ');
  return ownTokens().some((toks) => toks.every((t) => w.includes(t)));
}
function acctKey(st) {
  const c = bankCfg();
  if (st.account === c.fixAcc) return 'fix';
  if (st.account === c.sparAcc) return 'spar';
  return null;
}
const doneId = (key, st) => `bk-${key}-${st.month}`;
const doneMap = (key, st) => ((recs[doneId(key, st)] && recs[doneId(key, st)].data.fps) || {});
function markDone(key, st, entries) {
  const id = doneId(key, st);
  const fps = { ...doneMap(key, st) };
  for (const [f, v] of entries) fps[f] = v;
  change('bank', id, { fps });
}
function txMonth(st, tx) {
  if (bankState.override[tx.fp]) return bankState.override[tx.fp];
  const base = tx.date.slice(0, 7);
  return isOwn(tx.who) && tx.day >= bankCfg().cutoff ? C.addMonths(base, 1) : base;
}
function expectedFix(f, m) { const i = model.fixInfo(f, m); return i.amount || 0; }
function amountFit(amount, exp) {
  if (!exp) return -0.3;
  const a = Math.abs(amount);
  if (Math.abs(a - exp) <= Math.max(1, exp * 0.05)) return 0.5;
  const rel = Math.min(1, Math.abs(a - exp) / exp);
  return a < exp ? -0.6 * rel : -rel;
}
function commonWords() {
  const cnt = new Map();
  for (const x of [...model.fix, ...model.pot]) for (const w of new Set(FB.tokens(x.name))) cnt.set(w, (cnt.get(w) || 0) + 1);
  return new Set([...cnt.entries()].filter(([, n]) => n >= 2).map(([w]) => w));
}
function isTransfer(key, who) {
  const c = bankCfg();
  const other = key === 'fix' ? c.sparAcc : c.fixAcc;
  return FB.norm(who) === FB.norm(other);
}
const personStop = () => new Set([model.persons.a, model.persons.b].flatMap((n) => FB.norm(n).split(' ')).filter(Boolean));
// bester Vorschlag für eine Buchung
function propose(key, st, tx, m) {
  const text = `${tx.who} ${tx.purpose}`;
  const targets = [...model.fix.map((x) => ({ x, kind: 'fix' })), ...model.pot.map((x) => ({ x, kind: 'pot' }))];
  // 1. gelernte Regeln
  let best = null;
  for (const r of bankCfg().rules) {
    if (r.acc && r.acc !== key) continue;
    const sc = FB.ruleScore(r, tx);
    if (sc < 1) continue;
    let pen = 0;
    const t = targets.find((y) => y.x.id === r.target);
    if (r.act !== 'ignore' && !t) continue;
    if (t && t.kind === 'fix' && r.act === 'fix') pen = -amountFit(tx.amount, expectedFix(t.x, m)) * 0.5;
    const score = sc - pen;
    if (!best || score > best.score) best = { act: r.act, target: r.target, score, how: 'rule' };
  }
  if (best) return best;
  // 2. Namen ähnlich
  const pool = key === 'fix' ? targets.filter((y) => y.kind === 'fix') : targets.filter((y) => y.kind === 'pot');
  if (isTransfer(key, tx.who)) return null; // Umbuchung zwischen euren Konten: nie raten
  const stop = personStop();
  const common = commonWords();
  for (const t of pool) {
    const sc = FB.nameScore(t.x.name, text, stop, common);
    if (sc < 0.5) continue;
    const score = sc + (t.kind === 'fix' ? amountFit(tx.amount, expectedFix(t.x, m)) : 0);
    if (score < 0.2) continue;
    if (!best || score > best.score) {
      let act;
      if (t.kind === 'fix') act = Number(t.x.interval) > 0 ? 'fix' : (tx.amount < 0 ? 'out' : 'back');
      else act = tx.amount < 0 ? 'out' : 'back';
      best = { act, target: t.x.id, score, how: 'name' };
    }
  }
  return best;
}
function alreadyBooked(target, m, amount, act) {
  return model.book.some((b) => b.target === target && b.month === m && Math.abs(Math.abs(Number(b.amount)) - Math.abs(amount)) < 0.005
    && ((act === 'out' && b.type === 'out') || (act === 'back' && (b.type === 'adj' || b.type === 'in'))));
}
// ---------------- offene Posten (fällig, aber noch nicht im Auszug gefunden)
const SETTLE_ID = 'bk-settle';
function settleRec() { return (recs[SETTLE_ID] && recs[SETTLE_ID].data) || {}; }
function setSettle(patch) { change('bank', SETTLE_ID, { ...settleRec(), ...patch }); }
function paidFix() {
  const set = new Set();
  for (const r of Object.values(recs)) {
    if (r.kind !== 'bank' || !r.id.startsWith('bk-fix-')) continue;
    for (const v of Object.values((r.data && r.data.fps) || {})) if (v && v[0] === 'fix' && v[1]) set.add(`${v[1]}|${v[2]}`);
  }
  return set;
}
function openItems() {
  if (!model || !model.start) return [];
  const s = settleRec();
  const seen = (s.seen || []).filter((m) => m >= model.start).sort();
  const items = s.items || {};
  const paid = paidFix();
  const out = [];
  for (const f of model.fix) {
    if (f.noCheck || !(Number(f.interval) > 0)) continue;
    for (const m of seen) {
      const info = model.fixInfo(f, m);
      if (!info.due || !info.amount) continue;
      const k = `${f.id}|${m}`;
      if (paid.has(k) || items[k]) continue;
      out.push({ f, m, exp: info.amount, key: k });
    }
  }
  return out.sort((a, b) => a.m.localeCompare(b.m) || String(a.f.name).localeCompare(String(b.f.name), 'de'));
}
function markSeen(month) {
  const s = settleRec();
  const seen = s.seen || [];
  if (!seen.includes(month)) setSettle({ seen: [...seen, month].sort() });
}

function analyzeStatement(st) {
  const key = acctKey(st);
  const done = key ? doneMap(key, st) : {};
  const start = model.start;
  const res = { key, st, rows: [], eingang: {}, fixStatus: [], months: [] };
  for (const tx of st.txs) {
    const m = txMonth(st, tx);
    const own = isOwn(tx.who);
    const row = { tx, m, own, done: done[tx.fp] || null, pre: !start || m < start, transfer: isTransfer(key, tx.who) };
    if (!row.done && !row.pre && key) {
      if (row.transfer) row.prop = propose(key, st, tx, m); // nur gelernte Regeln
      else if (own && tx.amount > 0) row.prop = propose(key, st, tx, m) || { act: 'eingang' };
      else row.prop = propose(key, st, tx, m);
      if (row.prop && row.prop.act === 'eingang' && !(own && tx.amount > 0)) row.prop = null;
      if (row.prop && (row.prop.act === 'out' || row.prop.act === 'back')) row.booked = alreadyBooked(row.prop.target, m, tx.amount, row.prop.act);
    }
    res.rows.push(row);
  }
  if (!key) return res;
  // verspätete Abbuchung → offener Posten eines Vormonats
  if (key === 'fix') {
    const open = openItems();
    for (const r of res.rows) {
      if (r.done || r.pre || !r.prop || r.prop.act !== 'fix') continue;
      const f = model.fix.find((x) => x.id === r.prop.target);
      if (!f || model.fixInfo(f, r.m).due) continue;
      const o = open.find((x) => x.f.id === f.id && x.m < r.m);
      if (o) { r.lateFor = o.m; r.m = o.m; }
    }
  }
  // Eingänge je Abrechnungsmonat
  const nextM = C.addMonths(st.month, 1);
  for (const mm of [st.month, nextM]) {
    if (!start || mm < start) continue;
    const ins = res.rows.filter((r) => r.m === mm && ((r.prop && r.prop.act === 'eingang') || (r.done && r.done[0] === 'eingang')));
    if (!ins.length) continue;
    const r = model.month(mm);
    res.eingang[mm] = { rows: ins, sum: ins.reduce((t, x) => t + x.tx.amount, 0), expected: key === 'fix' ? r.toHaushalt : r.toSpar };
  }
  // Fixkosten-Posten prüfen
  if (key === 'fix') {
    for (const mm of [st.month, nextM]) {
      if (!start || mm < start) continue;
      const full = mm === st.month;
      const by = new Map();
      for (const r of res.rows) {
        if (r.m !== mm) continue;
        const a = r.done ? (r.done[0] === 'fix' ? r.done[1] : null) : (r.prop && r.prop.act === 'fix' ? r.prop.target : null);
        if (!a) continue;
        const e = by.get(a) || [];
        e.push(r);
        by.set(a, e);
      }
      const list = [];
      for (const f of model.fix) {
        const info = model.fixInfo(f, mm);
        const iv = Number(f.interval) || 0;
        const rows = by.get(f.id) || [];
        const sum = -rows.reduce((t, x) => t + x.tx.amount, 0);
        const exp = info.due && iv > 0 ? info.amount : 0;
        if (!rows.length && !exp) continue;
        if (!rows.length && f.noCheck) continue;
        if (!rows.length) continue; // fehlende stehen unter „Offene Posten“
        let status;
        const tol = Math.max(1, Math.abs(exp) * 0.05);
        if (!rows.length) status = 'missing';
        else if (!exp) status = 'month';
        else if (Math.abs(sum - exp) <= tol) status = 'ok';
        else status = 'amount';
        list.push({ f, m: mm, rows, sum, exp, status, open: rows.some((x) => !x.done) });
      }
      const order = { amount: 0, month: 1, missing: 2, ok: 3 };
      list.sort((a, b) => order[a.status] - order[b.status] || String(a.f.name).localeCompare(String(b.f.name), 'de'));
      res.fixStatus.push({ m: mm, full, list });
    }
  }
  // Kontostand
  const later = res.rows.filter((r) => r.m > st.month).reduce((t, r) => t + r.tx.amount, 0);
  res.istEnd = Math.round((st.end - later) * 100) / 100;
  res.later = later;
  const mr = model.month(st.month);
  res.soll = key === 'fix' ? mr.sollH : mr.sollS;
  return res;
}
function learnRule(key, tx, act, target) {
  const who = FB.norm(tx.who);
  if (!who) return;
  const what = FB.whatWord(tx.purpose);
  const rules = bankCfg().rules.filter((r) => !(r.who === who && (r.what || '') === what && (r.acc || key) === key));
  rules.push({ acc: key, who, what, act, target: target || null });
  saveBank({ rules });
}
function applyAction(res, row, act, target, m, learn) {
  const { key, st } = res;
  const tx = row.tx;
  if ((act === 'out' || act === 'back') && target && !alreadyBooked(target, m, tx.amount, act)) {
    const f = findItem(target);
    change('book', uid('b'), {
      target, type: act === 'out' ? 'out' : 'adj', amount: Math.abs(tx.amount), month: m,
      text: (tx.purpose || tx.who).slice(0, 60), t: Date.now(), src: 'auszug',
    });
    void f;
  }
  markDone(key, st, [[tx.fp, [act, target || null, m]]]);
  if (learn && act !== 'eingang') learnRule(key, tx, act, target);
}
function stLabel(st) {
  const k = acctKey(st);
  return `${k === 'fix' ? 'Haushaltskonto' : k === 'spar' ? 'Sparkonto' : st.account} · ${monthName(st.month)}`;
}
const txLine = (r, extra = '') => `<div class="txrow ${r.done ? 'isdone' : ''}">
  <div class="tx-main"><b>${esc(r.tx.who)}</b><small>${esc(r.tx.date.slice(8, 10))}.${esc(r.tx.date.slice(5, 7))}. · ${esc(r.tx.purpose || r.tx.type).slice(0, 70)}</small>${extra}</div>
  <b class="${r.tx.amount < 0 ? '' : 'pos'}">${r.tx.amount > 0 ? '+' : ''}${eur(r.tx.amount)}</b></div>`;
function propText(p, row) {
  if (!p) return '';
  const t = p.target ? findItem(p.target) : null;
  const n = t ? esc(t.item.name) : '';
  if (p.act === 'fix') return `Abbuchung „${n}“`;
  if (p.act === 'out') return row && row.booked ? `schon als Entnahme bei „${n}“ gebucht` : `Entnahme aus „${n}“`;
  if (p.act === 'back') return row && row.booked ? `schon bei „${n}“ gebucht` : `zurück in „${n}“`;
  if (p.act === 'ignore') return 'ignorieren';
  if (p.act === 'eingang') return 'Eingang (Überweisung)';
  return '';
}
function viewBank() {
  const results = bankState.list.map(analyzeStatement);
  bankState.results = results;
  const hint = (t) => `<p class="hint">${t}</p>`;
  const body = results.map((res, si) => {
    const { st, key } = res;
    if (!key) {
      return `<details class="acc acc-none"><summary><span>📄 ${esc(st.account)} · ${monthName(st.month)}</span><small>nicht benötigt</small></summary>
        <div class="acc-body"><p class="small">Dieses Konto gehört zu keinem App-Konto. Ein Girokonto (z. B. Smartkonto) braucht ihr nicht – einfach ignorieren.</p>
        <div class="actions2"><button class="btn small" data-action="bank-map" data-acc="${esc(st.account)}" data-k="fix">Ist das Haushaltskonto</button>
        <button class="btn small" data-action="bank-map" data-acc="${esc(st.account)}" data-k="spar">Ist das Sparkonto</button></div></div></details>`;
    }
    const accName = key === 'fix' ? 'Haushaltskonto' : 'Sparkonto';
    const icon = key === 'fix' ? '🏠' : '🐷';
    const nextM = C.addMonths(st.month, 1);
    const open = res.rows.filter((r) => !r.done && !r.pre);
    const transfers = open.filter((r) => r.transfer);
    const props = open.filter((r) => !r.transfer && r.prop && r.prop.act !== 'fix' && r.prop.act !== 'eingang');
    const unassigned = open.filter((r) => !r.transfer && !r.prop);
    const pre = res.rows.filter((r) => r.pre && !r.done);
    const doneRows = res.rows.filter((r) => r.done);
    const diff = res.istEnd - res.soll;
    const curIst = key === 'fix' ? model.month(st.month).istH : model.month(st.month).istS;
    const warnFix = res.fixStatus.reduce((t, g) => t + g.list.filter((x) => x.status !== 'ok' && x.open).length, 0);
    const openCount = warnFix + props.length + unassigned.length + transfers.length + Object.values(res.eingang).filter((e) => e.rows.some((r) => !r.done)).length;
    const sec = (title, inner) => `<div class="sub"><h3>${title}</h3>${inner}</div>`;
    let html = '';
    // Kontostand
    let istBtn;
    if (curIst !== null && Math.abs(curIst - res.istEnd) < 0.005) istBtn = '<p class="muted small">Stimmt mit deinem eingetragenen Ist-Stand überein ✓</p>';
    else if (curIst !== null) istBtn = `<div class="line"><span>Dein eingetragener Ist-Stand</span><span>${eur(curIst)}</span></div>
      ${hint('Du hast den Ist-Stand schon selbst eingetragen – dann nichts tun. Nur wenn du ihn durch den Wert aus dem Auszug ersetzen willst:')}
      <button class="btn small" data-action="bank-ist" data-i="${si}">Durch Auszugswert ersetzen</button>`;
    else istBtn = `<button class="btn wide" data-action="bank-ist" data-i="${si}">Als Ist-Stand für ${MONTHS[C.calMonth(st.month) - 1]} eintragen</button>${hint('Trägt nur den Ist-Stand ein, ändert sonst nichts.')}`;
    html += sec(`Kontostand Ende ${MONTHS[C.calMonth(st.month) - 1]}`, `
      <div class="line"><span>Endsaldo laut Auszug</span><span>${eur(st.end)}</span></div>
      ${Math.abs(res.later) > 0.005 ? `<div class="line"><span>davon schon für ${MONTHS[C.calMonth(nextM) - 1]}</span><span>${eur(res.later)}</span></div>` : ''}
      <div class="line sum"><span>Ist Ende ${MONTHS[C.calMonth(st.month) - 1]}</span><b>${eur(res.istEnd)}</b></div>
      <div class="line"><span>Soll laut App</span><span>${eur(res.soll)}</span></div>
      <div class="line ${Math.abs(diff) < 0.005 ? 'ok' : 'warn'}"><span>Differenz</span><b>${Math.abs(diff) < 0.005 ? 'passt ✓' : eur(diff)}</b></div>
      ${istBtn}`);
    // Eingänge
    for (const [mm, e] of Object.entries(res.eingang)) {
      const ok = Math.abs(e.sum - e.expected) < 0.005;
      const openIns = e.rows.filter((r) => !r.done);
      html += sec(`Eingänge aufs ${accName} für ${monthName(mm)}`, `
        ${e.rows.map((r) => `<button class="tapwrap" data-action="bank-assign" data-i="${si}" data-fp="${esc(r.tx.fp)}">${txLine(r)}</button>`).join('')}
        <div class="line sum"><span>Summe</span><b>${eur(e.sum)}</b></div>
        <div class="line"><span>laut Abrechnung fürs ${accName}</span><span>${eur(e.expected)}</span></div>
        <div class="line ${ok ? 'ok' : 'warn'}"><span>Differenz</span><b>${ok ? 'passt ✓' : eur(e.sum - e.expected)}</b></div>
        ${hint('Von wem die Überweisung kam, steht im Auszug nicht – nur „C24 Smartkonto“. Gezählt wird die Summe von euch beiden.')}
        ${openIns.length ? `<button class="btn small" data-action="bank-ok-in" data-i="${si}" data-m="${mm}">Als geprüft abhaken</button>${hint('Hakt nur ab – ändert nichts an der Abrechnung.')}` : '<p class="muted small">Abgehakt ✓</p>'}`);
    }
    // Fixkosten
    for (const g of res.fixStatus) {
      if (!g.list.length) continue;
      const okOpen = g.list.filter((x) => x.status === 'ok' && x.open);
      html += sec(`Fixkosten ${monthName(g.m)}${g.full ? '' : ' (bisher)'}`, `
        ${g.list.map((x) => {
          const icn = { ok: '✓', amount: '⚠', month: '⚠', missing: '✗' }[x.status];
          let info = '';
          let btns = '';
          if (x.status === 'ok') info = `${eur(x.sum)}`;
          if (x.status === 'amount') {
            info = `${eur(x.sum)} statt ${eur(x.exp)}`;
            if (x.open) btns = `<button class="btn small" data-action="bank-newamt" data-i="${si}" data-id="${esc(x.f.id)}" data-m="${x.m}">${eur(x.sum)} ab ${MSHORT[C.calMonth(x.m) - 1]} als neuen Betrag</button><button class="btn small" data-action="bank-okfix" data-i="${si}" data-id="${esc(x.f.id)}" data-m="${x.m}">Passt so</button>`;
          }
          if (x.status === 'month') {
            info = `${eur(x.sum)} abgebucht, erwartet ${dueMonths(x.f).replace('fällig ', 'im ')}`;
            if (x.open) btns = `<button class="btn small" data-action="bank-due" data-i="${si}" data-id="${esc(x.f.id)}" data-m="${x.m}">Abbuchung künftig im ${MONTHS[C.calMonth(x.m) - 1]}</button><button class="btn small" data-action="bank-okfix" data-i="${si}" data-id="${esc(x.f.id)}" data-m="${x.m}">Passt so</button>`;
          }
          if (x.status === 'missing') {
            info = `erwartet ${eur(x.exp)} – nicht gefunden`;
            btns = `<button class="btn small" data-action="bank-nocheck" data-id="${esc(x.f.id)}">Läuft nicht übers Konto</button>`;
          }
          const rows = x.rows.length && x.status !== 'ok' ? x.rows.map((r) => `<button class="tapwrap sub" data-action="bank-assign" data-i="${si}" data-fp="${esc(r.tx.fp)}">${txLine(r, '<span class="prop muted">gehört nicht hierher? antippen</span>')}</button>`).join('') : '';
          return `<div class="fixchk st-${x.status}"><div class="line"><span><b class="ic">${icn}</b> ${esc(x.f.name)}</span><span class="small">${info}</span></div>${rows}${btns ? `<div class="btnrow">${btns}</div>` : ''}</div>`;
        }).join('')}
        ${hint('„Passt so“ hakt nur ab, ohne etwas zu ändern. Stimmt die Zuordnung nicht, die Buchung antippen.')}
        ${okOpen.length ? `<button class="btn wide primary" data-action="bank-ok-all" data-i="${si}" data-m="${g.m}">Alle ✓ abhaken (${okOpen.length})</button>${hint('Hakt die passenden ab und merkt sich die Zuordnung – ändert keine Beträge.')}` : ''}`);
    }
    // Umbuchungen zwischen den Konten
    if (transfers.length) {
      html += sec('Umbuchungen zwischen euren Konten', `
        ${hint('Geld zwischen Haushalts- und Sparkonto verschoben. Hast du das in der App schon selbst gebucht, antippen und „Ignorieren“ wählen.')}
        ${transfers.map((r) => `<button class="tapwrap" data-action="bank-assign" data-i="${si}" data-fp="${esc(r.tx.fp)}">${txLine(r, `<span class="prop muted">${r.prop ? `Vorschlag: ${propText(r.prop, r)} · ` : ''}${monthShort(r.m)}</span>`)}</button>`).join('')}`);
    }
    if (props.length) {
      html += sec('Vorschläge', `
        ${props.map((r) => `<div class="propwrap"><button class="tapwrap" data-action="bank-assign" data-i="${si}" data-fp="${esc(r.tx.fp)}">${txLine(r, `<span class="prop">→ ${propText(r.prop, r)} · ${monthShort(r.m)}</span>`)}</button>
          <button class="btn small primary" data-action="bank-ok" data-i="${si}" data-fp="${esc(r.tx.fp)}" aria-label="Vorschlag übernehmen">✓</button></div>`).join('')}
        ${hint('✓ übernimmt den Vorschlag und legt die Entnahme bzw. Rückbuchung im Topf an. Passt er nicht: Buchung antippen.')}`);
    }
    if (unassigned.length) {
      html += sec(`Noch zuordnen (${unassigned.length})`, `
        ${hint('Antippen und auswählen, was es ist. Erst dann ändert sich etwas.')}
        ${unassigned.map((r) => `<button class="tapwrap" data-action="bank-assign" data-i="${si}" data-fp="${esc(r.tx.fp)}">${txLine(r, `<span class="prop muted">${monthShort(r.m)}</span>`)}</button>`).join('')}`);
    }
    if (pre.length || doneRows.length) {
      html += `<details class="sub"><summary class="muted small">${pre.length ? `${pre.length} Buchungen vor dem Startmonat – zählen nicht, nichts zu tun` : ''}${pre.length && doneRows.length ? ' · ' : ''}${doneRows.length ? `${doneRows.length} erledigt` : ''}</summary>
        ${[...doneRows.map((r) => ({ r, t: `✓ ${propText({ act: r.done[0], target: r.done[1] })}` })), ...pre.map((r) => ({ r, t: 'vor Startmonat' }))]
          .map(({ r, t }) => `<button class="tapwrap" data-action="bank-assign" data-i="${si}" data-fp="${esc(r.tx.fp)}">${txLine(r, `<span class="prop muted">${t}</span>`)}</button>`).join('')}
      </details>`;
    }
    return `<details class="acc acc-${key}" ${bankState.closed && bankState.closed[`${key}${st.month}`] ? '' : 'open'} data-acckey="${key}${st.month}">
      <summary><span>${icon} ${accName} · ${monthName(st.month)}</span><small>${openCount ? `${openCount} offen` : 'alles erledigt ✓'}</small></summary>
      <div class="acc-body">${html}</div></details>`;
  }).join('');
  return `${header('Kontoauszug prüfen', { back: true })}
  <div class="content">
    <section class="card">
      <p class="small"><b>Diese Seite ändert nichts, solange du keinen Knopf drückst.</b> Die Auszüge werden nur hier auf dem Gerät gelesen und nicht gespeichert.</p>
      <label class="btn wide primary">📄 Kontoauszug auswählen<input type="file" accept="application/pdf,.pdf" multiple data-action="bank-file" hidden></label>
      ${bankState.busy ? '<p class="muted small center">Wird gelesen …</p>' : ''}
      ${bankState.error ? `<p class="err">${esc(bankState.error)}</p>` : ''}
      ${bankState.list.length ? hint(`Eigene Überweisungen ab dem ${bankCfg().cutoff}. zählen zur Abrechnung des Folgemonats.`) : ''}
    </section>
    ${openSection(results)}
    ${body}
  </div>`;
}
function openSection(results) {
  const items = openItems();
  // gerade im geladenen Auszug gefundene Buchungen
  const found = (o) => {
    for (const [i, res] of results.entries()) {
      for (const r of res.rows) if (!r.done && r.prop && r.prop.act === 'fix' && r.prop.target === o.f.id && r.m === o.m) return { i, r };
    }
    return null;
  };
  const list = items.map((o) => ({ o, hit: found(o) }));
  const late = list.filter((x) => x.hit && x.hit.r.lateFor);
  const rest = list.filter((x) => !(x.hit && !x.hit.r.lateFor));
  const foundN = list.length - rest.length;
  if (!rest.length && !late.length) return foundN ? `<section class="card openposten"><p class="small">${foundN} fällige Abbuchungen wurden im Auszug gefunden – unten bei „Fixkosten“ abhaken.</p></section>` : '';
  return `<section class="card openposten">
    <h2>Offene Posten (${rest.length})</h2>
    ${foundN ? `<p class="small">Weitere ${foundN} wurden im Auszug gefunden – unten bei „Fixkosten“ abhaken.</p>` : ''}
    <p class="hint">Fällige Abbuchungen, die in den bisher geprüften Auszügen noch nicht gefunden wurden. Sie bleiben hier stehen, bis sie erledigt sind.</p>
    ${rest.map(({ o, hit }) => `<div class="openitem">
      <div class="line"><span><b>${esc(o.f.name)}</b><small>fällig ${monthName(o.m)}</small></span><b>${eur(o.exp)}</b></div>
      ${hit && hit.r.lateFor ? `<div class="latehit">${txLine(hit.r, '<span class="prop">verspätet gefunden – gehört zu diesem Posten</span>')}
        <button class="btn small primary" data-action="open-late" data-i="${hit.i}" data-fp="${esc(hit.r.tx.fp)}" data-id="${esc(o.f.id)}" data-m="${o.m}">Zuordnen</button></div>` : ''}
      <div class="btnrow">
        <button class="btn small" data-action="open-find" data-id="${esc(o.f.id)}" data-m="${o.m}">🔍 Buchung suchen</button>
        <button class="btn small" data-action="open-paid" data-k="${esc(o.key)}">Bezahlt, aber anders</button>
        <button class="btn small" data-action="open-skip" data-k="${esc(o.key)}">Entfällt diesmal</button>
      </div></div>`).join('')}
    <p class="hint">„Bezahlt, aber anders“ und „Entfällt diesmal“ haken nur ab und ändern nichts an Beträgen oder Töpfen.</p>
  </section>`;
}
function openFindSheet(fid, m) {
  const f = model.fix.find((x) => x.id === fid);
  if (!f) return;
  const exp = model.fixInfo(f, m).amount;
  const cands = [];
  for (const [i, res] of (bankState.results || []).entries()) {
    if (res.key !== 'fix') continue;
    for (const r of res.rows) {
      if (r.done || r.pre || r.tx.amount >= 0) continue;
      cands.push({ i, r, d: Math.abs(Math.abs(r.tx.amount) - exp) });
    }
  }
  cands.sort((a, b) => a.d - b.d);
  if (!cands.length) {
    openSheet(`${f.name} · ${monthName(m)}`, `<p>Zum Suchen erst den passenden Kontoauszug vom Haushaltskonto oben auswählen – die App sucht dann in allen geladenen Auszügen.</p>`, () => {}, { saveLabel: 'OK' });
    return;
  }
  openSheet(`${f.name} · erwartet ${eur(exp)}`, `
    <p class="hint">Noch nicht zugeordnete Abbuchungen aus den geladenen Auszügen, die passendsten zuerst. Eine auswählen:</p>
    <div class="pick">${cands.slice(0, 30).map((c, k) => `<label class="pickrow"><input type="radio" name="pick" value="${k}" ${k ? '' : 'checked'}>${txLine(c.r)}</label>`).join('')}</div>
    <label class="chk"><input type="checkbox" name="learn" checked> künftig automatisch so zuordnen</label>
  `, (form) => {
    const c = cands[Number(form.pick.value)];
    if (!c) throw new Error('Bitte eine Buchung auswählen');
    const res = bankState.results[c.i];
    bankState.override[c.r.tx.fp] = m;
    applyAction(res, c.r, 'fix', f.id, m, form.learn.checked);
    toast(`${f.name} für ${monthName(m)} zugeordnet`);
  }, { saveLabel: 'Zuordnen' });
}
function bankFindRow(i, fpv) {
  const res = bankState.results && bankState.results[Number(i)];
  if (!res) return {};
  return { res, row: res.rows.find((r) => r.tx.fp === fpv) };
}
function bankAssignSheet(res, row) {
  const tx = row.tx;
  const cur = row.done ? { act: row.done[0], target: row.done[1] } : (row.prop || { act: tx.amount < 0 ? (res.key === 'fix' ? 'fix' : 'out') : (row.own ? 'eingang' : 'back'), target: null });
  const fixOpts = model.fix.map((f) => `<option value="${esc(f.id)}">${esc(f.name)}${Number(f.interval) === 0 ? ' (Rücklage)' : ''}</option>`).join('');
  const potOpts = orderedPots().map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
  const rlOpts = model.fix.filter((f) => Number(f.interval) !== 1).map((f) => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('');
  const acts = [['fix', 'Abbuchung Posten'], ['out', 'Entnahme'], ['back', 'Zurück in Topf'], ['eingang', 'Eingang'], ['ignore', 'Ignorieren']]
    .filter(([k]) => (k === 'eingang' ? tx.amount > 0 : true) && (k === 'fix' ? res.key === 'fix' : true));
  openSheet('Buchung zuordnen', `
    ${txLine(row)}
    ${field('Was ist das?', seg('act', cur.act, acts))}
    <div class="tgt-fix">${field('Posten', `<select name="tfix">${fixOpts}</select>`)}</div>
    <div class="tgt-pot">${field('Topf / Rücklage', `<select name="tpot"><optgroup label="Spartöpfe">${potOpts}</optgroup><optgroup label="Rücklagen Fixkosten">${rlOpts}</optgroup></select>`)}</div>
    ${field('Abrechnungsmonat', `<select name="month">${monthOptions(row.m)}</select>`)}
    <label class="chk"><input type="checkbox" name="learn" ${cur.act === 'ignore' || row.transfer ? '' : 'checked'}> künftig automatisch so zuordnen</label>
    ${row.done ? '<p class="muted small">Schon erledigt. Eine neue Zuordnung legt eine Entnahme ggf. zusätzlich an – alte Buchung im Topf bei Bedarf löschen.</p>' : ''}
    <div class="preview"></div>
  `, (f) => {
    const act = f.act.value;
    const target = act === 'fix' ? f.tfix.value : (act === 'out' || act === 'back') ? f.tpot.value : null;
    const m = f.month.value;
    if (m < model.start) throw new Error('Der Monat liegt vor dem Startmonat.');
    bankState.override[tx.fp] = m;
    applyAction(res, row, act, target, m, f.learn.checked);
  }, {
    saveLabel: 'Zuordnen',
    preview: (f) => {
      const act = f.act.value;
      $('.tgt-fix', f).hidden = act !== 'fix';
      $('.tgt-pot', f).hidden = !(act === 'out' || act === 'back');
      return {
        fix: '<small>Hakt die Buchung als Abbuchung dieses Postens ab. Ändert keine Beträge.</small>',
        out: '<small>Legt im gewählten Topf eine Entnahme an.</small>',
        back: '<small>Bucht den Betrag als Korrektur zurück in den Topf (zählt nicht als Überweisung).</small>',
        eingang: '<small>Zählt als Eingang für die Abrechnung. Ändert nichts.</small>',
        ignore: '<small>Hakt nur ab, ändert nichts – z. B. wenn du es schon von Hand gebucht hast.</small>',
      }[act] || '';
    },
  });
  setTimeout(() => {
    const sh = $('#sheet form');
    if (!sh) return;
    if (cur.target && sh.tfix && model.fix.some((x) => x.id === cur.target)) sh.tfix.value = cur.target;
    if (cur.target && sh.tpot) sh.tpot.value = cur.target;
    refreshSheetPreview();
  }, 0);
}
function bankAction(a, el) {
  const res = bankState.results && bankState.results[Number(el.dataset.i)];
  if (!res && a !== 'bank-map') return;
  switch (a) {
    case 'bank-map': saveBank({ [el.dataset.k === 'fix' ? 'fixAcc' : 'sparAcc']: el.dataset.acc }); break;
    case 'bank-ist': {
      const { id, cur } = monthRec(res.st.month);
      cur[res.key === 'fix' ? 'istH' : 'istS'] = res.istEnd;
      change('month', id, cur);
      toast('Ist-Stand übernommen');
      break;
    }
    case 'bank-assign': { const { row } = bankFindRow(el.dataset.i, el.dataset.fp); if (row) bankAssignSheet(res, row); break; }
    case 'bank-ok': {
      const { row } = bankFindRow(el.dataset.i, el.dataset.fp);
      if (row && row.prop) applyAction(res, row, row.prop.act, row.prop.target, row.m, row.prop.how !== 'rule');
      break;
    }
    case 'bank-ok-props': {
      const rows = res.rows.filter((r) => !r.done && !r.pre && r.prop && r.prop.act !== 'fix' && r.prop.act !== 'eingang');
      for (const r of rows) applyAction(res, r, r.prop.act, r.prop.target, r.m, r.prop.how !== 'rule');
      break;
    }
    case 'bank-ok-in': {
      const e = res.eingang[el.dataset.m];
      markDone(res.key, res.st, e.rows.filter((r) => !r.done).map((r) => [r.tx.fp, ['eingang', null, r.m]]));
      break;
    }
    case 'bank-ok-all': {
      const g = res.fixStatus.find((x) => x.m === el.dataset.m);
      const items = g.list.filter((x) => x.status === 'ok' && x.open);
      for (const x of items) for (const r of x.rows.filter((y) => !y.done)) {
        markDone(res.key, res.st, [[r.tx.fp, ['fix', x.f.id, r.m]]]);
        if (r.prop && r.prop.how !== 'rule') learnRule(res.key, r.tx, 'fix', x.f.id);
      }
      break;
    }
    case 'bank-okfix':
    case 'bank-newamt':
    case 'bank-due': {
      const g = res.fixStatus.find((x) => x.m === el.dataset.m);
      const x = g && g.list.find((y) => y.f.id === el.dataset.id);
      if (!x) break;
      const f = recs[x.f.id];
      if (a === 'bank-newamt') {
        change('fix', x.f.id, { ...f.data, amounts: upsertFrom(f.data.amounts, x.m, Math.round(x.sum * 100) / 100) });
        toast(`${x.f.name}: ${eur(x.sum)} ab ${monthName(x.m)}`);
      }
      if (a === 'bank-due') {
        change('fix', x.f.id, { ...f.data, due: C.calMonth(x.m) });
        toast(`${x.f.name}: Abbuchung jetzt im ${MONTHS[C.calMonth(x.m) - 1]}`);
      }
      for (const r of x.rows.filter((y) => !y.done)) {
        markDone(res.key, res.st, [[r.tx.fp, ['fix', x.f.id, r.m]]]);
        if (a !== 'bank-okfix' && r.prop && r.prop.how !== 'rule') learnRule(res.key, r.tx, 'fix', x.f.id);
      }
      break;
    }
    default: break;
  }
}

// ---------------------------------------------------------------- Ansicht: Auswertung
const pct = (v, tot) => (tot > 0 ? `${Math.round((v / tot) * 100)} %` : '–');
function columns(items, fmt = eur) {
  const max = Math.max(1, ...items.map((it) => it.parts.reduce((t, p) => t + Math.max(0, p.v), 0)));
  return `<div class="cols">${items.map((it) => {
    const tot = it.parts.reduce((t, p) => t + Math.max(0, p.v), 0);
    return `<div class="col" title="${esc(it.title || '')}"><div class="col-bar">${it.parts.map((p) => `<i class="${p.cls}" style="height:${(Math.max(0, p.v) / max) * 100}%"></i>`).join('')}</div>
      <span class="col-l ${it.dim ? 'dim' : ''}">${esc(it.label)}</span>${it.showVal ? `<span class="col-v">${fmt(tot)}</span>` : ''}</div>`;
  }).join('')}</div>`;
}
function hbars(rows, total) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  return rows.map((r) => `<div class="hbar"><div class="hbar-top"><span>${esc(r.label)}</span><span>${eur(r.v)}${total ? ` <small class="inl">${pct(r.v, total)}</small>` : ''}</span></div>
    <div class="hbar-track"><i class="${r.cls || ''}" style="width:${(r.v / max) * 100}%"></i></div></div>`).join('');
}
function viewStats() {
  const m = curMonth();
  const mode = prefs.statRange === 'year' ? 'year' : '12';
  const y = m.slice(0, 4);
  const from = mode === 'year' ? `${y}-01` : C.addMonths(m, -11);
  const to = mode === 'year' ? `${y}-12` : m;
  const A = model.analyze(from, to);
  const n = A.real.length;
  const s = S();
  const prevYear = model.start ? Number(model.start.slice(0, 4)) - 1 : Number(y) - 1;
  const prev = s.avgPrev || {};
  const pa = Number(prev.a) || 0;
  const pb = Number(prev.b) || 0;
  const a = P('a');
  const b = P('b');
  let incomeBlock;
  if (mode === '12') {
    const fill = 12 - n;
    const useFill = fill > 0 && (pa || pb);
    const avgA = useFill ? (A.salA + fill * pa) / 12 : (n ? A.salA / n : 0);
    const avgB = useFill ? (A.salB + fill * pb) / 12 : (n ? A.salB / n : 0);
    incomeBlock = `
      <div class="kpis">
        <div><small>Ø Netto ${a}</small><b>${eur(avgA)}</b></div>
        <div><small>Ø Netto ${b}</small><b>${eur(avgB)}</b></div>
        <div class="wide"><small>Ø Netto zusammen</small><b>${eur(avgA + avgB)}</b></div>
      </div>
      <p class="muted small">${n} von 12 Monaten mit eingetragenen Gehältern${useFill ? `, die übrigen ${fill} mit Ø ${prevYear} aufgefüllt` : (fill > 0 && n ? ' – Ø nur aus diesen Monaten' : '')}.${!pa && !pb && fill > 0 ? ` Tipp: Ø Netto ${prevYear} in den Einstellungen eintragen.` : ''}</p>`;
  } else {
    const avgA = n ? A.salA / n : 0;
    const avgB = n ? A.salB / n : 0;
    const cmp = (avg, p) => (p && n ? ` <small class="inl ${avg >= p ? 'pos' : 'neg'}">${avg >= p ? '+' : ''}${NUM1.format(((avg - p) / p) * 100)} % zu ${prevYear}</small>` : '');
    incomeBlock = `
      <div class="kpis">
        <div><small>Netto ${a} ${y}</small><b>${eur(A.salA)}</b></div>
        <div><small>Netto ${b} ${y}</small><b>${eur(A.salB)}</b></div>
        <div><small>Ø / Monat ${a}</small><b>${eur(avgA)}</b>${String(y) > String(prevYear) ? cmp(avgA, pa) : ''}</div>
        <div><small>Ø / Monat ${b}</small><b>${eur(avgB)}</b>${String(y) > String(prevYear) ? cmp(avgB, pb) : ''}</div>
      </div>
      <p class="muted small">${n} von 12 Monaten mit eingetragenen Gehältern.</p>`;
  }
  const salCols = A.rows.map((r) => ({
    label: MSHORT[C.calMonth(r.m) - 1].slice(0, 1), dim: !r.real, title: monthName(r.m),
    parts: r.real ? [{ v: r.salA, cls: 'ca' }, { v: r.salB, cls: 'cb' }] : [],
  }));
  const realSorted = A.real.slice().sort((x, z) => (x.salA + x.salB) - (z.salA + z.salB));
  const lo = realSorted[0];
  const hi = realSorted[realSorted.length - 1];
  const d = A.dist;
  const distRows = [
    { label: 'Fixkosten', v: d.fix, cls: 'k1' },
    { label: 'Sparen', v: d.spar, cls: 'k2' },
    { label: 'Haushaltsgeld', v: d.hh, cls: 'k3' },
    { label: 'Auslagen', v: d.ausl, cls: 'k4' },
    { label: 'Taschengeld', v: d.tg, cls: 'k5' },
  ];
  const catTotal = A.catCost.reduce((t, c) => t + c.cost, 0);
  const months = A.rows.filter((r) => r.active).length;
  const w = A.wealth;
  const wFirst = w[0];
  const wLast = w[w.length - 1];
  return `${header('Auswertung', { month: true })}
  <div class="content">
    <div class="seg stat-seg">${[['12', 'Letzte 12 Monate'], ['year', `Jahr ${y}`]].map(([k, l]) => `<button data-action="stat-range" data-v="${k}" class="${mode === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <p class="muted small center">${monthName(from)} – ${monthName(to)}</p>

    <section class="card">
      <h2>Einkommen (Netto-Gehalt)</h2>
      ${incomeBlock}
      ${columns(salCols)}
      <div class="legend"><span><i class="ca"></i>${a}</span><span><i class="cb"></i>${b}</span></div>
      ${lo && n > 1 ? `<p class="muted small">Stärkster Monat: ${monthName(hi.m)} (${eur(hi.salA + hi.salB)}) · schwächster: ${monthName(lo.m)} (${eur(lo.salA + lo.salB)})</p>` : ''}
      ${n ? `<p class="muted small">Alle Einnahmen inkl. Kindergeld, Rente: Ø ${eur((A.incA + A.incB) / n)} pro Monat</p>` : ''}
    </section>

    <section class="card">
      <h2>Wohin das Geld geht</h2>
      ${n ? `
        <div class="stack">${distRows.map((r) => `<i class="${r.cls}" style="width:${d.income > 0 ? Math.max(0, r.v) / d.income * 100 : 0}%"></i>`).join('')}</div>
        ${distRows.map((r) => `<div class="line"><span><i class="sw ${r.cls}"></i>${r.label}</span><span>${eur(r.v)} <small class="inl">${pct(r.v, d.income)}</small></span></div>`).join('')}
        <div class="line sum"><span>Einnahmen gesamt</span><b>${eur(d.income)}</b></div>
        <div class="kpis one"><div><small>Sparquote</small><b>${pct(d.spar, d.income)}</b></div></div>
        <p class="muted small">Aus ${n} abgerechneten Monaten.</p>`
        : '<p class="muted small">Noch keine abgerechneten Monate in diesem Zeitraum.</p>'}
    </section>

    <section class="card">
      <h2>Fixkosten nach Kategorien</h2>
      ${months ? `${hbars(A.catCost.map((c) => ({ label: c.name, v: c.cost, cls: 'k1' })), catTotal)}
        <div class="line sum"><span>Summe ${months} Monate</span><b>${eur(catTotal)}</b></div>
        <div class="grp">Größte Posten</div>
        ${A.itemCost.slice(0, 6).map((x) => `<div class="line small"><span>${esc(x.item.name)}</span><span>${eur(x.cost)}</span></div>`).join('')}`
        : '<p class="muted small">Keine Daten in diesem Zeitraum.</p>'}
    </section>

    <section class="card">
      <h2>Töpfe</h2>
      ${w.length ? `${columns(w.map((x) => ({ label: MSHORT[C.calMonth(x.m) - 1].slice(0, 1), title: monthName(x.m), parts: [{ v: x.pots - x.tg, cls: 'k2' }, { v: x.tg, cls: 'k2b' }] })))}
        <div class="legend"><span><i class="k2"></i>Sparkonto</span><span><i class="k2b"></i>Tagesgeld</span></div>
        <div class="line"><span>Stand ${monthName(wLast.m)}</span><b>${eur(wLast.pots)}</b></div>
        ${w.length > 1 ? `<div class="line"><span>Veränderung seit ${monthName(wFirst.m)}</span><span class="${wLast.pots - wFirst.pots < 0 ? 'neg' : 'pos'}">${wLast.pots - wFirst.pots >= 0 ? '+' : ''}${eur(wLast.pots - wFirst.pots)}</span></div>` : ''}
        <div class="grp">Entnommen im Zeitraum</div>
        ${A.withdrawals.length ? A.withdrawals.map((x) => `<a class="line small" href="#/topf/${esc(x.item.id)}"><span>${esc(x.item.name)}</span><span>${eur(x.out)}</span></a>`).join('') : '<p class="muted small">Keine Entnahmen.</p>'}`
        : '<p class="muted small">Keine Daten in diesem Zeitraum.</p>'}
    </section>

    ${model.loans.length ? `<section class="card"><h2>Kredite</h2>${loanTeaserInner()}</section>` : ''}
    <section class="card">
      <h2>Taschengeld je Person</h2>
      ${n ? `<div class="kpis one"><div><small>Ø pro Monat</small><b>${eur(A.tgSum / n)}</b></div></div>
        ${columns(A.rows.map((r) => ({ label: MSHORT[C.calMonth(r.m) - 1].slice(0, 1), dim: !r.real, title: monthName(r.m), parts: r.real ? [{ v: r.r.tg, cls: 'k5' }] : [] })))}`
        : '<p class="muted small">Noch keine abgerechneten Monate.</p>'}
    </section>
  </div>`;
}

// ---------------------------------------------------------------- Ansicht: Einstellungen
function viewSettings() {
  const s = S();
  const incomes = model.incomes;
  const admin = me && me.isAdmin;
  const theme = prefs.theme || 'auto';
  return `${header('Einstellungen', { back: true })}
  <div class="content">
    <section class="card">
      <h2>Haushalt</h2>
      <label class="field"><span>Zahlende Person</span><small class="above">überweist Fixkosten, Sparraten und Haushaltsgeld</small>
        <input data-set="pa" value="${esc(model.persons.a)}" autocomplete="off"></label>
      <label class="field"><span>Ausgleichende Person</span><small class="above">gleicht ihren Anteil mit einer Überweisung aus</small>
        <input data-set="pb" value="${esc(model.persons.b)}" autocomplete="off"></label>
      <label class="field"><span>Startmonat (ab hier wird gerechnet)</span>
        <input type="month" data-set="start" value="${esc(s.start || '')}"></label>
      <label class="field"><span>Auf Tagesgeld zu Beginn (vor dem Startmonat)</span>
        <input class="money" inputmode="decimal" data-set="tg" value="${esc(plain(model.tgStart))}"></label>
      <label class="field"><span>Haushaltsgeld (Standard)</span>
        <input class="money" inputmode="decimal" data-set="hh" value="${esc(plain(s.hhDefault))}"></label>
    </section>

    <section class="card">
      <h2>Ø Netto-Gehalt ${model.start ? Number(model.start.slice(0, 4)) - 1 : ''}</h2>
      <p class="muted small">Für die Auswertung: füllt den 12-Monats-Schnitt auf, solange es noch nicht 12 eingetragene Monate gibt.</p>
      <label class="row"><span>${P('a')}</span><input class="money" inputmode="decimal" data-set="prevA" value="${esc(plain((s.avgPrev || {}).a))}"></label>
      <label class="row"><span>${P('b')}</span><input class="money" inputmode="decimal" data-set="prevB" value="${esc(plain((s.avgPrev || {}).b))}"></label>
    </section>

    <section class="card">
      <div class="h2row"><h2>Kategorien</h2><button class="btn small" data-action="cat-add">${ICON.plus}Kategorie</button></div>
      ${model.categories.map((c, i) => `<div class="catline">
        <input data-cat-name="${i}" value="${esc(c.name)}" aria-label="Kategorie">
        <span class="muted small">${model.fix.filter((f) => f.cat === c.id).length}</span>
        <button class="iconbtn" data-action="cat-up" data-i="${i}" aria-label="Nach oben" ${i ? '' : 'disabled'}>${ICON.up}</button>
        <button class="iconbtn" data-action="cat-del" data-i="${i}" aria-label="Löschen">${ICON.x}</button>
      </div>`).join('') || '<p class="muted small">Noch keine Kategorien.</p>'}
    </section>

    <section class="card">
      <div class="h2row"><h2>Einnahmen-Zeilen</h2><button class="btn small" data-action="inc-add">${ICON.plus}Zeile</button></div>
      <p class="muted small">„Läuft weiter“: der Betrag wird jeden Monat übernommen, bis ihr etwas anderes eintragt (z. B. Kindergeld, Rente).</p>
      ${incomes.map((l, i) => `<div class="incline">
        <input data-inc-label="${i}" value="${esc(l.label)}" aria-label="Bezeichnung">
        <select data-inc-person="${i}"><option value="a" ${l.person === 'a' ? 'selected' : ''}>${P('a')}</option><option value="b" ${l.person === 'b' ? 'selected' : ''}>${P('b')}</option></select>
        <label class="chk"><input type="checkbox" data-inc-carry="${i}" ${l.carry ? 'checked' : ''}> läuft weiter</label>
        ${l.carry ? `<input class="money" inputmode="decimal" data-inc-def="${i}" value="${esc(plain(l.def))}" aria-label="Startwert">` : '<span></span>'}
        <button class="iconbtn" data-action="inc-del" data-i="${i}" aria-label="Zeile löschen">${ICON.x}</button>
      </div>`).join('')}
    </section>

    <section class="card">
      <h2>Kontoauszüge</h2>
      <label class="row"><span>Eigene Überweisungen ab dem … zählen zum Folgemonat</span><input class="money short" inputmode="numeric" data-set="bcut" value="${esc(bankCfg().cutoff)}"></label>
      <label class="field"><span>Name des Haushaltskontos im Auszug</span><input data-set="bfix" value="${esc(bankCfg().fixAcc)}"></label>
      <label class="field"><span>Name des Sparkontos im Auszug</span><input data-set="bspar" value="${esc(bankCfg().sparAcc)}"></label>
      <label class="field"><span>Eigene Konten und Namen (mit Komma getrennt)</span><input data-set="bown" value="${esc(bankCfg().own.join(', '))}"></label>
      <div class="line"><span>Gelernte Zuordnungen</span><span>${bankCfg().rules.length}</span></div>
      ${bankCfg().rules.length ? '<button class="btn wide" data-action="bank-reset">Gelernte Zuordnungen löschen</button>' : ''}
    </section>

    <section class="card">
      <h2>Design</h2>
      <div class="seg">${[['auto', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([k, l]) => `<button data-action="theme" data-v="${k}" class="${theme === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    </section>

    <section class="card">
      <h2>Konto</h2>
      <p class="muted small">Angemeldet als <b>${esc(me && me.name)}</b>${admin ? ' (Verwalter)' : ''}</p>
      <button class="btn wide" data-action="pw-change">Passwort ändern</button>
      ${admin ? `<div class="grp">Familie</div>
        ${users.map((u) => `<div class="line"><span>${esc(u.name)}${u.isAdmin ? ' <small class="muted">Verwalter</small>' : ''}</span>
          <button class="btn small" data-action="user-pw" data-id="${u.id}" data-name="${esc(u.name)}">Passwort setzen</button></div>`).join('')}
        <button class="btn wide" data-action="user-add">${ICON.plus}Person hinzufügen</button>` : ''}
      <button class="btn wide" data-action="logout">Abmelden</button>
    </section>

    <section class="card">
      <h2>Daten</h2>
      <a class="btn wide" href="/api/export" download>Sicherung herunterladen</a>
      ${admin ? `<label class="btn wide">Daten importieren<input type="file" accept="application/json,.json" data-action="import" hidden></label>
      <p class="muted small">Importieren ersetzt alle Daten in der App durch die aus der Datei.</p>` : ''}
    </section>

    <section class="card">
      <button class="btn wide" data-action="changelog">✨ Was ist neu?</button>
      <p class="muted small center">Finanzen ${esc(appVersion)}</p>
    </section>
  </div>`;
}

// ---------------------------------------------------------------- Speichern
function monthRec(m) {
  const id = `m-${m}`;
  const cur = recs[id] ? { ...recs[id].data } : { month: m };
  cur.inc = { ...(cur.inc || {}) };
  return { id, cur };
}
function saveSettings(patch) {
  const cur = { ...(recs.settings ? recs.settings.data : {}), ...patch };
  change('settings', 'settings', cur);
}
function setCats(fn) {
  const list = (S().categories || []).map((x) => ({ ...x }));
  fn(list);
  saveSettings({ categories: list });
}
function setIncomes(fn) {
  const list = (S().incomes || []).map((x) => ({ ...x }));
  fn(list);
  saveSettings({ incomes: list });
}

document.addEventListener('change', (e) => {
  const t = e.target;
  if (!$('#main').contains(t)) return;
  const d = t.dataset;
  if (d.sort) { setUpref({ [d.sort]: t.value }); return; }
  if (d.action === 'month-pick') { if (C.isYm(t.value)) setMonth(t.value); return; }
  if (d.action === 'import') { importFile(t.files && t.files[0]); t.value = ''; return; }
  if (d.action === 'bank-file') { const fl = [...(t.files || [])]; t.value = ''; if (fl.length) bankLoadFiles(fl); return; }
  const m = curMonth();
  if (d.inc !== undefined) {
    const { id, cur } = monthRec(m);
    const v = parseMoney(t.value);
    if (v === null) delete cur.inc[d.inc]; else cur.inc[d.inc] = v;
    change('month', id, cur);
  } else if (d.hh !== undefined) {
    const { id, cur } = monthRec(m);
    const v = parseMoney(t.value);
    if (v === null) delete cur.hh; else cur.hh = v;
    change('month', id, cur);
  } else if (d.ist) {
    const { id, cur } = monthRec(m);
    const v = parseMoney(t.value);
    if (v === null) delete cur[d.ist]; else cur[d.ist] = v;
    change('month', id, cur);
  } else if (d.set) {
    const s = S();
    if (d.set === 'pa' || d.set === 'pb') {
      const persons = { a: model.persons.a, b: model.persons.b };
      persons[d.set === 'pa' ? 'a' : 'b'] = t.value.trim() || (d.set === 'pa' ? 'Person 1' : 'Person 2');
      saveSettings({ persons });
    } else if (d.set === 'start' && C.isYm(t.value)) {
      saveSettings({ start: t.value });
    } else if (d.set === 'prevA' || d.set === 'prevB') {
      const avgPrev = { ...(S().avgPrev || {}) };
      avgPrev[d.set === 'prevA' ? 'a' : 'b'] = parseMoney(t.value) || 0;
      saveSettings({ avgPrev });
    } else if (d.set === 'bcut') {
      const v = Math.min(31, Math.max(1, Math.round(Number(t.value) || 25)));
      saveBank({ cutoff: v });
    } else if (d.set === 'bfix' || d.set === 'bspar') {
      saveBank({ [d.set === 'bfix' ? 'fixAcc' : 'sparAcc']: t.value.trim() });
    } else if (d.set === 'bown') {
      saveBank({ own: t.value.split(',').map((x) => x.trim()).filter(Boolean) });
    } else if (d.set === 'tg') {
      saveSettings({ tgStart: parseMoney(t.value) || 0 });
    } else if (d.set === 'hh') {
      saveSettings({ hhDefault: parseMoney(t.value) || 0 });
    }
    void s;
  } else if (d.loan) {
    const l = recs[d.loan];
    if (!l) return;
    const data = { ...l.data, plan: { ...(l.data.plan || {}) } };
    if (d.lf) data[d.lf] = parseMoney(t.value);
    if (d.lp === 'onceMonth') data.plan.onceMonth = C.isYm(t.value) ? t.value : null;
    else if (d.lp) data.plan[d.lp] = parseMoney(t.value);
    change('loan', d.loan, data);
  } else if (d.catName !== undefined) {
    setCats((l) => { l[d.catName].name = t.value.trim() || 'Kategorie'; });
  } else if (d.incLabel !== undefined) {
    setIncomes((l) => { l[d.incLabel].label = t.value.trim() || 'Einnahme'; });
  } else if (d.incPerson !== undefined) {
    setIncomes((l) => { l[d.incPerson].person = t.value === 'b' ? 'b' : 'a'; });
  } else if (d.incCarry !== undefined) {
    setIncomes((l) => { l[d.incCarry].carry = t.checked; });
  } else if (d.incDef !== undefined) {
    setIncomes((l) => { l[d.incDef].def = parseMoney(t.value) || 0; });
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('#main input.money')) e.target.blur();
});

// ---------------------------------------------------------------- Bottom-Sheet für Formulare
let sheetPreview = null;
function openSheet(title, body, onSave, opts = {}) {
  const sh = $('#sheet');
  sh.innerHTML = `<div class="sheet-bg" data-close></div>
  <form class="sheet-box" novalidate>
    <div class="sheet-head"><h3>${esc(title)}</h3><button type="button" class="iconbtn" data-close aria-label="Schließen">${ICON.x}</button></div>
    <div class="sheet-body">${body}</div>
    <p class="err" hidden></p>
    <div class="sheet-foot">
      ${opts.del ? '<button type="button" class="btn danger" data-del>Löschen</button>' : ''}
      <button type="submit" class="btn primary">${esc(opts.saveLabel || 'Speichern')}</button>
    </div>
  </form>`;
  sh.hidden = false;
  document.body.classList.add('sheet-open');
  sheetPreview = opts.preview || null;
  const form = $('form', sh);
  const err = $('.err', sh);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await onSave(form);
      if (res !== false) closeSheet();
    } catch (ex) {
      err.textContent = ex.message; err.hidden = false;
    }
  });
  sh.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeSheet));
  if (opts.del) $('[data-del]', sh).addEventListener('click', () => { if (confirm(opts.delAsk || 'Wirklich löschen?')) { opts.del(); closeSheet(); } });
  form.addEventListener('input', refreshSheetPreview);
  form.addEventListener('change', refreshSheetPreview);
  sh.querySelectorAll('.seg [data-v]').forEach((b) => b.addEventListener('click', () => {
    const seg = b.closest('.seg');
    seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    $(`input[name="${seg.dataset.name}"]`, form).value = b.dataset.v;
    refreshSheetPreview();
  }));
  refreshSheetPreview();
  const first = $('[autofocus]', sh);
  if (first) setTimeout(() => first.focus(), 60);
}
function refreshSheetPreview() {
  const sh = $('#sheet');
  if (sh.hidden || !sheetPreview) return;
  const form = $('form', sh);
  const el = $('.preview', sh);
  if (form && el) el.innerHTML = sheetPreview(form);
}
function closeSheet() {
  $('#sheet').hidden = true;
  $('#sheet').innerHTML = '';
  sheetPreview = null;
  document.body.classList.remove('sheet-open');
}
function seg(name, value, options) {
  return `<div class="seg" data-name="${name}">${options.map(([k, l]) => `<button type="button" data-v="${esc(k)}" class="${String(value) === String(k) ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>
  <input type="hidden" name="${name}" value="${esc(value)}">`;
}
function monthOptions(sel, { allowEmpty = false } = {}) {
  const start = model.start || todayYm();
  const lo = C.idx(start) - 0;
  const hi = Math.max(C.idx(todayYm()), C.idx(curMonth()), C.idx(sel || start)) + 24;
  let html = allowEmpty ? `<option value="" ${!sel ? 'selected' : ''}>—</option>` : '';
  for (let i = lo; i <= hi; i++) {
    const m = C.ymOf(i);
    html += `<option value="${m}" ${m === sel ? 'selected' : ''}>${monthName(m)}</option>`;
  }
  return html;
}
const field = (label, inner, hint = '') => `<label class="field"><span>${label}</span>${inner}${hint ? `<small>${hint}</small>` : ''}</label>`;
const moneyField = (name, v, attrs = '') => `<input class="money" name="${name}" inputmode="decimal" autocomplete="off" value="${v === null || v === undefined ? '' : esc(plain(v))}" ${attrs}>`;
function need(v, msg) { if (v === null || v === undefined || v === '') throw new Error(msg); return v; }

// Auslage
function expSheet(id) {
  const ex = id ? model.exp.find((x) => x.id === id) : null;
  const myPerson = me && model.persons.b.toLowerCase() === String(me.name).toLowerCase() ? 'b' : 'a';
  const person = ex ? ex.person : myPerson;
  openSheet(ex ? 'Auslage ändern' : 'Neue Auslage', `
    ${field('Wer hat bezahlt?', seg('person', person, [['a', model.persons.a], ['b', model.persons.b]]))}
    ${field('Betrag', moneyField('amount', ex ? ex.amount : null, ex ? '' : 'autofocus'))}
    ${field('Wofür', `<input name="text" value="${esc(ex ? ex.text : '')}" placeholder="z. B. Lebensmittel" autocomplete="off">`)}
    ${field('Abrechnung im Monat', `<select name="month">${monthOptions(ex ? ex.month : curMonth())}</select>`)}
  `, (f) => {
    const amount = need(parseMoney(f.amount.value), 'Bitte einen Betrag eingeben');
    change('exp', ex ? ex.id : uid('e'), {
      person: f.person.value === 'b' ? 'b' : 'a', amount, text: f.text.value.trim(), month: f.month.value,
      t: ex ? ex.t : Date.now(),
    });
  }, ex ? { del: () => change('exp', ex.id, null, true) } : {});
}

// Buchung (Entnahme / Einzahlung / Korrektur)
function bookSheet(targetId, type, bookId) {
  const bk = bookId ? model.book.find((x) => x.id === bookId) : null;
  const tid = bk ? bk.target : targetId;
  const f = findItem(tid);
  if (!f) return;
  const t0 = bk ? bk.type : type;
  const titles = { out: 'Entnehmen', in: 'Einzahlen', adj: 'Korrigieren' };
  openSheet(`${f.item.name}`, `
    ${field('Art', seg('type', t0, [['out', 'Entnahme'], ['in', 'Einzahlung'], ['adj', 'Korrektur']]))}
    ${field('Betrag', moneyField('amount', bk ? Math.abs(bk.amount) : null, bk ? '' : 'autofocus'), 'Bei Korrektur mit Minus für weniger, z. B. -20')}
    ${field('Monat', `<select name="month">${monthOptions(bk ? bk.month : curMonth())}</select>`)}
    ${field('Notiz', `<input name="text" value="${esc(bk ? bk.text : '')}" placeholder="wofür?" autocomplete="off">`)}
    <div class="preview"></div>
    <label class="chk tgfix" hidden><input type="checkbox" name="tgfix" checked><span></span></label>
  `, (form) => {
    let amount = need(parseMoney(form.amount.value), 'Bitte einen Betrag eingeben');
    const ty = form.type.value;
    if (ty !== 'adj') amount = Math.abs(amount);
    const short = f.kind === 'pot' ? sparShortfall(form, bk, f) : 0;
    change('book', bk ? bk.id : uid('b'), { target: tid, type: ty, amount, month: form.month.value, text: form.text.value.trim(), t: bk ? bk.t : Date.now() });
    if (short > 0 && form.tgfix.checked) {
      change('book', uid('b'), { target: model.TG, type: 'out', amount: short, month: form.month.value, text: `für ${f.item.name}`, t: Date.now() });
    }
  }, {
    del: bk ? () => change('book', bk.id, null, true) : null,
    saveLabel: bk ? 'Speichern' : titles[t0],
    preview: (form) => {
      const m = form.month.value;
      const ty = form.type.value;
      let amount = parseMoney(form.amount.value) || 0;
      if (ty !== 'adj') amount = Math.abs(amount);
      const delta = ty === 'out' ? -amount : amount;
      const old = bk ? C.bookDelta(bk) : 0;
      const oldMonthSame = bk && bk.month === m;
      const now = model.balance(f.item, f.kind, m) - (oldMonthSame ? old : 0);
      const after = now + delta;
      const fixEl = $('.tgfix', form);
      let warn = '';
      const short = f.kind === 'pot' ? sparShortfall(form, bk, f) : 0;
      if (short > 0) {
        const tgNow = model.tgBalance(m);
        const take = Math.min(short, Math.max(0, tgNow));
        warn = `<p class="warnbox">Auf dem Sparkonto ist Ende ${MONTHS[C.calMonth(m) - 1]} nicht genug. Verschiebe mindestens <b>${eur(short)}</b> vom Tagesgeld zurück aufs Sparkonto.${take < short - 0.005 ? ` Auf dem Tagesgeld sind aber nur ${eur(tgNow)}.` : ''}</p>`;
        fixEl.hidden = false;
        $('span', fixEl).textContent = `${eur(short)} gleich mit vom Tagesgeld zurückbuchen`;
      } else if (fixEl) fixEl.hidden = true;
      const hint = warn + (ty === 'in' ? `<small>Zählt im Monat als zusätzliche Überweisung aufs ${f.kind === 'pot' ? 'Sparkonto' : 'Haushaltskonto'} und mindert das Taschengeld.</small>` : '');
      return `<div class="pv"><span>Stand Ende ${MONTHS[C.calMonth(m) - 1]}</span><span>${eur(now)} → <b class="${after < -0.005 ? 'neg' : ''}">${eur(after)}</b></span></div>${hint}`;
    },
  });
}

// Wie viel fehlt auf dem Sparkonto, wenn diese Buchung gespeichert wird?
function sparShortfall(form, bk, f) {
  const m = form.month.value;
  const ty = form.type.value;
  let amount = parseMoney(form.amount.value) || 0;
  if (ty !== 'adj') amount = Math.abs(amount);
  const delta = ty === 'out' ? -amount : amount;
  if (delta >= 0) return 0;
  // Maßgeblich ist der Stand des Sparkontos am Ende des gewählten Monats (inkl. Monatsraten)
  const old = bk && bk.month === m ? C.bookDelta(bk) : 0;
  const after = model.month(m).sollS - old + delta;
  return after < -0.005 ? Math.round(-after * 100) / 100 : 0;
}

// Tagesgeld verschieben
function tgSheet(id) {
  const bk = id ? model.book.find((x) => x.id === id) : null;
  openSheet('Tagesgeld verschieben', `
    ${field('Richtung', seg('type', bk ? bk.type : 'in', [['in', 'Aufs Tagesgeld'], ['out', 'Zurück aufs Sparkonto']]))}
    ${field('Betrag', moneyField('amount', bk ? bk.amount : null, bk ? '' : 'autofocus'))}
    ${field('Monat', `<select name="month">${monthOptions(bk ? bk.month : curMonth())}</select>`)}
    ${field('Notiz', `<input name="text" value="${esc(bk ? bk.text : '')}" autocomplete="off">`)}
    <div class="preview"></div>
  `, (form) => {
    const amount = Math.abs(need(parseMoney(form.amount.value), 'Bitte einen Betrag eingeben'));
    change('book', bk ? bk.id : uid('b'), { target: model.TG, type: form.type.value === 'out' ? 'out' : 'in', amount, month: form.month.value, text: form.text.value.trim(), t: bk ? bk.t : Date.now() });
  }, {
    del: bk ? () => change('book', bk.id, null, true) : null,
    saveLabel: bk ? 'Speichern' : 'Verschieben',
    preview: (form) => {
      const m = form.month.value;
      const amount = Math.abs(parseMoney(form.amount.value) || 0);
      const d = form.type.value === 'out' ? -amount : amount;
      const old = bk && bk.month === m ? C.bookDelta(bk) : 0;
      const tg = model.tgBalance(m) - old;
      const sp = model.month(m).sollS + old;
      return `<div class="pv"><span>Tagesgeld</span><span>${eur(tg)} → <b class="${tg + d < -0.005 ? 'neg' : ''}">${eur(tg + d)}</b></span></div>
        <div class="pv"><span>Sparkonto</span><span>${eur(sp)} → <b class="${sp - d < -0.005 ? 'neg' : ''}">${eur(sp - d)}</b></span></div>`;
    },
  });
}

// Spartopf
function potSheet(id) {
  const p = id ? model.pot.find((x) => x.id === id) : null;
  const m = curMonth();
  const curRate = p ? C.valueAt(p.rates, m) : null;
  const curEntry = p ? (p.rates || []).filter((e) => e.from <= m).sort((a, b) => b.from.localeCompare(a.from))[0] : null;
  openSheet(p ? 'Topf bearbeiten' : 'Neuer Topf', `
    ${field('Name', `<input name="name" value="${esc(p ? p.name : '')}" ${p ? '' : 'autofocus'} autocomplete="off">`)}
    ${field('Sparrate pro Monat', moneyField('rate', p ? curRate ?? 0 : 0))}
    ${field('Rate gilt ab', `<select name="from">${monthOptions(curEntry ? curEntry.from : (p ? m : (model.start || m)))}</select>`, 'Für eine neue Rate ab einem späteren Monat diesen Monat wählen – frühere Monate bleiben unverändert.')}
    ${field(`Stand zu Beginn (vor ${monthName(model.start)})`, moneyField('start', p ? p.start : 0))}
    ${field('Notiz', `<input name="note" value="${esc(p ? p.note : '')}" autocomplete="off">`)}
    ${p && (p.rates || []).length > 1 ? `<div class="grp">Raten-Verlauf</div>${histRows(p.rates)}` : ''}
  `, (f) => {
    const name = need(f.name.value.trim(), 'Bitte einen Namen eingeben');
    const rate = parseMoney(f.rate.value) || 0;
    const rates = upsertFrom(p ? p.rates : [], f.from.value, rate);
    change('pot', p ? p.id : uid('p'), {
      ...(p || {}), id: undefined, name, rates, start: parseMoney(f.start.value) || 0,
      note: f.note.value.trim(), order: p ? p.order : nextOrder(model.pot),
    });
  }, p ? { del: () => { change('pot', p.id, null, true); location.hash = '#/toepfe'; }, delAsk: `Topf „${p.name}“ löschen?` } : {});
}
function histRows(list) {
  return (list || []).slice().sort((a, b) => a.from.localeCompare(b.from)).map((e) => `<div class="line small"><span>ab ${monthName(e.from)}</span><span>${eur(e.v)}</span></div>`).join('');
}
function upsertFrom(list, from, v) {
  const out = (list || []).filter((e) => e.from !== from).map((e) => ({ ...e }));
  out.push({ from, v });
  return out.sort((a, b) => a.from.localeCompare(b.from));
}
const nextOrder = (arr) => arr.reduce((t, x) => Math.max(t, Number(x.order) || 0), 0) + 1;

// Fixkosten-Posten
function fixSheet(id) {
  const fx = id ? model.fix.find((x) => x.id === id) : null;
  const m = curMonth();
  const curAmt = fx ? C.valueAt(fx.amounts, m) : null;
  const curEntry = fx ? (fx.amounts || []).filter((e) => e.from <= m).sort((a, b) => b.from.localeCompare(a.from))[0] : null;
  const iv = fx ? Number(fx.interval) : 1;
  openSheet(fx ? 'Posten bearbeiten' : 'Neuer Posten', `
    ${field('Name', `<input name="name" value="${esc(fx ? fx.name : '')}" ${fx ? '' : 'autofocus'} autocomplete="off">`)}
    ${field('Kategorie', `<select name="cat">${model.categories.map((c) => `<option value="${esc(c.id)}" ${fx && fx.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
      <option value="" ${!fx || !model.categories.some((c) => c.id === fx.cat) ? 'selected' : ''}>Ohne Kategorie</option><option value="__new">+ Neue Kategorie…</option></select>`)}
    <div class="newcat" hidden>${field('Name der neuen Kategorie', '<input name="newcat" autocomplete="off">')}</div>
    ${field('Intervall', `<select name="interval">${[[1, 'monatlich'], [3, 'vierteljährlich'], [6, 'halbjährlich'], [12, 'jährlich'], [0, 'individuell (monatlich zurücklegen)']].map(([k, l]) => `<option value="${k}" ${iv === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
    <div class="due-wrap">${field('Abbuchung im', `<select name="due">${MONTHS.map((n, i) => `<option value="${i + 1}" ${Number(fx ? fx.due : 1) === i + 1 ? 'selected' : ''}>${n}</option>`).join('')}</select>`, 'Bei vierteljährlich/halbjährlich: einer der Abbuchungsmonate')}</div>
    ${field('Betrag', moneyField('amount', curAmt), 'Bei individuell: Betrag, der jeden Monat zurückgelegt wird')}
    ${field('Betrag gilt ab', `<select name="from">${monthOptions(curEntry ? curEntry.from : (fx ? m : (model.start || m)))}</select>`, 'Für einen neuen Betrag ab einem späteren Monat diesen Monat wählen – frühere Monate bleiben unverändert.')}
    ${field(`Stand Rücklage zu Beginn (vor ${monthName(model.start)})`, moneyField('start', fx ? fx.start : 0))}
    ${field('Läuft aus nach', `<select name="end">${monthOptions(fx ? fx.end : '', { allowEmpty: true })}</select>`, 'Leer lassen, wenn der Posten weiterläuft')}
    ${field('Notiz', `<input name="note" value="${esc(fx ? fx.note : '')}" autocomplete="off">`)}
    <label class="chk"><input type="checkbox" name="check" ${fx && fx.noCheck ? '' : 'checked'}> beim Kontoauszug prüfen, ob abgebucht</label>
    ${fx && (fx.amounts || []).length > 1 ? `<div class="grp">Betrags-Verlauf</div>${histRows(fx.amounts)}` : ''}
    <div class="preview"></div>
  `, (f) => {
    const name = need(f.name.value.trim(), 'Bitte einen Namen eingeben');
    const amount = need(parseMoney(f.amount.value), 'Bitte einen Betrag eingeben');
    const interval = Number(f.interval.value);
    let cat = f.cat.value;
    if (cat === '__new') {
      const nm = need(f.newcat.value.trim(), 'Bitte einen Namen für die neue Kategorie eingeben');
      cat = uid('c');
      setCats((l) => l.push({ id: cat, name: nm }));
    }
    change('fix', fx ? fx.id : uid('f'), {
      ...(fx || {}), id: undefined, cat, name, interval, due: interval > 1 ? Number(f.due.value) : null,
      amounts: upsertFrom(fx ? fx.amounts : [], f.from.value, amount),
      start: parseMoney(f.start.value) || 0, end: f.end.value || null, note: f.note.value.trim(), noCheck: !f.check.checked,
      order: fx ? fx.order : nextOrder(model.fix),
    });
  }, {
    del: fx ? () => { change('fix', fx.id, null, true); location.hash = '#/fixkosten'; } : null,
    delAsk: fx ? `„${fx.name}“ löschen? Besser: „Läuft aus nach“ setzen, dann bleiben frühere Monate richtig.` : '',
    preview: (f) => {
      const ivv = Number(f.interval.value);
      $('.due-wrap', f).hidden = !(ivv > 1);
      $('.newcat', f).hidden = f.cat.value !== '__new';
      const amt = parseMoney(f.amount.value) || 0;
      const rate = ivv > 0 ? amt / ivv : amt;
      return `<div class="pv"><span>Monatlich zurücklegen</span><b>${eur(rate)}</b></div>`;
    },
  });
}

// Passwörter, Personen
function pwSheet() {
  openSheet('Passwort ändern', `
    ${field('Bisheriges Passwort', '<input type="password" name="old" autocomplete="current-password">')}
    ${field('Neues Passwort', '<input type="password" name="pw" autocomplete="new-password">', 'Mindestens 6 Zeichen')}
  `, async (f) => {
    await api('POST', '/api/password', { old: f.old.value, password: f.pw.value });
    toast('Passwort geändert');
  });
}
function userAddSheet() {
  openSheet('Person hinzufügen', `
    ${field('Name', '<input name="name" autocomplete="off" autofocus>')}
    ${field('Passwort', '<input type="password" name="pw" autocomplete="new-password">', 'Mindestens 6 Zeichen')}
    <label class="chk"><input type="checkbox" name="admin"> darf verwalten (Personen, Import)</label>
  `, async (f) => {
    await api('POST', '/api/users', { name: f.name.value, password: f.pw.value, isAdmin: f.admin.checked });
    toast('Person angelegt');
    sync();
  });
}
function userPwSheet(id, name) {
  openSheet(`Passwort für ${name}`, field('Neues Passwort', '<input type="password" name="pw" autocomplete="new-password" autofocus>', 'Mindestens 6 Zeichen'), async (f) => {
    await api('POST', '/api/users/password', { id: Number(id), password: f.pw.value });
    toast('Passwort gesetzt');
  });
}
async function importFile(file) {
  if (!file) return;
  let data;
  try { data = JSON.parse(await file.text()); } catch { toast('Die Datei ist keine gültige Finanzen-Datei'); return; }
  if (data.app !== 'finanzen' || !Array.isArray(data.records)) { toast('Die Datei ist keine Finanzen-Datei'); return; }
  if (!confirm(`${data.records.length} Einträge importieren? Alle bisherigen Daten in der App werden ersetzt.`)) return;
  try {
    await flush();
    await api('POST', '/api/import', data);
    rev = 0;
    await sync();
    toast('Import fertig');
    location.hash = '#/monat';
  } catch (e) { toast(e.message); }
}

// ---------------------------------------------------------------- Klicks
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || !$('#main').contains(el)) return;
  const a = el.dataset.action;
  const m = curMonth();
  switch (a) {
    case 'month-prev': setMonth(C.addMonths(m, -1)); break;
    case 'month-next': setMonth(C.addMonths(m, 1)); break;
    case 'back': if (history.length > 1) history.back(); else location.hash = '#/monat'; break;
    case 'toggle-calc': setTimeout(() => { prefs.openCalc = el.open; savePrefs(); }, 0); break;
    case 'exp-new': expSheet(null); break;
    case 'exp-edit': expSheet(el.dataset.id); break;
    case 'book-new': bookSheet(el.dataset.id, el.dataset.type); break;
    case 'book-edit': bookSheet(null, null, el.dataset.id); break;
    case 'tg-new': tgSheet(null); break;
    case 'pot-sort': sortingPots = true; render(); break;
    case 'bank-nocheck': { const f = recs[el.dataset.id]; if (f) { change('fix', f.id, { ...f.data, noCheck: true }); toast('Wird nicht mehr geprüft (änderbar im Posten)'); } break; }
    case 'open-find': openFindSheet(el.dataset.id, el.dataset.m); break;
    case 'open-paid': case 'open-skip': {
      const items = { ...(settleRec().items || {}) };
      items[el.dataset.k] = a === 'open-paid' ? 'paid' : 'skip';
      setSettle({ items });
      toast(a === 'open-paid' ? 'Als bezahlt abgehakt' : 'Entfällt diesmal');
      break;
    }
    case 'open-late': {
      const res = bankState.results && bankState.results[Number(el.dataset.i)];
      const row = res && res.rows.find((r) => r.tx.fp === el.dataset.fp);
      if (row) { applyAction(res, row, 'fix', el.dataset.id, el.dataset.m, false); toast('Zugeordnet'); }
      break;
    }
    case 'bank-map': case 'bank-ist': case 'bank-assign': case 'bank-ok': case 'bank-ok-props': case 'bank-ok-in':
    case 'bank-ok-all': case 'bank-okfix': case 'bank-newamt': case 'bank-due': bankAction(a, el); break;
    case 'pot-sort-done': sortingPots = false; render(); break;
    case 'pot-move': {
      const ids = orderedPots().map((p) => p.id);
      const i = ids.indexOf(el.dataset.id);
      const j = i + Number(el.dataset.d);
      if (i >= 0 && j >= 0 && j < ids.length) { [ids[i], ids[j]] = [ids[j], ids[i]]; setUpref({ potOrder: ids }); }
      break;
    }
    case 'loan-new': loanSheet(null); break;
    case 'loan-edit': loanSheet(el.dataset.id); break;
    case 'bank-reset': if (confirm('Alle gelernten Zuordnungen löschen?')) saveBank({ rules: [] }); break;
    case 'stat-range': prefs.statRange = el.dataset.v; savePrefs(); render(); break;
    case 'cat-add': setCats((l) => l.push({ id: uid('c'), name: 'Neue Kategorie' })); break;
    case 'cat-up': setCats((l) => { const i = Number(el.dataset.i); if (i > 0) [l[i - 1], l[i]] = [l[i], l[i - 1]]; }); break;
    case 'cat-del': if (confirm('Kategorie löschen? Die Posten darin landen unter „Ohne Kategorie“.')) setCats((l) => l.splice(Number(el.dataset.i), 1)); break;
    case 'tg-edit': tgSheet(el.dataset.id); break;
    case 'pot-new': potSheet(null); break;
    case 'pot-edit': potSheet(el.dataset.id); break;
    case 'fix-new': fixSheet(null); break;
    case 'fix-edit': fixSheet(el.dataset.id); break;
    case 'inc-add': setIncomes((l) => l.push({ id: uid('i'), label: 'Einnahme', person: 'a', carry: false, def: 0 })); break;
    case 'inc-del': if (confirm('Diese Einnahmen-Zeile löschen? Eingetragene Beträge darin zählen dann nicht mehr.')) setIncomes((l) => l.splice(Number(el.dataset.i), 1)); break;
    case 'theme': prefs.theme = el.dataset.v; savePrefs(); applyTheme(); render(); break;
    case 'pw-change': pwSheet(); break;
    case 'user-add': userAddSheet(); break;
    case 'user-pw': userPwSheet(el.dataset.id, el.dataset.name); break;
    case 'logout': logout(); break;
    case 'changelog': showChangelog(true); break;
    default: break;
  }
});
// Ziehen zum Sortieren (Finger oder Maus)
document.addEventListener('pointerdown', (e) => {
  const h = e.target.closest('.sortrow .handle');
  if (!h) return;
  e.preventDefault();
  const row = h.closest('.sortrow');
  const list = row.parentElement;
  row.classList.add('dragging');
  let lastY = e.clientY;
  let raf = null;
  const place = () => {
    const rows = [...list.querySelectorAll('.sortrow:not(.dragging)')];
    const after = rows.find((r) => { const bx = r.getBoundingClientRect(); return lastY < bx.top + bx.height / 2; });
    if (after) { if (row.nextElementSibling !== after) list.insertBefore(row, after); } else if (list.lastElementChild !== row) list.appendChild(row);
  };
  const tick = () => {
    // am oberen/unteren Rand automatisch mitscrollen
    const edge = 110;
    if (lastY < edge + 60) window.scrollBy(0, -10);
    else if (lastY > window.innerHeight - edge) window.scrollBy(0, 10);
    place();
    raf = requestAnimationFrame(tick);
  };
  const move = (ev) => { lastY = ev.clientY; ev.preventDefault(); };
  const up = () => {
    cancelAnimationFrame(raf);
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', up);
    document.removeEventListener('pointercancel', up);
    row.classList.remove('dragging');
    const ids = [...list.querySelectorAll('.sortrow')].map((r) => r.dataset.id);
    setUpref({ potOrder: ids });
  };
  document.addEventListener('pointermove', move, { passive: false });
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', up);
  raf = requestAnimationFrame(tick);
});
document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (d && d.classList && d.classList.contains('acc') && d.dataset.acckey) {
    bankState.closed = bankState.closed || {};
    bankState.closed[d.dataset.acckey] = !d.open;
  }
}, true);
window.addEventListener('hashchange', () => {
  sortingPots = false; closeSheet(); render(); $('#main').scrollTop = 0; window.scrollTo(0, 0); });

// ---------------------------------------------------------------- Kleinkram
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
function applyTheme() {
  const t = prefs.theme;
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
  const dark = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('meta[name="theme-color"]').content = dark ? '#15181b' : '#f4f5f1';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

let changelogShown = false;
function checkChangelog() {
  if (changelogShown || !me) return;
  if (cmpVersion(CHANGELOG[0].version, me.seenVersion) <= 0) return;
  changelogShown = true;
  setTimeout(() => showChangelog(false), 400);
}
function showChangelog(all) {
  const entries = all ? CHANGELOG : CHANGELOG.filter((e) => cmpVersion(e.version, me.seenVersion) > 0);
  openSheet('Was ist neu?', entries.map((e) => `<div class="cl"><div class="grp">${esc(e.title)} · ${esc(e.version)}</div>
    ${e.items.map(([i, t]) => `<div class="cl-item"><span>${i}</span><span>${esc(t)}</span></div>`).join('')}</div>`).join(''), () => {
    me.seenVersion = CHANGELOG[0].version;
    saveJSON('fin.me', me);
    api('POST', '/api/seen', { version: CHANGELOG[0].version }).catch(() => {});
  }, { saveLabel: 'Alles klar' });
}

// ---------------------------------------------------------------- Anmeldung
function showAuth(mode, offline = false) {
  authed = false;
  const main = $('#main');
  main.dataset.page = '';
  main.innerHTML = `<div class="auth">
    <div class="brand big">€</div>
    <h1>Finanzen</h1>
    <p class="muted">${mode === 'setup' ? 'Erste Einrichtung: Verwalter-Konto anlegen.' : 'Bitte anmelden.'}</p>
    ${offline ? '<p class="note">Keine Verbindung zum Server.</p>' : ''}
    <form class="card" id="authform">
      ${field('Name', '<input name="name" autocomplete="username" required>')}
      ${field('Passwort', `<input type="password" name="password" autocomplete="${mode === 'setup' ? 'new-password' : 'current-password'}" required>`)}
      <p class="err" hidden></p>
      <button class="btn primary wide" type="submit">${mode === 'setup' ? 'Konto anlegen' : 'Anmelden'}</button>
    </form>
  </div>`;
  const form = $('#authform');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('.err', form);
    try {
      const r = await api('POST', mode === 'setup' ? '/api/setup' : '/api/login', { name: form.name.value, password: form.password.value });
      startApp(r.user);
    } catch (ex) { err.textContent = ex.message; err.hidden = false; }
  });
}
function startApp(user) {
  me = user;
  saveJSON('fin.me', me);
  loadUserData();
  authed = true;
  rebuild();
  render();
  connectEvents();
  sync();
}
async function logout() {
  try { await api('POST', '/api/logout'); } catch { /* egal */ }
  if (es) es.close();
  localStorage.removeItem('fin.me');
  localStorage.removeItem('fin.data');
  localStorage.removeItem('fin.outbox');
  me = null; recs = {}; outbox = []; rev = 0;
  location.hash = '#/monat';
  showAuth('login');
}

// ---------------------------------------------------------------- Updates der App
const bootedAt = Date.now();
let appVersion = '';
function setupUpdates() {
  if (!('serviceWorker' in navigator)) return;
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    const busy = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (Date.now() - bootedAt < 5000 && !busy && !outbox.length) { reloading = true; location.reload(); return; }
    showUpdateToast();
  });
  navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then((reg) => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    setInterval(check, 30 * 60 * 1000);
  }).catch(() => {});
}
function showUpdateToast() {
  const t = $('#toast');
  clearTimeout(toastTimer);
  t.innerHTML = '<span>Neue Version verfügbar</span><button>Jetzt laden</button>';
  t.classList.add('show', 'sticky');
  t.querySelector('button').onclick = () => location.reload();
}

async function boot() {
  applyTheme();
  setupUpdates();
  const saved = loadJSON('fin.me', null);
  if (saved) {
    // Sofort mit den gespeicherten Daten starten – auch ohne Netz
    me = saved;
    loadUserData();
    authed = true;
    rebuild();
    render();
    try {
      const s = await api('GET', '/api/status');
      appVersion = s.version ? `${s.version} · ${s.build}` : '';
      if (!s.user) { authed = false; showAuth(s.setup ? 'setup' : 'login'); return; }
      if (s.user.id !== me.id) { startApp(s.user); return; }
      me = s.user;
      saveJSON('fin.me', me);
      setOnline(true);
    } catch {
      setOnline(false);
    }
    connectEvents();
    sync();
    return;
  }
  try {
    const s = await api('GET', '/api/status');
    appVersion = s.version ? `${s.version} · ${s.build}` : '';
    if (s.user) startApp(s.user);
    else showAuth(s.setup ? 'setup' : 'login');
  } catch {
    showAuth('login', true);
  }
}
boot();
