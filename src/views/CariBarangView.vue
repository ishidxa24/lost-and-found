<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ListFilter, X, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-vue-next'
import KartuBarang from '../components/KartuBarang.vue'
import { store } from '../store/barangStore'
import { CFG } from '../data/config'
import { formatTanggal } from '../utils/format'

const route = useRoute()
const router = useRouter()

// ---------- State ----------
const kataKunci = ref(route.query.q || '') // isi kotak pencarian
const kataKunciAktif = ref(route.query.q || '') // kata kunci yang sudah dipakai untuk mencari

// "draft" = pilihan di panel yang belum diterapkan
const draft = reactive({ kategori: [], gedung: '', tanggal: '' })
// "filter" = pilihan yang sudah diterapkan (klik Terapkan Filter)
const filter = reactive({ kategori: [], gedung: '', tanggal: '' })

const urutan = ref('terbaru')
const halaman = ref(1)
const filterTerbukaDiHP = ref(false) // panel filter versi HP

// Kalau user mencari dari Home (alamat berubah ?q=...), ikut perbarui
watch(
  () => route.query.q,
  (q) => {
    kataKunci.value = q || ''
    kataKunciAktif.value = q || ''
  },
)

// ---------- Proses data ----------
// computed = nilai yang dihitung ulang otomatis setiap state di atas berubah
const hasilFilter = computed(() => {
  const kata = kataKunciAktif.value.toLowerCase().split(' ').filter(Boolean)

  const hasil = store.barang.filter((b) => {
    const teks = `${b.nama} ${b.kategori} ${b.gedung} ${b.detailLokasi} ${b.deskripsi}`.toLowerCase()
    const cocokKata = kata.every((k) => teks.includes(k))
    const cocokKategori = filter.kategori.length === 0 || filter.kategori.includes(b.kategori)
    const cocokGedung = !filter.gedung || b.gedung === filter.gedung
    const cocokTanggal = !filter.tanggal || b.tanggal === filter.tanggal
    return cocokKata && cocokKategori && cocokGedung && cocokTanggal
  })

  // Urutkan
  if (urutan.value === 'terbaru') hasil.sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id)
  if (urutan.value === 'terlama') hasil.sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.id - b.id)
  if (urutan.value === 'nama') hasil.sort((a, b) => a.nama.localeCompare(b.nama))
  return hasil
})

const jumlahHalaman = computed(() => Math.max(1, Math.ceil(hasilFilter.value.length / CFG.barangPerHalaman)))

// Potong hasil sesuai halaman yang dibuka
const barangDitampilkan = computed(() => {
  const mulai = (halaman.value - 1) * CFG.barangPerHalaman
  return hasilFilter.value.slice(mulai, mulai + CFG.barangPerHalaman)
})

// Label kecil (chip) untuk filter yang sedang aktif
const chipAktif = computed(() => [
  ...filter.kategori.map((k) => ({ jenis: 'kategori', nilai: k, label: k })),
  ...(filter.gedung ? [{ jenis: 'gedung', nilai: filter.gedung, label: filter.gedung }] : []),
  ...(filter.tanggal ? [{ jenis: 'tanggal', nilai: filter.tanggal, label: formatTanggal(filter.tanggal) }] : []),
])

// Setiap filter/urutan/kata kunci berubah, kembali ke halaman 1
watch([kataKunciAktif, urutan, () => [...filter.kategori, filter.gedung, filter.tanggal]], () => {
  halaman.value = 1
})

// ---------- Aksi ----------
function cari() {
  kataKunciAktif.value = kataKunci.value.trim()
  router.replace({ query: kataKunciAktif.value ? { q: kataKunciAktif.value } : {} })
}

function terapkanFilter() {
  filter.kategori = [...draft.kategori]
  filter.gedung = draft.gedung
  filter.tanggal = draft.tanggal
  filterTerbukaDiHP.value = false
}

function resetFilter() {
  draft.kategori = []
  draft.gedung = ''
  draft.tanggal = ''
  terapkanFilter()
}

// Reset semua, termasuk kata kunci (dipakai di tampilan "Tidak Ditemukan")
function resetSemua() {
  kataKunci.value = ''
  cari()
  resetFilter()
}

function hapusChip(chip) {
  if (chip.jenis === 'kategori') {
    filter.kategori = filter.kategori.filter((k) => k !== chip.nilai)
    draft.kategori = [...filter.kategori]
  } else {
    filter[chip.jenis] = ''
    draft[chip.jenis] = ''
  }
}

function keHalaman(nomor) {
  if (nomor < 1 || nomor > jumlahHalaman.value) return
  halaman.value = nomor
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const tipsKosong = ['Cek ejaan kata kunci', 'Pakai kata umum, misal "dompet"', 'Hapus filter gedung atau tanggal']
</script>

<template>
  <div class="container-page pb-20 pt-8 md:pt-12">
    <!-- Header halaman -->
    <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
      <div class="flex flex-col gap-2">
        <h1 class="text-3xl font-semibold text-slate-900 md:text-4xl">Cari Barang</h1>
        <p class="text-base text-slate-500">Temukan barangmu di antara barang temuan di sekitar kampus.</p>
      </div>
      <form class="flex w-full gap-3 lg:w-[516px]" @submit.prevent="cari">
        <input
          v-model="kataKunci"
          type="search"
          placeholder="Cari barang: dompet, kunci..."
          class="field h-12 flex-1"
          aria-label="Cari barang"
        />
        <button type="submit" class="btn-primary shrink-0">Cari</button>
      </form>
    </div>

    <div class="mt-8 flex gap-8">
      <!-- ================= Panel filter ================= -->
      <!-- Di HP panel ini jadi drawer yang muncul dari kiri -->
      <div
        v-if="filterTerbukaDiHP"
        class="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
        @click="filterTerbukaDiHP = false"
      ></div>
      <aside
        v-show="hasilFilter.length > 0 || filterTerbukaDiHP"
        class="card fixed inset-y-0 left-0 z-50 w-[300px] overflow-y-auto rounded-none p-6 transition-transform lg:static lg:z-auto lg:block lg:h-fit lg:w-[272px] lg:shrink-0 lg:translate-x-0 lg:rounded-2xl"
        :class="filterTerbukaDiHP ? 'translate-x-0' : '-translate-x-full'"
      >
        <div class="flex items-center justify-between">
          <h2 class="flex items-center gap-2 text-lg font-semibold">
            <ListFilter class="size-5 text-indigo-600" /> Filter
          </h2>
          <button type="button" class="rounded-lg p-1 hover:bg-slate-100 lg:hidden" aria-label="Tutup filter" @click="filterTerbukaDiHP = false">
            <X class="size-5" />
          </button>
        </div>

        <!-- Kategori (checkbox) -->
        <fieldset class="mt-5">
          <legend class="mb-2 text-sm font-medium text-slate-900">Kategori</legend>
          <label v-for="k in CFG.kategori" :key="k" class="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-slate-700">
            <input v-model="draft.kategori" type="checkbox" :value="k" class="size-4 rounded accent-indigo-600" />
            {{ k }}
          </label>
        </fieldset>

        <div class="my-5 h-px bg-slate-200"></div>

        <!-- Gedung (dropdown) -->
        <label class="label" for="filter-gedung">Gedung</label>
        <select id="filter-gedung" v-model="draft.gedung" class="field py-2.5 text-sm">
          <option value="">Semua gedung</option>
          <option v-for="g in CFG.gedung" :key="g" :value="g">{{ g }}</option>
        </select>

        <!-- Tanggal -->
        <label class="label mt-5" for="filter-tanggal">Tanggal ditemukan</label>
        <input id="filter-tanggal" v-model="draft.tanggal" type="date" class="field py-2.5 text-sm" />

        <div class="my-5 h-px bg-slate-200"></div>

        <div class="flex flex-col gap-2.5">
          <button type="button" class="btn-primary w-full" @click="terapkanFilter">Terapkan Filter</button>
          <button type="button" class="btn-soft w-full" @click="resetFilter">Reset</button>
        </div>
      </aside>

      <!-- ================= Hasil ================= -->
      <section class="min-w-0 flex-1">
        <!-- Info hasil + urutan -->
        <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div class="flex flex-wrap items-center gap-3">
            <p class="text-base font-semibold text-slate-900">
              {{ hasilFilter.length }} barang ditemukan
              <template v-if="kataKunciAktif">untuk “{{ kataKunciAktif }}”</template>
            </p>
            <span
              v-for="chip in chipAktif"
              :key="chip.jenis + chip.nilai"
              class="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[13px] font-medium text-indigo-700"
            >
              {{ chip.label }}
              <button type="button" :aria-label="`Hapus filter ${chip.label}`" @click="hapusChip(chip)">
                <X class="size-3.5" />
              </button>
            </span>
          </div>

          <div v-if="hasilFilter.length" class="flex gap-3">
            <button type="button" class="btn-outline flex-1 px-4 py-2.5 text-sm lg:hidden" @click="filterTerbukaDiHP = true">
              <SlidersHorizontal class="size-4" /> Filter
            </button>
            <select v-model="urutan" class="field w-auto flex-1 py-2.5 text-sm sm:w-[200px] sm:flex-none" aria-label="Urutkan">
              <option v-for="u in CFG.urutan" :key="u.value" :value="u.value">Urutkan: {{ u.label }}</option>
            </select>
          </div>
        </div>

        <!-- Ada hasil: grid kartu -->
        <template v-if="hasilFilter.length">
          <div class="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <KartuBarang v-for="barang in barangDitampilkan" :key="barang.id" :barang="barang" />
          </div>

          <!-- Pagination -->
          <nav v-if="jumlahHalaman > 1" class="mt-10 flex justify-center gap-2" aria-label="Halaman">
            <button
              type="button"
              class="flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 disabled:border-slate-100 disabled:bg-slate-100 disabled:text-slate-300"
              :disabled="halaman === 1"
              aria-label="Halaman sebelumnya"
              @click="keHalaman(halaman - 1)"
            >
              <ChevronLeft class="size-4" />
            </button>
            <button
              v-for="n in jumlahHalaman"
              :key="n"
              type="button"
              class="size-10 rounded-lg border text-sm font-medium transition-colors"
              :class="n === halaman ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-600'"
              :aria-current="n === halaman ? 'page' : undefined"
              @click="keHalaman(n)"
            >
              {{ n }}
            </button>
            <button
              type="button"
              class="flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 disabled:border-slate-100 disabled:bg-slate-100 disabled:text-slate-300"
              :disabled="halaman === jumlahHalaman"
              aria-label="Halaman berikutnya"
              @click="keHalaman(halaman + 1)"
            >
              <ChevronRight class="size-4" />
            </button>
          </nav>
        </template>

        <!-- Tidak ada hasil: tampilan "Barang Tidak Ditemukan" -->
        <div v-else class="mt-6 flex flex-col items-center rounded-2xl bg-slate-50 px-6 py-12 text-center">
          <img src="/images/tidak-ditemukan.png" alt="" class="w-64 md:w-80" />
          <h2 class="mt-4 text-2xl font-semibold text-slate-900">Barang Tidak Ditemukan</h2>
          <p class="mt-3 max-w-[540px] text-sm leading-relaxed text-slate-500 md:text-base">
            Belum ada barang yang cocok dengan pencarianmu. Coba kata kunci lain, hapus filter, atau laporkan
            barangmu yang hilang supaya kami kabari kalau ada yang menemukannya.
          </p>
          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" class="btn-primary px-5 py-2.5 text-sm" @click="resetSemua">Reset Filter</button>
            <RouterLink to="/lapor-kehilangan" class="btn-outline px-5 py-2.5 text-sm">Lapor Kehilangan</RouterLink>
          </div>
          <div class="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span>Tips:</span>
            <span v-for="tip in tipsKosong" :key="tip" class="rounded-full border border-slate-200 bg-white px-3 py-1.5">
              {{ tip }}
            </span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
