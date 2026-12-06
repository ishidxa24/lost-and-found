<script setup>
import { ref, computed } from 'vue'
import { Search, Camera, ShieldCheck, Bell, ArrowRight, ChevronDown, Mail, Phone, Clock, MapPin, Bug } from 'lucide-vue-next'
import { CFG } from '../data/config'

const kataKunci = ref('')
const kataKunciAktif = ref('')

const topik = [
  { ikon: Search, judul: 'Mencari barang', teks: 'Cara pakai pencarian dan filter katalog.', to: '/cari' },
  { ikon: Camera, judul: 'Lapor temuan', teks: 'Langkah melaporkan barang yang kamu temukan.', to: '/lapor-temuan' },
  { ikon: ShieldCheck, judul: 'Klaim & verifikasi', teks: 'Cara membuktikan barang itu milikmu.', to: '#faq' },
  { ikon: Bell, judul: 'Lapor kehilangan', teks: 'Dapat kabar saat barangmu ditemukan.', to: '/lapor-kehilangan' },
]

const faq = [
  {
    tanya: 'Bagaimana cara mencari barang yang hilang?',
    jawab: 'Buka menu Cari Barang, ketik nama barang atau pakai filter kategori, gedung, dan tanggal. Klik kartu barang untuk melihat detail dan tempat penyimpanannya.',
  },
  {
    tanya: 'Saya menemukan barang, apa yang harus dilakukan?',
    jawab: 'Buka menu Lapor Temuan dan isi formulir 3 langkah: info barang, lokasi & waktu, lalu kontak. Sebaiknya titipkan barang di pos satpam terdekat.',
  },
  {
    tanya: 'Bagaimana proses klaim dan verifikasi?',
    jawab: 'Di halaman detail barang, klik "Ini Barang Saya", lalu jawab pertanyaan verifikasi tentang ciri khusus dan isi barang. Admin mencocokkan jawabanmu maksimal 1×24 jam.',
  },
  {
    tanya: 'Di mana saya mengambil barang yang sudah diklaim?',
    jawab: 'Setelah klaim disetujui, kamu memilih jadwal serah terima di pos penitipan tempat barang disimpan, misalnya Pos Satpam Gedung A.',
  },
  {
    tanya: 'Apakah kontak saya terlihat oleh orang lain?',
    jawab: 'Tidak, jika kamu mencentang "Sembunyikan kontak saya". Pemilik barang akan menghubungimu lewat sistem.',
  },
]

const faqTerbuka = ref(0) // index FAQ yang sedang terbuka, null = semua tertutup

function toggleFaq(i) {
  faqTerbuka.value = faqTerbuka.value === i ? null : i
}

// FAQ yang cocok dengan kata kunci pencarian
const faqDitampilkan = computed(() => {
  const kata = kataKunciAktif.value.toLowerCase()
  return faq
    .map((item, index) => ({ ...item, index }))
    .filter((item) => `${item.tanya} ${item.jawab}`.toLowerCase().includes(kata))
})

function cari() {
  kataKunciAktif.value = kataKunci.value.trim()
  // Buka FAQ pertama yang cocok, lalu gulir ke bagian FAQ
  faqTerbuka.value = faqDitampilkan.value[0]?.index ?? null
  document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })
}

const kontak = [
  { ikon: Mail, label: 'Email', nilai: CFG.kontakAdmin.email },
  { ikon: Phone, label: 'WhatsApp', nilai: CFG.kontakAdmin.whatsapp },
  { ikon: Clock, label: 'Jam layanan', nilai: CFG.kontakAdmin.jam },
  { ikon: MapPin, label: 'Pos utama', nilai: CFG.kontakAdmin.pos },
]
</script>

<template>
  <!-- Hero bantuan -->
  <section class="bg-indigo-50">
    <div class="container-page flex flex-col items-center py-14 text-center md:py-[72px]">
      <p class="text-xs font-semibold uppercase tracking-wider text-indigo-600">Pusat Bantuan</p>
      <h1 class="mt-3 text-3xl font-semibold text-slate-900 md:text-[44px]">Ada yang bisa kami bantu?</h1>
      <p class="mt-3 text-base text-slate-500">Cari jawaban cepat seputar mencari, melaporkan, dan mengklaim barang.</p>
      <form class="mt-8 flex w-full max-w-[616px] gap-3" @submit.prevent="cari">
        <input v-model="kataKunci" type="search" class="field h-12 flex-1" placeholder="Cari topik bantuan, misal “klaim”" aria-label="Cari topik bantuan" />
        <button type="submit" class="btn-primary shrink-0">Cari</button>
      </form>
    </div>
  </section>

  <div class="container-page pb-20 pt-12 md:pt-16">
    <!-- Topik populer -->
    <h2 class="text-2xl font-semibold text-slate-900">Topik populer</h2>
    <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <RouterLink v-for="t in topik" :key="t.judul" :to="t.to" class="card group flex flex-col p-6 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-100">
        <span class="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><component :is="t.ikon" class="size-5" /></span>
        <h3 class="mt-5 font-semibold text-slate-900">{{ t.judul }}</h3>
        <p class="mt-2 text-sm text-slate-500">{{ t.teks }}</p>
        <span class="mt-4 flex items-center gap-1 text-sm font-medium text-indigo-600">
          Buka <ArrowRight class="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </RouterLink>
    </div>

    <div class="mt-14 grid items-start gap-8 lg:grid-cols-[1fr_440px]">
      <!-- FAQ (accordion) -->
      <section id="faq" class="scroll-mt-28">
        <h2 class="text-2xl font-semibold text-slate-900">Pertanyaan yang sering ditanyakan</h2>
        <div class="mt-6 flex flex-col gap-3">
          <div
            v-for="item in faqDitampilkan"
            :key="item.index"
            class="rounded-xl border transition-colors"
            :class="faqTerbuka === item.index ? 'border-indigo-200 bg-slate-50' : 'border-slate-200 bg-white'"
          >
            <button
              type="button"
              class="flex w-full items-center justify-between gap-4 px-5 py-5 text-left"
              :aria-expanded="faqTerbuka === item.index"
              @click="toggleFaq(item.index)"
            >
              <span class="font-medium" :class="faqTerbuka === item.index ? 'text-indigo-600' : 'text-slate-900'">{{ item.tanya }}</span>
              <span
                class="flex size-7 shrink-0 items-center justify-center rounded-full transition"
                :class="faqTerbuka === item.index ? 'rotate-180 bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'"
              >
                <ChevronDown class="size-4" />
              </span>
            </button>
            <p v-if="faqTerbuka === item.index" class="px-5 pb-5 text-sm leading-relaxed text-slate-600">{{ item.jawab }}</p>
          </div>

          <p v-if="faqDitampilkan.length === 0" class="rounded-xl bg-slate-50 p-6 text-sm text-slate-500">
            Tidak ada pertanyaan yang cocok dengan “{{ kataKunciAktif }}”. Coba kata lain atau hubungi admin.
          </p>
        </div>
      </section>

      <!-- Kontak admin -->
      <aside id="kontak" class="flex scroll-mt-28 flex-col gap-4">
        <div class="rounded-2xl bg-slate-900 p-6 text-white md:p-7">
          <h2 class="text-xl font-semibold">Masih butuh bantuan?</h2>
          <p class="mt-3 text-sm leading-relaxed text-slate-400">Hubungi admin LostFound Kampus. Kami siap membantu di jam layanan.</p>
          <ul class="mt-6 flex flex-col gap-4">
            <li v-for="k in kontak" :key="k.label" class="flex items-center gap-3">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300"><component :is="k.ikon" class="size-4" /></span>
              <span>
                <span class="block text-xs text-slate-400">{{ k.label }}</span>
                <span class="text-sm font-medium">{{ k.nilai }}</span>
              </span>
            </li>
          </ul>
          <a :href="`mailto:${CFG.kontakAdmin.email}`" class="btn-primary mt-6 w-full">Hubungi Admin</a>
        </div>
        <div class="card flex gap-3 p-5 shadow-none">
          <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600"><Bug class="size-4" /></span>
          <div>
            <p class="font-semibold text-slate-900">Ada error di website?</p>
            <p class="mt-1 text-xs leading-relaxed text-slate-500">Kirim tangkapan layar ke email admin supaya cepat kami perbaiki.</p>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
