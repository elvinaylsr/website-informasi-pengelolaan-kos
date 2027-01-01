/* Tambahan halaman keluhan: filter status/prioritas/kategori, grafik per kategori, dan ekspor CSV. */
(function () {
  'use strict';
  const bar = K.$('.toolbar'), add = K.$('#add'), rows = K.$('#rows');
  if (!bar || !add || !rows || !window.HalamanKeluhan) return;
  const H = window.HalamanKeluhan;

  /* Tombol status beserta jumlahnya, ditaruh di bawah kartu ringkasan. */
  const chips = document.createElement('div');
  chips.className = 'chips'; chips.id = 'chips-status';
  K.$('#top').after(chips);

  const buatPilihan = (id, label, daftar, semua) => {
    const s = document.createElement('select');
    s.id = id; s.style.width = 'auto'; s.setAttribute('aria-label', label);
    s.innerHTML = '<option value="">' + semua + '</option>' + daftar.map(x => '<option>' + K.esc(x) + '</option>').join('');
    return s;
  };
  const selP = buatPilihan('fprioritas', 'Filter prioritas keluhan', Keluhan.PRIORITAS, 'Semua prioritas');
  const selK = buatPilihan('fkategori', 'Filter kategori keluhan', Keluhan.KATEGORI, 'Semua kategori');
  const exp = document.createElement('button');
  exp.type = 'button'; exp.className = 'btn ghost'; exp.id = 'ekspor-keluhan'; exp.textContent = 'Ekspor CSV';
  add.before(selP, selK, exp);

  function gambarChips() {
    const h = Keluhan.hitung(DB.get('keluhan'));
    const daftar = [['', 'Semua', h.total], ['Baru', 'Baru', h.baru], ['Diproses', 'Diproses', h.diproses], ['Selesai', 'Selesai', h.selesai]];
    chips.innerHTML = daftar.map(d => '<button type="button" class="chip' + (H.filter.status === d[0] ? ' on' : '') + '" data-s="' + d[0] + '">' + d[1] + ' <b>' + d[2] + '</b></button>').join('');
  }
  chips.onclick = e => { const b = e.target.closest('button[data-s]'); if (!b) return; H.filter.status = b.dataset.s; H.render(); };
  selP.onchange = () => { H.filter.prioritas = selP.value; H.render(); };
  selK.onchange = () => { H.filter.kategori = selK.value; H.render(); };

  /* Grafik batang sederhana jumlah keluhan per kategori, ditaruh di bawah tabel. */
  const grafik = document.createElement('div');
  grafik.className = 'card pad kat'; grafik.id = 'grafik-kategori';
  K.$('.table-wrap').closest('.card').after(grafik);
  function gambarKategori() {
    const per = Keluhan.perKategori(DB.get('keluhan')), maks = per.length ? per[0].jumlah : 1;
    grafik.innerHTML = '<b>Keluhan per kategori</b>' + (per.length
      ? per.map(p => '<div class="kat-baris"><span>' + K.esc(p.kategori) + '</span><div class="bar"><i style="width:' + Math.round(p.jumlah / maks * 100) + '%"></i></div><b>' + p.jumlah + '</b></div>').join('')
      : '<p class="hint">Belum ada keluhan.</p>');
  }

  /* Ringkasan dan grafik digambar ulang setiap kali tabel berubah (tambah, ubah, hapus, atau ganti filter). */
  new MutationObserver(() => { gambarChips(); gambarKategori(); }).observe(rows, { childList: true });
  gambarChips(); gambarKategori();

  /* Ekspor ke CSV (dapat dibuka di Excel). Yang diekspor sesuai filter yang sedang aktif. */
  const csv = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  exp.onclick = () => {
    const hari = K.today(), data = Keluhan.urutkanPrioritas(Keluhan.saring(DB.get('keluhan'), H.filter));
    if (!data.length) return K.toast('Tidak ada keluhan untuk diekspor', 'err');
    const baris = [['Tanggal Lapor', 'Penghuni', 'Kamar', 'Keluhan', 'Kategori', 'Prioritas', 'Status', 'Tanggal Selesai', 'Lama (hari)', 'Catatan']]
      .concat(data.map(k => {
        const p = K.find('penghuni', k.penghuniId);
        return [k.tanggal, p.nama || '-', K.find('kamar', p.kamarId).nomor || '-', k.judul, k.kategori, k.prioritas, k.status, k.tglSelesai || '', Keluhan.lamaHari(k, hari), k.catatan || ''];
      }));
    const blob = new Blob(['\ufeff' + baris.map(b => b.map(csv).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'keluhan-kosku-' + hari + '.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    K.toast('File CSV berhasil dibuat');
  };
})();
