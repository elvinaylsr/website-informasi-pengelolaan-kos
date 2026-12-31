/* Pintasan keyboard untuk halaman data: tekan / untuk mencari, tekan N untuk menambah data. */
(function () {
  'use strict';
  const q = document.querySelector('#q'), add = document.querySelector('#add');
  if (!q || !add) return;
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target, mengetik = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if (mengetik || document.querySelector('.overlay')) return;
    if (e.key === '/') { e.preventDefault(); q.focus(); }
    else if (e.key === 'n' || e.key === 'N') { e.preventDefault(); add.click(); }
  });
  q.placeholder = 'Cari data...  (tekan /)'; add.title = 'Pintasan: tekan N';
})();
