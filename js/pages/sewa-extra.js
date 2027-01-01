/* Tambahan halaman penyewaan: daftar sewa yang segera atau sudah berakhir, lengkap dengan tombol perpanjang dan selesaikan. */
(function () {
  'use strict';
  const top = K.$('#top'), rows = K.$('#rows');
  if (!top || !rows) return;
  const penghuni = s => K.find('penghuni', s.penghuniId);
  const nomor = s => K.find('kamar', penghuni(s).kamarId).nomor || '-';

  const label = p => p.kategori === 'Berakhir'
    ? '<span class="badge b-bad">Lewat ' + Math.abs(p.sisa) + ' hari</span>'
    : '<span class="badge b-warn">' + (p.sisa === 0 ? 'Berakhir hari ini' : p.sisa + ' hari lagi') + '</span>';

  function gambar() {
    const daftar = MasaSewa.perhatian(DB.get('sewa'), K.today());
    if (!daftar.length) {
      top.innerHTML = '<div class="card pad sewa-info aman"><b>Masa Sewa</b> <span class="hint">Tidak ada sewa yang berakhir dalam ' + MasaSewa.BATAS_SEGERA + ' hari ke depan.</span></div>';
      return;
    }
    top.innerHTML = '<div class="card sewa-info"><h2>Sewa Perlu Ditindaklanjuti</h2><div class="table-wrap"><table><thead><tr><th>Penghuni</th><th>Kamar</th><th>Berakhir</th><th>Sisa</th><th></th></tr></thead><tbody>' +
      daftar.map(p => '<tr><td><b>' + K.esc(penghuni(p.sewa).nama || '-') + '</b></td><td>' + K.esc(nomor(p.sewa)) + '</td><td>' + K.tgl(MasaSewa.tglBerakhir(p.sewa)) + '</td><td>' + label(p) + '</td>' +
        '<td class="act"><button type="button" class="btn ghost kecil" data-perpanjang="' + p.sewa.id + '">Perpanjang</button>' +
        (p.kategori === 'Berakhir' ? '<button type="button" class="btn ghost kecil" data-selesai="' + p.sewa.id + '">Tandai Selesai</button>' : '') + '</td></tr>').join('') +
      '</tbody></table></div></div>';
  }

  /* Memicu tabel utama digambar ulang (mesin CRUD mendengarkan kolom pencarian). */
  const muatUlang = () => K.$('#q').dispatchEvent(new Event('input'));
  const simpan = (id, data) => {
    const semua = DB.get('sewa'), s = semua.find(x => x.id === id);
    Object.assign(s, data); DB.set('sewa', semua); muatUlang();
  };

  top.addEventListener('click', e => {
    const bp = e.target.closest('button[data-perpanjang]'), bs = e.target.closest('button[data-selesai]');
    if (bp) {
      const id = Number(bp.dataset.perpanjang), s = DB.get('sewa').find(x => x.id === id); if (!s) return;
      K.openModal({
        title: 'Perpanjang Sewa', ok: 'Perpanjang',
        body: '<p>Sewa <b>' + K.esc(penghuni(s).nama || '-') + '</b> saat ini berakhir pada <b>' + K.tgl(MasaSewa.tglBerakhir(s)) + '</b>.</p>' +
          '<label class="fld" style="margin-top:12px"><span>Tambah masa sewa (bulan)</span><input name="bulan" type="number" min="1" max="' + MasaSewa.MAKS_PERPANJANG + '" value="6" required></label>',
        onSubmit(f) {
          const hasil = MasaSewa.perpanjang(s, Number(f.elements.bulan.value));
          if (!hasil.ok) { K.toast(hasil.pesan, 'err'); return false; }
          simpan(id, hasil.data);
          K.toast('Sewa diperpanjang sampai ' + K.tgl(MasaSewa.tglBerakhir(hasil.data)));
        }
      });
    } else if (bs) {
      const id = Number(bs.dataset.selesai), s = DB.get('sewa').find(x => x.id === id); if (!s) return;
      K.openModal({
        title: 'Selesaikan Sewa', ok: 'Tandai Selesai',
        body: '<p>Tandai sewa <b>' + K.esc(penghuni(s).nama || '-') + '</b> sebagai selesai? Status penghuni dan kamar tidak berubah otomatis.</p>',
        onSubmit() {
          const hasil = MasaSewa.tandaiSelesai(s);
          if (!hasil.ok) { K.toast(hasil.pesan, 'err'); return false; }
          simpan(id, hasil.data); K.toast('Sewa ditandai selesai');
        }
      });
    }
  });

  new MutationObserver(gambar).observe(rows, { childList: true });
  gambar();
})();
