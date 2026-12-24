/* Kerangka, navigasi, login, dan pengendali kejadian. */

// ---------- Kerangka ----------
const MENU = [['dashboard', 'Dashboard', 'house'], ['kamar', 'Kamar', 'bed-double'], ['penghuni', 'Penghuni', 'user-key'], ['sewa', 'Sewa', 'file-key'], ['tagihan', 'Tagihan', 'receipt'], ['pengeluaran', 'Pengeluaran', 'wallet'], ['laporan', 'Laporan', 'file-chart-column']];
const SAMPING = [['properti', 'Properti', 'building-2'], ['tugas', 'Tugas', 'clipboard-check'], ['staf', 'Staf & Log', 'users'], ['pengaturan', 'Pengaturan', 'settings']];
const boleh = m => ({ pengeluaran: () => izin('pengeluaran') || izin('laporan'), laporan: () => izin('laporan'), properti: owner, staf: owner }[m] || (() => true))();
const rute = () => { const [a, b] = location.hash.replace(/^#\/?/, '').split('/'); return Object.hasOwn(HALAMAN, a) ? [a, b && decodeURIComponent(b)] : ['dashboard']; };
const jumlahMenu = m => (m === 'tagihan' ? D().tagihan.filter(t => !t.lunas).length : m === 'tugas' ? semuaTabel('Tugas').filter(g => g.status !== 'Selesai' && (owner() || g.id_staf === S.saya.id)).length : 0);

function kerangka(kini) {
  const p = semuaTabel('Properti').filter(x => x.status === 'Aktif'), nama = S.prop ? S.tampil.Properti.get(S.prop).nama : 'Semua Kos', bisa = p.length > 1;
  const isiProp = `${ikon('building', 18)}<span>${esc(p.length ? nama : 'Belum ada kos')}</span>${bisa ? ikon('chevron-down', 16) : ''}`;
  const tautan = ([m, t, i], hp) => { const n = jumlahMenu(m); return `<a href="#/${m}" data-m="${m}" ${m === kini ? 'aria-current="page"' : ''}>${hp ? ikon(i) : ''}<span>${t}</span>${n ? `<b class="n" aria-label="${n} perlu ditindak">${n}</b>` : ''}</a>`; };
  return `<header class="atas"><a class="merek" href="#/dashboard" aria-label="KEKOS, ke Dashboard"><img src="assets/logo.svg" alt="KEKOS" width="119" height="32"></a>
    ${bisa ? `<button type="button" class="properti-pilih" aria-haspopup="menu" ${aksi('menuProperti')}>${isiProp}</button>` : `<span class="properti-pilih">${isiProp}</span>`}
    <nav class="nav" aria-label="Menu utama">${MENU.filter(x => boleh(x[0])).map(x => tautan(x)).join('')}<button type="button" class="nav-lain" aria-haspopup="menu" ${aksi('menuLain')}>Lainnya${ikon('chevron-down', 16)}</button></nav>
    <div class="samping">${SAMPING.filter(x => boleh(x[0])).map(([m, t, i]) => { const n = jumlahMenu(m); return `<a class="bulat ${m === kini ? 'kini' : ''}" href="#/${m}" aria-label="${t}${n ? `, ${n} belum selesai` : ''}" data-tip="${t}" ${m === kini ? 'aria-current="page"' : ''}>${ikon(i)}${n ? `<b class="n">${n}</b>` : ''}</a>`; }).join('')}</div>
    <button type="button" class="akun" aria-haspopup="menu" aria-label="Akun ${esc(S.saya.nama)}" ${aksi('menuAkun')}>${avatar(S.saya.nama, 'oranye')}${owner() ? '' : `<span><b>${esc(S.saya.nama)}</b><small>Staf</small></span>`}${ikon('chevron-down', 16)}<i class="tanda" data-sinkron></i></button></header>`;
}
const navHp = kini => `<nav class="nav-hp" aria-label="Menu utama">${[MENU[0], MENU[1], MENU[4], MENU[2]].map(([m, t, i]) => { const n = m === 'tagihan' ? jumlahMenu(m) : 0; return `<a href="#/${m}" ${m === kini ? 'aria-current="page"' : ''}>${ikon(i, 22)}<span>${t}</span>${n ? `<b class="n">${n}</b>` : ''}</a>`; }).join('')}<button type="button" aria-haspopup="menu" class="${['dashboard', 'kamar', 'tagihan', 'penghuni'].includes(kini) ? '' : 'kini'}" ${aksi('menuLain')}>${ikon('menu', 22)}<span>Lainnya</span></button></nav>`;

let _html = '', _rangka = '', _halaman = '';
/** Gambar ulang layar dari data di memori. Hanya menyentuh DOM bila isinya berubah. */
function gambar() {
  const app = document.getElementById('app');
  if (!S.token || !S.saya) return;
  if (!S.tampil) { app.innerHTML = '<div class="jendela"><div class="rangka" style="height:48px"></div><div class="rangka" style="height:80px;width:40%"></div><div class="stat-baris">' + '<div class="rangka" style="height:190px"></div>'.repeat(4) + '</div><div class="rangka" style="height:420px"></div></div>'; _html = _rangka = ''; return; }
  aturProperti();
  const [h, id] = rute(), m = boleh(h) ? h : 'dashboard', atas = kerangka(m), isi = !semuaTabel('Properti').length && !['properti', 'staf', 'tugas', 'pengaturan'].includes(m) ? sambutan() : HALAMAN[m](id), kunci = m + (id || '');
  if (!document.getElementById('isi')) { app.innerHTML = '<a class="lompat" href="#isi">Lompat ke isi</a><div class="jendela"><div id="atas"></div><main id="isi" tabindex="-1"></main></div><div id="bawah"></div>'; _html = _rangka = ''; }
  if (atas !== _rangka) { document.getElementById('atas').innerHTML = atas; document.getElementById('bawah').innerHTML = navHp(m); _rangka = atas; tandaSinkron(S.sinkron); }
  if (isi === _html && kunci === _halaman) return;
  const el = document.getElementById('isi'), fokus = document.activeElement, idF = el.contains(fokus) ? fokus.id : '', pos = idF && 'selectionStart' in fokus && /search|text/.test(fokus.type) ? fokus.selectionStart : null;
  if (m === 'pengaturan' && kunci === _halaman) return;   // jangan hapus isian yang sedang diketik
  const gulung = Object.fromEntries([...el.querySelectorAll('[data-gulung]')].map(x => [x.dataset.gulung, x.scrollTop]));
  el.innerHTML = isi; _html = isi;
  if (kunci !== _halaman) { _halaman = kunci; scrollTo(0, 0); document.title = (MENU.concat(SAMPING).find(x => x[0] === m)?.[1] || 'Dashboard') + ' — KEKOS'; el.classList.remove('masuk'); void el.offsetWidth; el.classList.add('masuk'); el.focus({ preventScroll: true }); }
  else { el.querySelectorAll('[data-gulung]').forEach(x => (x.scrollTop = gulung[x.dataset.gulung] || 0)); if (idF) { const f = document.getElementById(idF); f?.focus({ preventScroll: true }); if (pos !== null) f?.setSelectionRange(pos, pos); } }
  pasangGrafik();
}
/** Pemasangan baru: belum ada kos sama sekali. */
const sambutan = () => kepala('Selamat datang di KEKOS', 'Tiga langkah untuk mulai.') + `<div class="kartu mulai"><ol><li><b>1</b><div><h2>Tambah properti</h2><p>Nama dan alamat bangunan kos.</p></div></li><li><b>2</b><div><h2>Tambah kamar</h2><p>Satu per satu, atau banyak sekaligus.</p></div></li><li><b>3</b><div><h2>Buat sewa</h2><p>Pilih kamar dan penghuni. Tagihan dibuat otomatis.</p></div></li></ol>${owner() ? `<div class="kaki">${tombol('Impor dari Google Sheets', 'buka', { data: { ke: 'pengaturan' } })}${tombol('Tambah Properti', 'properti', { jenis: 'utama', ikon: 'plus' })}</div>` : '<p class="redup">Pemilik belum menambahkan kos.</p>'}</div>`;
/** Satu kos aktif: langsung dipilih. Lebih dari satu: ingat pilihan terakhir. */
function aturProperti() {
  const p = semuaTabel('Properti').filter(x => x.status === 'Aktif');
  if (p.length === 1) S.prop = p[0].id; else if (S.prop && !p.some(x => x.id === S.prop)) S.prop = '';
}
function tandaSinkron(s) { S.sinkron = s; document.querySelectorAll('[data-sinkron]').forEach(e => (e.dataset.sinkron = s)); }

AKSI.menuProperti = (_, el) => menu(el, [...semuaTabel('Properti').filter(p => p.status === 'Aktif').map(p => ({ teks: p.nama, ikon: 'building', kini: p.id === S.prop, a: 'pilihProperti', data: { id: p.id } })), { teks: 'Semua Kos', ikon: 'building-2', kini: !S.prop, a: 'pilihProperti', data: { id: '' } }]);
AKSI.pilihProperti = ({ id }) => { S.prop = id; simpanan.taruh('prop', id); Object.values(S.ui).forEach(u => { u.pilih = ''; }); gambar(); };
AKSI.menuLain = (_, el) => { const kini = rute()[0], sempit = layarKecil(); menu(el, [...(sempit ? MENU.slice(3).filter(x => x[0] !== 'tagihan') : MENU.slice(5)), ...SAMPING].filter(x => boleh(x[0])).map(([m, t, i]) => ({ teks: t, ikon: i, kini: m === kini, n: jumlahMenu(m), a: 'buka', data: { ke: m } }))); };
AKSI.menuAkun = (_, el) => menu(el, [{ html: `<b>${esc(S.saya.nama)}</b><small>${esc(S.saya.email)} · ${esc(S.saya.peran)}</small>` }, '-', { teks: 'Segarkan Data', ikon: 'refresh-cw', a: 'segarkan' }, { teks: 'Ganti Sandi', ikon: 'lock', a: 'keSandi' }, '-', { teks: 'Keluar', ikon: 'log-out', a: 'keluar', bahaya: true }]);
AKSI.segarkan = async () => { toast('Mengambil data terbaru…'); try { await sinkron(true); S.log = null; toast('Data sudah terbaru.'); } catch (e) { toast(e.message, 'gagal'); } };
AKSI.keSandi = () => { location.hash = '#/pengaturan'; setTimeout(() => AKSI.gulir({ ke: 'akun' }), 50); };
AKSI.keluar = () => { api('keluar').catch(() => {}); akhiriSesi(); };
AKSI.tutupModal = tutupModal;
AKSI.mata = (_, el) => { const i = el.parentElement.querySelector('input'), buka = i.type === 'password'; i.type = buka ? 'text' : 'password'; el.innerHTML = ikon(buka ? 'eye-off' : 'eye', 18); el.setAttribute('aria-label', buka ? 'Sembunyikan sandi' : 'Tampilkan sandi'); };
FORM.yakin = (_, f) => elModal()._jalan(f);

// ---------- Login ----------
function simpanToken(t) { S.token = t; if (t) simpanan.taruh('sesi', t); }
function akhiriSesi(pesan) {
  tutupModal(); tutupMenu(); simpanan.kosongkan();
  Object.assign(S, { token: '', saya: null, rev: '', prop: '', dasar: null, tampil: null, antre: [], ui: {}, log: null, ktp: {} }); _memo = {};
  history.replaceState(null, '', location.pathname + location.search);
  gambarMasuk('masuk', pesan);
}
function gambarMasuk(layar, pesan, data = {}) {
  _html = _rangka = _halaman = '';
  const merek = `<img src="assets/logo.svg" alt="KEKOS" width="142" height="38">`, info = pesan ? `<p class="pesan-masuk" role="alert">${ikon('circle-alert', 18)}<span>${esc(pesan)}</span></p>` : '';
  const sandiBaru = `${medan('baru', 'Sandi Baru', { tipe: 'password', contoh: 'Minimal 8 karakter', attr: 'autocomplete="new-password"' })}${medan('ulang', 'Ulangi Sandi Baru', { tipe: 'password', contoh: 'Ketik ulang sandi baru', attr: 'autocomplete="new-password"' })}`;
  const L = {
    masuk: () => `<h1>Masuk</h1><p class="redup">Kelola properti, kamar, dan tagihan kos dalam satu tempat.</p>${info}<form data-f="masuk" novalidate>${medan('email', 'Email', { tipe: 'email', ikon: 'mail', nilai: data.email, attr: 'autocomplete="username" autocapitalize="none"' })}${medan('sandi', 'Sandi', { tipe: 'password', ikon: 'lock', attr: 'autocomplete="current-password"', sudut: `<button type="button" class="tautan" ${aksi('layarMasuk', { l: 'reset' })}>Lupa sandi?</button>` })}${tombol('Masuk', '', { tipe: 'submit', jenis: 'utama penuh' })}</form>`,
    reset: () => `<h1>Reset Sandi</h1><p class="redup">Masukkan email pemilik untuk menerima kode verifikasi 6 digit.</p>${info}<form data-f="mintaKode" novalidate>${medan('email', 'Email', { tipe: 'email', ikon: 'mail', nilai: data.email, attr: 'autocomplete="username"' })}${tombol('Kirim Kode', '', { tipe: 'submit', jenis: 'utama penuh' })}</form>${catatan('Staf: hubungi pemilik untuk reset sandi.')}`,
    kode: () => `<h1>Buat Sandi Baru</h1><p class="redup">Bila ${esc(data.email)} terdaftar sebagai pemilik, kode 6 digit sudah dikirim ke sana.</p><form data-f="resetSandi" novalidate><input type="hidden" name="email" value="${esc(data.email)}">${medan('kode', 'Kode Verifikasi', { attr: 'inputmode="numeric" maxlength="6" autocomplete="one-time-code" class="kode"' })}${sandiBaru}${tombol('Simpan Sandi', '', { tipe: 'submit', jenis: 'utama penuh' })}</form>`,
    ganti: () => `<h1>Ganti Sandi</h1><p class="info">${ikon('shield-check', 18)}<span>Ganti sandi sebelum mulai.</span></p><form data-f="sandiPertama" novalidate>${sandiBaru}${tombol('Simpan & Lanjut', '', { tipe: 'submit', jenis: 'utama penuh' })}</form>`
  };
  document.getElementById('app').innerHTML = `<main class="masuk-latar"><section class="masuk-kartu"><header>${merek}${layar === 'reset' || layar === 'kode' ? bulat('Kembali ke Masuk', 'arrow-left', 'layarMasuk', { l: 'masuk' }) : ''}</header>${L[layar]()}</section></main>`;
  document.title = 'Masuk — KEKOS';
  document.querySelector('.masuk-kartu input:not([type=hidden])')?.focus();
}
AKSI.layarMasuk = ({ l }) => gambarMasuk(l, '', { email: document.querySelector('.masuk-kartu [name=email]')?.value });
function selesaiMasuk(isi) { terimaIsi(isi); simpanLokal(); S.terakhir = Date.now(); S.prop = simpanan.ambil('prop') || ''; gambar(); }
FORM.masuk = (v, f) => {
  if (!v.email) return galatForm(f, 'Email wajib diisi.', 'email'); if (!v.sandi) return galatForm(f, 'Sandi wajib diisi.', 'sandi');
  return denganTombol(f, async () => {
    const { data } = await api('masuk', v);
    if (data.gantiSandi) { S.token = data.token; return gambarMasuk('ganti'); }
    simpanToken(data.token); selesaiMasuk(data.isi);
  });
};
const samaSandi = (v, f) => (v.baru.length < 8 ? (galatForm(f, 'Sandi minimal 8 karakter.', 'baru'), false) : v.baru !== v.ulang ? (galatForm(f, 'Sandi tidak sama.', 'ulang'), false) : true);
FORM.sandiPertama = (v, f) => samaSandi(v, f) && denganTombol(f, async () => { const { data } = await api('gantiSandi', { baru: v.baru }); simpanToken(data.token); selesaiMasuk(data.isi); toast('Sandi tersimpan. Selamat datang!'); });
FORM.mintaKode = (v, f) => { if (!v.email) return galatForm(f, 'Email wajib diisi.', 'email'); return denganTombol(f, async () => { await api('mintaKode', v); gambarMasuk('kode', '', v); }); };
FORM.resetSandi = (v, f) => { if (!/^\d{6}$/.test(v.kode)) return galatForm(f, 'Kode terdiri dari 6 angka.', 'kode'); return samaSandi(v, f) && denganTombol(f, async () => { await api('resetSandi', v); gambarMasuk('masuk', '', v); toast('Sandi diganti. Silakan masuk.'); }); };

// ---------- Kejadian ----------
document.addEventListener('click', e => {
  const diMenu = e.target.closest('.menu'), el = e.target.closest('[data-a]');
  if (!diMenu && document.querySelector('.menu') && tutupMenu() && el?.hasAttribute('aria-haspopup')) return;
  if (el && !el.disabled) { if (diMenu) tutupMenu(true); AKSI[el.dataset.a]?.(el.dataset, el, e); return; }
  if (e.target === elModal() && !elModal().querySelector('form')) tutupModal();   // klik di luar: hanya bila tidak ada isian yang bisa hilang
});
document.addEventListener('submit', e => { const f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault(); bersihGalat(f); f.querySelector('.galat-umum')?.remove(); const k = f.querySelector('#f-ketik'); if (k?.value.trim() && !tambahPoin(k)) return; FORM[f.dataset.f](nilaiForm(f), f); });
document.addEventListener('input', e => {
  const t = e.target;
  if ('uang' in t.dataset) { const kanan = t.value.length - t.selectionStart, n = t.value.replace(/\D/g, '').slice(0, 10); t.value = n === '' ? '' : ribu(Number(n)); const p = Math.max(0, t.value.length - kanan); t.setSelectionRange(p, p); }
  if (t.name === 'no_ktp' || t.name === 'kode') t.value = t.value.replace(/\D/g, '');
  if (t.dataset.u === 'cari') { const k = { 'cari-kamar': 'kamar', 'cari-penghuni': 'penghuni', 'cari-tagihan': 'tagihan', 'cari-biaya': 'biaya', 'cari-trx': 'laporan' }[t.id]; ui(k).cari = t.value; gambar(); } else if (UBAH[t.dataset.u] && t.type !== 'file') UBAH[t.dataset.u](t);
});
const SARING = { periode: ['tagihan', 'periode'], 'saring-tagihan': ['tagihan', 'saring'], 'saring-penghuni': ['penghuni', 'saring'], 'periode-biaya': ['biaya', 'periode'], 'saring-biaya': ['biaya', 'saring'], 'jenis-trx': ['laporan', 'jenis'], 'kategori-trx': ['laporan', 'kategori'], 'saring-tugas': ['tugas', 'saring'], 'log-pengguna': ['staf', 'pengguna'], 'log-aksi': ['staf', 'aksi'], 'log-tanggal': ['staf', 'tanggal'] };
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.u === 'saring') { const [h, k] = SARING[t.id]; ui(h)[k] = t.value; gambar(); }
  if (t.dataset.u === 'berkas') { const l = t.closest('.unggah'); l.classList.toggle('ada', !!t.files[0]); if (t.files[0]) l.querySelector('b').textContent = t.files[0].name; }
  if (t.dataset.u === 'unggahKtp') UBAH.unggahKtp(t);
  if (t.dataset.u === 'unggahTtd') UBAH.unggahTtd(t);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'f-ketik') { e.preventDefault(); tambahPoin(e.target); }
  const m = document.querySelector('.menu');
  if (m && e.key === 'Escape') { e.preventDefault(); tutupMenu(true); }
  if (m && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const b = [...m.querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement); b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus(); }
  if (e.target.getAttribute?.('role') === 'tab' && /^Arrow(Left|Right)$/.test(e.key)) { const b = [...e.target.parentElement.children], n = b[(b.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : -1) + b.length) % b.length], id = n.id; n.click(); document.getElementById(id)?.focus(); }
});
document.addEventListener('pointerover', e => tipGrafik(e.target.closest?.('[data-tt]')));
document.addEventListener('focusin', e => { const g = e.target.closest?.('[data-tt]'); if (g) tipGrafik(g); });
elModal().addEventListener('cancel', e => { e.preventDefault(); tutupModal(); });
addEventListener('hashchange', () => { tutupMenu(); tutupModal(); if (S.token && S.tampil) gambar(); });
let _jamUkur; addEventListener('resize', () => { tutupMenu(); clearTimeout(_jamUkur); _jamUkur = setTimeout(pasangGrafik, 120); });
addEventListener('scroll', () => tutupMenu(), { passive: true });

// ---------- Segarkan diam-diam ----------
const perluSegar = ms => S.token && S.tampil && document.visibilityState === 'visible' && navigator.onLine && Date.now() - (S.terakhir || 0) > ms;
document.addEventListener('visibilitychange', () => { if (perluSegar(30000)) sinkron().catch(() => {}); });
addEventListener('online', () => { if (S.token) sinkron().catch(() => {}); });
setInterval(() => { if (perluSegar(120000)) sinkron().catch(() => {}); }, 30000);

// ---------- Mulai ----------
(function mulai() {
  S.token = simpanan.ambil('sesi') || '';
  if (!S.token) { gambarMasuk('masuk'); if (/^https:|^\/exec/.test(window.GAS_URL)) fetch(window.GAS_URL + '?w=1', { mode: 'no-cors' }).catch(() => {}); return; }   // bangunkan server selagi pengguna mengetik
  S.prop = simpanan.ambil('prop') || '';
  const d = simpanan.ambil('data');
  if (d) { try { terimaIsi(d); } catch { S.dasar = S.tampil = null; } }
  if (!S.saya) S.saya = { nama: '', email: '', peran: 'Staf', izin: '' };
  gambar();
  const pertama = () => sinkron().catch(e => {
    if (S.dasar || !S.token) return;
    if (e.kode === 'JARINGAN') toast(e.message, 'gagal', ['Coba lagi', pertama]); else akhiriSesi(e.message);
  });
  pertama();
})();
