/* e-Kuesioner — dashboard admin */
(function () {
  const E = window.EKQ; const X = window.EKQE; const UI = window.EKQUI;
  const $ = (id) => document.getElementById(id);
  const TYPES = E.ORDER.concat(['dokumentasi']);
  const D = { token: null, responses: [], trash: [], updated: null };
  const fmt = (iso) => (iso ? new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
  const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { /* abaikan */ } } };

  async function api(payload) {
    const r = await fetch('api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: D.token }, payload)) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && payload.action !== 'login' && D.token) { expired(); }
    if (!r.ok || !j.ok) { const e = new Error(j.error || `Server ${r.status}`); e.status = r.status; throw e; }
    return j;
  }
  const nameOf = (r) => { const f = E.FORMS[r.type]; return (f && f.keyFields.nama && r.answers[f.keyFields.nama]) || ''; };
  const unitOf = (r) => { const f = E.FORMS[r.type]; return (f && f.keyFields.unit && String(r.answers[f.keyFields.unit] || '').trim()) || ''; };

  // ---------- login ----------
  $('lf').addEventListener('submit', async (e) => {
    e.preventDefault(); const pin = $('pin').value.trim(); if (!pin) return;
    const done = UI.loading('Memeriksa PIN …');
    try {
      const j = await api({ action: 'login', pin });
      D.token = j.token; ss.set('ekq_tok', JSON.stringify({ t: j.token, exp: j.exp })); $('pin').value = '';
      await load(true); done(); enter();
      if (j.weak) UI.modal({ icon: 'warn', title: 'PIN admin terlalu pendek', html: 'Ganti <b>ADMIN_PIN</b> di Environment Variables Vercel dengan minimal 10 karakter campuran huruf dan angka, lalu Redeploy.', buttons: [{ label: 'Mengerti', primary: true }] });
    }
    catch (err) { done(); UI.modal({ icon: 'err', title: 'Tidak bisa masuk', html: X.esc(err.message), buttons: [{ label: 'Coba lagi', primary: true }] }); }
  });
  $('logout').addEventListener('click', () => { ss.set('ekq_tok', null); location.reload(); });
  let expShown = false;
  function expired() {
    ss.set('ekq_tok', null); D.token = null; if (expShown) return; expShown = true;
    UI.modal({ icon: 'warn', title: 'Sesi berakhir', html: 'Demi keamanan, sesi admin berlaku 2 jam. Silakan masuk lagi.', buttons: [{ label: 'Masuk lagi', primary: true }], dismiss: false }).then(() => location.reload());
  }
  function enter() { $('login').hidden = true; $('app').hidden = false; $('logout').hidden = false; renderAll(); }

  async function load(quiet) {
    const all = async (which) => {
      let items = []; let off = 0; let total = 0;
      do { const j = await api({ action: 'list', which, offset: off }); items = items.concat(j.items || []); total = j.total; off += (j.items || []).length; D.updated = j.updated; if (!(j.items || []).length) break; } while (off < total);
      return items;
    };
    D.responses = (await all('responses')).map(X.migrate); D.trash = (await all('trash')).map(X.migrate);
    if (!quiet) renderAll();
  }

  // ---------- tab ----------
  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]'); if (!b) return;
    $('tabs').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    document.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== b.dataset.tab; });
  });

  function renderAll() { renderSum(); renderTable(); renderDok(); renderLinks(); }

  // ---------- ringkasan ----------
  function renderSum() {
    const c = (t) => D.responses.filter((r) => r.type === t);
    $('stats').innerHTML = TYPES.map((t) => {
      const list = c(t); const last = list.length ? list[list.length - 1].at : null;
      return `<div class="stat"><b>${list.length}</b><span>${X.esc(E.FORMS[t].short)}${last ? `<br>terakhir ${fmt(last)}` : ''}</span></div>`;
    }).join('');
    const units = {};
    D.responses.filter((r) => r.type === 'koordinator' || r.type === 'ppl').forEach((r) => {
      const u = unitOf(r) || '(tanpa nama BPP)'; const key = u.toUpperCase().replace(/^BPP\s+/, '').replace(/\s+/g, ' ');
      units[key] ||= { label: u, koordinator: 0, ppl: 0 }; units[key][r.type]++;
    });
    const rows = Object.values(units).sort((a, b) => a.label.localeCompare(b.label));
    $('perbpp').innerHTML = rows.length
      ? `<table class="t"><tr><th>BPP / kecamatan</th><th>Koordinator</th><th>PPL</th></tr>${rows.map((u) => `<tr><td>${X.esc(u.label)}</td><td>${u.koordinator}</td><td>${u.ppl}</td></tr>`).join('')}</table>`
      : '<p class="muted">Belum ada jawaban.</p>';
  }

  // ---------- tabel data ----------
  $('ftype').innerHTML = '<option value="">Semua kuesioner</option>' + TYPES.map((t) => `<option value="${t}">${X.esc(E.FORMS[t].short)}</option>`).join('');
  ['ftype', 'fq', 'ftrash'].forEach((id) => $(id).addEventListener('input', renderTable));
  function renderTable() {
    const t = $('ftype').value; const q = $('fq').value.trim().toLowerCase(); const trash = $('ftrash').checked;
    const list = (trash ? D.trash : D.responses).filter((r) => (!t || r.type === t) && (!q || [nameOf(r), unitOf(r), r.id].join(' ').toLowerCase().includes(q))).slice().reverse();
    $('tbl').innerHTML = `<tr><th>#</th><th>Waktu (WIB)</th><th>Kuesioner</th><th>Nama</th><th>BPP</th><th>Durasi</th><th></th></tr>` +
      (list.length ? list.map((r, i) => `<tr><td>${list.length - i}</td><td>${fmt(r.at)}</td><td><span class="pill">${X.esc((E.FORMS[r.type] || {}).short || r.type)}</span></td><td>${X.esc(nameOf(r) || '—')}</td><td>${X.esc(unitOf(r) || '—')}</td><td>${r.dur != null ? Math.round(r.dur) + ' mnt' : '—'}</td>
        <td style="white-space:nowrap"><button class="btn ghost sm" data-view="${r.id}">Lihat</button> ${trash ? `<button class="btn ghost sm" data-restore="${r.id}">Pulihkan</button>` : `<button class="btn ghost sm" data-del="${r.id}" title="Pindahkan ke sampah">🗑</button>`}</td></tr>`).join('')
        : '<tr><td colspan="7" class="muted">Belum ada data.</td></tr>');
  }
  document.addEventListener('click', async (e) => {
    const v = e.target.closest('[data-view]'); const d = e.target.closest('[data-del]'); const rs = e.target.closest('[data-restore]');
    if (v) {
      const r = D.responses.concat(D.trash).find((x) => x.id === v.dataset.view); const f = E.FORMS[r.type];
      UI.modal({ wide: true, title: `${X.esc(f.title)}`, html: `<p class="muted" style="margin:0 0 6px">Dikirim ${fmt(r.at)} · kode ${X.esc(r.id)}${r.dur != null ? ` · ${Math.round(r.dur)} menit` : ''}</p>${X.readable(f, r.answers)}`, buttons: [{ label: 'Tutup', primary: true }] });
    }
    if (d || rs) {
      const del = !!d; const id = (d || rs).dataset[del ? 'del' : 'restore'];
      const ok = await UI.modal({ icon: del ? 'warn' : 'q', title: del ? 'Pindahkan ke sampah?' : 'Pulihkan data ini?', html: del ? 'Data tidak ikut diunduh selama berada di sampah, dan bisa dipulihkan kembali.' : 'Data akan kembali ke daftar responden.', buttons: [{ label: 'Batal', value: false }, { label: del ? 'Pindahkan' : 'Pulihkan', danger: del, primary: !del, value: true }] });
      if (!ok) return;
      const done = UI.loading('Menyimpan …');
      try { await api({ action: del ? 'delete' : 'restore', id }); await load(); done(); UI.toast(del ? 'Dipindahkan ke sampah' : 'Data dipulihkan'); }
      catch (err) { done(); UI.modal({ icon: 'err', title: 'Gagal', html: X.esc(err.message) }); }
    }
  });

  // ---------- unduh ----------
  const cellSafe = (v) => (v.length > 32000 ? v.slice(0, 32000) + ' …(dipotong)' : v);
  $('reload').addEventListener('click', async () => { const done = UI.loading('Memuat …'); try { await load(); done(); UI.toast('Data terbaru dimuat'); } catch (err) { done(); UI.modal({ icon: 'err', title: 'Gagal memuat', html: X.esc(err.message) }); } });
  const stamp = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  function download(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  const logExport = (what) => api({ action: 'log', what }).catch(() => {});
  $('json').addEventListener('click', () => logExport('json') && download(`e-kuesioner-${stamp()}.json`, new Blob([JSON.stringify({ responses: D.responses, trash: D.trash }, null, 1)], { type: 'application/json' })));
  $('xls').addEventListener('click', () => {
    if (!window.XLSX) return UI.modal({ icon: 'err', title: 'Pustaka Excel belum termuat', html: 'Periksa koneksi internet lalu muat ulang halaman.' });
    const wb = XLSX.utils.book_new(); const book = [['Sheet', 'Kolom', 'Pertanyaan / keterangan', 'Kode']];
    TYPES.forEach((t) => {
      const f = E.FORMS[t]; const cols = X.columns(f);
      const list = D.responses.filter((r) => r.type === t);
      const meta = [['no', 'Nomor urut'], ['id', 'Kode kiriman'], ['waktu_kirim', 'Waktu kirim (WIB)'], ['durasi_menit', 'Lama pengisian (menit)']];
      const head = meta.map((m) => m[0]).concat(cols.map((c) => c.key));
      const rows = list.map((r, i) => [i + 1, r.id, fmt(r.at), r.dur ?? ''].concat(cols.map((c) => { try { const v = c.get(r.answers); return typeof v === 'string' ? cellSafe(v) : v; } catch (e) { return ''; } })));
      const ws = XLSX.utils.aoa_to_sheet([head].concat(rows));
      ws['!freeze'] = { xSplit: 0, ySplit: 1 };
      const sheet = f.short.slice(0, 31);
      XLSX.utils.book_append_sheet(wb, ws, sheet);
      meta.forEach((m) => book.push([sheet, m[0], m[1], '']));
      cols.forEach((c) => book.push([sheet, c.key, c.label, c.codes || '']));
    });
    const kb = XLSX.utils.aoa_to_sheet(book); kb['!cols'] = [{ wch: 16 }, { wch: 18 }, { wch: 90 }, { wch: 60 }];
    XLSX.utils.book_append_sheet(wb, kb, 'Kodebook');
    XLSX.writeFile(wb, `e-kuesioner-${stamp()}.xlsx`);
    logExport('xlsx');
  });

  // ---------- dokumentasi ----------
  const DF = E.FORMS.dokumentasi; const DA = {};
  function renderDok() {
    const list = D.responses.filter((r) => r.type === 'dokumentasi').slice().reverse();
    $('dtbl').innerHTML = `<tr><th>BPP</th><th>Tanggal</th><th>Dokumen ada</th><th></th></tr>` + (list.length ? list.map((r) => {
      const B = r.answers.B || {}; const ada = Object.values(B).filter((x) => x.ada === '1').length;
      return `<tr><td>${X.esc(r.answers.A1 || '—')}</td><td>${X.esc(r.answers.A3 || '')}</td><td>${ada} dari 9</td><td><button class="btn ghost sm" data-view="${r.id}">Lihat</button></td></tr>`;
    }).join('') : '<tr><td colspan="4" class="muted">Belum ada daftar periksa.</td></tr>');
  }
  let dBound = false;
  $('dnew').addEventListener('click', () => {
    Object.keys(DA).forEach((k) => delete DA[k]);
    const box = $('dform'); box.hidden = false;
    box.innerHTML = `<div class="panel" style="padding:4px 0 0;background:none;box-shadow:none">${DF.sections.map((s) => `<div class="sec-h"><div class="kicker">Bagian ${s.code}</div><h2>${X.esc(s.title)}</h2></div>${s.items.map(X.renderQ).join('')}`).join('')}
      <div class="toolbar" style="justify-content:flex-end;margin:6px 0 4px"><button class="btn ghost" id="dcancel" type="button">Batal</button><button class="btn primary" id="dsave" type="button">Simpan</button></div></div>`;
    if (!dBound) { X.bind(box, DA, DF); dBound = true; }
    X.refresh(box, DA);
    box.scrollIntoView({ behavior: 'smooth' });
  });
  $('dform').addEventListener('click', async (e) => {
    if (e.target.id === 'dcancel') { $('dform').hidden = true; return; }
    if (e.target.id !== 'dsave') return;
    let bad = 0; let first = null;
    DF.sections.forEach((s) => { const r = X.validateSection($('dform'), s, DA); bad += r.bad; first ||= r.first; });
    if (bad) { await UI.modal({ icon: 'warn', title: 'Belum lengkap', html: `Ada ${bad} isian yang perlu dilengkapi.` }); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const done = UI.loading('Menyimpan …');
    try {
      const r = await fetch('api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'dokumentasi', token: D.token, answers: DA }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || !j.ok) throw new Error(j.error || `Server ${r.status}`);
      await load(); done(); $('dform').hidden = true;
      UI.modal({ icon: 'ok', title: 'Tersimpan', html: 'Daftar periksa dokumentasi sudah disimpan.' });
    } catch (err) { done(); UI.modal({ icon: 'err', title: 'Gagal menyimpan', html: X.esc(err.message) }); }
  });

  // ---------- tautan ----------
  function renderLinks() {
    const base = location.origin + location.pathname.replace(/admin(\.html)?$/, '');
    $('links').innerHTML = '<h3>Tautan untuk dibagikan</h3>' + [['', 'Beranda (responden memilih sendiri)']].concat(E.ORDER.map((t) => [`isi?k=${t}`, E.FORMS[t].title])).map(([p, l], i) => {
      const u = base + p;
      const wa = `https://wa.me/?text=${encodeURIComponent(`Assalamu'alaikum, Bapak/Ibu. Mohon kesediaannya mengisi ${l.toLowerCase().startsWith('beranda') ? 'kuesioner penelitian' : l} berikut (± 25–35 menit):\n${u}\nTerima kasih.`)}`;
      return `<div class="linkrow"><div class="qr" id="qr${i}"></div><div style="flex:1 1 220px"><b>${X.esc(l)}</b><div class="u">${X.esc(u)}</div>
        <div class="toolbar" style="margin-top:6px"><button class="btn ghost sm" data-copy="${X.esc(u)}">Salin</button><a class="btn ghost sm" href="${wa}" target="_blank" rel="noopener">Kirim via WA</a></div></div></div>`;
    }).join('');
    const make = () => { [''].concat(E.ORDER.map((t) => `isi?k=${t}`)).forEach((p, i) => { const el = $('qr' + i); if (el && window.QRCode) new QRCode(el, { text: base + p, width: 192, height: 192, correctLevel: QRCode.CorrectLevel.M }); }); };
    if (window.QRCode) make(); else window.addEventListener('load', make, { once: true });
  }
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-copy]'); if (!c) return;
    (navigator.clipboard ? navigator.clipboard.writeText(c.dataset.copy) : Promise.reject()).then(() => UI.toast('Tautan disalin'), () => UI.toast('Salin manual: ' + c.dataset.copy));
  });

  // ---------- auto masuk ----------
  let saved = null; try { saved = JSON.parse(ss.get('ekq_tok') || 'null'); } catch (e) { saved = null; }
  if (saved && saved.t && saved.exp > Date.now()) { D.token = saved.t; load(true).then(enter).catch(() => { ss.set('ekq_tok', null); D.token = null; }); } else ss.set('ekq_tok', null);
})();
