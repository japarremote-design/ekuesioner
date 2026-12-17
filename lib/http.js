import { createHash, timingSafeEqual } from 'node:crypto';

export function body(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  return b && typeof b === 'object' ? b : {};
}
export function send(res, status, obj) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(obj);
}
const h = (s) => createHash('sha256').update(String(s ?? '')).digest();
export async function pinOk(pin) {
  const P = process.env.ADMIN_PIN;
  if (!P) return false;
  const ok = timingSafeEqual(h(pin), h(P));
  if (!ok) await new Promise((r) => setTimeout(r, 900)); // perlambat tebak-tebakan
  return ok;
}
export const TYPES = ['katimker', 'koordinator', 'ppl', 'dokumentasi'];
