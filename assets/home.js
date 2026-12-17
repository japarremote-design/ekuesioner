/* e-Kuesioner — beranda */
(function () {
  const E = window.EKQ;
  document.getElementById('judul').textContent = E.JUDUL;
  document.getElementById('peneliti').textContent = E.PENELITI;
  const hasDraft = (id) => { try { return !!localStorage.getItem('ekq_draft_' + id); } catch (e) { return false; } };
  document.getElementById('cards').innerHTML = E.ORDER.map((id) => {
    const f = E.FORMS[id];
    return `<a class="kcard" href="isi?k=${id}"><span class="no">${f.no}</span><b>${f.short}</b><small>${f.who}</small><small>± ${f.minutes} menit</small>${hasDraft(id) ? '<span class="draft">ada isian tersimpan</span>' : ''}<span class="go">Mulai isi →</span></a>`;
  }).join('');
})();
