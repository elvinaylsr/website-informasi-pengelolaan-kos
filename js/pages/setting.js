(function () {
  'use strict';
  const a = DB.get('akun');
  K.$('#content').innerHTML = '<div class="stack">' +
    '<form class="card pad" id="fa"><div class="grid2"><label class="fld full"><span>Nama Pemilik</span><input name="nama" required value="' + K.esc(a.nama) + '"></label>' +
    '<label class="fld"><span>Email</span><input name="email" type="email" required value="' + K.esc(a.email) + '"></label>' +
    '<label class="fld"><span>No. HP</span><input name="hp" type="tel" value="' + K.esc(a.hp) + '"></label></div><div class="actions"><button class="btn">Simpan Akun</button></div></form>' +
    '<form class="card pad" id="fp"><div class="grid2"><label class="fld"><span>Password Baru</span><input name="p1" type="password" minlength="6" required></label>' +
    '<label class="fld"><span>Ulangi Password</span><input name="p2" type="password" minlength="6" required></label></div>' +
    '<p class="hint">Untuk tahap frontend, password hanya disimpan sementara di browser. Pengamanan sebenarnya dilakukan saat backend dibuat.</p><div class="actions"><button class="btn">Ubah Password</button></div></form>' +
    '<div class="card pad"><b>Reset Data Dummy</b><p class="hint">Mengembalikan semua data (kamar, penghuni, sewa, pembayaran, profil, akun) ke kondisi awal.</p><div class="actions"><button class="btn danger" id="reset" type="button">Reset Data</button></div></div></div>';

  K.$('#fa').onsubmit = e => {
    e.preventDefault(); const f = e.target.elements;
    DB.set('akun', Object.assign(a, { nama: f.nama.value.trim(), email: f.email.value.trim(), hp: f.hp.value.trim() }));
    K.$('.me strong').textContent = f.nama.value.trim(); K.toast('Informasi akun disimpan');
  };
  K.$('#fp').onsubmit = e => {
    e.preventDefault(); const f = e.target.elements;
    if (f.p1.value !== f.p2.value) return K.toast('Konfirmasi password tidak sama', 'err');
    a.password = f.p1.value; DB.set('akun', a); e.target.reset(); K.toast('Password diperbarui');
  };
  K.$('#reset').onclick = () => K.openModal({ title: 'Reset Data', ok: 'Reset', danger: true, body: '<p>Semua data akan dikembalikan ke data dummy awal. Lanjutkan?</p>',
    onSubmit() { DB.reset(); location.reload(); } });
})();
