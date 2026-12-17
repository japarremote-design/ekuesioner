import { randomBytes } from 'node:crypto';
import { update, StoreError } from '../lib/store.js';
import { body, send, pinOk, TYPES } from '../lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'Metode tidak didukung' });
  const b = body(req);
  const { type, answers } = b;
  if (!TYPES.includes(type)) return send(res, 400, { ok: false, error: 'Jenis kuesioner tidak dikenal' });
  if (type === 'dokumentasi' && !(await pinOk(b.pin))) return send(res, 401, { ok: false, error: 'PIN admin salah' });
  if (!answers || typeof answers !== 'object' || Array.isArray(answers) || !Object.keys(answers).length)
    return send(res, 400, { ok: false, error: 'Jawaban kosong' });
  const size = JSON.stringify(answers).length;
  if (size > 150000) return send(res, 413, { ok: false, error: 'Data terlalu besar' });

  const now = new Date();
  const started = Date.parse(b.started);
  const rec = {
    id: now.getTime().toString(36) + randomBytes(2).toString('hex'),
    type,
    at: now.toISOString(),
    dur: Number.isFinite(started) && started < now.getTime() ? Math.round((now.getTime() - started) / 600) / 100 : null, // menit
    cid: typeof b.cid === 'string' ? b.cid.slice(0, 40) : undefined,
    answers,
  };
  try {
    const id = await update((d) => {
      const ex = rec.cid && d.responses.find((r) => r.cid === rec.cid && r.type === type);
      if (ex) return ex.id; // kiriman ganda (mis. tombol ditekan ulang) → abaikan
      d.responses.push(rec);
      return rec.id;
    }, `jawaban ${type} ${rec.id}`);
    return send(res, 200, { ok: true, id });
  } catch (e) {
    const st = e instanceof StoreError ? e.status : 500;
    return send(res, st, { ok: false, error: e.message || 'Kesalahan server' });
  }
}
