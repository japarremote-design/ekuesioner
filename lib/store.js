// Penyimpanan data.json di repo GitHub (Contents API).
// ENV: GITHUB_TOKEN, GITHUB_REPO (owner/nama-repo), GITHUB_BRANCH (opsional, default main), DATA_PATH (opsional, default data.json)
import { promises as fs } from 'node:fs';

const env = () => ({
  token: process.env.GITHUB_TOKEN,
  repo: process.env.GITHUB_REPO,
  branch: process.env.GITHUB_BRANCH || 'main',
  path: process.env.DATA_PATH || 'data.json',
  local: process.env.LOCAL_DATA_FILE, // hanya untuk uji lokal
});
const EMPTY = () => ({ app: 'e-kuesioner', responses: [], trash: [] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class StoreError extends Error {
  constructor(msg, status = 500) { super(msg); this.status = status; }
}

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

export async function readData() {
  const e = env();
  if (!e.token || !e.repo) {
    if (e.local) {
      try { return { data: JSON.parse(await fs.readFile(e.local, 'utf8')), sha: null }; } catch { return { data: EMPTY(), sha: null }; }
    }
    throw new StoreError('Server belum dikonfigurasi: isi GITHUB_TOKEN dan GITHUB_REPO di Environment Variables Vercel.', 500);
  }
  const q = `?ref=${encodeURIComponent(e.branch)}`;
  const r = await gh(e.path, { query: q });
  if (r.status === 404) return { data: EMPTY(), sha: null };
  if (!r.ok) throw new StoreError(`Gagal membaca data dari GitHub (${r.status}). Periksa token & nama repo.`, 502);
  const j = await r.json();
  let text;
  if (j.content && j.encoding === 'base64') text = Buffer.from(j.content, 'base64').toString('utf8');
  else { // berkas > 1 MB: ambil versi raw
    const raw = await gh(e.path, { query: q, accept: 'application/vnd.github.raw' });
    if (!raw.ok) throw new StoreError(`Gagal membaca data (raw ${raw.status}).`, 502);
    text = await raw.text();
  }
  let data;
  try { data = JSON.parse(text || '{}'); } catch { throw new StoreError('data.json rusak (bukan JSON yang valid).', 500); }
  data.responses ||= []; data.trash ||= [];
  return { data, sha: j.sha };
}

async function writeData(data, sha, message) {
  const e = env();
  if (!e.token || !e.repo) { await fs.writeFile(e.local, JSON.stringify(data, null, 1)); return { ok: true }; }
  const body = JSON.stringify({
    message, branch: e.branch, ...(sha ? { sha } : {}),
    content: Buffer.from(JSON.stringify(data, null, 1)).toString('base64'),
  });
  const r = await gh(e.path, { method: 'PUT', body });
  if (r.ok) return { ok: true };
  if (r.status === 409 || r.status === 422) return { ok: false, conflict: true };
  const t = await r.text().catch(() => '');
  throw new StoreError(`Gagal menyimpan ke GitHub (${r.status}). ${t.slice(0, 140)}`, 502);
}

// baca → ubah → tulis, ulangi bila bentrok dengan kiriman lain
export async function update(mutator, message) {
  for (let i = 0; i < 7; i++) {
    const { data, sha } = await readData();
    const result = mutator(data);
    data.updated = new Date().toISOString();
    const w = await writeData(data, sha, message);
    if (w.ok) return result;
    await sleep(250 + Math.random() * 500 * (i + 1));
  }
  throw new StoreError('Server sedang sibuk menerima banyak kiriman. Silakan coba lagi sebentar.', 503);
}
