<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Bell, Check, CircleCheck } from 'lucide-vue-next'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'
import UploadFoto from '../components/UploadFoto.vue'
import ModalDialog from '../components/ModalDialog.vue'
import { tambahBarang } from '../store/barangStore'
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

async function kirim() {
  if (!validasi()) return
  sedangMengirim.value = true
  try {
    const namaLaporan = form.nama.trim()
    await tambahBarang({
      nama: `[Hilang] ${namaLaporan}`,
      kategori: form.kategori,
      deskripsi: form.ciri.trim(),
      gedung: form.gedung,
      detailLokasi: 'Dilaporkan hilang oleh pemilik',
      tanggal: form.tanggal,
      jam: '-',
      disimpan: `Dicari oleh ${form.namaPelapor.trim()} (${form.email.trim()})`,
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

<template>
  <div class="container-page pb-20 pt-8">
    <BreadcrumbNav :items="[{ label: 'Home', to: '/' }, { label: 'Cari Barang', to: '/cari' }, { label: 'Lapor Kehilangan' }]" />
    <h1 class="mt-6 text-3xl font-semibold text-slate-900 md:text-4xl">Lapor Barang Hilang</h1>
    <p class="mt-2 text-base text-slate-500">Isi ciri barangmu. Kami kabari lewat email kalau ada barang temuan yang cocok.</p>

    <div class="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_408px]">
      <form class="card p-6 md:p-8" novalidate @submit.prevent="kirim">
        <div class="grid gap-5 sm:grid-cols-2">
          <div>
            <label class="label" for="nama">Nama barang *</label>
            <input id="nama" v-model="form.nama" type="text" class="field" :class="{ 'field-error': error.nama }" placeholder="Contoh: Dompet merah" />
            <p v-if="error.nama" class="error-text">{{ error.nama }}</p>
          </div>
          <div>
            <label class="label" for="kategori">Kategori *</label>
            <select id="kategori" v-model="form.kategori" class="field" :class="{ 'field-error': error.kategori, 'text-slate-400': !form.kategori }">
              <option value="" disabled>Pilih kategori</option>
              <option v-for="k in CFG.kategori" :key="k" :value="k" class="text-slate-900">{{ k }}</option>
            </select>
            <p v-if="error.kategori" class="error-text">{{ error.kategori }}</p>
          </div>
        </div>

        <label class="label mt-5" for="ciri">Ciri-ciri barang *</label>
        <textarea id="ciri" v-model="form.ciri" rows="3" class="field resize-none" :class="{ 'field-error': error.ciri }" placeholder="Warna, merek, ukuran, tanda khusus yang mudah dikenali..."></textarea>
        <p v-if="error.ciri" class="error-text">{{ error.ciri }}</p>

        <div class="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label class="label" for="gedung">Terakhir terlihat di *</label>
            <select id="gedung" v-model="form.gedung" class="field" :class="{ 'field-error': error.gedung, 'text-slate-400': !form.gedung }">
              <option value="" disabled>Pilih gedung</option>
              <option v-for="g in CFG.gedung" :key="g" :value="g" class="text-slate-900">{{ g }}</option>
            </select>
            <p v-if="error.gedung" class="error-text">{{ error.gedung }}</p>
          </div>
          <div>
            <label class="label" for="tanggal">Tanggal hilang *</label>
            <input id="tanggal" v-model="form.tanggal" type="date" :max="hariIni" class="field" :class="{ 'field-error': error.tanggal }" />
            <p v-if="error.tanggal" class="error-text">{{ error.tanggal }}</p>
          </div>
        </div>

        <p class="label mt-5">Foto barang (opsional)</p>
        <UploadFoto v-model="form.foto" />
        <p class="hint">Foto lama barangmu membantu penemu mengenalinya.</p>

        <div class="my-6 h-px bg-slate-200"></div>

        <h2 class="font-semibold text-slate-900">Kontak kamu</h2>
        <div class="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <label class="label" for="namaPelapor">Nama lengkap *</label>
            <input id="namaPelapor" v-model="form.namaPelapor" type="text" class="field" :class="{ 'field-error': error.namaPelapor }" placeholder="Contoh: Budi Santoso" />
            <p v-if="error.namaPelapor" class="error-text">{{ error.namaPelapor }}</p>
          </div>
          <div>
            <label class="label" for="email">Email kampus *</label>
            <input id="email" v-model="form.email" type="email" class="field" :class="{ 'field-error': error.email }" placeholder="nama@student.kampus.ac.id" />
            <p v-if="error.email" class="error-text">{{ error.email }}</p>
          </div>
        </div>

        <div class="mt-5">
          <label class="label" for="wa">No. WhatsApp (opsional)</label>
          <input id="wa" v-model="form.whatsapp" type="tel" inputmode="numeric" class="field" :class="{ 'field-error': error.whatsapp }" placeholder="08xxxxxxxxxx" />
          <p v-if="error.whatsapp" class="error-text">{{ error.whatsapp }}</p>
        </div>

        <label class="mt-5 flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
          <input v-model="form.kabari" type="checkbox" class="size-4 accent-indigo-600" />
          Kabari saya lewat email kalau ada barang yang cocok.
        </label>

        <div class="mt-8 flex justify-end gap-3">
          <RouterLink to="/cari" class="btn-soft">Batal</RouterLink>
          <button type="submit" class="btn-primary disabled:opacity-60" :disabled="sedangMengirim">
            {{ sedangMengirim ? 'Mengirim...' : 'Kirim Laporan' }}
          </button>
        </div>
      </form>

      <aside class="flex flex-col gap-4">
        <div class="rounded-2xl bg-indigo-50 p-6">
          <p class="flex items-center gap-2.5 font-semibold text-slate-900">
            <span class="flex size-8 items-center justify-center rounded-lg bg-white text-indigo-600"><Bell class="size-4" /></span>
            Kami bantu carikan
          </p>
          <p class="mt-3 text-sm leading-relaxed text-slate-600">
            Setiap ada laporan temuan baru, sistem mencocokkan kategori, lokasi, dan tanggalnya dengan laporanmu.
          </p>
        </div>
        <div class="card p-6 shadow-none">
          <p class="font-semibold text-slate-900">Supaya cepat ketemu</p>
          <ul class="mt-4 flex flex-col gap-3">
            <li v-for="tip in tips" :key="tip" class="flex gap-2.5 text-sm text-slate-600">
              <Check class="mt-0.5 size-4 shrink-0 text-indigo-600" /> {{ tip }}
            </li>
          </ul>
        </div>
      </aside>
    </div>

    <!-- Modal sukses -->
    <ModalDialog v-model:open="modalTerbuka">
      <div class="flex flex-col items-center text-center">
        <CircleCheck class="size-14 text-green-600" />
        <h2 class="mt-4 text-xl font-semibold text-slate-900">Laporan Kehilangan Terkirim</h2>
        <p class="mt-2 text-sm leading-relaxed text-slate-500">
          Laporan “{{ namaTerkirim }}” sudah kami catat. Kami kabari lewat email kalau ada barang temuan yang cocok.
        </p>
        <div class="mt-6 grid w-full gap-3">
          <button type="button" class="btn-primary" @click="lihatKatalog">Cek Katalog Sekarang</button>
          <button type="button" class="btn-soft" @click="modalTerbuka = false">Tutup</button>
        </div>
      </div>
    </ModalDialog>
  </div>
</template>