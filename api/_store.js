// Penyimpanan JSON di repo GitHub (Contents API).
// ENV: GITHUB_TOKEN, GITHUB_REPO (owner/nama-repo), GITHUB_BRANCH (opsional, default main), DATA_PATH (opsional, default data.json)
// Berkas kedua "auth.json" (di folder yang sama dengan DATA_PATH) menyimpan hitungan gagal login & log akses admin.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const env = () => ({
  token: process.env.GITHUB_TOKEN,
  repo: process.env.GITHUB_REPO,
  branch: process.env.GITHUB_BRANCH || 'main',
  path: process.env.DATA_PATH || 'data.json',
  local: process.env.LOCAL_DATA_FILE, // hanya untuk uji lokal
});
export const DATA = 'data';
export const AUTH = 'auth';
const EMPTY = {
  data: () => ({ app: 'e-kuesioner', responses: [], trash: [] }),
  auth: () => ({ fails: [], lockUntil: null, log: [] }),
};
const md5 = (t) => createHash('md5').update(t).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class StoreError extends Error {
  constructor(msg, status = 500, detail = '') { super(msg); this.status = status; this.detail = detail; }
}

function filePath(kind) {
  const p = env().path;
  if (kind === DATA) return p;
  const dir = p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '';
  return dir + 'auth.json';
}
const localPath = (kind) => (kind === DATA ? env().local : env().local + '.auth.json');

function gh(path, init = {}) {
  const { token, repo } = env();
  return fetch(`https://api.github.com/repos/${repo}/contents/${encodeURIComponent(path).replace(/%2F/g, '/')}` + (init.query || ''), {
    method: init.method || 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: init.accept || 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'e-kuesioner',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: init.body,
    cache: 'no-store',
  });
}

const CONF_ERR = 'Server belum siap menyimpan data. Hubungi admin.';

export async function read(kind = DATA) {
  const e = env();
  if (!e.token || !e.repo) {
    if (e.local) {
      let text = null; try { text = readFileSync(localPath(kind), 'utf8'); } catch { /* belum ada */ }
      return { data: text ? Object.assign(EMPTY[kind](), JSON.parse(text)) : EMPTY[kind](), sha: text ? md5(text) : null };
    }
    throw new StoreError(CONF_ERR, 500, 'GITHUB_TOKEN/GITHUB_REPO kosong');
  }
  const path = filePath(kind);
  const q = `?ref=${encodeURIComponent(e.branch)}`;
  const r = await gh(path, { query: q });
  if (r.status === 404) return { data: EMPTY[kind](), sha: null };
  if (!r.ok) throw new StoreError(CONF_ERR, 502, `baca ${path}: GitHub ${r.status}`);
  const j = await r.json();
  let text;
  if (j.content && j.encoding === 'base64') text = Buffer.from(j.content, 'base64').toString('utf8');
  else { // berkas > 1 MB: ambil versi raw
    const raw = await gh(path, { query: q, accept: 'application/vnd.github.raw' });
    if (!raw.ok) throw new StoreError(CONF_ERR, 502, `raw ${path}: GitHub ${raw.status}`);
    text = await raw.text();
  }
  let data;
  try { data = Object.assign(EMPTY[kind](), JSON.parse(text || '{}')); } catch { throw new StoreError('Data di server rusak. Hubungi admin.', 500, `${path} bukan JSON`); }
  return { data, sha: j.sha };
}
export const readData = () => read(DATA);

async function write(kind, data, sha, message) {
  const e = env();
  if (!e.token || !e.repo) { // mode uji lokal: tiru cek SHA GitHub (baca-banding-tulis sinkron = atomik)
    let cur = null; try { cur = readFileSync(localPath(kind), 'utf8'); } catch { /* belum ada */ }
    if ((cur ? md5(cur) : null) !== sha) return { ok: false, conflict: true };
    writeFileSync(localPath(kind), JSON.stringify(data, null, 1)); return { ok: true };
  }
  const body = JSON.stringify({
    message, branch: e.branch, ...(sha ? { sha } : {}),
    content: Buffer.from(JSON.stringify(data, null, 1)).toString('base64'),
  });
  const r = await gh(filePath(kind), { method: 'PUT', body });
  if (r.ok) return { ok: true };
  if (r.status === 409 || r.status === 422) return { ok: false, conflict: true };
  const t = await r.text().catch(() => '');
  throw new StoreError('Server sedang sibuk. Silakan coba lagi beberapa menit lagi.', 503, `tulis: GitHub ${r.status} ${t.slice(0, 200)}`);
}

// baca → ubah → tulis, ulangi bila bentrok dengan kiriman lain.
// mutator boleh mengembalikan { skipWrite: true, ... } bila tidak ada yang perlu disimpan.
export async function update(mutator, message, kind = DATA) {
  for (let i = 0; i < 7; i++) {
    const { data, sha } = await read(kind);
    const result = mutator(data);
    if (result && result.skipWrite) return result;
    data.updated = new Date().toISOString();
    const w = await write(kind, data, sha, message);
    if (w.ok) return result;
    await sleep(250 + Math.random() * 500 * (i + 1));
  }
  throw new StoreError('Server sedang sibuk menerima banyak kiriman. Silakan coba lagi sebentar.', 503, 'konflik terus');
}
