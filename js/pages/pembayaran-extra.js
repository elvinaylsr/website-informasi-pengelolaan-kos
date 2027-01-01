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
  const TAMBAHAN = []; /* fungsi tambahan yang dijalankan ulang setiap tabel digambar ulang */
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
  /* Pilihan filter diingat selama tab terbuka, jadi tidak hilang saat berpindah halaman. */
  const SIMPAN = 'kosku_filter_bayar';
  function simpanFilter() { try { sessionStorage.setItem(SIMPAN, JSON.stringify({ s: sel.value, p: selP.value })); } catch (e) { /* abaikan */ } }
  function muatFilter() {
    try { const f = JSON.parse(sessionStorage.getItem(SIMPAN)); if (f) { isiPeriode(); sel.value = f.s || ''; selP.value = f.p || ''; } } catch (e) { /* abaikan */ }
  }
  sel.onchange = selP.onchange = () => { simpanFilter(); terapkan(); tampilReset(); };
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

  /* Cetak kuitansi untuk transaksi Lunas: dibuka di jendela baru lalu langsung masuk dialog cetak. */
  function tombolKuitansi() {
    const data = dataBayar();
    rows.querySelectorAll('tr').forEach(tr => {
      const ubah = tr.querySelector('button[data-e]'), b = data.get(barisId(tr));
      if (!ubah || !b || b.status !== 'Lunas' || tr.querySelector('.kwt')) return;
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'icon-btn kwt'; t.dataset.kwt = b.id; t.title = 'Cetak kuitansi'; t.textContent = 'Kuitansi';
      ubah.before(t);
    });
  }
  function cetakKuitansi(id) {
    const b = dataBayar().get(id); if (!b) return;
    const s = DB.get('sewa').find(x => x.id === b.sewaId) || {}, p = DB.get('penghuni').find(x => x.id === s.penghuniId) || {};
    const k = DB.get('kamar').find(x => x.id === p.kamarId) || {}, kos = DB.get('profil');
    const w = window.open('', '_blank', 'width=560,height=720');
    if (!w) return K.toast('Izinkan pop-up browser untuk mencetak kuitansi', 'err');
    const nomor = 'KWT-' + String(b.id).padStart(4, '0');
    const baris = [['Telah terima dari', p.nama || '-'], ['Kamar', k.nomor || '-'], ['Periode', K.bulan(b.periode)], ['Tanggal bayar', K.tgl(b.tanggal)], ['Metode', b.metode]];
    w.document.write('<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Kuitansi ' + nomor + '</title><style>body{font-family:Arial,sans-serif;margin:32px;color:#222}h1{margin:0;font-size:22px}p{margin:2px 0;color:#555}table{width:100%;border-collapse:collapse;margin:22px 0}td{padding:8px 0;border-bottom:1px solid #ddd}td:first-child{width:40%;color:#555}.jml{font-size:24px;font-weight:700;margin:12px 0}.ttd{margin-top:50px;text-align:right}</style></head><body>' +
      '<h1>' + K.esc(kos.nama) + '</h1><p>' + K.esc(kos.alamat) + '</p><hr><h2>KUITANSI PEMBAYARAN <small>' + nomor + '</small></h2><table>' +
      baris.map(r => '<tr><td>' + r[0] + '</td><td>' + K.esc(r[1]) + '</td></tr>').join('') + '</table><div class="jml">Jumlah: ' + K.rupiah(b.jumlah) + '</div><p>Terbilang: <i>' + K.esc(Terbilang.rupiah(b.jumlah)) + '</i></p><p>Status: ' + K.esc(b.status) + '</p><div class="ttd"><p>Pemilik kos</p><br><br><p>' + K.esc(DB.get('akun').nama) + '</p></div></body></html>');
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  }
  rows.addEventListener('click', e => { const t = e.target.closest('button[data-kwt]'); if (t) cetakKuitansi(Number(t.dataset.kwt)); });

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

  /* Tombol Reset filter: muncul hanya saat ada filter atau pencarian yang aktif. */
  const cari = document.querySelector('#q'), reset = document.createElement('button');
  reset.type = 'button'; reset.className = 'btn ghost'; reset.id = 'reset'; reset.textContent = 'Reset filter'; reset.style.display = 'none';
  add.before(reset);
  const tampilReset = () => { reset.style.display = (sel.value || selP.value || cari.value) ? '' : 'none'; };
  reset.onclick = () => { const adaCari = cari.value; sel.value = ''; selP.value = ''; cari.value = ''; simpanFilter(); if (adaCari) cari.dispatchEvent(new Event('input')); terapkan(); tampilReset(); };
  cari.addEventListener('input', tampilReset);
  /* Panel "Belum membayar bulan ini": penyewa aktif yang belum punya pembayaran lunas pada bulan berjalan. */
  const panel = document.createElement('div');
  panel.className = 'belum-bayar card';
  ring.after(panel);
  const bulanIni = () => K.today().slice(0, 7);
  function belumBayarBulanIni() {
    const bln = bulanIni(), bayar = DB.get('bayar'), ph = new Map(DB.get('penghuni').map(p => [p.id, p])), kamar = DB.get('kamar');
    return DB.get('sewa').filter(s => s.status === 'Aktif' && s.tglMasuk.slice(0, 7) <= bln && !bayar.some(b => b.sewaId === s.id && b.periode === bln && b.status === 'Lunas'))
      .map(s => { const p = ph.get(s.penghuniId) || {}, k = kamar.find(x => x.id === p.kamarId) || {}; return { nama: p.nama || '-', hp: p.hp, kamar: k.nomor || '-', harga: k.harga || 0 }; });
  }
  function renderPanel() {
    const l = belumBayarBulanIni(), kos = DB.get('profil').nama;
    const aktif = DB.get('sewa').filter(s => s.status === 'Aktif' && s.tglMasuk.slice(0, 7) <= bulanIni()).length, sudah = aktif - l.length, persen = aktif ? Math.round(sudah / aktif * 100) : 0;
    const judul = '<div class="bb-judul"><b>Belum membayar bulan ini (' + l.length + ')</b><span>Sudah membayar ' + sudah + ' dari ' + aktif + ' penyewa aktif (' + persen + '%)</span>' + (l.length ? '<button type="button" class="btn ghost" id="salin-tagih">Salin daftar</button>' : '') + '</div><div class="bar"><i style="width:' + persen + '%"></i></div>';
    const isi = l.length ? l.map(x => {
      const pesan = 'Halo ' + x.nama + ', ini pengingat dari ' + kos + ': pembayaran kos bulan ' + K.bulan(bulanIni()) + ' belum kami terima. Mohon segera dibayarkan. Terima kasih.';
      return '<span class="bb-item"><b>' + K.esc(x.nama) + '</b> &middot; Kamar ' + K.esc(x.kamar) + (x.hp ? ' <a class="wa" target="_blank" rel="noopener" href="https://wa.me/' + noWa(x.hp) + '?text=' + encodeURIComponent(pesan) + '">WA</a>' : '') + '</span>';
    }).join('') : '<p class="hint">Semua penyewa aktif sudah membayar bulan ini.</p>';
    panel.innerHTML = judul + isi;
  }
  /* Menyalin daftar penagihan sebagai teks, siap ditempel ke WhatsApp atau catatan. */
  const salinTeks = async t => {
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (x) { /* abaikan */ } a.remove(); }
  };
  panel.addEventListener('click', async e => {
    if (!e.target.closest('#salin-tagih')) return;
    const l = belumBayarBulanIni();
    await salinTeks('Belum membayar ' + K.bulan(bulanIni()) + ':\n' + l.map((x, i) => (i + 1) + '. ' + x.nama + ' (Kamar ' + x.kamar + ') - ' + K.rupiah(x.harga)).join('\n'));
    K.toast('Daftar penagihan disalin');
  });
  TAMBAHAN.push(renderPanel);

  /* Grafik batang pemasukan (status Lunas) selama 6 bulan terakhir, digambar dengan SVG. */
  const grafik = document.createElement('div');
  grafik.className = 'grafik card';
  panel.after(grafik);
  const NAMA_BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const singkat = v => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + ' jt' : Math.round(v / 1000) + ' rb';
  function renderGrafik() {
    const t = bulanIni().split('-').map(Number), data = [];
    for (let i = 5; i >= 0; i--) { const d = new Date(t[0], t[1] - 1 - i, 1); data.push({ p: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), l: NAMA_BLN[d.getMonth()], v: 0 }); }
    DB.get('bayar').filter(b => b.status === 'Lunas').forEach(b => { const x = data.find(d => d.p === b.periode); if (x) x.v += b.jumlah; });
    const maks = Math.max.apply(null, data.map(d => d.v)) || 1;
    const bars = data.map((d, i) => {
      const x = 20 + i * 90, h = Math.round(d.v / maks * 100);
      return '<rect class="g-bar" x="' + x + '" y="' + (115 - h) + '" width="54" height="' + h + '" rx="6"/><text class="g-lbl" x="' + (x + 27) + '" y="136" text-anchor="middle">' + d.l + '</text>' +
        '<text class="g-val" x="' + (x + 27) + '" y="' + (108 - h) + '" text-anchor="middle">' + (d.v ? 'Rp ' + singkat(d.v) : '') + '</text>';
    }).join('');
    grafik.innerHTML = '<div class="bb-judul"><b>Pemasukan 6 bulan terakhir</b><span>Hanya pembayaran berstatus Lunas</span></div><svg viewBox="0 0 560 150" role="img" aria-label="Grafik batang pemasukan 6 bulan terakhir">' + bars + '</svg>';
  }
  TAMBAHAN.push(renderGrafik);

  /* Klik judul kolom untuk mengurutkan tabel; klik sekali lagi untuk membalik arah. */
  let urutKolom = -1, urutArah = 1;
  const kepala = Array.from(document.querySelectorAll('thead th'));
  kepala.forEach((th, i) => {
    if (i > 5) return;
    th.dataset.dasar = th.textContent.trim(); th.classList.add('bisa-urut'); th.title = 'Klik untuk mengurutkan';
    th.onclick = () => {
      urutArah = urutKolom === i ? -urutArah : 1; urutKolom = i;
      kepala.forEach((h, j) => { if (j <= 5) h.textContent = h.dataset.dasar + (j === i ? (urutArah > 0 ? ' \u25B2' : ' \u25BC') : ''); });
      urutkanTabel();
    };
  });
  function urutkanTabel() {
    if (urutKolom < 0) return;
    const data = dataBayar(), baris = Array.from(rows.querySelectorAll('tr')).filter(tr => data.get(barisId(tr)));
    const kunci = tr => { const b = data.get(barisId(tr)); return urutKolom === 1 ? tr.children[1].textContent.trim().toLowerCase() : [b.tanggal, '', b.periode, b.jumlah, b.metode, b.status][urutKolom]; };
    const urut = baris.slice().sort((a, b) => { const x = kunci(a), y = kunci(b); return (x < y ? -1 : x > y ? 1 : 0) * urutArah; });
    if (urut.every((tr, i) => tr === baris[i])) return; /* sudah berurutan: jangan ubah DOM agar tidak memicu perulangan */
    urut.forEach(tr => rows.appendChild(tr));
  }
  TAMBAHAN.push(urutkanTabel);

  /* Tombol untuk membatalkan status Lunas jika salah dicatat. */
  function tombolBatal() {
    const data = dataBayar();
    rows.querySelectorAll('tr').forEach(tr => {
      const ubah = tr.querySelector('button[data-e]'), b = data.get(barisId(tr));
      if (!ubah || !b || b.status !== 'Lunas' || tr.querySelector('.batal')) return;
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'icon-btn batal'; t.dataset.batal = b.id; t.title = 'Batalkan status lunas'; t.textContent = '\u21BA';
      ubah.before(t);
    });
  }
  rows.addEventListener('click', e => {
    const t = e.target.closest('button[data-batal]'); if (!t) return;
    const id = Number(t.dataset.batal), item = dataBayar().get(id); if (!item) return;
    K.openModal({
      title: 'Batalkan Status Lunas', ok: 'Ubah ke Belum Lunas', danger: true,
      body: '<p>Ubah pembayaran periode <b>' + K.bulan(item.periode) + '</b> sebesar <b>' + K.rupiah(item.jumlah) + '</b> menjadi Belum Lunas? Gunakan ini jika status salah dicatat.</p>',
      onSubmit() {
        const all = DB.get('bayar'); all.find(r => r.id === id).status = 'Belum Lunas'; DB.set('bayar', all);
        cari.dispatchEvent(new Event('input')); K.toast('Status dikembalikan ke Belum Lunas');
      }
    });
  });
  TAMBAHAN.push(tombolBatal);

  /* Cetak laporan: tabel pembayaran yang sedang tampil (sesuai filter) beserta ringkasan totalnya. */
  const lap = document.createElement('button');
  lap.type = 'button'; lap.className = 'btn ghost'; lap.id = 'laporan'; lap.textContent = 'Cetak Laporan';
  exp.after(lap);
  lap.onclick = () => {
    const data = dataBayar(), tampil = Array.from(rows.querySelectorAll('tr')).filter(tr => !tr.hidden && data.get(barisId(tr)));
    if (!tampil.length) return K.toast('Tidak ada data untuk dicetak', 'err');
    const baris = tampil.map(tr => { const b = data.get(barisId(tr)); return [K.tgl(b.tanggal), tr.children[1].textContent.trim(), K.bulan(b.periode), K.rupiah(b.jumlah), b.metode, b.status, b.jumlah]; });
    const lunas = baris.filter(r => r[5] === 'Lunas').reduce((s, r) => s + r[6], 0), belum = baris.filter(r => r[5] !== 'Lunas').reduce((s, r) => s + r[6], 0);
    const filter = [sel.value, selP.value && K.bulan(selP.value)].filter(Boolean).join(', ') || 'Semua data';
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) return K.toast('Izinkan pop-up browser untuk mencetak laporan', 'err');
    w.document.write('<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Laporan Pembayaran</title><style>body{font-family:Arial,sans-serif;margin:28px;color:#222}h1{margin:0;font-size:21px}p{margin:3px 0;color:#555}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{border:1px solid #ccc;padding:7px 9px;text-align:left;font-size:13px}th{background:#f1f3f1}</style></head><body><h1>Laporan Pembayaran - ' + K.esc(DB.get('profil').nama) + '</h1><p>Filter: ' + K.esc(filter) + ' &middot; Dicetak ' + K.tgl(K.today()) + '</p><table><tr><th>Tanggal</th><th>Penghuni / Kamar</th><th>Periode</th><th>Jumlah</th><th>Metode</th><th>Status</th></tr>' +
      baris.map(r => '<tr>' + r.slice(0, 6).map(c => '<td>' + K.esc(c) + '</td>').join('') + '</tr>').join('') + '</table><p><b>Total lunas: ' + K.rupiah(lunas) + '</b></p><p><b>Total belum lunas: ' + K.rupiah(belum) + '</b></p></body></html>');
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  };

  /* Memberi label kolom pada tiap sel agar tabel bisa tampil sebagai kartu di layar HP (lihat css/zahra.css). */
  function labelKolom() {
    const th = Array.from(document.querySelectorAll('thead th')).map(t => t.dataset.dasar || t.textContent.trim());
    rows.querySelectorAll('tr').forEach(tr => Array.from(tr.children).forEach((td, i) => { if (th[i] && !td.dataset.label && !td.classList.contains('empty')) td.dataset.label = th[i]; }));
  }
  TAMBAHAN.push(labelKolom);

  muatFilter();
  function sinkron() { isiPeriode(); terapkan(); tombolLunas(); ringkasan(); penandaTerlambat(); tombolWa(); tombolKuitansi(); TAMBAHAN.forEach(f => f()); }
  new MutationObserver(sinkron).observe(rows, { childList: true });
  sinkron(); tampilReset();

  const csv = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  exp.onclick = () => {
    const sewa = DB.get('sewa'), ph = DB.get('penghuni'), kamar = DB.get('kamar');
    const data = DB.get('bayar').filter(b => (!sel.value || b.status === sel.value) && (!selP.value || b.periode === selP.value));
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
