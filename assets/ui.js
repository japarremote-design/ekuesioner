/* Pop-up & toast */
(function () {
  const ICON = {
    ok: '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>',
    warn: '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M26 14v16M26 37v1"/></svg>',
    err: '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M18 18l16 16M34 18L18 34"/></svg>',
    q: '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M20 20a6 6 0 1 1 8 5.6c-1.4.6-2 1.6-2 3V31M26 37v1"/></svg>',
    load: '<div class="spin"></div>',
  };
  function modal({ title = '', html = '', icon = 'q', buttons = [{ label: 'OK', primary: true, value: true }], wide = false, dismiss = true } = {}) {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'mdl-wrap';
      wrap.innerHTML = `<div class="mdl ${wide ? 'wide' : ''} ic-${icon}" role="dialog" aria-modal="true">
        ${icon && !wide ? `<div class="mdl-ic">${ICON[icon] || ''}</div>` : ''}
        ${title ? `<h3>${title}</h3>` : ''}<div class="mdl-body">${html}</div>
        ${buttons.length ? `<div class="mdl-btns">${buttons.map((b, i) => `<button type="button" class="btn ${b.primary ? 'primary' : b.danger ? 'danger' : 'ghost'}" data-i="${i}">${b.label}</button>`).join('')}</div>` : ''}
      </div>`;
      const close = (v) => { wrap.classList.add('out'); setTimeout(() => wrap.remove(), 180); document.removeEventListener('keydown', onKey); resolve(v); };
      const onKey = (e) => { if (e.key === 'Escape' && dismiss) close(undefined); };
      wrap.addEventListener('click', (e) => {
        const b = e.target.closest('.mdl-btns button'); if (b) return close(buttons[+b.dataset.i].value);
        if (e.target === wrap && dismiss) close(undefined);
      });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(wrap);
      requestAnimationFrame(() => wrap.classList.add('in'));
      wrap.__close = close;
      const f = wrap.querySelector('.btn.primary'); if (f) f.focus({ preventScroll: true });
    });
  }
  function loading(text = 'Memproses …') {
    modal({ title: text, icon: 'load', buttons: [], dismiss: false });
    const all = document.querySelectorAll('.mdl-wrap'); const w = all[all.length - 1];
    return () => w && w.__close && w.__close();
  }
  let tt;
  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600);
  }
  window.EKQUI = { modal, toast, loading };
})();
