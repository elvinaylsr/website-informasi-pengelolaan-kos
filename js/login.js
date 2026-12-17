/* Logika halaman login. Jenis akun ditentukan oleh halaman: <body data-role="pemilik|admin"> */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), f = $('#f'), msg = $('#msg'), role = document.body.dataset.role;
  const showMsg = (t, type) => { msg.textContent = t; msg.className = 'alert ' + (type || 'err'); msg.hidden = false; };
  const m = new URLSearchParams(location.search).get('m');
  if (m === 'out') showMsg('Anda telah keluar dari akun.', 'ok');
  if (m === 'need') showMsg('Silakan masuk terlebih dahulu untuk membuka halaman tersebut.', 'info');

  $('#demo').innerHTML = Auth.demo(role).map(a => '<div class="demo-row"><div><code>' + a.email + '</code> &middot; <code>' + a.password + '</code></div>' +
    '<button type="button" class="btn ghost" data-email="' + a.email + '" data-pw="' + a.password + '">Isi otomatis</button></div>').join('');
  $('#demo').onclick = e => {
    const b = e.target.closest('button[data-email]'); if (!b) return;
    f.elements.email.value = b.dataset.email; f.elements.password.value = b.dataset.pw; msg.hidden = true; f.elements.password.focus();
  };
  $('#eye').onclick = e => {
    const p = f.elements.password, show = p.type === 'password';
    p.type = show ? 'text' : 'password'; e.target.textContent = show ? 'Sembunyi' : 'Lihat';
    e.target.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
  };
  f.onsubmit = e => {
    e.preventDefault();
    if (!f.elements.email.value.trim() || !f.elements.password.value) return showMsg('Email dan password wajib diisi.');
    const r = Auth.login(f.elements.email.value, f.elements.password.value, role);
    if (!r.ok) return showMsg(r.error);
    location.replace(Auth.home(role));
  };
})();
