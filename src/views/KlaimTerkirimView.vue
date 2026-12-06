<script setup>
import { useRoute } from 'vue-router'
import { Check, Clock } from 'lucide-vue-next'

const route = useRoute()

// Jam saat ini untuk baris "Klaim dikirim"
const sekarang = new Date()
const jamKirim = `${String(sekarang.getHours()).padStart(2, '0')}.${String(sekarang.getMinutes()).padStart(2, '0')}`

const timeline = [
  { judul: 'Klaim dikirim', ket: `Hari ini, ${jamKirim}`, status: 'selesai' },
  { judul: 'Verifikasi oleh admin', ket: 'Sedang diproses · maks. 1×24 jam', status: 'proses' },
  { judul: 'Janjian serah terima', ket: 'Pilih jadwal setelah klaim disetujui', status: 'menunggu' },
]
</script>

<template>
  <div class="container-page flex justify-center py-10 md:py-16">
    <div class="card w-full max-w-[720px] p-6 text-center shadow-xl shadow-slate-100 md:p-12">
      <span class="mx-auto flex size-[88px] items-center justify-center rounded-full bg-green-100">
        <span class="flex size-14 items-center justify-center rounded-full bg-green-600 text-white">
          <Check class="size-7" stroke-width="3" />
        </span>
      </span>
      <h1 class="mt-6 text-2xl font-semibold text-slate-900 md:text-[32px]">Klaim Berhasil Dikirim!</h1>
      <p class="mx-auto mt-4 max-w-[540px] text-sm leading-relaxed text-slate-500 md:text-base">
        Admin akan mencocokkan jawabanmu dengan data dari penemu. Hasilnya kami kirim lewat email dalam 1×24 jam.
      </p>

      <div class="mx-auto mt-6 inline-flex items-center gap-4 rounded-xl border border-dashed border-slate-300 px-5 py-3">
        <span class="text-xs text-slate-500">Kode klaim</span>
        <span class="text-lg font-semibold text-slate-900">{{ route.params.kode }}</span>
      </div>

      <!-- Timeline status -->
      <ol class="mt-8 rounded-2xl bg-slate-50 p-6 text-left">
        <li v-for="(item, i) in timeline" :key="item.judul" class="relative flex gap-3 pb-5 last:pb-0">
          <!-- garis vertikal -->
          <span v-if="i < timeline.length - 1" class="absolute left-[13px] top-7 h-[calc(100%-24px)] w-0.5 bg-indigo-200"></span>
          <span
            class="relative flex size-7 shrink-0 items-center justify-center rounded-full border-2"
            :class="{
              'border-indigo-600 bg-indigo-600 text-white': item.status === 'selesai',
              'border-amber-400 bg-amber-50 text-amber-600': item.status === 'proses',
              'border-slate-300 bg-white': item.status === 'menunggu',
            }"
          >
            <Check v-if="item.status === 'selesai'" class="size-4" />
            <Clock v-else-if="item.status === 'proses'" class="size-4" />
          </span>
          <div>
            <p class="text-sm font-semibold" :class="item.status === 'menunggu' ? 'text-slate-400' : 'text-slate-900'">{{ item.judul }}</p>
            <p class="mt-0.5 text-xs" :class="item.status === 'proses' ? 'text-amber-600' : 'text-slate-400'">{{ item.ket }}</p>
          </div>
        </li>
      </ol>

      <div class="mt-8 grid gap-3 sm:grid-cols-2">
        <RouterLink to="/" class="btn-primary">Kembali ke Home</RouterLink>
        <RouterLink to="/cari" class="btn-outline">Cari Barang Lain</RouterLink>
      </div>
    </div>
  </div>
</template>
