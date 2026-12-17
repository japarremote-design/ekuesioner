import { readData, update, StoreError } from './_store.js';
import { body, send, guard, login, tokenOk, logEvent } from './_http.js';

const PAGE = 200;

export default async function handler(req, res) {
  try {
    if (!guard(req, res)) return;
    const b = body(req);
    if (!b) return send(res, 400, { ok: false, error: 'Kiriman tidak valid' });
    if (!process.env.ADMIN_PIN) return send(res, 500, { ok: false, error: 'Admin belum dikonfigurasi.' });

    if (b.action === 'login') {
      const r = await login(req, b.pin);
      if (r.status !== 200) return send(res, r.status, { ok: false, error: r.error });
      return send(res, 200, { ok: true, token: r.token, exp: r.exp, weak: r.weak });
    }

    if (!tokenOk(b.token)) return send(res, 401, { ok: false, error: 'Sesi berakhir. Silakan masuk lagi.' });

    if (b.action === 'list') {
      const { data } = await readData();
      const which = b.which === 'trash' ? 'trash' : 'responses';
      const all = data[which];
      const off = Math.max(0, Math.min(Number.isInteger(b.offset) ? b.offset : 0, all.length));
      return send(res, 200, { ok: true, which, total: all.length, offset: off, items: all.slice(off, off + PAGE), updated: data.updated || null });
    }
    if (b.action === 'delete' || b.action === 'restore') {
      const id = typeof b.id === 'string' ? b.id.slice(0, 40) : '';
      const moved = await update((d) => {
        const [from, to] = b.action === 'delete' ? ['responses', 'trash'] : ['trash', 'responses'];
        const i = d[from].findIndex((r) => r.id === id);
        if (i < 0) return { skipWrite: true, ok: false };
        const [r] = d[from].splice(i, 1);
        if (b.action === 'delete') r.deletedAt = new Date().toISOString(); else delete r.deletedAt;
        d[to].push(r);
        return { ok: true };
      }, `${b.action === 'delete' ? 'hapus' : 'pulihkan'} ${id}`);
      return send(res, moved.ok ? 200 : 404, { ok: moved.ok, error: moved.ok ? undefined : 'Data tidak ditemukan' });
    }
    if (b.action === 'log') {
      const ev = { xlsx: 'unduh excel', json: 'unduh json' }[b.what];
      if (ev) await logEvent(req, ev);
      return send(res, 200, { ok: true });
    }
    if (b.action === 'check') return send(res, 200, { ok: true });
    return send(res, 400, { ok: false, error: 'Aksi tidak dikenal' });
  } catch (e) {
    console.error('admin', e.detail || e.message);
    return send(res, e instanceof StoreError ? e.status : 500, { ok: false, error: e instanceof StoreError ? e.message : 'Terjadi kesalahan di server.' });
  }
}
