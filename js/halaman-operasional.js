/* Halaman: Dashboard, Kamar, Penghuni, Sewa, Tagihan. */

const HALAMAN = {}, FORM = {}, AKSI = {}, UBAH = {};
const layarKecil = () => innerWidth < 900;
/** Keadaan tampilan per halaman (tab, pencarian, pilihan) tetap diingat saat pindah menu. */
const ui = (nama, awal) => { const u = (S.ui[nama] = S.ui[nama] || { cari: '' }); for (const k in awal) if (!(k in u)) u[k] = awal[k]; return u; };
const namaKos = () => (S.prop ? S.tampil.Properti.get(S.prop)?.nama : 'semua kos') || 'kos';
const kepala = (judul, ket, kanan = '') => `<header class="kepala"><div><h1>${esc(judul)}</h1><p>${esc(ket)}</p></div><div class="kanan">${kanan}</div></header>`;
/** Kolom properti hanya muncul bila ada lebih dari satu pilihan. */
function medanProperti(nilai) {
  const p = D().properti.filter(x => D().dlm.has(x.id));
  return p.length === 1 ? `<input type="hidden" name="id_properti" value="${esc(nilai || p[0].id)}">` : medan('id_properti', 'Properti', { opsi: p.map(x => [x.id, x.nama]), nilai });
}

// ---------- Panel belah: daftar di kiri, rincian di kanan ----------
function panel({ tabs, judul, jumlah, daftar, rincian, kosongnya }) {
  return `<section class="panel">${tabs ? `<div class="takik">${tabs}</div>` : ''}
    ${daftar.length ? `<div class="belah"><div class="daftar"><div class="daftar-kepala"><h2>${esc(judul)}</h2><span>${esc(jumlah)}</span></div><div class="gulung" data-gulung="${esc(judul)}">${daftar.join('')}</div></div><div class="rincian">${rincian}</div></div>` : `<div class="panel-kosong">${kosongnya}</div>`}</section>`;
}
const barisDaftar = ({ grup, id, nama, ket, pil: p = '', uang = '', pilih, desak, hp = '', ketKelas = '' }) => `<div class="baris ${pilih ? 'pilih' : ''} ${desak ? 'desak' : ''}">
  <button type="button" class="baris-isi" ${aksi('pilih', { grup, id })} aria-pressed="${!!pilih}">${avatar(nama)}<span class="baris-teks"><b>${esc(nama)}</b><small class="${ketKelas}">${esc(ket)}</small></span><span class="baris-kanan">${p}${uang ? `<b>${uang}</b>` : ''}</span></button>${hp ? `<div class="hp-aksi">${hp}</div>` : ''}</div>`;
const ubin = (label, isi) => `<div class="ubin"><small>${esc(label)}</small><b>${isi}</b></div>`;

function rincianTagihan(t, lengkap) {
  return `<div class="rinci-kepala">${avatar(t.penghuni.nama, 'besar')}<div><h2>${esc(t.penghuni.nama)} ${pilTagihan(t)}</h2><p>Kamar ${esc(t.kamar.nomor)} · ${periode(t.periode)} · jatuh tempo ${tgl(t.jatuh_tempo)}${t.lunas ? '' : ` (${kapan(t)})`}</p></div></div>
    ${lengkap && owner() ? `<div class="rinci-alat">${tombol('Koreksi Jumlah', 'koreksi', { data: { id: t.id }, jenis: 'gelap kecil', ikon: 'pencil' })}${t.denda ? tombol('Hapus Denda', 'hapusDenda', { data: { id: t.id }, jenis: 'gelap kecil' }) : ''}</div>` : ''}
    <div class="ubin-baris">${ubin('Jumlah', rpBesar(t.jumlah))}${ubin('Dibayar', rpBesar(t.dibayar))}${ubin('Denda', rpBesar(t.denda || 0))}</div>
    ${lengkap ? `<div class="riwayat"><h3>Riwayat Pembayaran</h3>${t.bayar.map(b => `<div class="riwayat-baris"><span class="lingkar putih">${ikon('arrow-down-left', 18)}</span><div><b>${rp(b.jumlah)} · ${esc(b.metode)}</b><small>${tgl(b.tanggal)} · Dicatat oleh ${esc(namaPengguna(b.dicatat_oleh))}</small></div><div class="riwayat-aksi">${b.link_bukti ? bulat('Lihat bukti', 'image', 'lihatBerkas', { jenis: 'bukti', id: b.id }) : ''}${bulat('Kuitansi', 'receipt', 'kuitansi', { id: b.id })}${owner() ? bulat('Hapus pembayaran', 'trash-2', 'hapusBayar', { id: b.id }, 'marun') : ''}</div></div>`).join('') || '<p class="redup">Belum ada pembayaran.</p>'}</div>` : ''}
    <div class="rinci-kaki"><div><small>Sisa Tagihan</small><strong>${rpBesar(t.sisa)}</strong></div><div class="rinci-aksi">${t.lunas ? '' : waBulat(waTagihan(t), 'kaca')}${bulat('Lihat penghuni', 'user', 'buka', { ke: 'penghuni/' + t.penghuni.id }, 'kaca')}${t.lunas ? '' : tombol('Catat Bayar', 'catatBayar', { data: { id: t.id }, jenis: 'putih' })}</div></div>`;
}
/** Pembayaran terakhir dalam satu sewa. Riwayat penuh ada di halaman penghuni. */
function riwayatSewa(s, maks = 5) {
  const titipan = adaKuitansiDeposit(s), tombolKwt = id => `<div class="riwayat-aksi">${bulat('Kuitansi', 'receipt', 'kuitansi', { id })}</div>`;
  const semua = s.tagihan.flatMap(t => t.bayar.map(b => ({ b, t }))).sort((x, y) => (x.b.tanggal < y.b.tanggal ? 1 : x.b.tanggal > y.b.tanggal ? -1 : x.t.periode < y.t.periode ? 1 : -1));
  return `<div class="riwayat"><h3>Riwayat Pembayaran${semua.length > maks ? ` · ${maks} terakhir` : ''}</h3>${semua.slice(0, maks).map(({ b, t }) => `<div class="riwayat-baris"><div><b>${rp(b.jumlah)} · ${esc(b.metode)}</b><small>${tgl(b.tanggal)} · Dicatat oleh ${esc(namaPengguna(b.dicatat_oleh))}</small></div>${pil(t.lunas ? 'Masuk' : 'Sebagian', periode(t.periode))}${tombolKwt(b.id)}</div>`).join('')}${titipan ? `<div class="riwayat-baris"><div><b>${rp(depositAwal(s))} · Deposit</b><small>Titipan saat sewa dimulai</small></div>${tombolKwt(s.id)}</div>` : semua.length ? '' : '<p class="redup">Belum ada pembayaran.</p>'}</div>`;
}
function rincianSewa(s, lengkap) {
  const buka = s.status === 'Aktif', st = s.keputusan ? 'Perlu Keputusan' : s.nanti ? 'Belum Mulai' : s.status;
  return `<div class="rinci-kepala">${avatar(s.penghuni.nama, 'besar')}<div><h2>${esc(s.penghuni.nama)} ${pil(st)}</h2><p>Kamar ${esc(s.kamar.nomor)} · ${esc(s.kamar.tipe)}</p></div></div>
    <div class="ubin-baris">${ubin('Harga per Bulan', rpBesar(s.harga))}${ubin('Saldo Deposit', rpBesar(s.deposit))}${ubin('Sisa Tagihan', rpBesar(s.tunggakan))}</div>
    <div class="ubin lebar"><div><small>Periode Sewa</small><b>${tgl(s.mulai)} – ${tgl(s.akhir)}</b></div><div><small>Tanggal Tagih Bulanan</small><b>Tanggal ${s.tgl_tagih} setiap bulan</b></div></div>
    ${s.keputusan ? '<p class="rinci-info">Masa sewa sudah habis. Perpanjang atau tutup sewa ini. Tagihan baru berhenti sampai diputuskan.</p>' : s.sambungan ? '<p class="rinci-info">Sudah disambung dengan sewa berikutnya.</p>' : ''}
    ${lengkap ? riwayatSewa(s) : ''}
    <div class="rinci-kaki"><div class="rinci-aksi penuh">${waBulat(waSewa(s), 'kaca')}${bulat('Lihat penghuni', 'user', 'buka', { ke: 'penghuni/' + s.penghuni.id }, 'kaca')}
    ${buka && !s.sambungan ? `${owner() && !s.tagihan.some(t => t.dibayar) ? tombol('Batalkan', 'batalkanSewa', { data: { id: s.id }, jenis: 'garis-putih' }) : ''}${s.nanti ? '' : tombol('Tutup Sewa', 'tutupSewa', { data: { id: s.id }, jenis: 'garis-putih' }) + tombol('Pindah Kamar', 'pindahKamar', { data: { id: s.id }, jenis: 'garis-putih' })}${tombol('Perpanjang', 'perpanjang', { data: { id: s.id }, jenis: 'putih' })}` : ''}</div></div>`;
}
function rincianTugas(g) {
  return `<div class="rinci-kepala">${avatar(namaPengguna(g.id_staf), 'besar')}<div><h2>${esc(g.judul)} ${pil('Lewat tenggat')}</h2><p>${esc(namaPengguna(g.id_staf))} · tenggat ${tgl(g.tenggat)}</p></div></div>
    <div class="rinci-kaki"><div></div><div class="rinci-aksi">${tombol('Lihat Tugas', 'buka', { data: { ke: 'tugas' }, jenis: 'garis-putih' })}${tombol('Tandai Selesai', 'selesaiTugas', { data: { id: g.id }, jenis: 'putih' })}</div></div>`;
}
const rincian = x => (x.jenis === 'tagihan' ? rincianTagihan(x.t) : x.jenis === 'sewa' ? rincianSewa(x.s) : rincianTugas(x.g));

AKSI.pilih = ({ grup, id }) => {
  ui(grup).pilih = id; gambar();
  if (layarKecil()) {   // di HP rincian dibuka sebagai lembar
    const r = document.querySelector('.rincian');
    modal('Rincian', `<div class="rincian lembar-rinci">${r.innerHTML}</div>`, { kelas: 'rinci' });
  }
};
AKSI.tab = ({ grup, v }) => { ui(grup).tab = v; ui(grup).pilih = ''; gambar(); };

// ---------- Dashboard ----------
HALAMAN.dashboard = () => {
  const d = D(), u = ui('dash', { tab: 'semua' }), kini = d.bulan, lalu = tambahBulan(kini + '-01', -1).slice(0, 7);
  const n = s => d.kamar.filter(k => k.st === s), isi = n('Terisi').length, pakai = d.kamar.filter(k => k.kondisi !== 'Nonaktif').length;
  const belum = d.tagihan.filter(t => !t.lunas), tunggak = jumlahkan(d.telat, t => t.sisa);
  let P = perluDitindak(); if (!owner()) P = P.filter(x => x.jenis !== 'tugas');
  const hit = j => P.filter(x => x.jenis === j).length, daftar = u.tab === 'semua' ? P : P.filter(x => x.jenis === u.tab), pilih = daftar.find(x => x.id === u.pilih) || daftar[0];
  const kartu = (judul, i, besar, ket, bawah = '', o = {}) => `<article class="kartu stat ${o.kelas || ''}"><h2>${judul}</h2>${o.ke ? bulat('Buka laporan', i, 'buka', { ke: o.ke }) : `<span class="lingkar">${ikon(i)}</span>`}<strong class="${o.merah ? 'merah' : ''}">${besar}</strong><p>${esc(ket)}</p>${bawah}</article>`;
  const ketKamar = [n('Kosong').length && n('Kosong').length + ' kosong', n('Perbaikan').length && n('Perbaikan').length + ' perbaikan'].filter(Boolean).join(', ') || (d.kamar.length ? 'semua terisi' : 'belum ada kamar');
  const nomor = a => a.slice(0, 3).map(k => k.nomor).join(', ') + (a.length > 3 ? ', …' : '');

  let atas;
  if (izin('laporan')) {
    const b6 = bulanMundur(6), m = d.masuk[kini] || 0, k = d.keluar[kini] || 0, h = b6.map(p => hunian(p).persen);
    atas = kartu('Kamar Terisi', 'bed-double', `${isi} dari ${pakai}`, ketKamar, '<img src="assets/kamar.webp" alt="" width="800" height="301">', { kelas: 'foto' })
      + kartu('Pemasukan', 'wallet', rpBesar(m), banding(m, d.masuk[lalu], lalu) || 'bulan ini', batangMini(b6.map(p => d.masuk[p] || 0), b6.map(p => BLN[p.slice(5) - 1])))
      + kartu('Hunian Kamar', 'trending-up', h[5] + '%', h[5] === h[4] ? 'stabil dari bulan lalu' : `${h[5] > h[4] ? 'naik' : 'turun'} dari ${h[4]}% di ${BLN[lalu.slice(5) - 1]}`, garisMini(h))
      + kartu('Untung Bulan Ini', 'arrow-up-right', rpBesar(m - k), 'Pengeluaran ' + rp(k), `<div class="margin"><span>Margin bersih</span><b class="${m - k < 0 ? 'merah' : 'hijau'}">${m ? ((m - k) / m * 100).toFixed(1).replace('.', ',') + '%' : '-'}</b></div>`, { ke: 'laporan' });
  } else {
    const jt = belum.filter(t => !t.telat);
    atas = kartu('Kamar Terisi', 'bed-double', `${isi} dari ${pakai}`, ketKamar) + kartu('Kamar Kosong', 'door-open', n('Kosong').length, n('Kosong').length ? `Kamar ${nomor(n('Kosong'))} siap disewa` : 'Tidak ada kamar kosong')
      + kartu('Tagihan Belum Lunas', 'receipt', belum.length, `${d.telat.length} terlambat, ${jt.length} belum jatuh tempo`) + kartu('Tunggakan', 'circle-alert', rpBesar(tunggak), d.telat.length === 1 ? `${d.telat[0].penghuni.nama} (Kamar ${d.telat[0].kamar.nomor})` : d.telat.length + ' tagihan telat', '', { merah: tunggak > 0 });
  }
  const belah = panel({
    tabs: tab('dash', u.tab, [['semua', 'Semua', P.length], ['tagihan', 'Tagihan', hit('tagihan')], ['sewa', 'Sewa', hit('sewa')], ...(owner() ? [['tugas', 'Tugas', hit('tugas')]] : [])]),
    judul: 'Perlu Ditindak', jumlah: daftar.length + ' hal',
    daftar: daftar.map(x => barisDaftar({
      grup: 'dash', id: x.id, pilih: x === pilih, desak: x.jenis === 'tagihan' && x.t.telat,
      ...(x.jenis === 'tagihan' ? { nama: x.t.penghuni.nama, ket: `Kamar ${x.t.kamar.nomor} · ${kapan(x.t)}`, pil: x.t.telat ? pil('Terlambat') : pil('Jatuh Tempo'), uang: rp(x.t.sisa) }
        : x.jenis === 'sewa' ? { nama: x.s.penghuni.nama, ket: `Kamar ${x.s.kamar.nomor} · ${x.s.lagi < 0 ? 'habis ' + -x.s.lagi + ' hari lalu' : x.s.lagi + ' hari lagi'}`, pil: pil(x.s.keputusan ? 'Perlu Keputusan' : 'Sewa Berakhir') }
          : { nama: x.g.judul, ket: namaPengguna(x.g.id_staf), pil: pil('Lewat tenggat') })
    })),
    rincian: pilih ? rincian(pilih) : '',
    kosongnya: kosong('shield-check', 'Semua beres.', 'Tidak ada tagihan, sewa, atau tugas yang mendesak.', '', true)
  });
  const tugas = semuaTabel('Tugas').filter(g => g.id_staf === S.saya.id).sort(urutTugas);
  const grafikUR = izin('laporan') ? `<section class="gelap-kartu"><header><div><h2>Untung Rugi 12 Bulan</h2><p>${periodePanjang(bulanMundur(12)[0])} – ${periodePanjang(kini)} · ${esc(namaKos())}</p></div></header>${grafik('untungRugi', bulanMundur(12))}</section>` : '';
  return kepala('Dashboard', izin('laporan') ? `Ringkasan ${namaKos()} hari ini.` : `Operasional ${namaKos()} hari ini · ${tgl(d.hari)}.`, tombol('Sewa Baru', 'sewaBaru') + tombol('Catat Bayar', 'catatBayar', { jenis: 'utama', ikon: 'plus' }))
    + `<div class="stat-baris">${atas}</div>`
    + (izin('laporan') ? `<div class="chip-baris"><button type="button" class="chip" ${aksi('buka', { ke: 'tagihan' })}>${ikon('receipt', 18)}Tagihan Belum Lunas <b class="n">${belum.length}</b></button><button type="button" class="chip" ${aksi('buka', { ke: 'tagihan' })}>${ikon('circle-alert', 18)}Tunggakan <b class="n ${tunggak ? 'marun' : 'nol'}">${rp(tunggak)}</b></button></div>` : '')
    + (owner() ? belah : `<div class="dua-kolom">${belah}<section class="kartu tugas-saya"><header><div><h2>Tugas Saya</h2><p>${tugas.filter(g => g.status !== 'Selesai').length} belum selesai</p></div><span class="lingkar">${ikon('clipboard-check')}</span></header>${tugas.slice(0, 6).map(g => `<div class="tugas-kecil ${g.status === 'Selesai' ? 'beres' : ''}"><button type="button" class="centang" role="checkbox" aria-checked="${g.status === 'Selesai'}" aria-label="Tandai selesai: ${esc(g.judul)}" ${aksi('selesaiTugas', { id: g.id })}>${ikon('check', 16)}</button><div><b>${esc(g.judul)}</b><span>${pilTugas(g)} <small>${tgl(g.tenggat)}</small></span></div></div>`).join('') || '<p class="redup">Belum ada tugas.</p>'}</section></div>`)
    + grafikUR;
};
AKSI.buka = ({ ke }) => { tutupModal(); location.hash = '#/' + ke; };

// ---------- Kamar ----------
/** Lebih dari ini, di HP kartunya diringkas menjadi 4 per baris dan rinciannya dibuka dengan sekali tekan. */
const BANYAK_KAMAR = 30, IKON_KAMAR = { Terisi: 'check', Kosong: 'door-open', Perbaikan: 'clock', Nonaktif: 'lock' };
HALAMAN.kamar = () => {
  const d = D(), u = ui('kamar', { tab: 'Semua' }), n = s => d.kamar.filter(k => k.st === s).length;
  const hasil = d.kamar.filter(k => (u.tab === 'Semua' || k.st === u.tab) && cocok(u.cari, k.nomor, k.tipe, k.sewa?.penghuni.nama || ''));
  const banyakKos = d.dlm.size > 1;
  return kepala('Kamar', `${d.kamar.length} kamar di ${namaKos()} · status dihitung otomatis dari sewa aktif.`, tombol('Tambah Banyak', 'kamarBanyak') + tombol('Tambah Kamar', 'kamar', { jenis: 'utama', ikon: 'plus' }))
    + `<div class="alat">${tab('kamar', u.tab, ['Semua', 'Terisi', 'Kosong', 'Perbaikan', 'Nonaktif'].map(s => [s, s, s === 'Semua' ? d.kamar.length : n(s)]))}${cari('cari-kamar', u.cari, 'Cari nomor atau penghuni')}</div>`
    + (hasil.length ? `<div class="grid-kamar ${hasil.length > BANYAK_KAMAR ? 'padat' : ''}">${hasil.map(k => {
      const siap = k.st === 'Kosong' && !k.menunggu, kaki = (i, teks) => `<div class="kamar-kaki" data-st="${k.st}">${ikon(i, 18)}<span>${teks}</span></div>`;
      return `<article class="kamar ${siap ? 'siap' : { Perbaikan: 'rusak', Nonaktif: 'mati' }[k.st] || ''}"><span class="takik-kamar"><span class="pil ${PIL[k.st][0]} st-${k.st.toLowerCase()}">${ikon(IKON_KAMAR[k.st], 14)}<span>${k.st}</span></span></span>
      <button type="button" class="nomor ${k.nomor.length > 4 ? 'panjang' : ''}" style="--huruf:${k.nomor.length}" ${aksi('ketukKamar', { id: k.id })} aria-label="Kamar ${esc(k.nomor)}, ${k.st}">${esc(k.nomor)}</button>
      <p class="tipe ${banyakKos ? 'ada-kos' : ''}"><span class="lebar-saja">${esc(k.tipe)}${banyakKos ? ' · ' : ''}</span>${banyakKos ? esc(S.tampil.Properti.get(k.id_properti).nama) : ''}</p><p class="harga"><b>${rp(k.sewa ? k.sewa.harga : k.harga)}</b><span class="lebar-saja"> / bln</span></p>
      ${k.st === 'Terisi' ? `<button type="button" class="kamar-kaki" ${aksi('buka', { ke: 'penghuni/' + k.sewa.penghuni.id })}>${avatar(k.sewa.penghuni.nama, 'kecil')}<span>${esc(k.sewa.penghuni.nama)}</span>${ikon('arrow-up-right', 18)}</button>`
      : siap ? `<button type="button" class="kamar-kaki" data-st="${k.st}" ${aksi('sewaBaru', { kamar: k.id })}><span>Sewakan</span>${ikon('arrow-right', 18)}</button>`
        : k.st === 'Kosong' ? kaki('calendar-clock', 'Terisi mulai ' + tgl(k.menunggu.mulai)) : k.st === 'Perbaikan' ? kaki('wrench', 'Sedang diperbaiki') : kaki('lock', 'Tidak dipakai')}</article>`;
    }).join('')}</div>`
      : d.kamar.length ? `<div class="kartu">${kosong('search', 'Kamar tidak ditemukan.', 'Coba kata kunci atau filter lain.')}</div>`
        : `<div class="kartu">${kosong('bed-double', 'Belum ada kamar.', 'Tambah kamar pertama, atau buat banyak sekaligus.', tombol('Tambah Kamar', 'kamar', { jenis: 'utama', ikon: 'plus' }))}</div>`);
};
/** Kartu ringkas tidak memuat harga dan tombol, jadi ditampilkan di lembar. Kartu biasa langsung ke Ubah Kamar. */
AKSI.ketukKamar = ({ id }, el) => {
  if (!layarKecil() || !el.closest('.padat')) return AKSI.kamar({ id });
  const k = D().kamar.find(x => x.id === id), siap = k.st === 'Kosong' && !k.menunggu, r = (l, v) => `<div><small>${l}</small><b>${v}</b></div>`;
  modal('Kamar ' + k.nomor, `<div class="ringkas">${r('Status', pil(k.st))}${r('Harga per Bulan', rp(k.sewa ? k.sewa.harga : k.harga))}${r('Tipe', esc(k.tipe))}${k.sewa ? r('Penghuni', esc(k.sewa.penghuni.nama)) : k.menunggu ? r('Terisi mulai', tgl(k.menunggu.mulai)) : ''}${D().dlm.size > 1 ? r('Kos', esc(S.tampil.Properti.get(k.id_properti).nama)) : ''}</div>
    <div class="kaki">${tombol('Ubah Kamar', 'kamar', { data: { id }, jenis: siap || k.sewa ? '' : 'utama' })}${k.sewa ? tombol('Lihat Penghuni', 'buka', { data: { ke: 'penghuni/' + k.sewa.penghuni.id }, jenis: 'utama' }) : siap ? tombol('Sewakan', 'sewaBaru', { data: { kamar: id }, jenis: 'utama' }) : ''}</div>`, { lebar: 460 });
};
/** Kamar dan pengeluaran selalu milik satu kos. */
const adaKos = () => { if (D().dlm.size) return true; toast('Tambah properti yang aktif dulu.', 'gagal', owner() ? ['Tambah', () => AKSI.properti({})] : undefined); return false; };
/** Fasilitas: disimpan sebagai teks berkoma, di layar selalu berupa poin. */
const FASILITAS = ['AC', 'Kasur', 'Lemari', 'Kamar Mandi Dalam', 'Meja', 'Kursi', 'WiFi', 'Kipas Angin', 'Jendela'];
const samaPoin = (a, b) => a.toLowerCase() === b.toLowerCase();
const pisahPoin = teks => String(teks || '').split(/[,;\n]/).map(x => x.trim().replace(/\s+/g, ' ')).filter((x, i, a) => x && a.findIndex(y => samaPoin(x, y)) === i);
const poin = teks => `<span class="poin">${pisahPoin(teks).map(x => `<span>${esc(x)}</span>`).join(' ')}</span>`;
const isiPoin = p => p.map((x, n) => `<li><span>${esc(x)}</span><button type="button" class="buang" aria-label="Hapus ${esc(x)}" ${aksi('buangPoin', { n })}>${ikon('x', 14)}</button></li>`).join('');
const cepatPoin = p => FASILITAS.filter(v => !p.some(x => samaPoin(x, v))).slice(0, 4).map(v => `<button type="button" ${aksi('pilihPoin', { v })}>${ikon('plus', 14)}${v}</button>`).join('');
const contohPoin = p => (p.length ? 'Tambah lagi' : 'Ketik fasilitas, lalu Enter');
const medanFasilitas = teks => { const p = pisahPoin(teks); return `<div class="medan"><div class="label"><label for="f-ketik">Fasilitas</label></div>
    <div class="kotak isi-poin"><ul aria-label="Fasilitas terpilih" aria-live="polite">${isiPoin(p)}</ul><div class="ketik"><input type="text" id="f-ketik" placeholder="${contohPoin(p)}" autocomplete="off" enterkeyhint="enter" data-u="ketikPoin"><button type="button" class="tambah" aria-label="Tambah fasilitas" ${aksi('tambahPoin')}>${ikon('plus', 16)}</button></div></div>
    <div class="cepat">${cepatPoin(p)}</div><input type="hidden" name="fasilitas" value="${esc(p.join(', '))}"><p class="galat" role="alert"></p></div>`; };
function ubahPoin(f, p) {
  const teks = p.join(', '), m = f.elements.fasilitas.closest('.medan');
  bersihGalat(f);
  if (teks.length > 200) { galatForm(f, 'Fasilitas terlalu banyak. Hapus sebagian dulu.', 'fasilitas'); return false; }   // batas server
  f.elements.fasilitas.value = teks; m.querySelector('ul').innerHTML = isiPoin(p); m.querySelector('.cepat').innerHTML = cepatPoin(p); m.querySelector('#f-ketik').placeholder = contohPoin(p);
  return true;
}
/** Pindahkan teks di kolom ketik menjadi poin. false bila tidak muat. */
function tambahPoin(i) { const muat = ubahPoin(i.form, pisahPoin(i.form.elements.fasilitas.value + ',' + i.value)); if (muat) i.value = ''; return muat; }
UBAH.ketikPoin = i => { if (/[,;]/.test(i.value)) tambahPoin(i); };
AKSI.tambahPoin = (_, el) => { const i = el.previousElementSibling; tambahPoin(i); i.focus(); };
AKSI.pilihPoin = ({ v }, el) => { const f = el.form; ubahPoin(f, [...pisahPoin(f.elements.fasilitas.value), v]); (f.querySelector('.cepat button') || f.querySelector('#f-ketik')).focus(); };
AKSI.buangPoin = ({ n }, el) => { const f = el.form; ubahPoin(f, pisahPoin(f.elements.fasilitas.value).filter((_, i) => i !== Number(n))); const b = f.querySelectorAll('.buang'); (b[Math.min(n, b.length - 1)] || f.querySelector('#f-ketik')).focus(); };
AKSI.kamar = ({ id }) => {
  if (!adaKos()) return;
  const k = id ? S.tampil.Kamar.get(id) : null, bisaHapus = k && owner() && !semuaTabel('Sewa').some(s => s.id_kamar === id);
  modal(k ? 'Ubah Kamar ' + k.nomor : 'Tambah Kamar', `<form data-f="kamar" novalidate><input type="hidden" name="id" value="${k ? k.id : idBaru('K')}">${medanProperti(k?.id_properti)}
    <div class="dua">${medan('nomor', 'Nomor Kamar', { nilai: k?.nomor, contoh: 'Contoh: 113', attr: 'maxlength="20" autofocus' })}${medan('tipe', 'Tipe', { nilai: k?.tipe, contoh: 'Standar AC', attr: 'list="tipe-ada"' })}</div><datalist id="tipe-ada">${[...new Set(semuaTabel('Kamar').map(x => x.tipe))].map(t => `<option value="${esc(t)}">`).join('')}</datalist>
    ${medan('harga', 'Harga per Bulan', { tipe: 'uang', nilai: k?.harga, contoh: '1.000.000', bantuan: k?.sewa ? '' : k ? 'Sewa yang sudah berjalan tidak ikut berubah.' : '' })}${medanFasilitas(k?.fasilitas)}${medan('kondisi', 'Kondisi', { opsi: ['Baik', 'Perbaikan', 'Nonaktif'], nilai: k?.kondisi || 'Baik' })}
    <div class="kaki">${bisaHapus ? tombol('Hapus', 'hapusKamar', { data: { id }, jenis: 'teks-bahaya', ikon: 'trash-2' }) : ''}${tombol('Batal', 'tutupModal')}${tombol('Simpan Kamar', '', { tipe: 'submit', jenis: 'utama' })}</div></form>`);
};
FORM.kamar = (v, f) => {
  if (!v.nomor) return galatForm(f, 'Nomor kamar wajib diisi.', 'nomor'); if (!v.tipe) return galatForm(f, 'Tipe wajib diisi.', 'tipe'); if (!v.harga) return galatForm(f, 'Harga wajib diisi.', 'harga');
  if (semuaTabel('Kamar').some(k => k.id !== v.id && k.id_properti === v.id_properti && k.nomor.toLowerCase() === v.nomor.toLowerCase())) return galatForm(f, 'Nomor kamar sudah dipakai.', 'nomor');
  if (v.kondisi === 'Nonaktif' && semuaTabel('Sewa').some(s => s.id_kamar === v.id && s.status === 'Aktif')) return galatForm(f, 'Kamar masih disewa. Tutup sewa dulu.', 'kondisi');
  simpanCepat('simpanKamar', v, { Kamar: { ubah: [v] } }, 'Kamar tersimpan.');
};
AKSI.hapusKamar = ({ id }) => { const k = S.tampil.Kamar.get(id); yakin({ judul: `Hapus Kamar ${k.nomor}?`, ket: 'Kamar ini belum punya riwayat sewa. Setelah dihapus, tidak bisa dikembalikan.', jalan: () => simpanCepat('hapusKamar', { id }, { Kamar: { hapus: [id] } }, 'Kamar dihapus.') }); };
AKSI.kamarBanyak = () => {
  if (!adaKos()) return;
  const nomor = Math.max(100, ...D().kamar.map(k => Number(k.nomor)).filter(Number.isFinite)) + 1;
  modal('Tambah Banyak', `<form data-f="kamarBanyak" novalidate>${medanProperti()}<div class="dua">${medan('awal', 'Nomor Awal', { tipe: 'number', nilai: nomor, attr: 'min="0" max="99999" data-u="rentang"' })}${medan('akhir', 'Nomor Akhir', { tipe: 'number', nilai: nomor + 9, attr: 'min="0" max="99999" data-u="rentang"' })}</div>
    ${medan('tipe', 'Tipe', { contoh: 'Standar AC' })}${medan('harga', 'Harga per Bulan', { tipe: 'uang', contoh: '1.000.000' })}${medanFasilitas()}${catatan('<b id="jml-kamar">10 kamar akan dibuat</b>')}${kaki('Buat Kamar')}</form>`);
};
UBAH.rentang = e => { const f = e.form, n = f.elements.akhir.value - f.elements.awal.value + 1; f.querySelector('#jml-kamar').textContent = n > 0 && n <= 100 ? n + ' kamar akan dibuat' : n > 100 ? 'Maksimal 100 kamar sekali tambah' : 'Nomor akhir harus lebih besar'; };
FORM.kamarBanyak = (v, f) => {
  if (!v.tipe) return galatForm(f, 'Tipe wajib diisi.', 'tipe'); if (!v.harga) return galatForm(f, 'Harga wajib diisi.', 'harga');
  return denganTombol(f, async () => { await kirim('tambahBanyakKamar', v); tutupModal(); toast(`${v.akhir - v.awal + 1} kamar dibuat.`); });
};

// ---------- Penghuni ----------
HALAMAN.penghuni = id => {
  if (id) return detailPenghuni(id);
  const d = D(), u = ui('penghuni', { saring: 'aktif' }), aktif = d.penghuni.filter(p => p.sewa).length;
  const hasil = d.penghuni.filter(p => (u.saring === 'semua' || (u.saring === 'aktif') === !!p.sewa) && cocok(u.cari, p.nama, p.sewa?.kamar.nomor || '', cariHp(p.no_hp)));
  return kepala('Penghuni', `${aktif} penghuni aktif di ${namaKos()}.`, pilihan('saring-penghuni', 'user-key', u.saring, [['aktif', 'Menyewa'], ['selesai', 'Tidak menyewa'], ['semua', 'Semua']], 'Status sewa') + cari('cari-penghuni', u.cari, 'Cari nama atau kamar') + tombol('Tambah Penghuni', 'penghuni', { jenis: 'utama', ikon: 'plus' }))
    + (hasil.length ? `<div class="kartu tabel"><table><thead><tr><th>Nama</th><th>Kamar</th><th>No. HP</th><th>No. KTP</th><th>Sewa Berakhir</th><th>Status Bayar</th><th class="ka">Aksi</th></tr></thead><tbody>${hasil.map(p => `<tr>
      <td class="utama"><span class="orang">${avatar(p.nama, p.bayar === 'Terlambat' ? 'marun' : '')}<b>${esc(p.nama)}</b></span></td><td data-l="Kamar">${esc(p.sewa?.kamar.nomor || '-')}</td><td data-l="No. HP">${esc(tampilHp(p.no_hp))}</td><td data-l="No. KTP" class="redup">${esc(p.no_ktp || '-')}</td><td data-l="Sewa Berakhir">${p.sewa ? tgl(p.sewa.akhir) : '-'}</td><td data-l="Status Bayar">${p.bayar ? pil(p.bayar) : '-'}</td>
      <td class="ka aksi"><span>${tombol('Lihat', 'buka', { data: { ke: 'penghuni/' + p.id }, jenis: 'kecil' })}${waBulat(waPenghuni(p), 'hijau')}</span></td></tr>`).join('')}</tbody></table></div>`
      : `<div class="kartu">${d.penghuni.length ? kosong('search', 'Penghuni tidak ditemukan.', 'Coba kata kunci atau filter lain.') : kosong('user-key', 'Belum ada penghuni.', 'Tambah penghuni di sini, atau langsung lewat Sewa Baru.', tombol('Tambah Penghuni', 'penghuni', { jenis: 'utama', ikon: 'plus' }))}</div>`);
};
S.ktp = {};
async function ambilKtp(id) { if (!S.ktp[id]) S.ktp[id] = (await api('detailPenghuni', { id })).data.no_ktp; return S.ktp[id]; }
function detailPenghuni(id) {
  const p = D().penghuni.find(x => x.id === id), u = ui('orang', { tab: 'sewa' });
  if (!p) return `<div class="kartu">${kosong('user-key', 'Penghuni tidak ditemukan.', 'Data ini mungkin sudah dihapus atau ada di properti lain.', tombol('Kembali ke Penghuni', 'buka', { data: { ke: 'penghuni' } }))}</div>`;
  if (!S.ktp[id]) ambilKtp(id).then(() => gambar(), () => {});
  const uang = p.riwayat.flatMap(s => s.tagihan).flatMap(t => t.bayar.map(b => ({ ...b, t }))).sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1)), awal = p.riwayat[p.riwayat.length - 1];
  const tabel = u.tab === 'sewa'
    ? `<table><thead><tr><th>Kamar</th><th>Mulai</th><th>Akhir</th><th>Harga / Bulan</th><th class="ka">Status</th></tr></thead><tbody>${p.riwayat.map(s => `<tr><td class="utama"><b>${esc(s.kamar.nomor)}</b></td><td data-l="Mulai">${tgl(s.mulai)}</td><td data-l="Akhir">${tgl(s.akhir)}</td><td data-l="Harga / Bulan">${rp(s.harga)}</td><td data-l="Status" class="ka">${pil(s.keputusan ? 'Perlu Keputusan' : s.nanti ? 'Belum Mulai' : s.status)}</td></tr>`).join('')}</tbody></table>`
    : `<table><thead><tr><th>Periode</th><th>Tanggal Bayar</th><th>Metode</th><th>Jumlah</th><th class="ka">Kuitansi</th></tr></thead><tbody>${uang.map(b => `<tr><td class="utama"><b>${periode(b.t.periode)}</b></td><td data-l="Tanggal Bayar">${tgl(b.tanggal)}</td><td data-l="Metode">${esc(b.metode)}</td><td data-l="Jumlah"><b>${rp(b.jumlah)}</b></td><td class="ka aksi">${tombol('Kuitansi', 'kuitansi', { data: { id: b.id }, jenis: 'kecil', ikon: 'file-text' })}</td></tr>`).join('')}</tbody></table>`;
  const ada = u.tab === 'sewa' ? p.riwayat.length : uang.length;
  return `<header class="kepala"><div class="kembali">${bulat('Kembali ke Penghuni', 'arrow-left', 'buka', { ke: 'penghuni' })}<div><h1>${esc(p.nama)} ${p.sewa ? pil(p.sewa.keputusan ? 'Perlu Keputusan' : 'Aktif') : pil('Belum', 'Tidak menyewa')}${p.bayar && p.bayar !== 'Lunas' ? pil(p.bayar) : ''}</h1><p>${p.sewa ? `Kamar ${esc(p.sewa.kamar.nomor)} · ${esc(S.tampil.Properti.get(p.sewa.kamar.id_properti).nama)}` : 'Belum punya sewa aktif'}</p></div></div>
    <div class="kanan"><a class="tbl" href="${esc(waPenghuni(p))}" target="_blank" rel="noopener">${ikon('message-circle', 18)}<span>WhatsApp</span></a>${p.sewa ? '' : tombol('Sewa Baru', 'sewaBaru', { data: { orang: id } })}${tombol('Ubah', 'penghuni', { data: { id }, jenis: 'utama' })}</div></header>
    <div class="profil"><section class="rincian kartu-profil"><div class="rinci-kepala">${avatar(p.nama, 'besar')}<div><h2>${esc(p.nama)}</h2><p>${awal ? 'Penghuni sejak ' + tgl(awal.mulai) : 'Belum pernah menyewa'}</p></div></div>
      ${ubin('No. HP (WhatsApp)', esc(tampilHp(p.no_hp)))}${ubin('Nomor KTP', esc(S.ktp[id] || p.no_ktp || '-'))}${ubin('Kontak Darurat', esc(tampilHp(p.kontak_darurat || '-')))}
      <div class="ubin foto-ktp"><span class="bingkai">${ikon('id-card')}</span><div><b>Foto KTP</b><small>${p.link_ktp ? 'Tersimpan privat' : 'Belum ada foto'}</small></div>${p.link_ktp ? tombol('Lihat Foto', 'lihatBerkas', { data: { jenis: 'ktp', id }, jenis: 'putih kecil' }) : `<label class="tbl putih kecil"><input type="file" class="sr" accept="image/jpeg,image/png,application/pdf" data-u="unggahKtp" data-id="${esc(id)}"><span>Unggah</span></label>`}</div></section>
      <section class="kartu isi-tab">${tab('orang', u.tab, [['sewa', 'Riwayat Sewa'], ['bayar', 'Riwayat Pembayaran']])}${ada ? `<div class="tabel">${tabel}</div>` : `<p class="redup tengah">${u.tab === 'sewa' ? 'Belum ada riwayat sewa.' : 'Belum ada pembayaran.'}</p>`}</section></div>`;
}
UBAH.unggahKtp = e => { if (e.files[0]) { toast('Mengunggah foto…'); unggah('ktp', e.dataset.id, e.files[0]); } };

const medanOrang = (p = {}) => `<div class="dua">${medan('nama', 'Nama Lengkap', { nilai: p.nama, contoh: 'Contoh: Hendra Kusuma', attr: 'autocomplete="off" autofocus' })}${medan('no_hp', 'No. HP (WhatsApp)', { tipe: 'tel', nilai: tampilHp(p.no_hp), contoh: '0812…', attr: `data-u="hp" data-id="${esc(p.id || '')}" autocomplete="off"` })}${medan('no_ktp', 'Nomor KTP (16 digit)', { nilai: p.no_ktp, contoh: '16 angka', attr: 'inputmode="numeric" maxlength="16" autocomplete="off"' })}${medan('kontak_darurat', 'Kontak Darurat', { nilai: p.kontak_darurat, contoh: 'Nama & No. HP', wajib: false })}</div>`;
const rapiHp = v => { let s = String(v || '').replace(/\D/g, ''); return s[0] === '0' ? '62' + s.slice(1) : s[0] === '8' ? '62' + s : s; };
UBAH.hp = e => { const p = semuaTabel('Penghuni').find(x => x.id !== e.dataset.id && x.no_hp === rapiHp(e.value)); e.closest('.medan').querySelector('.bantu').textContent = p ? `Nomor ini juga dipakai ${p.nama}.` : ''; };
function cekOrang(v, f) {
  if (!v.nama) return galatForm(f, 'Nama wajib diisi.', 'nama'), false;
  if (!/^\d{10,15}$/.test(rapiHp(v.no_hp))) return galatForm(f, 'Nomor HP tidak valid.', 'no_hp'), false;
  if (!/^\d{16}$/.test(v.no_ktp)) return galatForm(f, 'Nomor KTP harus 16 digit.', 'no_ktp'), false;
  return true;
}
AKSI.penghuni = async ({ id }) => {
  let p = id ? { ...S.tampil.Penghuni.get(id) } : { id: idBaru('H') };
  if (id) { try { p.no_ktp = await ambilKtp(id); } catch (e) { return toast(e.message, 'gagal'); } }
  modal(id ? 'Ubah Penghuni' : 'Tambah Penghuni', `<form data-f="penghuni" novalidate><input type="hidden" name="id" value="${p.id}">${medanOrang(p)}<div class="medan"><div class="label"><span>Foto KTP</span></div>${unggahan('ktp', p.link_ktp ? 'Ganti foto KTP (JPG, PNG, atau PDF)' : 'Unggah foto KTP (JPG, PNG, atau PDF)', 'Maksimal 5 MB · tersimpan privat di Google Drive')}</div>
    <div class="kaki">${id && owner() && !semuaTabel('Sewa').some(s => s.id_penghuni === id) ? tombol('Hapus', 'hapusPenghuni', { data: { id }, jenis: 'teks-bahaya', ikon: 'trash-2' }) : ''}${tombol('Batal', 'tutupModal')}${tombol('Simpan Penghuni', '', { tipe: 'submit', jenis: 'utama' })}</div></form>`, { lebar: 680 });
};
FORM.penghuni = (v, f) => {
  if (!cekOrang(v, f)) return;
  const { ktp, ...data } = v;
  return denganTombol(f, async () => { await kirim('simpanPenghuni', data); S.ktp[v.id] = v.no_ktp; tutupModal(); toast('Penghuni tersimpan.'); unggah('ktp', v.id, ktp); });
};
AKSI.hapusPenghuni = ({ id }) => { const p = S.tampil.Penghuni.get(id); yakin({ judul: `Hapus ${p.nama}?`, ket: 'Data dan foto KTP dihapus. Tidak bisa dikembalikan.', jalan: () => { location.hash = '#/penghuni'; simpanCepat('hapusPenghuni', { id }, { Penghuni: { hapus: [id] } }, 'Penghuni dihapus.'); } }); };
AKSI.lihatBerkas = async ({ jenis, id }) => {
  const m = modal({ ktp: 'Foto KTP', bukti: 'Bukti Bayar', nota: 'Nota Pengeluaran' }[jenis], '<div class="berkas"><div class="rangka" style="height:280px"></div></div>', { lebar: 720 });
  try {
    const { data } = await api('berkas', { jenis, id }), url = `data:${data.mime};base64,${data.isi}`, k = m.querySelector('.berkas'); if (!k) return;
    k.innerHTML = data.mime === 'application/pdf' ? '<p class="tengah">Berkas PDF siap dibuka.</p>' : `<img src="${url}" alt="Berkas yang diunggah">`;
    k.insertAdjacentHTML('beforeend', `<div class="kaki"><a class="tbl utama" download="${jenis}-${esc(id)}.${data.mime.split('/')[1].replace('jpeg', 'jpg')}" href="${url}">${ikon('download', 18)}<span>Unduh</span></a></div>`);
  } catch (e) { m.querySelector('.berkas') && (m.querySelector('.berkas').innerHTML = `<p class="tengah">${esc(e.message)}</p>`); }
};

// ---------- Sewa ----------
HALAMAN.sewa = () => {
  const d = D(), u = ui('sewa', { tab: 'Aktif' });
  const G = { Aktif: d.sewa.filter(s => s.status === 'Aktif' && !s.keputusan), 'Perlu Keputusan': d.sewa.filter(s => s.keputusan), Selesai: d.sewa.filter(s => s.status === 'Selesai').sort((a, b) => (a.akhir < b.akhir ? 1 : -1)), Dibatalkan: d.sewa.filter(s => s.status === 'Dibatalkan') };
  const daftar = G[u.tab], pilih = daftar.find(s => s.id === u.pilih) || daftar[0], hS = Number(atur('hari_pengingat_sewa'));
  return kepala('Sewa', 'Kelola kontrak sewa aktif, perpanjangan, dan penutupan sewa.', tombol('Sewa Baru', 'sewaBaru', { jenis: 'utama', ikon: 'plus' }))
    + panel({
      tabs: tab('sewa', u.tab, Object.keys(G).map(k => [k, k, G[k].length])), judul: u.tab === 'Aktif' ? 'Daftar Sewa Aktif' : 'Sewa ' + u.tab, jumlah: daftar.length + ' kontrak',
      daftar: daftar.map(s => {
        const dekat = s.status === 'Aktif' && !s.nanti && !s.sambungan && s.lagi <= hS;
        return barisDaftar({ grup: 'sewa', id: s.id, pilih: s === pilih, nama: s.penghuni.nama, ket: `Kamar ${s.kamar.nomor} · ` + (s.nanti ? 'mulai ' + tgl(s.mulai) : s.keputusan ? `habis ${-s.lagi} hari lalu` : dekat ? s.lagi + ' hari lagi' : `${s.status === 'Aktif' ? 'berakhir' : 'selesai'} ${tgl(s.akhir)}`), ketKelas: dekat ? 'amber' : '', pil: pil(s.keputusan ? 'Perlu Keputusan' : s.nanti ? 'Belum Mulai' : s.status) });
      }),
      rincian: pilih ? rincianSewa(pilih, true) : '',
      kosongnya: u.tab === 'Aktif' ? kosong('file-key', 'Belum ada sewa aktif.', 'Buat sewa pertama untuk mulai menagih.', tombol('Sewa Baru', 'sewaBaru', { jenis: 'utama', ikon: 'plus' })) : kosong('shield-check', 'Tidak ada data.', u.tab === 'Perlu Keputusan' ? 'Tidak ada sewa yang lewat tanggal akhir.' : 'Belum ada sewa di kelompok ini.', '', true)
    });
};

/** Sama dengan jadwal di server: jatuh tempo dalam masa sewa, mulai dari periode berjalan. */
function tagihanPertama(s) {
  const out = []; let [y, m] = s.mulai.split('-').map(Number);
  for (let i = 0; i < 240; i++) { const h = `${y}-${dua(m)}-${dua(Math.min(s.tgl_tagih, new Date(y, m, 0).getDate()))}`; if (h >= s.akhir) break; if (h >= s.mulai) out.push(h); if (++m > 12) { m = 1; y++; } }
  return out.filter(x => x <= hariIni()).pop() || out[0];
}
AKSI.sewaBaru = ({ kamar, orang } = {}) => {
  const siap = D().kamar.filter(k => k.st === 'Kosong' && !k.menunggu);
  if (!siap.length) return toast('Tidak ada kamar kosong yang siap disewa.', 'gagal');
  S.baru = { langkah: kamar ? 2 : 1, id: idBaru('S'), id_kamar: kamar || '', id_penghuni: orang || '', mode: 'lama', cari: '', orang: { id: idBaru('H') }, mulai: hariIni(), akhir: tambahBulan(hariIni(), 6), deposit: 0, tgl_tagih: Number(hariIni().slice(8)) };
  if (!D().penghuni.some(p => !p.sewa)) S.baru.mode = 'baru';
  gambarSewaBaru();
};
const orangTanpaSewa = q => D().penghuni.filter(p => !p.sewa && cocok(q, p.nama, cariHp(p.no_hp)));
const daftarOrang = b => { const a = orangTanpaSewa(b.cari); return a.slice(0, 6).map(p => `<label class="pilih-orang"><input type="radio" name="id_penghuni" value="${esc(p.id)}" ${p.id === b.id_penghuni ? 'checked' : ''}>${avatar(p.nama, 'kecil')}<span><b>${esc(p.nama)}</b><small>${esc(tampilHp(p.no_hp))}</small></span></label>`).join('') + (a.length > 6 ? `<p class="redup tengah">${a.length - 6} lagi. Ketik nama untuk mencari.</p>` : a.length ? '' : '<p class="redup tengah">Tidak ditemukan. Tambah sebagai penghuni baru.</p>'); };
function gambarSewaBaru() {
  const b = S.baru, k = S.tampil.Kamar.get(b.id_kamar), nama = b.mode === 'baru' ? b.orang.nama : S.tampil.Penghuni.get(b.id_penghuni)?.nama, L = ['Kamar', 'Penghuni', 'Detail Sewa', 'Periksa'];
  const ket = [`${namaKos()} · Pilih kamar kosong yang siap disewa.`, `Kamar ${k?.nomor} · Pilih penghuni lama atau tambah penghuni baru.`, `Kamar ${k?.nomor} · ${nama}`, 'Periksa kembali data sebelum menyimpan kontrak sewa.'][b.langkah - 1];
  let isi;
  if (b.langkah === 1) isi = `<div class="pilih-kamar">${D().kamar.filter(x => x.st === 'Kosong' && !x.menunggu).map(x => `<label><input type="radio" name="id_kamar" value="${esc(x.id)}" ${x.id === b.id_kamar ? 'checked' : ''}><span class="cek">${ikon('check', 14)}</span><strong>${esc(x.nomor)}</strong><small>${esc(x.tipe)}</small><b>${rp(x.harga)} / bulan</b>${poin(x.fasilitas)}</label>`).join('')}</div>`;
  if (b.langkah === 2) isi = `<div class="cari-orang"><label class="cari"><span class="sr">Cari penghuni lama</span>${ikon('search', 18)}<input type="search" value="${esc(b.cari)}" placeholder="Cari penghuni lama" data-u="cariOrang" ${b.mode === 'baru' ? 'disabled' : ''}></label>${b.mode === 'baru' ? tombol('Pilih Penghuni Lama', 'modeOrang', { data: { m: 'lama' }, jenis: 'krem' }) : tombol('Penghuni Baru', 'modeOrang', { data: { m: 'baru' }, jenis: 'krem', ikon: 'user-plus' })}</div>${b.mode === 'baru' ? `<div class="bingkai-form">${medanOrang(b.orang)}</div>` : `<div class="daftar-orang">${daftarOrang(b)}</div>`}`;
  if (b.langkah === 3) isi = `<div class="dua">${medan('mulai', 'Tanggal Mulai', { tipe: 'date', nilai: b.mulai, attr: 'data-u="mulaiSewa"' })}${medan('akhir', 'Tanggal Berakhir', { tipe: 'date', nilai: b.akhir })}${medan('harga', 'Harga Disepakati / Bulan', { tipe: 'uang', nilai: b.harga ?? k.harga })}${medan('deposit', 'Deposit (Titipan)', { tipe: 'uang', nilai: b.deposit, bantuan: 'Isi 0 bila tanpa deposit.' })}</div>${medan('tgl_tagih', 'Tanggal Tagih Bulanan (1–31)', { tipe: 'number', nilai: b.tgl_tagih, attr: 'min="1" max="31"', bantuan: 'Bulan pendek memakai hari terakhir.' })}`;
  if (b.langkah === 4) {
    const t = tagihanPertama(b), hp = b.mode === 'baru' ? rapiHp(b.orang.no_hp) : S.tampil.Penghuni.get(b.id_penghuni).no_hp, r = (l, v, c = '') => `<div><small>${l}</small><b class="${c}">${v}</b></div>`;
    isi = `<div class="ringkas">${r('Properti & Kamar', `${esc(S.tampil.Properti.get(k.id_properti).nama)} · Kamar ${esc(k.nomor)} (${esc(k.tipe)})`)}${r('Penghuni', `${esc(nama)} · ${esc(tampilHp(hp))}`)}${r('Masa Sewa', `${tgl(b.mulai)} – ${tgl(b.akhir)}`)}${r('Tanggal Tagih', 'Setiap tanggal ' + b.tgl_tagih)}${r('Harga Sewa / Bulan', rp(b.harga), 'besar')}${r('Deposit (Titipan)', rp(b.deposit), 'besar')}</div>${catatan(`Tagihan pertama dibuat otomatis: <b>${periode(t)}</b>, jatuh tempo ${tgl(t)}.`)}<div class="bayar-awal">${saklar('lunas', `Sewa ${periode(t)} sudah dibayar`, `${rp(b.harga)} diterima hari ini. Kuitansinya langsung dibuat.`, b.lunas)}<fieldset class="medan"><legend>Metode Pembayaran</legend><div class="ruas">${['Tunai', 'Transfer', 'QRIS'].map(m => `<label><input type="radio" name="metode" value="${m}" ${m === (b.metode || 'Tunai') ? 'checked' : ''}><span>${m}</span></label>`).join('')}</div></fieldset></div>`;
  }
  modal('Sewa Baru', `<form data-f="sewaBaru" novalidate><ol class="langkah">${L.map((x, i) => `<li class="${i + 1 < b.langkah ? 'beres' : i + 1 === b.langkah ? 'kini' : ''}" ${i + 1 === b.langkah ? 'aria-current="step"' : ''}>${i + 1 < b.langkah ? ikon('check', 16) : `<span>${i + 1}.</span>`}<em>${x}</em></li>`).join('')}</ol>${isi}<div class="kaki pisah">${tombol(b.langkah === 1 ? 'Batal' : 'Kembali', b.langkah === 1 ? 'tutupModal' : 'sewaMundur')}${b.langkah < 4 ? tombol('Lanjut', '', { tipe: 'submit', jenis: 'utama', ikon: 'arrow-right', akhir: true }) : tombol('Simpan Sewa', '', { tipe: 'submit', jenis: 'utama', ikon: 'check' })}</div></form>`, { ket, lebar: 760, kelas: 'besar' });
}
AKSI.sewaMundur = () => { const b = S.baru; if (b.langkah === 4) Object.assign(b, nilaiForm(elModal().querySelector('form'))); b.langkah--; gambarSewaBaru(); };
AKSI.modeOrang = ({ m }) => { S.baru.mode = m; gambarSewaBaru(); };
UBAH.cariOrang = e => { S.baru.cari = e.value; e.form.querySelector('.daftar-orang').innerHTML = daftarOrang(S.baru); };
UBAH.mulaiSewa = e => { if (!e.value) return; const f = e.form.elements; f.tgl_tagih.value = Number(e.value.slice(8)); f.akhir.value = tambahBulan(e.value, 6); };
FORM.sewaBaru = (v, f) => {
  const b = S.baru;
  if (b.langkah === 1) { if (!v.id_kamar) return galatForm(f, 'Pilih satu kamar.'); if (v.id_kamar !== b.id_kamar) delete b.harga; b.id_kamar = v.id_kamar; }
  if (b.langkah === 2) { if (b.mode === 'baru') { Object.assign(b.orang, v); if (!cekOrang(v, f)) return; } else { if (!v.id_penghuni) return galatForm(f, 'Pilih penghuni, atau tambah penghuni baru.'); b.id_penghuni = v.id_penghuni; } }
  if (b.langkah === 3) {
    Object.assign(b, v);
    if (!v.mulai) return galatForm(f, 'Tanggal mulai wajib diisi.', 'mulai'); if (!v.akhir || v.akhir <= v.mulai) return galatForm(f, 'Tanggal berakhir harus setelah tanggal mulai.', 'akhir');
    if (!v.harga) return galatForm(f, 'Harga wajib diisi.', 'harga'); if (v.deposit === '') return galatForm(f, 'Isi 0 bila tanpa deposit.', 'deposit'); if (!(v.tgl_tagih >= 1 && v.tgl_tagih <= 31)) return galatForm(f, 'Isi angka 1 sampai 31.', 'tgl_tagih');
    if (!tagihanPertama(b)) return galatForm(f, 'Masa sewa minimal satu bulan.', 'akhir');
  }
  if (b.langkah < 4) { b.langkah++; return gambarSewaBaru(); }
  const baru = b.mode === 'baru', data = { id: b.id, id_kamar: b.id_kamar, id_penghuni: baru ? b.orang.id : b.id_penghuni, mulai: b.mulai, akhir: b.akhir, harga: b.harga, deposit: b.deposit, tgl_tagih: b.tgl_tagih };
  if (baru) data.penghuni = b.orang;
  return denganTombol(f, async () => {
    await kirim('sewaBaru', data);
    const t = v.lunas && D().tagihan.find(x => x.id_sewa === b.id && !x.lunas);
    let gagal;
    if (t) { try { await kirim('catatBayar', { id: idBayarAwal(b.id), id_tagihan: t.id, tanggal: hariIni(), jumlah: t.sisa, metode: v.metode }); } catch (e) { if (e.kode === 'SESI') throw e; gagal = true; } }
    tutupModal(); Object.assign(ui('sewa', { tab: 'Aktif' }), { tab: 'Aktif', pilih: b.id }); location.hash = '#/sewa'; gambar();
    if (gagal) return toast('Sewa tersimpan, tapi pembayaran belum tercatat.', 'gagal', ['Catat Bayar', () => AKSI.catatBayar({ id: t.id })]);
    const kwt = v.lunas ? idBayarAwal(b.id) : b.id;
    if (!kuitansiDari(kwt)) return toast('Sewa tersimpan. Tagihan pertama sudah dibuat.');
    setTimeout(() => AKSI.kuitansi({ id: kwt, ket: 'Sewa tersimpan. Tagihan pertama sudah dibuat.' }), 60);   // setelah hashchange, yang menutup modal
  });
};
const sewaId = id => D().sewa.find(s => s.id === id);
AKSI.perpanjang = ({ id }) => {
  const s = sewaId(id);
  modal('Perpanjang Sewa', `<form data-f="perpanjang" novalidate><input type="hidden" name="id" value="${id}"><input type="hidden" name="id_baru" value="${idBaru('S')}">${medan('akhir', 'Tanggal Berakhir Baru', { tipe: 'date', nilai: tambahBulan(s.akhir, 6), attr: `min="${tambahHari(s.akhir, 1)}"`, bantuan: 'Sekarang berakhir ' + tgl(s.akhir) + '.' })}${medan('harga', 'Harga per Bulan', { tipe: 'uang', nilai: s.harga })}${catatan(`Harga berubah akan membuat sewa baru mulai ${tgl(s.akhir)}.`)}${kaki('Simpan Perpanjangan')}</form>`, { ket: `${s.penghuni.nama} · Kamar ${s.kamar.nomor}`, lebar: 500 });
};
FORM.perpanjang = (v, f) => { const s = sewaId(v.id); if (!v.akhir || v.akhir <= s.akhir) return galatForm(f, `Tanggal baru harus setelah ${tgl(s.akhir)}.`, 'akhir'); if (!v.harga) return galatForm(f, 'Harga wajib diisi.', 'harga'); return denganTombol(f, async () => { await kirim('perpanjangSewa', v); tutupModal(); toast('Sewa diperpanjang sampai ' + tgl(v.akhir) + '.'); }); };
AKSI.pindahKamar = ({ id }) => {
  const s = sewaId(id), k = D().kamar.filter(x => x.st === 'Kosong' && !x.menunggu);
  if (!k.length) return toast('Tidak ada kamar kosong untuk pindah.', 'gagal');
  modal('Pindah Kamar', `<form data-f="pindah" novalidate><input type="hidden" name="id" value="${id}"><input type="hidden" name="id_baru" value="${idBaru('S')}">${medan('id_kamar', 'Kamar Baru', { opsi: k.map(x => [x.id, `${x.nomor} · ${x.tipe} · ${rp(x.harga)}`]), attr: 'data-u="kamarPindah"' })}<div class="dua">${medan('tanggal', 'Tanggal Pindah', { tipe: 'date', nilai: hariIni(), attr: `max="${hariIni()}"` })}${medan('harga', 'Harga per Bulan', { tipe: 'uang', nilai: k[0].harga })}</div>${catatan('Deposit ikut pindah. Tagihan bulan ini tidak ditagih dua kali.')}${kaki('Simpan Pindah Kamar')}</form>`, { ket: `${s.penghuni.nama} · dari Kamar ${s.kamar.nomor}`, lebar: 520 });
};
UBAH.kamarPindah = e => { e.form.elements.harga.value = ribu(S.tampil.Kamar.get(e.value).harga); };
FORM.pindah = (v, f) => { if (!v.harga) return galatForm(f, 'Harga wajib diisi.', 'harga'); return denganTombol(f, async () => { await kirim('pindahKamar', v); ui('sewa').pilih = v.id_baru; tutupModal(); toast('Penghuni sudah pindah kamar.'); }); };
function ringkasTutup(s, tanggal) {
  const utang = jumlahkan(s.tagihan.filter(t => !t.lunas && !(t.jatuh_tempo > tanggal && !t.dibayar)), t => t.sisa), pakai = Math.min(utang, s.deposit || 0);
  return `<dl class="ringkas-tutup"><div><dt>Sisa Tunggakan</dt><dd class="${utang ? 'merah' : ''}">${rp(utang)}</dd></div><div><dt>Saldo Deposit</dt><dd>${rp(s.deposit)}</dd></div><hr><div class="kecil"><dt>Dipakai untuk tunggakan</dt><dd>${rp(pakai)}</dd></div><div class="hijau"><dt>Dikembalikan ke penghuni</dt><dd>${rp((s.deposit || 0) - pakai)}</dd></div>${utang > pakai ? `<div class="kecil merah"><dt>Masih harus dibayar</dt><dd>${rp(utang - pakai)}</dd></div>` : ''}</dl>`;
}
AKSI.tutupSewa = ({ id }) => {
  const s = sewaId(id);
  modal(`Tutup Sewa, Kamar ${s.kamar.nomor}`, `<form data-f="tutup" novalidate><input type="hidden" name="id" value="${id}">${medan('tanggal', 'Tanggal Keluar', { tipe: 'date', nilai: hariIni(), attr: `min="${s.mulai}" max="${hariIni()}" data-u="tanggalTutup"` })}<div id="tutup-isi">${ringkasTutup(s, hariIni())}</div>${kaki('Konfirmasi Tutup Sewa', { jenis: 'bahaya' })}</form>`, { ket: `${s.penghuni.nama} · Penyelesaian deposit & tunggakan`, lebar: 520 });
};
UBAH.tanggalTutup = e => { e.form.querySelector('#tutup-isi').innerHTML = ringkasTutup(sewaId(e.form.elements.id.value), e.value); };
FORM.tutup = (v, f) => { if (!v.tanggal) return galatForm(f, 'Tanggal keluar wajib diisi.', 'tanggal'); return denganTombol(f, async () => { const r = await kirim('tutupSewa', v); tutupModal(); toast('Sewa ditutup.' + (r.kembali ? ` Kembalikan deposit ${rp(r.kembali)}.` : '')); }); };
AKSI.batalkanSewa = ({ id }) => { const s = sewaId(id); yakin({ judul: 'Batalkan sewa ini?', ket: 'Untuk sewa yang tidak jadi. Tagihannya dihapus dan kamar kosong lagi.', rincian: `<div class="rincian-yakin"><div><b>${esc(s.penghuni.nama)} · Kamar ${esc(s.kamar.nomor)}</b><small>${tgl(s.mulai)} – ${tgl(s.akhir)}</small></div></div>`, teks: 'Batalkan Sewa', ikon: 'x', jalan: f => denganTombol(f, async () => { await kirim('batalkanSewa', { id }); tutupModal(); toast('Sewa dibatalkan.'); }) }); };

// ---------- Tagihan ----------
HALAMAN.tagihan = () => {
  const d = D(), u = ui('tagihan', { tab: 'belum', saring: '', periode: d.bulan }), belum = d.tagihan.filter(t => !t.lunas);
  const bulan = [...new Set([d.bulan, ...d.tagihan.map(t => t.periode)])].sort().reverse();
  // tagihan lama yang belum lunas dan yang segera jatuh tempo tetap terlihat di periode berjalan
  const lingkup = d.tagihan.filter(t => t.periode === u.periode || (!t.lunas && (t.periode < u.periode || (u.periode === d.bulan && t.lagi <= 7))));
  const saring = lingkup.filter(t => (!u.saring || (u.saring === 'Terlambat' ? t.telat : u.saring === 'Sebagian' ? !t.lunas && t.dibayar : !t.lunas && !t.dibayar)) && cocok(u.cari, t.penghuni.nama, t.kamar.nomor));
  const G = { semua: saring, belum: saring.filter(t => !t.lunas), lunas: saring.filter(t => t.lunas) };
  const daftar = G[u.tab], pilih = daftar.find(t => t.id === u.pilih) || daftar[0];
  const dekat = belum.filter(t => !t.telat && t.lagi <= 7), tunggak = jumlahkan(d.telat, t => t.sisa), blnIni = d.tagihan.filter(t => t.periode === u.periode), total = jumlahkan(blnIni, t => t.jumlah + (t.denda || 0)), bayar = jumlahkan(blnIni, t => t.dibayar), persen = total ? Math.round(bayar / total * 100) : 0;
  const orang = new Set(d.telat.map(t => t.penghuni.id)).size, kartu = (j, i, n, k, w = '', b = '') => `<article class="kartu stat ringan"><h2>${j}</h2><span class="lingkar ${w}">${ikon(i)}</span><div><strong class="${w === 'merah' ? 'merah' : ''}">${rpBesar(n)}</strong>${b}<p>${esc(k)}</p></div></article>`;
  return kepala('Tagihan & Bayar', 'Pantau tagihan dan pembayaran penghuni.', tombol('Riwayat Kuitansi', 'riwayatKuitansi') + tombol('Catat Bayar', 'catatBayar', { jenis: 'utama', ikon: 'plus' }))
    + `<div class="stat-baris">${kartu('Tunggakan', 'circle-alert', tunggak, d.telat.length ? `${orang} penghuni, telat ${Math.max(...d.telat.map(t => t.telat))} hari` : 'tidak ada', tunggak ? 'merah' : '')}${kartu('Jatuh Tempo 7 Hari', 'calendar-clock', jumlahkan(dekat, t => t.sisa), dekat.length + ' tagihan')}${kartu('Sudah Dibayar', 'circle-check', bayar, `${persen}% dari ${rp(total)}`, 'hijau', `<div class="maju" role="img" aria-label="${persen}% terbayar"><i style="width:${persen}%"></i></div>`)}${kartu('Sisa Tagihan', 'receipt', jumlahkan(belum, t => t.sisa), belum.length + ' tagihan belum lunas')}</div>
    <div class="alat"><div class="saring-baris">${pilihan('periode', 'calendar', u.periode, bulan.map(p => [p, periode(p)]), 'Periode')}${pilihan('saring-tagihan', 'tag', u.saring, [['', 'Semua status'], ['Terlambat', 'Terlambat'], ['Sebagian', 'Dibayar sebagian'], ['Belum', 'Belum dibayar']], 'Status')}</div>${cari('cari-tagihan', u.cari, 'Cari kamar atau penghuni')}</div>`
    + panel({
      tabs: tab('tagihan', u.tab, [['semua', 'Semua', G.semua.length], ['belum', 'Belum Lunas', G.belum.length], ['lunas', 'Lunas', G.lunas.length]]), judul: { semua: 'Semua Tagihan', belum: 'Tagihan Belum Lunas', lunas: 'Tagihan Lunas' }[u.tab], jumlah: daftar.length + ' tagihan',
      daftar: daftar.map(t => barisDaftar({
        grup: 'tagihan', id: t.id, pilih: t === pilih, desak: t.telat, nama: t.penghuni.nama, ket: `Kamar ${t.kamar.nomor} · ${t.lunas ? 'lunas ' + tgl(t.bayar[0]?.tanggal || t.jatuh_tempo) : kapan(t)}${t.periode !== u.periode ? ' · ' + periode(t.periode) : ''}`, pil: t.lunas ? pil('Lunas') : t.telat ? pil('Terlambat') : t.dibayar ? pil('Sebagian') : pil('Belum Bayar'), uang: rp(t.lunas ? t.dibayar : t.sisa),
        hp: t.lunas ? '' : tombol('Bayar', 'catatBayar', { data: { id: t.id }, jenis: t.telat ? 'putih' : 'utama' }) + `<a class="tbl ${t.telat ? 'gelap' : ''}" href="${esc(waTagihan(t))}" target="_blank" rel="noopener">${ikon('message-circle', 18)}<span>WhatsApp</span></a>`
      })),
      rincian: pilih ? rincianTagihan(pilih, true) : '',
      kosongnya: d.tagihan.length ? (u.cari || u.saring ? kosong('search', 'Tagihan tidak ditemukan.', 'Coba kata kunci atau filter lain.') : u.tab === 'belum' ? kosong('shield-check', 'Semua tagihan lunas.', 'Tidak ada yang perlu ditagih di periode ini.', '', true) : kosong('receipt', 'Belum ada tagihan.', 'Tidak ada tagihan di kelompok ini.')) : kosong('receipt', 'Belum ada tagihan.', 'Tagihan dibuat otomatis setelah ada sewa.', tombol('Sewa Baru', 'sewaBaru', { jenis: 'utama', ikon: 'plus' }))
    });
};
const tagihanId = id => D().tagihan.find(t => t.id === id), bayarId = id => D().uang.find(b => b.id === id);

AKSI.catatBayar = ({ id }) => {
  const belum = D().tagihan.filter(t => !t.lunas).sort((a, b) => b.telat - a.telat || a.lagi - b.lagi), t = id ? tagihanId(id) : belum[0];
  if (!t) return toast('Semua tagihan sudah lunas.');
  const dep = t.sewa.deposit || 0;
  modal('Catat Bayar', `<form data-f="bayar" novalidate><input type="hidden" name="id" value="${idBaru('B')}">${id ? `<input type="hidden" name="id_tagihan" value="${id}">` : medan('id_tagihan', 'Pilih Tagihan', { opsi: belum.map(x => [x.id, `${x.penghuni.nama} · Kamar ${x.kamar.nomor} · ${periode(x.periode)}`]), nilai: t.id, attr: 'data-u="gantiTagihan"' })}
    <div class="kartu-tagihan" id="ringkas-bayar">${ringkasBayar(t)}</div>
    <div class="dua">${medan('tanggal', 'Tanggal', { tipe: 'date', nilai: hariIni(), attr: `max="${hariIni()}"` })}${medan('jumlah', 'Jumlah', { tipe: 'uang', nilai: t.sisa, attr: 'data-u="jumlahBayar"', sudut: `<button type="button" class="chip-kecil" ${aksi('bayarSisa')}>Bayar Sisa</button>` })}</div>
    <fieldset class="medan"><legend>Metode Pembayaran</legend><div class="ruas">${['Tunai', 'Transfer', 'QRIS', 'Potong Deposit'].map((m, i) => `<label><input type="radio" name="metode" value="${m}" ${i === 1 ? 'checked' : ''} ${m === 'Potong Deposit' && !dep ? 'disabled' : ''}><span>${m}</span></label>`).join('')}</div><p class="bantu" id="ket-deposit">Saldo deposit ${rp(dep)}</p></fieldset>
    <div class="medan"><div class="label"><span>Upload Bukti (Opsional)</span></div>${unggahan('bukti', 'Pilih foto bukti transfer', 'JPG, PNG, atau PDF maks. 5 MB')}</div>${kaki('Simpan Pembayaran')}</form>`, { lebar: 560 });
};
const ringkasBayar = t => `<div><b>${esc(t.penghuni.nama)} · Kamar ${esc(t.kamar.nomor)}</b><small>Tagihan ${periode(t.periode)}${t.telat ? ` · telat ${t.telat} hari` : ''}</small></div><div class="ka"><small>Sisa Tagihan</small><b>${rp(t.sisa)}</b></div>`;
UBAH.gantiTagihan = e => { const t = tagihanId(e.value), f = e.form; f.querySelector('#ringkas-bayar').innerHTML = ringkasBayar(t); f.elements.jumlah.value = ribu(t.sisa); const dep = t.sewa.deposit || 0; f.querySelector('#ket-deposit').textContent = 'Saldo deposit ' + rp(dep); const p = f.querySelector('[value="Potong Deposit"]'); p.disabled = !dep; if (!dep && p.checked) f.querySelector('[value=Transfer]').checked = true; bersihGalat(f); };
UBAH.jumlahBayar = e => { const t = tagihanId(e.form.elements.id_tagihan.value), n = Number(e.value.replace(/\D/g, '')); if (n > t.sisa) galatForm(e.form, 'Jumlah melebihi sisa tagihan.', 'jumlah'); else bersihGalat(e.form); };
AKSI.bayarSisa = (_, el) => { const f = el.closest('form'); f.elements.jumlah.value = ribu(tagihanId(f.elements.id_tagihan.value).sisa); bersihGalat(f); };
FORM.bayar = (v, f) => {
  const t = tagihanId(v.id_tagihan), { bukti, ...data } = v;
  if (!v.tanggal || v.tanggal > hariIni()) return galatForm(f, 'Tanggal bayar tidak boleh lewat dari hari ini.', 'tanggal');
  if (!v.jumlah) return galatForm(f, 'Jumlah wajib diisi.', 'jumlah'); if (v.jumlah > t.sisa) return galatForm(f, 'Jumlah melebihi sisa tagihan.', 'jumlah');
  const potong = v.metode === 'Potong Deposit'; if (potong && v.jumlah > (t.sewa.deposit || 0)) return galatForm(f, `Saldo deposit hanya ${rp(t.sewa.deposit)}.`, 'jumlah');
  const duga = { Pembayaran: { ubah: [{ ...data, link_bukti: 0, dicatat_oleh: S.saya.id }] }, Tagihan: { ubah: [{ id: t.id, status: v.jumlah === t.sisa ? 'Lunas' : 'Sebagian' }] } };
  if (potong) duga.Sewa = { ubah: [{ id: t.id_sewa, deposit: t.sewa.deposit - v.jumlah }] };
  simpanCepat('catatBayar', data, duga, 'Pembayaran tersimpan', ['Lihat Kuitansi', () => AKSI.kuitansi({ id: v.id })], () => unggah('bukti', v.id, bukti));
};
AKSI.hapusBayar = ({ id }) => {
  const b = bayarId(id);
  yakin({ judul: 'Hapus pembayaran ini?', ket: 'Status tagihan akan dihitung ulang dan aksi dicatat di Log.', rincian: `<div class="rincian-yakin"><div><b>${esc(b.t.penghuni.nama)} · Kamar ${esc(b.t.kamar.nomor)}</b><small>${tgl(b.tanggal)} · ${esc(b.metode)}</small></div><b>${rp(b.jumlah)}</b></div>`,
    jalan: () => { const duga = { Pembayaran: { hapus: [id] }, Tagihan: { ubah: [{ id: b.id_tagihan, status: b.t.dibayar > b.jumlah ? 'Sebagian' : 'Belum Bayar' }] } }; if (b.metode === 'Potong Deposit') duga.Sewa = { ubah: [{ id: b.t.id_sewa, deposit: (b.t.sewa.deposit || 0) + b.jumlah }] }; simpanCepat('hapusBayar', { id }, duga, 'Pembayaran dihapus.'); } });
};
AKSI.koreksi = ({ id }) => { const t = tagihanId(id); modal('Koreksi Jumlah', `<form data-f="koreksi" novalidate><input type="hidden" name="id" value="${id}">${medan('jumlah', 'Jumlah Tagihan', { tipe: 'uang', nilai: t.jumlah, bantuan: `Sudah dibayar ${rp(t.dibayar)}. Denda ${rp(t.denda || 0)} dihitung terpisah.`, attr: 'autofocus' })}${kaki('Simpan Koreksi')}</form>`, { ket: `${t.penghuni.nama} · Kamar ${t.kamar.nomor} · ${periode(t.periode)}`, lebar: 460 }); };
FORM.koreksi = (v, f) => { const t = tagihanId(v.id); if (v.jumlah === '') return galatForm(f, 'Jumlah wajib diisi.', 'jumlah'); if (v.jumlah + (t.denda || 0) < t.dibayar) return galatForm(f, 'Jumlah lebih kecil dari yang sudah dibayar.', 'jumlah'); simpanCepat('koreksiTagihan', v, { Tagihan: { ubah: [v] } }, 'Tagihan dikoreksi.'); };
AKSI.hapusDenda = ({ id }) => { const t = tagihanId(id); yakin({ judul: 'Hapus denda ini?', ket: 'Denda tidak akan dikenakan lagi untuk tagihan ini.', rincian: `<div class="rincian-yakin"><div><b>${esc(t.penghuni.nama)} · Kamar ${esc(t.kamar.nomor)}</b><small>${periode(t.periode)}</small></div><b>${rp(t.denda)}</b></div>`, jalan: () => simpanCepat('koreksiTagihan', { id, hapusDenda: true }, { Tagihan: { ubah: [{ id, denda: 0 }] } }, 'Denda dihapus.') }); };

// ---------- Kuitansi ----------
const noKuitansi = (tanggal, id) => `KWT-${tanggal.slice(0, 7).replace('-', '')}-${id.slice(-6).toUpperCase()}`;
/** Pembayaran yang dicatat bersama Sewa Baru. Id-nya mengikuti id sewa, supaya kuitansinya bisa memuat deposit. */
const idBayarAwal = idSewa => 'B' + idSewa.slice(1);
/** Deposit saat sewa dibuat. Baris lama tanpa kolom deposit_awal dihitung dari saldo dan potongannya. */
function depositAwal(s) {
  if (s.deposit_awal !== undefined && s.deposit_awal !== null && s.deposit_awal !== '') return s.deposit_awal;
  if (s.status !== 'Aktif' || D().sewa.some(x => x.id !== s.id && x.id_penghuni === s.id_penghuni && x.akhir === s.mulai)) return 0;
  return (s.deposit || 0) + jumlahkan(s.tagihan.flatMap(t => t.bayar).filter(b => b.metode === 'Potong Deposit'), b => b.jumlah);
}
/** Deposit punya kuitansi sendiri bila tidak ikut di kuitansi sewa baru. Server mengirim pembayaran 24 bulan terakhir saja. */
const adaKuitansiDeposit = s => s.status !== 'Dibatalkan' && s.mulai > tambahBulan(hariIni(), -23) && depositAwal(s) > 0 && !s.tagihan.some(t => t.bayar.some(b => b.id === idBayarAwal(s.id)));
/** Yang menandatangani: pencatatnya bila punya tanda tangan, kalau tidak Owner yang punya, kalau tidak nama pencatat dengan ruang kosong. */
function penandaTangan(id) {
  const p = S.tampil.Pengguna.get(id), o = p?.tanda_tangan ? p : semuaTabel('Pengguna').find(x => x.peran === 'Owner' && x.status !== 'Nonaktif' && x.tanda_tangan);
  return { nama: (o || p)?.nama || atur('nama_usaha'), gambar: o?.tanda_tangan || '' };
}
const caraBayar = m => ({ Tunai: 'dibayar tunai', Transfer: 'dibayar lewat transfer', QRIS: 'dibayar lewat QRIS', 'Potong Deposit': 'dipotong dari deposit' }[m] || m);
const awalKapital = t => t[0].toUpperCase() + t.slice(1);
function dasarKuitansi(s, tanggal, id) {
  const p = S.tampil.Properti.get(s.kamar.id_properti), usaha = atur('nama_usaha'), kota = p.alamat.includes(',') ? p.alamat.split(',').pop().replace(/\d+/g, '').trim() : '';
  return { usaha, alamat: (usaha.includes(p.nama) ? '' : p.nama + ', ') + p.alamat, no: noKuitansi(tanggal, id), tempat: (kota ? kota + ', ' : '') + tglPanjang(tanggal), dari: s.penghuni.nama };
}
function dataKuitansi(b) {
  const s = b.t.sewa, awal = b.id === idBayarAwal(s.id), dep = awal ? depositAwal(s) : 0, sampai = jumlahkan(b.t.bayar.filter(x => x.tanggal < b.tanggal || (x.tanggal === b.tanggal && x.id <= b.id)), x => x.jumlah);
  const sisa = Math.max(0, b.t.jumlah + (b.t.denda || 0) - sampai), sewa = `Sewa Kamar ${s.kamar.nomor}, bulan ${periodePanjang(b.t.periode)}`, cara = caraBayar(b.metode);
  return {
    ...dasarKuitansi(s, b.tanggal, b.id), jumlah: b.jumlah + dep, sisa, penanda: penandaTangan(b.dicatat_oleh), dicatat: namaPengguna(b.dicatat_oleh),
    untuk: awal ? [dep ? `${sewa} (${rp(b.jumlah)})` : sewa, ...(dep ? [`Deposit titipan (${rp(dep)})`] : []), `Mulai sewa ${tgl(s.mulai)}, ${cara}`]
      : [sewa, sisa ? 'Cicilan, ' + cara : sampai > b.jumlah ? 'Pelunasan, ' + cara : awalKapital(cara)]
  };
}
const dataKuitansiDeposit = s => ({ ...dasarKuitansi(s, s.mulai, s.id), jumlah: depositAwal(s), sisa: null, penanda: penandaTangan(''), dicatat: '', untuk: [`Deposit titipan sewa Kamar ${s.kamar.nomor}`, `Mulai sewa ${tgl(s.mulai)}, harga ${rp(s.harga)} per bulan`] });
/** id pembayaran, atau id sewa untuk kuitansi deposit. */
function kuitansiDari(id) { const b = bayarId(id), s = !b && sewaId(id); return b ? dataKuitansi(b) : s && adaKuitansiDeposit(s) ? dataKuitansiDeposit(s) : null; }
AKSI.kuitansi = async ({ id, dari, ket }) => {
  const k = kuitansiDari(id); if (!k) return;
  const isi = `Kuitansi ${k.no}. Telah terima dari ${k.dari}, ${terbilang(k.jumlah)} (${rp(k.jumlah)}), untuk ${k.untuk.join(', ')}. ${k.tempat}. ${k.sisa === null ? '' : k.sisa ? `Sisa tagihan ${rp(k.sisa)}.` : 'Lunas.'}`;
  const gambar = `<img alt="${esc(isi)}" width="680" height="380">`;
  modal('Kuitansi', `<div class="kwt-kertas">${layarKecil() ? `<button type="button" aria-pressed="false" ${aksi('besarkanKwt')}>${gambar}</button>` : gambar}</div>${layarKecil() ? '<p class="kwt-ket">Tekan kuitansi untuk memperbesar.</p>' : ''}<div class="kaki tengah">${dari === 'riwayat' ? tombol('Kembali', 'riwayatKuitansi', { data: { lanjut: 1 }, ikon: 'arrow-left' }) : tombol('Kembali', 'tutupModal', { ikon: 'arrow-left' })}${tombol('Unduh Gambar', 'unduhGambarKuitansi', { data: { id }, jenis: 'ikon-oranye', ikon: 'image' })}${tombol('Unduh PDF', 'unduhKuitansi', { data: { id }, jenis: 'utama', ikon: 'download' })}</div>`, { lebar: 760, kelas: 'kwt', ket });
  const img = elModal().querySelector('.kwt-kertas img'), c = await kanvasKuitansi(k);
  if (!img.isConnected) return;
  img.height = Math.round(c.height / 3); img.onload = () => URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(await jadiBlob(c, 'image/png'));
};
AKSI.besarkanKwt = (_, el) => el.setAttribute('aria-pressed', el.parentElement.classList.toggle('besar'));

// Riwayat: semua kuitansi, transaksi terakhir di atas
function semuaKuitansi() {
  const d = D(), urutan = new Map(semuaTabel('Pembayaran').map((b, i) => [b.id, i]));
  return [
    ...d.uang.map(b => { const awal = b.id === idBayarAwal(b.t.id_sewa); return { id: b.id, tanggal: b.tanggal, ke: urutan.get(b.id), s: b.t.sewa, ket: awal ? 'Sewa Baru' : 'Sewa ' + periode(b.t.periode), jumlah: b.jumlah + (awal ? depositAwal(b.t.sewa) : 0) }; }),
    ...d.sewa.filter(adaKuitansiDeposit).map(s => ({ id: s.id, tanggal: s.mulai, ke: -1, s, ket: 'Deposit', jumlah: depositAwal(s) }))
  ].sort((a, b) => (a.tanggal === b.tanggal ? b.ke - a.ke : a.tanggal < b.tanggal ? 1 : -1));
}
function isiRiwayatKuitansi() {
  const banyakKos = D().dlm.size > 1, a = semuaKuitansi().filter(x => cocok(S.cariKwt, x.s.penghuni.nama, 'Kamar ' + x.s.kamar.nomor, x.ket)), maks = 30;
  return a.slice(0, maks).map(x => `<button type="button" class="kwt-baris" ${aksi('kuitansi', { id: x.id, dari: 'riwayat' })}>${avatar(x.s.penghuni.nama, 'kecil')}<span><b>${esc(x.s.penghuni.nama)}</b><small>Kamar ${esc(x.s.kamar.nomor)}${banyakKos ? ', ' + esc(S.tampil.Properti.get(x.s.kamar.id_properti).nama) : ''} · ${x.ket} · ${tgl(x.tanggal)}</small></span><b>${rp(x.jumlah)}</b>${ikon('arrow-right', 16)}</button>`).join('')
    + (a.length > maks ? `<p class="redup tengah">${a.length - maks} lagi. Ketik nama atau kamar untuk mencari.</p>` : a.length ? '' : S.cariKwt ? kosong('search', 'Kuitansi tidak ditemukan.', 'Coba nama atau nomor kamar lain.') : kosong('receipt', 'Belum ada kuitansi.', 'Kuitansi muncul setelah pembayaran dicatat.'));
}
AKSI.riwayatKuitansi = ({ lanjut } = {}) => {
  if (!lanjut) S.cariKwt = '';
  modal('Riwayat Kuitansi', `<div class="cari-orang"><label class="cari"><span class="sr">Cari nama atau kamar</span>${ikon('search', 18)}<input type="search" value="${esc(S.cariKwt)}" placeholder="Cari nama atau kamar" data-u="cariKuitansi" autocomplete="off"></label></div><div class="daftar-kwt">${isiRiwayatKuitansi()}</div>`, { ket: `Transaksi terakhir di ${namaKos()}, terbaru di atas.`, lebar: 640 });
};
UBAH.cariKuitansi = e => { S.cariKwt = e.value; elModal().querySelector('.daftar-kwt').innerHTML = isiRiwayatKuitansi(); };
async function unduhKwt(id, fn) {
  try { const k = kuitansiDari(id); await fn('Kuitansi-' + k.no, await kanvasKuitansi(k)); } catch (e) { console.error(e); tutupModal(); toast('Kuitansi gagal dibuat. Coba lagi.', 'gagal'); }
}
AKSI.unduhKuitansi = ({ id }) => unduhKwt(id, pdfKuitansi);
AKSI.unduhGambarKuitansi = ({ id }) => unduhKwt(id, async (nama, c) => simpanBerkas(nama + '.png', [await jadiBlob(c, 'image/png')], 'image/png'));
