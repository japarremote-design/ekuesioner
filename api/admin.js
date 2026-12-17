import { readData, update, StoreError } from '../lib/store.js';
import { body, send, pinOk } from '../lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'Metode tidak didukung' });
  const b = body(req);
  if (!process.env.ADMIN_PIN) return send(res, 500, { ok: false, error: 'ADMIN_PIN belum diisi di Environment Variables Vercel.' });
  if (!(await pinOk(b.pin))) return send(res, 401, { ok: false, error: 'PIN salah' });
  try {
    if (b.action === 'list') {
      const { data } = await readData();
      return send(res, 200, { ok: true, responses: data.responses, trash: data.trash, updated: data.updated || null });
    }
    if (b.action === 'delete' || b.action === 'restore') {
      const id = String(b.id || '');
      const moved = await update((d) => {
        const [from, to] = b.action === 'delete' ? ['responses', 'trash'] : ['trash', 'responses'];
        const i = d[from].findIndex((r) => r.id === id);
        if (i < 0) return false;
        const [r] = d[from].splice(i, 1);
        if (b.action === 'delete') r.deletedAt = new Date().toISOString(); else delete r.deletedAt;
        d[to].push(r);
        return true;
      }, `${b.action === 'delete' ? 'hapus' : 'pulihkan'} ${id}`);
      return send(res, moved ? 200 : 404, { ok: moved, error: moved ? undefined : 'Data tidak ditemukan' });
    }
    if (b.action === 'check') return send(res, 200, { ok: true });
    return send(res, 400, { ok: false, error: 'Aksi tidak dikenal' });
  } catch (e) {
    return send(res, e instanceof StoreError ? e.status : 500, { ok: false, error: e.message || 'Kesalahan server' });
  }
}
