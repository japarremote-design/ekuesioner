import { randomBytes } from 'node:crypto';
import { update, StoreError } from './_store.js';
import { body, send, guard, tokenOk, ipHash, TYPES } from './_http.js';
import { sanitize, incomplete } from './_validate.js';

const PER_IP_HOUR = 30;      // kiriman per jaringan per jam (satu kantor BPP bisa berbagi Wi-Fi)
const MAX_RECORDS = 5000;    // batas total data
const fakeId = () => Date.now().toString(36) + randomBytes(2).toString('hex');

export default async function handler(req, res) {
  try {
    if (!guard(req, res)) return;
    const b = body(req);
    if (!b) return send(res, 400, { ok: false, error: 'Kiriman tidak valid' });
    const type = b.type;
    if (typeof type !== 'string' || !TYPES.includes(type)) return send(res, 400, { ok: false, error: 'Jenis kuesioner tidak dikenal' });
    // jebakan bot: kolom tersembunyi yang tidak terlihat manusia
    if (b.hp) return send(res, 200, { ok: true, id: fakeId() });
    if (type === 'dokumentasi' && !tokenOk(b.token)) return send(res, 401, { ok: false, error: 'Sesi admin berakhir. Silakan masuk lagi.' });

    const answers = sanitize(type, b.answers);
    if (!Object.keys(answers).length) return send(res, 400, { ok: false, error: 'Jawaban kosong' });
    const bad = incomplete(type, answers);
    if (bad.length) return send(res, 400, { ok: false, error: `Masih ada ${bad.length} pertanyaan yang belum lengkap`, missing: bad.slice(0, 20) });

    const now = new Date();
    const started = typeof b.started === 'string' ? Date.parse(b.started) : NaN;
    const durMin = Number.isFinite(started) ? (now.getTime() - started) / 60000 : NaN;
    const iph = ipHash(req);
    const rec = {
      id: fakeId(),
      type,
      sv: 2, // versi skema (revisi 4: agenda rakor +2 pilihan)
      at: now.toISOString(),
      dur: durMin > 0 && durMin <= 24 * 60 ? Math.round(durMin * 100) / 100 : null, // menit; di luar 0–24 jam dianggap tidak diketahui
      cid: typeof b.cid === 'string' && /^[a-z0-9]{6,40}$/i.test(b.cid) ? b.cid : undefined,
      ip: iph,
      answers,
    };
    const out = await update((d) => {
      const ex = rec.cid && d.responses.find((r) => r.cid === rec.cid && r.type === type);
      if (ex) return { skipWrite: true, id: ex.id }; // kiriman ganda → abaikan
      if (type !== 'dokumentasi') {
        const hourAgo = now.getTime() - 3600000;
        const mine = d.responses.filter((r) => r.ip === iph && Date.parse(r.at) > hourAgo).length;
        if (mine >= PER_IP_HOUR) return { skipWrite: true, limited: true };
      }
      if (d.responses.length + d.trash.length >= MAX_RECORDS) return { skipWrite: true, full: true };
      d.responses.push(rec);
      return { id: rec.id };
    }, `jawaban ${type} ${rec.id}`);
    if (out.limited) return send(res, 429, { ok: false, error: 'Terlalu banyak kiriman dari jaringan ini. Coba lagi sekitar 1 jam lagi.' });
    if (out.full) return send(res, 507, { ok: false, error: 'Penampungan data penuh. Hubungi peneliti.' });
    return send(res, 200, { ok: true, id: out.id });
  } catch (e) {
    console.error('submit', e.detail || e.message);
    return send(res, e instanceof StoreError ? e.status : 500, { ok: false, error: e instanceof StoreError ? e.message : 'Terjadi kesalahan di server. Coba lagi.' });
  }
}
