<script setup>
import { RotateCw } from 'lucide-vue-next'

defineProps({
  pesan: { type: String, default: 'Gagal memuat data. Coba lagi.' },
})
defineEmits(['coba-lagi'])
</script>

<template>
  <!-- Tampil saat data gagal diambil dari MockAPI (misalnya internet mati) -->
  <div class="flex flex-col items-center rounded-2xl border border-red-100 bg-red-50 px-6 py-12 text-center" role="alert">
    <img src="/images/tidak-ditemukan.png" alt="" class="w-40 opacity-80" />
    <p class="mt-4 font-semibold text-slate-900">{{ pesan }}</p>
    <p class="mt-1 text-sm text-slate-500">Periksa koneksi internet kamu, lalu coba lagi.</p>
    <button type="button" class="btn-primary mt-6 gap-2" @click="$emit('coba-lagi')">
      <RotateCw class="size-4" /> Coba lagi
    </button>
  </div>
</template>