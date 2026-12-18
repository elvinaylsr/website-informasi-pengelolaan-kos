/* Logika halaman login. Jenis akun ditentukan oleh halaman: <body data-role="pemilik|admin"> */
(function () {
  'use strict';

  // Isi dengan tautan kontak admin, misalnya 'https://wa.me/628xxxxxxxxxx' atau 'mailto:admin@domainanda.com'.
  // Jika dikosongkan, tombol "Hubungi Admin" dan "Lupa Kata Sandi?" hanya menampilkan pesan.
  const ADMIN_CONTACT = '';
  const EMAIL_KEY = 'kosku_email';

  const $ = s => document.querySelector(s), f = $('#f'), msg = $('#msg'), role = document.body.dataset.role;
  const showMsg = (t, type) => { msg.textContent = t; msg.className = 'alert ' + (type || 'err'); msg.hidden = false; };
  const m = new URLSearchParams(location.search).get('m');
  if (m === 'out') showMsg('Anda telah keluar dari akun.', 'ok');
  if (m === 'need') showMsg('Silakan masuk terlebih dahulu untuk membuka halaman tersebut.', 'info');

  // "Ingat Saya": mengingat email di perangkat ini agar terisi otomatis saat berkunjung lagi.
  try {
    const saved = localStorage.getItem(EMAIL_KEY);
    if (saved) { f.elements.email.value = saved; f.elements.remember.checked = true; }
  } catch (e) { /* penyimpanan diblokir: abaikan */ }

  $('#demo').innerHTML = Auth.demo(role).map(a => '<div class="demo-row"><div><code>' + a.email + '</code> &middot; <code>' + a.password + '</code></div>' +
    '<button type="button" class="btn ghost" data-email="' + a.email + '" data-pw="' + a.password + '">Isi otomatis</button></div>').join('');
  $('#demo').onclick = e => {
    const b = e.target.closest('button[data-email]'); if (!b) return;
    f.elements.email.value = b.dataset.email; f.elements.password.value = b.dataset.pw; msg.hidden = true; f.elements.password.focus();
  };

  $('#eye').onclick = e => {
    const b = e.currentTarget, p = f.elements.password, show = p.type === 'password';
    p.type = show ? 'text' : 'password';
    b.classList.toggle('on', show);
    b.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
  };

  document.querySelectorAll('[data-help]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    if (ADMIN_CONTACT) window.open(ADMIN_CONTACT, '_blank', 'noopener');
    else showMsg('Hubungi admin KosKu untuk bantuan masuk atau reset password.', 'info');
  }));

  /* Pembatasan percobaan login: 3 kali salah berturut-turut mengunci form selama 30 detik. */
  const FAIL_KEY = 'kosku_login_fail', MAX_FAIL = 3, LOCK_MS = 30000;
  const btn = f.querySelector('button[type="submit"]'), btnText = btn.firstChild.textContent;
  const getFail = () => { try { return JSON.parse(sessionStorage.getItem(FAIL_KEY)) || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } };
  const setFail = s => { try { sessionStorage.setItem(FAIL_KEY, JSON.stringify(s)); } catch (e) { /* abaikan */ } };
  let timer = null;
  function cekKunci() {
    const sisa = Math.ceil((getFail().until - Date.now()) / 1000);
    if (sisa > 0) {
      btn.disabled = true; btn.firstChild.textContent = 'Coba lagi dalam ' + sisa + ' detik ';
      showMsg('Terlalu banyak percobaan gagal. Coba lagi dalam ' + sisa + ' detik.');
      if (!timer) timer = setInterval(cekKunci, 1000);
      return true;
    }
    clearInterval(timer); timer = null; btn.disabled = false; btn.firstChild.textContent = btnText;
    return false;
  }
  cekKunci();

  f.onsubmit = e => {
    e.preventDefault();
    if (cekKunci()) return;
    const email = f.elements.email.value.trim();
    if (!email || !f.elements.password.value) return showMsg('Email dan password wajib diisi.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showMsg('Format email tidak valid. Contoh: nama@email.com');
    const r = Auth.login(f.elements.email.value, f.elements.password.value, role);
    if (!r.ok) {
      const st = getFail(); st.n += 1;
      if (st.n >= MAX_FAIL) { st.n = 0; st.until = Date.now() + LOCK_MS; }
      setFail(st);
      if (cekKunci()) return;
      return showMsg(r.error + ' Sisa percobaan: ' + (MAX_FAIL - st.n) + '.');
    }
    setFail({ n: 0, until: 0 });
    try {
      if (f.elements.remember.checked) localStorage.setItem(EMAIL_KEY, f.elements.email.value.trim());
      else localStorage.removeItem(EMAIL_KEY);
    } catch (err) { /* abaikan */ }
    location.replace(Auth.home(role));
  };
})();
