# Portofolio Daffa Suhandi

Astro + TypeScript + GSAP + Lenis. Partikel dan logo 3D memakai WebGL buatan sendiri, fisika memakai Matter.js.

## Menjalankan
    npm install
    npm run dev      # buka alamat yang muncul di terminal
    npm run build    # hasil jadi ada di folder dist/

## Mengubah isi
- Lima pekerjaan, deskripsi LoVerse, keahlian, sertifikat: src/data/profil.ts (`kerja`, urutan dari yang terbaru)
- Adegan pertama (VSAT) memakai bola bumi dan satelit; empat lainnya adalah ilustrasi SVG yang digambar dengan kode (kunci `ilu` di profil.ts)
- Gambarnya: src/data/ilustrasi.ts. Labelnya: src/data/ilu.ts, koordinat dalam satuan gambar (lebar 1000, tinggi 600) lewat `P(x, y)`; `hp: 1` berarti ikut tampil di layar HP
- Setiap teks punya dua versi: ['Indonesia', 'English']
- Teks lain (judul, kalimat pembuka, tombol): src/pages/index.astro, dibungkus <T id="..." en="..." />
- Perintah terminal: src/scripts/terminal.ts (objek `daftar`); teks dua bahasa lewat `t()`
- Screenshot LoVerse: taruh di public/, lalu isi screenshotDesktop / screenshotHP di profil.ts
- Foto: public/potret.webp (latar harus transparan, rasio 888 x 948)
- Logo: public/logo-loverse.svg dan src/data/logo.ts (path yang sama, dipakai untuk 3D)
- Buka versi Inggris langsung: tambahkan ?lang=en di alamat

## Cara gambar jadi debu
Tiap ilustrasi adalah SVG garis putih di atas latar hitam. Saat halaman dibuka, SVG itu digambar sekali ke kanvas tersembunyi,
lalu ribuan titik disebar mengikuti terangnya (fungsi `lukisan` di bentuk.ts): garis mendapat jauh lebih banyak titik daripada area kosong.
Saat scroll, titik-titik itu buyar jadi debu lalu berkumpul membentuk gambar berikutnya.
Yang tampil di layar hanya debu itu, jadi tampilannya seperti gambar kapur di papan hitam. SVG-nya sendiri disembunyikan
dan hanya ditampilkan penuh kalau animasi dimatikan (pengaturan "kurangi gerakan") atau perangkat tidak mendukung WebGL.
Ketebalan dan kepekatan garis di `ilustrasi.ts` menentukan seberapa rapat debunya; ukuran titik diatur lewat `ukuran` pada pose adegan di main.ts.

## Mengubah atau menambah gambar ilustrasi
Semua bentuk ada di `src/data/ilustrasi.ts`, satu fungsi per adegan (`fiber`, `web`, `hama`, `desain`), kanvas 1000 x 600.
Alat bantunya:
- `rect(x, y, w, h, radius)`, `circ(cx, cy, r)`, `ell(cx, cy, rx, ry)`, `poly([[x,y], ...])`, `L(x1, y1, x2, y2)` menghasilkan data path
- `el(path, { w: tebal, o: bening, dash })` menggambar garis; `solid(path)` sama tetapi diisi warna latar supaya garis di belakangnya tertutup
- `taburan(...)` dan `langit(...)` untuk bintik arang dan bintang
Contoh: `o.push(solid(rect(100, 300, 200, 120, 8)))` menambah kotak bersudut bulat. Lihat adegan yang ada sebagai contoh.
Adegan baru: tambahkan fungsi, daftarkan di `ILUSTRASI` (akhir berkas), lalu tambahkan `buat('kuncinya', [ ...label ])` di `ilu.ts`
dan isi `ilu: 'kuncinya'` pada pekerjaan di profil.ts.

## Memindahkan label
1. Buka `alat-label.html` di browser (kalau gambar diubah, buat ulang dulu dengan `node alat/buat-alat-label.mjs`, butuh Node 22.18 ke atas).
2. Pilih adegan, lalu klik dua kali per label: pertama titik yang ditunjuk, kedua tempat garis mulai (dekat teks).
3. Isi teks Indonesia dan Inggris, lalu salin hasilnya ke adegan itu di `ilu.ts`.
4. `npm run build` (atau `npm run dev` untuk melihat langsung).

## Isi folder src/scripts
- main.ts      urutan adegan saat scroll, posisi gambar dan label
- partikel.ts  mesin partikel WebGL
- bentuk.ts    wajah, bumi, gambar jadi debu, tulisan
- logo3d.ts    logo 3D: titik partikel dan logam padat (raymarching dari path SVG)
- terminal.ts  konsol perintah interaktif di section "Coba terminalnya"
- bahasa.ts    ganti bahasa Indonesia / English
- orbit.ts     satelit dan label daerah
- chip.ts      kepingan keahlian yang bisa dilempar
- seru.ts      kursor, percikan, kartu bolak-balik

## Online-kan
Upload ke GitHub, lalu import di Vercel (framework terdeteksi sebagai Astro).

Data peta: Natural Earth lewat paket world-atlas.
