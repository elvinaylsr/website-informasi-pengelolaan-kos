/* Tambahan halaman pembayaran: filter status dan ekspor CSV (dapat dibuka di Excel). */
(function () {
  'use strict';
  const bar = document.querySelector('.toolbar'), add = document.querySelector('#add');
  if (!bar || !add) return;

  const sel = document.createElement('select');
  sel.id = 'fstatus'; sel.setAttribute('aria-label', 'Filter status pembayaran'); sel.style.width = 'auto';
  sel.innerHTML = '<option value="">Semua status</option><option>Lunas</option><option>Belum Lunas</option>';
  const exp = document.createElement('button');
  exp.type = 'button'; exp.className = 'btn ghost'; exp.id = 'ekspor'; exp.textContent = 'Ekspor CSV';
  const selP = document.createElement('select');
  selP.id = 'fperiode'; selP.setAttribute('aria-label', 'Filter periode pembayaran'); selP.style.width = 'auto';
  add.before(sel, selP, exp);

  /* Filter: sembunyikan baris tabel yang statusnya tidak cocok. Dijalankan ulang saat tabel digambar ulang. */
  const rows = document.querySelector('#rows');
  const dataBayar = () => new Map(DB.get('bayar').map(b => [b.id, b]));
  const barisId = tr => { const b = tr.querySelector('button[data-e]'); return b ? Number(b.dataset.e) : 0; };
  /* Keterangan di bawah tabel: jumlah transaksi yang tampil dan total nominalnya. */
  const info = document.createElement('div');
  info.className = 'info-tabel';
  document.querySelector('.table-wrap').after(info);
  function infoTabel() {
    const data = dataBayar(), tampil = Array.from(rows.querySelectorAll('tr')).filter(tr => !tr.hidden && barisId(tr));
    const total = tampil.reduce((s, tr) => s + ((data.get(barisId(tr)) || {}).jumlah || 0), 0);
    info.innerHTML = 'Menampilkan <b>' + tampil.length + '</b> dari <b>' + data.size + '</b> transaksi &middot; Total <b>' + K.rupiah(total) + '</b>';
  }
  /* Pilihan periode dibuat dari data yang ada, bulan terbaru di atas. */
  function isiPeriode() {
    const dipilih = selP.value, per = Array.from(new Set(DB.get('bayar').map(b => b.periode))).sort().reverse();
    selP.innerHTML = '<option value="">Semua periode</option>' + per.map(p => '<option value="' + K.esc(p) + '">' + K.esc(K.bulan(p)) + '</option>').join('');
    selP.value = dipilih;
  }
  function terapkan() {
    const data = dataBayar();
    rows.querySelectorAll('tr').forEach(tr => {
      const b = data.get(barisId(tr)); if (!b) return;
      tr.hidden = !!((sel.value && b.status !== sel.value) || (selP.value && b.periode !== selP.value));
    });
    infoTabel();
  }
  sel.onchange = selP.onchange = terapkan;
  /* Tombol cepat "Tandai Lunas" pada transaksi yang masih Belum Lunas. */
  function tombolLunas() {
    rows.querySelectorAll('tr').forEach(tr => {
      const b = tr.querySelector('.badge'), ubah = tr.querySelector('button[data-e]');
      if (!b || !ubah || b.textContent.trim() !== 'Belum Lunas' || tr.querySelector('.tandai')) return;
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'icon-btn tandai'; t.dataset.lunas = ubah.dataset.e; t.title = 'Tandai lunas'; t.textContent = '\u2713';
      ubah.before(t);
    });
  }
  rows.addEventListener('click', e => {
    const t = e.target.closest('button[data-lunas]'); if (!t) return;
    const id = Number(t.dataset.lunas), item = DB.get('bayar').find(x => x.id === id); if (!item) return;
    K.openModal({
      title: 'Tandai Lunas', ok: 'Tandai Lunas',
      body: '<p>Ubah status pembayaran periode <b>' + K.bulan(item.periode) + '</b> sebesar <b>' + K.rupiah(item.jumlah) + '</b> menjadi Lunas?</p>',
      onSubmit() {
        const all = DB.get('bayar'), x = all.find(r => r.id === id);
        x.status = 'Lunas'; x.tanggal = K.today();
        DB.set('bayar', all);
        document.querySelector('#q').dispatchEvent(new Event('input')); /* memicu tabel digambar ulang */
        K.toast('Pembayaran ditandai lunas');
      }
    });
  });

  /* Ringkasan uang yang sudah diterima (status Lunas) per metode pembayaran. */
  const ring = document.createElement('div');
  ring.className = 'ringkas';
  document.querySelector('#top').after(ring);
  function ringkasan() {
    const per = { Tunai: 0, Transfer: 0, 'E-Wallet': 0 };
    DB.get('bayar').filter(b => b.status === 'Lunas').forEach(b => { per[b.metode] = (per[b.metode] || 0) + b.jumlah; });
    ring.innerHTML = '<span>Diterima per metode:</span>' + Object.keys(per).map(m => '<b class="chip-m">' + K.esc(m) + ' &middot; ' + K.rupiah(per[m]) + '</b>').join('');
  }

  /* Tombol pengingat via WhatsApp untuk transaksi Belum Lunas (pesan sudah terisi otomatis). */
  const noWa = hp => { const d = String(hp || '').replace(/\D/g, ''); return d.charAt(0) === '0' ? '62' + d.slice(1) : d; };
  function tombolWa() {
    const data = dataBayar(), sewa = DB.get('sewa'), ph = DB.get('penghuni'), kos = DB.get('profil').nama;
    rows.querySelectorAll('tr').forEach(tr => {
      const ubah = tr.querySelector('button[data-e]'), b = data.get(barisId(tr));
      if (!ubah || !b || b.status !== 'Belum Lunas' || tr.querySelector('.wa')) return;
      const s = sewa.find(x => x.id === b.sewaId) || {}, p = ph.find(x => x.id === s.penghuniId) || {};
      if (!p.hp) return;
      const pesan = 'Halo ' + p.nama + ', ini pengingat dari ' + kos + ': pembayaran kos periode ' + K.bulan(b.periode) + ' sebesar ' + K.rupiah(b.jumlah) + ' belum lunas. Mohon segera dilunasi. Terima kasih.';
      const a = document.createElement('a');
      a.className = 'icon-btn wa'; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Kirim pengingat via WhatsApp'; a.textContent = 'WA';
      a.href = 'https://wa.me/' + noWa(p.hp) + '?text=' + encodeURIComponent(pesan);
      ubah.before(a);
    });
  }

  /* Penanda keterlambatan: transaksi Belum Lunas yang sudah lebih dari 7 hari dicatat. */
  const BATAS_HARI = 7;
  const selisihHari = tgl => Math.floor((new Date(K.today() + 'T00:00:00') - new Date(tgl + 'T00:00:00')) / 864e5);
  function penandaTerlambat() {
    const data = dataBayar();
    rows.querySelectorAll('tr').forEach(tr => {
      const cell = tr.children[5], b = data.get(barisId(tr));
      if (!cell || !b || b.status !== 'Belum Lunas' || cell.querySelector('.late')) return;
      const hari = selisihHari(b.tanggal);
      if (hari > BATAS_HARI) cell.insertAdjacentHTML('beforeend', ' <span class="badge b-bad late">Terlambat ' + hari + ' hari</span>');
    });
  }

  function sinkron() { isiPeriode(); terapkan(); tombolLunas(); ringkasan(); penandaTerlambat(); tombolWa(); }
  new MutationObserver(sinkron).observe(rows, { childList: true });
  sinkron();

  const csv = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  exp.onclick = () => {
    const sewa = DB.get('sewa'), ph = DB.get('penghuni'), kamar = DB.get('kamar');
    const data = DB.get('bayar').filter(b => !sel.value || b.status === sel.value);
    if (!data.length) return K.toast('Tidak ada data untuk diekspor', 'err');
    const baris = [['Tanggal', 'Penghuni', 'Kamar', 'Periode', 'Jumlah (Rp)', 'Metode', 'Status']].concat(data.map(b => {
      const s = sewa.find(x => x.id === b.sewaId) || {}, p = ph.find(x => x.id === s.penghuniId) || {}, k = kamar.find(x => x.id === p.kamarId) || {};
      return [b.tanggal, p.nama || '-', k.nomor || '-', b.periode, b.jumlah, b.metode, b.status];
    }));
    const blob = new Blob(['\ufeff' + baris.map(r => r.map(csv).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'pembayaran-kosku-' + K.today() + '.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    K.toast('File CSV berhasil dibuat');
  };
})();
