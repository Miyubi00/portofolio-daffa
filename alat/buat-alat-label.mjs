// Membuat ulang alat-label.html dari adegan di src/data/ilustrasi.ts.
// Jalankan setelah mengubah gambar:  node alat/buat-alat-label.mjs   (butuh Node 22.18 atau lebih baru)
import { readFileSync, writeFileSync } from 'node:fs';
import { svgIlustrasi, ILUSTRASI } from '../src/data/ilustrasi.ts';

const adegan = {};
for (const k of Object.keys(ILUSTRASI)) adegan[k] = svgIlustrasi(k);
const kode = JSON.stringify(adegan).replace(/</g, '\\u003c');
const sumber = readFileSync(new URL('./alat-label.template.html', import.meta.url), 'utf8');
writeFileSync(new URL('../alat-label.html', import.meta.url), sumber.replace('/*ADEGAN*/{}', () => kode));
console.log('alat-label.html dibuat:', Object.keys(adegan).join(', '));
