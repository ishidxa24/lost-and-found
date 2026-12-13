// "Store" sederhana: tempat data disimpan supaya bisa dipakai di semua halaman.
// reactive() membuat tampilan otomatis ikut berubah saat datanya berubah.
import { reactive } from 'vue'
import { CFG } from '../data/config'

export const store = reactive({
  barang: [], // awalnya kosong, nanti diisi dari MockAPI
  loading: true, // true dari awal karena data langsung dimuat saat web dibuka
  error: null, // berisi pesan kalau gagal memuat
})

// Ambil semua barang dari MockAPI
export async function muatBarang() {
  store.loading = true
  store.error = null
  try {
    const res = await fetch(`${CFG.apiUrl}/barang`)
    if (!res.ok) throw new Error('Respon server tidak oke')
    const data = await res.json()
    store.barang = data.reverse() // MockAPI urut id lama→baru, dibalik supaya terbaru di depan
  } catch (err) {
    store.error = 'Gagal memuat data. Coba lagi.'
  } finally {
    store.loading = false
  }
}

// Cari satu barang berdasarkan id
export function ambilBarang(id) {
  return store.barang.find((b) => b.id === String(id))
}

// Kode laporan, contoh: LF-2026-0042
export function kodeLaporan(barang) {
  return `LF-2026-${String(barang.id).padStart(4, '0')}`
}

// Ubah status barang jadi "Dalam verifikasi" setelah ada yang mengklaim, lalu simpan ke MockAPI
export async function tandaiDiklaim(id) {
  const barang = ambilBarang(id)
  if (!barang) return
  barang.status = 'verifikasi' // langsung berubah di layar
  try {
    await fetch(`${CFG.apiUrl}/barang/${barang.id}`, {
      method: 'PUT', // PUT = ubah data yang sudah ada
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...barang, status: 'verifikasi' }),
    })
  } catch (err) {
    console.error('Gagal menyimpan status klaim', err)
  }
}

// Kode klaim acak, contoh: KL-2026-0108
export function buatKodeKlaim() {
  const angka = Math.floor(100 + Math.random() * 900)
  return `KL-2026-${String(angka).padStart(4, '0')}`
}

// Kirim laporan barang temuan baru ke MockAPI, lalu kembalikan barang yang tersimpan
export async function tambahBarang(data) {
  const barangBaru = {
    status: 'belum',
    gambar: CFG.gambarPerKategori[data.kategori] || 'botol',
    dilaporkan: new Date().toISOString(),
    ...data,
  }
  const res = await fetch(`${CFG.apiUrl}/barang`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(barangBaru),
  })
  if (!res.ok) throw new Error('Gagal menyimpan laporan')
  const tersimpan = await res.json() // data yang sudah punya id dari MockAPI
  store.barang.unshift(tersimpan) // taruh di paling depan daftar
  return tersimpan
}

// Upload satu file foto ke Cloudinary, lalu kembalikan link fotonya
export async function uploadFoto(file) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', CFG.cloudinaryPreset)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CFG.cloudinaryCloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  })
  if (!res.ok) throw new Error('Gagal upload foto')
  const hasil = await res.json()
  return hasil.secure_url
}

// Kirim laporan barang HILANG ke MockAPI (resource "kehilangan", terpisah dari barang temuan)
export async function tambahKehilangan(data) {
  const res = await fetch(`${CFG.apiUrl}/kehilangan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, dilaporkan: new Date().toISOString() }),
  })
  if (!res.ok) throw new Error('Gagal menyimpan laporan kehilangan')
  return res.json()
}