(function () {
  'use strict';
  const p = DB.get('profil'), DEFAULT = K.root + 'assets/img/kos-default.svg';
  let foto = p.foto || '';
  K.$('#content').innerHTML = '<form class="card pad stack" id="f" style="max-width:720px"><div class="grid2">' +
    '<label class="fld full"><span>Nama Kos</span><input name="nama" required value="' + K.esc(p.nama) + '"></label>' +
    '<label class="fld full"><span>Alamat</span><input name="alamat" required value="' + K.esc(p.alamat) + '"></label>' +
    '<label class="fld full"><span>Deskripsi</span><textarea name="deskripsi" rows="4">' + K.esc(p.deskripsi) + '</textarea></label>' +
    '<div class="fld full"><span>Foto Kos</span><div class="photo"><img id="pv" alt="Foto kos" src="' + (foto || DEFAULT) + '"><div><input type="file" id="file" accept="image/*"><button type="button" class="btn ghost" id="rm">Hapus foto</button></div></div></div>' +
    '</div><div class="actions"><button class="btn">Simpan Profil</button></div></form>';

  K.$('#file').onchange = e => {
    const file = e.target.files[0]; if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      const img = new Image();
      img.onload = () => { // perkecil agar muat di localStorage
        const r = Math.min(1, 800 / img.width), c = document.createElement('canvas');
        c.width = img.width * r; c.height = img.height * r; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        foto = c.toDataURL('image/jpeg', 0.8); K.$('#pv').src = foto;
      };
      img.onerror = () => K.toast('File bukan gambar yang valid', 'err');
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  };
  K.$('#rm').onclick = () => { foto = ''; K.$('#pv').src = DEFAULT; K.$('#file').value = ''; };
  K.$('#f').onsubmit = e => {
    e.preventDefault(); const f = e.target.elements;
    const ok = DB.set('profil', { nama: f.nama.value.trim(), alamat: f.alamat.value.trim(), deskripsi: f.deskripsi.value.trim(), foto });
    if (ok) { K.toast('Profil kos disimpan'); K.$('.me small').textContent = f.nama.value.trim(); } else K.toast('Gagal menyimpan, foto mungkin terlalu besar', 'err');
  };
})();
