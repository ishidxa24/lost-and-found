import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CariBarangView from '../views/CariBarangView.vue'
import DetailBarangView from '../views/DetailBarangView.vue'
import KlaimBarangView from '../views/KlaimBarangView.vue'
import KlaimTerkirimView from '../views/KlaimTerkirimView.vue'
import LaporKehilanganView from '../views/LaporKehilanganView.vue'
import LaporTemuanView from '../views/LaporTemuanView.vue'
import LaporanTerkirimView from '../views/LaporanTerkirimView.vue'
import BantuanView from '../views/BantuanView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/cari', name: 'cari', component: CariBarangView },
  { path: '/barang/:id', name: 'detail', component: DetailBarangView },
  { path: '/barang/:id/klaim', name: 'klaim', component: KlaimBarangView },
  { path: '/klaim-terkirim/:kode', name: 'klaim-terkirim', component: KlaimTerkirimView },
  { path: '/lapor-kehilangan', name: 'lapor-kehilangan', component: LaporKehilanganView },
  { path: '/lapor-temuan', name: 'lapor-temuan', component: LaporTemuanView },
  { path: '/laporan-terkirim/:id', name: 'laporan-terkirim', component: LaporanTerkirimView },
  { path: '/bantuan', name: 'bantuan', component: BantuanView },
  // Alamat yang tidak dikenal diarahkan ke Home
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Setiap pindah halaman, gulir ke atas (kecuali ada link #id)
  scrollBehavior(to) {
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

export default router
