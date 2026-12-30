'use strict';
/*
 * Finanzen – Haushaltsplanung für die Familie.
 * Läuft ohne externe Pakete: Node.js + eingebaute SQLite-Datenbank.
 * Der Server speichert nur Datensätze; gerechnet wird in der App.
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
const PUBLIC_DIR = path.join(__dirname, 'public');
const COOKIE = 'fin_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 365; // 1 Jahr angemeldet bleiben
const PKG_VERSION = (() => { try { return require('./package.json').version; } catch { return '0'; } })();
// Fingerabdruck aller App-Dateien: ändert sich bei jedem Update automatisch
const BUILD = (() => {
  const h = crypto.createHash('sha256');
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir).sort()) {
      const f = path.join(dir, name);
      if (fs.statSync(f).isDirectory()) walk(f);
      else { h.update(name); h.update(fs.readFileSync(f)); }
    }
  };
  try { walk(PUBLIC_DIR); } catch { /* egal */ }
  return h.digest('hex').slice(0, 10);
})();
const KINDS = ['settings', 'fix', 'pot', 'month', 'exp', 'book', 'loan', 'upref', 'bank'];

// ---------------------------------------------------------------- Datenbank
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'finanzen.db'));
db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  pw TEXT NOT NULL,
  is_admin INTEGER NOT NULL DEFAULT 0,
  seen_version TEXT,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created INTEGER NOT NULL,
  last_seen INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  data TEXT NOT NULL DEFAULT '{}',
  deleted INTEGER NOT NULL DEFAULT 0,
  updated INTEGER NOT NULL,
  updated_by INTEGER,
  rev INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_records_rev ON records(rev);
`);

const q = {
  getMeta: db.prepare('SELECT value FROM meta WHERE key = ?'),
  setMeta: db.prepare('INSERT INTO meta(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'),
  countUsers: db.prepare('SELECT COUNT(*) AS n FROM users'),
  userByName: db.prepare('SELECT * FROM users WHERE name = ?'),
  userById: db.prepare('SELECT * FROM users WHERE id = ?'),
  allUsers: db.prepare('SELECT id, name, is_admin FROM users ORDER BY id'),
  insertUser: db.prepare('INSERT INTO users(name, pw, is_admin, seen_version, created) VALUES(?, ?, ?, ?, ?)'),
  setPw: db.prepare('UPDATE users SET pw = ? WHERE id = ?'),
  setSeen: db.prepare('UPDATE users SET seen_version = ? WHERE id = ?'),
  insertSession: db.prepare('INSERT INTO sessions(token, user_id, created, last_seen) VALUES(?, ?, ?, ?)'),
  sessionUser: db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?'),
  touchSession: db.prepare('UPDATE sessions SET last_seen = ? WHERE token = ?'),
  deleteSession: db.prepare('DELETE FROM sessions WHERE token = ?'),
  deleteUserSessions: db.prepare('DELETE FROM sessions WHERE user_id = ?'),
  deleteOtherSessions: db.prepare('DELETE FROM sessions WHERE user_id = ? AND token <> ?'),
  putRecord: db.prepare(`INSERT INTO records(id, kind, data, deleted, updated, updated_by, rev) VALUES(?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET kind = excluded.kind, data = excluded.data, deleted = excluded.deleted,
    updated = excluded.updated, updated_by = excluded.updated_by, rev = excluded.rev`),
  getRecord: db.prepare('SELECT * FROM records WHERE id = ?'),
  changedSince: db.prepare('SELECT id, kind, data, deleted, updated, updated_by, rev FROM records WHERE rev > ? ORDER BY rev'),
  liveRecords: db.prepare('SELECT id, kind, data FROM records WHERE deleted = 0 ORDER BY kind, id'),
  deleteAll: db.prepare('UPDATE records SET deleted = 1, data = \'{}\', rev = ?, updated = ?, updated_by = ? WHERE deleted = 0'),
};

let rev = Number(q.getMeta.get('rev')?.value || 0);
function bumpRev() {
  rev += 1;
  q.setMeta.run('rev', String(rev));
  return rev;
}

// ---------------------------------------------------------------- Hilfsfunktionen
const now = () => Date.now();
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const loginDelay = () => new Promise((r) => setTimeout(r, 700));

function hashPw(pw) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64);
  return `s1$${salt.toString('base64')}$${hash.toString('base64')}`;
}
function checkPw(pw, stored) {
  const [v, salt, hash] = String(stored).split('$');
  if (v !== 's1') return false;
  const want = Buffer.from(hash, 'base64');
  const got = crypto.scryptSync(String(pw), Buffer.from(salt, 'base64'), want.length);
  return crypto.timingSafeEqual(want, got);
}
function text(v, max) {
  if (v === undefined || v === null) return '';
  return String(v).trim().slice(0, max);
}
const isId = (v) => typeof v === 'string' && /^[A-Za-z0-9_.-]{2,64}$/.test(v);

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function isHttps(req) {
  return String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
}
function sessionCookie(req, token, maxAge) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${isHttps(req) ? '; Secure' : ''}`;
}
function currentUser(req) {
  const token = parseCookies(req)[COOKIE];
  if (!token) return null;
  const hashed = sha(token);
  const u = q.sessionUser.get(hashed);
  if (!u) return null;
  q.touchSession.run(now(), hashed);
  return { id: u.id, name: u.name, isAdmin: !!u.is_admin, seenVersion: u.seen_version || null, token: hashed };
}
function startSession(req, res, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  q.insertSession.run(sha(token), userId, now(), now());
  res.setHeader('Set-Cookie', sessionCookie(req, token, SESSION_MAX_AGE));
}
const publicUser = (u) => ({
  id: u.id, name: u.name, isAdmin: !!(u.isAdmin ?? u.is_admin), seenVersion: (u.seenVersion ?? u.seen_version) || null,
});

function send(res, status, body, extra = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extra,
  });
  res.end(JSON.stringify(body));
}
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function readJson(req, limit = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const type = String(req.headers['content-type'] || '');
    if (!type.startsWith('application/json')) return reject(new HttpError(415, 'JSON erwartet'));
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new HttpError(413, 'Zu groß')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch { reject(new HttpError(400, 'Ungültiges JSON')); }
    });
    req.on('error', reject);
  });
}
function transaction(fn) {
  const before = rev;
  db.exec('BEGIN IMMEDIATE');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    rev = before;
    throw e;
  }
}

// ---------------------------------------------------------------- Live-Updates (Server-Sent Events)
const clients = new Set();
function broadcast() {
  const msg = `event: rev\ndata: ${rev}\n\n`;
  for (const c of clients) {
    try { c.write(msg); } catch { /* wird beim Schließen aufgeräumt */ }
  }
}
setInterval(() => {
  for (const c of clients) {
    try { c.write(': ping\n\n'); } catch { /* ignorieren */ }
  }
}, 25000).unref();

// ---------------------------------------------------------------- Daten
function cleanRecord(op) {
  if (!op || !isId(op.id) || !KINDS.includes(op.kind)) return null;
  const data = op.data && typeof op.data === 'object' && !Array.isArray(op.data) ? op.data : {};
  const json = JSON.stringify(data);
  if (json.length > 200000) return null;
  return { id: op.id, kind: op.kind, data: json, deleted: op.deleted ? 1 : 0 };
}
function putRecords(user, ops) {
  transaction(() => {
    const r = bumpRev();
    for (const op of ops) {
      const rec = cleanRecord(op);
      if (!rec) continue;
      q.putRecord.run(rec.id, rec.kind, rec.deleted ? '{}' : rec.data, rec.deleted, now(), user.id, r);
    }
  });
  broadcast();
}
function syncFor(since) {
  const full = !Number.isFinite(since) || since <= 0 || since > rev;
  const rows = q.changedSince.all(full ? 0 : since);
  return {
    rev,
    full,
    users: q.allUsers.all().map((u) => ({ id: u.id, name: u.name, isAdmin: !!u.is_admin })),
    records: rows
      .filter((r) => !(full && r.deleted))
      .map((r) => ({
        id: r.id, kind: r.kind, deleted: !!r.deleted, updated: r.updated, by: r.updated_by,
        data: r.deleted ? {} : JSON.parse(r.data),
      })),
  };
}

// ---------------------------------------------------------------- Schnittstelle
async function api(req, res, url) {
  const p = url.pathname;
  const m = req.method;

  if (p === '/api/health') return send(res, 200, { ok: true });

  if (p === '/api/status' && m === 'GET') {
    const u = currentUser(req);
    return send(res, 200, { setup: q.countUsers.get().n === 0, user: u ? publicUser(u) : null, version: PKG_VERSION, build: BUILD });
  }

  if (p === '/api/setup' && m === 'POST') {
    const body = await readJson(req);
    if (q.countUsers.get().n > 0) throw new HttpError(403, 'Bereits eingerichtet');
    const name = text(body.name, 40);
    const pw = String(body.password || '');
    if (!name) throw new HttpError(400, 'Bitte einen Namen eingeben');
    if (pw.length < 6) throw new HttpError(400, 'Das Passwort braucht mindestens 6 Zeichen');
    const info = q.insertUser.run(name, hashPw(pw), 1, PKG_VERSION, now());
    startSession(req, res, Number(info.lastInsertRowid));
    return send(res, 200, { user: publicUser(q.userById.get(Number(info.lastInsertRowid))) });
  }

  if (p === '/api/login' && m === 'POST') {
    const body = await readJson(req);
    const u = q.userByName.get(text(body.name, 40));
    if (!u || !checkPw(String(body.password || ''), u.pw)) {
      await loginDelay();
      throw new HttpError(401, 'Name oder Passwort stimmt nicht');
    }
    startSession(req, res, u.id);
    return send(res, 200, { user: publicUser(u) });
  }

  if (p === '/api/logout' && m === 'POST') {
    const u = currentUser(req);
    if (u) q.deleteSession.run(u.token);
    res.setHeader('Set-Cookie', sessionCookie(req, '', 0));
    return send(res, 200, { ok: true });
  }

  // Ab hier nur angemeldet
  const user = currentUser(req);
  if (!user) throw new HttpError(401, 'Nicht angemeldet');

  if (p === '/api/events' && m === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.write(`retry: 3000\nevent: rev\ndata: ${rev}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (p === '/api/sync' && m === 'GET') {
    return send(res, 200, syncFor(Number(url.searchParams.get('since'))));
  }

  if (p === '/api/ops' && m === 'POST') {
    const body = await readJson(req);
    const ops = Array.isArray(body.ops) ? body.ops.slice(0, 1000) : [];
    if (ops.length) putRecords(user, ops);
    return send(res, 200, { rev });
  }

  if (p === '/api/seen' && m === 'POST') {
    const body = await readJson(req);
    q.setSeen.run(text(body.version, 20), user.id);
    return send(res, 200, { ok: true });
  }

  if (p === '/api/export' && m === 'GET') {
    const records = q.liveRecords.all().map((r) => ({ id: r.id, kind: r.kind, data: JSON.parse(r.data) }));
    const stamp = new Date().toISOString().slice(0, 10);
    return send(res, 200, { app: 'finanzen', format: 1, exported: new Date().toISOString(), records }, {
      'Content-Disposition': `attachment; filename="finanzen-sicherung-${stamp}.json"`,
    });
  }

  if (p === '/api/import' && m === 'POST') {
    if (!user.isAdmin) throw new HttpError(403, 'Nur für Verwalter');
    const body = await readJson(req, 20 * 1024 * 1024);
    if (body.app !== 'finanzen' || !Array.isArray(body.records)) throw new HttpError(400, 'Das ist keine Finanzen-Datei');
    const recs = body.records.map(cleanRecord).filter(Boolean);
    if (!recs.length) throw new HttpError(400, 'Die Datei enthält keine Daten');
    transaction(() => {
      const r = bumpRev();
      q.deleteAll.run(r, now(), user.id);
      for (const rec of recs) q.putRecord.run(rec.id, rec.kind, rec.data, 0, now(), user.id, r);
    });
    broadcast();
    return send(res, 200, { ok: true, count: recs.length, rev });
  }

  if (p === '/api/password' && m === 'POST') {
    const body = await readJson(req);
    const full = q.userById.get(user.id);
    if (!checkPw(String(body.old || ''), full.pw)) { await loginDelay(); throw new HttpError(400, 'Das bisherige Passwort stimmt nicht'); }
    const pw = String(body.password || '');
    if (pw.length < 6) throw new HttpError(400, 'Das neue Passwort braucht mindestens 6 Zeichen');
    q.setPw.run(hashPw(pw), user.id);
    q.deleteOtherSessions.run(user.id, user.token);
    return send(res, 200, { ok: true });
  }

  if (p === '/api/users' && m === 'POST') {
    if (!user.isAdmin) throw new HttpError(403, 'Nur für Verwalter');
    const body = await readJson(req);
    const name = text(body.name, 40);
    const pw = String(body.password || '');
    if (!name) throw new HttpError(400, 'Bitte einen Namen eingeben');
    if (pw.length < 6) throw new HttpError(400, 'Das Passwort braucht mindestens 6 Zeichen');
    if (q.userByName.get(name)) throw new HttpError(400, 'Diesen Namen gibt es schon');
    q.insertUser.run(name, hashPw(pw), body.isAdmin ? 1 : 0, PKG_VERSION, now());
    transaction(() => bumpRev());
    broadcast();
    return send(res, 200, { ok: true });
  }

  if (p === '/api/users/password' && m === 'POST') {
    if (!user.isAdmin) throw new HttpError(403, 'Nur für Verwalter');
    const body = await readJson(req);
    const target = q.userById.get(Number(body.id));
    if (!target) throw new HttpError(404, 'Unbekannter Nutzer');
    const pw = String(body.password || '');
    if (pw.length < 6) throw new HttpError(400, 'Das Passwort braucht mindestens 6 Zeichen');
    q.setPw.run(hashPw(pw), target.id);
    if (target.id !== user.id) q.deleteUserSessions.run(target.id);
    return send(res, 200, { ok: true });
  }

  throw new HttpError(404, 'Nicht gefunden');
}

// ---------------------------------------------------------------- Statische Dateien
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};
const DARK = '#15181b';
const LIGHT = '#f4f5f1';
function serveStatic(req, res, pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname); } catch { res.writeHead(400); return res.end(); }
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) { res.writeHead(404); return res.end(); }
  if (file === path.join(PUBLIC_DIR, 'manifest.webmanifest')) {
    // Leistenfarbe auf Android passend zu Hell/Dunkel
    const dark = new URL(req.url, 'http://x').searchParams.get('theme') === 'dark';
    return fs.readFile(file, 'utf8', (err, src) => {
      if (err) { res.writeHead(404); return res.end(); }
      let mf;
      try { mf = JSON.parse(src); } catch { mf = {}; }
      mf.theme_color = dark ? DARK : LIGHT;
      mf.background_color = mf.theme_color;
      res.writeHead(200, { 'Content-Type': MIME['.webmanifest'], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      res.end(JSON.stringify(mf, null, 2));
    });
  }
  if (file === path.join(PUBLIC_DIR, 'sw.js')) {
    // Service Worker bekommt die aktuelle Versionsnummer, damit Handys Updates sofort erkennen
    return fs.readFile(file, 'utf8', (err, src) => {
      if (err) { res.writeHead(404); return res.end(); }
      res.writeHead(200, {
        'Content-Type': MIME['.js'], 'Cache-Control': 'no-cache, no-store', 'Service-Worker-Allowed': '/',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(src.replace(/__BUILD__/g, BUILD));
    });
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Nicht gefunden'); }
    const etag = `"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
    const headers = {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      ETag: etag,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
    };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, headers); return res.end(); }
    res.writeHead(200, headers);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

// ---------------------------------------------------------------- Start
const server = http.createServer(async (req, res) => {
  let url;
  try { url = new URL(req.url, 'http://localhost'); }
  catch { res.writeHead(400); return res.end(); }
  if (url.pathname.startsWith('/api/')) {
    try { await api(req, res, url); }
    catch (e) {
      if (!(e instanceof HttpError)) console.error(e);
      if (!res.headersSent) send(res, e.status || 500, { error: e instanceof HttpError ? e.message : 'Serverfehler' });
      else res.end();
    }
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveStatic(req, res, url.pathname);
});
server.keepAliveTimeout = 65000;
server.listen(PORT, () => console.log(`Finanzen ${PKG_VERSION} (${BUILD}) läuft auf Port ${PORT} (Daten: ${DATA_DIR})`));

function shutdown() {
  for (const c of clients) { try { c.end(); } catch { /* egal */ } }
  server.close(() => { db.close(); process.exit(0); });
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
