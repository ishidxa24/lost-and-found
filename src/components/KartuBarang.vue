<script setup>
import { computed } from 'vue'
import { MapPin, Calendar, ArrowRight } from 'lucide-vue-next'
import StatusBadge from './StatusBadge.vue'
import { CFG } from '../data/config'
import { formatTanggal, formatLokasi } from '../utils/format'

const props = defineProps({
  barang: { type: Object, required: true },
})

const gambar = computed(() => CFG.gambar[props.barang.gambar] || CFG.gambar.botol)

// Pakai foto asli dari Cloudinary kalau pelapor meng-upload foto
const adaFoto = computed(() => props.barang.foto?.length > 0)
</script>

<template>
  <RouterLink
    :to="`/barang/${barang.id}`"
    class="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-100"
  >
    <!-- Gambar -->
    <div
      class="relative flex h-[190px] items-center justify-center overflow-hidden"
      :class="adaFoto ? 'bg-slate-100' : gambar.latar"
    >
      <!-- Foto asli (foto pertama) kalau ada, ilustrasi Figma kalau tidak -->
      <img v-if="adaFoto" :src="barang.foto[0]" :alt="barang.nama" class="absolute inset-0 h-full w-full object-cover" />
      <img v-else :src="gambar.src" :alt="barang.nama" class="h-28 w-[150px] object-contain" />
      <StatusBadge :status="barang.status" class="absolute left-3 top-3" />
    </div>

    <!-- Info -->
    <div class="flex flex-1 flex-col gap-2.5 px-5 pb-5 pt-[18px]">
      <h3 class="text-[17px] font-semibold text-slate-900">{{ barang.nama }}</h3>
      <div class="flex flex-col gap-1.5 text-[13px] text-slate-500">
        <p class="flex items-center gap-1.5">
          <MapPin class="size-4 shrink-0" /> {{ formatLokasi(barang) }}
        </p>
        <p class="flex items-center gap-1.5">
          <Calendar class="size-4 shrink-0" /> {{ formatTanggal(barang.tanggal) }}
        </p>
      </div>
      <div class="mt-auto h-px w-full bg-slate-100"></div>
      <span class="flex items-center gap-1.5 text-sm font-medium text-indigo-600">
        Lihat Detail
        <ArrowRight class="size-4 transition-transform group-hover:translate-x-1" />
      </span>
    </div>
  </RouterLink>
</template>