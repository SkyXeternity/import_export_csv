<script setup>
import { Download, Eye, Table2 } from '@lucide/vue'
import { delimiterLabel, formatBytes, formatNumber } from '../utils/format'

defineProps({
  file: { type: Object, default: null },
  settings: { type: Object, required: true },
})
defineEmits(['preview', 'download'])
</script>

<template>
  <section class="card flex flex-col p-5" aria-labelledby="export-title">
    <h2 id="export-title" class="mb-4 text-base font-semibold">Export &amp; Download</h2>

    <div
      v-if="!file"
      class="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl bg-slate-50 px-6 py-10 text-center"
    >
      <Table2 class="size-6 text-slate-400" aria-hidden="true" />
      <p class="text-sm font-medium text-slate-700">Belum ada file aktif</p>
      <p class="max-w-64 text-xs text-slate-500">Impor file CSV, atau klik salah satu baris di Tabel Riwayat untuk mengaturnya di sini.</p>
    </div>

    <template v-else>
      <div class="rounded-xl bg-teal-50 px-4 py-3">
        <p class="truncate font-semibold text-slate-900" :title="file.name">{{ file.name }}</p>
        <dl class="mt-2 grid grid-cols-3 gap-2 text-xs">
          <div>
            <dt class="text-slate-600">Baris</dt>
            <dd class="font-semibold tabular-nums text-slate-900">{{ formatNumber(file.rows.length) }}</dd>
          </div>
          <div>
            <dt class="text-slate-600">Kolom</dt>
            <dd class="font-semibold tabular-nums text-slate-900">{{ formatNumber(file.headers.length) }}</dd>
          </div>
          <div>
            <dt class="text-slate-600">Ukuran</dt>
            <dd class="font-mono font-semibold text-slate-900">{{ formatBytes(file.size) }}</dd>
          </div>
        </dl>
      </div>

      <div class="mt-4 space-y-4">
        <div>
          <label for="export-filename" class="field-label">Nama file output</label>
          <input
            id="export-filename"
            v-model="settings.filename"
            type="text"
            class="field font-mono"
            spellcheck="false"
            autocomplete="off"
          />
          <p class="mt-1 text-xs text-slate-500">Akhiran <span class="font-mono">.csv</span> ditambahkan otomatis.</p>
        </div>

        <div>
          <label for="export-delimiter" class="field-label">Pemisah kolom</label>
          <select id="export-delimiter" v-model="settings.delimiter" class="field h-11 py-0">
            <option value=",">Koma (,) standar</option>
            <option value=";">Titik koma (;) untuk Excel Indonesia</option>
          </select>
          <p class="mt-1 text-xs text-slate-500">
            File asli memakai {{ delimiterLabel(file.delimiter) }}
            <span class="font-mono">({{ file.delimiter }})</span>.
          </p>
        </div>

        <label class="flex min-h-11 items-center gap-3 text-sm text-slate-700">
          <input v-model="settings.includeHeader" type="checkbox" class="size-4 accent-teal-700" />
          Sertakan baris header
        </label>
      </div>

      <div class="mt-auto grid grid-cols-[auto_1fr] gap-2 pt-5">
        <button type="button" class="btn btn-secondary" @click="$emit('preview')">
          <Eye class="size-4" aria-hidden="true" />
          Pratinjau
        </button>
        <button type="button" class="btn btn-primary" @click="$emit('download')">
          <Download class="size-4" aria-hidden="true" />
          Download CSV
        </button>
      </div>
    </template>
  </section>
</template>
