// Label penunjuk untuk ilustrasi tiap pekerjaan. Gambarnya sendiri ada di ilustrasi.ts (SVG dari kode).
// Koordinat ditulis dalam satuan gambar (lebar 1000, tinggi 600) lewat P(x, y):
//   s = awal garis penunjuk (dekat teks), a = titik yang ditunjuk pada gambar.
// sisi: teks berada di kiri (k) atau kanan (r) dari awal garis. dy: geser vertikal teks (satuan tinggi baris).
// hp: 1 = labelnya ikut tampil di layar HP.
import { ILUSTRASI, svgIlustrasi } from './ilustrasi';

export type Label = { id: string; en: string; s: number[]; a: number[]; sisi: 'k' | 'r'; dy: number; hp: 0 | 1 };
export type Ilu = { svg: string; aspek: number; label: Label[] };

const P = (x: number, y: number) => [x / 1000, y / 600];
const L = (id: string, en: string, s: number[], a: number[], sisi: 'k' | 'r', hp: 0 | 1 = 0, dy = 0): Label => ({ id, en, s, a, sisi, dy, hp });
const buat = (k: keyof typeof ILUSTRASI, label: Label[]): Ilu => {
  const g = ILUSTRASI[k]();
  return { svg: svgIlustrasi(k), aspek: g.w / g.h, label };
};

export const ILU: Record<'web' | 'hama' | 'fiber' | 'desain', Ilu> = {
  web: buat('web', [
    L('Website perusahaan (responsif)', 'Company website (responsive)', P(330, 180), P(250, 325), 'r', 1),
    L('Kode & pengembangan web', 'Code & web development', P(400, 295), P(520, 400), 'r'),
    L('Rak server', 'Server rack', P(670, 130), P(735, 255), 'k', 1),
    L('Pemeliharaan<br />& monitoring', 'Maintenance<br />& monitoring', P(300, 70), P(190, 140), 'r'),
    L('Cloud hosting', 'Cloud hosting', P(660, 40), P(740, 66), 'k', 1),
  ]),
  hama: buat('hama', [
    L('Perangkap serangga (UV&nbsp;trap)', 'Insect UV&nbsp;trap', P(420, 50), P(495, 132), 'k', 1),
    L('Checklist QC', 'QC checklist', P(736, 60), P(736, 170), 'r'),
    L('Sanitasi & keamanan pangan', 'Sanitation & food safety', P(170, 262), P(236, 325), 'k'),
    L('Inspeksi dengan senter', 'Flashlight inspection', P(318, 508), P(318, 557), 'r'),
    L('Bait station', 'Bait station', P(640, 590), P(606, 522), 'r', 1),
    L('Outlet restoran', 'Restaurant outlet', P(980, 170), P(896, 330), 'k'),
  ]),
  fiber: buat('fiber', [
    L('Tiang & ODP', 'Pole & ODP', P(690, 170), P(780, 240), 'k', 1),
    L('Kabel drop fiber optik', 'Fiber drop cable', P(560, 300), P(600, 369), 'k', 1),
    L('Rumah pelanggan (FTTH)', 'Customer home (FTTH)', P(150, 205), P(220, 268), 'k'),
    L('Gulungan kabel & alat splicing', 'Cable reel & splicing tools', P(570, 430), P(612, 458), 'k'),
  ]),
  desain: buat('desain', [
    L('Banner cetak', 'Printed banner', P(60, 62), P(106, 200), 'r'),
    L('Aplikasi desain & editing', 'Design & editing software', P(270, 48), P(275, 200), 'r'),
    L('Kurva bezier & vektor', 'Bezier curves & vectors', P(540, 48), P(442, 232), 'r', 1),
    L('Stiker potong', 'Die-cut stickers', P(850, 120), P(770, 230), 'k'),
    L('Tablet grafis', 'Graphics tablet', P(720, 545), P(740, 458), 'k', 1),
    L('Palet warna', 'Color swatches', P(150, 545), P(200, 420), 'r'),
  ]),
};
