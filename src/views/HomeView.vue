<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Camera, ShieldCheck, ArrowRight } from 'lucide-vue-next'
import KartuBarang from '../components/KartuBarang.vue'
import SkeletonKartu from '../components/SkeletonKartu.vue'
import ErrorState from '../components/ErrorState.vue'
import { store, muatBarang } from '../store/barangStore'
import { CFG } from '../data/config'

const router = useRouter()
const kataKunci = ref('')

// Barang terbaru = urutkan dari tanggal paling baru, ambil beberapa saja
const barangTerbaru = computed(() =>
  [...store.barang]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id)
    .slice(0, CFG.barangTerbaruDiHome),
)

const caraKerja = [
  { no: '01', ikon: Search, judul: 'Cari Barangmu', teks: 'Ketik nama barang atau pakai filter gedung dan tanggal.' },
  { no: '02', ikon: Camera, judul: 'Lapor Temuan', teks: 'Isi formulir singkat dan unggah foto barang yang kamu temukan.' },
  { no: '03', ikon: ShieldCheck, judul: 'Ambil di Tempat Aman', teks: 'Verifikasi kepemilikan, lalu janjian serah terima di area kampus.' },
]

// Pindah ke halaman Cari Barang sambil membawa kata kunci (?q=...)
function cari() {
  router.push({ path: '/cari', query: kataKunci.value.trim() ? { q: kataKunci.value.trim() } : {} })
}
</script>

<template>
  <!-- Hero -->
  <section class="bg-indigo-50">
    <div class="container-page grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[1fr_476px] lg:py-7">
      <div class="flex flex-col gap-6 lg:gap-0">
        <h1 class="max-w-[720px] text-4xl font-semibold leading-[1.18] text-slate-900 md:text-[52px]">
          Barang hilang di kampus? Temukan di sini.
        </h1>
        <p class="max-w-[560px] text-base leading-normal text-slate-500 md:text-lg lg:mt-4">
          Lapor barang temuan atau cari barangmu yang hilang. Semua tercatat di satu tempat.
        </p>
        <form class="flex w-full max-w-[560px] flex-col gap-3 sm:flex-row lg:mt-8" @submit.prevent="cari">
          <input v-model="kataKunci" type="search" placeholder="Cari barang" class="field h-12 flex-1" aria-label="Cari barang" />
          <button type="submit" class="btn-primary shrink-0">Cari Barang</button>
        </form>
      </div>
      <img src="/images/hero.png" alt="Ilustrasi kotak Lost & Found" class="mx-auto w-full max-w-[476px]" />
    </div>
  </section>

  <!-- Cara Kerja -->
  <section id="cara-kerja" class="bg-white">
    <div class="container-page flex flex-col gap-10 pb-12 pt-14">
      <div class="flex flex-col gap-2">
        <h2 class="text-3xl font-semibold leading-tight text-slate-900 md:text-4xl">Cara Kerja</h2>
        <p class="text-base text-slate-500 md:text-lg">Tiga langkah mudah untuk menemukan atau mengembalikan barang.</p>
      </div>
      <div class="grid gap-6 md:grid-cols-3 lg:gap-8">
        <article v-for="item in caraKerja" :key="item.no" class="card flex flex-col gap-5 p-7">
          <div class="flex items-center justify-between">
            <span class="flex size-14 items-center justify-center rounded-[14px] bg-indigo-50 text-indigo-600">
              <component :is="item.ikon" class="size-7" />
            </span>
            <span class="text-[32px] font-semibold text-indigo-100">{{ item.no }}</span>
          </div>
          <div class="flex flex-col gap-2">
            <h3 class="text-xl font-semibold text-slate-900">{{ item.judul }}</h3>
            <p class="text-[15px] leading-normal text-slate-500">{{ item.teks }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>

  <!-- Barang Temuan Terbaru -->
  <section class="bg-slate-50">
    <div class="container-page flex flex-col gap-9 pb-[72px] pt-16">
      <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div class="flex flex-col gap-2">
          <h2 class="text-3xl font-semibold leading-tight text-slate-900 md:text-4xl">Barang Temuan Terbaru</h2>
          <p class="text-base text-slate-500 md:text-lg">
            Barang yang baru ditemukan di sekitar kampus. Siapa tahu salah satunya milikmu.
          </p>
        </div>
        <RouterLink to="/cari" class="group flex shrink-0 items-center gap-1.5 font-medium text-indigo-600">
          Lihat Semua <ArrowRight class="size-[18px] transition-transform group-hover:translate-x-1" />
        </RouterLink>
      </div>

      <!-- Gagal memuat data dari MockAPI -->
      <ErrorState v-if="store.error" :pesan="store.error" @coba-lagi="muatBarang" />

      <div v-else class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <!-- Sedang memuat: kartu bayangan sebanyak jumlah kartu di Home -->
        <template v-if="store.loading">
          <SkeletonKartu v-for="n in CFG.barangTerbaruDiHome" :key="n" />
        </template>
        <!-- Data sudah ada: kartu barang asli -->
        <template v-else>
          <KartuBarang v-for="barang in barangTerbaru" :key="barang.id" :barang="barang" />
        </template>
      </div>
    </div>
  </section>
</template>