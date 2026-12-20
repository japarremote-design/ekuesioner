/* e-Kuesioner — mesin render, validasi, dan ekspor (dipakai form & admin) */
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normOpts = (list) => (list || []).map((o, i) => {
    if (typeof o === 'string') return { v: String(i + 1), l: o };
    if (Array.isArray(o)) return { v: o[0], l: o[1], sub: o[2], lo: o.lo, hi: o.hi };
    return o;
  });
  const normRows = (rows) => (rows || []).map((r) => (Array.isArray(r) ? Object.assign({ c: r[0], l: r[1] }, r[2] || {}) : r));
  const allOpts = (q) => (q.groups ? q.groups.flatMap((g) => normOpts(g.options)) : normOpts(q.options));
  const empty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);

  // ---------- path ----------
  function getP(A, p) { let o = A; for (const k of String(p).split('|')) { if (o == null) return undefined; o = o[k]; } return o; }
  function setP(A, p, v) {
    const ks = String(p).split('|'); const stack = [A]; let o = A;
    for (let i = 0; i < ks.length - 1; i++) {
      if (typeof o[ks[i]] !== 'object' || o[ks[i]] === null || Array.isArray(o[ks[i]])) o[ks[i]] = {};
      o = o[ks[i]]; stack.push(o);
    }
    const last = ks[ks.length - 1];
    if (empty(v)) delete o[last]; else o[last] = v;
    if (empty(v)) {
      for (let i = ks.length - 2; i >= 0; i--) {
        const node = stack[i + 1];
        if (node && !Object.keys(node).length) delete stack[i][ks[i]]; else break;
      }
    }
  }
  function cond(A, c) {
    if (!c) return true;
    const m = String(c).match(/^(.+?)(!=|=)(.*)$/); if (!m) return true;
    const cur = getP(A, m[1]); const vals = m[3].split(',');
    const hit = Array.isArray(cur) ? vals.some((v) => cur.includes(v)) : vals.includes(String(cur ?? ''));
    return m[2] === '=' ? hit : !hit;
  }
  const clearQ = (A, id) => { delete A[id]; Object.keys(A).forEach((k) => { if (k.startsWith(id + '__')) delete A[k]; }); };

  // ---------- render ----------
  function seg(path, opts, cls = '') {
    opts = normOpts(opts);
    const ends = opts.length && opts[0].lo ? `<div class="ends"><span>1 = ${esc(opts[0].lo)}</span><span>5 = ${esc(opts[0].hi)}</span></div>` : '';
    return `<div class="seg ${cls}" data-p="${esc(path)}" data-kind="one">${opts.map((o) =>
      `<button type="button" data-v="${esc(o.v)}"${o.sub ? ` title="${esc(o.sub)}"` : ''}><b>${esc(o.l)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</button>`).join('')}</div>${ends}`;
  }
  function chips(path, opts, extra = '') {
    opts = normOpts(opts);
    return `<div class="chips" data-p="${esc(path)}" data-kind="many"${extra}>${opts.map((o) =>
      `<button type="button" data-v="${esc(o.v)}" title="${esc(o.l)}"><b>${esc(o.v)}</b> ${esc(o.sub || o.l)}</button>`).join('')}</div>`;
  }
  const legendBox = (lines) => `<details class="legend" open><summary>Keterangan kode</summary><ul>${lines.filter(Boolean).map((l) => `<li>${l}</li>`).join('')}</ul></details>`;
  const fieldInputs = (base, o) => (o.fields || (o.other ? [{ k: 'txt', ph: o.ph || 'sebutkan' }] : [])).map((f) =>
    `<input class="inp sm" ${f.num ? 'type="number" inputmode="numeric" min="1950" max="2100"' : 'type="text"'} data-p="${esc(base + '__' + o.v + '__' + f.k)}" placeholder="${esc(f.ph || '')}">`).join('');

  function optList(q, kind) {
    const one = kind === 'one';
    const renderOpt = (o) => {
      const sub = (o.fields || o.other) ? `<div class="sub" data-when="${esc(q.id + '=' + o.v)}">${fieldInputs(q.id, o)}</div>` : '';
      return `<button type="button" class="opt" data-v="${esc(o.v)}"><span class="box ${one ? 'rd' : 'ck'}"></span><span class="ol">${esc(o.l)}</span></button>${sub}`;
    };
    const excl = allOpts(q).filter((o) => o.excl).map((o) => o.v).join(',');
    const attrs = `data-p="${esc(q.id)}" data-kind="${kind}"${q.max ? ` data-max="${q.max}"` : ''}${excl ? ` data-excl="${esc(excl)}"` : ''}`;
    const inline = q.inline && !allOpts(q).some((o) => o.fields || o.other) ? ' inline' : '';
    if (q.groups) {
      return `<div class="opts${inline}" ${attrs}>${q.groups.map((g) => `<div class="grp">${esc(g.group)}</div>${normOpts(g.options).map((o) => renderOpt(Object.assign({}, o, { l: o.v + ' · ' + o.l }))).join('')}`).join('')}</div>`;
    }
    return `<div class="opts${inline}" ${attrs}>${normOpts(q.options).map(renderOpt).join('')}</div>`;
  }

  const COLNAME = { keb: 'Keberadaan', frek: 'Frekuensi/bulan', wadah: 'Wadah', bukti: 'Bukti', mampu: 'Kemampuan', penting: 'Penting', puas: 'Puas', kendala: 'Kendala' };

  function renderQ(q) {
    const S = window.EKQ.SCALES; const L = window.EKQ.LEG;
    let body = '';
    switch (q.type) {
      case 'info': return `<div class="info">${q.html}</div>`;
      case 'text': body = `<input class="inp" type="text" data-p="${q.id}" placeholder="${esc(q.placeholder || '')}" autocomplete="off">`; break;
      case 'date': body = `<input class="inp" type="date" data-p="${q.id}">`; break;
      case 'tel': body = `<input class="inp" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" data-p="${q.id}" placeholder="${esc(q.placeholder || '')}">`; break;
      case 'textarea': body = `<textarea class="inp" rows="3" data-p="${q.id}" placeholder="tulis singkat …"></textarea>`; break;
      case 'number': body = `<div class="numrow"><input class="inp num" type="number" inputmode="numeric" data-p="${q.id}" min="${q.min ?? 0}" max="${q.max ?? ''}"><span class="unit">${esc(q.unit || '')}</span></div>`; break;
      case 'numbers': body = `<div class="numrow">${q.fields.map((f) => `<input class="inp num" type="number" inputmode="numeric" data-p="${q.id}|${f.k}" min="0" max="${f.max ?? ''}"><span class="unit">${esc(f.unit)}</span>`).join('')}</div>`; break;
      case 'radio': body = optList(q, 'one'); break;
      case 'check': body = optList(q, 'many') + (q.max ? `<div class="counter" data-count="${q.id}" data-max="${q.max}"></div>` : ''); break;
      case 'codereason': {
        const opts = normOpts(q.options);
        body = `${q.from ? '<div class="hint" style="margin:-4px 0 8px">Pilihan di bawah mengikuti kendala yang dicentang di atas.</div>' : ''}<div class="opts" data-p="${q.id}|kode" data-kind="one"${q.from ? ` data-from="${q.from}"` : ''}>${opts.map((o) => `<button type="button" class="opt" data-v="${esc(o.v)}"><span class="box rd"></span><span class="ol"><b>${esc(o.v)}</b> · ${esc(o.l)}</span></button>`).join('')}</div>
          <textarea style="margin-top:8px" class="inp" rows="2" data-p="${q.id}|alasan" placeholder="alasannya …"></textarea>`;
        break;
      }
      case 'wadah': {
        const rows = normRows(q.rows);
        body = (q.note ? `<div class="info note">${esc(q.note)}</div>` : '') + legendBox([L.FREQ, L.BUKTI]) + `<div class="grid">${rows.map((r) => `
          <div class="row" data-row="${r.c}">
            <div class="rh"><span class="code">${r.c}</span><span>${esc(r.l)}</span></div>
            ${r.other ? `<div class="sub" data-when="${q.id}|${r.c}|ada=1"><input class="inp sm" type="text" data-p="${q.id}|${r.c}|txt" placeholder="sebutkan wadahnya"></div>` : ''}
            <div class="cells">
              <div class="cell"><span class="cl">Ada?</span>${seg(`${q.id}|${r.c}|ada`, S.YT)}</div>
              <div class="cell" data-en="${q.id}|${r.c}|ada=1"><span class="cl">Frekuensi/bulan</span>${seg(`${q.id}|${r.c}|frek`, S.FREQ, 'freq')}</div>
              <div class="cell" data-en="${q.id}|${r.c}|ada=1"><span class="cl">${esc(q.buktiLabel || 'Bukti')}</span>${seg(`${q.id}|${r.c}|bukti`, S.YT)}</div>
            </div>
          </div>`).join('')}</div>`;
        break;
      }
      case 'pembinaan': {
        const wadahLegend = q.wadah.map((w) => `${w[0]} ${esc(w[1])}`).join(' · ');
        const kendalaLegend = q.kendala ? normOpts(q.kendala).map((o) => `<b>${o.v}</b> ${esc(o.l)}`).join(' · ') : '';
        const scaleLeg = q.cols.map((c) => (L.SCALE[c] ? `${COLNAME[c]}: ${L.SCALE[c]}` : '')).filter(Boolean);
        body = legendBox([`Keberadaan: ${L.SKT}`, L.FREQ, `Wadah: ${wadahLegend}`, L.BUKTI, ...scaleLeg, kendalaLegend ? `Kendala: ${kendalaLegend}` : '']) +
          q.groups.map((g) => `<div class="pgroup"><div class="pgt">${esc(g.title)}</div>${normRows(g.rows).map((r) => {
            const na = r.na || []; const P = `${q.id}|${r.c}`;
            const en = `${P}|keb=S,K`;
            const cell = (c) => {
              if (na.includes(c)) return `<div class="cell na"><span class="cl">${COLNAME[c]}</span><span class="dash">— tidak perlu diisi</span></div>`;
              switch (c) {
                case 'keb': return `<div class="cell"><span class="cl">Keberadaan</span>${seg(P + '|keb', S.SKT, 'skt')}</div>`;
                case 'frek': return `<div class="cell" data-en="${en}"><span class="cl">Frekuensi/bulan</span>${seg(P + '|frek', S.FREQ, 'freq')}</div>`;
                case 'wadah': return `<div class="cell" data-en="${en}"><span class="cl">Wadah <i>(boleh lebih dari satu)</i></span>${chips(P + '|wadah', q.wadah)}</div>`;
                case 'bukti': return `<div class="cell" data-en="${en}"><span class="cl">Bukti</span>${seg(P + '|bukti', S.YT)}</div>`;
                case 'mampu': return `<div class="cell"><span class="cl">Kemampuan (1–5)</span>${seg(P + '|mampu', S.MAMPU, 'five')}</div>`;
                case 'penting': return `<div class="cell"><span class="cl">Penting (1–5)</span>${seg(P + '|penting', S.PENTING, 'five')}</div>`;
                case 'puas': return `<div class="cell"><span class="cl">Puas (1–5)</span>${seg(P + '|puas', S.PUAS, 'five')}</div>`;
                case 'kendala': {
                  const oth = normOpts(q.kendala).find((o) => o.other);
                  return `<div class="cell"><span class="cl">Kendala <i>(kosongkan bila tidak ada)</i></span>${chips(P + '|kendala', q.kendala)}${oth ? `<div class="sub" data-when="${P}|kendala=${oth.v}"><input class="inp sm" type="text" data-p="${P}|kendala_txt" placeholder="kendala lainnya"></div>` : ''}</div>`;
                }
              }
              return '';
            };
            return `<div class="row" data-row="${r.c}"><div class="rh"><span class="code">${r.c}</span><span><i class="subj">${esc(q.subject)}</i> ${esc(r.l)}</span></div><div class="cells">${q.cols.map(cell).join('')}</div></div>`;
          }).join('')}</div>`).join('');
        break;
      }
      case 'matrix': {
        const rows = normRows(q.rows);
        const legs = q.cols.map((c) => c.legend).filter(Boolean);
        const single = q.cols.length === 1 && !q.cols[0].l;
        body = (legs.length ? legendBox(legs) : '') + `<div class="grid">${rows.map((r) => `
          <div class="row" data-row="${r.c}">
            <div class="rh">${/^\d+$/.test(r.c) || r.c === 'SKP' ? '' : `<span class="code">${r.c}</span>`}<span>${esc(r.l)}</span></div>
            ${r.other ? `<div class="sub"><input class="inp sm" type="text" data-p="${q.id}|${r.c}|txt" placeholder="sebutkan (bila ada)"></div>` : ''}
            <div class="cells${single ? ' single' : ''}">${q.cols.map((c) => {
              const en = c.onlyIf ? ` data-en="${q.id}|${r.c}|${c.onlyIf}"` : '';
              const lab = c.l ? `<span class="cl">${esc(c.l)}</span>` : '';
              if (c.input) return `<div class="cell"${en}>${lab}<input class="inp sm" type="${c.input}" ${c.input === 'number' ? 'inputmode="numeric" min="0"' : ''} data-p="${q.id}|${r.c}|${c.k}"></div>`;
              const o = normOpts(c.opts);
              return `<div class="cell"${en}>${lab}${seg(`${q.id}|${r.c}|${c.k}`, c.opts, o.length === 5 && o[0].lo ? 'five' : (o.length === 3 && o[0].v === 'S' ? 'skt' : ''))}</div>`;
            }).join('')}</div>
          </div>`).join('')}</div>`;
        break;
      }
    }
    const req = isOptional(q) ? '' : '<span class="req" title="wajib">*</span>';
    return `<section class="q q-${q.type}" id="q-${esc(q.id)}" data-q="${esc(q.id)}"${q.showIf ? ` data-show="${esc(q.showIf)}"` : ''}>
      ${q.label ? `<div class="qh"><div class="ql">${esc(q.label)} ${req}</div>${q.hint ? `<div class="hint">${esc(q.hint)}</div>` : ''}</div>` : ''}
      ${body}<div class="qerr"></div></section>`;
  }
  const isOptional = (q) => q.optional || q.type === 'info' || (q.type === 'codereason' && q.requireIfFrom);

  // ---------- sinkronisasi tampilan ----------
  function refresh(root, A) {
    for (let pass = 0; pass < 3; pass++) {
      root.querySelectorAll('[data-show]').forEach((el) => {
        const ok = cond(A, el.dataset.show); el.hidden = !ok;
        if (!ok) clearQ(A, el.dataset.q);
      });
      root.querySelectorAll('[data-when]').forEach((el) => {
        const ok = cond(A, el.dataset.when); el.hidden = !ok;
        if (!ok) el.querySelectorAll('[data-p]').forEach((i) => setP(A, i.dataset.p, undefined));
      });
      root.querySelectorAll('[data-en]').forEach((el) => {
        const ok = cond(A, el.dataset.en); el.classList.toggle('off', !ok);
        if (!ok) el.querySelectorAll('[data-p]').forEach((i) => setP(A, i.dataset.p, undefined));
      });
      root.querySelectorAll('[data-from]').forEach((el) => {
        const src = A[el.dataset.from]; const has = Array.isArray(src) && src.length;
        const cur = getP(A, el.dataset.p);
        el.querySelectorAll('button').forEach((b) => { b.hidden = has && !src.includes(b.dataset.v); });
        if (has && cur && !src.includes(cur)) setP(A, el.dataset.p, undefined);
      });
    }
    root.querySelectorAll('[data-kind]').forEach((g) => {
      const cur = getP(A, g.dataset.p);
      g.querySelectorAll(':scope > button[data-v]').forEach((b) => {
        const on = Array.isArray(cur) ? cur.includes(b.dataset.v) : cur === b.dataset.v;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      });
    });
    root.querySelectorAll('input[data-p],textarea[data-p]').forEach((i) => {
      if (document.activeElement === i) return;
      const v = getP(A, i.dataset.p) ?? ''; if (i.value !== String(v)) i.value = v;
    });
    root.querySelectorAll('[data-count]').forEach((c) => {
      const n = (A[c.dataset.count] || []).length; c.textContent = `${n} dari maksimal ${c.dataset.max} dipilih`;
      c.classList.toggle('full', n >= +c.dataset.max);
    });
    root.querySelectorAll('[data-codelabel]').forEach((c) => {
      const q = findQ(c.dataset.codelabel, root.__form); const v = getP(A, c.dataset.codelabel + '|kode');
      const o = q && normOpts(q.options).find((x) => x.v === v); c.textContent = o ? `${o.v} — ${o.l}` : '';
    });
  }
  function findQ(id, form) { if (!form) return null; for (const s of form.sections) for (const q of s.items) if (q.id === id) return q; return null; }

  function bind(root, A, form, onChange) {
    root.__form = form;
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]'); if (!b) return;
      const g = b.parentElement; if (!g || !g.dataset.kind || b.closest('.off')) return;
      e.preventDefault();
      const p = g.dataset.p; const v = b.dataset.v; const cur = getP(A, p);
      if (g.dataset.kind === 'one') setP(A, p, cur === v ? undefined : v);
      else {
        let arr = Array.isArray(cur) ? cur.slice() : [];
        const excl = (g.dataset.excl || '').split(',').filter(Boolean);
        if (arr.includes(v)) arr = arr.filter((x) => x !== v);
        else {
          if (excl.includes(v)) arr = [];
          else arr = arr.filter((x) => !excl.includes(x));
          const max = +g.dataset.max || 0;
          if (max && arr.length >= max) { window.EKQUI && EKQUI.toast(`Maksimal ${max} pilihan. Batalkan salah satu dulu.`); return; }
          arr.push(v);
        }
        setP(A, p, arr);
      }
      const q = b.closest('.q'); if (q) clearErr(q);
      refresh(root, A); onChange && onChange();
    });
    root.addEventListener('input', (e) => {
      const i = e.target.closest('[data-p]'); if (!i || !('value' in i)) return;
      setP(A, i.dataset.p, i.value);
      const q = i.closest('.q'); if (q) clearErr(q);
      onChange && onChange();
    });
    root.addEventListener('change', () => refresh(root, A));
  }
  const clearErr = (q) => { q.classList.remove('err'); q.querySelectorAll('.row.err').forEach((r) => r.classList.remove('err')); const e = q.querySelector('.qerr'); if (e) e.textContent = ''; };

  // ---------- validasi ----------
  function validateQ(q, A) {
    const errs = []; const rows = new Set();
    if (q.type === 'info' || !cond(A, q.showIf)) return { errs, rows };
    const v = A[q.id];
    const need = (val) => !empty(val);
    switch (q.type) {
      case 'text': case 'textarea': case 'date':
        if (!q.optional && !need(String(v ?? '').trim())) errs.push('Wajib diisi.'); break;
      case 'tel': {
        const t = String(v ?? '').trim();
        if (!t) { if (!q.optional) errs.push('Wajib diisi.'); }
        else if (!/^\+?[0-9][0-9 \-]{7,18}$/.test(t)) errs.push('Isi nomor HP yang benar, mis. 081234567890.');
        break;
      }
      case 'number':
        if (!need(v)) { if (!q.optional) errs.push('Wajib diisi.'); }
        else if (isNaN(+v) || +v < (q.min ?? 0) || (q.max != null && +v > q.max)) errs.push(`Isi angka ${q.min ?? 0}–${q.max}.`);
        break;
      case 'numbers':
        q.fields.forEach((f) => { const x = getP(A, `${q.id}|${f.k}`); if (!need(x)) errs.push(`Isi ${f.unit}.`); else if (+x < 0 || (f.max != null && +x > f.max)) errs.push(`${f.unit} maksimal ${f.max}.`); });
        break;
      case 'radio': {
        if (!need(v)) { if (!q.optional) errs.push('Pilih salah satu.'); break; }
        const o = allOpts(q).find((x) => x.v === v);
        (o && (o.fields || (o.other ? [{ k: 'txt' }] : [])) || []).forEach((f) => {
          const x = String(A[`${q.id}__${v}__${f.k}`] ?? '').trim();
          if (!need(x)) errs.push('Lengkapi isian pada pilihan yang dicentang.');
          else if (f.num && !(/^\d{4}$/.test(x) && +x >= 1950 && +x <= 2100)) errs.push('Isi tahun dengan 4 angka, mis. 2025.');
        });
        break;
      }
      case 'check': {
        if (!need(v)) { if (!q.optional) errs.push('Pilih minimal satu.'); break; }
        if (q.max && v.length > q.max) errs.push(`Maksimal ${q.max} pilihan.`);
        allOpts(q).filter((o) => o.other && v.includes(o.v)).forEach((o) => { if (!need(String(A[`${q.id}__${o.v}__txt`] ?? '').trim())) errs.push(`Tulis keterangan untuk “${o.l}”.`); });
        break;
      }
      case 'codereason': {
        const src = q.from ? A[q.from] : null;
        if (q.requireIfFrom && !(Array.isArray(src) && src.length)) break;
        if (!need(getP(A, q.id + '|kode'))) errs.push('Pilih kodenya.');
        if (!need(String(getP(A, q.id + '|alasan') ?? '').trim())) errs.push('Tulis alasannya.');
        break;
      }
      case 'wadah':
        normRows(q.rows).forEach((r) => {
          const R = getP(A, `${q.id}|${r.c}`) || {};
          if (!need(R.ada)) { rows.add(r.c); return; }
          if (R.ada === '1') { if (!need(R.frek) || !need(R.bukti)) rows.add(r.c); if (r.other && !need(String(R.txt ?? '').trim())) rows.add(r.c); }
        });
        if (rows.size) errs.push(`Lengkapi baris: ${[...rows].join(', ')}.`);
        break;
      case 'pembinaan':
        q.groups.forEach((g) => normRows(g.rows).forEach((r) => {
          const R = getP(A, `${q.id}|${r.c}`) || {}; const na = r.na || [];
          if (!need(R.keb)) { rows.add(r.c); return; }
          const active = R.keb !== 'T';
          q.cols.forEach((c) => {
            if (c === 'keb' || c === 'kendala' || na.includes(c)) return;
            if (['frek', 'wadah', 'bukti'].includes(c) && !active) return;
            if (!need(R[c])) rows.add(r.c);
          });
          const kOth = q.kendala && normOpts(q.kendala).find((o) => o.other);
          if (kOth && (R.kendala || []).includes(kOth.v) && !need(String(R.kendala_txt ?? '').trim())) rows.add(r.c);
        }));
        if (rows.size) errs.push(`Lengkapi kegiatan: ${[...rows].join(', ')}.`);
        break;
      case 'matrix':
        normRows(q.rows).forEach((r) => {
          const R = getP(A, `${q.id}|${r.c}`) || {};
          if (r.optional && !Object.keys(R).length) return;
          if (r.other && !need(String(R.txt ?? '').trim())) { rows.add(r.c); return; }
          q.cols.forEach((c) => { if (c.optional || c.input) return; if (c.onlyIf && !cond(R, c.onlyIf)) return; if (!need(R[c.k])) rows.add(r.c); });
        });
        if (rows.size) errs.push('Lengkapi setiap baris.');
        break;
    }
    return { errs, rows };
  }
  function validateSection(root, sec, A) {
    let bad = 0; let first = null;
    sec.items.forEach((q) => {
      const { errs, rows } = validateQ(q, A);
      const el = root.querySelector(`[data-q="${CSS.escape(q.id)}"]`);
      if (!el) return;
      clearErr(el);
      if (errs.length) {
        bad++; el.classList.add('err'); el.querySelector('.qerr').textContent = errs[0];
        rows.forEach((c) => { const r = el.querySelector(`.row[data-row="${CSS.escape(c)}"]`); if (r) r.classList.add('err'); });
        if (!first) first = el.querySelector('.row.err') || el;
      }
    });
    return { bad, first };
  }
  const validateAll = (form, A) => form.sections.map((s) => ({ sec: s, bad: s.items.filter((q) => validateQ(q, A).errs.length).length }));

  // ---------- ekspor ----------
  const san = (s) => String(s).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  const optCodes = (opts) => normOpts(opts).map((o) => `${o.v}=${o.l}`).join('; ');
  function columns(form) {
    const cols = [];
    const add = (key, label, get, codes = '') => cols.push({ key: san(key), label, get, codes });
    form.sections.forEach((s) => s.items.forEach((q) => {
      const vis = (A) => cond(A, q.showIf);
      switch (q.type) {
        case 'info': break;
        case 'text': case 'textarea': case 'date': case 'tel': add(q.id, q.label, (A) => A[q.id] ?? ''); break;
        case 'number': add(q.id, `${q.label} (${q.unit})`, (A) => (A[q.id] !== undefined ? +A[q.id] : '')); break;
        case 'numbers': q.fields.forEach((f) => add(`${q.id}_${f.k}`, `${q.label} (${f.unit})`, (A) => { const x = getP(A, `${q.id}|${f.k}`); return x !== undefined ? +x : ''; })); break;
        case 'radio':
          add(q.id, q.label, (A) => A[q.id] ?? '', optCodes(q.options));
          normOpts(q.options).forEach((o) => (o.fields || (o.other ? [{ k: 'txt' }] : [])).forEach((f) => add(`${q.id}_${o.v}_${f.k}`, `${q.label} — ${o.l}: ${f.ph || 'keterangan'}`, (A) => A[`${q.id}__${o.v}__${f.k}`] ?? '')));
          break;
        case 'check':
          allOpts(q).forEach((o) => {
            const key = String(o.v).startsWith(q.id.replace(/-/g, '')) || String(o.v).startsWith(q.id + '-') ? o.v : `${q.id}_${o.v}`;
            add(key, `${q.label} — ${o.l}`, (A) => (vis(A) ? ((Array.isArray(A[q.id]) ? A[q.id] : []).includes(o.v) ? 1 : 0) : ''), '1=dipilih; 0=tidak');
            if (o.other) add(key + '_txt', `${q.label} — ${o.l} (keterangan)`, (A) => A[`${q.id}__${o.v}__txt`] ?? '');
          });
          break;
        case 'codereason':
          add(q.id + '_kode', q.label + ' — kode', (A) => getP(A, q.id + '|kode') ?? '', optCodes(q.options));
          add(q.id + '_alasan', q.label + ' — alasan', (A) => getP(A, q.id + '|alasan') ?? '');
          break;
        case 'wadah':
          normRows(q.rows).forEach((r) => {
            const P = `${q.id}|${r.c}`;
            add(`${q.id}_${r.c}_ada`, `${r.c} ${r.l} — Ada?`, (A) => getP(A, P + '|ada') ?? '', '1=Ya; 0=Tidak');
            add(`${q.id}_${r.c}_frek`, `${r.c} ${r.l} — Frekuensi/bulan`, (A) => { const x = getP(A, P + '|frek'); return x ? +x : ''; }, '4=≥4×; 3=2–3×; 2=1×; 1=<1×');
            add(`${q.id}_${r.c}_bukti`, `${r.c} ${r.l} — Bukti`, (A) => getP(A, P + '|bukti') ?? '', '1=Ya; 0=Tidak');
            if (r.other) add(`${q.id}_${r.c}_txt`, `${r.c} ${r.l} — sebutkan`, (A) => getP(A, P + '|txt') ?? '');
          });
          break;
        case 'pembinaan':
          q.groups.forEach((g) => normRows(g.rows).forEach((r) => {
            const P = `${q.id}|${r.c}`;
            q.cols.forEach((c) => {
              const codes = { keb: 'S=Selalu/rutin; K=Kadang-kadang; T=Tidak pernah', frek: '4=≥4×; 3=2–3×; 2=1×; 1=<1×', bukti: '1=Ya; 0=Tidak', wadah: q.wadah.map((w) => `${w[0]}=${w[1]}`).join('; '), kendala: q.kendala ? optCodes(q.kendala) : '', mampu: '1–5 (1 sangat sulit … 5 sangat mudah)', penting: '1–5 (1 sangat tidak penting … 5 sangat penting)', puas: '1–5 (1 sangat tidak puas … 5 sangat puas)' }[c];
              add(`${q.id}_${r.c}_${c}`, `${r.c} ${q.subject} ${r.l} — ${COLNAME[c]}`, (A) => {
                const x = getP(A, `${P}|${c}`);
                if (Array.isArray(x)) return x.join(';');
                if (x === undefined) return (r.na || []).includes(c) ? '' : '';
                return ['frek', 'mampu', 'penting', 'puas'].includes(c) ? +x : x;
              }, codes);
            });
            if (q.kendala && normOpts(q.kendala).some((o) => o.other)) add(`${q.id}_${r.c}_kendala_txt`, `${r.c} — kendala lainnya`, (A) => getP(A, P + '|kendala_txt') ?? '');
          }));
          break;
        case 'matrix':
          normRows(q.rows).forEach((r) => {
            if (r.other) add(`${q.id}_${r.c}_txt`, `${q.label} — ${r.l} (sebutkan)`, (A) => getP(A, `${q.id}|${r.c}|txt`) ?? '');
            q.cols.forEach((c) => {
              const key = c.k === 'v' ? `${q.id}_${r.c}` : `${q.id}_${r.c}_${c.k}`;
              const numeric = c.input === 'number' || (c.opts && normOpts(c.opts).every((o) => /^\d$/.test(o.v)) && normOpts(c.opts).length === 5);
              add(key, `${q.label} — ${r.l}${c.l ? ' — ' + c.l : ''}`, (A) => { const x = getP(A, `${q.id}|${r.c}|${c.k}`); return x === undefined ? '' : numeric ? +x : x; }, c.opts ? optCodes(c.opts) : '');
            });
          });
          break;
      }
    }));
    const seen = {};
    cols.forEach((c) => { if (seen[c.key]) c.key += '_' + (++seen[c.key]); else seen[c.key] = 1; });
    return cols;
  }

  // ---------- tampilan jawaban (admin) ----------
  function readable(form, A) {
    const lab = (opts, v) => { const o = normOpts(opts).find((x) => x.v === v); return o ? o.l + (o.sub ? ` (${o.sub})` : '') : v; };
    const out = [];
    form.sections.forEach((s) => {
      const items = [];
      s.items.forEach((q) => {
        if (q.type === 'info' || !cond(A, q.showIf)) return;
        let html = '';
        switch (q.type) {
          case 'text': case 'textarea': case 'date': case 'tel': html = esc(A[q.id] || '—'); break;
          case 'number': html = A[q.id] !== undefined ? `${esc(A[q.id])} ${esc(q.unit)}` : '—'; break;
          case 'numbers': html = q.fields.map((f) => `${esc(getP(A, `${q.id}|${f.k}`) ?? '–')} ${esc(f.unit)}`).join(', '); break;
          case 'radio': {
            const v = A[q.id]; if (v === undefined) { html = '—'; break; }
            const o = allOpts(q).find((x) => x.v === v);
            const extra = (o && (o.fields || (o.other ? [{ k: 'txt' }] : [])) || []).map((f) => A[`${q.id}__${v}__${f.k}`]).filter(Boolean);
            html = esc(lab(q.options, v)) + (extra.length ? ` — <i>${esc(extra.join(', '))}</i>` : ''); break;
          }
          case 'check': {
            const v = Array.isArray(A[q.id]) ? A[q.id] : []; const opts = allOpts(q);
            html = v.length ? `<ul>${v.map((x) => { const o = opts.find((y) => y.v === x); const t = A[`${q.id}__${x}__txt`]; return `<li>${esc(o ? (/[A-Z]/.test(o.v) ? o.v + ' ' : '') + o.l : x)}${t ? ` — <i>${esc(t)}</i>` : ''}</li>`; }).join('')}</ul>` : '—';
            break;
          }
          case 'codereason': html = getP(A, q.id + '|kode') ? `<b>${esc(getP(A, q.id + '|kode'))}</b> ${esc(lab(q.options, getP(A, q.id + '|kode')))} — <i>${esc(getP(A, q.id + '|alasan') || '')}</i>` : '—'; break;
          case 'wadah':
            html = `<table class="mini"><tr><th></th><th>Ada</th><th>Frek</th><th>Bukti</th></tr>${normRows(q.rows).map((r) => { const R = getP(A, `${q.id}|${r.c}`) || {}; return `<tr><td><b>${r.c}</b> ${esc(r.l)}${R.txt ? ` <i>(${esc(R.txt)})</i>` : ''}</td><td>${R.ada === '1' ? 'Ya' : R.ada === '0' ? 'Tidak' : '–'}</td><td>${esc(R.frek || '')}</td><td>${R.bukti === '1' ? 'Ya' : R.bukti === '0' ? 'Tidak' : ''}</td></tr>`; }).join('')}</table>`;
            break;
          case 'pembinaan':
            html = `<table class="mini"><tr><th></th>${q.cols.map((c) => `<th>${COLNAME[c].replace('/bulan', '')}</th>`).join('')}</tr>${q.groups.flatMap((g) => normRows(g.rows)).map((r) => { const R = getP(A, `${q.id}|${r.c}`) || {}; return `<tr><td><b>${r.c}</b> ${esc(r.l)}</td>${q.cols.map((c) => { let x = R[c]; if (Array.isArray(x)) x = x.join(', '); if (c === 'bukti') x = x === '1' ? 'Ya' : x === '0' ? 'Tidak' : ''; if (c === 'kendala' && R.kendala_txt) x += ` (${R.kendala_txt})`; return `<td>${esc(x ?? '')}</td>`; }).join('')}</tr>`; }).join('')}</table>`;
            break;
          case 'matrix':
            html = `<table class="mini"><tr><th></th>${q.cols.map((c) => `<th>${esc(c.l || 'Jawaban')}</th>`).join('')}</tr>${normRows(q.rows).map((r) => { const R = getP(A, `${q.id}|${r.c}`) || {}; return `<tr><td>${esc(r.l)}${R.txt ? ` <i>(${esc(R.txt)})</i>` : ''}</td>${q.cols.map((c) => `<td>${esc(c.opts ? (R[c.k] !== undefined ? lab(c.opts, R[c.k]) : '') : (R[c.k] ?? ''))}</td>`).join('')}</tr>`; }).join('')}</table>`;
            break;
        }
        items.push(`<div class="ans"><div class="al">${esc(q.label || q.id)}</div><div class="av">${html}</div></div>`);
      });
      out.push(`<h4>${esc(s.code)}. ${esc(s.title)}</h4>${items.join('')}`);
    });
    return out.join('');
  }

  // Jawaban lama (sebelum agenda rakor ditambah 2 pilihan): kode -7/-8 bergeser menjadi -9/-10
  function migrate(rec) {
    if (!rec || rec.sv >= 2 || !rec.answers) return rec;
    const A = JSON.parse(JSON.stringify(rec.answers));
    [['W10b', 'W10'], ['B10b', 'B10b']].forEach(([id, p]) => {
      if (!Array.isArray(A[id])) return;
      A[id] = A[id].map((v) => (v === `${p}-7` ? `${p}-9` : v === `${p}-8` ? `${p}-10` : v));
      const ok = `${id}__${p}-8__txt`; if (ok in A) { A[`${id}__${p}-10__txt`] = A[ok]; delete A[ok]; }
    });
    return Object.assign({}, rec, { answers: A, sv: 2 });
  }

  window.EKQE = { migrate, esc, normOpts, normRows, getP, setP, cond, renderQ, refresh, bind, validateQ, validateSection, validateAll, columns, readable, findQ };
})();
