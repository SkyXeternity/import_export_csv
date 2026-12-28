<script setup>
import { computed } from 'vue'
import { Download, Search, X } from '@lucide/vue'
import BaseModal from './BaseModal.vue'
import { delimiterLabel, formatNumber } from '../utils/format'

const MAX_ROWS = 100

const props = defineProps({
  file: { type: Object, default: null },
})
const emit = defineEmits(['close', 'download'])
const search = defineModel('search', { type: String, default: '' })

const matchedRows = computed(() => {
  if (!props.file) return []
  const q = search.value.trim().toLowerCase()
  const indexed = props.file.rows.map((row, i) => ({ row, n: i + 1 }))
  if (!q) return indexed
  return indexed.filter(({ row }) => row.some((cell) => String(cell).toLowerCase().includes(q)))
})

const visibleRows = computed(() => matchedRows.value.slice(0, MAX_ROWS))
</script>

<template>
  <BaseModal :open="!!file" labelledby="preview-title" max-width="max-w-5xl" @close="emit('close')">
    <template v-if="file">
      <div class="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div class="min-w-0">
          <h2 id="preview-title" class="truncate text-base font-semibold" :title="file.name">{{ file.name }}</h2>
          <p class="text-xs text-slate-500">
            {{ formatNumber(file.rows.length) }} baris, {{ file.headers.length }} kolom, pemisah
            {{ delimiterLabel(file.delimiter) }} <span class="font-mono">({{ file.delimiter }})</span>
          </p>
        </div>
        <button type="button" class="icon-btn -mr-2" aria-label="Tutup pratinjau" @click="emit('close')">
          <X class="size-5" aria-hidden="true" />
        </button>
      </div>

      <div class="border-b border-slate-200 px-5 py-3">
        <div class="relative">
          <label for="preview-search" class="sr-only">Cari isi baris</label>
          <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            id="preview-search"
            v-model="search"
            data-autofocus
            type="search"
            placeholder="Cari kata di dalam baris"
            class="field pl-9"
            autocomplete="off"
          />
        </div>
      </div>

      <div class="min-h-0 flex-1 overflow-auto">
        <p v-if="file.rows.length === 0" class="px-5 py-12 text-center text-sm text-slate-500">
          File ini hanya berisi header, belum ada baris data.
        </p>
        <p v-else-if="matchedRows.length === 0" class="px-5 py-12 text-center text-sm text-slate-500">
          Tidak ada baris yang mengandung "{{ search }}".
        </p>
        <table v-else class="w-full text-left font-mono text-xs">
          <thead class="sticky top-0 z-10 bg-slate-100 text-slate-600">
            <tr>
              <th scope="col" class="w-12 px-3 py-2.5 text-right font-medium text-slate-400">#</th>
              <th
                v-for="(h, i) in file.headers"
                :key="i"
                scope="col"
                class="px-3 py-2.5 font-semibold whitespace-nowrap text-slate-700"
              >
                {{ h || `(kolom ${i + 1})` }}
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="{ row, n } in visibleRows" :key="n" class="hover:bg-slate-50">
              <td class="px-3 py-2 text-right tabular-nums text-slate-400">{{ n }}</td>
              <td
                v-for="(_, i) in file.headers"
                :key="i"
                class="max-w-80 truncate px-3 py-2 whitespace-nowrap text-slate-800"
                :title="row[i]"
              >
                {{ row[i] ?? '' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex flex-col-reverse gap-3 border-t border-slate-200 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-xs text-slate-500">
          <template v-if="matchedRows.length > MAX_ROWS">
            Menampilkan {{ MAX_ROWS }} dari {{ formatNumber(matchedRows.length) }} baris. Semua baris tetap ikut saat diunduh.
          </template>
          <template v-else-if="search.trim()">{{ formatNumber(matchedRows.length) }} baris cocok</template>
          <template v-else>Menampilkan semua {{ formatNumber(file.rows.length) }} baris</template>
        </p>
        <div class="flex gap-2">
          <button type="button" class="btn btn-secondary flex-1 sm:flex-none" @click="emit('close')">Tutup</button>
          <button type="button" class="btn btn-primary flex-1 sm:flex-none" @click="emit('download', file.id)">
            <Download class="size-4" aria-hidden="true" />
            Download CSV
          </button>
        </div>
      </div>
    </template>
  </BaseModal>
</template>
