/* Kartu "Cadangkan dan Pulihkan Data" pada halaman Pengaturan. */
(function () {
  'use strict';
  const stack = K.$('.stack');
  if (!stack) return;
  const LABEL = { kamar: 'Kamar', penghuni: 'Penghuni', sewa: 'Penyewaan', bayar: 'Pembayaran', keluhan: 'Keluhan' };

  const kartu = document.createElement('div');
  kartu.className = 'card pad'; kartu.id = 'cadangan';
  kartu.innerHTML = '<b>Cadangkan dan Pulihkan Data</b>' +
    '<p class="hint">Unduh seluruh data (kamar, penghuni, sewa, pembayaran, keluhan, profil, dan akun) sebagai berkas JSON. Berkas itu bisa dipulihkan kapan saja, misalnya setelah data di-reset atau saat berpindah browser. Password akun tidak ikut dicadangkan.</p>' +
    '<div class="actions"><button class="btn" type="button" id="unduh-cadangan">Unduh Cadangan</button>' +
    '<label class="btn ghost" for="pilih-cadangan">Pulihkan dari Berkas</label><input type="file" id="pilih-cadangan" accept="application/json,.json" hidden></div>';
  stack.insertBefore(kartu, stack.lastElementChild); /* sebelum kartu Reset Data */

  K.$('#unduh-cadangan').onclick = () => {
    const berkas = Cadangan.bangun(k => DB.get(k), new Date().toISOString());
    const blob = new Blob([JSON.stringify(berkas, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = Cadangan.namaBerkas(K.today());
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    K.toast('Cadangan berhasil diunduh');
  };

  function bacaBerkas(f) {
    const r = new FileReader();
    r.onerror = () => K.toast('Berkas tidak bisa dibaca', 'err');
    r.onload = () => {
      let berkas;
      try { berkas = JSON.parse(r.result); } catch (e) { return K.toast('Berkas bukan JSON yang valid', 'err'); }
      const hasil = Cadangan.periksa(berkas);
      if (!hasil.ok) {
        return K.openModal({ title: 'Berkas Cadangan Tidak Valid', ok: null,
          body: '<p>Data tidak dipulihkan karena:</p><ul class="masalah">' + hasil.masalah.map(m => '<li>' + K.esc(m) + '</li>').join('') + '</ul>' });
      }
      const ring = Cadangan.ringkas(berkas.data);
      K.openModal({
        title: 'Pulihkan Data', ok: 'Pulihkan', danger: true,
        body: '<p>Semua data saat ini akan <b>diganti</b> dengan isi berkas <b>' + K.esc(f.name) + '</b>' + (berkas.dibuat ? ' (dibuat ' + K.esc(String(berkas.dibuat).slice(0, 10)) + ')' : '') + ':</p>' +
          '<ul class="masalah">' + Object.keys(ring).map(k => '<li>' + LABEL[k] + ': ' + ring[k] + ' data</li>').join('') + '</ul>',
        onSubmit() {
          const h = Cadangan.terapkan(berkas, (k, v) => DB.set(k, v), k => DB.get(k));
          if (!h.ok) { K.toast(h.pesan, 'err'); return false; }
          if (window.Auth && Auth.flash) Auth.flash('Data berhasil dipulihkan');
          location.reload();
        }
      });
    };
    r.readAsText(f);
  }

  K.$('#pilih-cadangan').onchange = e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return K.toast('Berkas terlalu besar untuk cadangan KosKu', 'err');
    bacaBerkas(f);
  };
})();
