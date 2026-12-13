import { reactive } from 'vue'
import { CFG } from '../data/config'

export const store = reactive({
  barang: [],       
  loading: false,   
  error: null,      
})

// Ambil semua barang dari MockAPI
export async function muatBarang() {
  store.loading = true
  store.error = null
  try {
    const res = await fetch(`${CFG.apiUrl}/barang`)
    if (!res.ok) throw new Error('Respon server tidak oke')
    const data = await res.json()
    store.barang = data.reverse() // MockAPI urut id 1→24, dibalik supaya terbaru di depan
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

// Ubah status barang jadi "Dalam verifikasi" setelah ada yang mengklaim
export function tandaiDiklaim(id) {
  const barang = ambilBarang(id)
  if (barang) barang.status = 'verifikasi'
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