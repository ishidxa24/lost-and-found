<script setup>
import { ref } from 'vue'
import { Upload, X } from 'lucide-vue-next'
import { CFG } from '../data/config'

// v-model berisi daftar foto: [{ nama, url, file }]   ← BARU: tambah "file"
const foto = defineModel({ type: Array, default: () => [] })

const inputFile = ref(null) // menunjuk ke <input type="file"> yang disembunyikan
const sedangDitarik = ref(false) // true saat file sedang di-drag di atas kotak
const pesanError = ref('')

function bukaPilihFile() {
  inputFile.value.click()
}

function tambahFile(daftarFile) {
  pesanError.value = ''
  for (const file of daftarFile) {
    if (foto.value.length >= CFG.maksJumlahFoto) {
      pesanError.value = `Maksimal ${CFG.maksJumlahFoto} foto.`
      break
    }
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      pesanError.value = 'Format harus JPG atau PNG.'
      continue
    }
    if (file.size > CFG.maksUkuranFotoMB * 1024 * 1024) {
      pesanError.value = `Ukuran ${file.name} lebih dari ${CFG.maksUkuranFotoMB} MB.`
      continue
    }
    // url = pratinjau sementara di browser, file = file asli untuk di-upload ke Cloudinary
    foto.value = [...foto.value, { nama: file.name, url: URL.createObjectURL(file), file }] // BARU: ", file"
  }
}

function saatPilih(event) {
  tambahFile(event.target.files)
  event.target.value = '' // reset supaya file yang sama bisa dipilih lagi
}

function saatDrop(event) {
  sedangDitarik.value = false
  tambahFile(event.dataTransfer.files)
}

function hapusFoto(index) {
  foto.value = foto.value.filter((_, i) => i !== index)
}
</script>

<template>
  <div>
    <button
      type="button"
      class="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors"
      :class="sedangDitarik ? 'border-indigo-600 bg-indigo-50' : 'border-indigo-200 bg-slate-50 hover:bg-indigo-50/50'"
      @click="bukaPilihFile"
      @dragover.prevent="sedangDitarik = true"
      @dragleave.prevent="sedangDitarik = false"
      @drop.prevent="saatDrop"
    >
      <span class="flex size-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
        <Upload class="size-5" />
      </span>
      <span class="text-sm font-medium text-slate-900">Klik atau tarik foto ke sini</span>
      <span class="text-xs text-slate-400">
        JPG atau PNG, maks {{ CFG.maksUkuranFotoMB }} MB · maks {{ CFG.maksJumlahFoto }} foto
      </span>
    </button>
    <input ref="inputFile" type="file" accept="image/png,image/jpeg" multiple class="hidden" @change="saatPilih" />

    <p v-if="pesanError" class="error-text">{{ pesanError }}</p>

    <!-- Pratinjau foto -->
    <ul v-if="foto.length" class="mt-3 flex flex-wrap gap-3">
      <li v-for="(item, i) in foto" :key="item.url" class="relative">
        <img :src="item.url" :alt="item.nama" class="size-20 rounded-lg border border-slate-200 object-cover" />
        <button
          type="button"
          class="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-slate-900 text-white"
          :aria-label="`Hapus ${item.nama}`"
          @click="hapusFoto(i)"
        >
          <X class="size-3.5" />
        </button>
      </li>
    </ul>
  </div>
</template>