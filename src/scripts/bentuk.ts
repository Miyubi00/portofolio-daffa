// Pembuat bentuk partikel. Tiap titik: x, y, z, terang. Satuan kira-kira -1..1.
import { petaRLE } from '../data/bumi';

export type Titik = [number, number, number, number];
const r = (a = 1, b = 0) => b + Math.random() * (a - b);
const halus = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Acak urutan lalu pas-kan jumlahnya, supaya sebagian titik pun tetap mewakili bentuk utuh
export function rapikan(titik: Titik[], n: number): Float32Array {
  for (let i = titik.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [titik[i], titik[j]] = [titik[j], titik[i]];
  }
  const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) out.set(titik[i] ?? [r(2.4, -2.4), r(1.6, -1.6), r(1, -1), r(0.12)], i * 4);
  return out;
}

export function awan(n: number) {
  return rapikan(Array.from({ length: n }, (): Titik => {
    const a = r(Math.PI * 2), z = r(1, -1), s = Math.sqrt(1 - z * z), j = 1.2 + r(r(2.4));
    return [Math.cos(a) * s * j, Math.sin(a) * s * j, z * j, r(0.7, 0.1)];
  }), n);
}

export const ASPEK_FOTO = 888 / 948;

export function potret(img: HTMLImageElement, n: number) {
  const ambil = (kolom: number, baris: number) => {
    const c = document.createElement('canvas');
    c.width = kolom; c.height = baris;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(img, 0, 0, kolom, baris);
    return g.getImageData(0, 0, kolom, baris).data;
  };
  const coba = ambil(100, 107);
  let isi = 0;
  for (let i = 3; i < coba.length; i += 4) if (coba[i] > 128) isi++;
  const kolom = Math.round(Math.sqrt((n / (isi / (100 * 107))) * ASPEK_FOTO));
  const baris = Math.round(kolom / ASPEK_FOTO);
  const data = ambil(kolom, baris);
  const titik: Titik[] = [];
  for (let by = 0; by < baris; by++) {
    for (let kx = 0; kx < kolom; kx++) {
      const i = (by * kolom + kx) * 4;
      if (data[i + 3] < 128) continue;
      const lum = data[i] / 255;
      const x = ((kx + r(0.75, 0.25)) / kolom) * 2 * ASPEK_FOTO - ASPEK_FOTO;
      const y = 1 - ((by + r(0.75, 0.25)) / baris) * 2;
      const kepala = Math.sqrt(Math.max(0, 1 - (x / 0.52) ** 2 - ((y - 0.2) / 0.76) ** 2));
      titik.push([x, y, kepala * 0.34 + lum * 0.14, (0.07 + 0.93 * Math.pow(lum, 1.45)) * halus(-1, -0.72, y)]);
    }
  }
  return { data: rapikan(titik, n), jarak: 2 / baris };
}

// Gambar hitam-putih jadi debu: makin terang bagian gambarnya, makin rapat titiknya.
// x: -aspek..aspek, y: 1..-1. Titik terang agak maju ke depan supaya ada sedikit kedalaman.
export function lukisan(piksel: Uint8ClampedArray, w: number, h: number, n: number) {
  const aspek = w / h, total = w * h;
  // Tingkat hitam latar dicari otomatis (persentil 25), jadi gambar berlatar #000 sampai abu sangat gelap sama-sama bersih
  const hist = new Uint32Array(256);
  for (let i = 0; i < total; i++) hist[piksel[i * 4]]++;
  let dasar = 0;
  for (let acc = 0; dasar < 128 && (acc += hist[dasar]) < total * 0.25; dasar++);
  const tinggi = 255 - dasar;
  const kumulatif = new Float64Array(total + 1);
  let jumlah = 0;
  for (let i = 0; i < total; i++) {
    const l = Math.max(0, (piksel[i * 4] - dasar) / tinggi);
    jumlah += l < 0.07 ? 0 : Math.pow(l, 2.0);
    kumulatif[i + 1] = jumlah;
  }
  const out = new Float32Array(n * 4);
  for (let k = 0; k < n; k++) {
    const u = Math.random() * jumlah;
    let lo = 0, hi = total - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (kumulatif[mid + 1] <= u) lo = mid + 1; else hi = mid;
    }
    const l = Math.max(0, (piksel[lo * 4] - dasar) / tinggi);
    out[k * 4] = (((lo % w) + Math.random()) / w * 2 - 1) * aspek;
    out[k * 4 + 1] = 1 - (Math.floor(lo / w) + Math.random()) / h * 2;
    out[k * 4 + 2] = (l - 0.3) * 0.1 + r(0.012, -0.012);
    out[k * 4 + 3] = 0.2 + 0.8 * Math.pow(l, 0.7);
  }
  return out;
}

export function arahBumi(lat: number, lon: number): [number, number, number] {
  const a = (lat * Math.PI) / 180, o = (lon * Math.PI) / 180;
  return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)];
}

export function bumi(n: number) {
  const peta = new Uint8Array(720 * 360);
  let p = 0;
  for (const run of petaRLE.split('.')) {
    const panjang = parseInt(run.slice(1), 16);
    peta.fill(Number(run[0]), p, p + panjang);
    p += panjang;
  }
  const cek = (lat: number, lon: number) =>
    peta[Math.min(359, Math.floor((90 - lat) * 2)) * 720 + Math.min(719, Math.floor((lon + 180) * 2))];
  const titik: Titik[] = [];
  const bola = (lat: number, lon: number, terang: number, j = 1) => {
    const [x, y, z] = arahBumi(lat, lon);
    titik.push([x * j, y * j, z * j, terang]);
  };
  // Indonesia: paling rapat dan paling terang
  for (let k = 0; k < n * 0.16; ) {
    const lat = r(6, -11), lon = r(141, 95);
    if (cek(lat, lon) === 2) { bola(lat, lon, r(1, 0.72), 1.006); k++; }
  }
  // Daratan lain, tersebar rata (spiral Fibonacci)
  const M = Math.round(n * 1.9), emas = 180 * (3 - Math.sqrt(5));
  let darat = 0;
  for (let i = 0; i < M && darat < n * 0.58; i++) {
    const lat = (Math.asin(1 - (2 * ((i * 0.618034 * 7919) % M)) / M) * 180) / Math.PI;
    const lon = ((i * emas) % 360) - 180;
    if (cek(lat, lon) === 1) { bola(lat, lon, r(0.56, 0.38)); darat++; }
  }
  for (let i = 0; i < n * 0.13; i++) {
    if (i % 2) bola(Math.round(r(75, -75) / 20) * 20, r(180, -180), 0.14);
    else bola(r(85, -85), Math.round(r(180, -180) / 20) * 20, 0.12);
  }
  // Cincin orbit
  for (let i = 0; i < n * 0.07; i++) {
    const a = r(Math.PI * 2), j = r(1.44, 1.38);
    titik.push([Math.cos(a) * j, Math.sin(a) * j * 0.28, Math.sin(a) * j * 0.96, r(0.45, 0.1)]);
  }
  return rapikan(titik, n);
}

export function terowongan(n: number) {
  const helai = 64;
  return rapikan(Array.from({ length: n }, (_, i): Titik => {
    const k = i % helai, j = 0.78 + ((k * 7) % 11) * 0.075;
    const paket = Math.random() < 0.62, ekor = Math.random();
    const z = paket ? (((k * 0.618 + Math.floor(r(3)) / 3) * 8) % 8) + ekor * 0.7 : r(8);
    const a = (k / helai) * Math.PI * 2 + z * 0.09 + r(0.006, -0.006);
    return [Math.cos(a) * j, Math.sin(a) * j, z, paket ? 0.18 + 0.82 * ekor * ekor : r(0.34, 0.16)];
  }), n);
}

export function gelombang(n: number) {
  const kolom = Math.round(Math.sqrt(n * 1.6)), baris = Math.ceil(n / kolom);
  const titik: Titik[] = [];
  for (let b = 0; b < baris; b++)
    for (let k = 0; k < kolom; k++)
      titik.push([(k / (kolom - 1)) * 5 - 2.5, 0, (b / (baris - 1)) * 3.6 - 2.6, 0.38]);
  return rapikan(titik, n);
}

export function tulisan(n: number, teks: string) {
  const c = document.createElement('canvas');
  c.width = 1200; c.height = 520;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.font = 'italic 500 440px "Bodoni Moda Variable", serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const skala = Math.min(1, 1120 / g.measureText(teks).width);
  g.translate(600, 260);
  g.scale(skala, skala);
  g.fillText(teks, 0, 0);
  const data = g.getImageData(0, 0, 1200, 520).data;
  const isi: number[] = [];
  for (let y = 0; y < 520; y += 2) for (let x = 0; x < 1200; x += 2) if (data[(y * 1200 + x) * 4 + 3] > 128) isi.push(x, y);
  const titik: Titik[] = [];
  const m = isi.length / 2;
  for (let i = 0; i < n * 0.86; i++) {
    const j = Math.floor(Math.random() * m) * 2;
    titik.push([(isi[j] + r(1.5, -1.5) - 600) / 560, (260 - isi[j + 1] + r(1.5, -1.5)) / 560, r(0.07, -0.07), r(0.85, 0.35)]);
  }
  return rapikan(titik, n);
}
