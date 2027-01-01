(function () {
  'use strict';
  const kamar = DB.get('kamar'), ph = DB.get('penghuni'), by = DB.get('bayar');
  const st = kamar.map(k => K.statusKamar(k, ph));
  const terisi = st.filter(s => s === 'Terisi').length;
  const persen = kamar.length ? Math.round(terisi / kamar.length * 100) : 0;
  const bln = K.today().slice(0, 7);
  const masuk = by.filter(b => b.status === 'Lunas' && b.tanggal.slice(0, 7) === bln).reduce((s, b) => s + b.jumlah, 0);
  const stats = [['kamar', 'Total Kamar', kamar.length], ['kamar', 'Kamar Terisi', st.filter(s => s === 'Terisi').length], ['kamar', 'Kamar Kosong', st.filter(s => s === 'Kosong').length],
    ['penghuni', 'Penghuni', ph.length], ['bayar', 'Pembayaran Bulan Ini', K.rupiah(masuk)]];
  const recent = by.slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 5);
  const nama = b => K.esc(K.find('penghuni', K.find('sewa', b.sewaId).penghuniId).nama || '-');

  /* ===== Pengingat jatuh tempo =====
     Aturan: tagihan jatuh tempo setiap bulan pada tanggal yang sama dengan tanggal masuk.
     Sebuah bulan dianggap sudah dibayar jika ada pembayaran berstatus Lunas dengan periode bulan itu.
     Merah = sudah lewat jatuh tempo, kuning = jatuh tempo dalam HARI_SIAP hari ke depan. */
  const HARI_SIAP = 7;
  const pad = n => String(n).padStart(2, '0');
  const parse = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const fmt = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function jatuhTempo(tglMasuk, i) {
    const t = parse(tglMasuk), y = t.getFullYear(), m = t.getMonth() + i;
    return new Date(y, m, Math.min(t.getDate(), new Date(y, m + 1, 0).getDate()));
  }
  function pengingat() {
    const hari = parse(K.today()), hasil = [];
    DB.get('sewa').filter(s => s.status !== 'Dibatalkan').forEach(s => {
      const lunas = by.filter(b => b.sewaId === s.id && b.status === 'Lunas').map(b => b.periode);
      const p = K.find('penghuni', s.penghuniId) || {}, k = K.find('kamar', p.kamarId) || {};
      let telat = 0, pertama = null;
      for (let i = 0; i < s.durasi; i++) {
        const due = jatuhTempo(s.tglMasuk, i), periode = fmt(due).slice(0, 7);
        if (s.status === 'Selesai' && fmt(due) >= (s.tglSelesai || fmt(due))) break;
        const sisa = Math.round((due - hari) / 86400000);
        if (sisa < 0) { telat++; if (!pertama) pertama = { due: due, periode: periode, sisa: sisa }; }
        else { if (!pertama && sisa <= HARI_SIAP) pertama = { due: due, periode: periode, sisa: sisa }; break; }
      }
      if (pertama) hasil.push({ nama: p.nama || '-', kamar: k.nomor || '-', harga: k.harga || 0, due: pertama.due, periode: pertama.periode, sisa: pertama.sisa, telat: telat });
    });
    return hasil.sort((a, b) => a.sisa - b.sisa);
  }
  function labelTagihan(r) {
    if (r.sisa < 0) return '<span class="badge b-bad">Terlambat ' + Math.abs(r.sisa) + ' hari' + (r.telat > 1 ? ' &middot; ' + r.telat + ' bulan' : '') + '</span>';
    return '<span class="badge b-warn">' + (r.sisa === 0 ? 'Jatuh tempo hari ini' : r.sisa + ' hari lagi') + '</span>';
  }
  const ingat = pengingat(), adaTelat = ingat.some(r => r.sisa < 0);
  const kotakIngat = ingat.length
    ? '<div class="card remind' + (adaTelat ? '' : ' soon') + '" style="margin-bottom:20px"><h2 class="h2-link">Perlu Perhatian <a href="pages/pembayaran.html">Catat pembayaran</a></h2><div class="table-wrap"><table><thead><tr><th>Penghuni</th><th>Kamar</th><th>Periode</th><th>Jatuh Tempo</th><th>Tagihan</th><th>Status</th></tr></thead><tbody>' +
      ingat.map(r => '<tr><td><b>' + K.esc(r.nama) + '</b></td><td>' + K.esc(r.kamar) + '</td><td>' + K.bulan(r.periode) + '</td><td>' + K.tgl(fmt(r.due)) + '</td><td>' + K.rupiah(r.harga) + '</td><td>' + labelTagihan(r) + '</td></tr>').join('') +
      '</tbody></table></div></div>'
    : '<div class="card pad remind none" style="margin-bottom:20px"><b>Perlu Perhatian</b> <span class="hint">Semua tagihan aman: tidak ada yang terlambat atau segera jatuh tempo.</span></div>';

  K.$('#content').innerHTML =
    '<div class="cards">' + stats.map(s => '<div class="card stat"><div class="ico">' + K.ic(s[0]) + '</div><div><b>' + s[2] + '</b><small>' + s[1] + '</small></div></div>').join('') + '</div>' +
    kotakIngat +
    '<div class="card pad" style="margin-bottom:20px"><b>Okupansi Kamar</b> <span class="hint">' + terisi + ' dari ' + kamar.length + ' kamar terisi (' + persen + '%)</span><div class="bar" style="margin-top:10px"><i style="width:' + persen + '%"></i></div></div>' +
    '<div class="split"><div class="card"><h2>Status Kamar</h2><div class="rooms">' +
    kamar.map((k, i) => '<a href="pages/kamar.html" class="room ' + (st[i] === 'Terisi' ? 'ok' : st[i] === 'Perawatan' ? 'warn' : '') + '"><b>' + K.esc(k.nomor) + '</b><small>' + st[i] + '</small></a>').join('') +
    '</div></div><div class="card"><h2 class="h2-link">Pembayaran Terbaru <a href="pages/pembayaran.html">Lihat semua</a></h2><div class="table-wrap"><table><thead><tr><th>Penghuni</th><th>Tanggal</th><th>Jumlah</th><th>Status</th></tr></thead><tbody>' +
    (recent.length ? recent.map(b => '<tr><td>' + nama(b) + '</td><td>' + K.tgl(b.tanggal) + '</td><td>' + K.rupiah(b.jumlah) + '</td><td>' + K.badge(b.status) + '</td></tr>').join('') : '<tr><td colspan="4" class="empty">Belum ada pembayaran.</td></tr>') +
    '</tbody></table></div></div></div>';
})();