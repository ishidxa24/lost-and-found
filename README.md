# Lost And Found Kampus

Prototipe web interaktif untuk melaporkan barang temuan dan mencari barang yang hilang di area kampus.
Dibuat untuk Tugas Modul 7 VINIX Batch 5: transformasi desain Figma (Modul 5) menjadi prototipe web.

- **Desain Figma:** https://www.figma.com/design/L8tYqNE5OuktsiX7iwSr5U/Web-Lost---Found?node-id=0-1
- **Teknologi:** Vue 3 (Vite), Tailwind CSS v4, Vue Router, ikon Lucide
- **Data:** data contoh (dummy) di `src/data/barang.js`, belum memakai back-end

## Cara menjalankan di komputer sendiri

Butuh Node.js versi 20.19 ke atas.

```bash
git clone <link-repo-github>
cd lost-and-found
npm install
npm run dev
```

Buka `http://localhost:5173` di browser.

Untuk membuat versi produksi: `npm run build` (hasilnya ada di folder `dist`).

## Halaman

| No | Halaman | Alamat |
|----|---------|--------|
| 01 | Home | `/` |
| 02 | Cari Barang | `/cari` |
| 03 | Detail Barang | `/barang/:id` |
| 04 | Klaim Barang | `/barang/:id/klaim` |
| 05 | Klaim Terkirim | `/klaim-terkirim/:kode` |
| 06 | Tidak Ditemukan | `/cari` saat hasil pencarian kosong |
| 07 | Lapor Kehilangan | `/lapor-kehilangan` |
| 08–10 | Lapor Temuan (3 langkah) | `/lapor-temuan` |
| 11 | Laporan Terkirim | `/laporan-terkirim/:id` |
| 12 | Bantuan | `/bantuan` |

## Fitur interaktif

1. **Menu hamburger** di layar HP (buka/tutup, tertutup otomatis saat pindah halaman).
2. **Pencarian + filter data** di Cari Barang: kata kunci, kategori (checkbox), gedung, tanggal, urutan, chip filter yang bisa dihapus, dan pagination. Di HP, panel filter muncul sebagai drawer.
3. **Form Lapor Temuan bertahap** (3 langkah) dengan validasi per langkah dan ringkasan laporan. Laporan baru langsung muncul di katalog.
4. **Modal** konfirmasi setelah mengirim Lapor Kehilangan (tutup dengan tombol, klik latar, atau Esc).
5. **Form Klaim** dengan validasi (NPM 8 digit, format email, centang pernyataan).
6. **Galeri foto** di Detail Barang (klik thumbnail untuk ganti gambar).
7. **Accordion FAQ** dan pencarian topik bantuan di halaman Bantuan.
8. **Upload foto** dengan drag & drop, pratinjau, dan batas ukuran/jumlah file.
9. Tombol **Salin Kode** laporan ke clipboard.

## Struktur folder

```
src/
├── components/   komponen yang dipakai berulang (Navbar, Footer, KartuBarang, Modal, dll.)
├── data/         config.js (CFG: kategori, gedung, jumlah per halaman) dan barang.js (data contoh)
├── router/       daftar alamat halaman
├── store/        penyimpanan data bersama (tambah laporan, klaim)
├── utils/        fungsi bantu (format tanggal, cek email)
├── views/        satu file per halaman
├── App.vue
├── main.js
└── style.css     Tailwind + token desain (font Poppins, kelas tombol & form)
public/images/    ilustrasi yang diekspor dari Figma
```

## Kontribusi anggota kelompok

| Nama | NPM | Kontribusi |
|------|-----|------------|
| ... | ... | ... |
| ... | ... | ... |
| ... | ... | ... |

## Penggunaan AI

AI yang digunakan: **Claude** (Anthropic).

### Log Prompt

| No | Prompt | Hasil |
|----|--------|-------|
| 1 | "Ini tugasnya udah disuruh buat web?" (sambil melampirkan PDF brief Modul 7) | Ringkasan kebutuhan tugas: prototipe web dari desain Figma, minimal 2 interaksi, repo GitHub publik, README, dan PRD |
| 2 | Mengirim link Figma "Web Lost & Found" + "pakai vue dan tailwind" | Analisis 12 layar desain dan rencana fitur interaktif (menu hamburger, filter, form bertahap) |
| 3 | Panduan membuat proyek dengan `npm create vite@latest` | Proyek Vue + Vite berhasil dibuat dan dijalankan |
| 4 | "Langsung aja, kita buat FE-nya dulu" | Kode Vue + Tailwind untuk 12 halaman, komponen, data contoh, router, dan ilustrasi dari Figma |

### Catatan Perbaikan Manual

| No | Masalah | Perbaikan |
|----|---------|-----------|
| 1 | Aset ilustrasi tidak bisa diunduh langsung dari Figma | Ilustrasi diekspor sebagai PNG dari tiap elemen di Figma |
| 2 | Kategori di desain hanya 4 (Dompet, Kunci, Kartu Identitas, Elektronik), padahal ada barang botol dan jaket | Menambah kategori "Lainnya" |
| 3 | Desain Lapor Kehilangan belum punya tampilan setelah laporan dikirim | Menambah modal konfirmasi |
| 4 | Panel filter di desain hanya untuk desktop | Di layar HP, panel filter dibuat jadi drawer yang dibuka lewat tombol Filter |
