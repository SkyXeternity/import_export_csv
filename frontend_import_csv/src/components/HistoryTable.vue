<script setup>
import { computed } from 'vue'
import { Download, Eye, Files, Search, Trash2 } from '@lucide/vue'
import { formatBytes, formatDate, formatNumber } from '../utils/format'

const props = defineProps({
  files: { type: Array, required: true },
  totalCount: { type: Number, default: 0 },
  selectedId: { type: String, default: null },
})
defineEmits(['select', 'preview', 'download', 'delete'])

const search = defineModel('search', { type: String, default: '' })
const status = defineModel('status', { type: String, default: 'all' })

const filters = [
  { value: 'all', label: 'Semua' },
  { value: 'ready', label: 'Siap' },
  { value: 'exported', label: 'Diunduh' },
]

const hasFilter = computed(() => search.value.trim() !== '' || status.value !== 'all')

function resetFilter() {
  search.value = ''
  status.value = 'all'
}
</script>

<template>
  <section class="card" aria-labelledby="history-title">
    <div class="flex flex-col gap-3 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 id="history-title" class="text-base font-semibold">Riwayat File</h2>
        <p class="text-xs text-slate-500">
          <template v-if="hasFilter">Menampilkan {{ props.files.length }} dari {{ props.totalCount }} file</template>
          <template v-else>{{ props.totalCount }} file tersimpan</template>
        </p>
      </div>

      <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div class="relative sm:w-64">
          <label for="history-search" class="sr-only">Cari nama file</label>
          <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            id="history-search"
            v-model="search"
            type="search"
            placeholder="Cari nama file"
            class="field pl-9"
            autocomplete="off"
          />
        </div>

        <div class="flex rounded-xl bg-slate-100 p-1" role="group" aria-label="Filter status">
          <button
            v-for="f in filters"
            :key="f.value"
            type="button"
            class="min-h-9 flex-1 rounded-lg px-3 text-sm font-medium transition-colors sm:flex-none"
            :class="status === f.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'"
            :aria-pressed="status === f.value"
            @click="status = f.value"
          >
            {{ f.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- Empty: belum ada riwayat sama sekali -->
    <div v-if="totalCount === 0" class="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <Files class="size-7 text-slate-400" aria-hidden="true" />
      <p class="text-sm font-medium text-slate-700">Riwayat masih kosong</p>
      <p class="max-w-sm text-xs text-slate-500">File yang kamu impor akan muncul di sini, lengkap dengan status unduhannya.</p>
    </div>

    <!-- Empty: filter/pencarian tidak cocok -->
    <div v-else-if="files.length === 0" class="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <p class="text-sm text-slate-600">Tidak ada file yang cocok dengan filter ini.</p>
      <button type="button" class="btn btn-secondary" @click="resetFilter">Reset filter</button>
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full min-w-[760px] text-left text-sm">
        <thead class="bg-slate-50 text-xs font-medium text-slate-500">
          <tr>
            <th scope="col" class="px-5 py-3 font-medium">Nama File</th>
            <th scope="col" class="px-3 py-3 font-medium">Data</th>
            <th scope="col" class="px-3 py-3 font-medium">Ukuran</th>
            <th scope="col" class="px-3 py-3 font-medium">Waktu Unggah</th>
            <th scope="col" class="px-3 py-3 font-medium">Status</th>
            <th scope="col" class="px-5 py-3 text-right font-medium">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr
            v-for="file in files"
            :key="file.id"
            class="cursor-pointer transition-colors"
            :class="file.id === selectedId ? 'bg-teal-50' : 'hover:bg-slate-50'"
            @click="$emit('select', file.id)"
          >
            <td class="max-w-72 px-5 py-3">
              <button
                type="button"
                class="block max-w-full truncate rounded text-left font-medium text-slate-900 hover:text-teal-700"
                :title="file.name"
                :aria-current="file.id === selectedId ? 'true' : undefined"
                @click.stop="$emit('select', file.id)"
              >
                {{ file.name }}
              </button>
              <div class="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                <span
                  v-if="file.id === selectedId"
                  class="rounded-md bg-teal-700 px-1.5 py-px text-[11px] font-semibold text-white"
                >
                  Aktif
                </span>
                <span class="font-mono">pemisah "{{ file.delimiter }}"</span>
              </div>
            </td>
            <td class="px-3 py-3 tabular-nums text-slate-700">
              {{ formatNumber(file.rows.length) }} baris
              <span class="block text-xs text-slate-500">{{ file.headers.length }} kolom</span>
            </td>
            <td class="px-3 py-3 font-mono text-xs text-slate-700">{{ formatBytes(file.size) }}</td>
            <td class="px-3 py-3 text-xs tabular-nums text-slate-600">{{ formatDate(file.uploadedAt) }}</td>
            <td class="px-3 py-3">
              <span
                class="inline-flex rounded-md px-2 py-0.5 text-xs font-semibold"
                :class="file.status === 'exported' ? 'bg-emerald-50 text-emerald-700' : 'bg-teal-50 text-teal-700 ring-1 ring-teal-100'"
              >
                {{ file.status === 'exported' ? 'Diunduh' : 'Siap' }}
              </span>
            </td>
            <td class="px-5 py-2">
              <div class="flex justify-end gap-1">
                <button
                  type="button"
                  class="icon-btn"
                  :aria-label="`Pratinjau ${file.name}`"
                  title="Pratinjau"
                  @click.stop="$emit('preview', file.id)"
                >
                  <Eye class="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="icon-btn hover:text-teal-700"
                  :aria-label="`Unduh ${file.name}`"
                  title="Unduh"
                  @click.stop="$emit('download', file.id)"
                >
                  <Download class="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="icon-btn hover:bg-rose-50 hover:text-rose-600"
                  :aria-label="`Hapus ${file.name}`"
                  title="Hapus"
                  @click.stop="$emit('delete', file.id)"
                >
                  <Trash2 class="size-4" aria-hidden="true" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
