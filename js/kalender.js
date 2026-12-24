/* Pemilih rentang tanggal: kalender satu bulan dan pilihan cepat di bawahnya. Sama di laptop dan HP. */

// ---------- Rentang ----------
const awalBulan = s => s.slice(0, 7) + '-01';
const akhirBulan = s => tambahHari(tambahBulan(awalBulan(s), 1), -1);
/** Server mengirim transaksi 24 bulan terakhir, jadi kalender berhenti di sana. */
const batasTanggal = () => ({ min: tambahBulan(awalBulan(hariIni()), -23), maks: hariIni() });

const CEPAT = [
  ['Hari ini', h => [h, h]],
  ['7 hari', h => [tambahHari(h, -6), h]],
  ['30 hari', h => [tambahHari(h, -29), h]],
  ['Bulan ini', h => [awalBulan(h), h]],
  ['Bulan lalu', h => { const a = tambahBulan(awalBulan(h), -1); return [a, akhirBulan(a)]; }],
  ['Tahun ini', h => [h.slice(0, 4) + '-01-01', h]],
  ['Tahun lalu', h => [h.slice(0, 4) - 1 + '-01-01', h.slice(0, 4) - 1 + '-12-31']],
  ['12 bulan', h => [tambahBulan(awalBulan(h), -11), h]]
];
/** Nama pilihan cepat yang sama dengan rentang ini, atau kosong. */
const namaCepat = (a, b) => CEPAT.find(([, f]) => { const [x, y] = f(hariIni()); return x === a && y === b; })?.[0] || '';
/** "Maret 2026", "Tahun 2025", "24 Des 2026", "01 – 24 Des 2026", "01 Nov – 24 Des 2026", atau lengkap bila beda tahun. */
const teksRentang = (a, b) => (a === b ? tgl(a) : a === awalBulan(b) && b === akhirBulan(b) ? periodePanjang(b.slice(0, 7)) : a.endsWith('-01-01') && b === a.slice(0, 4) + '-12-31' ? 'Tahun ' + a.slice(0, 4) : a.slice(0, 7) === b.slice(0, 7) ? `${a.slice(8)} – ${tgl(b)}` : a.slice(0, 4) === b.slice(0, 4) ? `${tgl(a).slice(0, 6)} – ${tgl(b)}` : `${tgl(a)} – ${tgl(b)}`);

/** Rentang sebelum (-1) atau sesudahnya (1): per tahun, per bulan penuh, atau per jumlah hari. null = di luar data. */
function rentangSebelah(a, b, arah) {
  const { min, maks } = batasTanggal(), bulan = s => s.slice(0, 4) * 12 + Number(s.slice(5, 7));
  let x, y;
  if (a.endsWith('-01-01') && a.slice(0, 4) === b.slice(0, 4) && (b.endsWith('-12-31') || (b === maks && b.slice(5, 7) !== '01'))) { const th = Number(a.slice(0, 4)) + arah; x = th + '-01-01'; y = th + '-12-31'; }
  else if (a !== b && a.endsWith('-01') && (b === akhirBulan(b) || b === maks)) { const n = bulan(b) - bulan(a) + 1; x = tambahBulan(a, arah * n); y = akhirBulan(tambahBulan(x, n - 1)); }
  else { const n = arah * (selisih(a, b) + 1); x = tambahHari(a, n); y = tambahHari(b, n); }
  if (x > maks || y < min) return null;
  return [x < min ? min : x, y > maks ? maks : y];
}

// ---------- Kalender ----------
const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const elKalender = () => document.querySelector('.kal');
/** Bulan yang tampil tidak keluar dari data. */
function jepitBulan(p) { const { min, maks } = batasTanggal(), a = min.slice(0, 7), b = maks.slice(0, 7); return p < a ? a : p > b ? b : p; }

function bulanKal(p) {
  const { min, maks } = batasTanggal(), kosongAwal = (new Date(p.slice(0, 4), p.slice(5) - 1, 1).getDay() + 6) % 7, n = Number(akhirBulan(p + '-01').slice(8));
  return `<div class="kal-hari" aria-hidden="true">${HARI.map(h => `<span>${h}</span>`).join('')}</div><div class="kal-tgl">${'<i></i>'.repeat(kosongAwal)}${Array.from({ length: n }, (_, i) => {
    const t = `${p}-${dua(i + 1)}`;
    return `<button type="button" class="hr" data-t="${t}" ${aksi('pilihHari', { t })} aria-label="${i + 1} ${periodePanjang(p)}" ${t < min || t > maks ? 'disabled' : ''}><span>${i + 1}</span></button>`;
  }).join('')}</div>`;
}
/** Pilihan bulan dan tahun: satu tekan memakai sebulan atau setahun penuh. Bila tanggal awal sudah dipilih, hanya pindah bulan. */
const sebulan = p => [p + '-01', akhirBulan(p + '-01') > hariIni() ? hariIni() : akhirBulan(p + '-01')];
function setahun(y) { const { min, maks } = batasTanggal(), a = y + '-01-01', b = y + '-12-31'; return [a < min ? min : a, b > maks ? maks : b]; }
function pilihanBulan() {
  const k = S.kal, { min, maks } = batasTanggal(), awal = Number(min.slice(0, 4)), sama = ([a, b]) => !k.tahap && a === k.dari && b === k.sampai;
  return `<div class="kal-tahun kal-pil" role="group" aria-label="Tahun">${Array.from({ length: maks.slice(0, 4) - awal + 1 }, (_, i) => awal + i).map(y => `<button type="button" ${aksi('tahunKalender', { y })} aria-pressed="${y === k.tahun}">${y}</button>`).join('')}</div>
    <div class="kal-bln kal-pil" role="group" aria-label="Bulan">${BLN.map((b, i) => { const p = `${k.tahun}-${dua(i + 1)}`; return `<button type="button" ${aksi('bulanKalender', { p })} aria-label="${periodePanjang(p)}" aria-pressed="${sama(sebulan(p))}" ${p < min.slice(0, 7) || p > maks.slice(0, 7) ? 'disabled' : ''}>${b}</button>`; }).join('')}</div>
    ${k.tahap ? '' : `<div class="kal-pil kal-setahun"><button type="button" ${aksi('setahunKalender', { y: k.tahun })} aria-pressed="${sama(setahun(k.tahun))}">Setahun penuh ${k.tahun}</button></div>`}`;
}
function isiKalender() {
  const k = S.kal, cepat = namaCepat(k.dari, k.sampai);
  const nav = (n, i, label) => `<button type="button" class="kal-nav" aria-label="${label}" ${aksi('geserKalender', { n })} ${jepitBulan(tambahBulan(k.lihat + '-01', n).slice(0, 7)) === k.lihat ? 'disabled' : ''}>${ikon(i, 18)}</button>`;
  return `<div class="kal-atas ${k.pilihBulan ? 'diam' : ''}">${nav(-1, 'chevron-left', 'Bulan sebelumnya')}<button type="button" class="kal-judul" aria-expanded="${!!k.pilihBulan}" aria-label="${periodePanjang(k.lihat)}, pilih bulan atau tahun" ${aksi('judulKalender')}>${periodePanjang(k.lihat)}${ikon('chevron-down', 16)}</button>${nav(1, 'chevron-right', 'Bulan berikutnya')}</div>
    ${k.pilihBulan ? pilihanBulan() : bulanKal(k.lihat)}<p class="kal-ket" aria-live="polite"></p>
    <div class="kal-cepat kal-pil" role="group" aria-label="Pilihan cepat">${CEPAT.map(([nama], i) => `<button type="button" ${aksi('rentangCepat', { i })} aria-pressed="${!k.tahap && nama === cepat}">${nama}</button>`).join('')}</div>`;
}
/** Warnai rentang tanpa menggambar ulang, supaya sorotan mengikuti kursor dengan halus. */
function warnaiKalender() {
  const el = elKalender(), k = S.kal; if (!el) return;
  const ujung = k.tahap ? k.sorot || k.a : k.b, [x, y] = ujung < k.a ? [ujung, k.a] : [k.a, ujung], hari = hariIni(), H = [...el.querySelectorAll('.hr')];
  const fokus = H.some(h => h.dataset.t === k.fokus && !h.disabled) ? k.fokus : H.find(h => !h.disabled)?.dataset.t;
  H.forEach(h => {
    const t = h.dataset.t, dipilih = t === k.a || (!k.tahap && t === k.b);
    h.className = `hr${t >= x && t <= y ? ' dalam' : ''}${t === x ? ' awal' : ''}${t === y ? ' akhir' : ''}${dipilih ? ' pilih' : ''}${t === hari ? ' kini' : ''}`;
    h.setAttribute('aria-pressed', dipilih); h.tabIndex = t === fokus ? 0 : -1;
  });
  if (k.tahap) el.querySelectorAll('.kal-cepat [aria-pressed=true]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  el.querySelector('.kal-ket').innerHTML = k.tahap ? `Mulai <b>${tgl(k.a)}</b>. Sekarang pilih ${k.pilihBulan ? 'bulan' : 'tanggal'} akhir.` : k.pilihBulan ? 'Tekan satu bulan, atau setahun penuh.' : 'Pilih tanggal awal, lalu tanggal akhir.';
}
function gambarKalender(fokus) { const el = elKalender(); if (!el) return; el.innerHTML = isiKalender(); warnaiKalender(); if (fokus) el.querySelector('.hr[tabindex="0"]')?.focus({ preventScroll: true }); }

/** terap(dari, sampai) dipanggil setelah rentang lengkap. */
function bukaKalender(tombolnya, dari, sampai, terap) {
  S.kal = { dari, sampai, a: dari, b: sampai, tahap: 0, sorot: '', fokus: sampai, terap, dariId: tombolnya.id };
  S.kal.lihat = jepitBulan(sampai.slice(0, 7));
  if (layarKecil()) { modal('Pilih Tanggal', '<div class="kal"></div>', { lebar: 440 }); return gambarKalender(); }
  const el = document.createElement('div'); el.className = 'kal kal-melayang'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pilih rentang tanggal');
  document.body.append(el); gambarKalender();
  const r = tombolnya.getBoundingClientRect();
  el.style.left = Math.max(16, Math.min(document.documentElement.clientWidth - el.offsetWidth - 16, r.left)) + scrollX + 'px'; el.style.top = r.bottom + 8 + scrollY + 'px';
  tombolnya.setAttribute('aria-expanded', 'true');
  const lewat = r.bottom + 8 + el.offsetHeight + 16 - innerHeight;
  if (lewat > 0) scrollBy({ top: lewat, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  el.querySelector('.hr[tabindex="0"]')?.focus({ preventScroll: true });
}
function tutupKalender(kembali) {
  const el = elKalender(); if (!el) return false;
  if (el.classList.contains('kal-melayang')) el.remove(); else tutupModal();
  const t = document.getElementById(S.kal.dariId); t?.removeAttribute('aria-expanded'); if (kembali) t?.focus({ preventScroll: true });
  return true;
}
function terapkanKalender(a, b) { const { terap, dariId } = S.kal; tutupKalender(); terap(a, b); document.getElementById(dariId)?.focus({ preventScroll: true }); }

AKSI.pilihHari = ({ t }) => {
  const k = S.kal;
  if (k.tahap) return t < k.a ? terapkanKalender(t, k.a) : terapkanKalender(k.a, t);
  Object.assign(k, { a: t, b: '', tahap: 1, sorot: '', fokus: t }); warnaiKalender();
};
AKSI.rentangCepat = ({ i }) => terapkanKalender(...CEPAT[i][1](hariIni()));
AKSI.geserKalender = ({ n }) => { S.kal.lihat = jepitBulan(tambahBulan(S.kal.lihat + '-01', Number(n)).slice(0, 7)); gambarKalender(); elKalender().querySelector(`.kal-nav[data-n="${n}"]:not(:disabled)`)?.focus(); };

AKSI.judulKalender = () => { const k = S.kal; k.pilihBulan = !k.pilihBulan; k.tahun = Number(k.lihat.slice(0, 4)); gambarKalender(); elKalender().querySelector('.kal-judul').focus(); };
AKSI.tahunKalender = ({ y }) => { S.kal.tahun = Number(y); gambarKalender(); elKalender().querySelector('.kal-tahun [aria-pressed=true]').focus(); };
AKSI.bulanKalender = ({ p }) => { const k = S.kal; if (!k.tahap) return terapkanKalender(...sebulan(p)); k.lihat = p; k.pilihBulan = false; gambarKalender(true); };
AKSI.setahunKalender = ({ y }) => terapkanKalender(...setahun(y));

document.addEventListener('pointerover', e => { const h = e.target.closest?.('.hr'); if (h && !h.disabled && S.kal?.tahap && S.kal.sorot !== h.dataset.t) { S.kal.sorot = h.dataset.t; warnaiKalender(); } });
document.addEventListener('click', e => { const el = document.querySelector('.kal-melayang'), jalur = e.composedPath(); if (el && !jalur.includes(el) && !jalur.some(x => x.id === S.kal.dariId)) tutupKalender(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.querySelector('.kal-melayang')) { e.preventDefault(); return tutupKalender(true); }
  const h = e.target.closest?.('.hr'); if (!h) return;
  const t = h.dataset.t, ke = { ArrowLeft: () => tambahHari(t, -1), ArrowRight: () => tambahHari(t, 1), ArrowUp: () => tambahHari(t, -7), ArrowDown: () => tambahHari(t, 7), PageUp: () => tambahBulan(t, -1), PageDown: () => tambahBulan(t, 1), Home: () => awalBulan(t), End: () => akhirBulan(t) }[e.key]?.();
  if (!ke) return;
  e.preventDefault();
  const { min, maks } = batasTanggal(), k = S.kal;
  k.fokus = ke < min ? min : ke > maks ? maks : ke; k.lihat = k.fokus.slice(0, 7);
  if (k.tahap) k.sorot = k.fokus;
  gambarKalender(true);
});
addEventListener('hashchange', () => tutupKalender());
addEventListener('resize', () => { if (document.querySelector('.kal-melayang')) tutupKalender(); });
