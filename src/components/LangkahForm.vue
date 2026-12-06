<script setup>
import { Check } from 'lucide-vue-next'

// Penanda langkah 1 - 2 - 3 di form Lapor Temuan
defineProps({
  langkah: { type: Array, required: true }, // ['Info Barang', 'Lokasi & Waktu', 'Kontak']
  aktif: { type: Number, required: true }, // langkah yang sedang dibuka, mulai dari 1
})
</script>

<template>
  <ol class="flex items-start">
    <li
      v-for="(nama, i) in langkah"
      :key="nama"
      class="flex flex-1 items-start last:flex-none"
    >
      <div class="flex w-20 flex-col items-center gap-2 md:w-24">
        <span
          class="flex size-8 items-center justify-center rounded-full border text-xs font-semibold transition-colors"
          :class="
            i + 1 < aktif
              ? 'border-indigo-600 bg-indigo-600 text-white'
              : i + 1 === aktif
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-300 bg-white text-slate-400'
          "
        >
          <Check v-if="i + 1 < aktif" class="size-4" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span
          class="text-center text-xs"
          :class="i + 1 <= aktif ? 'font-medium text-slate-900' : 'text-slate-400'"
        >
          {{ nama }}
        </span>
      </div>
      <!-- Garis penghubung -->
      <div
        v-if="i < langkah.length - 1"
        class="mt-4 h-0.5 flex-1 rounded transition-colors"
        :class="i + 1 < aktif ? 'bg-indigo-600' : 'bg-slate-200'"
      ></div>
    </li>
  </ol>
</template>
