/* Simulasi login (tanpa backend). Status login & jenis akun disimpan di sessionStorage.
   Pemakaian di <head> halaman:  <script src="js/auth.js" data-guard="pemilik|admin|guest"></script>
   Catatan: ini hanya simulasi tampilan. Keamanan sebenarnya harus dibuat di backend. */
(function () {
  'use strict';
  const KEY = 'kosku_session', FLASH = 'kosku_flash', STAT = 'kosku_sim_status';
  const script = document.currentScript;
  const base = script.src.replace(/js\/auth\.js(\?.*)?$/, '');
  const LABEL = { admin: 'Admin', pemilik: 'Pemilik Kos' };
  const HOME = { pemilik: 'dashboard.html', admin: 'admin/index.html' };      // dashboard tiap jenis akun
  const LOGIN = { pemilik: 'index.html', admin: 'admin/login.html' };        // halaman login tiap jenis akun
  const ACCOUNTS = [
    { email: 'admin@kosku.id', password: 'admin123', nama: 'Administrator KosKu', role: 'admin' },
    { email: 'budi@email.com', password: 'pemilik123', nama: 'Budi Santoso', role: 'pemilik' }
  ];
  const go = p => location.replace(base + p);
  const hide = () => { document.documentElement.style.visibility = 'hidden'; };

  function session() {
    try { const s = JSON.parse(sessionStorage.getItem(KEY)); return s && HOME[s.role] ? s : null; } catch (e) { return null; }
  }
  function flash(m, t) { try { sessionStorage.setItem(FLASH, JSON.stringify({ m: m, t: t || '' })); } catch (e) { /* abaikan */ } }
  function takeFlash() { try { const f = JSON.parse(sessionStorage.getItem(FLASH)); sessionStorage.removeItem(FLASH); return f; } catch (e) { return null; } }
  function statusMap() { try { return JSON.parse(localStorage.getItem(STAT)) || {}; } catch (e) { return {}; } }
  function setStatus(email, st) { const m = statusMap(); m[email] = st; try { localStorage.setItem(STAT, JSON.stringify(m)); } catch (e) { /* abaikan */ } }

  /* role = jenis akun yang diminta halaman login tersebut. Akun jenis lain ditolak dengan pesan umum
     (halaman login pemilik tidak membocorkan keberadaan akun admin). */
  function login(email, password, role) {
    email = String(email || '').trim().toLowerCase();
    const acc = ACCOUNTS.find(a => a.email === email && a.password === password && a.role === role);
    if (!acc) return { ok: false, error: 'Email atau password salah.' };
    if (acc.role === 'pemilik' && statusMap()[acc.email] === 'Nonaktif') return { ok: false, error: 'Akun ini dinonaktifkan oleh admin.' };
    const s = { email: acc.email, nama: acc.nama, role: acc.role, loginAt: Date.now() };
    try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { return { ok: false, error: 'Browser tidak mengizinkan sessionStorage.' }; }
    flash('Selamat datang, ' + acc.nama);
    return { ok: true, session: s };
  }

  /* Logout: hapus sesi, lalu kembali ke halaman login sesuai jenis akun */
  function logout() {
    const s = session(), role = s ? s.role : 'pemilik';
    try { sessionStorage.removeItem(KEY); } catch (e) { /* abaikan */ }
    location.replace(base + LOGIN[role] + '?m=out');
  }

  /* required: 'pemilik' | 'admin' (halaman terproteksi) atau 'guest' (halaman login) */
  function guard(required) {
    const s = session();
    if (required === 'guest') { if (s) { hide(); go(HOME[s.role]); return false; } return true; }
    if (!s) { hide(); go(LOGIN[required] + '?m=need'); return false; }
    if (s.role !== required) {
      flash('Akses ditolak: akun ' + LABEL[s.role] + ' tidak dapat membuka halaman ' + LABEL[required] + '.', 'err');
      hide(); go(HOME[s.role]); return false;
    }
    return true;
  }

  window.Auth = { session, login, logout, guard, flash, takeFlash, statusMap, setStatus,
    home: r => base + HOME[r], label: r => LABEL[r],
    demo: r => ACCOUNTS.filter(a => a.role === r).map(a => ({ email: a.email, password: a.password })) };

  const need = script.dataset.guard;
  if (need) {
    guard(need);
    // Tombol Back setelah logout bisa menampilkan halaman dari cache browser: cek ulang.
    window.addEventListener('pageshow', e => { if (e.persisted) { guard(need) ? (document.documentElement.style.visibility = '') : hide(); } });
  }
})();
