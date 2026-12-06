<script setup>
import { CFG } from '../data/config'

const kolomTautan = [
  {
    judul: 'Layanan',
    tautan: [
      { label: 'Cari Barang', to: '/cari' },
      { label: 'Lapor Temuan', to: '/lapor-temuan' },
      { label: 'Lapor Kehilangan', to: '/lapor-kehilangan' },
    ],
  },
  {
    judul: 'Bantuan',
    tautan: [
      { label: 'Cara Kerja', to: '/#cara-kerja' },
      { label: 'FAQ', to: '/bantuan#faq' },
      { label: 'Kontak Admin', to: '/bantuan#kontak' },
    ],
  },
]
</script>

<template>
  <footer class="bg-slate-900">
    <div class="container-page flex flex-col gap-7 pb-8 pt-10">
      <div class="flex flex-col justify-between gap-8 md:flex-row">
        <div class="flex flex-col gap-2">
          <p class="text-[22px] font-semibold text-white">{{ CFG.namaAplikasi }}</p>
          <p class="text-sm text-slate-400">Tempat lapor dan cari barang hilang di kampus.</p>
        </div>

        <div class="flex gap-16 text-sm">
          <div v-for="kolom in kolomTautan" :key="kolom.judul" class="flex flex-col gap-2.5">
            <p class="font-semibold text-white">{{ kolom.judul }}</p>
            <RouterLink
              v-for="item in kolom.tautan"
              :key="item.label"
              :to="item.to"
              class="text-slate-400 transition-colors hover:text-white"
            >
              {{ item.label }}
            </RouterLink>
          </div>
        </div>
      </div>

      <div class="h-px w-full bg-slate-800"></div>

      <div class="flex flex-col justify-between gap-2 text-[13px] text-slate-500 md:flex-row">
        <p>© 2026 LostFound Kampus. Dibuat untuk tugas UI/UX.</p>
        <p>Kebijakan Privasi · Syarat &amp; Ketentuan</p>
      </div>
    </div>
  </footer>
</template>
