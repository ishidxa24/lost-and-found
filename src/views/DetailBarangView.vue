<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Tag, MapPin, Calendar, Building2, Lock, ArrowRight } from 'lucide-vue-next'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'
import StatusBadge from '../components/StatusBadge.vue'
import ErrorState from '../components/ErrorState.vue'
import { store, muatBarang, ambilBarang, kodeLaporan } from '../store/barangStore'
import { CFG } from '../data/config'
import { formatTanggal, formatLokasi } from '../utils/format'

const route = useRoute()
const barang = computed(() => ambilBarang(route.params.id))

// Foto asli dari Cloudinary (kalau pelapor meng-upload foto)
const adaFoto = computed(() => barang.value?.foto?.length > 0)

// Gambar besar untuk dompet ada versi resolusi tinggi dari Figma
const gambar = computed(() => {
  if (!barang.value) return null
  const g = CFG.gambar[barang.value.gambar] || CFG.gambar.botol
  return { ...g, besar: barang.value.gambar === 'dompet' ? '/images/dompet-besar.png' : g.src }
})

// 3 thumbnail: gambar yang sama dengan sudut & latar berbeda (seperti di Figma)
const thumbnail = [
  { latar: 'bg-indigo-50', putar: 'rotate-0' },
  { latar: 'bg-slate-100', putar: '-rotate-12' },
  { latar: 'bg-amber-100', putar: 'rotate-6' },
]
const thumbAktif = ref(0)

// Saat pindah ke barang lain, kembali ke thumbnail pertama
watch(() => route.params.id, () => (thumbAktif.value = 0))

const info = computed(() => [
  { ikon: Tag, label: 'Kategori', nilai: barang.value.kategori },
  { ikon: MapPin, label: 'Ditemukan di', nilai: formatLokasi(barang.value) },
  { ikon: Calendar, label: 'Tanggal', nilai: `${formatTanggal(barang.value.tanggal)}${barang.value.jam ? `, ±${barang.value.jam}` : ''}` },
  { ikon: Building2, label: 'Disimpan di', nilai: barang.value.disimpan },
])

const caraKlaim = ['Klik “Ini Barang Saya”', 'Jawab pertanyaan verifikasi', 'Janjian serah terima di kampus']
</script>

<template>
  <div class="container-page pb-20 pt-8">
    <!-- Data masih dimuat dari MockAPI: tampilkan skeleton -->
    <div v-if="store.loading && !barang" class="mt-8 grid animate-pulse gap-10 lg:grid-cols-[640px_1fr] lg:gap-12" aria-hidden="true">
      <div class="aspect-[640/420] rounded-2xl bg-slate-200"></div>
      <div class="flex flex-col gap-4">
        <div class="h-6 w-28 rounded-full bg-slate-200"></div>
        <div class="h-10 w-2/3 rounded bg-slate-200"></div>
        <div class="h-48 rounded-2xl bg-slate-200"></div>
      </div>
    </div>

    <!-- Gagal memuat data -->
    <ErrorState v-else-if="store.error && !barang" :pesan="store.error" class="mt-8" @coba-lagi="muatBarang" />

    <!-- Barang tidak ada (id salah) -->
    <div v-else-if="!barang" class="flex flex-col items-center py-20 text-center">
      <img src="/images/tidak-ditemukan.png" alt="" class="w-64" />
      <h1 class="mt-4 text-2xl font-semibold">Barang tidak ditemukan</h1>
      <RouterLink to="/cari" class="btn-primary mt-6">Kembali ke Katalog</RouterLink>
    </div>

    <template v-else>
      <BreadcrumbNav :items="[{ label: 'Home', to: '/' }, { label: 'Cari Barang', to: '/cari' }, { label: barang.nama }]" />

      <div class="mt-8 grid gap-10 lg:grid-cols-[640px_1fr] lg:gap-12">
        <!-- Galeri foto asli (kalau barang punya foto dari Cloudinary) -->
        <div v-if="adaFoto" class="flex flex-col gap-4">
          <div class="relative aspect-[640/420] overflow-hidden rounded-2xl bg-slate-100">
            <img :src="barang.foto[thumbAktif]" :alt="barang.nama" class="absolute inset-0 h-full w-full object-cover" />
          </div>
          <!-- Thumbnail hanya muncul kalau fotonya lebih dari 1 -->
          <div v-if="barang.foto.length > 1" class="grid grid-cols-3 gap-4">
            <button
              v-for="(url, i) in barang.foto"
              :key="url"
              type="button"
              class="relative aspect-[204/120] overflow-hidden rounded-xl border-2 transition-colors"
              :class="i === thumbAktif ? 'border-indigo-600' : 'border-transparent hover:border-indigo-200'"
              :aria-label="`Lihat foto ${i + 1}`"
              @click="thumbAktif = i"
            >
              <img :src="url" alt="" class="absolute inset-0 h-full w-full object-cover" />
            </button>
          </div>
        </div>

        <!-- Galeri ilustrasi Figma (barang tanpa foto) -->
        <div v-else class="flex flex-col gap-4">
          <div class="flex aspect-[640/420] items-center justify-center overflow-hidden rounded-2xl transition-colors" :class="thumbnail[thumbAktif].latar">
            <img
              :src="gambar.besar"
              :alt="barang.nama"
              class="w-3/5 transition-transform duration-300"
              :class="thumbnail[thumbAktif].putar"
            />
          </div>
          <div class="grid grid-cols-3 gap-4">
            <button
              v-for="(t, i) in thumbnail"
              :key="i"
              type="button"
              class="flex aspect-[204/120] items-center justify-center overflow-hidden rounded-xl border-2 transition-colors"
              :class="[t.latar, i === thumbAktif ? 'border-indigo-600' : 'border-transparent hover:border-indigo-200']"
              :aria-label="`Lihat foto ${i + 1}`"
              @click="thumbAktif = i"
            >
              <img :src="gambar.src" alt="" class="w-3/5" :class="t.putar" />
            </button>
          </div>
        </div>

        <!-- Info barang -->
        <div class="flex flex-col">
          <StatusBadge :status="barang.status" varian="lembut" class="self-start" />
          <h1 class="mt-3 text-3xl font-semibold text-slate-900 md:text-4xl">{{ barang.nama }}</h1>
          <p class="mt-2 text-xs text-slate-400">
            Dilaporkan {{ formatTanggal(barang.tanggal) }} · ID {{ kodeLaporan(barang) }}
          </p>

          <dl class="card mt-5 divide-y divide-slate-200 shadow-none">
            <div v-for="baris in info" :key="baris.label" class="flex items-center gap-3 px-5 py-3.5 text-sm">
              <dt class="flex w-36 shrink-0 items-center gap-2 text-slate-500">
                <component :is="baris.ikon" class="size-4" /> {{ baris.label }}
              </dt>
              <dd class="font-medium text-slate-900">{{ baris.nilai }}</dd>
            </div>
          </dl>

          <h2 class="mt-6 text-sm font-semibold text-slate-900">Deskripsi</h2>
          <p class="mt-2 text-sm leading-relaxed text-slate-600">{{ barang.deskripsi }}</p>

          <div class="mt-4 flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-700">
            <Lock class="mt-0.5 size-4 shrink-0" />
            Ciri khusus seperti isi barang sengaja disembunyikan. Kamu akan ditanya saat verifikasi.
          </div>

          <div class="mt-6 grid gap-3 sm:grid-cols-2">
            <RouterLink
              v-if="barang.status === 'belum'"
              :to="`/barang/${barang.id}/klaim`"
              class="btn-primary"
            >
              Ini Barang Saya
            </RouterLink>
            <button v-else type="button" class="btn-primary" disabled>Sedang diverifikasi</button>
            <RouterLink to="/cari" class="btn-outline">Kembali ke Katalog</RouterLink>
          </div>
        </div>
      </div>

      <!-- Cara klaim -->
      <div class="mt-10 flex flex-col gap-4 rounded-2xl bg-slate-50 px-6 py-5 md:flex-row md:items-center md:gap-6">
        <p class="text-sm font-semibold text-slate-900">Cara klaim</p>
        <ol class="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
          <li v-for="(langkah, i) in caraKlaim" :key="langkah" class="flex items-center gap-2.5 text-sm text-slate-600">
            <span class="flex size-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">{{ i + 1 }}</span>
            {{ langkah }}
            <ArrowRight v-if="i < caraKlaim.length - 1" class="hidden size-4 text-indigo-300 md:block" />
          </li>
        </ol>
      </div>
    </template>
  </div>
</template>