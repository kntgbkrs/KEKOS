/* Halaman: Properti, Pengeluaran, Laporan, Tugas, Staf & Log, Pengaturan. */

// ---------- Properti (Owner) ----------
HALAMAN.properti = () => {
  const semua = semuaTabel('Properti').sort((a, b) => (a.status > b.status ? 1 : -1) || a.nama.localeCompare(b.nama));
  const huni = new Set(semuaTabel('Sewa').filter(s => s.status === 'Aktif' && s.mulai <= hariIni()).map(s => s.id_kamar));
  return kepala('Properti', 'Kelola bangunan kos yang terdaftar di KEKOS.', tombol('Tambah Properti', 'properti', { jenis: 'utama', ikon: 'plus' }))
    + (semua.length ? `<div class="grid-properti">${semua.map(p => {
      const k = semuaTabel('Kamar').filter(x => x.id_properti === p.id), isi = k.filter(x => huni.has(x.id)).length, pakai = k.filter(x => x.kondisi !== 'Nonaktif').length, baik = k.filter(x => x.kondisi === 'Baik' && !huni.has(x.id)).length, rusak = k.filter(x => x.kondisi === 'Perbaikan').length, persen = pakai ? Math.round(isi / pakai * 100) : 0;
      return `<article class="kartu properti ${p.status === 'Nonaktif' ? 'redam' : ''}"><header><span class="lingkar">${ikon('building-2')}</span><div><h2>${esc(p.nama)} ${pil(p.status)}</h2><p>${esc(p.alamat)}</p></div>${tombol('Ubah', 'properti', { data: { id: p.id }, jenis: 'kecil' })}</header><div class="maju-label"><b>${isi} dari ${pakai} terisi</b><span>${persen}%</span></div><div class="maju"><i style="width:${persen}%"></i></div><p>${p.status === 'Nonaktif' ? 'Tidak ikut dihitung di dashboard dan laporan' : k.length ? `${baik} kamar kosong${rusak ? ` · ${rusak} kamar dalam perbaikan` : ''}` : 'Belum ada kamar'}</p></article>`;
    }).join('')}</div>` : `<div class="kartu">${kosong('building-2', 'Belum ada properti.', 'Tambah bangunan kos pertama. Setelah itu tambah kamarnya.', tombol('Tambah Properti', 'properti', { jenis: 'utama', ikon: 'plus' }))}</div>`);
};
AKSI.properti = ({ id }) => {
  const p = id ? S.tampil.Properti.get(id) : {};
  modal(id ? 'Ubah Properti' : 'Tambah Properti', `<form data-f="properti" novalidate><input type="hidden" name="id" value="${id || idBaru('P')}">${medan('nama', 'Nama Properti', { nilai: p.nama, contoh: 'Contoh: Kos Cempaka', attr: 'autofocus' })}${medan('alamat', 'Alamat', { nilai: p.alamat, contoh: 'Jl. Cempaka Putih No. 22, Jakarta Pusat' })}${medan('status', 'Status', { opsi: ['Aktif', 'Nonaktif'], nilai: p.status || 'Aktif' })}${kaki('Simpan')}</form>`);
};
FORM.properti = (v, f) => {
  if (!v.nama) return galatForm(f, 'Nama properti wajib diisi.', 'nama'); if (!v.alamat) return galatForm(f, 'Alamat wajib diisi.', 'alamat');
  if (semuaTabel('Properti').some(p => p.id !== v.id && p.nama.toLowerCase() === v.nama.toLowerCase())) return galatForm(f, 'Nama properti sudah dipakai.', 'nama');
  if (v.status === 'Nonaktif' && semuaTabel('Sewa').some(s => s.status === 'Aktif' && S.tampil.Kamar.get(s.id_kamar)?.id_properti === v.id)) return galatForm(f, 'Masih ada sewa aktif di kos ini. Tutup sewanya dulu.', 'status');
  simpanCepat('simpanProperti', v, { Properti: { ubah: [v] } }, 'Properti tersimpan.');
};

// ---------- Pengeluaran ----------
const KATEGORI = { Listrik: 'zap', Air: 'droplet', Internet: 'wifi', Gaji: 'users', Perbaikan: 'wrench', Kebersihan: 'brush', Pajak: 'landmark', Lainnya: 'tag' };
const WARNA_BAGIAN = ['#D9480F', '#2B0A00', '#F4A300', '#7A1F0B', '#A8806E'];
HALAMAN.pengeluaran = () => {
  const d = D(), u = ui('biaya', { periode: d.bulan, saring: '' }), lalu = tambahBulan(u.periode + '-01', -1).slice(0, 7);
  const bulan = [...new Set([d.bulan, ...Object.keys(d.keluar)])].sort().reverse(), ini = d.biaya.filter(b => b.tanggal.startsWith(u.periode)), total = d.keluar[u.periode] || 0;
  const hasil = ini.filter(b => (!u.saring || b.kategori === u.saring) && cocok(u.cari, b.catatan, b.kategori));
  const per = Object.entries(ini.reduce((o, b) => ({ ...o, [b.kategori]: (o[b.kategori] || 0) + b.jumlah }), {})).sort((a, b) => b[1] - a[1]);
  const bagian = per.length > 5 ? [...per.slice(0, 4), ['Lain-lain', jumlahkan(per.slice(4), x => x[1])]] : per, b6 = bulanMundur(6, u.periode);
  const tambah = tombol('Catat Pengeluaran', 'biaya', { jenis: 'utama', ikon: 'plus' });
  return kepala('Pengeluaran', `Catat biaya operasional ${namaKos()} setiap bulan.`, tambah)
    + (total ? `<div class="stat-baris tiga"><article class="kartu stat ringan sisi"><h2>Total ${periode(u.periode)}</h2><span class="lingkar">${ikon('wallet')}</span><div><strong>${rpBesar(total)}</strong><p>${banding(total, d.keluar[lalu], lalu) || 'bulan pertama'}</p></div><div class="mini-kecil" aria-hidden="true">${b6.map((p, i) => `<i class="${i === 5 ? 'kini' : ''}" style="height:${Math.max(6, (d.keluar[p] || 0) / Math.max(1, ...b6.map(x => d.keluar[x] || 0)) * 100)}%"></i>`).join('')}</div></article>
      <article class="kartu stat ringan"><h2>Kategori Terbesar</h2><span class="lingkar krem">${ikon(KATEGORI[per[0][0]])}</span><div><strong class="sedang">${esc(per[0][0])}</strong><p class="oranye">${rp(per[0][1])}</p></div></article>
      <article class="kartu stat ringan"><h2>Porsi Kategori</h2><small class="sudut">${periode(u.periode)}</small><div><div class="porsi" aria-hidden="true">${bagian.map((x, i) => `<i style="width:${x[1] / total * 100}%;background:${WARNA_BAGIAN[i]}"></i>`).join('')}</div><p class="porsi-ket">${bagian.map((x, i) => `<span><i style="background:${WARNA_BAGIAN[i]}"></i>${esc(x[0])} ${Math.round(x[1] / total * 100)}%</span>`).join('')}</p></div></article></div>` : '')
    + `<div class="alat"><div class="saring-baris">${pilihan('periode-biaya', 'calendar', u.periode, bulan.map(p => [p, periode(p)]), 'Bulan')}${pilihan('saring-biaya', 'tag', u.saring, [['', 'Semua Kategori'], ...Object.keys(KATEGORI).map(k => [k, k])], 'Kategori')}</div>${cari('cari-biaya', u.cari, 'Cari catatan pengeluaran')}</div>`
    + (hasil.length ? `<div class="kartu tabel"><table><thead><tr><th>Tanggal</th><th>Kategori</th><th>Catatan</th><th class="ka">Jumlah</th><th class="ka">Aksi</th></tr></thead><tbody>${hasil.map(b => `<tr><td class="utama">${tgl(b.tanggal)}</td><td data-l="Kategori"><span class="orang"><span class="lingkar krem kecil">${ikon(KATEGORI[b.kategori] || 'tag', 16)}</span>${esc(b.kategori)}</span></td><td data-l="Catatan" class="redup">${esc(b.catatan || '-')}</td><td data-l="Jumlah" class="ka"><b>${rp(b.jumlah)}</b></td><td class="ka aksi"><span>${b.link_nota ? bulat('Lihat nota', 'paperclip', 'lihatBerkas', { jenis: 'nota', id: b.id }) : ''}${izin('pengeluaran') ? tombol('Ubah', 'biaya', { data: { id: b.id }, jenis: 'kecil' }) : ''}${owner() ? bulat('Hapus pengeluaran', 'trash-2', 'hapusBiaya', { id: b.id }, 'marun') : ''}</span></td></tr>`).join('')}</tbody></table></div>`
      : `<div class="kartu">${ini.length ? kosong('search', 'Pengeluaran tidak ditemukan.', 'Coba kata kunci atau kategori lain.') : kosong('wallet', u.periode === d.bulan ? 'Belum ada pengeluaran bulan ini.' : 'Tidak ada pengeluaran di bulan ini.', 'Catat biaya listrik, internet, gaji, atau perbaikan agar laporan untung rugi tetap akurat.', tambah)}</div>`);
};
AKSI.biaya = ({ id }) => {
  if (!adaKos()) return;
  const b = id ? S.tampil.Pengeluaran.get(id) : { tanggal: hariIni(), kategori: 'Listrik' };
  modal(id ? 'Ubah Pengeluaran' : 'Catat Pengeluaran', `<form data-f="biaya" novalidate><input type="hidden" name="id" value="${id || idBaru('E')}">${medanProperti(b.id_properti)}<div class="dua">${medan('tanggal', 'Tanggal', { tipe: 'date', nilai: b.tanggal, attr: `max="${hariIni()}"` })}${medan('kategori', 'Kategori', { opsi: Object.keys(KATEGORI), nilai: b.kategori })}</div>${medan('jumlah', 'Jumlah', { tipe: 'uang', nilai: b.jumlah, contoh: '350.000', attr: 'autofocus' })}${medan('catatan', 'Catatan', { nilai: b.catatan, contoh: 'Contoh: Perbaikan kran kamar 104', wajib: false })}<div class="medan"><div class="label"><span>Upload Nota (Opsional)</span></div>${unggahan('nota', b.link_nota ? 'Ganti foto struk atau nota' : 'Unggah foto struk atau nota', 'JPG, PNG, atau PDF maks. 5 MB', 'paperclip')}</div>${kaki('Simpan Pengeluaran')}</form>`, { lebar: 540 });
};
FORM.biaya = (v, f) => {
  if (!v.tanggal || v.tanggal > hariIni()) return galatForm(f, 'Tanggal tidak boleh lewat dari hari ini.', 'tanggal'); if (!v.jumlah) return galatForm(f, 'Jumlah wajib diisi.', 'jumlah');
  const { nota, ...data } = v, lama = S.tampil.Pengeluaran.get(v.id);
  ui('biaya').periode = v.tanggal.slice(0, 7);
  simpanCepat('simpanPengeluaran', data, { Pengeluaran: { ubah: [{ link_nota: lama?.link_nota || 0, ...data }] } }, 'Pengeluaran tersimpan.', undefined, () => unggah('nota', v.id, nota));
};
AKSI.hapusBiaya = ({ id }) => { const b = S.tampil.Pengeluaran.get(id); yakin({ judul: 'Hapus pengeluaran ini?', ket: 'Laporan untung rugi akan dihitung ulang dan aksi dicatat di Log.', rincian: `<div class="rincian-yakin"><div><b>${esc(b.catatan || b.kategori)}</b><small>${tgl(b.tanggal)} · ${esc(b.kategori)}</small></div><b>${rp(b.jumlah)}</b></div>`, jalan: () => simpanCepat('hapusPengeluaran', { id }, { Pengeluaran: { hapus: [id] } }, 'Pengeluaran dihapus.') }); };

// ---------- Laporan ----------
const TAB_LAPORAN = [['ur', 'Untung Rugi'], ['hunian', 'Hunian'], ['tunggakan', 'Tunggakan'], ['transaksi', 'Transaksi']];
/** Rentang sampai 31 hari dirinci per hari, lebih panjang per bulan. Bulan di ujung bisa terpotong. */
function titikLaporan(a, b) {
  const d = D(), perHari = selisih(a, b) < 31, m = {}, k = {}, kunci = t => (perHari ? t : t.slice(0, 7)), dalam = x => x.tanggal >= a && x.tanggal <= b;
  d.uang.filter(dalam).forEach(x => { const t = kunci(x.tanggal); m[t] = (m[t] || 0) + x.jumlah; });
  d.biaya.filter(dalam).forEach(x => { const t = kunci(x.tanggal); k[t] = (k[t] || 0) + x.jumlah; });
  const out = [];
  for (let t = a; t <= b; t = perHari ? tambahHari(t, 1) : tambahBulan(awalBulan(t), 1)) {
    const akhir = perHari ? t : akhirBulan(t) < b ? akhirBulan(t) : b, p = kunci(t), utuh = perHari || (t.endsWith('-01') && (akhir === akhirBulan(t) || akhir === d.hari));
    out.push({ p, akhir, nama: perHari ? tgl(t) : utuh ? periodePanjang(p) : `${Number(t.slice(8))}–${Number(akhir.slice(8))} ${periodePanjang(p)}`, m: m[p] || 0, k: k[p] || 0 });
  }
  return { perHari, titik: out };
}
const uiLaporan = () => ui('laporan', { tab: 'ur', dari: hariIni().slice(0, 4) + '-01-01', sampai: hariIni(), jenis: '', kategori: '' });
/** Tombol rentang: panah kiri dan kanan untuk pindah periode, tengahnya membuka kalender. */
function alatRentang(u) {
  const nama = namaCepat(u.dari, u.sampai), panah = (arah, i, label) => `<button type="button" class="bulat" aria-label="${label}" data-tip="${label}" ${aksi('geserRentang', { arah })} ${rentangSebelah(u.dari, u.sampai, arah) ? '' : 'disabled'}>${ikon(i, 18)}</button>`;
  return `<div class="rentang">${panah(-1, 'chevron-left', 'Periode sebelumnya')}<button type="button" class="rentang-pilih" id="rentang-laporan" aria-haspopup="dialog" ${aksi('pilihRentang')}>${ikon('calendar', 18)}<span>${nama ? `<b>${nama}</b>` : ''}<small>${teksRentang(u.dari, u.sampai)}</small></span>${ikon('chevron-down', 16)}</button>${panah(1, 'chevron-right', 'Periode berikutnya')}</div>`;
}
const pakaiRentang = (dari, sampai) => { Object.assign(uiLaporan(), { dari, sampai }); gambar(); };
AKSI.pilihRentang = (_, el) => { if (tutupKalender(true)) return; const u = uiLaporan(); bukaKalender(el, u.dari, u.sampai, pakaiRentang); };
AKSI.geserRentang = ({ arah }) => { const u = uiLaporan(), r = rentangSebelah(u.dari, u.sampai, Number(arah)); if (r) pakaiRentang(...r); document.querySelector(`.rentang [data-arah="${arah}"]`)?.focus({ preventScroll: true }); };
function transaksi(u) {
  const d = D();
  return [...d.uang.map(b => ({ tanggal: b.tanggal, jenis: 'Masuk', kategori: 'Sewa Kamar', ket: `${b.t.penghuni.nama} · Kamar ${b.t.kamar.nomor} (${b.metode})`, n: b.jumlah })), ...d.biaya.map(b => ({ tanggal: b.tanggal, jenis: 'Keluar', kategori: b.kategori, ket: b.catatan || b.kategori, n: -b.jumlah }))]
    .filter(x => x.tanggal >= u.dari && x.tanggal <= u.sampai && (!u.jenis || x.jenis === u.jenis) && (!u.kategori || x.kategori === u.kategori) && cocok(u.cari, x.ket, x.kategori)).sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));
}
/** Isi laporan dalam bentuk tabel, dipakai layar, Excel, dan PDF sekaligus supaya angkanya selalu sama. */
function isiLaporan() {
  const d = D(), u = uiLaporan(), judulR = teksRentang(u.dari, u.sampai), { perHari, titik: R } = titikLaporan(u.dari, u.sampai), kolomWaktu = perHari ? 'Tanggal' : 'Bulan';
  if (u.tab === 'ur') {
    const b = R.filter(x => !perHari || x.m || x.k).reverse().map(x => [x.nama, x.m, x.k, x.m - x.k]), t = [1, 2, 3].map(i => jumlahkan(b, x => x[i]));
    return { u, R, nama: 'Untung Rugi', ket: judulR, kolom: [kolomWaktu, 'Pemasukan', 'Pengeluaran', 'Untung Bersih'], tipe: ['t', 'rp', 'rp', 'rp'], baris: b, total: ['Total', ...t], angka: [['Total Pemasukan', t[0]], ['Total Pengeluaran', t[1]], ['Untung Bersih', t[2]]] };
  }
  if (u.tab === 'hunian') { const H = R.map(x => ({ p: x.p, nama: x.nama, ...hunianPada(x.akhir) })); return { u, R: H, nama: 'Hunian Kamar', ket: judulR, kolom: [kolomWaktu, 'Kamar Terisi', 'Total Kamar', 'Persentase'], tipe: ['t', 'n', 'n', 'p'], baris: H.slice().reverse().map(h => [h.nama, h.terisi, h.total, h.persen]) }; }
  if (u.tab === 'tunggakan') return { u, R, nama: 'Tunggakan', ket: 'Per ' + tgl(d.hari), kolom: ['Penghuni', 'Kamar', 'Periode', 'Sisa Tagihan', 'Telat (hari)'], tipe: ['t', 't', 't', 'rp', 'n'], baris: d.telat.slice().sort((a, b) => b.telat - a.telat).map(t => [t.penghuni.nama, t.kamar.nomor, periode(t.periode), t.sisa, t.telat]), total: ['Total', '', '', jumlahkan(d.telat, t => t.sisa), ''] };
  const T = transaksi(u), m = jumlahkan(T, x => Math.max(0, x.n)), k = jumlahkan(T, x => Math.max(0, -x.n));
  return { u, R, T, masuk: m, keluar: k, nama: 'Transaksi', ket: judulR + (u.jenis ? ' · ' + u.jenis : '') + (u.kategori ? ' · ' + u.kategori : '') + (u.cari ? ` · "${u.cari}"` : ''), kolom: ['Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Masuk', 'Keluar'], tipe: ['t', 't', 't', 't', 'rp', 'rp'], baris: T.map(x => [tgl(x.tanggal), x.jenis, x.kategori, x.ket, x.n > 0 ? x.n : '', x.n < 0 ? -x.n : '']), total: ['Total', '', '', '', m, k] };
}
HALAMAN.laporan = () => {
  if (!izin('laporan')) return tanpaAkses();
  const d = D(), L = isiLaporan(), u = L.u; let isi, alat = '';
  const kotak = (h, b, k = '') => `<div class="kartu tabel di-gelap ${k}"><table><thead>${h}</thead><tbody>${b}</tbody></table></div>`;
  if (u.tab !== 'tunggakan') alat = `<div class="alat">${alatRentang(u)}</div>`;
  if (u.tab === 'ur') isi = `<div class="angka-gelap">${L.angka.map(x => `<div><small>${x[0]}</small><b>${rpBesar(x[1])}</b></div>`).join('')}</div><div class="kotak-gelap"><header><h2>Grafik Untung Rugi</h2>${legenda()}</header>${grafik('untungRugi', L.R)}</div>`
    + (!L.baris.length ? `<div class="kartu">${kosong('search', 'Tidak ada transaksi.', 'Tidak ada uang masuk atau keluar di rentang ini. Coba tanggal lain.')}</div>` : kotak(`<tr><th>${L.kolom[0]}</th><th class="ka">Pemasukan</th><th class="ka">Pengeluaran</th><th class="ka">Untung Bersih</th></tr>`, L.baris.map(b => `<tr><td class="utama">${b[0]}</td><td data-l="Pemasukan" class="ka">${rp(b[1])}</td><td data-l="Pengeluaran" class="ka">${rp(b[2])}</td><td data-l="Untung Bersih" class="ka ${b[3] < 0 ? 'merah' : 'hijau'}"><b>${rp(b[3])}</b></td></tr>`).join('')));
  if (u.tab === 'hunian') { const h = L.R[L.R.length - 1]; isi = `<div class="kotak-gelap"><header><h2>Tingkat Hunian Kamar</h2><span class="amber">${tgl(u.sampai)}: ${h.persen}% (${h.terisi}/${h.total})</span></header>${grafik('hunian', L.R)}</div>` + kotak(`<tr><th>${L.kolom[0]}</th><th class="ka">Kamar Terisi</th><th class="ka">Total Kamar</th><th class="ka">Persentase</th></tr>`, L.baris.map(b => `<tr><td class="utama">${b[0]}</td><td data-l="Kamar Terisi" class="ka">${b[1]}</td><td data-l="Total Kamar" class="ka">${b[2]}</td><td data-l="Persentase" class="ka"><b>${b[3]}%</b></td></tr>`).join('')) + `<p class="kaki-ket">${L.kolom[0] === 'Bulan' ? 'Dihitung di akhir tiap bulan. ' : ''}Total kamar memakai jumlah kamar saat ini.</p>`; }
  if (u.tab === 'tunggakan') {
    const t = d.telat.slice().sort((a, b) => b.telat - a.telat);
    isi = t.length ? `<div class="judul-gelap"><h2>Daftar Tunggakan Aktif</h2><div><small>Total Tunggakan</small><b>${rpBesar(L.total[3])}</b></div></div>` + kotak('<tr><th>Penghuni</th><th>Kamar</th><th>Periode</th><th class="ka">Sisa Tagihan</th><th>Keterlambatan</th><th class="ka">Aksi</th></tr>', t.map(x => `<tr><td class="utama"><span class="orang">${avatar(x.penghuni.nama, 'kecil')}<b>${esc(x.penghuni.nama)}</b></span></td><td data-l="Kamar">${esc(x.kamar.nomor)}</td><td data-l="Periode">${periode(x.periode)}</td><td data-l="Sisa Tagihan" class="ka merah"><b>${rp(x.sisa)}</b></td><td data-l="Keterlambatan">${pil('Terlambat', x.telat + ' hari')}</td><td class="ka aksi"><a class="tbl kecil" href="${esc(waTagihan(x))}" target="_blank" rel="noopener">${ikon('message-circle', 18)}<span>WhatsApp</span></a></td></tr>`).join(''))
      : `<div class="kartu">${kosong('shield-check', 'Tidak ada tunggakan. Semua tagihan aman.', 'Seluruh penghuni membayar tepat waktu.', '', true)}</div>`;
  }
  if (u.tab === 'transaksi') {
    const tampil = L.T.slice(0, 200);
    isi = `<div class="alat gelap"><div class="saring-baris">${pilihan('jenis-trx', 'arrow-down-left', u.jenis, [['', 'Jenis: Semua'], ['Masuk', 'Masuk'], ['Keluar', 'Keluar']], 'Jenis')}${pilihan('kategori-trx', 'tag', u.kategori, [['', 'Kategori: Semua'], ['Sewa Kamar', 'Sewa Kamar'], ...Object.keys(KATEGORI).map(k => [k, k])], 'Kategori')}</div>${cari('cari-trx', u.cari, 'Cari transaksi')}</div>`
      + (L.T.length ? kotak('<tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Keterangan</th><th class="ka">Nominal</th></tr>', tampil.map(x => `<tr><td class="utama">${tgl(x.tanggal)}</td><td data-l="Jenis">${pil(x.jenis)}</td><td data-l="Kategori">${esc(x.kategori)}</td><td data-l="Keterangan" class="redup">${esc(x.ket)}</td><td data-l="Nominal" class="ka ${x.n < 0 ? 'merah' : 'hijau'}"><b>${x.n < 0 ? '−' : '+'}${rp(Math.abs(x.n))}</b></td></tr>`).join('') + `<tr class="total"><td class="utama" colspan="3"><b>Total ${L.T.length} transaksi</b></td><td class="ka hijau" data-l="Masuk"><b><span class="lebar-saja">Masuk </span>${rp(L.masuk)}</b></td><td class="ka merah" data-l="Keluar"><b><span class="lebar-saja">Keluar </span>${rp(L.keluar)}</b></td></tr>`) + (L.T.length > tampil.length ? `<p class="kaki-ket">${L.T.length - tampil.length} transaksi lagi. Persempit tanggalnya, atau unduh Excel untuk melihat semua.</p>` : '') : `<div class="kartu">${kosong('search', 'Tidak ada transaksi.', 'Coba tanggal atau filter lain.')}</div>`);
  }
  return kepala('Laporan', 'Ringkasan keuangan, hunian, tunggakan, dan transaksi.', tombol('Unduh Excel', 'unduhExcel', { ikon: 'file-spreadsheet', jenis: 'ikon-hijau' }) + tombol('Unduh PDF', 'unduhPdf', { ikon: 'file-text', jenis: 'ikon-oranye' }))
    + alat + `<section class="panel"><div class="takik">${tab('laporan', u.tab, TAB_LAPORAN)}</div><div class="panel-isi">${isi}</div></section>`;
};
const namaLaporan = L => `KEKOS ${L.nama} ${L.ket}`.replace(/[^\w –-]/g, '').replace(/\s+/g, '-');
AKSI.unduhExcel = () => { const L = isiLaporan(); unduhXlsx(namaLaporan(L), L, [atur('nama_usaha'), `Laporan ${L.nama} · ${namaKos()}`, L.ket]); toast('Excel terunduh.'); };
AKSI.unduhPdf = () => { const L = isiLaporan(); pdfLaporan(namaLaporan(L), L, atur('nama_usaha'), namaKos()); toast('PDF terunduh.'); };

// ---------- Tugas ----------
const urutTugas = (a, b) => ((a.status === 'Selesai') - (b.status === 'Selesai')) || (a.tenggat < b.tenggat ? -1 : a.tenggat > b.tenggat ? 1 : 0);
const pilTugas = g => (g.status === 'Selesai' ? pil('Selesai') : g.tenggat < hariIni() ? pil('Lewat tenggat') : g.tenggat === hariIni() ? pil('Hari ini') : pil('Belum'));
HALAMAN.tugas = () => {
  const u = ui('tugas', { tab: 'belum', saring: '' }), semua = semuaTabel('Tugas').filter(g => owner() || g.id_staf === S.saya.id).sort(urutTugas), belum = semua.filter(g => g.status !== 'Selesai');
  if (!owner()) {
    return kepala('Tugas Saya', belum.length ? `${belum.length} tugas perlu diselesaikan.` : 'Tidak ada tugas yang tertunda.', '')
      + (belum.length ? `<div class="daftar-tugas">${belum.map(g => `<article class="kartu tugas ${g.tenggat < hariIni() ? 'siap' : ''}"><div><p>${pilTugas(g)} <small>Tenggat: ${tgl(g.tenggat)}</small></p><h2>${esc(g.judul)}</h2></div>${tombol('Tandai Selesai', 'selesaiTugas', { data: { id: g.id }, jenis: 'utama', ikon: 'check' })}</article>`).join('')}</div>` : `<div class="kartu">${kosong('circle-check', 'Semua tugas selesai.', 'Tugas baru dari pemilik akan muncul di sini.', '', true)}</div>`);
  }
  const staf = semuaTabel('Pengguna').filter(p => p.status !== 'Nonaktif'), hasil = (u.tab === 'belum' ? belum : u.tab === 'selesai' ? semua.filter(g => g.status === 'Selesai') : semua).filter(g => !u.saring || g.id_staf === u.saring);
  return kepala('Tugas', 'Kelola tugas operasional staf.', tombol('Buat Tugas', 'tugas', { jenis: 'utama', ikon: 'plus' }))
    + `<div class="alat">${tab('tugas', u.tab, [['belum', 'Belum Selesai', belum.length], ['selesai', 'Selesai', semua.length - belum.length], ['semua', 'Semua', semua.length]])}${pilihan('saring-tugas', 'users', u.saring, [['', 'Semua staf'], ...staf.map(p => [p.id, p.nama])], 'Staf')}</div>`
    + (hasil.length ? `<div class="kartu tabel"><table><thead><tr><th>Tugas</th><th>Staf</th><th>Tenggat</th><th>Status</th><th class="ka">Aksi</th></tr></thead><tbody>${hasil.map(g => `<tr class="${g.status === 'Selesai' ? 'beres' : ''}"><td class="utama"><b>${esc(g.judul)}</b></td><td data-l="Staf"><span class="orang">${avatar(namaPengguna(g.id_staf), 'kecil')}${esc(namaPengguna(g.id_staf))}</span></td><td data-l="Tenggat">${tgl(g.tenggat)}</td><td data-l="Status">${pilTugas(g)}</td><td class="ka aksi"><span>${bulat(g.status === 'Selesai' ? 'Buka lagi' : 'Tandai selesai', g.status === 'Selesai' ? 'refresh-cw' : 'check', 'selesaiTugas', { id: g.id })}${tombol('Ubah', 'tugas', { data: { id: g.id }, jenis: 'kecil' })}${bulat('Hapus tugas', 'trash-2', 'hapusTugas', { id: g.id }, 'marun')}</span></td></tr>`).join('')}</tbody></table></div>`
      : `<div class="kartu">${semua.length && u.tab === 'belum' && !u.saring ? kosong('circle-check', 'Semua tugas selesai.', 'Tidak ada tugas yang tertunda saat ini.', '', true) : kosong('clipboard-check', 'Belum ada tugas.', 'Buat tugas dan pilih staf yang mengerjakannya.')}</div>`);
};
AKSI.tugas = ({ id }) => {
  const g = id ? S.tampil.Tugas.get(id) : { tenggat: tambahHari(hariIni(), 2) }, staf = semuaTabel('Pengguna').filter(p => p.status !== 'Nonaktif' || p.id === g.id_staf).sort((a, b) => (a.peran === 'Owner') - (b.peran === 'Owner'));
  modal(id ? 'Ubah Tugas' : 'Buat Tugas', `<form data-f="tugas" novalidate><input type="hidden" name="id" value="${id || idBaru('G')}">${medan('judul', 'Judul', { nilai: g.judul, contoh: 'Contoh: Cek meteran listrik lantai 2', attr: 'maxlength="120" autofocus' })}${medan('id_staf', 'Staf', { opsi: staf.map(p => [p.id, `${p.nama} (${p.peran === 'Owner' ? 'Owner' : p.id_properti === 'SEMUA' ? 'Semua properti' : S.tampil.Properti.get(p.id_properti)?.nama || '-'})`]), nilai: g.id_staf })}${medan('tenggat', 'Tenggat', { tipe: 'date', nilai: g.tenggat })}${kaki('Simpan Tugas')}</form>`, { lebar: 480 });
};
FORM.tugas = (v, f) => { if (!v.judul) return galatForm(f, 'Judul wajib diisi.', 'judul'); if (!v.tenggat) return galatForm(f, 'Tenggat wajib diisi.', 'tenggat'); simpanCepat('simpanTugas', v, { Tugas: { ubah: [{ status: S.tampil.Tugas.get(v.id)?.status || 'Belum', ...v }] } }, 'Tugas tersimpan.'); };
AKSI.selesaiTugas = ({ id }) => { const g = S.tampil.Tugas.get(id), batal = g.status === 'Selesai'; simpanCepat('selesaiTugas', { id, batal }, { Tugas: { ubah: [{ id, status: batal ? 'Belum' : 'Selesai' }] } }, batal ? 'Tugas dibuka lagi.' : 'Tugas selesai.', batal ? undefined : ['Urungkan', () => AKSI.selesaiTugas({ id })]); };
AKSI.hapusTugas = ({ id }) => { const g = S.tampil.Tugas.get(id); yakin({ judul: 'Hapus tugas ini?', ket: 'Tugas hilang dari daftar staf.', rincian: `<div class="rincian-yakin"><div><b>${esc(g.judul)}</b><small>${esc(namaPengguna(g.id_staf))} · ${tgl(g.tenggat)}</small></div></div>`, jalan: () => simpanCepat('hapusTugas', { id }, { Tugas: { hapus: [id] } }, 'Tugas dihapus.') }); };

// ---------- Staf & Log (Owner) ----------
HALAMAN.staf = () => {
  if (!owner()) return tanpaAkses();
  const u = ui('staf', { tab: 'staf', pengguna: '', aksi: '', tanggal: '' }), staf = semuaTabel('Pengguna').filter(p => p.peran === 'Staf').sort((a, b) => (a.status === 'Nonaktif') - (b.status === 'Nonaktif') || a.nama.localeCompare(b.nama));
  let isi;
  if (u.tab === 'staf') {
    isi = staf.length ? `<div class="daftar-staf">${staf.map(p => `<article class="kartu staf ${p.status === 'Nonaktif' ? 'redam' : ''}">${avatar(p.nama, 'besar')}<div><h2>${esc(p.nama)} ${pil(p.status, p.status === 'Wajib Ganti Sandi' ? 'Belum masuk' : '')}</h2><p>${esc(p.email)} · ${esc(p.id_properti === 'SEMUA' ? 'Semua properti' : S.tampil.Properti.get(p.id_properti)?.nama || '-')}</p><p class="izin">${p.izin ? p.izin.split(',').map(i => `<span class="pil krem">${i === 'pengeluaran' ? 'Pengeluaran' : 'Laporan'}</span>`).join('') : '<small>Tanpa izin tambahan</small>'}</p></div><div class="staf-aksi">${tombol('Ubah', 'staf', { data: { id: p.id } })}${p.status === 'Nonaktif' ? tombol('Aktifkan', 'statusStaf', { data: { id: p.id, aktif: 1 } }) : tombol('Reset Sandi', 'resetStaf', { data: { id: p.id } }) + tombol('Nonaktifkan', 'statusStaf', { data: { id: p.id }, jenis: 'garis-marun' })}</div></article>`).join('')}</div>` : `<div class="kartu">${kosong('user-plus', 'Belum ada staf.', 'Tambah staf dan atur apa saja yang boleh dibuka.', tombol('Tambah Staf', 'staf', { jenis: 'utama', ikon: 'user-plus' }))}</div>`;
  } else {
    const L = S.log?.baris;
    if (!S.log) muatLog();
    const nama = [...new Set((L || []).map(b => b[1]))].sort(), jenis = [...new Set((L || []).map(b => b[2]))].sort(), hasil = (L || []).filter(b => (!u.pengguna || b[1] === u.pengguna) && (!u.aksi || b[2] === u.aksi) && (!u.tanggal || b[0].startsWith(u.tanggal)));
    const nilai = v => (v === null ? '-' : typeof v === 'object' ? Object.entries(v).filter(([k, x]) => x !== '' && x !== null && !/^(id|link)/.test(k)).map(([k, x]) => `${k}: ${x}`).join(', ') : v);
    isi = `<div class="alat"><div class="saring-baris">${pilihan('log-pengguna', 'users', u.pengguna, [['', 'Semua pengguna'], ...nama.map(x => [x, x])], 'Pengguna')}${pilihan('log-aksi', 'tag', u.aksi, [['', 'Semua aksi'], ...jenis.map(x => [x, x])], 'Jenis aksi')}<label class="saring"><span class="sr">Tanggal</span>${ikon('calendar', 18)}<input type="date" id="log-tanggal" value="${u.tanggal}" max="${hariIni()}" data-u="saring"></label></div>${tombol('Segarkan', 'segarkanLog', { ikon: 'refresh-cw' })}</div>`
      + (!L ? '<div class="kartu"><div class="rangka" style="height:320px"></div></div>' : hasil.length ? `<div class="kartu tabel log"><table><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Target</th></tr></thead><tbody>${hasil.map((b, i) => { const ada = b[4] !== null || b[5] !== null, buka = ada && u.buka === b[0] + i; return `<tr class="${ada ? 'bisa' : ''} ${buka ? 'terbuka' : ''}" ${ada ? aksi('bukaLog', { k: b[0] + i }) : ''}><td class="utama">${ada ? `<button type="button" class="polos" aria-expanded="${buka}" ${aksi('bukaLog', { k: b[0] + i })}>${tgl(b[0])} ${b[0].slice(11)}</button>` : `${tgl(b[0])} ${b[0].slice(11)}`}</td><td data-l="Pengguna">${esc(b[1])}</td><td data-l="Aksi">${esc(b[2])}</td><td data-l="Target">${esc(b[3])}</td></tr>${buka ? `<tr class="log-nilai"><td colspan="4"><div><div><small>Nilai lama</small><b>${esc(nilai(b[4]))}</b></div><div class="baru"><small>Nilai baru</small><b>${esc(nilai(b[5]))}</b></div></div></td></tr>` : ''}`; }).join('')}</tbody></table></div>` : `<div class="kartu">${kosong('search', 'Tidak ada aktivitas.', 'Coba filter lain.')}</div>`)
      + (S.log?.sebelum ? `<div class="tengah">${tombol('Muat Lebih Lama', 'logLama')}</div>` : '');
  }
  return kepala('Staf & Log', 'Atur akses staf dan pantau riwayat aktivitas sistem.', u.tab === 'staf' ? tombol('Tambah Staf', 'staf', { jenis: 'utama', ikon: 'user-plus' }) : '') + `<div class="alat">${tab('staf', u.tab, [['staf', 'Staf'], ['log', 'Log Aktivitas']])}</div>` + isi;
};
async function muatLog(lama) {
  if (S.logJalan) return; S.logJalan = true;
  try { const { data } = await api('log', lama ? { sebelum: S.log.sebelum } : {}); S.log = { baris: lama ? [...S.log.baris, ...data.baris] : data.baris, sebelum: data.sebelum }; } catch (e) { S.log = S.log || { baris: [], sebelum: 0 }; toast(e.message, 'gagal'); } finally { S.logJalan = false; }
  gambar();
}
AKSI.segarkanLog = () => { S.log = null; gambar(); };
AKSI.logLama = () => muatLog(true);
AKSI.bukaLog = ({ k }) => { const u = ui('staf'); u.buka = u.buka === k ? '' : k; gambar(); };
AKSI.staf = ({ id }) => {
  const p = id ? S.tampil.Pengguna.get(id) : {}, i = String(p.izin || '').split(','), P = semuaTabel('Properti').filter(x => x.status === 'Aktif' || x.id === p.id_properti);
  modal(id ? 'Ubah Staf' : 'Tambah Staf', `<form data-f="staf" novalidate><input type="hidden" name="id" value="${id || idBaru('U')}">${medan('nama', 'Nama', { nilai: p.nama, contoh: 'Contoh: Dewi Lestari', attr: 'autofocus autocomplete="off"' })}${medan('email', 'Email', { tipe: 'email', nilai: p.email, contoh: 'nama@email.com', attr: 'autocomplete="off"' })}${medan('id_properti', 'Properti', { opsi: [...P.map(x => [x.id, x.nama]), ['SEMUA', 'Semua Properti']], nilai: p.id_properti })}${saklar('pengeluaran', 'Izin Pengeluaran', 'Dapat mencatat dan mengubah pengeluaran operasional.', i.includes('pengeluaran'))}${saklar('laporan', 'Izin Laporan', 'Dapat melihat laporan keuangan dan mengunduh Excel/PDF.', i.includes('laporan'))}${kaki('Simpan Staf')}</form>`);
};
FORM.staf = (v, f) => {
  if (!v.nama) return galatForm(f, 'Nama wajib diisi.', 'nama'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return galatForm(f, 'Email tidak valid.', 'email');
  return denganTombol(f, async () => { const r = await kirim('simpanStaf', { id: v.id, nama: v.nama, email: v.email, id_properti: v.id_properti, izin: { pengeluaran: v.pengeluaran, laporan: v.laporan } }); tutupModal(); S.log = null; if (r?.sandiSementara) tampilSandi(v.nama, v.email, r.sandiSementara); else toast('Staf tersimpan.'); });
};
/** Sandi sementara hanya tampil sekali. */
function tampilSandi(nama, email, sandi) {
  modal('Sandi sementara', `<form data-f="tutup0"><p class="ket">Berikan data ini kepada ${esc(nama)}. Sandi hanya tampil sekali dan wajib diganti saat pertama masuk.</p><div class="ringkas"><div><small>Email</small><b>${esc(email)}</b></div><div><small>Sandi sementara</small><b class="besar pilih-teks">${esc(sandi)}</b></div></div><div class="kaki">${tombol('Salin', 'salin', { data: { teks: `Email: ${email}\nSandi sementara: ${sandi}` } })}${tombol('Sudah Dicatat', '', { tipe: 'submit', jenis: 'utama' })}</div></form>`, { lebar: 480 });
}
FORM.tutup0 = () => tutupModal();
AKSI.salin = ({ teks }) => navigator.clipboard.writeText(teks).then(() => toast('Tersalin.'), () => toast('Tidak bisa menyalin. Catat manual.', 'gagal'));
AKSI.resetStaf = ({ id }) => { const p = S.tampil.Pengguna.get(id); yakin({ judul: `Reset sandi ${p.nama}?`, ket: 'Sandi lama langsung tidak berlaku dan staf harus masuk lagi.', teks: 'Reset Sandi', ikon: 'lock', jalan: f => denganTombol(f, async () => { const r = await kirim('resetSandiStaf', { id }); S.log = null; tampilSandi(p.nama, p.email, r.sandiSementara); }) }); };
AKSI.statusStaf = ({ id, aktif }) => {
  const p = S.tampil.Pengguna.get(id), jalan = () => { S.log = null; simpanCepat('statusStaf', { id, aktif: !!aktif }, { Pengguna: { ubah: [{ id, status: aktif ? 'Aktif' : 'Nonaktif' }] } }, aktif ? 'Akun diaktifkan.' : 'Akun dinonaktifkan.'); };
  if (aktif) return jalan();
  yakin({ judul: `Nonaktifkan ${p.nama}?`, ket: 'Staf ini langsung tidak bisa membuka KEKOS. Bisa diaktifkan lagi kapan saja.', teks: 'Nonaktifkan', ikon: 'lock', jalan });
};

// ---------- Pengaturan ----------
const formSandi = () => `<form data-f="sandi" novalidate class="kartu bagian" id="akun"><h2>Akun Saya</h2><p class="redup">${esc(S.saya.nama)} · ${esc(S.saya.email)}</p><input type="email" class="sr" value="${esc(S.saya.email)}" autocomplete="username" tabindex="-1" aria-hidden="true" readonly><div class="tiga-kolom">${medan('lama', 'Sandi Lama', { tipe: 'password', attr: 'autocomplete="current-password"' })}${medan('baru', 'Sandi Baru', { tipe: 'password', contoh: 'Minimal 8 karakter', attr: 'autocomplete="new-password"' })}${medan('ulang', 'Ulangi Sandi Baru', { tipe: 'password', contoh: 'Ulangi sandi baru', attr: 'autocomplete="new-password"' })}</div><div class="kaki">${tombol('Ganti Sandi', '', { tipe: 'submit' })}</div></form>`;
/** Tanda tangan milik akun ini. Muncul di kuitansi yang dicatatnya; milik Owner juga dipakai bila pencatatnya belum punya. */
function bagianTtd() {
  const ttd = S.tampil.Pengguna.get(S.saya.id)?.tanda_tangan, pilih = (isi, kelas) => `<label class="${kelas}"><input type="file" ${ttd ? 'class="sr"' : ''} accept="image/jpeg,image/png" data-u="unggahTtd">${isi}</label>`;
  return `<section class="kartu bagian" id="ttd"><h2>Tanda Tangan</h2><p class="redup">${owner() ? 'Otomatis muncul di kuitansi yang Anda catat, dan di kuitansi staf yang belum punya tanda tangan.' : 'Otomatis muncul di kuitansi yang Anda catat.'}</p>${ttd
    ? `<div class="ttd-kini"><figure><img src="${esc(ttd)}" alt="Tanda tangan ${esc(S.saya.nama)}"><figcaption>${esc(S.saya.nama)}</figcaption></figure><div>${pilih('<span>Ganti</span>', 'tbl')}${tombol('Hapus', 'hapusTtd', { jenis: 'garis-marun' })}</div></div>`
    : pilih(`<span class="lingkar kecil">${ikon('cloud-upload', 18)}</span><span><b>Pilih foto tanda tangan</b><small>JPG atau PNG. Tinta gelap di kertas putih polos.</small></span>`, 'unggah')}</section>`;
}
async function simpanTtd(gambar) { await kirim('simpanTandaTangan', { gambar }); const el = document.getElementById('ttd'); if (el) el.outerHTML = bagianTtd(); }
UBAH.unggahTtd = async e => {
  const f = e.files[0]; e.value = ''; if (!f) return;
  toast('Merapikan tanda tangan…');
  try { await simpanTtd(await rapikanTandaTangan(f)); toast('Tanda tangan tersimpan.'); } catch (x) { toast(x instanceof Galat ? x.message : 'Foto gagal diproses. Coba foto lain.', 'gagal'); }
};
AKSI.hapusTtd = () => yakin({ judul: 'Hapus tanda tangan?', ket: 'Kuitansi berikutnya tampil dengan ruang kosong untuk ditandatangani.', jalan: f => denganTombol(f, async () => { await simpanTtd(''); tutupModal(); toast('Tanda tangan dihapus.'); }) });
HALAMAN.pengaturan = () => {
  if (!owner()) return kepala('Pengaturan', 'Kelola tanda tangan dan keamanan akun Anda.') + `<div class="sempit atur-isi">${bagianTtd()}${formSandi()}</div>`;
  const a = atur, menu = [['usaha', 'Usaha'], ['tagihan', 'Tagihan & Pengingat'], ['pesan', 'Pesan WhatsApp'], ['ttd', 'Tanda Tangan'], ['akun', 'Akun Saya'], ['impor', 'Impor Data']];
  return kepala('Pengaturan', 'Atur profil usaha, tagihan, pengingat WhatsApp, dan akun Anda.')
    + `<div class="atur"><nav class="kartu atur-menu" aria-label="Bagian pengaturan">${menu.map(([v, t]) => `<button type="button" ${aksi('gulir', { ke: v })}>${t}</button>`).join('')}</nav><div class="atur-isi"><form data-f="atur" novalidate>
      <section class="kartu bagian" id="usaha"><h2>Usaha</h2><div class="dua">${medan('nama_usaha', 'Nama Usaha', { nilai: a('nama_usaha'), bantuan: 'Tampil di kuitansi dan laporan.' })}${medan('wa_admin', 'No. WhatsApp Admin', { tipe: 'tel', nilai: tampilHp(a('wa_admin')), contoh: '0812…', wajib: false, bantuan: 'Tampil di kuitansi.' })}</div></section>
      <section class="kartu bagian" id="tagihan"><h2>Tagihan & Pengingat</h2><div class="dua">${medan('hari_buat_tagihan', 'Terbit Tagihan', { tipe: 'number', nilai: a('hari_buat_tagihan'), akhiran: 'hari sebelum jatuh tempo', attr: 'min="0" max="28"' })}${medan('hari_pengingat_bayar', 'Pengingat Tagihan', { tipe: 'number', nilai: a('hari_pengingat_bayar'), akhiran: 'hari sebelum jatuh tempo', attr: 'min="0" max="28"' })}${medan('denda_nominal', 'Denda Keterlambatan', { tipe: 'uang', nilai: a('denda_nominal'), bantuan: 'Rp0 berarti tanpa denda. Dikenakan sekali per tagihan.' })}${medan('denda_toleransi', 'Toleransi Denda', { tipe: 'number', nilai: a('denda_toleransi'), akhiran: 'hari setelah jatuh tempo', attr: 'min="0" max="60"' })}${medan('hari_pengingat_sewa', 'Pengingat Sewa Berakhir', { tipe: 'number', nilai: a('hari_pengingat_sewa'), akhiran: 'hari sebelum berakhir', attr: 'min="0" max="180"' })}</div></section>
      <section class="kartu bagian" id="pesan"><h2>Pesan WhatsApp</h2>${medan('templat_wa', 'Isi pesan pengingat', { tipe: 'area', nilai: a('templat_wa'), attr: 'data-u="templat" maxlength="1000"' })}<div class="variabel">${['nama', 'kamar', 'periode', 'sisa', 'jatuh_tempo'].map(v => `<button type="button" class="chip-kecil" ${aksi('sisip', { v })}>{${v}}</button>`).join('')}</div><p class="label-kecil">Pratinjau Pesan</p><div class="gelembung" id="pratinjau">${esc(pratinjau(a('templat_wa')))}</div></section>
      <div class="simpan-bar"><span>Perubahan berlaku untuk seluruh pengingat otomatis.</span>${tombol('Batal', 'batalAtur')}${tombol('Simpan Pengaturan', '', { tipe: 'submit', jenis: 'utama' })}</div></form>
      ${bagianTtd()}
      ${formSandi()}
      <form data-f="impor" novalidate class="kartu bagian" id="impor"><h2>Impor Data</h2><p class="redup">Pindahkan data dari Google Sheets lain. Sumber hanya dibaca, dan aman dijalankan berulang: data yang sudah ada dilewati. Nama sheet harus Properti, Kamar, Penghuni, Sewa, Tagihan, Pembayaran, atau Pengeluaran.</p>${medan('sumber', 'Alamat Google Sheets', { contoh: 'https://docs.google.com/spreadsheets/d/…' })}${medan('id_properti', 'Properti tujuan bila tidak disebut di sumber', { opsi: semuaTabel('Properti').map(p => [p.id, p.nama]), nilai: S.prop })}<div id="hasil-impor"></div><div class="kaki">${tombol('Pindai Dulu', '', { tipe: 'submit', ikon: 'search' })}</div></form></div></div>`;
};
const pratinjau = t => { const c = D().telat[0] || D().tagihan.find(x => !x.lunas); return c ? isiPesan(t, c) : isiPesan(t, { penghuni: { nama: 'Nama Penghuni' }, kamar: { nomor: '101' }, periode: D().bulan, sisa: 600000, jatuh_tempo: hariIni() }); };
UBAH.templat = e => { document.getElementById('pratinjau').textContent = pratinjau(e.value); };
AKSI.sisip = ({ v }) => { const t = document.getElementById('f-templat_wa'), a = t.selectionStart; t.setRangeText(`{${v}}`, a, t.selectionEnd, 'end'); t.focus(); UBAH.templat(t); };
AKSI.gulir = ({ ke }) => document.getElementById(ke).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
AKSI.batalAtur = () => { _halaman = _html = ''; gambar(); toast('Perubahan dibatalkan.'); };
FORM.atur = (v, f) => {
  if (!v.nama_usaha) return galatForm(f, 'Nama usaha wajib diisi.', 'nama_usaha'); if (!v.templat_wa) return galatForm(f, 'Isi pesan wajib diisi.', 'templat_wa');
  const kosongnya = ['hari_buat_tagihan', 'hari_pengingat_bayar', 'denda_nominal', 'denda_toleransi', 'hari_pengingat_sewa'].find(k => v[k] === ''); if (kosongnya) return galatForm(f, 'Wajib diisi.', kosongnya);
  return denganTombol(f, async () => { await kirim('simpanPengaturan', v); toast('Pengaturan tersimpan.'); });
};
FORM.sandi = (v, f) => {
  if (!v.lama) return galatForm(f, 'Sandi lama wajib diisi.', 'lama'); if (v.baru.length < 8) return galatForm(f, 'Sandi minimal 8 karakter.', 'baru'); if (v.baru !== v.ulang) return galatForm(f, 'Sandi tidak sama.', 'ulang');
  return denganTombol(f, async () => { const r = await kirim('gantiSandi', { lama: v.lama, baru: v.baru }); simpanToken(r.token); f.reset(); toast('Sandi diganti. Perangkat lain harus masuk lagi.'); });
};
FORM.impor = async (v, f) => denganTombol(f, async () => {
  const jalan = f.dataset.siap === v.sumber + v.id_properti, r = jalan ? await kirim('impor', v) : (await api('impor', { ...v, uji: true })).data, h = f.querySelector('#hasil-impor');
  h.innerHTML = `<p class="info">${ikon(jalan ? 'check' : 'info', 18)}<span><b>${esc(r.nama)}</b> · ${jalan ? 'Data sudah masuk.' : 'Baru dipindai, belum ada yang ditulis. Tekan Jalankan Impor bila sudah cocok.'}</span></p><div class="tabel"><table><thead><tr><th>Data</th><th class="ka">Di sumber</th><th class="ka">Ditambah</th><th class="ka">Sudah ada</th><th class="ka">Gagal</th></tr></thead><tbody>${r.laporan.map(x => `<tr><td class="utama"><b>${x.tabel}</b></td><td class="ka" data-l="Di sumber">${x.sumber}</td><td class="ka hijau" data-l="Ditambah"><b>${x.ditambah}</b></td><td class="ka" data-l="Sudah ada">${x.dilewati}</td><td class="ka ${x.gagal ? 'merah' : ''}" data-l="Gagal">${x.gagal}</td></tr>`).join('')}</tbody></table></div>${r.catatan.length ? `<ul class="catatan-impor">${r.catatan.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}`;
  f.dataset.siap = jalan ? '' : v.sumber + v.id_properti;
  f.querySelector('[type=submit] span').textContent = jalan ? 'Pindai Dulu' : 'Jalankan Impor'; f.querySelector('[type=submit]').classList.toggle('utama', !jalan);
  if (jalan) { S.log = null; await sinkron(); }
});
const tanpaAkses = () => `<div class="kartu">${kosong('lock', 'Halaman ini tidak tersedia.', 'Minta pemilik untuk memberi izin.', tombol('Ke Dashboard', 'buka', { data: { ke: 'dashboard' } }))}</div>`;
