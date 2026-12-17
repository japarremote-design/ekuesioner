import { createHash, createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
import { update, AUTH } from './_store.js';

export const TYPES = ['katimker', 'koordinator', 'ppl', 'dokumentasi'];

export function body(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  return b && typeof b === 'object' && !Array.isArray(b) ? b : null;
}
export function send(res, status, obj) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.status(status).json(obj);
}
// Tolak permintaan lintas situs (CSRF) & selain JSON
export function guard(req, res) {
  if (req.method !== 'POST') { send(res, 405, { ok: false, error: 'Metode tidak didukung' }); return false; }
  const ct = String(req.headers['content-type'] || '').toLowerCase();
  if (!ct.startsWith('application/json')) { send(res, 415, { ok: false, error: 'Format kiriman tidak didukung' }); return false; }
  const origin = req.headers.origin;
  if (origin) {
    let oh = ''; try { oh = new URL(origin).host; } catch { /* tidak valid */ }
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
    if (!oh || oh !== host) { send(res, 403, { ok: false, error: 'Asal permintaan tidak diizinkan' }); return false; }
  }
  return true;
}

const secretBase = () => process.env.SESSION_SECRET || process.env.GITHUB_TOKEN || 'lokal';
export function clientIp(req) {
  const xr = req.headers['x-real-ip'];
  const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return String(xr || xf || req.socket?.remoteAddress || '-');
}
// IP tidak disimpan mentah, hanya sidik jarinya
export const ipHash = (req) => createHash('sha256').update('ekq-ip|' + secretBase() + '|' + clientIp(req)).digest('hex').slice(0, 16);

// ---------- sesi admin (token bertanda tangan, berlaku 2 jam) ----------
const SESSION_MS = 2 * 60 * 60 * 1000;
const b64u = (buf) => Buffer.from(buf).toString('base64url');
const hkey = () => createHash('sha256').update('ekq-sesi|' + (process.env.ADMIN_PIN || '') + '|' + secretBase()).digest();
export function issueToken() {
  const payload = b64u(JSON.stringify({ exp: Date.now() + SESSION_MS, n: randomBytes(8).toString('hex') }));
  const sig = b64u(createHmac('sha256', hkey()).update(payload).digest());
  return { token: `${payload}.${sig}`, exp: Date.now() + SESSION_MS };
}
export function tokenOk(token) {
  if (!process.env.ADMIN_PIN || typeof token !== 'string' || token.length > 300) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const want = createHmac('sha256', hkey()).update(payload).digest();
  let got; try { got = Buffer.from(sig, 'base64url'); } catch { return false; }
  if (got.length !== want.length || !timingSafeEqual(got, want)) return false;
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now(); } catch { return false; }
}

// ---------- login PIN dengan penguncian ----------
const IP_MAX = 5; const IP_WIN = 15 * 60 * 1000;     // 5 salah / 15 menit per perangkat-jaringan
const ALL_MAX = 20; const ALL_WIN = 60 * 60 * 1000;  // 20 salah / jam dari mana saja → semua login dikunci
const LOCK_MS = 30 * 60 * 1000;
const h = (s) => createHash('sha256').update(String(s ?? '')).digest();

export async function login(req, pin) {
  const P = process.env.ADMIN_PIN;
  if (!P) return { status: 500, error: 'Admin belum dikonfigurasi.' };
  const iph = ipHash(req); const now = Date.now(); const id = randomBytes(6).toString('hex');
  // 1) catat percobaan DULU (dianggap gagal) — tebakan paralel ikut antre & terhitung
  const pre = await update((a) => {
    a.fails = (a.fails || []).filter((f) => now - Date.parse(f.t) < ALL_WIN).slice(-200);
    if (a.lockUntil && Date.parse(a.lockUntil) > now) return { skipWrite: true, locked: a.lockUntil };
    const mine = a.fails.filter((f) => f.ip === iph && now - Date.parse(f.t) < IP_WIN).length;
    if (mine >= IP_MAX) return { skipWrite: true, locked: new Date(now + IP_WIN).toISOString(), ip: true };
    a.fails.push({ id, t: new Date(now).toISOString(), ip: iph });
    if (a.fails.length >= ALL_MAX) a.lockUntil = new Date(now + LOCK_MS).toISOString();
    return { ok: true };
  }, 'percobaan masuk admin', AUTH);
  if (pre.locked) {
    const mnt = Math.max(1, Math.ceil((Date.parse(pre.locked) - now) / 60000));
    return { status: 429, error: `Terlalu banyak PIN salah. Coba lagi ±${mnt} menit lagi.` };
  }
  // 2) baru cek PIN
  const ok = typeof pin === 'string' && pin.length <= 200 && timingSafeEqual(h(pin), h(P));
  if (!ok) { await new Promise((r) => setTimeout(r, 500)); return { status: 401, error: 'PIN salah' }; }
  // 3) benar → hapus catatan gagal perangkat ini, tulis log masuk
  await update((a) => {
    a.fails = (a.fails || []).filter((f) => f.id !== id && f.ip !== iph);
    a.log = (a.log || []).concat({ t: new Date().toISOString(), ip: iph, ev: 'masuk' }).slice(-300);
    return { ok: true };
  }, 'admin masuk', AUTH);
  return { status: 200, ...issueToken(), weak: P.length < 10 };
}

export async function logEvent(req, ev) {
  try {
    await update((a) => { a.log = (a.log || []).concat({ t: new Date().toISOString(), ip: ipHash(req), ev: String(ev).slice(0, 60) }).slice(-300); return { ok: true }; }, `log ${ev}`, AUTH);
  } catch (e) { console.error('log gagal', e.detail || e.message); }
}
