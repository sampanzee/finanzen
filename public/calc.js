/* Finanzen – Rechenlogik (wird von der App und von den Tests benutzt). */
(function (root) {
  'use strict';

  // Monate als „JJJJ-MM“; intern als fortlaufende Zahl gerechnet
  const idx = (s) => { const [y, m] = String(s).split('-').map(Number); return y * 12 + (m - 1); };
  const ymOf = (i) => `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`;
  const addMonths = (s, n) => ymOf(idx(s) + n);
  const calMonth = (s) => (idx(s) % 12) + 1;
  const isYm = (s) => typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
  const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
  const has = (v) => v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v));

  // Wert aus einer Verlaufsliste [{from, v}], der in Monat s gilt
  function valueAt(list, s) {
    let best = null;
    for (const e of list || []) {
      if (!isYm(e.from) || e.from > s) continue;
      if (!best || e.from >= best.from) best = e;
    }
    return best ? num(best.v) : null;
  }

  // Fixkosten-Posten: Rate, Fälligkeit und Abbuchung in einem Monat
  // interval: 1 monatlich, 3 vierteljährlich, 6 halbjährlich, 12 jährlich, 0 individuell
  function fixInfo(item, s) {
    const amount = valueAt(item.amounts, s);
    if (amount === null || (isYm(item.end) && s > item.end)) return { rate: 0, due: false, amount: 0 };
    const iv = Number(item.interval) || 0;
    if (iv <= 0) return { rate: amount, due: false, amount };
    const cm = calMonth(s);
    const d = Number(item.due) || 12;
    const due = iv === 1 || (((cm - d) % iv) + iv) % iv === 0;
    return { rate: amount / iv, due, amount };
  }
  function potRate(pot, s) {
    if (isYm(pot.end) && s > pot.end) return 0;
    return valueAt(pot.rates, s) || 0;
  }
  // Buchung: Entnahme minus, Einzahlung plus, Korrektur wie eingegeben
  function bookDelta(b) {
    const a = num(b.amount);
    if (b.type === 'out') return -Math.abs(a);
    if (b.type === 'in') return Math.abs(a);
    return a;
  }

  const C_delta = (b) => bookDelta(b);

  // ---------------- Kredite: Tilgungsplan ab dem bekannten Stand
  // loan: { rest, restDate, zins, rate, zbEnd, tilgFrei, anschlussZins, anschlussRate, plan: { yearly, once, onceMonth } }
  function loanSchedule(loan, withPlan) {
    const rows = [];
    let bal = num(loan.rest);
    const startM = isYm(loan.restDate) ? loan.restDate : null;
    const res = { rows, endMonth: null, totalInterest: 0, totalSonder: 0, restAtZb: null, neverEnds: false, yearly: [] };
    if (!startM || bal <= 0) { res.endMonth = startM; return res; }
    const zb = isYm(loan.zbEnd) ? loan.zbEnd : null;
    const tf = isYm(loan.tilgFrei) ? loan.tilgFrei : null;
    const z1 = num(loan.zins) / 100 / 12;
    const z2 = (has(loan.anschlussZins) ? num(loan.anschlussZins) : num(loan.zins)) / 100 / 12;
    const plan = (withPlan && loan.plan) || {};
    const yearly = num(plan.yearly);
    const once = num(plan.once);
    const onceM = isYm(plan.onceMonth) ? plan.onceMonth : null;
    if (zb && zb <= startM) res.restAtZb = bal;
    let i = idx(startM);
    const limit = i + 12 * 60;
    while (bal > 0.005 && i < limit) {
      i += 1;
      const m = ymOf(i);
      const after = zb && m > zb;
      const r = after ? z2 : z1;
      const interest = Math.round(bal * r * 100) / 100;
      let pay;
      if (tf && m <= tf) pay = interest;
      else if (after && has(loan.anschlussRate) && num(loan.anschlussRate) > 0) pay = num(loan.anschlussRate);
      else pay = num(loan.rate);
      let tilg = Math.min(Math.max(pay - interest, 0), bal);
      bal = Math.round((bal - tilg) * 100) / 100;
      let sonder = 0;
      if (yearly > 0 && calMonth(m) === 12) sonder += yearly;
      if (once > 0 && onceM === m) sonder += once;
      sonder = Math.min(sonder, bal);
      bal = Math.round((bal - sonder) * 100) / 100;
      rows.push({ m, interest, tilg, sonder, pay: interest + tilg, bal });
      res.totalInterest += interest;
      res.totalSonder += sonder;
      if (zb && m === zb) res.restAtZb = bal;
      if (!(tf && m <= tf) && pay <= interest && bal > 0) { res.neverEnds = true; break; }
    }
    if (bal > 0.005) res.neverEnds = true;
    res.endMonth = res.neverEnds ? null : (rows.length ? rows[rows.length - 1].m : startM);
    const by = new Map();
    for (const row of rows) {
      const y = row.m.slice(0, 4);
      const e = by.get(y) || { y, interest: 0, tilg: 0, sonder: 0, rest: 0 };
      e.interest += row.interest; e.tilg += row.tilg; e.sonder += row.sonder; e.rest = row.bal;
      by.set(y, e);
    }
    res.yearly = [...by.values()];
    return res;
  }
  // Restschuld in einem Monat laut Plan
  function loanBalanceAt(loan, sched, m) {
    if (!isYm(loan.restDate) || m <= loan.restDate) return num(loan.rest);
    let bal = num(loan.rest);
    for (const r of sched.rows) { if (r.m > m) break; bal = r.bal; }
    if (sched.endMonth && m > sched.endMonth) return 0;
    return bal;
  }
  function createModel(records) {
    const by = { fix: [], pot: [], month: {}, exp: [], book: [], loan: [] };
    let settings = null;
    for (const r of records) {
      if (!r || !r.data) continue;
      const d = { ...r.data, id: r.id };
      if (r.kind === 'settings') settings = d;
      else if (r.kind === 'month') { if (isYm(d.month)) by.month[d.month] = d; }
      else if (by[r.kind]) by[r.kind].push(d);
    }
    const sortFn = (a, b) => (num(a.order) - num(b.order)) || String(a.name || '').localeCompare(String(b.name || ''), 'de');
    by.fix.sort(sortFn);
    by.pot.sort(sortFn);
    const s = settings || {};
    const start = isYm(s.start) ? s.start : null;
    const incomes = Array.isArray(s.incomes) ? s.incomes : [];
    const persons = { a: (s.persons && s.persons.a) || 'Person 1', b: (s.persons && s.persons.b) || 'Person 2' };

    // Buchungen je Ziel und Monat
    const bookIdx = new Map();
    for (const b of by.book) {
      if (!isYm(b.month) || !b.target) continue;
      const key = `${b.target}|${b.month}`;
      bookIdx.set(key, (bookIdx.get(key) || 0) + bookDelta(b));
    }
    const booked = (id, m) => bookIdx.get(`${id}|${m}`) || 0;

    // Kontostand-Verläufe (Stand am Monatsende), zwischengespeichert
    const series = new Map();
    function balance(item, kind, s2) {
      if (!start || s2 < start) return num(item.start);
      let ser = series.get(item.id);
      if (!ser) { ser = { upto: idx(start) - 1, vals: [], bal: num(item.start) }; series.set(item.id, ser); }
      while (ser.upto < idx(s2)) {
        ser.upto += 1;
        const m = ymOf(ser.upto);
        if (kind === 'fix') {
          const f = fixInfo(item, m);
          ser.bal += f.rate - (f.due ? f.amount : 0);
        } else {
          ser.bal += potRate(item, m);
        }
        ser.bal += booked(item.id, m);
        ser.vals.push(ser.bal);
      }
      return ser.vals[idx(s2) - idx(start)];
    }

    // Tagesgeld: Startbetrag + Verschiebungen (Buchungen mit Ziel „tagesgeld“)
    const TG = 'tagesgeld';
    const tgStart = has(s.tgStart) ? num(s.tgStart) : by.pot.reduce((t, p) => t + num(p.tr), 0);
    function tgBalance(s2) {
      if (!start || s2 < start) return tgStart;
      let bal = tgStart;
      for (let i = idx(start); i <= idx(s2); i++) bal += booked(TG, ymOf(i));
      return bal;
    }

    // Einnahmen: eigener Wert, sonst (bei „läuft weiter“) Wert vom Vormonat
    function incomeOwn(line, m) {
      const rec = by.month[m];
      const v = rec && rec.inc ? rec.inc[line.id] : undefined;
      return has(v) ? num(v) : null;
    }
    function income(line, m) {
      const own = incomeOwn(line, m);
      if (own !== null) return { value: own, carried: false };
      if (!line.carry) return { value: 0, carried: false };
      let i = idx(m);
      const lo = start ? idx(start) : i;
      while (i > lo) {
        i -= 1;
        const v = incomeOwn(line, ymOf(i));
        if (v !== null) return { value: v, carried: true };
      }
      return { value: num(line.def), carried: true };
    }
    function hhOf(m) {
      const own = (rec) => (rec && has(rec.hh) ? num(rec.hh) : null);
      const o = own(by.month[m]);
      if (o !== null) return { value: o, carried: false };
      let i = idx(m);
      const lo = start ? idx(start) : i;
      while (i > lo) {
        i -= 1;
        const v = own(by.month[ymOf(i)]);
        if (v !== null) return { value: v, carried: true };
      }
      return { value: num(s.hhDefault), carried: true };
    }

    function month(m) {
      const inc = incomes.map((line) => ({ line, ...income(line, m) }));
      const incA = inc.filter((x) => x.line.person === 'a').reduce((t, x) => t + x.value, 0);
      const incB = inc.filter((x) => x.line.person === 'b').reduce((t, x) => t + x.value, 0);
      const salaryIn = inc.some((x) => !x.line.carry && !x.carried && x.value > 0);
      const fixItems = by.fix.map((it) => ({ item: it, ...fixInfo(it, m) }));
      const fix = fixItems.reduce((t, x) => t + x.rate, 0);
      const spar = by.pot.reduce((t, p) => t + potRate(p, m), 0);
      const potIds = new Set(by.pot.map((p) => p.id));
      const fixIds = new Set(by.fix.map((p) => p.id));
      const ins = by.book.filter((b) => b.month === m && b.type === 'in');
      const extraSpar = ins.filter((b) => potIds.has(b.target)).reduce((t, b) => t + Math.abs(num(b.amount)), 0);
      const extraFix = ins.filter((b) => fixIds.has(b.target)).reduce((t, b) => t + Math.abs(num(b.amount)), 0);
      const hh = hhOf(m);
      const exps = by.exp.filter((e) => e.month === m);
      const auslA = exps.filter((e) => e.person === 'a').reduce((t, e) => t + num(e.amount), 0);
      const auslB = exps.filter((e) => e.person === 'b').reduce((t, e) => t + num(e.amount), 0);
      const total = incA + incB;
      const rest = total - fix - extraFix - spar - extraSpar - hh.value - auslA - auslB;
      const tg = rest / 2;
      const ausgleich = incB - auslB - tg; // positiv: B überweist an A
      const sollH = by.fix.reduce((t, it) => t + balance(it, 'fix', m), 0);
      const potsBal = by.pot.reduce((t, p) => t + balance(p, 'pot', m), 0);
      const tagesgeld = tgBalance(m);
      const rec = by.month[m] || {};
      return {
        m, inc, incA, incB, total, salaryIn,
        fix, extraFix, spar, extraSpar, hh: hh.value, hhCarried: hh.carried,
        exps, auslA, auslB, rest, tg, ausgleich,
        toHaushalt: fix + extraFix, toSpar: spar + extraSpar,
        aKeeps: tg + auslA,
        dues: fixItems.filter((x) => x.due && Number(x.item.interval) > 1),
        sollH, potsBal, tagesgeld, sollS: potsBal - tagesgeld,
        istH: has(rec.istH) ? num(rec.istH) : null, istS: has(rec.istS) ? num(rec.istS) : null,
      };
    }

    // ---------------- Auswertung
    const cats = Array.isArray(s.categories) ? s.categories : [];
    const catName = (id) => { const c = cats.find((x) => x.id === id); return c ? c.name : 'Ohne Kategorie'; };
    const salaryOf = (r, p) => r.inc.filter((x) => x.line.person === p && !x.line.carry).reduce((t, x) => t + x.value, 0);
    function analyze(from, to) {
      const rows = [];
      for (let i = idx(from); i <= idx(to); i++) {
        const m = ymOf(i);
        if (!start || m < start) { rows.push({ m, active: false, real: false }); continue; }
        const r = month(m);
        rows.push({ m, active: true, real: r.salaryIn, r, salA: salaryOf(r, 'a'), salB: salaryOf(r, 'b') });
      }
      const real = rows.filter((x) => x.real);
      const sum = (arr, f) => arr.reduce((t, x) => t + f(x), 0);
      const dist = {
        fix: sum(real, (x) => x.r.fix + x.r.extraFix),
        spar: sum(real, (x) => x.r.spar + x.r.extraSpar),
        hh: sum(real, (x) => x.r.hh),
        ausl: sum(real, (x) => x.r.auslA + x.r.auslB),
        tg: sum(real, (x) => x.r.tg * 2),
        income: sum(real, (x) => x.r.total),
      };
      const active = rows.filter((x) => x.active);
      const catMap = new Map();
      const itemCost = [];
      for (const it of by.fix) {
        const c = sum(active, (x) => fixInfo(it, x.m).rate);
        if (c <= 0) continue;
        itemCost.push({ item: it, cost: c });
        const k = it.cat && cats.some((x) => x.id === it.cat) ? it.cat : '';
        catMap.set(k, (catMap.get(k) || 0) + c);
      }
      const catCost = [...catMap.entries()].map(([id, cost]) => ({ id, name: catName(id), cost }))
        .sort((a, b) => b.cost - a.cost);
      itemCost.sort((a, b) => b.cost - a.cost);
      const ms = new Set(active.map((x) => x.m));
      const withdrawals = [];
      for (const pt of [...by.pot, ...by.fix]) {
        const out = by.book.filter((b) => b.target === pt.id && ms.has(b.month) && C_delta(b) < 0)
          .reduce((t, b) => t - C_delta(b), 0);
        if (out > 0) withdrawals.push({ item: pt, out });
      }
      withdrawals.sort((a, b) => b.out - a.out);
      const wealth = active.map((x) => ({ m: x.m, pots: by.pot.reduce((t, p) => t + balance(p, 'pot', x.m), 0), tg: tgBalance(x.m) }));
      return {
        rows, real, dist, catCost, itemCost, withdrawals, wealth,
        salA: sum(real, (x) => x.salA), salB: sum(real, (x) => x.salB),
        incA: sum(real, (x) => x.r.incA), incB: sum(real, (x) => x.r.incB),
        tgSum: sum(real, (x) => x.r.tg),
      };
    }

    const loans = by.loan.slice().sort((a, b2) => (num(a.order) - num(b2.order)) || String(a.name || '').localeCompare(String(b2.name || ''), 'de'));
    return {
      loans,
      categories: cats, catName, analyze, salaryOf,
      settings: s, start, persons, incomes, fix: by.fix, pot: by.pot, months: by.month, exp: by.exp, book: by.book,
      balance, month, fixInfo, potRate, tgBalance, tgStart, TG,
      tgMigrated: has(s.tgStart),
      bookingsFor: (id) => by.book.filter((b) => b.target === id),
    };
  }

  const api = { idx, ymOf, addMonths, calMonth, isYm, valueAt, fixInfo, potRate, bookDelta, createModel, loanSchedule, loanBalanceAt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinCalc = api;
}(typeof self !== 'undefined' ? self : this));
