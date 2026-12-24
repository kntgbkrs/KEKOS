/* Komponen: pil, formulir, modal, menu, pemberitahuan, dan grafik. */

// ---------- Potongan kecil ----------
const PIL = {
  Lunas: ['hijau', 'check'], Aktif: ['hijau', 'check'], Terisi: ['hijau', 'check'], Selesai: ['hijau', 'check'], Masuk: ['hijau', ''],
  Sebagian: ['krem', ''], Kosong: ['krem', ''], Keluar: ['krem', ''], 'Belum Mulai': ['krem', 'clock'],
  'Jatuh Tempo': ['amber', 'clock'], 'Sewa Berakhir': ['amber', 'clock'], Perbaikan: ['amber', 'clock'], 'Hari ini': ['amber', 'clock'], 'Perlu Keputusan': ['amber', 'clock'], 'Wajib Ganti Sandi': ['amber', 'clock'],
  Terlambat: ['marun', 'circle-alert'], 'Lewat tenggat': ['marun', 'circle-alert'],
  'Belum Bayar': ['garis', ''], Belum: ['garis', ''], Nonaktif: ['garis', ''], Dibatalkan: ['garis', '']
};
const pil = (st, teks) => { const [w, i] = PIL[st] || ['garis', '']; return `<span class="pil ${w}">${i ? ikon(i, 14) : ''}${esc(teks || st)}</span>`; };
const pilTagihan = t => (t.lunas ? pil('Lunas') : (t.dibayar ? pil('Sebagian') : '') + (t.telat ? pil('Terlambat') : t.dibayar ? '' : t.lagi <= 3 ? pil('Jatuh Tempo') : pil('Belum Bayar')));
const avatar = (n, k = '') => `<span class="avatar ${k}" aria-hidden="true">${esc(inisial(n))}</span>`;
const kapan = t => (t.telat ? `telat ${t.telat} hari` : t.lunas ? 'lunas' : t.lagi === 0 ? 'hari ini' : `${t.lagi} hari lagi`);
const aksi = (nama, data = {}) => `data-a="${nama}"` + Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
const tombol = (teks, nama, { data, jenis = '', ikon: i, tipe = 'button', mati, akhir } = {}) => `<button type="${tipe}" class="tbl ${jenis}" ${nama ? aksi(nama, data) : ''} ${mati ? 'disabled' : ''}>${i && !akhir ? ikon(i, 18) : ''}<span>${esc(teks)}</span>${i && akhir ? ikon(i, 18) : ''}</button>`;
const bulat = (label, i, nama, data, jenis = '') => `<button type="button" class="bulat ${jenis}" aria-label="${esc(label)}" data-tip="${esc(label)}" ${aksi(nama, data)}>${ikon(i, 18)}</button>`;
const waBulat = (href, jenis = '', label = 'Kirim WhatsApp') => `<a class="bulat ${jenis}" href="${esc(href)}" target="_blank" rel="noopener" aria-label="${label}" data-tip="${label}">${ikon('message-circle', 18)}</a>`;
const kosong = (i, judul, ket, tbl = '', hijau) => `<div class="kosong"><span class="lingkar ${hijau ? 'hijau' : ''}">${ikon(i, 26)}</span><h3>${esc(judul)}</h3><p>${esc(ket)}</p>${tbl}</div>`;
const cari = (id, isi, label) => `<label class="cari"><span class="sr">${esc(label)}</span>${ikon('search', 18)}<input id="${id}" type="search" value="${esc(isi)}" placeholder="${esc(label)}" data-u="cari" autocomplete="off"></label>`;
const pilihan = (id, i, nilai, opsi, label) => `<label class="saring"><span class="sr">${esc(label)}</span>${ikon(i, 18)}<select id="${id}" data-u="saring">${opsi.map(([v, t]) => `<option value="${esc(v)}" ${v === nilai ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const tab = (grup, kini, isi) => `<div class="tab" role="tablist">${isi.map(([v, t, n]) => `<button type="button" role="tab" id="tab-${grup}-${v}" aria-selected="${v === kini}" ${aksi('tab', { grup, v })}>${esc(t)}${n === undefined ? '' : `<b>${n}</b>`}</button>`).join('')}</div>`;
const catatan = (teks, i = 'info') => `<p class="info">${ikon(i, 18)}<span>${teks}</span></p>`;
const rapikan = v => String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cocok = (q, ...isi) => !q || rapikan(isi.join(' ')).includes(rapikan(q.trim()));

// ---------- Formulir ----------
function medan(nama, label, o = {}) {
  const id = 'f-' + nama, attr = `id="${id}" name="${nama}" ${o.wajib === false ? '' : 'required'} aria-describedby="${id}-g ${id}-b" ${o.attr || ''}`;
  let isi;
  if (o.opsi) isi = `<select ${attr}>${o.opsi.map(x => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}" ${String(v) === String(o.nilai) ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`;
  else if (o.tipe === 'area') isi = `<textarea ${attr} rows="4">${esc(o.nilai)}</textarea>`;
  else {
    const uang = o.tipe === 'uang', t = uang ? 'text' : o.tipe || 'text';
    isi = `<input type="${t}" ${attr} value="${esc(uang && o.nilai !== undefined && o.nilai !== '' ? ribu(o.nilai) : o.nilai ?? '')}" placeholder="${esc(o.contoh || '')}" ${uang ? 'inputmode="numeric" data-uang autocomplete="off"' : ''}>`;
    if (t === 'password') isi += `<button type="button" class="mata" aria-label="Tampilkan sandi" ${aksi('mata')}>${ikon('eye', 18)}</button>`;
  }
  return `<div class="medan ${o.kelas || ''}"><div class="label"><label for="${id}">${esc(label)}</label>${o.sudut || ''}</div>
    <div class="kotak ${o.opsi ? 'pilih' : ''} ${o.tipe === 'area' ? 'area' : ''}">${o.ikon ? ikon(o.ikon, 18) : ''}${o.tipe === 'uang' ? '<span class="imbuh">Rp</span>' : ''}${isi}${o.akhiran ? `<span class="imbuh">${esc(o.akhiran)}</span>` : ''}</div>
    <p class="galat" id="${id}-g" role="alert"></p><p class="bantu" id="${id}-b">${esc(o.bantuan || '')}</p></div>`;
}
const unggahan = (nama, judul, ket, i = 'cloud-upload') => `<label class="unggah"><input type="file" name="${nama}" accept="image/jpeg,image/png,application/pdf" data-u="berkas"><span class="lingkar kecil">${ikon(i, 18)}</span><span><b>${esc(judul)}</b><small>${esc(ket)}</small></span></label>`;
const saklar = (nama, judul, ket, nyala) => `<label class="saklar"><span><b>${esc(judul)}</b><small>${esc(ket)}</small></span><input type="checkbox" role="switch" name="${nama}" ${nyala ? 'checked' : ''}><i aria-hidden="true"></i></label>`;

function nilaiForm(f) {
  const o = {};
  [...f.elements].forEach(e => {
    if (!e.name) return;
    if (e.type === 'checkbox') o[e.name] = e.checked;
    else if (e.type === 'radio') { if (e.checked) o[e.name] = e.value; }
    else if (e.type === 'file') o[e.name] = e.files[0] || null;
    else if ('uang' in e.dataset) o[e.name] = e.value === '' ? '' : Number(e.value.replace(/\D/g, ''));
    else o[e.name] = e.type === 'number' ? (e.value === '' ? '' : Number(e.value)) : e.type === 'password' ? e.value : e.value.trim();
  });
  return o;
}
function bersihGalat(f) { f.querySelectorAll('.salah').forEach(x => x.classList.remove('salah')); f.querySelectorAll('.galat').forEach(x => (x.textContent = '')); f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid')); }
/** Tampilkan kesalahan di dekat kolomnya. Bila kolom tidak dikenal, di atas tombol. */
function galatForm(f, pesan, nama) {
  const e = nama && f.elements[nama], m = e && e.closest && e.closest('.medan');
  if (m) { m.classList.add('salah'); m.querySelector('.galat').innerHTML = ikon('circle-alert', 16) + `<span>${esc(pesan)}</span>`; e.setAttribute('aria-invalid', 'true'); e.focus(); return; }
  let k = f.querySelector('.galat-umum');
  if (!k) { k = document.createElement('p'); k.className = 'galat-umum'; k.setAttribute('role', 'alert'); f.querySelector('.kaki, .tbl[type=submit]').before(k); }
  k.innerHTML = ikon('circle-alert', 18) + `<span>${esc(pesan)}</span>`;
}
/** Tombol kirim: tampilkan proses, cegah tekan ganda, taruh galat di kolomnya. */
async function denganTombol(f, fn) {
  const b = f.querySelector('[type=submit]');
  if (b.disabled) return;
  bersihGalat(f); f.querySelector('.galat-umum')?.remove();
  b.disabled = true; b.classList.add('muat');
  try { return await fn(); } catch (e) {
    if (!(e instanceof Galat)) { console.error(e); e = new Galat('Terjadi kesalahan. Coba lagi.'); }
    if (f.isConnected) galatForm(f, e.message, e.medan); else toast(e.message, 'gagal');
  } finally { b.disabled = false; b.classList.remove('muat'); }
}

/** Foto dikecilkan di browser (sisi terpanjang 1600 px) sebelum dikirim. */
async function siapkanBerkas(file) {
  if (!/^(image\/(jpeg|png)|application\/pdf)$/.test(file.type)) throw new Galat('Berkas harus JPG, PNG, atau PDF.');
  let b = file;
  if (file.type !== 'application/pdf') {
    try {
      const g = await createImageBitmap(file), s = Math.min(1, 1600 / Math.max(g.width, g.height)), c = document.createElement('canvas');
      c.width = Math.round(g.width * s); c.height = Math.round(g.height * s);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(g, 0, 0, c.width, c.height);
      b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
    } catch { throw new Galat('Foto tidak bisa dibaca. Coba berkas lain.'); }
  }
  if (b.size > 5 * 1024 * 1024) throw new Galat('Ukuran berkas maksimal 5 MB.');
  return new Promise((r, j) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.onerror = j; f.readAsDataURL(b); });
}
/** Unggah di belakang layar setelah datanya tersimpan. */
async function unggah(jenis, id, file) {
  if (!file) return;
  try { const isi = await siapkanBerkas(file); await kirim('unggah', { jenis, id, isi }); toast('Berkas terunggah.'); } catch (e) { toast('Data tersimpan, tapi berkas gagal diunggah. ' + e.message, 'gagal'); }
}

// ---------- Modal ----------
const elModal = () => document.getElementById('modal');
function modal(judul, isi, { ket = '', lebar = 520, kelas = '' } = {}) {
  const m = elModal();
  m.className = kelas; m.style.setProperty('--lebar', lebar + 'px');
  m.innerHTML = `<div class="lembar"><header><div><h2 id="judul-modal">${esc(judul)}</h2>${ket ? `<p>${esc(ket)}</p>` : ''}</div><button type="button" class="bulat" aria-label="Tutup" ${aksi('tutupModal')}>${ikon('x', 18)}</button></header>${isi}</div>`;
  if (!m.open) m.showModal();
  m.querySelector('[autofocus]')?.focus();
  return m;
}
function tutupModal() { const m = elModal(); if (m.open) m.close(); m.innerHTML = ''; }
const kaki = (kirimTeks, { jenis = 'utama', ikon: i, batal = 'Batal' } = {}) => `<div class="kaki">${tombol(batal, 'tutupModal')}${tombol(kirimTeks, '', { tipe: 'submit', jenis, ikon: i })}</div>`;
/** Dialog hapus: selalu ada, selalu menyebut apa yang dihapus. */
function yakin({ judul, ket, rincian = '', teks = 'Hapus', ikon: i = 'trash-2', jalan }) {
  const m = modal(judul, `<form data-f="yakin"><p class="ket">${esc(ket)}</p>${rincian}${kaki(teks, { jenis: 'bahaya', ikon: i })}</form>`, { lebar: 460, kelas: 'yakin' });
  m._jalan = jalan;
}

// ---------- Pemberitahuan ----------
let _jamToast;
function toast(pesan, jenis = 'sukses', tbl) {
  const t = document.getElementById('toast');
  t.innerHTML = `<div class="toast ${jenis}"><span class="lingkar imut">${ikon(jenis === 'gagal' ? 'circle-alert' : 'check', 16)}</span><span>${esc(pesan)}</span>${tbl ? `<button type="button">${esc(tbl[0])}</button>` : ''}</div>`;
  if (tbl) t.querySelector('button').onclick = () => { t.innerHTML = ''; tbl[1](); };
  clearTimeout(_jamToast);
  _jamToast = setTimeout(() => (t.innerHTML = ''), jenis === 'gagal' || tbl ? 8000 : 3500);
}

/** Simpan cepat: tampilan berubah seketika, server menyusul. Gagal = kembali, dengan tombol coba lagi. */
function simpanCepat(nama, data, duga, sukses, tbl, sesudah) {
  tutupModal();
  kirim(nama, data, duga).then(r => { toast(sukses, 'sukses', tbl); sesudah?.(r); }, e => {
    if (e.kode === 'SESI') return;
    toast(e.message, 'gagal', e.kode === 'JARINGAN' || e.kode === 'SIBUK' || e.kode === 'SERVER' ? ['Coba lagi', () => simpanCepat(nama, data, duga, sukses, tbl, sesudah)] : undefined);
  });
}

// ---------- Menu ----------
function menu(dekat, isi) {
  tutupMenu();
  const m = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'menu');
  m.innerHTML = isi.map(x => (x === '-' ? '<hr>' : x.teks ? `<button type="button" role="menuitem" class="${x.kini ? 'kini' : ''} ${x.bahaya ? 'bahaya' : ''}" ${x.mati ? 'disabled' : ''} ${aksi(x.a, x.data)}>${ikon(x.kini ? 'check' : x.ikon, 18)}<span>${esc(x.teks)}</span>${x.n ? `<b>${x.n}</b>` : ''}</button>` : `<div class="menu-kepala">${x.html}</div>`)).join('');
  document.body.append(m);
  const r = dekat.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w > 12 && r.left + w > innerWidth - 12 ? r.right - w : r.left)) + 'px';
  m.style.top = (r.bottom + h + 12 > innerHeight && r.top > h ? r.top - h - 8 : r.bottom + 8) + 'px';
  dekat.setAttribute('aria-expanded', 'true'); m._dari = dekat;
  m.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
}
function tutupMenu(kembali) { const m = document.querySelector('.menu'); if (!m) return false; m._dari.removeAttribute('aria-expanded'); if (kembali) m._dari.focus(); m.remove(); return true; }

// ---------- Grafik (SVG, digambar sesuai lebar layar) ----------
const batangMini = (nilai, label) => { const m = Math.max(1, ...nilai); return `<div class="mini" role="img" aria-label="${esc(label.map((l, i) => l + ' ' + rp(nilai[i])).join(', '))}">${nilai.map((n, i) => `<span><i style="height:${Math.max(3, n / m * 100)}%" class="${i === nilai.length - 1 ? 'kini' : ''}"></i><small>${label[i]}</small></span>`).join('')}</div>`; };
function garisMini(nilai) {
  const x = i => 8 + i * (224 / Math.max(1, nilai.length - 1)), a = Math.min(...nilai), b = Math.max(...nilai), y = n => (a === b ? 32 : 52 - (n - a) / (b - a) * 40);
  return `<svg class="garis-mini" viewBox="0 0 240 64" role="img" aria-label="Hunian ${nilai.join('%, ')}%"><polyline points="${nilai.map((n, i) => x(i) + ',' + y(n)).join(' ')}"/>${nilai.map((n, i) => `<circle cx="${x(i)}" cy="${y(n)}" r="4" class="${i === nilai.length - 1 ? 'kini' : ''}"/>`).join('')}</svg>`;
}
/** Titik grafik: satu bulan (2026-12) atau satu hari (2026-12-24). */
const harian = p => p.length > 7, namaTitik = p => (harian(p) ? tgl(p) : periode(p)), labelTitik = p => (harian(p) ? `${Number(p.slice(8))} ${BLN[p.slice(5, 7) - 1]}` : BLN[p.slice(5) - 1]);
const jarakLabel = (data, lebar) => Math.max(1, Math.ceil((data.length && harian(data[0].p) ? 54 : 26) / lebar));

/**
 * Grafik kartu terbuka: satu kapsul tiap bulan atau hari, yang dipilih membuka menjadi kartu berisi angkanya.
 * Tiap jenis mengembalikan titik { p, nama, besar, ket, baris, isi, rugi, ada }; tinggi di `isi` dalam persen dari kapsul penuh.
 */
const kapsul = (kelas, persen) => (persen > 0 ? `<i class="${kelas}" style="--t:${persen}%"></i>` : '');
const GRAFIK = {
  /** Kapsul oranye = pemasukan, krem di dalamnya = untung. Di HP krem menutup penuh, jadi oranye yang tersisa = pengeluaran. Rugi: bagian bergaris di atas oranye adalah pengeluaran yang tidak tertutup. */
  untungRugi(isi) {
    const d = D(), data = isi.map(x => (x.p ? x : { p: x, m: d.masuk[x] || 0, k: d.keluar[x] || 0 })), maks = Math.max(1, ...data.map(x => Math.max(x.m, x.k)));
    return { kunci: [['masuk', 'Pemasukan'], ['untung', 'Untung'], ...(data.some(x => x.k > x.m) ? [['kurang', 'Rugi']] : [])], data: data.map(x => {
      const u = x.m - x.k, rugi = u < 0;
      return { p: x.p, nama: x.nama, besar: rpBesar(Math.abs(u)), ket: rugi ? 'rugi' : 'untung', baris: [['Pemasukan', rp(x.m)], ['Pengeluaran', rp(x.k)]], rugi, ada: x.m || x.k,
        isi: (rugi ? kapsul('kurang', x.k / maks * 100) : '') + kapsul('masuk', x.m / maks * 100) + kapsul('untung', u / maks * 100) };
    }) };
  },
  /** Kapsul penuh = semua kamar, bagian oranye = yang terisi. */
  hunian: isi => ({ kunci: [['masuk', 'Terisi'], ['sisa-kamar', 'Tidak terisi']], data: isi.map(x => ({ p: x.p, nama: x.nama, besar: x.persen + '%', ket: 'terisi', baris: [['Terisi', x.terisi + ' kamar'], ['Tidak terisi', Math.max(0, x.total - x.terisi) + ' kamar']], ada: true, isi: kapsul('masuk', x.total ? Math.min(100, x.terisi / x.total * 100) : 0) })) })
};
const grafik = (nama, isi) => `<div class="grafik" data-grafik="${nama}" data-isi='${JSON.stringify(isi)}'></div>`;
function pasangGrafik() {
  document.querySelectorAll('[data-grafik]').forEach(el => {
    const W = Math.floor(el.clientWidth); if (W <= 0) return;
    const { kunci, data } = GRAFIK[el.dataset.grafik](JSON.parse(el.dataset.isi)), n = data.length, hp = W < 600, sela = hp ? 3 : 8, kartu = 330;
    const dalam = (W - kartu) / Math.max(1, n - 1) - sela, atas = hp || dalam < 12, lebar = atas ? W / n - sela : dalam, tiap = jarakLabel(data, lebar + sela);   // HP atau terlalu sempit: angkanya di atas, batangnya memakai seluruh lebar
    el.innerHTML = `${atas ? '<div class="kartu-atas"></div>' : ''}<div class="kapsul ${atas ? 'tanpa-kartu' : ''} ${lebar < 34 ? 'rapat' : ''}" style="--sela:${sela}px;--kartu:${kartu}px">${data.map((x, i) => {
      const nama = x.nama || (harian(x.p) ? tgl(x.p) : periodePanjang(x.p));
      return `<button type="button" class="titik ${x.rugi ? 'rugi' : ''}" aria-pressed="false" aria-label="${esc(`${nama}: ${x.besar.replace(/<[^>]+>/g, '')} ${x.ket}, ${x.baris.map(b => b.join(' ')).join(', ')}`)}" ${aksi('titik')}><span class="angka-titik"><span>${esc(nama)}</span><strong style="--huruf:${x.besar.replace(/<[^>]+>/g, '').length}">${x.besar}</strong><span>${x.ket}</span><span class="rinci-titik">${x.baris.map(([j, v]) => `<span><small>${j}</small><b>${v}</b></span>`).join('')}</span></span><span class="slot"><span class="tabung">${x.isi}</span>${i % tiap ? '' : `<small>${labelTitik(x.p)}</small>`}</span></button>`;
    }).join('')}</div><p class="kunci">${kunci.map(([k, j]) => `<span><i class="${k}"></i>${atas && j === 'Pemasukan' ? 'Pengeluaran' : j}</span>`).join('')}</p>`;
    const isian = data.findLastIndex(x => x.ada), tombolTitik = el.querySelectorAll('.titik');
    pilihTitik(tombolTitik[el.dataset.pilih] || tombolTitik[isian < 0 ? n - 1 : isian]);
  });
}
/** Buka satu titik menjadi kartu. Pilihan bertahan sampai titik lain ditekan. */
function pilihTitik(g) {
  if (!g || g.classList.contains('buka')) return;
  const el = g.closest('.grafik'), lama = el.querySelector('.buka'), atas = el.querySelector('.kartu-atas');
  if (lama) { lama.classList.remove('buka'); lama.setAttribute('aria-pressed', 'false'); }
  g.classList.add('buka'); g.setAttribute('aria-pressed', 'true'); el.dataset.pilih = [...g.parentElement.children].indexOf(g);
  if (atas) { atas.innerHTML = g.querySelector('.angka-titik').innerHTML; atas.classList.toggle('rugi', g.classList.contains('rugi')); }
}
