<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Lightbulb, Check, FileText } from 'lucide-vue-next'
import LangkahForm from '../components/LangkahForm.vue'
import UploadFoto from '../components/UploadFoto.vue'
import { tambahBarang, uploadFoto } from '../store/barangStore'
import { CFG } from '../data/config'
import { formatTanggal, emailValid } from '../utils/format'

const router = useRouter()

const daftarLangkah = ['Info Barang', 'Lokasi & Waktu', 'Kontak']
const subjudul = [
  'Langkah 1 dari 3: ceritakan barang yang kamu temukan.',
  'Langkah 2 dari 3: kapan dan di mana barang ditemukan.',
  'Langkah 3 dari 3: kontak kamu dan cek ulang laporan.',
]
const langkah = ref(1)
const hariIni = new Date().toISOString().slice(0, 10)

// Semua isian dari 3 langkah disimpan di satu object
const form = reactive({
  // langkah 1
  nama: '',
  kategori: '',
  foto: [],
  deskripsi: '',
  // langkah 2
  gedung: '',
  detailLokasi: '',
  tanggal: '',
  jam: '',
  caraSimpan: 'pos', // 'sendiri' | 'pos'
  pos: CFG.posPenitipan[0],
  // langkah 3
  namaPelapor: '',
  email: '',
  whatsapp: '',
  sembunyikanKontak: true,
  setuju: false,
})
const error = ref({})
const sedangMengirim = ref(false)

// Validasi kolom wajib di langkah yang sedang dibuka dengan .trim()
function validasiLangkah() {
  const e = {}
  if (langkah.value === 1) {
    const namaBersih = form.nama.trim()
    if (!namaBersih) {
      e.nama = 'Nama barang wajib diisi.'
    } else if (namaBersih.length < 3 || namaBersih.length > 30) {
      e.nama = 'Nama barang harus 3–30 karakter.'
    }
    if (!form.kategori.trim()) e.kategori = 'Pilih kategori barang.'
    if (!form.deskripsi.trim()) {
      e.deskripsi = 'Deskripsi wajib diisi.'
    } else if (form.deskripsi.trim().length < 5) {
      e.deskripsi = 'Tulis deskripsi singkat barang minimal 5 karakter.'
    }
  }
  if (langkah.value === 2) {
    if (!form.gedung.trim()) e.gedung = 'Pilih gedung lokasi ditemukan.'
    if (!form.tanggal.trim()) e.tanggal = 'Pilih tanggal ditemukan.'
  }
  if (langkah.value === 3) {
    const emailBersih = form.email.trim()
    const waBersih = form.whatsapp.trim()

    if (!form.namaPelapor.trim()) e.namaPelapor = 'Nama lengkap wajib diisi.'
    if (!emailBersih || !emailValid(emailBersih)) e.email = 'Format email belum benar.'
    if (waBersih && !/^\d+$/.test(waBersih)) e.whatsapp = 'Nomor WhatsApp hanya boleh berisi angka.'
    if (!form.setuju) e.setuju = 'Centang pernyataan ini dulu.'
  }
  error.value = e
  return Object.keys(e).length === 0
}

function lanjut() {
  if (!validasiLangkah()) return
  langkah.value++
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function kembali() {
  error.value = {}
  langkah.value--
}

function keLangkah(nomor) {
  error.value = {}
  langkah.value = nomor
}

const disimpanDi = computed(() => (form.caraSimpan === 'pos' ? form.pos : 'Dibawa penemu'))

const ringkasan = computed(() => [
  { label: 'Nama barang', nilai: form.nama.trim() },
  { label: 'Kategori', nilai: form.kategori },
  { label: 'Lokasi', nilai: form.detailLokasi.trim() ? `${form.gedung}, ${form.detailLokasi.trim()}` : form.gedung },
  { label: 'Tanggal', nilai: `${formatTanggal(form.tanggal)}${form.jam.trim() ? `, ±${form.jam.trim()}` : ''}` },
  { label: 'Disimpan di', nilai: disimpanDi.value },
])

// Upload foto ke Cloudinary dulu (jika ada), lalu kirim laporan + link foto ke MockAPI
async function kirim() {
  if (!validasiLangkah()) return
  sedangMengirim.value = true
  error.value = {}
  try {
    // 1. Upload semua foto ke Cloudinary, kumpulkan link-nya
    const linkFoto = []
    for (const f of form.foto) {
      const url = await uploadFoto(f.file)
      linkFoto.push(url)
    }

    // 2. Kirim data laporan + link foto ke MockAPI
    const barangBaru = await tambahBarang({
      nama: form.nama.trim(),
      kategori: form.kategori,
      deskripsi: form.deskripsi.trim(),
      gedung: form.gedung,
      detailLokasi: form.detailLokasi.trim(),
      tanggal: form.tanggal,
      jam: form.jam.trim(),
      disimpan: disimpanDi.value,
      foto: linkFoto,
    })

    toast.success('Laporan barang temuan berhasil dikirim!')
    router.push({ name: 'laporan-terkirim', params: { id: barangBaru.id } })
  } catch (err) {
    console.error('Detail error:', err)
    const pesanGagal =
      err.message === 'Gagal upload foto'
        ? 'Gagal mengunggah foto. Periksa koneksi atau pengaturan Cloudinary lalu coba lagi.'
        : 'Gagal mengirim laporan. Periksa koneksi lalu coba lagi.'
    error.value = { kirim: pesanGagal }
    toast.error(pesanGagal)
  } finally {
    sedangMengirim.value = false
  }
}

const tips = {
  1: ['Foto jelas, tanpa wajah orang.', 'Simpan ciri rahasia untuk verifikasi.', 'Tulis lokasi seteliti mungkin.', 'Titipkan barang di pos jika perlu.'],
  2: ['Tulis lokasi seteliti mungkin.', 'Jam boleh perkiraan saja.', 'Titipkan di pos agar serah terima lebih aman.', 'Jangan tulis ciri rahasia barang di sini.'],
}
</script>

<template>
  <div class="container-page pb-20 pt-8 md:pt-12">
    <h1 class="text-3xl font-semibold text-slate-900 md:text-4xl">Lapor Barang Temuan</h1>
    <p class="mt-2 text-base text-slate-500">{{ subjudul[langkah - 1] }}</p>

    <div class="mt-6 lg:w-[calc(100%-440px)]">
      <LangkahForm :langkah="daftarLangkah" :aktif="langkah" />
    </div>

    <div class="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_408px]">
      <form class="card p-6 md:p-8" novalidate @submit.prevent="langkah < 3 ? lanjut() : kirim()">
        <!-- ===== Langkah 1: Info Barang ===== -->
        <div v-if="langkah === 1">
          <div class="grid gap-5 md:grid-cols-2">
            <div class="flex flex-col gap-5">
              <div>
                <label class="label" for="nama">Nama barang *</label>
                <input id="nama" v-model="form.nama" type="text" maxlength="30" class="field" :class="{ 'field-error': error.nama }" placeholder="Contoh: Dompet hitam" />
                <p v-if="error.nama" class="error-text">{{ error.nama }}</p>
                <p v-else class="hint">3–30 karakter ({{ form.nama.length }}/30)</p>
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
            <div>
              <p class="label">Foto barang</p>
              <UploadFoto v-model="form.foto" />
            </div>
          </div>

          <label class="label mt-5" for="deskripsi">Deskripsi ciri umum *</label>
          <textarea id="deskripsi" v-model="form.deskripsi" rows="3" class="field resize-none" :class="{ 'field-error': error.deskripsi }" placeholder="Warna, merek, kondisi. Jangan tulis ciri rahasia."></textarea>
          <p v-if="error.deskripsi" class="error-text">{{ error.deskripsi }}</p>
          <p v-else class="hint">Ciri rahasia (isi dompet, dsb.) simpan untuk verifikasi pemilik.</p>
        </div>

        <!-- ===== Langkah 2: Lokasi & Waktu ===== -->
        <div v-if="langkah === 2">
          <p class="label">Lokasi ditemukan *</p>
          <div class="grid gap-4 md:grid-cols-2">
            <div>
              <select v-model="form.gedung" class="field" :class="{ 'field-error': error.gedung, 'text-slate-400': !form.gedung }" aria-label="Gedung">
                <option value="" disabled>Pilih gedung</option>
                <option v-for="g in CFG.gedung" :key="g" :value="g" class="text-slate-900">{{ g }}</option>
              </select>
              <p v-if="error.gedung" class="error-text">{{ error.gedung }}</p>
              <p v-else class="hint">Sebut patokan terdekat bila perlu, misalnya dekat lift.</p>
            </div>
            <input v-model="form.detailLokasi" type="text" class="field h-fit" placeholder="Lantai / ruangan, contoh: Lantai 2" aria-label="Detail lokasi" />
          </div>

          <div class="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label class="label" for="tanggal">Tanggal ditemukan *</label>
              <input id="tanggal" v-model="form.tanggal" type="date" :max="hariIni" class="field" :class="{ 'field-error': error.tanggal }" />
              <p v-if="error.tanggal" class="error-text">{{ error.tanggal }}</p>
            </div>
            <div>
              <label class="label" for="jam">Perkiraan jam</label>
              <input id="jam" v-model="form.jam" type="text" class="field" placeholder="Contoh: 10.30" />
            </div>
          </div>

          <fieldset class="mt-5">
            <legend class="label">Barang sekarang disimpan di *</legend>
            <label class="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm text-slate-700">
              <input v-model="form.caraSimpan" type="radio" value="sendiri" class="size-4 accent-indigo-600" />
              Saya bawa sendiri
            </label>
            <label class="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm text-slate-700">
              <input v-model="form.caraSimpan" type="radio" value="pos" class="size-4 accent-indigo-600" />
              Dititipkan di pos satpam
            </label>
            <select v-if="form.caraSimpan === 'pos'" v-model="form.pos" class="field mt-2" aria-label="Pos penitipan">
              <option v-for="p in CFG.posPenitipan" :key="p" :value="p">{{ p }}</option>
            </select>
          </fieldset>
        </div>

        <!-- ===== Langkah 3: Kontak ===== -->
        <div v-if="langkah === 3" class="flex flex-col gap-5">
          <div>
            <label class="label" for="namaPelapor">Nama lengkap *</label>
            <input id="namaPelapor" v-model="form.namaPelapor" type="text" class="field" :class="{ 'field-error': error.namaPelapor }" placeholder="Contoh: Budi Santoso" />
            <p v-if="error.namaPelapor" class="error-text">{{ error.namaPelapor }}</p>
          </div>
          <div>
            <label class="label" for="email">Email kampus *</label>
            <input id="email" v-model="form.email" type="email" class="field" :class="{ 'field-error': error.email }" placeholder="nama@student.kampus.ac.id" />
            <p v-if="error.email" class="error-text">{{ error.email }}</p>
            <p v-else class="hint">Notifikasi klaim dikirim ke email ini.</p>
          </div>
          <div>
            <label class="label" for="wa">No. WhatsApp (opsional)</label>
            <input id="wa" v-model="form.whatsapp" type="tel" inputmode="numeric" class="field" :class="{ 'field-error': error.whatsapp }" placeholder="08xxxxxxxxxx" />
            <p v-if="error.whatsapp" class="error-text">{{ error.whatsapp }}</p>
          </div>
          <div class="flex flex-col gap-2">
            <label class="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
              <input v-model="form.sembunyikanKontak" type="checkbox" class="size-4 accent-indigo-600" />
              Sembunyikan kontak saya; pemilik menghubungi lewat sistem.
            </label>
            <label class="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
              <input v-model="form.setuju" type="checkbox" class="size-4 accent-indigo-600" />
              Saya menyatakan data yang diisi sudah benar.
            </label>
            <p v-if="error.setuju" class="error-text">{{ error.setuju }}</p>
          </div>
        </div>

        <!-- Pesan kalau pengiriman ke MockAPI / Cloudinary gagal -->
        <p v-if="error.kirim" class="error-text mt-6 text-right">{{ error.kirim }}</p>

        <!-- Tombol navigasi langkah -->
        <div class="mt-8 flex justify-end gap-3">
          <RouterLink v-if="langkah === 1" to="/" class="btn-soft">Batal</RouterLink>
          <button v-else type="button" class="btn-soft" @click="kembali">Kembali</button>
          <!-- Tombol terkunci + teks "Mengirim..." selama proses kirim -->
          <button type="submit" class="btn-primary disabled:opacity-60" :disabled="sedangMengirim">
            {{ langkah < 3 ? 'Lanjut' : sedangMengirim ? 'Mengirim...' : 'Kirim Laporan' }}
          </button>
        </div>
      </form>

      <!-- Samping: tips (langkah 1-2) atau ringkasan (langkah 3) -->
      <aside v-if="langkah < 3" class="rounded-2xl bg-indigo-50 p-6">
        <p class="flex items-center gap-2.5 font-semibold text-slate-900">
          <span class="flex size-8 items-center justify-center rounded-lg bg-white text-indigo-600"><Lightbulb class="size-4" /></span>
          Tips Singkat
        </p>
        <ul class="mt-4 flex flex-col gap-3">
          <li v-for="tip in tips[langkah]" :key="tip" class="flex gap-2.5 text-sm text-slate-700">
            <Check class="mt-0.5 size-4 shrink-0 text-indigo-600" /> {{ tip }}
          </li>
        </ul>
      </aside>

      <aside v-else class="card p-6 shadow-none">
        <p class="flex items-center gap-2.5 font-semibold text-slate-900">
          <span class="flex size-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><FileText class="size-4" /></span>
          Ringkasan Laporan
        </p>
        <dl class="mt-4 flex flex-col gap-3 text-sm">
          <div v-for="baris in ringkasan" :key="baris.label" class="grid grid-cols-[110px_1fr] gap-2">
            <dt class="text-slate-500">{{ baris.label }}</dt>
            <dd class="font-medium text-slate-900">{{ baris.nilai || '-' }}</dd>
          </div>
        </dl>
        <div class="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-[13px] font-medium text-indigo-600">
          <button type="button" class="underline underline-offset-4" @click="keLangkah(1)">Ubah info barang</button>
          <button type="button" class="underline underline-offset-4" @click="keLangkah(2)">Ubah lokasi &amp; waktu</button>
        </div>
      </aside>
    </div>
  </div>
</template>