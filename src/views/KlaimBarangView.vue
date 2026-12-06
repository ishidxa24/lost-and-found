<script setup>
import { reactive, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MapPin, ShieldCheck } from 'lucide-vue-next'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'
import StatusBadge from '../components/StatusBadge.vue'
import UploadFoto from '../components/UploadFoto.vue'
import { ambilBarang, tandaiDiklaim, buatKodeKlaim } from '../store/barangStore'
import { CFG } from '../data/config'
import { formatTanggal, formatLokasi, emailValid } from '../utils/format'

const route = useRoute()
const router = useRouter()
const barang = computed(() => ambilBarang(route.params.id))
const gambar = computed(() => CFG.gambar[barang.value?.gambar] || CFG.gambar.botol)

const form = reactive({
  ciri: '',
  isi: '',
  foto: [],
  nama: '',
  npm: '',
  email: '',
  setuju: false,
})
const error = ref({})

// Cek semua isian wajib. Hasilnya: daftar pesan error per kolom
function validasi() {
  const e = {}
  if (form.ciri.trim().length < 5) e.ciri = 'Tulis ciri khusus minimal 5 karakter.'
  if (form.isi.trim().length < 3) e.isi = 'Sebutkan isi barang.'
  if (!form.nama.trim()) e.nama = 'Nama wajib diisi.'
  if (!/^\d{8}$/.test(form.npm)) e.npm = 'NPM harus 8 digit angka.'
  if (!emailValid(form.email)) e.email = 'Format email belum benar.'
  if (!form.setuju) e.setuju = 'Centang pernyataan ini dulu.'
  error.value = e
  return Object.keys(e).length === 0 // true kalau tidak ada error
}

function kirim() {
  if (!validasi()) return
  tandaiDiklaim(barang.value.id)
  router.push({ name: 'klaim-terkirim', params: { kode: buatKodeKlaim() } })
}

const setelahKlaim = [
  'Admin mencocokkan jawabanmu (maks. 1×24 jam).',
  'Kamu dapat email hasil verifikasi.',
  'Pilih jadwal serah terima di pos penitipan.',
]
</script>

<template>
  <div class="container-page pb-20 pt-8">
    <div v-if="!barang" class="py-20 text-center">
      <h1 class="text-2xl font-semibold">Barang tidak ditemukan</h1>
      <RouterLink to="/cari" class="btn-primary mt-6">Kembali ke Katalog</RouterLink>
    </div>

    <template v-else>
      <BreadcrumbNav
        :items="[
          { label: 'Home', to: '/' },
          { label: 'Cari Barang', to: '/cari' },
          { label: barang.nama, to: `/barang/${barang.id}` },
          { label: 'Klaim' },
        ]"
      />
      <h1 class="mt-6 text-3xl font-semibold text-slate-900 md:text-4xl">Klaim Barang</h1>
      <p class="mt-2 text-base text-slate-500">Jawab pertanyaan verifikasi supaya kami yakin barang ini memang milikmu.</p>

      <div class="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
        <!-- Form -->
        <form class="card p-6 md:p-8" novalidate @submit.prevent="kirim">
          <!-- Ringkasan barang -->
          <div class="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
            <div class="flex size-14 shrink-0 items-center justify-center rounded-lg" :class="gambar.latar">
              <img :src="gambar.src" alt="" class="w-11" />
            </div>
            <div class="min-w-0 flex-1">
              <p class="font-semibold text-slate-900">{{ barang.nama }}</p>
              <p class="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin class="size-3.5" /> {{ formatLokasi(barang) }} · {{ formatTanggal(barang.tanggal) }}
              </p>
            </div>
            <StatusBadge :status="barang.status" varian="lembut" class="hidden sm:inline-flex" />
          </div>

          <h2 class="mt-6 font-semibold text-slate-900">Pertanyaan verifikasi</h2>
          <p class="mt-1 text-xs text-slate-500">Jawaban ini hanya dilihat admin dan dicocokkan dengan data dari penemu.</p>

          <label class="label mt-5" for="ciri">Sebutkan ciri khusus barang ini *</label>
          <textarea
            id="ciri"
            v-model="form.ciri"
            rows="3"
            class="field resize-none"
            :class="{ 'field-error': error.ciri }"
            placeholder="Contoh: ada gantungan kunci kecil, jahitan lepas di bagian samping..."
          ></textarea>
          <p v-if="error.ciri" class="error-text">{{ error.ciri }}</p>

          <label class="label mt-5" for="isi">Apa saja isi di dalamnya? *</label>
          <textarea
            id="isi"
            v-model="form.isi"
            rows="3"
            class="field resize-none"
            :class="{ 'field-error': error.isi }"
            placeholder="Contoh: KTM atas nama kamu, kartu ATM, sejumlah uang tunai..."
          ></textarea>
          <p v-if="error.isi" class="error-text">{{ error.isi }}</p>

          <p class="label mt-5">Foto bukti kepemilikan (opsional)</p>
          <UploadFoto v-model="form.foto" />
          <p class="hint">Misalnya foto lama kamu memakai barang ini.</p>

          <div class="my-6 h-px bg-slate-200"></div>

          <h2 class="font-semibold text-slate-900">Data kamu</h2>
          <div class="mt-4 grid gap-5 sm:grid-cols-2">
            <div>
              <label class="label" for="nama">Nama lengkap *</label>
              <input id="nama" v-model="form.nama" type="text" class="field" :class="{ 'field-error': error.nama }" placeholder="Contoh: Budi Santoso" />
              <p v-if="error.nama" class="error-text">{{ error.nama }}</p>
            </div>
            <div>
              <label class="label" for="npm">NPM *</label>
              <input id="npm" v-model="form.npm" type="text" inputmode="numeric" maxlength="8" class="field" :class="{ 'field-error': error.npm }" placeholder="Contoh: 50422927" />
              <p v-if="error.npm" class="error-text">{{ error.npm }}</p>
            </div>
          </div>

          <label class="label mt-5" for="email">Email kampus *</label>
          <input id="email" v-model="form.email" type="email" class="field" :class="{ 'field-error': error.email }" placeholder="nama@student.kampus.ac.id" />
          <p v-if="error.email" class="error-text">{{ error.email }}</p>
          <p v-else class="hint">Hasil verifikasi dikirim ke email ini.</p>

          <label class="mt-5 flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
            <input v-model="form.setuju" type="checkbox" class="size-4 accent-indigo-600" />
            Saya menyatakan barang ini benar milik saya.
          </label>
          <p v-if="error.setuju" class="error-text">{{ error.setuju }}</p>

          <div class="mt-8 flex justify-end gap-3">
            <RouterLink :to="`/barang/${barang.id}`" class="btn-soft">Batal</RouterLink>
            <button type="submit" class="btn-primary">Kirim Klaim</button>
          </div>
        </form>

        <!-- Samping -->
        <aside class="flex flex-col gap-4">
          <div class="rounded-2xl bg-indigo-50 p-6">
            <p class="flex items-center gap-2.5 font-semibold text-slate-900">
              <span class="flex size-8 items-center justify-center rounded-lg bg-white text-indigo-600"><ShieldCheck class="size-4" /></span>
              Kenapa perlu verifikasi?
            </p>
            <p class="mt-3 text-sm leading-relaxed text-slate-600">
              Supaya barang tidak jatuh ke orang yang salah. Hanya pemilik asli yang tahu ciri khusus dan isi barangnya.
            </p>
          </div>
          <div class="card p-6 shadow-none">
            <p class="font-semibold text-slate-900">Setelah klaim dikirim</p>
            <ol class="mt-4 flex flex-col gap-3">
              <li v-for="(teks, i) in setelahKlaim" :key="i" class="flex gap-3 text-sm text-slate-600">
                <span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">{{ i + 1 }}</span>
                {{ teks }}
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </template>
  </div>
</template>
