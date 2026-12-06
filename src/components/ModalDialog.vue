<script setup>
import { watch, onBeforeUnmount } from 'vue'
import { X } from 'lucide-vue-next'

// v-model:open -> true = modal tampil
const open = defineModel('open', { type: Boolean, default: false })

defineProps({
  judul: { type: String, default: '' },
})

function tutup() {
  open.value = false
}

// Tutup modal dengan tombol Esc
function saatTekanTombol(event) {
  if (event.key === 'Escape') tutup()
}

watch(open, (nilai) => {
  if (nilai) {
    document.addEventListener('keydown', saatTekanTombol)
    document.body.style.overflow = 'hidden' // halaman belakang tidak bisa di-scroll
  } else {
    document.removeEventListener('keydown', saatTekanTombol)
    document.body.style.overflow = ''
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', saatTekanTombol)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
        @click.self="tutup"
      >
        <div role="dialog" aria-modal="true" class="card relative w-full max-w-md p-6 shadow-xl md:p-8">
          <button
            type="button"
            class="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Tutup"
            @click="tutup"
          >
            <X class="size-5" />
          </button>
          <h2 v-if="judul" class="pr-8 text-xl font-semibold text-slate-900">{{ judul }}</h2>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
