/* Inti: format, keadaan aplikasi, sambungan ke server, dan hitungan bisnis. */

// ---------- Format ----------
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ribu = n => Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const rp = n => (n < 0 ? '−' : '') + 'Rp' + ribu(Math.abs(n || 0));
const rpBesar = n => `${n < 0 ? '−' : ''}<small>Rp</small>${ribu(Math.abs(n || 0))}`;
const rpPendek = n => { const a = Math.abs(n), f = (x, s) => (n < 0 ? '−' : '') + 'Rp' + x.toFixed(x < 10 ? 2 : 1).replace(/\.?0+$/, '').replace('.', ',') + ' ' + s; return a >= 1e9 ? f(a / 1e9, 'M') : a >= 1e6 ? f(a / 1e6, 'jt') : rp(n); };
const tgl = s => (s ? `${s.slice(8, 10)} ${BLN[s.slice(5, 7) - 1]} ${s.slice(0, 4)}` : '-');
const periode = p => `${BLN[p.slice(5, 7) - 1]} ${p.slice(0, 4)}`;
const periodePanjang = p => `${BULAN[p.slice(5, 7) - 1]} ${p.slice(0, 4)}`;
const tglPanjang = s => `${Number(s.slice(8, 10))} ${BULAN[s.slice(5, 7) - 1]} ${s.slice(0, 4)}`;
/** 1250000 -> "Satu juta dua ratus lima puluh ribu rupiah" */
function terbilang(n) {
  const S1 = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'], bagi = (x, m) => f(Math.floor(x / m)), sisa = (x, m) => (x % m ? ' ' + f(x % m) : '');
  const f = x => (x < 12 ? S1[x] : x < 20 ? S1[x - 10] + ' belas' : x < 100 ? bagi(x, 10) + ' puluh' + sisa(x, 10) : x < 200 ? 'seratus' + sisa(x, 100) : x < 1e3 ? bagi(x, 100) + ' ratus' + sisa(x, 100) : x < 2e3 ? 'seribu' + sisa(x, 1e3) : x < 1e6 ? bagi(x, 1e3) + ' ribu' + sisa(x, 1e3) : x < 1e9 ? bagi(x, 1e6) + ' juta' + sisa(x, 1e6) : bagi(x, 1e9) + ' miliar' + sisa(x, 1e9));
  const t = n ? f(Math.round(n)) : 'nol'; return t[0].toUpperCase() + t.slice(1) + ' rupiah';
}
/** Disimpan 62… untuk WhatsApp, ditampilkan 0812-3456-7801. Berlaku juga untuk nomor di dalam teks. */
const tampilHp = v => String(v ?? '').replace(/\b62(8\d{2})(\d{4})(\d{1,6})\b/g, '0$1-$2-$3');
/** Nomor bisa dicari dalam bentuk 62812…, 0812-3456…, atau 08123456… */
const cariHp = v => `${v} ${tampilHp(v)} ${tampilHp(v).replace(/-/g, '')}`;
const inisial = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const dua = n => String(n).padStart(2, '0');
const iso = t => `${t.getFullYear()}-${dua(t.getMonth() + 1)}-${dua(t.getDate())}`;
const hariIni = () => iso(new Date());
const tambahHari = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
const tambahBulan = (s, n) => { const [y, m, d] = s.split('-').map(Number), akhir = new Date(y, m + n, 0).getDate(); return iso(new Date(y, m - 1 + n, Math.min(d || 1, akhir))); };
const selisih = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const jumlahkan = (a, fn) => a.reduce((n, x) => n + fn(x), 0);
/** ID dibuat di sini supaya kirim ulang tidak membuat data ganda. */
const idBaru = awal => awal + '-' + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b & 31]).join('');

// ---------- Keadaan ----------
const S = {
  token: '', saya: null, rev: '', prop: '',
  dasar: null,      // data yang sudah pasti dari server
  antre: [],        // perubahan yang sedang dikirim
  tampil: null,     // dasar + antre = yang terlihat di layar
  epoch: 0, sinkron: 'diam', ui: {}, log: null
};
const TABEL = ['Properti', 'Kamar', 'Penghuni', 'Sewa', 'Tagihan', 'Pembayaran', 'Pengeluaran', 'Pengguna', 'Tugas', 'Pengaturan'];

const bongkar = t => new Map(t.b.map(r => [r[0], Object.fromEntries(t.k.map((k, i) => [k, r[i]]))]));
const bungkus = m => { const a = [...m.values()], k = a.length ? Object.keys(a[0]) : []; return { k, b: a.map(o => k.map(x => o[x])) }; };
const dariServer = p => Object.fromEntries(Object.entries(p || {}).map(([n, t]) => [n, { ubah: [...bongkar(t).values()], hapus: t.hapus || [] }]));

function terap(data, patch) {
  const baru = { ...data };
  for (const [n, p] of Object.entries(patch)) {
    if (!baru[n]) continue;
    const kunci = n === 'Pengaturan' ? 'kunci' : 'id', m = new Map(baru[n]);
    (p.ubah || []).forEach(o => m.set(o[kunci], { ...m.get(o[kunci]), ...o }));
    (p.hapus || []).forEach(id => m.delete(id));
    baru[n] = m;
  }
  return baru;
}
function hitungTampil() { S.tampil = S.antre.reduce((d, a) => terap(d, a), S.dasar); }

const simpanan = {
  ambil(k) { try { return JSON.parse(localStorage.getItem('kekost:' + k)); } catch { return null; } },
  taruh(k, v) { try { localStorage.setItem('kekost:' + k, JSON.stringify(v)); } catch { localStorage.removeItem('kekost:' + k); } },
  kosongkan() { Object.keys(localStorage).filter(k => k.startsWith('kekost:')).forEach(k => localStorage.removeItem(k)); }
};
let _tundaSimpan;
function simpanLokal() {
  clearTimeout(_tundaSimpan);
  _tundaSimpan = setTimeout(() => S.dasar && simpanan.taruh('data', { rev: S.rev, saya: S.saya, tabel: Object.fromEntries(TABEL.map(n => [n, bungkus(S.dasar[n])])) }), 300);
}
function terimaIsi(isi) {
  S.rev = isi.rev; S.saya = isi.saya;
  S.dasar = Object.fromEntries(TABEL.map(n => [n, bongkar(isi.tabel[n])]));
  hitungTampil();
}

// ---------- Server ----------
class Galat extends Error { constructor(pesan, kode, medan) { super(pesan); this.kode = kode; this.medan = medan; } }

async function api(aksi, data = {}) {
  if (!/^(https:|\/exec)/.test(window.GAS_URL)) throw new Galat('Alamat server belum diisi di js/config.js.', 'CONFIG');
  const batal = new AbortController(), jam = setTimeout(() => batal.abort(), 60000);
  let r;
  try {
    // text/plain supaya browser tidak mengirim preflight yang ditolak Apps Script
    const res = await fetch(window.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ aksi, token: S.token, data }), signal: batal.signal });
    r = await res.json();
  } catch {
    throw new Galat(navigator.onLine ? 'Server tidak menjawab. Periksa koneksi Anda.' : 'Tidak ada koneksi internet.', 'JARINGAN');
  } finally { clearTimeout(jam); }
  if (r.ok) return r;
  if (r.kode === 'SESI' && S.token) akhiriSesi('Sesi berakhir. Silakan masuk lagi.');
  throw new Galat(r.pesan, r.kode, r.medan);
}

/** Ambil data terbaru di belakang layar. Tidak mengganggu tampilan bila tidak ada yang berubah. */
async function sinkron(segar) {
  if (!S.token || S.sedangSinkron) return;
  S.sedangSinkron = true;
  const epoch = S.epoch;
  tandaSinkron('kirim');
  try {
    const { data } = await api('muat', { rev: S.dasar ? S.rev : '', segar: !!segar });
    if (epoch !== S.epoch) { setTimeout(sinkron, 500); return; }   // ada perubahan selama menunggu: hasil ini sudah basi
    if (!data.sama) { terimaIsi(data); simpanLokal(); gambar(); }
    S.terakhir = Date.now();
    tandaSinkron('diam');
  } catch (e) {
    tandaSinkron('gagal');
    if (segar || !S.dasar) throw e;
  } finally { S.sedangSinkron = false; }
}

/**
 * Kirim perubahan. duga = hasil yang diperkirakan, langsung tampil sebelum server menjawab.
 * Bila server menolak, tampilan kembali seperti semula.
 */
async function kirim(aksi, data, duga) {
  if (duga) { S.antre.push(duga); hitungTampil(); gambar(); }
  S.epoch++; tandaSinkron('kirim');
  try {
    const r = await api(aksi, data);
    if (S.dasar && r.patch) S.dasar = terap(S.dasar, dariServer(r.patch));
    tandaSinkron('diam');
    return r.data;
  } catch (e) { tandaSinkron(e.kode === 'JARINGAN' ? 'gagal' : 'diam'); throw e; } finally {
    S.epoch++;
    if (duga) S.antre = S.antre.filter(x => x !== duga);
    if (S.dasar) { hitungTampil(); simpanLokal(); gambar(); }
  }
}

// ---------- Hitungan ----------
const owner = () => S.saya?.peran === 'Owner';
const izin = x => owner() || String(S.saya?.izin || '').split(',').includes(x);
const atur = k => S.tampil.Pengaturan.get(k)?.nilai ?? '';
const semuaTabel = n => [...S.tampil[n].values()];
const namaPengguna = id => S.tampil.Pengguna.get(id)?.nama || 'Sistem';

let _memo = {};
/** Semua data turunan untuk properti terpilih. Dihitung sekali per perubahan data. */
function D() {
  const hari = hariIni();
  if (_memo.data === S.tampil && _memo.prop === S.prop && _memo.hari === hari) return _memo.v;
  const T = S.tampil, aktif = semuaTabel('Properti').filter(p => p.status === 'Aktif' || p.id === S.prop);
  const dlm = new Set((S.prop ? aktif.filter(p => p.id === S.prop) : aktif).map(p => p.id));
  const urut = new Intl.Collator('id', { numeric: true });

  const sewa = semuaTabel('Sewa').map(s => ({ ...s, kamar: T.Kamar.get(s.id_kamar), penghuni: T.Penghuni.get(s.id_penghuni) })).filter(s => s.kamar && s.penghuni && dlm.has(s.kamar.id_properti));
  const petaSewa = new Map(sewa.map(s => [s.id, s]));
  const bayarPer = new Map();
  semuaTabel('Pembayaran').forEach(b => { if (!bayarPer.has(b.id_tagihan)) bayarPer.set(b.id_tagihan, []); bayarPer.get(b.id_tagihan).push(b); });

  const tagihan = semuaTabel('Tagihan').filter(t => petaSewa.has(t.id_sewa)).map(t => {
    const s = petaSewa.get(t.id_sewa), bayar = (bayarPer.get(t.id) || []).sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1)), dibayar = jumlahkan(bayar, b => b.jumlah), sisa = Math.max(0, t.jumlah + (t.denda || 0) - dibayar);
    return { ...t, sewa: s, kamar: s.kamar, penghuni: s.penghuni, bayar, dibayar, sisa, lunas: sisa <= 0, telat: sisa > 0 ? Math.max(0, selisih(t.jatuh_tempo, hari)) : 0, lagi: selisih(hari, t.jatuh_tempo) };
  }).sort((a, b) => (a.jatuh_tempo < b.jatuh_tempo ? -1 : a.jatuh_tempo > b.jatuh_tempo ? 1 : urut.compare(a.kamar.nomor, b.kamar.nomor)));
  const tagihanPer = new Map(); tagihan.forEach(t => { if (!tagihanPer.has(t.id_sewa)) tagihanPer.set(t.id_sewa, []); tagihanPer.get(t.id_sewa).push(t); });

  sewa.forEach(s => {
    s.tagihan = tagihanPer.get(s.id) || [];
    s.tunggakan = jumlahkan(s.tagihan, t => t.sisa);
    s.nanti = s.status === 'Aktif' && s.mulai > hari;
    s.lagi = selisih(hari, s.akhir);
    s.sambungan = sewa.some(x => x.id !== s.id && x.id_penghuni === s.id_penghuni && x.mulai === s.akhir && x.status === 'Aktif');
    s.keputusan = s.status === 'Aktif' && s.akhir < hari && !s.sambungan;
  });
  sewa.sort((a, b) => urut.compare(a.kamar.nomor, b.kamar.nomor));

  const huni = new Map(); sewa.filter(s => s.status === 'Aktif' && !s.nanti).forEach(s => huni.set(s.id_kamar, s));
  const kamar = semuaTabel('Kamar').filter(k => dlm.has(k.id_properti)).map(k => {
    const s = huni.get(k.id);
    return { ...k, sewa: s, menunggu: sewa.find(x => x.id_kamar === k.id && x.nanti), st: s ? 'Terisi' : k.kondisi === 'Baik' ? 'Kosong' : k.kondisi };
  }).sort((a, b) => urut.compare(a.nomor, b.nomor));

  const sewaOrang = new Map(); semuaTabel('Sewa').forEach(s => sewaOrang.set(s.id_penghuni, true));
  const penghuni = semuaTabel('Penghuni').map(p => {
    const milik = sewa.filter(s => s.id_penghuni === p.id && s.status !== 'Dibatalkan').sort((a, b) => (a.mulai < b.mulai ? 1 : -1)), a = milik.find(s => s.status === 'Aktif' && !s.nanti) || milik.find(s => s.status === 'Aktif');
    const utang = milik.flatMap(s => s.tagihan).filter(t => !t.lunas);
    const bayar = utang.some(t => t.telat) ? 'Terlambat' : utang.some(t => t.dibayar) ? 'Sebagian' : utang.some(t => t.lagi <= 7) ? 'Jatuh Tempo' : milik.length ? (utang.length ? 'Belum Bayar' : 'Lunas') : '';
    return { ...p, riwayat: milik, sewa: a, utang, bayar, lain: !milik.length && sewaOrang.has(p.id) };
  }).filter(p => !p.lain).sort((a, b) => (!!b.sewa - !!a.sewa) || urut.compare(a.sewa?.kamar.nomor || '~', b.sewa?.kamar.nomor || '~') || urut.compare(a.nama, b.nama));

  const biaya = semuaTabel('Pengeluaran').filter(p => dlm.has(p.id_properti)).sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));
  const uang = tagihan.flatMap(t => t.bayar.map(b => ({ ...b, t }))).sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));
  const masuk = {}, keluar = {};
  uang.forEach(b => { const p = b.tanggal.slice(0, 7); masuk[p] = (masuk[p] || 0) + b.jumlah; });
  biaya.forEach(b => { const p = b.tanggal.slice(0, 7); keluar[p] = (keluar[p] || 0) + b.jumlah; });

  const v = { hari, bulan: hari.slice(0, 7), properti: aktif, dlm, sewa, tagihan, kamar, penghuni, biaya, uang, masuk, keluar, telat: tagihan.filter(t => t.telat > 0) };
  _memo = { data: S.tampil, prop: S.prop, hari, v };
  return v;
}

/** Kamar terisi di akhir bulan (atau hari ini untuk bulan berjalan). */
const hunian = p => hunianPada(p >= D().bulan ? D().hari : tambahHari(tambahBulan(p + '-01', 1), -1));
/** Kamar terisi pada satu tanggal. */
function hunianPada(batas) {
  const d = D();
  const terisi = new Set(d.sewa.filter(s => s.status !== 'Dibatalkan' && s.mulai <= batas && (s.akhir > batas || (s.status === 'Aktif' && !s.sambungan))).map(s => s.id_kamar));
  const total = d.kamar.filter(k => k.kondisi !== 'Nonaktif').length;
  return { terisi: terisi.size, total, persen: total ? Math.round(terisi.size / total * 100) : 0 };
}
const bulanMundur = (n, akhir = D().bulan) => Array.from({ length: n }, (_, i) => tambahBulan(akhir + '-01', i - n + 1).slice(0, 7));
/** Naik/turun dibanding bulan sebelumnya, atau kosong bila tidak bisa dibandingkan. */
function banding(kini, lalu, p) {
  if (!lalu) return '';
  const x = Math.abs((kini - lalu) / lalu * 100);
  return x < 0.05 ? 'sama dengan ' + BLN[p.slice(5) - 1] : `${kini > lalu ? 'naik' : 'turun'} ${x.toFixed(1).replace('.', ',')}% dari ${BLN[p.slice(5) - 1]}`;
}

/** Hal yang perlu ditindak hari ini, paling mendesak lebih dulu. */
function perluDitindak() {
  const d = D(), hB = Number(atur('hari_pengingat_bayar')), hS = Number(atur('hari_pengingat_sewa'));
  return [
    ...d.tagihan.filter(t => t.telat).map(t => ({ jenis: 'tagihan', id: t.id, t, urut: -1000 - t.telat })),
    ...d.tagihan.filter(t => !t.lunas && !t.telat && t.lagi <= Math.max(hB, 0)).map(t => ({ jenis: 'tagihan', id: t.id, t, urut: t.lagi })),
    ...d.sewa.filter(s => s.status === 'Aktif' && !s.sambungan && !s.nanti && s.lagi <= hS).map(s => ({ jenis: 'sewa', id: s.id, s, urut: 100 + s.lagi })),
    ...semuaTabel('Tugas').filter(g => g.status !== 'Selesai' && g.tenggat < d.hari).map(g => ({ jenis: 'tugas', id: g.id, g, urut: 500 + selisih(d.hari, g.tenggat) }))
  ].sort((a, b) => a.urut - b.urut);
}

// ---------- WhatsApp ----------
const tautWa = (hp, teks) => `https://wa.me/${hp}?text=${encodeURIComponent(teks)}`;
const isiPesan = (templat, t) => templat.replace(/\{(\w+)\}/g, (m, k) => ({ nama: t.penghuni.nama, kamar: t.kamar.nomor, periode: periode(t.periode), sisa: rp(t.sisa), jatuh_tempo: tgl(t.jatuh_tempo) }[k] ?? m));
const waTagihan = t => tautWa(t.penghuni.no_hp, isiPesan(atur('templat_wa'), t));
const waSewa = s => tautWa(s.penghuni.no_hp, `Halo ${s.penghuni.nama}, masa sewa Kamar ${s.kamar.nomor} ${s.lagi < 0 ? 'sudah berakhir' : 'berakhir'} pada ${tgl(s.akhir)}. Apakah ingin diperpanjang?`);
const waPenghuni = p => (p.utang[0] ? waTagihan(p.utang[0]) : tautWa(p.no_hp, `Halo ${p.nama}, `));
