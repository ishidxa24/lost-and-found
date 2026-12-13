<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Bell, Check, CircleCheck } from 'lucide-vue-next'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'
import UploadFoto from '../components/UploadFoto.vue'
import ModalDialog from '../components/ModalDialog.vue'
import { tambahKehilangan, uploadFoto } from '../store/barangStore' // BARU: bukan tambahBarang lagi
import { CFG } from '../data/config'
import { emailValid } from '../utils/format'

const router = useRouter()

// Nilai awal form, dipakai juga untuk mengosongkan form setelah kirim
const formKosong = () => ({
  nama: '',
  kategori: '',
  ciri: '',
  gedung: '',
  tanggal: '',
  foto: [],
  namaPelapor: '',
  email: '',
  whatsapp: '',
  kabari: true,
})

const form = reactive(formKosong())
const error = ref({})
const sedangMengirim = ref(false)
const modalTerbuka = ref(false)
const namaTerkirim = ref('') // nama barang yang baru dilaporkan (untuk isi modal)
const hariIni = new Date().toISOString().slice(0, 10)

function validasi() {
  const e = {}
  const namaBersih = form.nama.trim()
  const ciriBersih = form.ciri.trim()
  const namaPelaporBersih = form.namaPelapor.trim()
  const emailBersih = form.email.trim()
  const waBersih = form.whatsapp.trim()

  if (!namaBersih) {
    e.nama = 'Nama barang wajib diisi.'
  } else if (namaBersih.length < 3) {
    e.nama = 'Nama barang minimal 3 karakter.'
  }

  if (!form.kategori.trim()) e.kategori = 'Pilih kategori.'

  if (!ciriBersih) {
    e.ciri = 'Deskripsi ciri barang wajib diisi.'
  } else if (ciriBersih.length < 5) {
    e.ciri = 'Tulis ciri-ciri barang minimal 5 karakter.'
  }

  if (!form.gedung.trim()) e.gedung = 'Pilih gedung.'
  if (!form.tanggal.trim()) e.tanggal = 'Pilih tanggal hilang.'
  if (!namaPelaporBersih) e.namaPelapor = 'Nama wajib diisi.'
  if (!emailBersih || !emailValid(emailBersih)) e.email = 'Format email belum benar.'
  if (waBersih && !/^\d+$/.test(waBersih)) e.whatsapp = 'Nomor WhatsApp hanya boleh berisi angka.'

  error.value = e
  return Object.keys(e).length === 0
}

// BARU: laporan kehilangan disimpan ke resource "kehilangan" (tidak muncul di katalog barang temuan)
async function kirim() {
  if (!validasi()) return
  sedangMengirim.value = true
  try {
    // 1. Upload foto (kalau ada) ke Cloudinary, kumpulkan link-nya
    const linkFoto = []
    for (const f of form.foto) {
      linkFoto.push(await uploadFoto(f.file))
    }

    // 2. Simpan laporan kehilangan ke MockAPI
    const namaLaporan = form.nama.trim()
    await tambahKehilangan({
      nama: namaLaporan,
      kategori: form.kategori,
      ciri: form.ciri.trim(),
      gedung: form.gedung,
      tanggal: form.tanggal,
      namaPelapor: form.namaPelapor.trim(),
      email: form.email.trim(),
      whatsapp: form.whatsapp.trim(),
      kabari: form.kabari,
      foto: linkFoto,
    })

    namaTerkirim.value = namaLaporan
    toast.success('Laporan kehilangan berhasil dikirim!')
    modalTerbuka.value = true
    Object.assign(form, formKosong()) // kosongkan form setelah sukses
  } catch (err) {
    toast.error('Gagal mengirim laporan kehilangan. Periksa koneksi lalu coba lagi.')
  } finally {
    sedangMengirim.value = false
  }
}

function lihatKatalog() {
  modalTerbuka.value = false
  router.push({ path: '/cari', query: { q: namaTerkirim.value } })
}

const tips = ['Sebut ciri yang mudah dilihat, bukan ciri rahasia.', 'Cek katalog Cari Barang secara berkala.', 'Tanyakan juga ke pos satpam terdekat.']
</script>