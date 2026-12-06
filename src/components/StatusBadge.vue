<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, default: 'belum' }, // 'belum' | 'verifikasi'
  // 'kartu' = latar putih + bayangan (di atas gambar), 'lembut' = latar indigo muda
  varian: { type: String, default: 'kartu' },
})

const teks = computed(() => (props.status === 'verifikasi' ? 'Dalam verifikasi' : 'Belum diklaim'))
const warna = computed(() =>
  props.status === 'verifikasi'
    ? { teks: 'text-amber-700', titik: 'bg-amber-500' }
    : { teks: 'text-indigo-700', titik: 'bg-indigo-600' },
)
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
    :class="[
      warna.teks,
      varian === 'kartu' ? 'bg-white shadow-[0_1px_3px_rgba(15,23,41,0.08)]' : status === 'verifikasi' ? 'bg-amber-50' : 'bg-indigo-50',
    ]"
  >
    <span class="size-1.5 rounded-full" :class="warna.titik"></span>
    {{ teks }}
  </span>
</template>
