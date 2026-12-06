// "Store" sederhana: tempat data disimpan supaya bisa dipakai di semua halaman.
// reactive() membuat tampilan otomatis ikut berubah saat datanya berubah.
import { reactive } from 'vue'
import { dataBarang } from '../data/barang'
import { CFG } from '../data/config'

export const store = reactive({
  barang: [...dataBarang],
})

// Cari satu barang berdasarkan id
export function ambilBarang(id) {
  return store.barang.find((b) => b.id === Number(id))
}

// Kode laporan, contoh: LF-2026-0042
export function kodeLaporan(barang) {
  return `LF-2026-${String(barang.id).padStart(4, '0')}`
}

// Tambah barang baru dari form Lapor Temuan, lalu kembalikan barangnya
export function tambahBarang(data) {
  const idBaru = Math.max(...store.barang.map((b) => b.id)) + 1
  const barangBaru = {
    id: idBaru,
    status: 'belum',
    gambar: CFG.gambarPerKategori[data.kategori] || 'botol',
    dilaporkan: new Date().toISOString(),
    ...data,
  }
  store.barang.unshift(barangBaru) // unshift = taruh paling depan (terbaru)
  return barangBaru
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
