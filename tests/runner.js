/* Pelari tes sederhana tanpa pustaka tambahan. Buka tests/index.html di browser untuk menjalankan semua tes. */
(function (global) {
  'use strict';
  const daftar = [];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const uji = (nama, fn) => daftar.push({ nama: nama, fn: fn });
  const benar = (kondisi, pesan) => { if (!kondisi) throw new Error(pesan || 'Kondisi tidak terpenuhi'); };
  const sama = (aktual, harapan) => {
    if (aktual !== harapan) throw new Error('Harapan ' + JSON.stringify(harapan) + ', hasil ' + JSON.stringify(aktual));
  };

  function jalankan() {
    const hasil = daftar.map(t => {
      try { t.fn(); return { nama: t.nama, lulus: true }; }
      catch (e) { return { nama: t.nama, lulus: false, pesan: e.message }; }
    });
    const gagal = hasil.filter(h => !h.lulus).length;
    const kotak = document.getElementById('hasil');
    if (kotak) {
      kotak.innerHTML = '<h2 class="ringkas-tes ' + (gagal ? 'gagal' : 'lulus') + '">' + (hasil.length - gagal) + ' dari ' + hasil.length + ' tes lulus</h2><ul>' +
        hasil.map(h => '<li class="' + (h.lulus ? 'lulus' : 'gagal') + '">' + (h.lulus ? '\u2713 ' : '\u2717 ') + esc(h.nama) + (h.pesan ? ' &mdash; ' + esc(h.pesan) : '') + '</li>').join('') + '</ul>';
    }
    return hasil;
  }

  global.Tes = { uji: uji, benar: benar, sama: sama, jalankan: jalankan };
})(window);
