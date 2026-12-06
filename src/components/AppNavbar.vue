<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Menu, X } from 'lucide-vue-next'
import { CFG } from '../data/config'

const route = useRoute()

// true = menu HP sedang terbuka
const menuTerbuka = ref(false)

// Daftar menu. "aktifDi" = awalan alamat yang membuat menu ini menyala
const daftarMenu = [
  { label: 'Home', to: '/', aktifDi: [] },
  { label: 'Cari Barang', to: '/cari', aktifDi: ['/cari', '/barang', '/klaim-terkirim'] },
  { label: 'Lapor Temuan', to: '/lapor-temuan', aktifDi: ['/lapor-temuan', '/laporan-terkirim'] },
]

function isAktif(menu) {
  if (menu.to === '/') return route.path === '/'
  return menu.aktifDi.some((awalan) => route.path.startsWith(awalan))
}

// Tutup menu HP setiap kali pindah halaman
watch(
  () => route.fullPath,
  () => {
    menuTerbuka.value = false
  },
)
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-slate-200 bg-white">
    <nav class="container-page flex h-[72px] items-center justify-between md:h-[97px]">
      <!-- Logo -->
      <RouterLink to="/" class="text-[22px] font-medium text-black md:text-[32px]">
        {{ CFG.namaAplikasi }}
      </RouterLink>

      <!-- Menu desktop -->
      <ul class="hidden items-center gap-8 md:flex">
        <li v-for="menu in daftarMenu" :key="menu.to">
          <RouterLink
            :to="menu.to"
            class="flex flex-col items-center gap-1 text-lg transition-colors"
            :class="isAktif(menu) ? 'font-medium text-indigo-600' : 'text-slate-500 hover:text-indigo-600'"
          >
            {{ menu.label }}
            <span
              class="h-0.5 w-full rounded-sm"
              :class="isAktif(menu) ? 'bg-indigo-600' : 'bg-transparent'"
            ></span>
          </RouterLink>
        </li>
      </ul>

      <!-- Tombol Bantuan (desktop) -->
      <RouterLink
        to="/bantuan"
        class="hidden md:inline-flex"
        :class="route.path === '/bantuan' ? 'btn-primary' : 'btn-outline'"
      >
        Bantuan
      </RouterLink>

      <!-- Tombol hamburger (HP) -->
      <button
        type="button"
        class="rounded-lg p-2 text-slate-900 hover:bg-slate-100 md:hidden"
        :aria-expanded="menuTerbuka"
        aria-label="Buka menu"
        @click="menuTerbuka = !menuTerbuka"
      >
        <X v-if="menuTerbuka" class="size-6" />
        <Menu v-else class="size-6" />
      </button>
    </nav>

    <!-- Menu HP (drawer) -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <div v-if="menuTerbuka" class="absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-lg md:hidden">
        <ul class="container-page flex flex-col gap-1 py-4">
          <li v-for="menu in daftarMenu" :key="menu.to">
            <RouterLink
              :to="menu.to"
              class="block rounded-xl px-4 py-3 text-base"
              :class="isAktif(menu) ? 'bg-indigo-50 font-medium text-indigo-600' : 'text-slate-600 hover:bg-slate-50'"
            >
              {{ menu.label }}
            </RouterLink>
          </li>
          <li class="pt-2">
            <RouterLink to="/bantuan" class="btn-outline w-full">Bantuan</RouterLink>
          </li>
        </ul>
      </div>
    </Transition>
  </header>

  <!-- Latar gelap di belakang menu HP; klik untuk menutup -->
  <div
    v-if="menuTerbuka"
    class="fixed inset-0 z-30 bg-slate-900/20 md:hidden"
    @click="menuTerbuka = false"
  ></div>
</template>
