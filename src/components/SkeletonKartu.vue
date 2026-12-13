<template>
  <!-- Kartu "bayangan" berdenyut, tampil saat data barang sedang dimuat -->
  <div class="card flex animate-pulse flex-col overflow-hidden" aria-hidden="true">
    <div class="h-[190px] bg-slate-200"></div>
    <div class="flex flex-col gap-3 px-5 pb-5 pt-[18px]">
      <div class="h-5 w-2/3 rounded bg-slate-200"></div>
      <div class="h-4 w-1/2 rounded bg-slate-200"></div>
      <div class="h-4 w-1/3 rounded bg-slate-200"></div>
      <div class="mt-2 h-px w-full bg-slate-100"></div>
      <div class="h-4 w-24 rounded bg-slate-200"></div>
    </div>
  </div>
</template>