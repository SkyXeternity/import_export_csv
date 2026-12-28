<script setup>
import { computed } from 'vue'
import { formatBytes, formatNumber } from '../utils/format'

const props = defineProps({
  stats: { type: Object, required: true },
  exportedCount: { type: Number, default: 0 },
})

const items = computed(() => {
  const { totalFiles, totalRows, totalSize } = props.stats
  const avgRows = totalFiles ? Math.round(totalRows / totalFiles) : 0
  return [
    {
      label: 'Total File Riwayat',
      value: formatNumber(totalFiles),
      note: totalFiles ? `${formatNumber(props.exportedCount)} sudah diunduh` : 'Belum ada file',
    },
    {
      label: 'Total Baris Data',
      value: formatNumber(totalRows),
      note: totalFiles ? `Rata-rata ${formatNumber(avgRows)} baris per file` : 'Tanpa header',
    },
    {
      label: 'Total Ukuran File',
      value: formatBytes(totalSize),
      note: 'Tersimpan di browser ini',
      mono: true,
    },
  ]
})
</script>

<template>
  <section aria-label="Ringkasan statistik" class="grid grid-cols-1 gap-4 md:grid-cols-3">
    <div v-for="item in items" :key="item.label" class="card px-5 py-4">
      <p class="text-sm font-medium text-slate-500">{{ item.label }}</p>
      <p
        class="mt-1 text-3xl font-bold tracking-tight tabular-nums text-slate-900"
        :class="item.mono && 'font-mono text-[1.75rem]'"
      >
        {{ item.value }}
      </p>
      <p class="mt-1 text-xs text-slate-500">{{ item.note }}</p>
    </div>
  </section>
</template>
