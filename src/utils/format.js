const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

// '2026-10-28' -> '28 Okt 2026'
export function formatTanggal(iso) {
  if (!iso) return '-'
  const [tahun, bulan, hari] = iso.slice(0, 10).split('-')
  return `${Number(hari)} ${BULAN[Number(bulan) - 1]} ${tahun}`
}

// Date -> '30 Okt 2026, 21.40'
export function formatWaktu(date) {
  const d = new Date(date)
  const jam = String(d.getHours()).padStart(2, '0')
  const menit = String(d.getMinutes()).padStart(2, '0')
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}, ${jam}.${menit}`
}

// Gabungkan gedung + detail lokasi: 'Gedung A, Lantai 2'
export function formatLokasi(barang) {
  return barang.detailLokasi ? `${barang.gedung}, ${barang.detailLokasi}` : barang.gedung
}

// Cek format email sederhana
export function emailValid(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}
