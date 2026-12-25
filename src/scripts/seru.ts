// Percikan klik, kursor, dan kartu bolak-balik.
import { pilih } from './bahasa';

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const gerak = document.documentElement.classList.contains('gerak');

/* ---------- Percikan ---------- */
const kanvas = $<HTMLCanvasElement>('.efek');
const ctx = kanvas.getContext('2d')!;
let titik: { x: number; y: number; vx: number; vy: number; umur: number }[] = [];
let cincin: { x: number; y: number; r: number }[] = [];
let jalan = false;

export function ledak(x: number, y: number, n = 12, daya = 5) {
  if (!gerak) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 7, v = daya * (0.3 + Math.random());
    titik.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, umur: 1 });
  }
  cincin.push({ x, y, r: 4 });
  if (!jalan) { jalan = true; kanvas.style.display = 'block'; requestAnimationFrame(gambar); }
}

function gambar() {
  if (kanvas.width !== innerWidth || kanvas.height !== innerHeight) { kanvas.width = innerWidth; kanvas.height = innerHeight; }
  ctx.clearRect(0, 0, kanvas.width, kanvas.height);
  ctx.strokeStyle = '#fff';
  titik = titik.filter((p) => (p.umur -= 0.022) > 0);
  titik.forEach((p) => {
    p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.08;
    ctx.globalAlpha = p.umur; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); ctx.stroke();
  });
  cincin = cincin.filter((c) => (c.r += 3) < 60);
  cincin.forEach((c) => {
    ctx.globalAlpha = 1 - c.r / 60; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.stroke();
  });
  if (titik.length || cincin.length) requestAnimationFrame(gambar);
  else { jalan = false; kanvas.style.display = 'none'; }
}
addEventListener('click', (e) => { if (e.clientX || e.clientY) ledak(e.clientX, e.clientY); });

/* ---------- Kursor (hanya mouse) ---------- */
if (gerak && matchMedia('(pointer: fine)').matches) {
  const k = $('.kursor'), label = $('.kursor span');
  let x = -100, y = -100, kx = -100, ky = -100;
  addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; k.classList.add('ada'); });
  const ikut = () => {
    kx += (x - kx) * 0.22; ky += (y - ky) * 0.22;
    k.style.transform = `translate(${kx}px, ${ky}px)`;
    requestAnimationFrame(ikut);
  };
  requestAnimationFrame(ikut);
  addEventListener('pointerover', (e) => {
    const el = e.target as Element;
    const berlabel = el.closest<HTMLElement>('[data-kursor]');
    label.textContent = pilih(berlabel?.dataset.kursor);
    k.classList.toggle('label', !!berlabel);
    k.classList.toggle('besar', !berlabel && !!el.closest('a, button'));
  });
}

/* ---------- Kartu bolak-balik, miring mengikuti kursor ---------- */
document.querySelectorAll<HTMLElement>('.undangan').forEach((k) => {
  k.addEventListener('click', () => {
    k.setAttribute('aria-pressed', String(k.classList.toggle('dibalik')));
  });
  k.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = k.getBoundingClientRect();
    k.style.setProperty('--mx', `${((e.clientX - r.left) / r.width - 0.5) * 18}deg`);
    k.style.setProperty('--my', `${((e.clientY - r.top) / r.height - 0.5) * -14}deg`);
  });
  k.addEventListener('pointerleave', () => { k.style.setProperty('--mx', '0deg'); k.style.setProperty('--my', '0deg'); });
});
