/* Finanzen – App */
'use strict';
const C = window.FinCalc;

// ---------------------------------------------------------------- Was ist neu
const CHANGELOG = [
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
function migrate() {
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
      case 'einstellungen': html = viewSettings(); break;
      default: html = viewMonth();
    }
  }
  const tab = { topf: 'toepfe', einstellungen: '' }[r.page] ?? r.page;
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
          <div><span>− Auslagen ${b} (behält sie)</span><span>${eur(r.auslB)}</span></div>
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
  const pots = model.pot;
  const sum = pots.reduce((t, p) => t + model.balance(p, 'pot', m), 0);
  const rl = model.fix.filter((f) => Number(f.interval) !== 1);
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
      <div class="h2row"><h2>Spartöpfe</h2><button class="btn small" data-action="pot-new">${ICON.plus}Topf</button></div>
      ${pots.map((p) => {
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
      ${rl.map((f) => {
        const bal = model.balance(f, 'fix', m);
        return `<a class="pot" href="#/topf/${esc(f.id)}">
          <div><b>${esc(f.name)}</b><small>${esc(fixSub(f, m))}</small></div>
          <b class="${bal < -0.005 ? 'neg' : ''}">${eur(bal)}</b></a>`;
      }).join('') || '<p class="muted small">Keine.</p>'}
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
    <p class="note">Was ihr für den Haushalt aus eigener Tasche bezahlt habt. Wird bei der Abrechnung von ${monthName(m)} ausgeglichen.</p>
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
  return `${header('Fixkosten', { month: true })}
  <div class="content">
    <section class="card hero small">
      <div class="hero-label">Monatlich aufs Haushaltskonto</div>
      <div class="hero-value">${eur(r.fix)}</div>
      <div class="hero-sub">Soll-Kontostand Ende ${MONTHS[C.calMonth(m) - 1]}: ${eur(r.sollH)}</div>
    </section>
    <section class="card">
      <div class="h2row"><h2>Posten</h2><button class="btn small" data-action="fix-new">${ICON.plus}Posten</button></div>
      ${model.fix.map((f) => {
        const info = model.fixInfo(f, m);
        return `<button class="pot tap" data-action="fix-edit" data-id="${esc(f.id)}">
          <div><b>${esc(f.name)}</b><small>${esc(fixSub(f, m))}</small></div>
          <span class="right"><b>${eur(info.rate)}</b><small>pro Monat</small></span></button>`;
      }).join('') || '<p class="muted small">Noch keine Fixkosten.</p>'}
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
      <label class="field"><span>Wer zahlt alles (Fixkosten, Sparen, Haushaltsgeld)</span>
        <input data-set="pa" value="${esc(model.persons.a)}" autocomplete="off"></label>
      <label class="field"><span>Wer gleicht aus</span>
        <input data-set="pb" value="${esc(model.persons.b)}" autocomplete="off"></label>
      <label class="field"><span>Startmonat (ab hier wird gerechnet)</span>
        <input type="month" data-set="start" value="${esc(s.start || '')}"></label>
      <label class="field"><span>Auf Tagesgeld zu Beginn (vor dem Startmonat)</span>
        <input class="money" inputmode="decimal" data-set="tg" value="${esc(plain(model.tgStart))}"></label>
      <label class="field"><span>Haushaltsgeld (Standard)</span>
        <input class="money" inputmode="decimal" data-set="hh" value="${esc(plain(s.hhDefault))}"></label>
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
function setIncomes(fn) {
  const list = (S().incomes || []).map((x) => ({ ...x }));
  fn(list);
  saveSettings({ incomes: list });
}

document.addEventListener('change', (e) => {
  const t = e.target;
  if (!$('#main').contains(t)) return;
  const d = t.dataset;
  if (d.action === 'month-pick') { if (C.isYm(t.value)) setMonth(t.value); return; }
  if (d.action === 'import') { importFile(t.files && t.files[0]); t.value = ''; return; }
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
    } else if (d.set === 'tg') {
      saveSettings({ tgStart: parseMoney(t.value) || 0 });
    } else if (d.set === 'hh') {
      saveSettings({ hhDefault: parseMoney(t.value) || 0 });
    }
    void s;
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
    ${field('Intervall', `<select name="interval">${[[1, 'monatlich'], [3, 'vierteljährlich'], [6, 'halbjährlich'], [12, 'jährlich'], [0, 'individuell (monatlich zurücklegen)']].map(([k, l]) => `<option value="${k}" ${iv === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
    <div class="due-wrap">${field('Abbuchung im', `<select name="due">${MONTHS.map((n, i) => `<option value="${i + 1}" ${Number(fx ? fx.due : 1) === i + 1 ? 'selected' : ''}>${n}</option>`).join('')}</select>`, 'Bei vierteljährlich/halbjährlich: einer der Abbuchungsmonate')}</div>
    ${field('Betrag', moneyField('amount', curAmt), 'Bei individuell: Betrag, der jeden Monat zurückgelegt wird')}
    ${field('Betrag gilt ab', `<select name="from">${monthOptions(curEntry ? curEntry.from : (fx ? m : (model.start || m)))}</select>`, 'Für einen neuen Betrag ab einem späteren Monat diesen Monat wählen – frühere Monate bleiben unverändert.')}
    ${field(`Stand Rücklage zu Beginn (vor ${monthName(model.start)})`, moneyField('start', fx ? fx.start : 0))}
    ${field('Läuft aus nach', `<select name="end">${monthOptions(fx ? fx.end : '', { allowEmpty: true })}</select>`, 'Leer lassen, wenn der Posten weiterläuft')}
    ${field('Notiz', `<input name="note" value="${esc(fx ? fx.note : '')}" autocomplete="off">`)}
    ${fx && (fx.amounts || []).length > 1 ? `<div class="grp">Betrags-Verlauf</div>${histRows(fx.amounts)}` : ''}
    <div class="preview"></div>
  `, (f) => {
    const name = need(f.name.value.trim(), 'Bitte einen Namen eingeben');
    const amount = need(parseMoney(f.amount.value), 'Bitte einen Betrag eingeben');
    const interval = Number(f.interval.value);
    change('fix', fx ? fx.id : uid('f'), {
      ...(fx || {}), id: undefined, name, interval, due: interval > 1 ? Number(f.due.value) : null,
      amounts: upsertFrom(fx ? fx.amounts : [], f.from.value, amount),
      start: parseMoney(f.start.value) || 0, end: f.end.value || null, note: f.note.value.trim(),
      order: fx ? fx.order : nextOrder(model.fix),
    });
  }, {
    del: fx ? () => { change('fix', fx.id, null, true); location.hash = '#/fixkosten'; } : null,
    delAsk: fx ? `„${fx.name}“ löschen? Besser: „Läuft aus nach“ setzen, dann bleiben frühere Monate richtig.` : '',
    preview: (f) => {
      const ivv = Number(f.interval.value);
      $('.due-wrap', f).hidden = !(ivv > 1);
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
window.addEventListener('hashchange', () => { closeSheet(); render(); $('#main').scrollTop = 0; window.scrollTo(0, 0); });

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
