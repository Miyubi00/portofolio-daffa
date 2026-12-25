import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import Lenis from 'lenis';
import { mesinPartikel, JENIS, type Pose } from './partikel';
import * as bentuk from './bentuk';
import { langit } from './orbit';
import { chipFisika } from './chip';
import { ledak } from './seru';
import { petaLogo, titikLogo } from './logo3d';
import { bahasa, t as bhs, terapkan, gantiBahasa, mintaBahasa, pasangPengganti, type Bahasa } from './bahasa';
import './terminal';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const semua = (s: string) => gsap.utils.toArray<HTMLElement>(s);
const akar = document.documentElement;
const gerak = akar.classList.contains('gerak');
const jepit = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const halus = (a: number, b: number, x: number) => {
  const t = jepit((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const campur = (a: number, b: number, t: number) => a + (b - a) * t;

const POTRET = 0, BUMI = 1, LOGO = 2, GELOMBANG = 3, HALO = 4, AWAN = 5, ILU0 = 6; // ILU0.. = gambar tiap pekerjaan

/* ---------- Navigasi dan menu (jalan di semua mode) ---------- */
let lenis: Lenis | null = null;
const tujuan: Record<string, () => number> = {};
function ke(id: string) {
  const el = document.getElementById(id);
  const y = tujuan[id]?.() ?? (el ? el.getBoundingClientRect().top + scrollY : 0);
  if (lenis) lenis.scrollTo(y, { duration: 1.8, force: true });
  else scrollTo({ top: y });
}
const menu = $<HTMLDialogElement>('.menu');
$('.buka-menu').addEventListener('click', () => {
  menu.showModal();
  lenis?.stop();
  if (gerak) gsap.fromTo('.menu li', { y: 70, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.8, ease: 'expo.out' });
});
$('.tutup-menu').addEventListener('click', () => menu.close());
menu.addEventListener('close', () => lenis?.start());
semua('[data-ke]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  if (menu.open) menu.close();
  lenis?.start();
  ke(a.dataset.ke!);
}));
terapkan();
let ubahBahasa: (ke: Bahasa) => void = gantiBahasa;
semua('.bahasa button').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.b !== bahasa()) ubahBahasa(b.dataset.b as Bahasa);
}));
const salin = $<HTMLButtonElement>('.salin'), isiSalin = salin.innerHTML;
salin.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(salin.dataset.surel!);
    salin.textContent = bhs('Tersalin', 'Copied');
  } catch {
    salin.textContent = bhs('Salin manual di bawah', 'Copy it from below');
  }
  setTimeout(() => (salin.innerHTML = isiSalin), 2200);
});

async function mulai() {
  const muat = $<HTMLElement>('.muat');
  muat.dataset.jalan = '1';
  const img = $<HTMLImageElement>('.foto img');
  await Promise.all([img.decode(), document.fonts.load('italic 500 100px "Bodoni Moda Variable"'), document.fonts.ready]);
  if (!gerak) { muat.remove(); return; }

  history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* ---------- Partikel ---------- */
  const N = innerWidth < 800 ? 18000 : 52000;
  const gambarIlu = semua('.gbr') as unknown as SVGSVGElement[];
  const adeganEl = semua('.adegan'), kad = adeganEl.map((a) => a.querySelector<HTMLElement>('.kad')!);
  const aspekIlu = kad.map((k) => Number(k.dataset.aspek));
  const mesin = mesinPartikel($<HTMLCanvasElement>('.gl'), N);
  let jarakPotret = 0.007;
  if (mesin) {
    const p = bentuk.potret(img, N);
    jarakPotret = p.jarak;
    mesin.isi(POTRET, p.data);
    // Tiap bentuk dihitung di giliran terpisah supaya HP tidak macet saat memuat
    const jeda = () => new Promise<void>((r) => setTimeout(r));
    await jeda();
    mesin.isi(AWAN, bentuk.awan(N));
    await jeda();
    mesin.isi(BUMI, bentuk.bumi(N), JENIS.bumi);
    await jeda();
    const peta = petaLogo();
    mesin.isi(LOGO, titikLogo(peta, N), JENIS.logo);
    await jeda();
    mesin.isi(GELOMBANG, bentuk.gelombang(N), JENIS.gelombang);
    await jeda();
    mesin.isi(HALO, bentuk.tulisan(N, bhs('Halo.', 'Hello.')));
    // Gambar tiap pekerjaan dimuat belakangan; kalau gagal, debunya tetap berkumpul walau berupa awan
    gambarIlu.forEach(async (g, i) => {
      try {
        // SVG digambar ke kanvas hitam; piksel yang terang jadi tempat debu berkumpul
        const salin = g.cloneNode(true) as SVGSVGElement;
        ['style', 'class'].forEach((n) => salin.removeAttribute(n));
        const lebar = innerWidth < 800 ? 900 : 1400, tinggi = Math.round(lebar / aspekIlu[i]);
        salin.setAttribute('width', String(lebar)); salin.setAttribute('height', String(tinggi));
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(salin));
        await img.decode();
        const c = document.createElement('canvas');
        c.width = lebar; c.height = tinggi;
        const x = c.getContext('2d', { willReadFrequently: true })!;
        x.fillStyle = '#000'; x.fillRect(0, 0, lebar, tinggi);
        x.drawImage(img, 0, 0, lebar, tinggi);
        await new Promise((r) => setTimeout(r, 250 * i));
        mesin.isi(ILU0 + i, bentuk.lukisan(x.getImageData(0, 0, lebar, tinggi).data, lebar, tinggi, N));
      } catch { mesin.isi(ILU0 + i, bentuk.awan(N)); }
    });
  } else akar.classList.add('tanpa-gl');

  let W = akar.clientWidth, H = innerHeight;
  const P = { hero: 0, orbit: 0, karya: 0 };
  const tikus = { x: -9999, y: -9999, tx: 0, ty: 0, nx: 0, ny: 0, kuat: 0, mau: 0 };
  const kejut = { x: 0, y: 0, umur: 1 };
  const masuk = { t: 0 };
  let putarManual = 0, waktuKini = 0;
  let putarLogo = 0, lajuLogo = 0, tarikLogo: number | null = null;

  // Logo Loverse: di kanan pada layar lebar, di atas judul pada HP
  const logoDasar = (w: number, h: number) => {
    const hp = w < 800, skala = hp ? Math.min(w * 0.4, h * 0.19) : Math.min(w * 0.19, h * 0.34);
    return { hp, skala, x: hp ? 0 : w * 0.25, y: hp ? h * 0.22 : h * 0.07 };
  };

  // Tempat gambar tiap pekerjaan: kanan pada layar lebar, atas pada HP. Hasilnya dipakai partikel dan label.
  const bingkai = (aspek: number) => {
    const hp = W < 800;
    const lebar = hp ? W * 0.98 : Math.min(W * 0.57, H * 0.82 * aspek);
    const skala = lebar / (2 * aspek);
    const cx = hp ? W / 2 : W * 0.685, cy = hp ? Math.max(74 + skala, H * 0.31) : H * 0.5;
    return { skala, cx, cy, lebar, tinggi: skala * 2 };
  };

  function pose(i: number): Pose {
    const hp = W < 800, kecil = Math.min(W, H);
    const dasar = { skala: 1, x: 0, y: 0, rx: 0, ry: 0, rz: 0, ukuran: hp ? 1.8 : 2.1, datar: 1, alir: 0 };
    if (i === POTRET) {
      const skala = hp ? Math.min(W * 0.66, H * 0.36) : Math.min(H * 0.47, W * 0.34);
      const bebas = 1 - halus(0.01, 0.15, P.hero); // 3D di awal, rata saat foto tercetak
      return {
        ...dasar, skala, x: hp ? 0 : W * 0.08, y: -H / 2 + skala + (hp ? H * 0.19 : 0),
        ry: tikus.nx * 0.1 * bebas, rx: tikus.ny * 0.05 * bebas, datar: bebas,
        ukuran: Math.max(1.4, jarakPotret * skala * 1.32),
      };
    }
    if (i === BUMI) {
      const p = halus(0, 0.72, P.orbit);
      return {
        ...dasar, skala: (hp ? W * 0.4 : kecil * 0.36) * (0.86 + 0.84 * p),
        x: hp ? 0 : W * 0.17, y: hp ? H * 0.13 : -H * 0.02,
        ry: (-111 * Math.PI) / 180 + (1 - p) * 2.6 + putarManual + tikus.nx * 0.08,
        rx: campur(0.42, 0.07, p) + tikus.ny * 0.06, ukuran: hp ? 1.7 : 2.1,
      };
    }
    if (i === LOGO) {
      const lepas = halus(0.03, 0.2, P.karya); // berputar menjauh saat kartu datang
      const d = logoDasar(W, H);
      return {
        ...dasar,
        skala: d.skala * (1 - 0.18 * lepas),
        x: d.hp ? 0 : d.x - W * 0.08 * lepas, y: d.y,
        rx: 0.05 + tikus.ny * 0.2,
        ry: Math.sin(waktuKini * 0.55) * 0.36 + tikus.nx * 0.34 + putarLogo + lepas * 2.4,
      };
    }
    if (i >= ILU0 && i < ILU0 + aspekIlu.length) {
      const f = bingkai(aspekIlu[i - ILU0]);
      return { ...dasar, skala: f.skala, x: f.cx - W / 2, y: H / 2 - f.cy, ry: tikus.nx * 0.07, rx: tikus.ny * 0.04, ukuran: hp ? 1.3 : 1.55 };
    }
    if (i === GELOMBANG) return { ...dasar, skala: Math.max(W * 0.55, H * 0.6), y: -H * 0.3, rx: 0.34, ry: tikus.nx * 0.12 };
    if (i === HALO) {
      return { ...dasar, skala: hp ? Math.min(W * 0.46, H * 0.27) : Math.min(W * 0.34, H * 0.5), y: H * (hp ? 0.25 : 0.235), ry: tikus.nx * 0.3, rx: tikus.ny * 0.14, ukuran: hp ? 1.8 : 2.3 };
    }
    return { ...dasar, skala: kecil * 0.5, ry: waktuKini * 0.15 };
  }

  /* ---------- Posisi foto asli tepat di atas partikel ---------- */
  const foto = $<HTMLElement>('.foto'), sentuh = $<HTMLElement>('.sentuh');
  function letakkan() {
    W = akar.clientWidth;
    H = innerHeight;
    mesin?.ukur(W, H);
    const gl = $<HTMLElement>('.gl');
    gl.style.width = `${W}px`;
    gl.style.height = `${H}px`;
    const p = pose(POTRET);
    const h = p.skala * 2, w = h * bentuk.ASPEK_FOTO, x = W / 2 + p.x - w / 2, y = H / 2 - p.y - h / 2;
    Object.assign(foto.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    Object.assign(sentuh.style, { left: `${x + w * 0.27}px`, top: `${y + h * 0.13}px`, width: `${w * 0.46}px`, height: `${h * 0.5}px` });
    // Bingkai gambar tiap pekerjaan, lengkap dengan garis penunjuk label
    kad.forEach((k, i) => {
      const f = bingkai(aspekIlu[i]);
      Object.assign(k.style, { left: `${f.cx - f.lebar / 2}px`, top: `${f.cy - f.skala}px`, width: `${f.lebar}px`, height: `${f.tinggi}px` });
      k.querySelector('svg.gar')!.setAttribute('viewBox', `0 0 ${f.lebar} ${f.tinggi}`);
      k.querySelectorAll<SVGLineElement>('line').forEach((l) => {
        const [sx, sy] = l.dataset.s!.split(',').map(Number), [ax, ay] = l.dataset.a!.split(',').map(Number);
        l.setAttribute('pathLength', '1');
        l.setAttribute('x1', String(sx * f.lebar)); l.setAttribute('y1', String(sy * f.tinggi));
        l.setAttribute('x2', String(ax * f.lebar)); l.setAttribute('y2', String(ay * f.tinggi));
      });
      // Teks label dibungkus kalau mepet tepi layar
      k.querySelectorAll<HTMLElement>('.lab').forEach((l) => {
        const kiri = f.cx - f.lebar / 2 + parseFloat(l.style.getPropertyValue('--sx')) * f.lebar, fs = parseFloat(getComputedStyle(l).fontSize);
        const sisa = l.dataset.sisi === 'r' ? W - 14 - kiri - 9 : kiri - 14 - 9;
        l.style.maxWidth = `${Math.max(fs * 4, Math.min(sisa, fs * 11.5))}px`;
      });
    });
  }
  letakkan();
  addEventListener('resize', letakkan);

  /* ---------- Scroll ---------- */
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
  let kecepatan = 0;
  lenis.on('scroll', (l: Lenis) => { kecepatan = l.velocity; ScrollTrigger.update(); });
  lenis.stop();

  const stHero = ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: '+=190%', pin: true });

  semua('.kata p > [data-l]').forEach((b) => {
    gsap.fromTo(b.querySelectorAll('.k'), { opacity: 0.1 }, { opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.kata p', start: 'top 78%', end: 'bottom 48%', scrub: true } });
  });

  const stOrbit = ScrollTrigger.create({ trigger: '.orbit', start: 'top top', end: '+=200%', pin: true });

  // Adegan pekerjaan: tiap gambar ditahan sebentar, lalu debunya buyar dan berkumpul jadi gambar berikutnya
  const K = adeganEl.length;
  const tahanK = () => innerHeight * 0.95, ubahK = () => innerHeight * 0.5;
  const stKerja = ScrollTrigger.create({ trigger: '.kerja', start: 'top top', end: () => `+=${K * tahanK() + (K - 1) * ubahK()}`, pin: true, invalidateOnRefresh: true });
  let rg: number[][] = [];
  const ukurKerja = () => { rg = adeganEl.map((_, i) => { const a = stKerja.start + i * (tahanK() + ubahK()); return [a, a + tahanK()]; }); };

  // Jalur Loverse: judul, kartu, dan penutup bergeser mendatar
  const rel = $<HTMLElement>('.rel');
  let jarakRel = 1;
  const jarak = () => Math.max(0, rel.scrollWidth - akar.clientWidth);
  const tlKarya = gsap.timeline({ scrollTrigger: { trigger: '.karya', start: 'top top', end: () => `+=${jarak() * 1.15 + innerHeight * 0.6}`, pin: true, scrub: 0.5, invalidateOnRefresh: true } });
  tlKarya.to({}, { duration: 0.1 }).to(rel, { x: () => -jarak(), ease: 'none', duration: 0.84 }).to({}, { duration: 0.06 });
  const stKarya = tlKarya.scrollTrigger!;
  ukurKerja();
  ScrollTrigger.addEventListener('refresh', ukurKerja);
  const stCoba = ScrollTrigger.create({ trigger: '.coba', start: 'top 60%', end: 'bottom 75%' });

  const chip = chipFisika($('.arena'));
  ScrollTrigger.create({ trigger: '.arena', start: 'top 72%', once: true, onEnter: () => chip.mulai() });
  $('.kocok').addEventListener('click', () => { chip.kocok(); });

  semua('.jalan > div').forEach((el) => {
    gsap.fromTo(el, { xPercent: 0 }, { xPercent: -45, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  });

  const stFoot = ScrollTrigger.create({ trigger: 'footer', start: 'top 40%', end: 'max' });

  const judulAdegan = new Map<Element, gsap.core.Tween>();
  semua('.belah').forEach((el) => {
    // Judul dua bahasa dipecah per bahasa, urutan muncul hurufnya dihitung sendiri-sendiri
    const perBahasa = [...el.querySelectorAll<HTMLElement>(':scope > [data-l]')];
    const urutan = new Map<Element, number>();
    const adeganInduk = el.closest('.adegan'); // judul adegan muncul saat gambarnya jadi, bukan saat halaman discroll
    const huruf = (perBahasa.length ? perBahasa : [el]).flatMap((b) => {
      const s = SplitText.create(b, { type: 'words,chars', aria: 'none' });
      s.chars.forEach((c, i) => urutan.set(c, i));
      return s.chars;
    });
    const anim = gsap.from(huruf, { opacity: 0, yPercent: 55, rotateX: -90, transformOrigin: '50% 100%', stagger: (_i: number, c: Element) => urutan.get(c)! * 0.028, duration: 1, ease: 'expo.out',
      paused: !!adeganInduk, scrollTrigger: adeganInduk ? undefined : { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' } });
    if (adeganInduk) judulAdegan.set(adeganInduk, anim);
  });
  semua('.naik').forEach((el) => gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 93%' } }));

  Object.assign(tujuan, {
    atas: () => 0,
    orbit: () => stOrbit.start + (stOrbit.end - stOrbit.start) * 0.78,
    project: () => stKarya.start + 2,
    kontak: () => ScrollTrigger.maxScroll(window),
  });
  const catat = () => {
    ([['.hero', stHero], ['.orbit', stOrbit], ['.kerja', stKerja], ['.karya', stKarya]] as const).forEach(([s, st]) => {
      $<HTMLElement>(s).dataset.awal = String(Math.round(st.start));
      $<HTMLElement>(s).dataset.akhir = String(Math.round(st.end));
    });
    $<HTMLElement>('.karya').dataset.jarak = String(Math.round(jarakRel));
  };
  ScrollTrigger.addEventListener('refresh', catat);

  // Ganti bahasa: panjang teks berubah, jadi posisi baca dipertahankan per bagian
  const awalBagian = () => {
    const pin: Record<string, ScrollTrigger> = { '.hero': stHero, '.orbit': stOrbit, '.kerja': stKerja, '.karya': stKarya };
    const daftar = ['.hero', '.kata', '.orbit', '.kerja', '.karya', '.coba', '.bekal', 'footer'].map((s) => pin[s]?.start ?? $(s).getBoundingClientRect().top + scrollY);
    return [...daftar, ScrollTrigger.maxScroll(window)];
  };
  ubahBahasa = (ke) => {
    const lama = awalBagian(), y = scrollY;
    let i = 0;
    while (i < lama.length - 2 && lama[i + 1] <= y + 1) i++;
    const bagian = (y - lama[i]) / Math.max(1, lama[i + 1] - lama[i]);
    gantiBahasa(ke);
    ScrollTrigger.refresh();
    const baru = awalBagian();
    lenis!.scrollTo(baru[i] + bagian * (baru[i + 1] - baru[i]), { immediate: true, force: true });
    gsap.fromTo('main', { opacity: 0 }, { opacity: 1, duration: 0.5, clearProps: 'opacity' });
  };
  pasangPengganti(ubahBahasa);

  // Bentuk mana yang tampil pada posisi scroll tertentu: [dari, ke, progres]
  function adegan(y: number): [number, number, number] {
    const tahan: [number, number, number][] = [
      [POTRET, -1e9, stHero.start + (stHero.end - stHero.start) * 0.74],
      [BUMI, stOrbit.start - H * 0.1, stOrbit.end],
      ...rg.map(([a, b], i): [number, number, number] => [ILU0 + i, a, b]),
      [LOGO, stKarya.start, stKarya.end],
      [GELOMBANG, stCoba.start, stCoba.end],
      [HALO, stFoot.start, 1e9],
    ];
    for (let k = 0; k < tahan.length; k++) {
      const [i, dari, sampai] = tahan[k];
      if (y > sampai) continue;
      if (y >= dari || k === 0) return [i, i, 0];
      const [j, , akhir] = tahan[k - 1];
      return [j, i, jepit((y - akhir) / (dari - akhir))];
    }
    return [HALO, HALO, 0];
  }

  const terang = (i: number) => {
    if (i === POTRET) return 1 - 0.95 * halus(0.17, 0.44, P.hero) * (1 - halus(0.6, 0.74, P.hero));
    if (i === LOGO) return 1 - 0.86 * halus(0.07, 0.22, P.karya);
    if (i === GELOMBANG) return 0.5;
    return 1;
  };

  /* ---------- Interaksi ---------- */
  addEventListener('pointermove', (e) => {
    tikus.x = e.clientX - W / 2;
    tikus.y = H / 2 - e.clientY;
    tikus.tx = (e.clientX / W) * 2 - 1;
    tikus.ty = (e.clientY / H) * 2 - 1;
    tikus.mau = 1;
  });
  const diam = () => { tikus.mau = 0; };
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') diam(); });
  addEventListener('pointercancel', diam);
  akar.addEventListener('pointerleave', diam);
  const guncang = (x: number, y: number) => Object.assign(kejut, { x: x - W / 2, y: H / 2 - y, umur: 0 });

  sentuh.addEventListener('click', (e) => {
    const r = sentuh.getBoundingClientRect();
    guncang(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  });
  addEventListener('kejutkan', (e) => { const d = (e as CustomEvent<{ x: number; y: number }>).detail; guncang(d.x, d.y); });

  // Logo dari debu bisa diputar
  const pegang = $<HTMLElement>('.pegang');
  pegang.addEventListener('pointerdown', (e) => { tarikLogo = e.clientX; lajuLogo = 0; pegang.setPointerCapture(e.pointerId); });
  pegang.addEventListener('pointermove', (e) => {
    if (tarikLogo === null) return;
    lajuLogo = (e.clientX - tarikLogo) * 0.011;
    putarLogo += lajuLogo;
    tarikLogo = e.clientX;
  });
  const lepasLogo = () => { tarikLogo = null; };
  pegang.addEventListener('pointerup', lepasLogo);
  pegang.addEventListener('pointercancel', lepasLogo);
  pegang.addEventListener('click', (e) => {
    guncang(e.clientX, e.clientY);
    ledak(e.clientX, e.clientY, 26, 7);
  });

  const lapisan = langit($<SVGSVGElement>('.langit'));
  const area = $<HTMLElement>('.putar');
  let seret: number | null = null, disentuh = 0;
  area.addEventListener('pointerdown', (e) => { seret = e.clientX; });
  area.addEventListener('pointermove', (e) => {
    if (seret === null) return;
    putarManual += (e.clientX - seret) * 0.006;
    disentuh = waktuKini;
    seret = e.clientX;
  });
  addEventListener('pointerup', () => { seret = null; });
  addEventListener('pointercancel', () => { seret = null; });
  area.addEventListener('click', (e) => {
    lapisan.ping(waktuKini);
    guncang(e.clientX, e.clientY);
  });

  if (matchMedia('(pointer: fine)').matches) {
    semua('.tombol, .atas button').forEach((t) => {
      const x = gsap.quickTo(t, 'x', { duration: 0.5, ease: 'power3.out' }), y = gsap.quickTo(t, 'y', { duration: 0.5, ease: 'power3.out' });
      t.addEventListener('pointermove', (e) => {
        const r = t.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.28);
        y((e.clientY - r.top - r.height / 2) * 0.42);
      });
      t.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }

  /* ---------- Putaran utama ---------- */
  const hero = $('.hero'), satu = $<HTMLElement>('.satu'), dua = $<HTMLElement>('.dua');
  const peran = $<HTMLElement>('.peran'), petunjuk = $<HTMLElement>('.petunjuk');
  const kata = $('.kata'), karya = $('.karya'), bekal = $('.bekal');
  const kartu = semua('.undangan');
  let tengah: number[] = [];
  const ukurRel = () => {
    tengah = kartu.map((k) => k.offsetLeft + k.offsetWidth / 2);
    jarakRel = Math.max(1, jarak());
  };
  ukurRel();
  ScrollTrigger.addEventListener('refresh', ukurRel);
  const kenyal = semua('.kenyal');
  const bar = $<HTMLElement>('.progres i');
  let miring = 0, kosong = false, hitung = 0, total = 0, turun = 0;
  const penuh = new URLSearchParams(location.search).has('penuh'); // ?penuh = jangan turunkan mutu
  const dekat = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.bottom > -H * 0.2 && r.top < H * 1.2;
  };

  const nav = $<HTMLElement>('.atas');
  let yLalu = 0;
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add((waktu, dt) => {
    waktuKini = waktu;
    lenis!.raf(waktu * 1000);
    P.hero = stHero.progress;
    P.orbit = stOrbit.progress;
    const geser = -Number(gsap.getProperty(rel, 'x')) || 0;
    P.karya = jepit(geser / Math.max(1, jarakRel));
    tikus.nx += (tikus.tx - tikus.nx) * 0.06;
    tikus.ny += (tikus.ty - tikus.ny) * 0.06;
    tikus.kuat += (tikus.mau - tikus.kuat) * 0.08;
    if (kejut.umur < 1) kejut.umur = Math.min(1, kejut.umur + dt / 1100);
    // Setelah diputar tangan, bumi pelan-pelan kembali menghadap Indonesia
    if (seret === null && waktu - disentuh > 3) putarManual += (Math.round(putarManual / 6.2832) * 6.2832 - putarManual) * 0.02;
    // Logo meluncur setelah dilempar, lalu kembali menghadap depan
    if (tarikLogo === null) {
      putarLogo += lajuLogo;
      lajuLogo *= 0.94;
      if (Math.abs(lajuLogo) < 0.015) putarLogo += (Math.round(putarLogo / 6.2832) * 6.2832 - putarLogo) * 0.035;
    }

    const y = scrollY;
    if (Math.abs(y - yLalu) > 3) {
      nav.classList.toggle('sembunyi', y > yLalu && y > H);
      yLalu = y;
    }
    const [a, b, t] = masuk.t < 1 ? [AWAN, POTRET, masuk.t] : adegan(y);

    // Hero: foto tercetak, nama membelah
    if (dekat(hero)) {
      const cetak = halus(0.15, 0.45, P.hero), pudar = halus(0.6, 0.73, P.hero);
      foto.style.opacity = String(cetak * (1 - pudar));
      foto.style.setProperty('--r', `${cetak * 125}%`);
      const belah = halus(0.1, 0.6, P.hero), pergi = halus(0.64, 0.9, P.hero);
      satu.style.transform = `translateX(${-(belah * 5 + pergi * 70)}vw)`;
      dua.style.transform = `translateX(${belah * 4 + pergi * 100}vw)`;
      satu.style.opacity = dua.style.opacity = String(1 - halus(0.55, 1, pergi));
      (hero as HTMLElement).style.setProperty('--gelap', String(1 - pudar));
      if (masuk.t >= 1) {
        peran.style.opacity = String(1 - pergi);
        petunjuk.style.opacity = String(1 - halus(0.01, 0.08, P.hero));
      }
      sentuh.style.visibility = P.hero < 0.7 ? 'visible' : 'hidden';
    }

    // Kartu Loverse melengkung mengikuti posisinya di layar
    if (dekat(karya)) {
      kartu.forEach((k, i) => {
        const o = jepit((tengah[i] - geser - W / 2) / W, -1, 1);
        k.style.transform = `translateY(${o * o * 90}px) rotate(${o * 9}deg)`;
      });
    }
    // Adegan pekerjaan: teks muncul begitu debunya berkumpul, label menyusul satu per satu
    const ub = ubahK();
    adeganEl.forEach((el, i) => {
      const [a, b] = rg[i], habis = i === K - 1 ? b - H * 0.1 : b - 0.12 * ub;
      const aktif = y > a - 0.3 * ub && y < habis, tiba = y > a - 0.05 * ub && y < habis;
      if (aktif !== el.classList.contains('aktif')) {
        el.classList.toggle('aktif', aktif);
        const j = judulAdegan.get(el);
        if (aktif) j?.play(); else j?.reverse();
      }
      if (tiba !== el.classList.contains('tiba')) el.classList.toggle('tiba', tiba);
    });
    chip.detak();

    miring += (jepit(kecepatan * 0.09, -5, 5) - miring) * 0.1;
    kecepatan *= 0.9;
    kenyal.forEach((el) => (el.style.transform = `skewY(${miring * 0.6}deg)`));
    bar.style.transform = `scaleX(${y / Math.max(1, ScrollTrigger.maxScroll(window))})`;

    const rk = kata.getBoundingClientRect();
    const redupKata = halus(H * 0.95, H * 0.4, rk.top) * halus(H * 0.08, H * 0.65, rk.bottom);

    const hadir = a === BUMI && b === BUMI ? 1 : b === BUMI ? halus(0.75, 1, t) : a === BUMI ? 1 - halus(0, 0.2, t) : 0;
    lapisan.gambar(pose(BUMI), mesin?.D ?? 1500, W, H, hadir, P.orbit, waktu);

    if (!mesin) return;

    // Logo Loverse tampil sebagai debu putih; area putar mengikuti bentuknya
    const hadirLogo = a === LOGO && b === LOGO ? 1 : b === LOGO ? halus(0.8, 1, t) : a === LOGO ? 1 - halus(0, 0.18, t) : 0;
    const pl = pose(LOGO);
    const bisaPegang = hadirLogo > 0.5 && P.karya < 0.12;
    pegang.style.visibility = bisaPegang ? 'visible' : 'hidden';
    if (bisaPegang) {
      pegang.style.width = `${pl.skala * 2}px`;
      pegang.style.height = `${pl.skala * 1.6}px`;
      pegang.style.transform = `translate(${W / 2 + pl.x - pl.skala}px, ${H / 2 - pl.y - pl.skala * 0.8}px)`;
    }

    const rb = bekal.getBoundingClientRect();
    if (rb.top <= 0 && rb.bottom >= H) {
      if (!kosong) mesin.kosongkan();
      kosong = true;
      return;
    }
    kosong = false;
    // Wajah tidak didorong kursor supaya tidak penyok
    const diWajah = a === POTRET && b === POTRET ? 1 : b === POTRET ? t : a === POTRET ? 1 - t : 0;
    mesin.gambar({
      a, b, t, poseA: pose(a), poseB: pose(b), waktu,
      opacity: campur(terang(a), terang(b), t) * (1 - 0.74 * redupKata),
      mouse: { x: tikus.x, y: tikus.y, kuat: tikus.kuat * (1 - diWajah) },
      kejut,
    });

    // Turunkan jumlah partikel kalau perangkatnya kewalahan
    if (!penuh && masuk.t >= 1 && turun < 3 && !document.hidden && dt < 200) {
      total += dt;
      if (++hitung === 90) {
        if (total / 90 > 28) { mesin.tampil = Math.max(8000, Math.floor(mesin.tampil * 0.66)); turun++; }
        hitung = total = 0;
      }
    }
  });

  /* ---------- Pembuka ---------- */
  const huruf = SplitText.create('.hero h1 span', { type: 'chars', aria: 'none' });
  const angka = { n: 0 };
  gsap.timeline({ onComplete: () => lenis!.start() })
    .to(angka, { n: 100, duration: 0.9, ease: 'power2.inOut', onUpdate: () => {
      $('.muat .angka').textContent = String(Math.round(angka.n));
      $<HTMLElement>('.muat .garis i').style.transform = `scaleX(${angka.n / 100})`;
    } })
    .to(muat, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' })
    .set(muat, { display: 'none' })
    .to(masuk, { t: 1, duration: 2.3, ease: 'power1.inOut' }, '-=0.45')
    .from(huruf.chars, { yPercent: 70, opacity: 0, rotateX: -90, transformOrigin: '50% 100%', stagger: 0.045, duration: 1.2, ease: 'expo.out' }, '-=1.7')
    .from('.peran, .petunjuk, .atas', { opacity: 0, duration: 0.9 }, '-=0.9');

  const gelar = () => [bhs('Teknisi VSAT', 'VSAT technician'), bhs('Teknisi fiber optik', 'Fiber optic technician'), 'AI-assisted web developer'];
  let g = 2;
  setInterval(() => {
    if (document.hidden || P.hero > 0.7) return;
    g = (g + 1) % 3;
    gsap.to('.ganti', { duration: 1, scrambleText: { text: gelar()[g], chars: 'lowerCase', speed: 0.6 } });
  }, 3200);
  addEventListener('ganti-bahasa', () => {
    gsap.killTweensOf('.ganti');
    $('.ganti').textContent = gelar()[g];
    mesin?.isi(HALO, bentuk.tulisan(N, bhs('Halo.', 'Hello.')));
  });

  ScrollTrigger.refresh();
  catat();
}

mulai().catch((e) => {
  document.querySelector('.muat')?.remove();
  document.documentElement.classList.remove('gerak');
  console.error(e);
});
