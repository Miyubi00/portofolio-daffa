// Lapisan SVG di atas bola bumi: satelit, jalur sinyal, dan nama daerah.
import { arahBumi } from './bentuk';
import { matriks, type Pose } from './partikel';

const tempat = [
  { nama: 'Banten', lat: -6.4, lon: 106.1, dx: -78, dy: 58 },
  { nama: 'Jawa Barat', lat: -6.9, lon: 107.6, dx: 26, dy: 96 },
  { nama: 'Kalimantan', lat: 0.5, lon: 114, dx: 84, dy: -26 },
];
const jepit = (x: number) => Math.min(1, Math.max(0, x));

export function langit(svg: SVGSVGElement) {
  const buat = (nama: string, kelas = '', induk: Element = svg) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', nama);
    if (kelas) el.setAttribute('class', kelas);
    induk.append(el);
    return el;
  };
  const atur = (el: Element, a: Record<string, string | number>) => {
    for (const k in a) el.setAttribute(k, String(a[k]));
  };
  const ping = [0, 1, 2].map(() => buat('circle', 'ping'));
  const jalur = tempat.map((t) => {
    const g = buat('g');
    const el = {
      g, busur: buat('path', 'busur', g), denyut: buat('circle', 'cincin-titik', g), titik: buat('circle', 'titik', g),
      garis: buat('line', 'penunjuk', g), teks: buat('text', '', g),
    };
    el.teks.textContent = t.nama;
    atur(el.titik, { r: 4 });
    return el;
  });
  const satelit = buat('g', 'satelit');
  [[-7, -7, 14, 14], [-36, -5, 25, 10], [11, -5, 25, 10]].forEach(([x, y, width, height]) => atur(buat('rect', '', satelit), { x, y, width, height }));
  atur(buat('path', '', satelit), { d: 'M-11 0h4M7 0h4M0 7v9M-6 18a7 7 0 0 0 12 0' });

  let sejakPing = -10;
  return {
    ping(waktu: number) { sejakPing = waktu; },
    gambar(pose: Pose, D: number, W: number, H: number, hadir: number, p: number, waktu: number) {
      svg.style.opacity = String(hadir);
      svg.style.visibility = hadir > 0.01 ? 'visible' : 'hidden';
      if (hadir <= 0.01) return;
      atur(svg, { viewBox: `0 0 ${W} ${H}`, width: W, height: H });
      const m = matriks(pose.rx, pose.ry, pose.rz);
      const proyek = ([x, y, z]: number[]) => {
        const rx = (m[0] * x + m[1] * y + m[2] * z) * pose.skala + pose.x;
        const ry = (m[3] * x + m[4] * y + m[5] * z) * pose.skala + pose.y;
        const rz = (m[6] * x + m[7] * y + m[8] * z) * pose.skala;
        const k = D / (D - rz);
        return { x: W / 2 + rx * k, y: H / 2 - ry * k, depan: m[6] * x + m[7] * y + m[8] * z };
      };
      const pusat = proyek([0, 0, 0]), R = pose.skala, hp = W < 800;
      const sat = {
        x: pusat.x + Math.cos(waktu * 0.35) * Math.min(R * 0.45, W * 0.2),
        y: Math.max(96, pusat.y - R * 0.74) + Math.sin(waktu * 0.7) * 12,
      };
      satelit.setAttribute('transform', `translate(${sat.x} ${sat.y}) rotate(${Math.sin(waktu * 0.35) * 12})`);
      ping.forEach((c, i) => {
        const f = (waktu - sejakPing) * 0.8 - i * 0.18;
        atur(c, { cx: pusat.x, cy: pusat.y, r: R * (1 + jepit(f) * 0.7), opacity: f > 0 && f < 1 ? 1 - f : 0 });
      });
      tempat.forEach((t, i) => {
        const el = jalur[i];
        const q = proyek(arahBumi(t.lat, t.lon));
        const muncul = q.depan > 0.2 ? jepit((p - 0.42 - i * 0.11) / 0.2) : 0;
        el.g.setAttribute('opacity', String(jepit(muncul * 3)));
        if (!muncul) return;
        // Potong kurva Bezier supaya jalurnya tumbuh mengikuti scroll
        const c = { x: (q.x + sat.x) / 2 + (i - 1) * 90, y: Math.min(q.y, sat.y) - R * 0.12 };
        const a = { x: q.x + (c.x - q.x) * muncul, y: q.y + (c.y - q.y) * muncul };
        const b = { x: c.x + (sat.x - c.x) * muncul, y: c.y + (sat.y - c.y) * muncul };
        const u = { x: a.x + (b.x - a.x) * muncul, y: a.y + (b.y - a.y) * muncul };
        atur(el.busur, { d: `M${q.x} ${q.y}Q${a.x} ${a.y} ${u.x} ${u.y}` });
        el.busur.setAttribute('stroke-dashoffset', String(-waktu * 34));
        atur(el.titik, { cx: q.x, cy: q.y });
        const f = (waktu * 0.9 + i * 0.33) % 1;
        atur(el.denyut, { cx: q.x, cy: q.y, r: 5 + f * 22, opacity: 1 - f });
        const s = hp ? 0.72 : 1;
        const lx = Math.min(W - 112, Math.max(14, q.x + t.dx * s - (t.dx < 0 ? 40 : 0))), ly = q.y + t.dy * s;
        atur(el.garis, { x1: q.x, y1: q.y, x2: t.dx < 0 ? lx + 50 : lx - 4, y2: t.dy > 0 ? ly - 16 : ly - 5 });
        atur(el.teks, { x: lx, y: ly });
      });
    },
  };
}
