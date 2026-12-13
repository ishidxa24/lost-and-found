<script setup>
import { onMounted } from 'vue'
import AppNavbar from './components/AppNavbar.vue'
import AppFooter from './components/AppFooter.vue'
import { muatBarang } from './store/barangStore'

// Ambil data barang dari MockAPI sekali saat web pertama kali dibuka
onMounted(() => {
  muatBarang()
})
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppNavbar />
    <main class="flex-1">
      <!-- Halaman yang dibuka ditampilkan di sini -->
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>