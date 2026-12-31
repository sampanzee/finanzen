/* Finanzen – Kontoauszüge lesen und abgleichen (läuft komplett auf dem Gerät). */
(function (root) {
  'use strict';

  const norm = (s) => String(s || '').toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const money = (sign, s) => {
    const n = Number(String(s).replace(/\./g, '').replace(',', '.'));
    return Math.round((sign === '-' ? -n : n) * 100) / 100;
  };
  // kurzer Fingerabdruck einer Buchung (es wird kein Text gespeichert)
  function fp(parts) {
    let h = 0x811c9dc5;
    const s = parts.join('|');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  }

  // ---------------- PDF → Textzeilen (pdf.js wird übergeben)
  async function pdfLines(pdfjs, data) {
    const doc = await pdfjs.getDocument({ data, isEvalSupported: false }).promise;
    const pages = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const tc = await (await doc.getPage(p)).getTextContent();
      const rows = new Map();
      for (const it of tc.items) {
        if (!it.str || !it.str.trim()) continue;
        const y = Math.round(it.transform[5]);
        let key = y;
        for (const k of rows.keys()) if (Math.abs(k - y) <= 1) { key = k; break; }
        const r = rows.get(key) || [];
        r.push([it.transform[4], it.str.trim()]);
        rows.set(key, r);
      }
      pages.push([...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, r]) => r.sort((a, b) => a[0] - b[0]).map((x) => x[1]).join(' | ')));
    }
    return pages;
  }

  // ---------------- C24-Kontoauszug zerlegen
  const FOOT = [/^\d\d\/\d{4}( \||$)/, /C24 Bank GmbH/, /Neue Mainzer Stra/, /Ust\.-ID/, /Seite \d+ von \d+/];
  function parseStatement(pages) {
    const first = pages[0] || [];
    const all = pages.flat();
    const ibanIdx = first.findIndex((l) => /^IBAN:/.test(l));
    const account = ibanIdx >= 2 ? first[ibanIdx - 2].split(' | ')[0] : '';
    const accountKind = ibanIdx >= 1 ? first[ibanIdx - 1].split(' | ')[0] : '';
    const mm = all.join('\n').match(/Kontoauszug (\d\d)\/(\d{4})/);
    const month = mm ? `${mm[2]}-${mm[1]}` : null;
    const saldo = (label) => {
      const l = all.find((x) => x.startsWith(`${label} |`));
      if (!l) return null;
      const m = l.replace(/\| ([+-]) \| /, '| $1').match(/\| ([+-]?)\s?([\d.]+,\d\d) €/);
      return m ? money(m[1] || '+', m[2]) : null;
    };
    const txs = [];
    for (const page of pages) {
      let inTable = false;
      let cur = null;
      for (const raw of page) {
        const l = raw.replace(/\| ([+-]) \| /, '| $1');
        if (/^Buchung \| Valuta/.test(l)) { inTable = true; continue; }
        if (/^Zusammenfassung/.test(l)) { inTable = false; cur = null; continue; }
        if (!inTable || FOOT.some((re) => re.test(l))) continue;
        const m = l.match(/^(\d\d)\.(\d\d)\. \| (\d\d)\.(\d\d)\. \| (.+?) \| ([+-])([\d.]+,\d\d) €$/);
        if (m) {
          let year = month ? Number(month.slice(0, 4)) : new Date().getFullYear();
          if (month && Number(m[2]) > Number(month.slice(5)) + 6) year -= 1; // Buchung aus dem Vorjahr (Januar-Auszug)
          cur = { date: `${year}-${m[2]}-${m[1]}`, day: Number(m[1]), type: m[5], amount: money(m[6], m[7]), who: '', purpose: [] };
          txs.push(cur);
          continue;
        }
        if (!cur || /^IBAN:/.test(l)) continue;
        if (!cur.who) cur.who = l.replace(/ \| /g, ' ');
        else cur.purpose.push(l.replace(/ \| /g, ' '));
      }
    }
    for (const t of txs) {
      t.purpose = t.purpose.join(' ');
      t.fp = fp([account, t.date, t.amount, norm(t.who), norm(t.purpose).slice(0, 40)]);
    }
    return { account, accountKind, month, start: saldo('Startsaldo'), end: saldo('Endsaldo'), txs };
  }

  // ---------------- Zuordnung
  const STOP = new Set(['und', 'der', 'die', 'das', 'fuer', 'von', 'mit', 'gmbh', 'ag', 'nr', 'kd', 'rnr', 'ref', 'kto', 'de', 'ihr', 'einkauf', 'bei', 'rate', 'lfd', 'beitrag',
    'versicherung', 'versicherungen', 'vers', 'lebensversicherung', 'lebensversicherungsverein', 'allgemeine', 'gebuehr', 'gebuehren', 'abschlag', 'unterricht', 'verein', 'europe', 'europa', 'deutschland', 'payments', 'ueberweisung', 'lastschrift']);
  function tokens(s) { return norm(s).split(' ').filter((w) => w.length >= 3 && !/^\d+$/.test(w) && !STOP.has(w)); }
  // ähnliche Wörter (gemeinsamer Anfang ab 5 Buchstaben oder enthalten)
  function wordHit(a, b) {
    if (a === b) return true;
    if (a.length < 4 || b.length < 4) return a === b;
    if (a.includes(b) || b.includes(a)) return Math.min(a.length, b.length) >= 5;
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return i >= 5;
  }
  // common: Wörter, die in mehreren Posten-/Topfnamen vorkommen (z. B. „Kinder“) – zählen nicht allein
  function nameScore(name, text, extraStop, common) {
    const nt = tokens(name).filter((w) => !(extraStop && extraStop.has(w)));
    const tt = tokens(text);
    const flat = norm(text).replace(/ /g, '');
    let hit = 0;
    let strong = false;
    for (const w of nt) {
      if (tt.some((t) => wordHit(w, t)) || (w.length >= 6 && flat.includes(w))) { hit++; if ((w.length >= 4 || nt.length === 1) && !(common && common.has(w))) strong = true; }
    }
    return nt.length && strong ? Math.max(0.5, hit / nt.length) : 0;
  }
  // erstes aussagekräftiges Wort aus dem Verwendungszweck (für genauere Regeln)
  function whatWord(purpose) {
    const t = norm(purpose).split(' ').find((w) => /^[a-z]{2,}$/.test(w) && !STOP.has(w) && !['amzn', 'mktp', 'pp'].includes(w));
    return t || '';
  }
  function ruleScore(rule, tx) {
    const who = norm(tx.who);
    const pur = norm(tx.purpose);
    if (!rule.who || !who.includes(rule.who)) return 0;
    if (rule.what) return pur.split(' ').includes(rule.what) || pur.includes(rule.what) ? 3 : 0.5;
    return 2;
  }

  const api = { norm, fp, pdfLines, parseStatement, tokens, nameScore, whatWord, ruleScore, money };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinBank = api;
}(typeof self !== 'undefined' ? self : this));
