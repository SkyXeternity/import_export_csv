<script setup>
import { Download, FileDown, FileSpreadsheet } from '@lucide/vue'

defineProps({
  canDownload: { type: Boolean, default: false },
})
defineEmits(['template', 'download'])
</script>

<template>
  <header class="border-b border-slate-200 bg-white">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
      <div class="flex items-center gap-2.5">
        <span class="flex size-9 items-center justify-center rounded-xl bg-teal-700 text-white">
          <FileSpreadsheet class="size-5" aria-hidden="true" />
        </span>
        <div class="leading-tight">
          <span class="block text-base font-bold tracking-tight">CSVFlow</span>
          <span class="block text-xs text-slate-500">Impor &amp; ekspor CSV di browser</span>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button type="button" class="btn btn-secondary" @click="$emit('template')">
          <FileDown class="size-4" aria-hidden="true" />
          <span>Template <span class="hidden sm:inline">CSV</span></span>
        </button>
        <button
          type="button"
          class="btn btn-primary"
          :disabled="!canDownload"
          :title="canDownload ? 'Unduh file aktif' : 'Belum ada file aktif'"
          @click="$emit('download')"
        >
          <Download class="size-4" aria-hidden="true" />
          <span>Download <span class="hidden sm:inline">CSV</span></span>
        </button>
      </div>
    </div>
  </header>
</template>
