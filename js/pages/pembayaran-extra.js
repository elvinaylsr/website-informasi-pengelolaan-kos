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
  add.before(sel, exp);

  /* Filter: sembunyikan baris tabel yang statusnya tidak cocok. Dijalankan ulang saat tabel digambar ulang. */
  const rows = document.querySelector('#rows');
  function terapkan() {
    rows.querySelectorAll('tr').forEach(tr => {
      const b = tr.querySelector('.badge');
      tr.hidden = !!(sel.value && b && b.textContent.trim() !== sel.value);
    });
  }
  sel.onchange = terapkan;
  new MutationObserver(terapkan).observe(rows, { childList: true });
  terapkan();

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
