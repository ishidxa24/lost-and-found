export const CFG = {
  namaAplikasi: 'Lost And Found',

  // Alamat API MockAPI & pengaturan Cloudinary, dibaca dari file .env.local
  apiUrl: import.meta.env.VITE_API_URL,
  cloudinaryCloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
  cloudinaryPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET, // preset unsigned, tanpa secret

  barangPerHalaman: 6, // jumlah kartu per halaman di Cari Barang
  barangTerbaruDiHome: 4, // jumlah kartu di section "Barang Temuan Terbaru"
  maksUkuranFotoMB: 2,
  maksJumlahFoto: 3,

  kategori: ['Dompet', 'Kunci', 'Kartu Identitas', 'Elektronik', 'Lainnya'],

  gedung: ['Gedung A', 'Gedung B', 'Gedung C', 'Kantin Utama', 'Perpustakaan', 'Aula'],

  posPenitipan: ['Pos Satpam Gedung A', 'Pos Satpam Gedung B', 'Pos Satpam Gedung C', 'Pos Utama Perpustakaan'],

  urutan: [
    { value: 'terbaru', label: 'Terbaru' },
    { value: 'terlama', label: 'Terlama' },
    { value: 'nama', label: 'Nama (A-Z)' },
  ],

  // Gambar ilustrasi + warna latar kartu, diambil dari Figma
  gambar: {
    dompet: { src: '/images/dompet.png', latar: 'bg-indigo-50' },
    kunci: { src: '/images/kunci.png', latar: 'bg-amber-100' },
    botol: { src: '/images/botol.png', latar: 'bg-slate-100' },
    kartu: { src: '/images/kartu.png', latar: 'bg-indigo-50' },
    headset: { src: '/images/headset.png', latar: 'bg-slate-100' },
    jaket: { src: '/images/jaket.png', latar: 'bg-amber-100' },
  },

  // Gambar default kalau kategori laporan baru tidak punya ilustrasi khusus
  gambarPerKategori: {
    Dompet: 'dompet',
    Kunci: 'kunci',
    'Kartu Identitas': 'kartu',
    Elektronik: 'headset',
    Lainnya: 'botol',
  },

  kontakAdmin: {
    email: 'admin@lostfound.kampus.ac.id',
    whatsapp: '0812-0000-0000',
    jam: 'Senin–Jumat, 08.00–16.00',
    pos: 'Pos Satpam Gedung A',
  },
}