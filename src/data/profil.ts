// Semua isi web ada di file ini dan di src/pages/index.astro.
// Format dua bahasa: ['teks Indonesia', 'English text']
export const email = 'daffasuhandi1@gmail.com';

export const project = {
  url: 'https://loverse.id',
  deskripsi: [
    'Website untuk membuat undangan pernikahan online. Pilih tema, isi data acara, lalu bagikan link-nya ke tamu.',
    'A website for creating online wedding invitations. Pick a theme, fill in the details, and share the link with your guests.',
  ],
  cerita: [
    'Kabar bahagia dari satu link untuk semuanya.',
    'Good news through one link, for everyone.',
  ],
  // Taruh screenshot di folder public/, lalu isi contoh: '/loverse-home.webp'
  screenshotDesktop: '',
  screenshotHP: '',
  fitur: [
    { judul: ['Tema', 'Themes'], isi: ['Temanya bisa dicoba dulu lewat demo. Tamu bisa konfirmasi hadir dan mengisi buku tamu.', 'Try a theme in demo mode first. Guests can RSVP and sign the guest book.'] },
    { judul: ['Pembayaran', 'Payments'], isi: ['Bayar otomatis lewat Midtrans, atau manual lewat WhatsApp.', 'Pay automatically through Midtrans, or manually over WhatsApp.'] },
    { judul: ['Email', 'Email'], isi: ['Setelah memesan, PIN dashboard dan invoice langsung masuk ke email.', 'After ordering, the dashboard PIN and invoice land in your inbox.'] },
    { judul: ['Panel admin', 'Admin panel'], isi: ['Tempat saya mengurus pesanan, template, email masuk, dan log.', 'Where I handle orders, templates, incoming email and logs.'] },
    { judul: ['Asisten AI', 'AI assistant'], isi: ['Menjawab pertanyaan pengunjung. Kalau perlu, chatnya diteruskan ke Telegram.', 'Answers visitor questions and hands the chat over to Telegram when needed.'] },
  ],
  stack: ['React 19', 'Vite', 'Tailwind CSS 4', 'Supabase', 'Cloudflare', 'Vercel'],
};

// Lima pekerjaan, urutan dari yang terbaru. Adegan pertama (VSAT) memakai bola bumi,
// sisanya memakai ilustrasi SVG (src/data/ilustrasi.ts, label di src/data/ilu.ts) (kunci `ilu`).
// judul boleh berisi <br /> dan <i>; baris = [waktu dan peran Indonesia, English]
export const kerja = [
  {
    ilu: null,
    judul: ['Dari<br /><i>lapangan.</i>', 'Out in<br /><i>the field.</i>'],
    tempat: 'PT. Mahaga Pratama (PSN Group)',
    isi: [
      'Memasang VSAT dan RTGS untuk proyek Bakti Kominfo, dari Kalimantan sampai Banten dan Jawa Barat.',
      'Installing VSAT and RTGS for the Bakti Kominfo project, from Kalimantan to Banten and West Java.',
    ],
    baris: [
      ['Nov 2025 – sekarang · Teknisi VSAT (freelance)', 'Nov 2025 – present · VSAT technician (freelance)'],
      ['Jul – Des 2024 · Teknisi VSAT', 'Jul – Dec 2024 · VSAT technician'],
    ],
  },
  {
    ilu: 'web',
    judul: ['IT<br /><i>support.</i>', 'IT<br /><i>support.</i>'],
    tempat: 'PT. Amal Bencana Rakyat Indonesia',
    isi: [
      'Membangun dan merawat website perusahaan, dari menulis kode sampai memastikan semuanya tetap jalan.',
      'Building and maintaining the company website, from writing the code to keeping it up and running.',
    ],
    baris: [['Jun – Agu 2026 · IT Support', 'Jun – Aug 2026 · IT Support']],
  },
  {
    ilu: 'hama',
    judul: ['Pest <i>control</i><br />& QC.', 'Pest <i>control</i><br />& QC.'],
    tempat: 'PT. Ocellus Indonesia',
    isi: [
      'Memeriksa kebersihan dan keamanan pangan di outlet restoran, termasuk pengendalian hama.',
      'Checking hygiene and food safety at restaurant outlets, pest control included.',
    ],
    baris: [['Feb – Mei 2025 · Pest Control & QC', 'Feb – May 2025 · Pest Control & QC']],
  },
  {
    ilu: 'fiber',
    judul: ['Fiber<br /><i>optik.</i>', 'Fiber<br /><i>optics.</i>'],
    tempat: 'PT. Datakom Strata Tiga',
    isi: [
      'Memasang, menyambung (splicing), dan mengetes jaringan fiber Iconnet sampai ke rumah pelanggan.',
      'Installing, splicing and testing Iconnet fiber lines, all the way to the customer’s home.',
    ],
    baris: [['Des 2023 – Feb 2024 · Teknisi fiber optik (PKL)', 'Dec 2023 – Feb 2024 · Fiber optic technician (intern)']],
  },
  {
    ilu: 'desain',
    judul: ['Desain<br /><i>grafis.</i>', 'Graphic<br /><i>design.</i>'],
    tempat: 'PT. Bukit Menara Siger',
    isi: [
      'Mendesain materi promosi, mencetak banner, dan memotong stiker.',
      'Designing promo material, printing banners and cutting stickers.',
    ],
    baris: [['Apr – Jun 2023 · Desain grafis (PKL)', 'Apr – Jun 2023 · Graphic design (intern)']],
  },
] as const;

export const keahlian = ['Networking', 'VSAT', 'Fiber Optic', 'Server', 'Troubleshooting', 'AI-Assisted Development', 'Web Development', 'Photoshop', 'Illustrator', 'Figma', 'Hardware & Software'];

export const sertifikat = [
  ['BNSP Computer Network Services', 'BNSP Computer Network Services'],
  ['CCNAv7: Introduction to Networks', 'CCNAv7: Introduction to Networks'],
  ['Introduction to VSAT (PSN Group)', 'Introduction to VSAT (PSN Group)'],
  ['SMK Tiara Nusa, Teknik Komputer dan Jaringan', 'SMK Tiara Nusa, Computer and Network Engineering'],
];
