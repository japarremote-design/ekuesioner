/* e-Kuesioner — halaman pengisian */
(function () {
  const { FORMS } = window.EKQ; const X = window.EKQE; const UI = window.EKQUI;
  const k = new URLSearchParams(location.search).get('k');
  const form = FORMS[k];
  if (!form || form.admin) { location.replace('./'); return; }

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const KEY = 'ekq_draft_' + form.id;
  const nSec = form.sections.length;
  const S = { A: {}, step: 0, max: 0, started: null, cid: null };
  document.title = form.short + ' · e-Kuesioner';
  $('ftitle').textContent = form.title;

  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    set() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } },
    del() { try { localStorage.removeItem(KEY); } catch (e) { /* abaikan */ } },
  };
  let saveT;
  const save = () => {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      const ok = store.set();
      $('saved').textContent = ok ? 'Tersimpan otomatis ✓' : '';
    }, 350);
  };

  X.bind(stage, S.A, form, save);

  // ---------- langkah ----------
  function renderSteps() {
    const items = [['Mulai', 0]].concat(form.sections.map((s, i) => [s.code, i + 1])).concat([['Kirim', nSec + 1]]);
    $('steps').innerHTML = items.map(([t, i]) =>
      `<button type="button" data-step="${i}" class="${i === S.step ? 'cur' : i < S.max || i <= S.max ? 'done' : ''}" ${i > S.max ? 'disabled' : ''}>${t}</button>`).join('');
    $('prog').style.width = Math.round((S.step / (nSec + 1)) * 100) + '%';
    const cur = $('steps').querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  $('steps').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-step]'); if (!b || b.disabled) return;
    const to = +b.dataset.step;
    if (to > S.step && S.step >= 1 && S.step <= nSec) { // maju: cek bagian ini dulu
      const { bad, first } = X.validateSection(stage, form.sections[S.step - 1], S.A);
      if (bad) { warnIncomplete(bad, first); return; }
    }
    go(to);
  });

  function go(n) {
    S.step = Math.max(0, Math.min(nSec + 1, n));
    S.max = Math.max(S.max, S.step);
    render(); store.set();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function render() {
    const st = S.step;
    $('bar').hidden = st === 0; $('nav').hidden = false;
    $('back').hidden = st === 0;
    if (st === 0) {
      stage.innerHTML = `<div class="paper">
          <div class="kicker">${form.no}. ${X.esc(form.title)}</div>
          <h1 style="margin-top:4px">Pengantar</h1>
          ${form.intro}
          <div class="meta"><div>Peneliti: <b>${X.esc(window.EKQ.PENELITI)}</b></div><div>${X.esc(window.EKQ.KAMPUS)}</div><div>Jumlah bagian: <b>${nSec}</b> (${form.sections.map((s) => s.code).join(', ')})</div></div>
        </div>`;
      $('next').textContent = S.max > 0 ? 'Lanjutkan ›' : 'Mulai mengisi ›';
    } else if (st <= nSec) {
      const sec = form.sections[st - 1];
      stage.innerHTML = `<div class="sec-h"><div class="kicker">Bagian ${X.esc(sec.code)} · ${st} dari ${nSec}</div><h2>${X.esc(sec.title)}</h2></div>` + sec.items.map(X.renderQ).join('');
      $('next').textContent = st === nSec ? 'Periksa & kirim ›' : 'Lanjut ›';
    } else {
      const res = X.validateAll(form, S.A);
      const bad = res.filter((r) => r.bad).length;
      stage.innerHTML = `<div class="paper">
          <div class="kicker">Langkah terakhir</div><h1 style="margin-top:4px">Periksa lalu kirim</h1>
          <p>${bad ? `Masih ada <b>${bad} bagian</b> yang belum lengkap. Ketuk bagian bertanda merah untuk melengkapinya.` : 'Semua bagian sudah lengkap. Terima kasih atas kesediaan Bapak/Ibu.'}</p>
          <div class="secstat">${res.map((r, i) => `<button type="button" data-goto="${i + 1}"><span class="code">${X.esc(r.sec.code)}</span><span>${X.esc(r.sec.title)}</span><span class="st ${r.bad ? 'no' : 'ok'}">${r.bad ? r.bad + ' belum lengkap' : 'lengkap'}</span></button>`).join('')}</div>
          <p class="muted" style="font-size:13.5px">Setelah dikirim, jawaban tidak dapat diubah dari perangkat ini.</p>
        </div>`;
      $('next').textContent = 'Kirim jawaban ✓';
    }
    renderSteps();
    X.refresh(stage, S.A);
  }

  stage.addEventListener('click', (e) => {
    const b = e.target.closest('[data-goto]'); if (b) go(+b.dataset.goto);
  });

  function warnIncomplete(bad, first) {
    UI.modal({ icon: 'warn', title: 'Belum lengkap', html: `Ada <b>${bad}</b> pertanyaan yang belum terisi lengkap. Bagian yang perlu dilengkapi ditandai merah.`, buttons: [{ label: 'Lengkapi', primary: true }] })
      .then(() => first && first.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  $('back').addEventListener('click', () => go(S.step - 1));
  $('next').addEventListener('click', async () => {
    if (S.step === 0) { if (!S.started) S.started = new Date().toISOString(); return go(S.max > 0 ? S.max : 1); }
    if (S.step <= nSec) {
      const { bad, first } = X.validateSection(stage, form.sections[S.step - 1], S.A);
      if (bad) return warnIncomplete(bad, first);
      return go(S.step + 1);
    }
    // kirim
    const res = X.validateAll(form, S.A); const firstBad = res.findIndex((r) => r.bad);
    if (firstBad >= 0) {
      await UI.modal({ icon: 'warn', title: 'Belum lengkap', html: `Bagian <b>${res[firstBad].sec.code}. ${X.esc(res[firstBad].sec.title)}</b> masih ada yang belum terisi.`, buttons: [{ label: 'Lengkapi sekarang', primary: true }] });
      go(firstBad + 1);
      setTimeout(() => { const r = X.validateSection(stage, form.sections[firstBad], S.A); if (r.first) r.first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60);
      return;
    }
    const yes = await UI.modal({ icon: 'q', title: 'Kirim jawaban?', html: 'Pastikan jawaban sudah sesuai. Setelah dikirim, jawaban tidak bisa diubah lagi.', buttons: [{ label: 'Periksa lagi', value: false }, { label: 'Ya, kirim', primary: true, value: true }] });
    if (!yes) return;
    submit();
  });

  async function submit() {
    $('next').disabled = true;
    const done = UI.loading('Mengirim jawaban …');
    try {
      const r = await fetch('api/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: form.id, answers: S.A, started: S.started, cid: S.cid, hp: ($('hp_web') || {}).value || '' }),
      });
      const j = await r.json().catch(() => ({}));
      done();
      if (!r.ok || !j.ok) throw new Error(j.error || `Server menjawab ${r.status}`);
      store.del();
      try { localStorage.setItem('ekq_sent_' + form.id, new Date().toISOString()); } catch (e) { /* abaikan */ }
      $('bar').hidden = true; $('nav').hidden = true;
      stage.innerHTML = `<div class="paper thanks">
          <svg viewBox="0 0 52 52" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="26" cy="26" r="24" fill="#e6f2ec" stroke="#1f8a60"/><path d="M15 27l7 7 15-16" stroke="#16674a"/></svg>
          <h1>Terima kasih</h1><p>Jawaban Bapak/Ibu sudah kami terima.<br>Semoga menjadi amal kebaikan dan bermanfaat bagi pembinaan penyuluh pertanian di Kabupaten Bangkalan.</p>
          <p class="muted" style="font-size:13px">Kode kiriman: ${X.esc(j.id)}</p>
          <a class="btn ghost" href="./">Kembali ke beranda</a></div>`;
      UI.modal({ icon: 'ok', title: 'Berhasil terkirim', html: 'Terima kasih atas kesediaan Bapak/Ibu mengisi kuesioner ini.', buttons: [{ label: 'Selesai', primary: true }] });
    } catch (err) {
      done();
      $('next').disabled = false;
      UI.modal({ icon: 'err', title: 'Gagal mengirim', html: `${X.esc(err.message || 'Koneksi bermasalah')}.<br>Isian tetap aman tersimpan di perangkat ini. Periksa sinyal lalu coba lagi.`, buttons: [{ label: 'Tutup' }, { label: 'Coba lagi', primary: true, value: true }] })
        .then((v) => { if (v) submit(); });
    }
  }

  // ---------- mulai ----------
  const d = store.get();
  const fresh = () => { S.cid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  if (d && d.A && Object.keys(d.A).length) {
    Object.assign(S.A, d.A); S.step = d.step || 0; S.max = d.max || S.step; S.started = d.started; S.cid = d.cid; if (!S.cid) fresh();
    render();
    UI.modal({ icon: 'q', title: 'Lanjutkan isian?', html: 'Ada isian kuesioner ini yang belum selesai di perangkat ini.', buttons: [{ label: 'Mulai baru', value: 'new' }, { label: 'Lanjutkan', primary: true, value: 'go' }] })
      .then((v) => {
        if (v === 'new') { Object.keys(S.A).forEach((key) => delete S.A[key]); S.step = 0; S.max = 0; S.started = null; fresh(); store.del(); render(); }
      });
  } else {
    fresh();
    const sent = (() => { try { return localStorage.getItem('ekq_sent_' + form.id); } catch (e) { return null; } })();
    render();
    if (sent) UI.modal({ icon: 'warn', title: 'Sudah pernah mengirim', html: 'Perangkat ini sudah pernah mengirim kuesioner ini. Lanjutkan hanya bila Anda responden yang berbeda.', buttons: [{ label: 'Mengerti', primary: true }] });
  }
})();
