/* Unduhan Excel dan PDF. Dibuat di browser, tanpa pustaka luar dan tanpa menunggu server. */

function simpanBerkas(nama, bagian, mime) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(bagian, { type: mime })); a.download = nama; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

// ---------- Excel (.xlsx = ZIP berisi XML) ----------
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
function zip(berkas) {
  const enc = new TextEncoder(), out = [], pusat = []; let pos = 0;
  const angka = (...x) => { const a = []; x.forEach(([n, b]) => { for (let i = 0; i < b; i++) a.push((n >>> (8 * i)) & 255); }); return Uint8Array.from(a); };
  berkas.forEach(([nama, isi]) => {
    const n = enc.encode(nama), d = enc.encode(isi), k = crc(d), inti = [[20, 2], [0x800, 2], [0, 2], [0, 2], [33, 2], [k, 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]];
    const h = angka([0x04034b50, 4], ...inti); out.push(h, n, d);
    pusat.push(angka([0x02014b50, 4], [20, 2], ...inti, [0, 2], [0, 2], [0, 2], [0, 4], [pos, 4]), n);
    pos += h.length + n.length + d.length;
  });
  const besar = pusat.reduce((t, x) => t + x.length, 0);
  return [...out, ...pusat, angka([0x06054b50, 4], [0, 2], [0, 2], [berkas.length, 2], [berkas.length, 2], [besar, 4], [pos, 4], [0, 2])];
}
function unduhXlsx(nama, L, kepalaBaris) {
  const x = v => esc(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''), kol = i => String.fromCharCode(65 + i), G = { t: 0, rp: 1, n: 2, p: 3 };
  const teks = (r, c, v, s = 0) => `<c r="${kol(c)}${r}" t="inlineStr" s="${s}"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
  const sel = (r, c, v, tipe, tebal) => (tipe === 't' || v === '' ? teks(r, c, v, tebal ? 5 : 0) : `<c r="${kol(c)}${r}" s="${tebal ? 6 : G[tipe]}"><v>${tipe === 'p' ? v / 100 : v}</v></c>`);
  let r = 0; const baris = isi => `<row r="${r}">${isi}</row>`;
  let s = kepalaBaris.map((t, i) => { r++; return baris(teks(r, 0, t, i ? 0 : 7)); }).join(''); r++;
  r++; const awal = r; s += baris(L.kolom.map((k, i) => teks(r, i, k, 4)).join(''));
  L.baris.forEach(b => { r++; s += baris(b.map((v, i) => sel(r, i, v, L.tipe[i])).join('')); });
  const akhir = r; if (L.total) { r++; s += baris(L.total.map((v, i) => sel(r, i, v, L.tipe[i], true)).join('')); }
  const lebar = L.kolom.map((k, i) => Math.min(48, Math.max(k.length, ...L.baris.map(b => (L.tipe[i] === 'rp' ? rp(b[i]) : String(b[i])).length)) + 4));
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
  simpanBerkas(nama + '.xlsx', zip([
    ['[Content_Types].xml', `${X}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="${x(L.nama)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${X}<styleSheet xmlns="${M}"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;Rp&quot;#,##0;-&quot;Rp&quot;#,##0"/></numFmts><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFE8A3"/><name val="Calibri"/></font><font><b/><sz val="15"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2B0A00"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyNumberFormat="1"/><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`],
    ['xl/worksheets/sheet1.xml', `${X}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="${awal}" topLeftCell="A${awal + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${lebar.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s}</sheetData>${L.baris.length ? `<autoFilter ref="A${awal}:${kol(L.kolom.length - 1)}${akhir}"/>` : ''}</worksheet>`]
  ]), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

// ---------- PDF (A4, huruf Helvetica bawaan PDF) ----------
const LEBAR = {
  F1: [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584],
  F2: [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584]
};
class Pdf {
  constructor() { this.hal = []; this.baru(); }
  baru() { this.isi = []; this.hal.push(this.isi); }
  static teksAman(s) { return String(s).replace(/−/g, '-').replace(/[^\x20-\x7e\xa0-\xff–—•…’“”]/g, '?'); }
  static byte(s) { const K = { '–': 150, '—': 151, '•': 149, '…': 133, '’': 146, '“': 147, '”': 148 }; return Array.from(Pdf.teksAman(s), c => String.fromCharCode(K[c] || c.charCodeAt(0))).join('').replace(/[\\()]/g, '\\$&'); }
  static ukur(s, size, f = 'F1') { return Array.from(Pdf.teksAman(s)).reduce((n, c) => n + (LEBAR[f][c.charCodeAt(0) - 32] || 556), 0) * size / 1000; }
  static warna(h) { return [1, 3, 5].map(i => (parseInt(h.substr(i, 2), 16) / 255).toFixed(3)).join(' '); }
  /** y dihitung dari atas halaman. rata: 'ki' | 'ka' | 'te' */
  teks(x, y, s, { size = 10, f = 'F1', warna = '#2B0A00', rata = 'ki', maks } = {}) {
    s = String(s);
    if (maks && Pdf.ukur(s, size, f) > maks) { while (s.length > 1 && Pdf.ukur(s + '…', size, f) > maks) s = s.slice(0, -1); s += '…'; }
    const w = rata === 'ki' ? 0 : Pdf.ukur(s, size, f) / (rata === 'te' ? 2 : 1);
    this.isi.push(`BT /${f} ${size} Tf ${Pdf.warna(warna)} rg ${(x - w).toFixed(2)} ${(842 - y).toFixed(2)} Td (${Pdf.byte(s)}) Tj ET`);
  }
  kotak(x, y, w, h, warna) { this.isi.push(`${Pdf.warna(warna)} rg ${x} ${(842 - y - h).toFixed(2)} ${w} ${h} re f`); }
  garis(x1, y, x2, warna = '#F0E2CC') { this.isi.push(`${Pdf.warna(warna)} RG 0.8 w ${x1} ${842 - y} m ${x2} ${842 - y} l S`); }
  logo(x, y, tinggi) {
    const s = tinggi / 370, gambar = (d, w) => this.isi.push(`${Pdf.warna(w)} rg ` + d.replace(/([ML])([\d.]+) ([\d.]+)/g, (_, c, a, b) => `${(x + a * s).toFixed(2)} ${(842 - y - b * s).toFixed(2)} ${c === 'M' ? 'm' : 'l'} `).replace(/Z/g, 'h ') + 'f*');
    gambar(LOGO.mark, '#CB4413'); gambar(LOGO.amber, '#F4A300'); gambar(LOGO.marun, '#7A1F0B');
  }
  simpan(nama) {
    const o = ['<</Type/Catalog/Pages 2 0 R>>', `<</Type/Pages/Count ${this.hal.length}/Kids[${this.hal.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}]>>`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'];
    this.hal.forEach((h, i) => { const s = h.join('\n'); o.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6 + i * 2} 0 R>>`, `<</Length ${s.length}>>stream\n${s}\nendstream`); });
    simpanPdf(nama, o);
  }
}
/** Susun objek menjadi berkas PDF lalu unduh. */
function simpanPdf(nama, o) {
  let b = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const pos = o.map((x, i) => { const p = b.length; b += `${i + 1} 0 obj${x}endobj\n`; return p; }), xr = b.length;
  b += `xref\n0 ${o.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${o.length + 1}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`;
  simpanBerkas(nama + '.pdf', [Uint8Array.from(b, c => c.charCodeAt(0))], 'application/pdf');
}

// ---------- Kuitansi (satu gambar untuk layar, PNG, dan PDF) ----------
/** Garis bergelombang seperti pada kertas kuitansi. */
function motifKuitansi(g, w, h) {
  g.save(); g.lineWidth = 0.7; g.globalAlpha = 0.38;
  for (let k = 0; k < 14; k++) {
    g.beginPath();
    for (let t = 0; t <= h; t += 3) g.lineTo(Math.sin(t / 26 + k * Math.PI / 7) * w * 0.42 * Math.cos(t / 90 + k / 9) + w / 2, t);
    g.strokeStyle = k % 2 ? '#C9410C' : '#F4A300'; g.stroke();
  }
  g.restore();
}
/** Bentuk buku kuitansi, mendatar. Digambar pada lebar 680 dan diperbesar 3 kali supaya tajam saat dicetak. */
async function kanvasKuitansi(k) {
  const J = 'Outfit, Figtree, sans-serif', T = 'Figtree, sans-serif', W = 680, jalur = 84, x = jalur + 24, X = W - 24, xi = x + 138, R = '#76574B', G = '#2B0A00';
  await Promise.all(['600 20px Outfit', '400 14px Figtree', '500 14px Figtree', '600 14px Figtree'].map(f => document.fonts.load(f))).catch(() => {});
  let paraf = null;
  if (k.penanda.gambar) { paraf = new Image(); paraf.src = k.penanda.gambar; try { await paraf.decode(); } catch { paraf = null; } }
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const bungkus = (s, f, maks) => { g.font = f; const out = ['']; String(s).split(/\s+/).forEach(w => { const calon = (out.at(-1) + ' ' + w).trim(); if (out.at(-1) && g.measureText(calon).width > maks) out.push(w); else out[out.length - 1] = calon; }); return out; };
  const tebal = `600 15px ${T}`, biasa = `400 14px ${T}`, miring = `italic 500 15px ${T}`, kecil = `400 12px ${T}`, lebarIsi = X - xi;
  const info = [...bungkus(k.alamat, kecil, 330), ...(atur('wa_admin') ? ['WhatsApp ' + tampilHp(atur('wa_admin'))] : [])], uang = bungkus(terbilang(k.jumlah), miring, lebarIsi - 24);
  const dari = bungkus(k.dari, tebal, lebarIsi), untuk = k.untuk.flatMap((s, i) => bungkus(s, i ? biasa : tebal, lebarIsi).map(b => [b, i ? biasa : tebal]));
  const yIsi = 20 + 24 + info.length * 17 + 12 + 18, tinggiUang = uang.length * 21 + 12;
  const yUang = yIsi + dari.length * 28 + 6, yUntuk = yUang + tinggiUang + 14, yBawah = yUntuk + untuk.length * 28 + 14, meterai = k.jumlah > 5000000, H = Math.max(360, yBawah + (meterai ? 162 : 152));
  c.width = W * 3; c.height = Math.round(H * 3); g.scale(3, 3); g.textBaseline = 'middle';
  const teks = (s, px, y, f, w = G, rata = 'left', maks = 0) => { g.font = f; g.fillStyle = w; g.textAlign = rata; s = String(s); if (maks && g.measureText(s).width > maks) { while (s.length > 1 && g.measureText(s + '…').width > maks) s = s.slice(0, -1); s += '…'; } g.fillText(s, px, y); return g.measureText(s).width; };
  const titik = y => { g.save(); g.strokeStyle = '#A8806E'; g.lineWidth = 1.4; g.lineCap = 'round'; g.setLineDash([0.1, 3.6]); g.beginPath(); g.moveTo(xi, y); g.lineTo(X, y); g.stroke(); g.restore(); };

  // kertas dan jalur kiri
  g.fillStyle = '#FFFCF4'; g.fillRect(0, 0, W, H);
  g.fillStyle = G; g.fillRect(0, 0, jalur, H); g.save(); g.beginPath(); g.rect(0, 0, jalur, H); g.clip(); motifKuitansi(g, jalur, H); g.restore();
  g.save(); g.translate(jalur / 2 - 19, 20); g.scale(41 / 370, 41 / 370); [['mark', '#CB4413'], ['amber', '#F4A300'], ['marun', '#7A1F0B']].forEach(([n, w]) => { g.fillStyle = w; g.fill(new Path2D(LOGO[n]), 'evenodd'); }); g.restore();
  g.save(); g.font = `600 34px ${J}`; g.fillStyle = '#FFE8A3'; g.textAlign = 'left';
  const huruf = [...'KWITANSI'], panjang = huruf.reduce((n, h) => n + g.measureText(h).width + 7, -7);
  g.translate(jalur / 2 + 1, (H + 72) / 2 + panjang / 2); g.rotate(-Math.PI / 2); huruf.reduce((px, h) => { g.fillText(h, px, 0); return px + g.measureText(h).width + 7; }, 0); g.restore();

  // kepala
  teks(k.usaha, x, 30, `600 18px ${J}`, G, 'left', 330); info.forEach((s, i) => teks(s, x, 52 + i * 17, kecil, R));
  teks('No.', X, 30, kecil, R, 'right'); teks(k.no, X, 49, `600 14px ${T}`, '#C9410C', 'right');
  g.fillStyle = '#C9410C'; g.fillRect(x, yIsi - 18, X - x, 2);

  // isian
  teks('Telah terima dari', x, yIsi + 12, biasa, R); dari.forEach((s, i) => { teks(s, xi, yIsi + 12 + i * 28, tebal); titik(yIsi + 25 + i * 28); });
  teks('Uang sejumlah', x, yUang + 17, biasa, R); g.fillStyle = '#FFE8A3'; g.fillRect(xi, yUang, lebarIsi, tinggiUang); uang.forEach((s, i) => teks(s, xi + 12, yUang + 17 + i * 21, miring));
  teks('Untuk pembayaran', x, yUntuk + 12, biasa, R); untuk.forEach(([s, f], i) => { teks(s, xi, yUntuk + 12 + i * 28, f); titik(yUntuk + 25 + i * 28); });

  // kotak Rp
  const rpTeks = 'Rp ' + ribu(k.jumlah); g.font = `600 26px ${J}`; const lebarRp = g.measureText(rpTeks).width + 52, yRp = yBawah + 40;
  g.fillStyle = G; g.beginPath(); g.moveTo(x + 14, yRp); g.lineTo(x + lebarRp + 14, yRp); g.lineTo(x + lebarRp, yRp + 52); g.lineTo(x, yRp + 52); g.closePath(); g.fill();
  teks(rpTeks, x + 7 + lebarRp / 2, yRp + 27, `600 26px ${J}`, '#FFE8A3', 'center');
  let yKet = yRp + 70;
  if (k.sisa !== null) { const l = teks('Sisa tagihan: ', x, yKet, kecil, R); teks(k.sisa ? rp(k.sisa) : 'Lunas', x + l, yKet, `600 12px ${T}`, k.sisa ? '#7A1F0B' : '#2F6B4F'); yKet += 17; }
  if (k.dicatat && k.dicatat !== k.penanda.nama) teks('Dicatat oleh ' + k.dicatat, x, yKet, kecil, R);

  // tanggal, meterai, tanda tangan
  const tengah = X - 108;
  teks(k.tempat, tengah, yBawah + 12, `400 13px ${T}`, G, 'center', 216); teks('Yang menerima,', tengah, yBawah + 30, `400 13px ${T}`, R, 'center');
  if (meterai) { g.save(); g.strokeStyle = '#A8806E'; g.setLineDash([4, 3]); g.strokeRect(tengah - 122, yBawah + 44, 62, 62); g.restore(); teks('Meterai', tengah - 91, yBawah + 68, `400 11px ${T}`, R, 'center'); teks('Rp10.000', tengah - 91, yBawah + 83, `400 11px ${T}`, R, 'center'); }
  if (paraf) { const s = Math.min(170 / paraf.naturalWidth, 72 / paraf.naturalHeight), pw = paraf.naturalWidth * s, ph = paraf.naturalHeight * s; g.drawImage(paraf, tengah - pw / 2, yBawah + 112 - ph, pw, ph); }
  g.font = tebal; const lebarNama = Math.max(150, Math.min(216, g.measureText(k.penanda.nama).width + 16));
  teks(k.penanda.nama, tengah, yBawah + 120, tebal, G, 'center', 200); g.fillStyle = G; g.fillRect(tengah - lebarNama / 2, yBawah + 131, lebarNama, 1);

  // cap lunas
  if (k.sisa === 0) {
    g.save(); g.translate(meterai ? x + 196 : Math.max(tengah - 128, x + lebarRp + 66), meterai ? yRp + 82 : yBawah + 72); g.rotate(-0.19); g.globalAlpha = 0.88; g.strokeStyle = '#2F6B4F';
    g.lineWidth = 2.4; g.beginPath(); g.roundRect(-60, -19, 120, 38, 8); g.stroke(); g.lineWidth = 1; g.beginPath(); g.roundRect(-55.5, -14.5, 111, 29, 5); g.stroke();
    g.font = `600 21px ${J}`; g.fillStyle = '#2F6B4F'; g.textAlign = 'left'; const L = [...'LUNAS'], n = L.reduce((a, h) => a + g.measureText(h).width + 3, -3); L.reduce((px, h) => { g.fillText(h, px, 1); return px + g.measureText(h).width + 3; }, -n / 2); g.restore();
  }
  g.strokeStyle = '#A8806E'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, W - 1, H - 1);
  return c;
}
const jadiBlob = (kanvas, tipe, mutu) => new Promise((ya, gagal) => kanvas.toBlob(b => (b ? ya(b) : gagal(new Error('Gambar kosong'))), tipe, mutu));
/** PDF satu halaman A5 mendatar berisi gambar kuitansi. */
async function pdfKuitansi(nama, kanvas) {
  const byte = new Uint8Array(await (await jadiBlob(kanvas, 'image/jpeg', 0.93)).arrayBuffer());
  let isi = ''; for (let i = 0; i < byte.length; i += 8192) isi += String.fromCharCode(...byte.subarray(i, i + 8192));
  const s = Math.min(555 / kanvas.width, 380 / kanvas.height), w = kanvas.width * s, h = kanvas.height * s, gambar = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((595 - w) / 2).toFixed(2)} ${(400 - h).toFixed(2)} cm /K Do Q`;
  simpanPdf(nama, ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Count 1/Kids[3 0 R]>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 420]/Resources<</XObject<</K 4 0 R>>>>/Contents 5 0 R>>',
    `<</Type/XObject/Subtype/Image/Width ${kanvas.width}/Height ${kanvas.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${isi.length}>>stream\n${isi}\nendstream`, `<</Length ${gambar.length}>>stream\n${gambar}\nendstream`]);
}

// ---------- Tanda tangan ----------
/** Foto tinta di kertas dijadikan PNG kecil tanpa latar: bayangan kertas dihitung per bagian, lalu dipotong pas di goresannya. */
async function rapikanTandaTangan(file) {
  if (!/^image\/(jpeg|png)$/.test(file.type)) throw new Galat('Pakai foto JPG atau PNG.');
  let f; try { f = await createImageBitmap(file); } catch { throw new Galat('Foto tidak bisa dibaca. Coba foto lain.'); }
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const s = Math.min(1, 1200 / Math.max(f.width, f.height)), w = Math.max(1, Math.round(f.width * s)), h = Math.max(1, Math.round(f.height * s)), a = kanvas(w, h), g = a.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(f, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), p = d.data, petak = 28, kx = Math.ceil(w / petak), ky = Math.ceil(h / petak), terang = new Float32Array(kx * ky);
  const cahaya = i => 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = ((y / petak) | 0) * kx + ((x / petak) | 0), v = cahaya((y * w + x) * 4); if (v > terang[q]) terang[q] = v; }
  const kertas = (x, y) => { const fx = Math.min(kx - 1, Math.max(0, x / petak - 0.5)), fy = Math.min(ky - 1, Math.max(0, y / petak - 0.5)), x0 = fx | 0, y0 = fy | 0, x1 = Math.min(kx - 1, x0 + 1), y1 = Math.min(ky - 1, y0 + 1), u = fx - x0, v = fy - y0; return (terang[y0 * kx + x0] * (1 - u) + terang[y0 * kx + x1] * u) * (1 - v) + (terang[y1 * kx + x0] * (1 - u) + terang[y1 * kx + x1] * u) * v; };
  const baris = new Uint32Array(h), kolom = new Uint32Array(w); let tinta = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, t = Math.min(1, Math.max(0, (0.8 - cahaya(i) / Math.max(1, kertas(x, y))) / 0.3));
    if (t > 0.5) { baris[y]++; kolom[x]++; tinta++; }
    p[i] = 43; p[i + 1] = 10; p[i + 2] = 0; p[i + 3] = Math.round(t * 255);
  }
  if (tinta < 120 || tinta > w * h * 0.35) throw new Galat('Tanda tangan tidak terbaca. Pakai tinta gelap di kertas putih polos.');
  g.putImageData(d, 0, 0);
  const ujung = a2 => { let i = 0, j = a2.length - 1; while (i < j && a2[i] < 2) i++; while (j > i && a2[j] < 2) j--; return [Math.max(0, i - 4), Math.min(a2.length - 1, j + 4)]; };
  const [y0, y1] = ujung(baris), [x0, x1] = ujung(kolom), lw = x1 - x0 + 1, lh = y1 - y0 + 1;
  for (let ukur = Math.min(1, 480 / lw, 220 / lh); ; ukur *= 0.8) {
    const b = kanvas(Math.max(1, Math.round(lw * ukur)), Math.max(1, Math.round(lh * ukur))), q = b.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(a, x0, y0, lw, lh, 0, 0, b.width, b.height);
    const url = b.toDataURL('image/png'); if (url.length <= 38000 || ukur < 0.05) return url;
  }
}

function pdfLaporan(nama, L, usaha, kos) {
  const p = new Pdf(), x = 40, X = 555, BOBOT = { Keterangan: 3.1, Penghuni: 2.2, Jenis: 0.8, Kamar: 0.8 }, w = L.kolom.map(k => BOBOT[k] || 1.15), jml = w.reduce((a, b) => a + b, 0); let y;
  const kiri = w.map((_, i) => x + (X - x) * w.slice(0, i).reduce((a, b) => a + b, 0) / jml), kanan = kiri.map((k, i) => (i < kiri.length - 1 ? kiri[i + 1] : X));
  const tulis = (v, i, o) => { const t = L.tipe[i], s = v === '' ? '' : t === 'rp' ? rp(v) : t === 'p' ? v + '%' : v, r = t !== 't'; p.teks(r ? kanan[i] - 6 : kiri[i] + 6, y, s, { size: 9, rata: r ? 'ka' : 'ki', maks: kanan[i] - kiri[i] - 12, ...o }); };
  const kepalaTabel = () => { p.kotak(x, y, X - x, 24, '#2B0A00'); y += 15.5; L.kolom.forEach((k, i) => p.teks(L.tipe[i] === 't' ? kiri[i] + 6 : kanan[i] - 6, y, k, { size: 9, f: 'F2', warna: '#FFE8A3', rata: L.tipe[i] === 't' ? 'ki' : 'ka' })); y += 8.5; };
  p.logo(x, 40, 34); p.teks(x + 44, 55, 'Laporan ' + L.nama, { size: 17, f: 'F2' }); p.teks(x + 44, 71, `${usaha} · ${kos} · ${L.ket}`, { size: 9.5, warna: '#76574B', maks: 460 }); y = 96;
  if (L.angka) { const l = (X - x - 20) / 3; L.angka.forEach(([a, b], i) => { p.kotak(x + i * (l + 10), y, l, 46, '#FFF4D6'); p.teks(x + i * (l + 10) + 12, y + 18, a, { size: 8.5, warna: '#76574B' }); p.teks(x + i * (l + 10) + 12, y + 36, rp(b), { size: 14, f: 'F2' }); }); y += 62; }
  kepalaTabel();
  if (!L.baris.length) { y += 24; p.teks((x + X) / 2, y, 'Tidak ada data.', { size: 10, warna: '#76574B', rata: 'te' }); }
  L.baris.forEach(b => { if (y > 770) { p.baru(); y = 40; kepalaTabel(); } y += 15; b.forEach((v, i) => tulis(v, i)); y += 7; p.garis(x, y, X); });
  if (L.total && L.baris.length) { p.kotak(x, y, X - x, 24, '#FFF4D6'); y += 15.5; L.total.forEach((v, i) => tulis(v, i, { f: 'F2' })); }
  p.hal.forEach((h, i) => { p.isi = h; p.teks(x, 818, `Dicetak ${tgl(hariIni())} dari KEKOS`, { size: 8, warna: '#76574B' }); p.teks(X, 818, `Halaman ${i + 1} dari ${p.hal.length}`, { size: 8, warna: '#76574B', rata: 'ka' }); });
  p.simpan(nama);
}
