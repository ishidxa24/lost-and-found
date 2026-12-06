<script setup>
import { ChevronRight } from 'lucide-vue-next'

// items: [{ label: 'Home', to: '/' }, { label: 'Dompet Hitam' }]
// Item terakhir tidak punya "to" karena itu halaman yang sedang dibuka
defineProps({
  items: { type: Array, required: true },
})
</script>

<template>
  <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-[13px]">
    <template v-for="(item, i) in items" :key="item.label">
      <RouterLink v-if="item.to" :to="item.to" class="text-slate-500 hover:text-indigo-600">
        {{ item.label }}
      </RouterLink>
      <span v-else class="font-medium text-slate-900">{{ item.label }}</span>
      <ChevronRight v-if="i < items.length - 1" class="size-3.5 text-slate-400" />
    </template>
  </nav>
</template>
