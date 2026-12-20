// Validasi jawaban di server memakai skema & aturan yang SAMA dengan formulir (assets/schema.js + engine.js).
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

let LIB = null;
function lib() {
  if (LIB) return LIB;
  const here = path.dirname(fileURLToPath(import.meta.url));
  const dirs = [path.join(here, '..', 'assets'), path.join(process.cwd(), 'assets')];
  const dir = dirs.find((d) => existsSync(path.join(d, 'schema.js')));
  if (!dir) throw new Error('assets/schema.js tidak ditemukan');
  const ctx = { window: {}, console };
  vm.createContext(ctx);
  for (const f of ['schema.js', 'engine.js']) vm.runInContext(readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
  LIB = { FORMS: ctx.window.EKQ.FORMS, X: ctx.window.EKQE };
  return LIB;
}

const LIM = { text: 300, textarea: 2000, other: 300, cell: 300 };
const str = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : undefined);
const numIn = (v, min, max) => {
  if (typeof v !== 'string' && typeof v !== 'number') return undefined;
  const s = String(v).trim(); if (!/^\d{1,6}(\.\d{1,2})?$/.test(s)) return undefined;
  const n = +s; if (n < (min ?? 0) || (max != null && n > max)) return undefined;
  return s;
};
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const put = (o, k, v) => { if (v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)) o[k] = v; };

// Ambil hanya kunci yang dikenal skema; nilai pilihan harus salah satu opsi; teks dipotong; angka dibatasi.
export function sanitize(type, raw) {
  const { FORMS, X } = lib();
  const form = FORMS[type]; const A = obj(raw); const out = Object.create(null);
  const optSet = (opts) => new Set(X.normOpts(opts).map((o) => String(o.v)));
  const one = (v, set) => (typeof v === 'string' && set.has(v) ? v : undefined);
  const many = (v, set, max) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && set.has(x)))].slice(0, max || set.size) : undefined);
  for (const sec of form.sections) for (const q of sec.items) {
    const id = q.id;
    switch (q.type) {
      case 'text': put(out, id, str(A[id], LIM.text)); break;
      case 'textarea': put(out, id, str(A[id], LIM.textarea)); break;
      case 'tel': { const t = str(A[id], 20); if (t && /^\+?[0-9][0-9 \-]{7,18}$/.test(t)) out[id] = t; break; }
      case 'date': { const s = str(A[id], 10); if (s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s) out[id] = s; break; }
      case 'number': put(out, id, numIn(A[id], q.min, q.max)); break;
      case 'numbers': { const src = obj(A[id]); const o = {}; q.fields.forEach((f) => put(o, f.k, numIn(src[f.k], 0, f.max))); put(out, id, Object.keys(o).length ? o : undefined); break; }
      case 'radio': {
        const opts = X.normOpts(q.options).concat(q.groups ? q.groups.flatMap((g) => X.normOpts(g.options)) : []);
        const v = one(A[id], new Set(opts.map((o) => String(o.v)))); put(out, id, v);
        const o = v && opts.find((x) => String(x.v) === v);
        (o && (o.fields || (o.other ? [{ k: 'txt' }] : [])) || []).forEach((f) => {
          const key = `${id}__${v}__${f.k}`; put(out, key, f.num ? numIn(A[key], 1950, 2100) : str(A[key], LIM.other));
        });
        break;
      }
      case 'check': {
        const opts = q.groups ? q.groups.flatMap((g) => X.normOpts(g.options)) : X.normOpts(q.options);
        const v = many(A[id], new Set(opts.map((o) => String(o.v))), q.max); put(out, id, v);
        opts.filter((o) => o.other && v && v.includes(String(o.v))).forEach((o) => { const key = `${id}__${o.v}__txt`; put(out, key, str(A[key], LIM.other)); });
        break;
      }
      case 'codereason': { const src = obj(A[id]); const o = {}; put(o, 'kode', one(src.kode, optSet(q.options))); put(o, 'alasan', str(src.alasan, 1000)); put(out, id, Object.keys(o).length ? o : undefined); break; }
      case 'wadah': {
        const src = obj(A[id]); const o = {}; const YT = new Set(['1', '0']); const FR = new Set(['1', '2', '3', '4']);
        X.normRows(q.rows).forEach((r) => {
          const R = obj(src[r.c]); const x = {};
          put(x, 'ada', one(R.ada, YT));
          if (x.ada === '1') { put(x, 'frek', one(R.frek, FR)); put(x, 'bukti', one(R.bukti, YT)); if (r.other) put(x, 'txt', str(R.txt, LIM.other)); }
          if (Object.keys(x).length) o[r.c] = x;
        });
        put(out, id, Object.keys(o).length ? o : undefined); break;
      }
      case 'pembinaan': {
        const src = obj(A[id]); const o = {};
        const SKT = new Set(['S', 'K', 'T']); const FR = new Set(['1', '2', '3', '4']); const YT = new Set(['1', '0']); const S5 = new Set(['1', '2', '3', '4', '5']);
        const W = new Set(q.wadah.map((w) => w[0])); const KD = q.kendala ? optSet(q.kendala) : new Set();
        const kOth = q.kendala && X.normOpts(q.kendala).find((k) => k.other);
        q.groups.forEach((g) => X.normRows(g.rows).forEach((r) => {
          const R = obj(src[r.c]); const x = {}; const na = r.na || [];
          put(x, 'keb', one(R.keb, SKT));
          const active = x.keb && x.keb !== 'T';
          q.cols.forEach((c) => {
            if (c === 'keb' || na.includes(c)) return;
            if (['frek', 'wadah', 'bukti'].includes(c) && !active) return;
            if (c === 'frek') put(x, c, one(R[c], FR));
            else if (c === 'bukti') put(x, c, one(R[c], YT));
            else if (c === 'wadah') put(x, c, many(R[c], W));
            else if (c === 'kendala') put(x, c, many(R[c], KD));
            else put(x, c, one(R[c], S5));
          });
          if (kOth && (x.kendala || []).includes(String(kOth.v))) put(x, 'kendala_txt', str(R.kendala_txt, LIM.other));
          if (Object.keys(x).length) o[r.c] = x;
        }));
        put(out, id, Object.keys(o).length ? o : undefined); break;
      }
      case 'matrix': {
        const src = obj(A[id]); const o = {};
        X.normRows(q.rows).forEach((r) => {
          const R = obj(src[r.c]); const x = {};
          if (r.other) put(x, 'txt', str(R.txt, LIM.other));
          q.cols.forEach((c) => {
            if (c.input === 'number') put(x, c.k, numIn(R[c.k], 0, 100000));
            else if (c.input) put(x, c.k, str(R[c.k], LIM.cell));
            else put(x, c.k, one(R[c.k], optSet(c.opts)));
          });
          if (Object.keys(x).length) o[r.c] = x;
        });
        put(out, id, Object.keys(o).length ? o : undefined); break;
      }
      default: break;
    }
  }
  // buang isian pertanyaan bersyarat yang sedang tersembunyi
  for (const sec of form.sections) for (const q of sec.items) {
    if (q.showIf && !X.cond(out, q.showIf)) { delete out[q.id]; Object.keys(out).forEach((k) => { if (k.startsWith(q.id + '__')) delete out[k]; }); }
  }
  return JSON.parse(JSON.stringify(out));
}

// Kembalikan daftar bagian yang belum lengkap (aturan sama dengan tombol "Lanjut" di formulir)
export function incomplete(type, A) {
  const { FORMS, X } = lib();
  const bad = [];
  for (const sec of FORMS[type].sections) for (const q of sec.items) {
    if (X.validateQ(q, A).errs.length) bad.push(q.id);
  }
  return bad;
}
