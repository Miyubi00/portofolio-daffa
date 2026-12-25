// Ganti bahasa Indonesia / Inggris tanpa memuat ulang halaman.
export type Bahasa = 'id' | 'en';
const akar = document.documentElement;

export const bahasa = (): Bahasa => (akar.dataset.bahasa === 'en' ? 'en' : 'id');
export const t = (id: string, en: string) => (bahasa() === 'en' ? en : id);
/** Untuk teks di atribut, ditulis "Indonesia|English" */
export const pilih = (teks = '') => {
  const [id, en] = teks.split('|');
  return t(id, en ?? id);
};

export function terapkan() {
  akar.lang = bahasa();
  document.querySelectorAll<HTMLElement>('[data-aria]').forEach((el) => el.setAttribute('aria-label', pilih(el.dataset.aria)));
  document.querySelectorAll<HTMLInputElement>('[data-ph]').forEach((el) => (el.placeholder = pilih(el.dataset.ph)));
  document.querySelectorAll<HTMLImageElement>('[data-alt]').forEach((el) => (el.alt = pilih(el.dataset.alt)));
  document.querySelectorAll<HTMLElement>('.bahasa button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.b === bahasa())));
}

export function gantiBahasa(ke: Bahasa) {
  akar.dataset.bahasa = ke;
  try { localStorage.setItem('bahasa', ke); } catch { /* mode privat: abaikan */ }
  terapkan();
  dispatchEvent(new Event('ganti-bahasa'));
}

// main.ts memasang versi yang juga menjaga posisi baca saat tinggi teks berubah.
let pengganti: ((ke: Bahasa) => void) | null = null;
export function pasangPengganti(f: ((ke: Bahasa) => void) | null) {
  pengganti = f;
}
export function mintaBahasa(ke: Bahasa) {
  (pengganti ?? gantiBahasa)(ke);
}
