// Ilustrasi tiap pekerjaan, digambar penuh dengan kode (SVG): garis putih di atas latar hitam.
// Koordinat dalam satuan viewBox (lebar 1000). Tidak ada gambar yang dimuat dari berkas.
// SVG ini jadi sumber titik debu (digambar ke kanvas tersembunyi); ia sendiri hanya tampil bila animasi dimatikan.

export type Adegan = { w: number; h: number; isi: string };

const BG = '#070707', FG = '#f2f1ed';
const r1 = (n: number) => Math.round(n * 10) / 10;

type Opt = { w?: number; o?: number; fill?: string; stroke?: string; dash?: string };
const el = (d: string, { w = 2.2, o = 1, fill, stroke, dash }: Opt = {}) =>
  `<path d="${d}"${fill ? ` fill="${fill}"` : ''}${stroke ? ` stroke="${stroke}"` : ''}${w !== 2.2 ? ` stroke-width="${w}"` : ''}${o !== 1 ? ` stroke-opacity="${o}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
// Benda padat: diisi warna latar supaya garis di belakangnya tertutup
const solid = (d: string, o: Opt = {}) => el(d, { fill: BG, ...o });

const L = (x1: number, y1: number, x2: number, y2: number) => `M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`;
const poly = (p: number[][], tutup = true) => 'M' + p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L') + (tutup ? 'Z' : '');
const rect = (x: number, y: number, w: number, h: number, r = 0) =>
  r
    ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
    : `M${x} ${y}h${w}v${h}h${-w}Z`;
const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
// Titik-titik kecil (satu path, ujung bulat)
const titik = (p: number[][]) => p.map(([x, y]) => `M${r1(x)} ${r1(y)}h.01`).join('');

// Pengacak tetap supaya hasil build selalu sama
function acak(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Taburan titik seperti arsiran arang
function taburan(seed: number, x: number, y: number, w: number, h: number, n: number, pudar = 0) {
  const r = acak(seed), p: number[][] = [];
  for (let i = 0; i < n; i++) {
    const u = r(), v = r();
    if (pudar && v > 1 - pudar * u) continue; // makin ke bawah makin jarang
    p.push([x + r() * w, y + v * h]);
  }
  return el(titik(p), { w: 1.7, o: 0.55 });
}
// Garis arsir diagonal "/" yang dipotong di dalam persegi
function arsir(x: number, y: number, w: number, h: number, jarak: number) {
  let d = '';
  for (let k = -h; k < w; k += jarak) {
    const a = Math.max(0, -k), b = Math.min(h, w - k);
    if (b > a) d += L(x + k + a, y + h - a, x + k + b, y + h - b);
  }
  return d;
}
// Titik pada kurva bezier kubik
const bez = (p: number[][], t: number) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]);
};
// Bintang-bintang kecil di langit
const langit = (seed: number, x: number, y: number, w: number, h: number, n: number) => {
  const r = acak(seed), p: number[][] = [];
  for (let i = 0; i < n; i++) p.push([x + r() * w, y + r() * h]);
  return el(titik(p), { w: 2.4, o: 0.7 });
};

/* ============================ FIBER OPTIK ============================ */
function fiber(): Adegan {
  const o: string[] = [];
  o.push(langit(3, 30, 20, 560, 150, 22));
  // Tanah
  o.push(el(L(20, 520, 980, 520), { w: 2.6 }));
  o.push(el(L(60, 534, 940, 534), { o: 0.3, w: 1.4 }));
  o.push(taburan(11, 30, 524, 940, 60, 220, 0.9));

  // Rumah pelanggan
  o.push(el(circ(52, 488, 26), { fill: BG, o: 0.9 }), el(circ(80, 502, 20), { fill: BG, o: 0.9 }), el(circ(28, 504, 17), { fill: BG, o: 0.9 }));
  o.push(solid(rect(100, 335, 240, 185), { w: 2.6 }));
  o.push(solid(poly([[70, 346], [220, 204], [370, 346]]), { w: 2.8 }));
  let genteng = '';
  for (const y of [236, 262, 288, 314]) { const k = (y - 204) * (150 / 142); genteng += L(220 - k + 12, y, 220 + k - 12, y); }
  o.push(el(genteng, { o: 0.5, w: 1.6 }));
  o.push(el(L(70, 346, 370, 346), { w: 2.8 }));
  o.push(solid(rect(190, 430, 46, 90), { w: 2.4 }), el(circ(226, 478, 2.4), { w: 2 }));
  o.push(solid(rect(120, 380, 54, 48)), el(L(147, 380, 147, 428) + L(120, 404, 174, 404), { w: 1.8, o: 0.8 }));
  o.push(solid(rect(258, 380, 54, 48)), el(L(285, 380, 285, 428) + L(258, 404, 312, 404), { w: 1.8, o: 0.8 }));
  o.push(taburan(5, 262, 436, 76, 82, 90, 0.5));
  // Kotak terminal di dinding (ujung kabel)
  o.push(solid(rect(340, 362, 22, 30, 3), { w: 2.4 }));

  // Tiang dan ODP
  o.push(el('M712 104Q380 132 0 152', { w: 1.6, o: 0.8 }), el('M848 104Q940 112 1000 140', { w: 1.6, o: 0.8 }));
  o.push(solid(rect(770, 92, 20, 428), { w: 2.6 }));
  o.push(el(L(742, 132, 770, 170) + L(818, 132, 790, 170), { w: 2 }));
  o.push(solid(rect(700, 118, 160, 14, 2), { w: 2.4 }));
  o.push(solid(rect(706, 98, 12, 20, 3)), solid(rect(842, 98, 12, 20, 3)), solid(rect(774, 84, 12, 34, 3)));
  o.push(solid(poly([[748, 196], [716, 208], [716, 272], [748, 284]]), { w: 2 }));
  o.push(solid(rect(748, 196, 64, 88, 4), { w: 2.6 }));
  o.push(el(rect(756, 206, 48, 68, 2), { w: 1.6, o: 0.7 }));
  o.push(el(L(764, 224, 796, 224) + L(764, 242, 796, 242) + L(764, 260, 796, 260), { w: 1.6, o: 0.6 }));
  o.push(el(titik([[770, 224], [770, 242], [770, 260]]), { w: 5 }));

  // Tangga bersandar di ujung lengan tiang
  o.push(el(L(836, 134, 882, 520) + L(876, 134, 922, 520), { w: 2.8 }));
  let anak = '';
  for (let i = 1; i <= 9; i++) { const t = i / 10; anak += L(836 + 46 * t, 134 + 386 * t, 876 + 46 * t, 134 + 386 * t); }
  o.push(el(anak, { w: 2.2 }));

  // Kabel drop: dari ODP ke rumah, bercahaya
  const K = [[758, 284], [730, 346], [500, 424], [351, 362]];
  const dk = `M${K[0]}C${K[1]} ${K[2]} ${K[3]}`;
  o.push(el(dk, { w: 14, o: 0.08 }), el(dk, { w: 7, o: 0.2 }), el(dk, { w: 3, o: 1 }));
  const kilau: number[][] = [];
  for (let i = 1; i <= 11; i++) { const [x, y] = bez(K, i / 12); kilau.push([x + (i % 2 ? 4 : -4), y - 11 - (i % 3) * 4]); }
  o.push(el(titik(kilau), { w: 3, o: 0.85 }));
  const [kx, ky] = bez(K, 0.5);
  o.push(el(circ(kx, ky, 5), { fill: '#fff', stroke: '#fff', w: 1 }));

  // Gulungan kabel, kotak alat, kerucut
  o.push(solid(circ(620, 472, 46), { w: 2.6 }), el(circ(620, 472, 34), { o: 0.6 }), el(circ(620, 472, 24), { o: 0.5 }), solid(circ(620, 472, 9), { w: 2 }));
  let jari = ''; for (let a = 0; a < 6; a++) { const t = (a * Math.PI) / 3; jari += L(620 + 10 * Math.cos(t), 472 + 10 * Math.sin(t), 620 + 24 * Math.cos(t), 472 + 24 * Math.sin(t)); }
  o.push(el(jari, { o: 0.5, w: 1.6 }));
  o.push(el('M578 496Q540 540 500 514', { w: 2, o: 0.85 }));
  o.push(solid(rect(420, 488, 86, 32, 4), { w: 2.4 }), el('M446 488v-12h34v12', { w: 2.2 }), el(L(420, 504, 506, 504), { o: 0.6, w: 1.6 }), solid(rect(458, 498, 10, 12, 2), { w: 1.8 }));
  for (const cx of [380, 958]) {
    o.push(solid(poly([[cx - 14, 520], [cx, 476], [cx + 14, 520]]), { w: 2.2 }), el(L(cx - 8, 500, cx + 8, 500) + L(cx - 17, 520, cx + 17, 520), { w: 2 }));
  }
  return { w: 1000, h: 600, isi: o.join('') };
}

/* ============================ IT SUPPORT ============================ */
function web(): Adegan {
  const o: string[] = [];
  o.push(el(L(20, 560, 980, 560), { w: 2.6 }));
  o.push(taburan(21, 30, 564, 940, 34, 120, 0.9));

  // Panel pemantauan di dinding
  o.push(solid(rect(60, 70, 200, 112, 8), { w: 2.4 }));
  o.push(el(L(78, 160, 244, 160) + L(78, 160, 78, 92), { w: 1.6, o: 0.6 }));
  o.push(el(poly([[84, 148], [112, 130], [138, 138], [168, 108], [196, 120], [232, 94]], false), { w: 2.8 }));
  o.push(el(titik([[112, 130], [168, 108], [232, 94]]), { w: 7 }));
  o.push(el(titik([[222, 82], [234, 82], [246, 82]]), { w: 5, o: 0.8 }));

  // Meja
  o.push(solid(rect(40, 470, 600, 12, 2), { w: 2.4 }));
  o.push(solid(rect(62, 482, 12, 78), { w: 2.2 }), solid(rect(604, 482, 12, 78), { w: 2.2 }));

  // Monitor: website perusahaan
  o.push(solid(rect(232, 398, 26, 56), { w: 2.2 }), solid(rect(196, 454, 98, 16, 4), { w: 2.2 }));
  o.push(solid(rect(110, 238, 270, 164, 10), { w: 2.8 }), el(rect(122, 250, 246, 140, 4), { w: 1.6, o: 0.7 }));
  o.push(el(L(122, 270, 368, 270), { w: 1.6, o: 0.7 }), el(titik([[136, 260], [148, 260], [160, 260]]), { w: 5 }));
  o.push(el(L(270, 260, 292, 260) + L(300, 260, 322, 260) + L(330, 260, 352, 260), { w: 2, o: 0.7 }));
  o.push(el(rect(136, 282, 218, 56, 3), { w: 2 }), el(poly([[150, 328], [182, 300], [208, 320], [236, 304], [270, 328]], false), { w: 2 }), el(circ(318, 302, 8), { w: 2 }));
  for (const x of [136, 213, 290]) { o.push(el(rect(x, 348, 64, 34, 3), { w: 1.8 }), el(L(x + 8, 360, x + 44, 360) + L(x + 8, 370, x + 30, 370), { w: 1.6, o: 0.65 })); }

  // Ponsel: tampilan responsif
  o.push(solid(rect(394, 372, 50, 98, 9), { w: 2.6 }));
  o.push(el(rect(400, 384, 38, 10, 2) + rect(400, 400, 38, 22, 2) + rect(400, 428, 38, 12, 2) + rect(400, 444, 38, 12, 2), { w: 1.6, o: 0.8 }));
  o.push(el(L(409, 378, 429, 378), { w: 1.6 }));

  // Laptop: kode
  o.push(solid(rect(474, 354, 134, 92, 6), { w: 2.6 }), el(rect(482, 362, 118, 76, 2), { w: 1.4, o: 0.6 }));
  const kode: [number, number, number][] = [[374, 0, 44], [383, 10, 70], [392, 10, 36], [401, 20, 62], [410, 10, 52], [419, 0, 30], [428, 0, 60]];
  o.push(el(kode.map(([y, in_, len]) => L(490 + in_, y, 490 + in_ + len, y)).join(''), { w: 2, o: 0.85 }));
  o.push(solid(poly([[456, 446], [626, 446], [640, 470], [442, 470]]), { w: 2.4 }), el(L(530, 458, 552, 458), { w: 2, o: 0.6 }));

  // Rak server
  o.push(solid(rect(690, 150, 180, 410, 6), { w: 2.8 }), el(L(702, 162, 702, 548) + L(858, 162, 858, 548), { w: 1.4, o: 0.45 }));
  for (let i = 0; i < 6; i++) {
    const y = 168 + i * 60;
    o.push(solid(rect(708, y, 144, 52, 3), { w: 2.2 }));
    if (i === 0) { // panel kabel
      let p = ''; for (let k = 0; k < 8; k++) p += rect(718 + k * 15, y + 14, 10, 10) + rect(718 + k * 15, y + 30, 10, 10);
      o.push(el(p, { w: 1.6, o: 0.8 }));
    } else if (i === 3) { // switch
      let p = ''; for (let k = 0; k < 10; k++) p += rect(738 + k * 11, y + 14, 8, 8, 1) + rect(738 + k * 11, y + 28, 8, 8, 1);
      o.push(el(p, { w: 1.4, o: 0.75 }), el(titik([[722, y + 20], [722, y + 34]]), { w: 5 }));
    } else if (i === 5) { // UPS
      o.push(el(rect(722, y + 14, 70, 24, 2), { w: 1.8, o: 0.8 }), el(L(730, y + 26, 784, y + 26), { w: 3, o: 0.9 }), el(titik([[820, y + 18], [836, y + 18]]), { w: 6 }));
    } else { // server
      let v = ''; for (let k = 0; k < 7; k++) v += L(766 + k * 11, y + 14, 766 + k * 11, y + 38);
      o.push(el(v, { w: 1.6, o: 0.55 }), el(rect(718, y + 14, 36, 24, 2), { w: 1.6, o: 0.7 }), el(titik([[842, y + 20], [842, y + 32]]), { w: 5 }));
    }
  }
  o.push(el(circ(842, 188, 8) + circ(842, 308, 8), { w: 1.2, o: 0.25 }));
  o.push(el(L(700, 560, 700, 566) + L(860, 560, 860, 566), { w: 4 }));
  // Kabel dari rak ke laptop, gulungan kabel di lantai
  o.push(el('M690 206C640 206 668 404 608 420', { w: 2.4 }));
  o.push(el(ell(650, 546, 30, 10), { w: 2 }), el(ell(650, 546, 20, 6), { w: 1.8, o: 0.7 }));

  // Awan hosting dan tautannya
  const awan = 'M722 104H838a24 24 0 0 0 2 -48a32 32 0 0 0 -58 -12a28 28 0 0 0 -46 16a21 21 0 0 0 -14 44Z';
  o.push(solid(awan, { w: 2.6 }));
  o.push(el(L(780, 106, 780, 148), { w: 2, dash: '2 7' }));
  o.push(el(titik([[780, 118], [780, 130], [780, 142]]), { w: 4 }));
  return { w: 1000, h: 600, isi: o.join('') };
}

/* ============================ PEST CONTROL ============================ */
function lalat(x: number, y: number, s = 1, sudut = 0) {
  const c = Math.cos(sudut), n = Math.sin(sudut);
  const t = (a: number, b: number) => `${r1(x + (a * c - b * n) * s)} ${r1(y + (a * n + b * c) * s)}`;
  return el(`M${t(-4, 0)}L${t(4, 0)}M${t(-1, -1)}Q${t(-6, -9)} ${t(1, -9)}Z M${t(1, 1)}Q${t(-4, 9)} ${t(3, 9)}Z`, { w: 1.9 * s }) + el(circ(x + 5 * c * s, y + 5 * n * s, 1.6 * s), { w: 1.6 });
}
function hama(): Adegan {
  const o: string[] = [];
  // Lantai ubin dengan perspektif
  o.push(el(L(30, 430, 970, 430), { w: 2.6 }));
  let ubin = '';
  for (const y of [458, 494, 540, 598]) ubin += L(0, y, 1000, y);
  for (let i = 0; i <= 12; i++) { const xa = 30 + i * 78.3, xb = 500 + (xa - 500) * 2.4; ubin += L(xa, 430, xb, 600); }
  o.push(el(ubin, { w: 1.2, o: 0.2 }));
  // Ubin dinding di belakang meja
  let dinding = '';
  for (let x = 70; x <= 430; x += 40) dinding += L(x, 230, x, 316);
  for (let y = 230; y <= 316; y += 28.6) dinding += L(70, y, 430, y);
  o.push(el(dinding, { w: 1.1, o: 0.2 }));

  // Rak dinding berisi panci
  o.push(el(L(70, 214, 330, 214), { w: 3 }), el(L(96, 214, 96, 232) + L(304, 214, 304, 232), { w: 2.2 }));
  o.push(solid(rect(100, 170, 64, 44, 4)), el(L(94, 182, 100, 182) + L(164, 182, 170, 182), { w: 3 }), el(L(100, 184, 164, 184), { w: 1.4, o: 0.5 }));
  o.push(solid('M184 214a30 30 0 0 1 60 0Z'), solid(rect(256, 186, 22, 28, 3)), el(L(256, 196, 278, 196), { w: 1.5, o: 0.6 }), solid(rect(284, 192, 18, 22, 3)));

  // Meja stainless, bak cuci, semprotan
  o.push(solid(rect(50, 316, 390, 18, 3), { w: 2.6 }), solid(rect(60, 334, 370, 146), { w: 2.6 }));
  o.push(solid(rect(74, 348, 168, 120, 3)), solid(rect(252, 348, 168, 120, 3)));
  o.push(el(rect(126, 358, 62, 8, 4) + rect(306, 358, 62, 8, 4), { w: 2 }));
  o.push(el(L(74, 480, 74, 492) + L(416, 480, 416, 492), { w: 5 }));
  o.push(solid(rect(110, 302, 100, 14, 2), { w: 2 }));
  o.push(el(L(250, 316, 276, 262), { w: 3 }), el(circ(278, 257, 5), { w: 2 }));
  o.push(solid(rect(310, 282, 30, 34, 6), { w: 2.2 }), solid(rect(317, 270, 16, 12), { w: 2 }), solid(poly([[312, 270], [352, 264], [354, 276], [330, 280]]), { w: 2 }));
  o.push(el(titik([[364, 266], [374, 262], [372, 274], [384, 270], [382, 282]]), { w: 3, o: 0.8 }));
  o.push(el('M392 316V270Q392 246 414 246Q430 246 430 264V276', { w: 3 }), el(L(386, 248, 398, 248), { w: 2.6 }));

  // Perangkap serangga UV di dinding
  o.push(el('M610 132C650 132 650 86 664 52', { w: 2, o: 0.8 }));
  o.push(solid(rect(380, 100, 230, 64, 32), { w: 2.8 }));
  const tabung = L(414, 120, 576, 120) + L(414, 132, 576, 132) + L(414, 144, 576, 144);
  o.push(el(tabung, { w: 11, o: 0.1 }), el(tabung, { w: 5, o: 0.35 }), el(tabung, { w: 2.2 }));
  o.push(el('M418 186Q495 224 572 186', { w: 1.8, o: 0.45 }), el('M394 204Q495 262 596 204', { w: 1.6, o: 0.3 }), el('M372 222Q495 300 618 222', { w: 1.4, o: 0.18 }));
  o.push(lalat(420, 214, 1.1, 0.5), lalat(560, 222, 1, -0.4), lalat(350, 128, 1, 0.1), lalat(654, 150, 1.1, 3), lalat(470, 66, 1, 1.8), lalat(580, 76, 0.9, 2.4));
  o.push(el(titik([[434, 196], [446, 186], [458, 178], [550, 200], [538, 186], [526, 176]]), { w: 2.6, o: 0.6 }));

  // Papan catatan QC di dinding
  o.push(solid(rect(690, 100, 92, 126, 6), { w: 2.4 }), solid(rect(718, 92, 36, 16, 4), { w: 2 }));
  for (let i = 0; i < 3; i++) {
    const y = 146 + i * 26;
    o.push(el(`M704 ${y}l6 7l12 -14`, { w: 2.6 }), el(L(732, y, 766, y), { w: 2, o: 0.7 }));
  }
  o.push(el(rect(704, 210, 16, 10, 2), { w: 1.6, o: 0.7 }), el(L(732, 215, 760, 215), { w: 2, o: 0.5 }));

  // Pintu ruang makan: meja dan kursi
  o.push(solid(rect(826, 214, 140, 216), { w: 2.6 }));
  o.push(el(L(890, 214, 890, 250), { w: 1.8 }), solid('M868 264a22 22 0 0 1 44 0Z', { w: 2.2 }));
  o.push(el(L(844, 360, 950, 360) + L(856, 360, 856, 430) + L(938, 360, 938, 430), { w: 2.6 }));
  o.push(el('M872 430V388M872 404H902V430', { w: 2.6 }), el(L(872, 388, 888, 388), { w: 2.6 }));

  // Di lantai: kotak umpan (bait station), tikus, senter dan sorot cahayanya
  o.push(solid(rect(560, 498, 92, 46, 8), { w: 2.6 }), el(L(560, 514, 652, 514), { w: 1.8 }), solid(rect(598, 504, 14, 9, 2), { w: 1.8 }));
  o.push(solid(rect(574, 524, 20, 12, 6), { w: 2 }), solid(rect(618, 524, 20, 12, 6), { w: 2 }));
  o.push(el(`M722 548C722 536 760 532 774 546Z`, { w: 2.2 }), el(circ(778, 544, 3), { w: 2 }), el('M722 546Q700 556 690 540', { w: 1.8 }), el(circ(746, 534, 4), { w: 1.8 }));
  o.push(solid(ell(190, 554, 58, 30), { w: 1.6, o: 0.5 }), el(L(318, 549, 190, 524) + L(318, 565, 190, 584), { w: 1.6, o: 0.45 }));
  o.push(taburan(33, 140, 530, 100, 50, 90));
  o.push(solid(poly([[330, 548], [316, 540], [316, 574], [330, 566]]), { w: 2.4 }), solid(rect(330, 546, 96, 22, 5), { w: 2.4 }), el(L(366, 546, 366, 568) + L(374, 546, 374, 568), { w: 2, o: 0.6 }));
  o.push(el(L(312, 557, 312, 557), { w: 10, o: 0.95 }));
  return { w: 1000, h: 600, isi: o.join('') };
}

/* ============================ DESAIN GRAFIS ============================ */
function bintang(cx: number, cy: number, R: number, r: number) {
  const p: number[][] = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r : R; p.push([cx + k * Math.cos(a), cy + k * Math.sin(a)]); }
  return poly(p);
}
function lajur(cx: number, cy: number, len: number, lebar: number, sudut: number) {
  const a = (sudut * Math.PI) / 180, ux = Math.sin(a), uy = -Math.cos(a), vx = Math.cos(a), vy = Math.sin(a), h = lebar / 2;
  return poly([[cx - vx * h, cy - vy * h], [cx - vx * h + ux * len, cy - vy * h + uy * len], [cx + vx * h + ux * len, cy + vy * h + uy * len], [cx + vx * h, cy + vy * h]]);
}
function desain(): Adegan {
  const o: string[] = [];
  o.push(langit(8, 30, 20, 940, 70, 14));
  // Meja
  o.push(solid(poly([[24, 486], [976, 486], [938, 424], [62, 424]]), { w: 2.4 }), solid(rect(24, 486, 952, 12, 2), { w: 2.4 }));
  o.push(solid(rect(70, 498, 14, 102), { w: 2.2 }), solid(rect(916, 498, 14, 102), { w: 2.2 }));

  // Banner roll-up di kiri
  o.push(solid(rect(58, 100, 96, 316), { w: 2.6 }), solid(rect(50, 412, 112, 18, 7), { w: 2.6 }));
  o.push(el(circ(106, 168, 26) + L(106, 142, 106, 194) + L(80, 168, 132, 168), { w: 2, o: 0.9 }));
  o.push(el(poly([[78, 330], [106, 252], [134, 330]]), { w: 2.2 }), el(L(76, 346, 136, 346) + L(84, 360, 128, 360) + L(92, 374, 120, 374), { w: 2, o: 0.65 }));
  o.push(el(L(70, 230, 142, 230), { w: 1.6, o: 0.4 }));

  // Monitor dengan kurva bezier
  o.push(solid(rect(436, 356, 52, 76), { w: 2.2 }), solid(rect(388, 430, 148, 18, 6), { w: 2.4 }));
  o.push(solid(rect(240, 90, 440, 276, 12), { w: 2.8 }), el(rect(254, 104, 412, 248, 4), { w: 1.6, o: 0.7 }));
  o.push(el(L(254, 126, 666, 126), { w: 1.4, o: 0.6 }), el(titik([[268, 115], [280, 115], [292, 115]]), { w: 4.4 }));
  o.push(el(L(560, 115, 580, 115) + L(590, 115, 610, 115) + L(620, 115, 640, 115), { w: 2, o: 0.6 }));
  // toolbar kiri
  o.push(el(rect(262, 136, 26, 204, 3), { w: 1.4, o: 0.7 }));
  let alat = ''; for (let i = 0; i < 6; i++) alat += rect(270, 146 + i * 30, 10, 10, 2);
  o.push(el(alat, { w: 1.6, o: 0.85 }));
  // panel kanan: warna dan layer
  o.push(el(rect(598, 136, 56, 204, 3), { w: 1.4, o: 0.7 }), el(rect(606, 144, 40, 40, 3), { w: 1.8 }), el(arsir(606, 144, 40, 40, 8), { w: 1.2, o: 0.4 }));
  for (let i = 0; i < 3; i++) o.push(el(rect(606, 196 + i * 30, 40, 22, 3), { w: 1.6, o: 0.85 }), el(rect(610, 200 + i * 30, 12, 14, 1), { w: 1.4, o: 0.7 }), el(L(628, 207 + i * 30, 640, 207 + i * 30), { w: 1.6, o: 0.6 }));
  // kanvas dengan kurva
  o.push(el(rect(300, 138, 284, 200, 2), { w: 1.4, o: 0.6 }));
  const kurva = 'M326 302C362 150 410 140 442 232S530 330 556 172';
  o.push(el(kurva, { w: 14, o: 0.08 }), el(kurva, { w: 7, o: 0.2 }), el(kurva, { w: 3.4 }));
  o.push(el(L(326, 302, 362, 150) + L(442, 232, 410, 140) + L(442, 232, 474, 324) + L(556, 172, 526, 330), { w: 1.6, o: 0.85 }));
  o.push(el(circ(362, 150, 5) + circ(410, 140, 5) + circ(474, 324, 5) + circ(526, 330, 5), { w: 1.8, fill: BG }));
  o.push(el(rect(321, 297, 10, 10) + rect(437, 227, 10, 10) + rect(551, 167, 10, 10), { w: 2.2, fill: '#f2f1ed' }));
  o.push(el(rect(312, 142, 262, 194), { w: 1.2, o: 0.4, dash: '4 6' }));

  // Keyboard
  o.push(solid(poly([[300, 462], [580, 462], [598, 482], [282, 482]]), { w: 2.4 }));
  o.push(el(L(296, 470, 584, 470) + L(292, 476, 590, 476), { w: 1.4, o: 0.5 }));
  // Tablet grafis dan pena
  o.push(solid(poly([[648, 436], [816, 436], [850, 482], [616, 482]]), { w: 2.6 }), el(poly([[660, 444], [802, 444], [828, 474], [638, 474]]), { w: 1.5, o: 0.6 }));
  o.push(el(L(700, 462, 780, 452), { w: 8 }), el(L(700, 462, 780, 452), { w: 4.6, stroke: BG }), el(L(776, 452, 790, 450.4), { w: 3 }));
  o.push(el(titik([[826, 466]]), { w: 5 }));

  // Kipas palet warna
  for (let i = 0; i < 7; i++) {
    const sudut = -48 + i * 16;
    o.push(solid(lajur(186, 466, 104, 36, sudut), { w: 2 }));
  }
  o.push(el(circ(186, 466, 6), { w: 2, fill: BG }));

  // Lembar stiker dengan garis potong
  o.push(solid(rect(704, 150, 124, 168, 5), { w: 2.6 }));
  o.push(solid(poly([[828, 280], [828, 318], [790, 318]]), { w: 2 }));
  o.push(el(bintang(746, 196, 26, 12), { w: 1.8, dash: '5 5' }), el(circ(804, 212, 20), { w: 1.8, dash: '5 5' }));
  o.push(el(rect(722, 244, 74, 40, 10), { w: 1.8, dash: '5 5' }), el('M744 268l8 8l16 -18', { w: 2.2 }));
  o.push(el(bintang(746, 196, 14, 6), { w: 2, fill: '#f2f1ed' }), el(circ(804, 212, 8), { w: 2 }));

  // Lampu meja
  o.push(el(ell(912, 430, 36, 8), { w: 2.4, fill: BG }), el('M912 424L890 340L936 276', { w: 3.2 }), el(circ(890, 340, 4) + circ(936, 276, 4), { w: 2, fill: BG }));
  o.push(solid('M916 268Q948 224 986 266Z', { w: 2.6 }));
  const cahaya = L(922, 276, 868, 420) + L(984, 270, 970, 420);
  o.push(el(cahaya, { w: 1.6, o: 0.3, dash: '4 7' }));
  return { w: 1000, h: 600, isi: o.join('') };
}

export const ILUSTRASI: Record<'web' | 'hama' | 'fiber' | 'desain', () => Adegan> = {
  fiber,
  web,
  hama,
  desain,
};

export function svgIlustrasi(k: keyof typeof ILUSTRASI, kelas = 'gbr') {
  const a = ILUSTRASI[k]();
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${kelas}" viewBox="0 0 ${a.w} ${a.h}" fill="none" stroke="${FG}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${a.isi}</svg>`;
}
