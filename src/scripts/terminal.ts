// Terminal kecil di section "Coba terminalnya": perintah dijawab langsung di browser.
// Tanpa server, tanpa model AI. Teksnya dua bahasa seperti bagian lain situs.
import { bahasa, mintaBahasa, t, type Bahasa } from './bahasa';
import { email, keahlian, kerja, project } from '../data/profil';

type Kelas = 'dim' | 'salah';
type Baris = { teks: string; kelas?: Kelas; jeda?: number } | { tautan: string; label: string };
type Hasil = Baris[];
type Perintah = { ringkas: () => string; jalan: (arg: string) => Hasil | Promise<Hasil>; rahasia?: boolean };

const akar = document.querySelector<HTMLElement>('.terminal');

const l = () => (bahasa() === 'en' ? 1 : 0);

const daftar: Record<string, Perintah> = {
  help: {
    ringkas: () => t('daftar perintah', 'list the commands'),
    jalan: () => {
      const sempit = innerWidth < 800;
      return [
        { teks: t('Perintah yang ada:', 'Available commands:') },
        ...Object.entries(daftar)
          .filter(([, p]) => !p.rahasia)
          .map(([nama, p]) => ({ teks: sempit ? `  ${nama} — ${p.ringkas()}` : `  ${nama.padEnd(13)}${p.ringkas()}` })),
        { teks: t('Ada juga beberapa perintah rahasia. Cari sendiri.', 'A few secret commands are hiding too. Find them.'), kelas: 'dim' },
      ];
    },
  },
  whoami: {
    ringkas: () => t('siapa saya', 'who I am'),
    jalan: () => [
      { teks: 'Daffa Suhandi — Sukabumi, Indonesia.' },
      { teks: t(
        'Lulusan TKJ. Pernah memasang VSAT sampai Kalimantan, menyambung fiber optik, dan di sela-sela itu membuat website undangan pernikahan sendiri.',
        'A computer networking graduate. Installed VSAT as far as Kalimantan, spliced fiber, and somewhere in between built my own wedding invitation website.',
      ) },
      { teks: t('Sekarang lebih banyak membangun web, termasuk loverse.id.', 'These days I build more web, including loverse.id.'), kelas: 'dim' },
    ],
  },
  kerja: {
    ringkas: () => t('pengalaman kerja', 'work history'),
    jalan: () => [
      { teks: t('Pengalaman (terbaru dulu):', 'Experience (newest first):') },
      ...kerja.map((k) => ({ teks: `  ${k.baris[0][l()]} — ${k.tempat}`, jeda: 40 })),
    ],
  },
  skill: {
    ringkas: () => t('keahlian', 'skills'),
    jalan: () => [
      { teks: t('Keahlian:', 'Skills:') },
      { teks: keahlian.join(' · ') },
    ],
  },
  project: {
    ringkas: () => t('soal Loverse', 'about Loverse'),
    jalan: () => [
      { teks: 'Loverse — ' + t('undangan pernikahan online.', 'online wedding invitations.') },
      { teks: project.deskripsi[l()] },
      { teks: t('Kabar bahagia dari satu link untuk semuanya.', 'Good news through one link, for everyone.') },
      { tautan: project.url, label: project.url },
    ],
  },
  kontak: {
    ringkas: () => t('email dan cara menghubungi', 'email and how to reach me'),
    jalan: () => [
      { teks: t('Email: ', 'Email: ') + email },
      { teks: t('Terbuka untuk lowongan dan proyek. Ketik `salin` untuk menyalin alamatnya.', 'Open to roles and projects. Type `salin` to copy the address.') },
      { tautan: `mailto:${email}`, label: t('Kirim email', 'Send an email') },
    ],
  },
  salin: {
    ringkas: () => t('salin alamat email', 'copy my email address'),
    jalan: async () => {
      try {
        await navigator.clipboard.writeText(email);
        return [{ teks: t('Alamat email tersalin.', 'Email address copied.') }];
      } catch {
        return [{ teks: t(`Tidak bisa menyalin otomatis. Alamatnya: ${email}`, `Could not copy automatically. The address is: ${email}`), kelas: 'salah' }];
      }
    },
  },
  ping: {
    ringkas: () => t('cek sinyal ke loverse.id', 'check the signal to loverse.id'),
    jalan: () => {
      const waktu = () => (14 + Math.random() * 18).toFixed(1);
      return [
        { teks: 'PING loverse.id — ' + t('4 paket', '4 packets') },
        ...[1, 2, 3, 4].map((i) => ({ teks: `64 bytes from loverse.id: icmp_seq=${i} ttl=57 time=${waktu()} ms`, jeda: 130 })),
        { teks: t('4 paket terkirim, 4 diterima, 0% hilang.', '4 packets transmitted, 4 received, 0% packet loss.'), jeda: 150 },
        { teks: t('Sinyalnya bagus. Dari Sukabumi ke cloud, lewat fiber.', 'Signal is good. From Sukabumi to the cloud, over fiber.'), kelas: 'dim' },
      ];
    },
  },
  traceroute: {
    ringkas: () => t('jalan sinyal dari Sukabumi', 'signal path from Sukabumi'),
    jalan: () => {
      const jalur: [string, number][] = [
        [t('perangkatmu', 'your device'), 2],
        [t('router rumah', 'home router'), 5],
        [t('fiber Sukabumi', 'Sukabumi fiber'), 12],
        [t('backbone', 'backbone'), 27],
        ['Cloudflare / Vercel', 24],
        ['loverse.id', 26],
      ];
      return [
        { teks: t('Traceroute ke loverse.id, dari Sukabumi:', 'Traceroute to loverse.id, from Sukabumi:') },
        ...jalur.map(([nama, ms], i) => ({ teks: ` ${String(i + 1).padStart(2)}  ${nama.padEnd(20)} ${String(ms).padStart(3)} ms`, jeda: 140 })),
        { teks: t('Sampai. Tidak ada paket yang tersesat.', 'Made it. No packets got lost.'), kelas: 'dim' },
      ];
    },
  },
  ls: {
    ringkas: () => t('daftar bagian halaman', 'list page sections'),
    jalan: () => [
      { teks: t(
        'beranda  pengalaman  loverse  terminal  keahlian  kontak',
        'home  experience  loverse  terminal  skills  contact',
      ) },
    ],
  },
  lang: {
    ringkas: () => t('ganti bahasa: lang id / lang en', 'switch language: lang id / lang en'),
    jalan: (arg) => {
      const pilihan = arg.trim().toLowerCase();
      if (pilihan === 'id' || pilihan === 'en') {
        const ke = pilihan as Bahasa;
        if (ke !== bahasa()) mintaBahasa(ke);
        return [{ teks: t('Bahasa: Indonesia.', 'Language: English.'), kelas: 'dim' }];
      }
      return [
        { teks: t('Bahasa sekarang: Indonesia. Ketik `lang en` untuk English.', 'Current language: English. Type `lang id` for Indonesian.') },
      ];
    },
  },
  date: {
    ringkas: () => t('tanggal hari ini', 'today’s date'),
    rahasia: true,
    jalan: () => [{ teks: new Intl.DateTimeFormat(bahasa() === 'en' ? 'en-GB' : 'id-ID', { dateStyle: 'full', timeStyle: 'short' }).format(new Date()) }],
  },
  echo: {
    ringkas: () => t('ulangi teks', 'repeat text'),
    rahasia: true,
    jalan: (arg) => [{ teks: arg || t('echo: butuh teks.', 'echo: needs text.') }],
  },
  cd: {
    ringkas: () => t('pindah folder', 'change directory'),
    rahasia: true,
    jalan: (arg) => {
      if (arg.trim().toLowerCase() === 'loverse') return [{ tautan: project.url, label: project.url }];
      return [{ teks: t('cd: folder tidak ada. Coba `cd loverse`.', 'cd: no such directory. Try `cd loverse`.'), kelas: 'salah' }];
    },
  },
  sudo: {
    ringkas: () => t('coba saja', 'try it'),
    rahasia: true,
    jalan: () => [{ teks: t('Izin ditolak. Coba `hire`.', 'Permission denied. Try `hire`.'), kelas: 'salah' }],
  },
  clear: {
    ringkas: () => t('bersihkan layar', 'clear the screen'),
    jalan: () => [],
  },
};

const alias: Record<string, string> = {
  about: 'whoami',
  experience: 'kerja',
  work: 'kerja',
  skills: 'skill',
  loverse: 'project',
  contact: 'kontak',
  hire: 'kontak',
  email: 'kontak',
  cls: 'clear',
  bersihkan: 'clear',
};

const semuaNama = [...Object.keys(daftar), ...Object.keys(alias)];

if (akar) mulai(akar);

function mulai(akar: HTMLElement) {
  const layar = akar.querySelector<HTMLElement>('.terminal-layar')!;
  const form = akar.querySelector<HTMLFormElement>('.terminal-form')!;
  const isian = akar.querySelector<HTMLInputElement>('input[name="perintah"]')!;
  const saran = [...akar.querySelectorAll<HTMLButtonElement>('.terminal-saran button')];
  const statis = layar.querySelector<HTMLElement>('.terminal-sambutan');
  const live = akar.querySelector<HTMLElement>('.terminal-live');
  const kurangi = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let generasi = 0;
  let timer: number | null = null;
  let selesaiKetik: (() => void) | null = null;
  let riwayat: string[] = [];
  let posisi = 0;
  let dibuka = false;

  const sentuhan = matchMedia('(pointer: coarse)').matches;
  const gulir = () => { layar.scrollTop = layar.scrollHeight; };

  function hentikan() {
    if (timer !== null) { clearInterval(timer); timer = null; }
    selesaiKetik?.();
    selesaiKetik = null;
  }

  function ketik(el: HTMLElement, teks: string, jeda: number) {
    return new Promise<void>((selesai) => {
      if (!jeda || !teks) {
        el.textContent = teks;
        gulir();
        selesai();
        return;
      }
      let i = 0;
      selesaiKetik = () => {
        el.textContent = teks;
        gulir();
        selesai();
      };
      timer = window.setInterval(() => {
        i += 1;
        el.textContent = teks.slice(0, i);
        gulir();
        if (i >= teks.length) {
          if (timer !== null) clearInterval(timer);
          timer = null;
          selesaiKetik = null;
          selesai();
        }
      }, jeda);
    });
  }

  async function tampil(hasil: Hasil, g: number) {
    if (live) live.textContent = hasil.map((b) => ('tautan' in b ? b.label : b.teks)).join('\n');
    const adaBanyak = hasil.length > 4;
    for (const b of hasil) {
      if (g !== generasi) return;
      if ('tautan' in b) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.href = b.tautan;
        a.textContent = b.label;
        if (/^https?:/.test(b.tautan)) {
          a.target = '_blank';
          a.rel = 'noopener';
        }
        p.append(a);
        layar.append(p);
        gulir();
        continue;
      }
      if (b.jeda) await new Promise((r) => setTimeout(r, b.jeda));
      if (g !== generasi) return;
      const p = document.createElement('p');
      if (b.kelas) p.className = b.kelas;
      layar.append(p);
      gulir();
      await ketik(p, b.teks, kurangi ? 0 : adaBanyak ? 4 : 10);
    }
  }

  function kosongkan() {
    hentikan();
    generasi += 1;
    layar.replaceChildren();
    if (!sentuhan) isian.focus();
  }

  async function jalankan(teks: string) {
    hentikan();
    const g = ++generasi;
    const [nama, ...sisa] = teks.trim().split(/\s+/);
    const kunci = (nama ?? '').toLowerCase();
    const id = alias[kunci] ?? kunci;
    if (id === 'clear') { kosongkan(); return; }

    const eko = document.createElement('p');
    eko.className = 'terminal-echo';
    eko.textContent = `daffa@loverse:~$ ${teks}`;
    layar.append(eko);
    gulir();

    const p = daftar[id];
    if (!p) {
      await tampil([
        { teks: t(`Perintah tidak dikenal: ${kunci}.`, `Unknown command: ${kunci}.`), kelas: 'salah' },
        { teks: t('Ketik `help` untuk daftar perintah.', 'Type `help` for the command list.'), kelas: 'dim' },
      ], g);
      return;
    }

    const hasil = await p.jalan(sisa.join(' '));
    await tampil(hasil, g);
  }

  function buka() {
    if (dibuka) return;
    dibuka = true;
    statis?.remove();
    if (generasi > 0) return;
    const g = ++generasi;
    void tampil([{
      teks: t(
        'Halo. Ini terminal kecil punya Daffa.\nKetik `help` untuk daftar perintah, atau klik salah satu tombol di bawah.',
        'Hi. This is Daffa’s little terminal.\nType `help` for the command list, or tap one of the buttons below.',
      ),
    }], g);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const teks = isian.value.trim();
    if (!teks) return;
    if (riwayat[riwayat.length - 1] !== teks) riwayat.push(teks);
    posisi = riwayat.length;
    isian.value = '';
    void jalankan(teks);
  });

  isian.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (posisi > 0) {
        posisi -= 1;
        isian.value = riwayat[posisi] ?? '';
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (posisi < riwayat.length - 1) {
        posisi += 1;
        isian.value = riwayat[posisi] ?? '';
      } else {
        posisi = riwayat.length;
        isian.value = '';
      }
      return;
    }
    if (e.key === 'Tab') {
      const awal = isian.value.trim().toLowerCase();
      if (!awal || awal.includes(' ')) return;
      const cocok = semuaNama.filter((n) => n.startsWith(awal));
      if (!cocok.length) return;
      e.preventDefault();
      if (cocok.length === 1) {
        isian.value = cocok[0] ?? awal;
        return;
      }
      let sama = cocok[0] ?? awal;
      for (const n of cocok) {
        let i = 0;
        while (i < sama.length && i < n.length && sama[i] === n[i]) i += 1;
        sama = sama.slice(0, i);
      }
      if (sama.length > awal.length) isian.value = sama;
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      kosongkan();
      return;
    }
    if (e.key === 'Escape') isian.value = '';
  });

  akar.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    if (e.target.closest('a, button')) return;
    // Di HP keyboard hanya muncul kalau kolom ketiknya yang disentuh
    if (!sentuhan) isian.focus();
  });

  saran.forEach((b) => b.addEventListener('click', () => {
    const p = b.dataset.perintah;
    if (!p) return;
    isian.value = p;
    form.requestSubmit();
  }));

  if (kurangi || !('IntersectionObserver' in window)) {
    buka();
    return;
  }
  const io = new IntersectionObserver((masuk) => {
    if (!masuk.some((m) => m.isIntersecting)) return;
    io.disconnect();
    buka();
  }, { threshold: 0.3 });
  io.observe(akar);
}
