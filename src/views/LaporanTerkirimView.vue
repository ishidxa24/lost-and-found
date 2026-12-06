<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { Copy, Check } from 'lucide-vue-next'
import StatusBadge from '../components/StatusBadge.vue'
import { ambilBarang, kodeLaporan } from '../store/barangStore'
import { formatWaktu } from '../utils/format'

const route = useRoute()
const barang = computed(() => ambilBarang(route.params.id))
const kode = computed(() => (barang.value ? kodeLaporan(barang.value) : ''))
const sudahDisalin = ref(false)

// Salin kode ke clipboard, lalu tampilkan "Tersalin" selama 2 detik
async function salinKode() {
  try {
    await navigator.clipboard.writeText(kode.value)
  } catch {
    // clipboard bisa gagal di browser lama; tetap tampilkan tanda tersalin
  }
  sudahDisalin.value = true
  setTimeout(() => (sudahDisalin.value = false), 2000)
}
</script>

<template>
  <div class="container-page flex justify-center py-10 md:py-16">
    <div v-if="!barang" class="py-20 text-center">
      <h1 class="text-2xl font-semibold">Laporan tidak ditemukan</h1>
      <RouterLink to="/" class="btn-primary mt-6">Kembali ke Home</RouterLink>
    </div>

    <div v-else class="card w-full max-w-[760px] p-6 text-center shadow-xl shadow-slate-100 md:p-12">
      <img src="/images/laporan-terkirim.png" alt="" class="mx-auto w-[200px] md:w-[240px]" />
      <h1 class="mt-4 text-2xl font-semibold text-slate-900 md:text-[32px]">Laporan Berhasil Dikirim!</h1>
      <p class="mx-auto mt-4 max-w-[560px] text-sm leading-relaxed text-slate-500 md:text-base">
        Laporanmu sudah tercatat dan tampil di katalog. Simpan kode di bawah untuk memantau perkembangannya.
      </p>

      <div class="mt-8 grid gap-4 text-left sm:grid-cols-[1fr_172px]">
        <div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6">
          <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Kode laporan</p>
          <p class="mt-2 text-2xl font-semibold text-slate-900 md:text-[28px]">{{ kode }}</p>
          <button
            type="button"
            class="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
            @click="salinKode"
          >
            <Check v-if="sudahDisalin" class="size-3.5" />
            <Copy v-else class="size-3.5" />
            {{ sudahDisalin ? 'Tersalin!' : 'Salin Kode' }}
          </button>
        </div>
        <div class="flex flex-col items-center justify-center rounded-2xl border border-slate-200 p-4">
          <img src="/images/qr.png" alt="QR code laporan" class="size-[126px]" />
          <p class="mt-2 text-center text-[11px] text-slate-500">Pindai untuk cek status</p>
        </div>
      </div>

      <dl class="mt-6 flex flex-col gap-2.5 text-sm">
        <div class="flex justify-between gap-4"><dt class="text-slate-500">Nama barang</dt><dd class="font-medium text-slate-900">{{ barang.nama }}</dd></div>
        <div class="flex justify-between gap-4"><dt class="text-slate-500">Disimpan di</dt><dd class="font-medium text-slate-900">{{ barang.disimpan }}</dd></div>
        <div class="flex justify-between gap-4"><dt class="text-slate-500">Dilaporkan</dt><dd class="font-medium text-slate-900">{{ formatWaktu(barang.dilaporkan || new Date()) }}</dd></div>
        <div class="flex items-center justify-between gap-4"><dt class="text-slate-500">Status</dt><dd><StatusBadge :status="barang.status" varian="lembut" /></dd></div>
      </dl>

      <div class="mt-8 grid gap-3 sm:grid-cols-2">
        <RouterLink :to="`/barang/${barang.id}`" class="btn-primary">Lihat di Katalog</RouterLink>
        <RouterLink to="/" class="btn-outline">Kembali ke Home</RouterLink>
      </div>
      <p class="mt-4 text-xs text-slate-400">Kami kabari lewat email kalau ada yang mengklaim barang ini.</p>
    </div>
  </div>
</template>
