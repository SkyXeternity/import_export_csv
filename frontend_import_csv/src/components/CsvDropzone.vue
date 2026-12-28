<script setup>
import { ref } from 'vue'
import { FileUp, LoaderCircle } from '@lucide/vue'

defineProps({
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['files', 'sample'])

const input = ref(null)
const isDragOver = ref(false)
let dragDepth = 0

function openPicker() {
  input.value?.click()
}

function onChange(e) {
  emit('files', e.target.files)
  e.target.value = ''
}

function onDragEnter() {
  dragDepth++
  isDragOver.value = true
}

function onDragLeave() {
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) isDragOver.value = false
}

function onDrop(e) {
  dragDepth = 0
  isDragOver.value = false
  emit('files', e.dataTransfer?.files)
}
</script>

<template>
  <section class="card flex flex-col p-5" aria-labelledby="dropzone-title">
    <div class="mb-4 flex items-baseline justify-between gap-3">
      <h2 id="dropzone-title" class="text-base font-semibold">Impor File CSV</h2>
      <span class="text-xs text-slate-500">Bisa beberapa file sekaligus</span>
    </div>

    <button
      type="button"
      class="group flex min-h-56 flex-1 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors"
      :class="
        isDragOver
          ? 'border-teal-600 bg-teal-50'
          : 'border-slate-300 bg-slate-50/60 hover:border-teal-600 hover:bg-teal-50/50'
      "
      :disabled="busy"
      :aria-busy="busy"
      aria-describedby="dropzone-hint"
      @click="openPicker"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <span
        class="flex size-12 items-center justify-center rounded-xl transition-colors"
        :class="isDragOver ? 'bg-teal-700 text-white' : 'bg-white text-teal-700 ring-1 ring-slate-200 group-hover:ring-teal-600'"
      >
        <LoaderCircle v-if="busy" class="size-6 animate-spin" aria-hidden="true" />
        <FileUp v-else class="size-6" aria-hidden="true" />
      </span>

      <span class="text-sm font-semibold text-slate-900">
        <template v-if="busy">Memproses file...</template>
        <template v-else-if="isDragOver">Lepaskan untuk mengimpor</template>
        <template v-else>Seret file <span class="font-mono">.csv</span> ke sini, atau klik untuk memilih</template>
      </span>

      <span id="dropzone-hint" class="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-500">
        Pemisah dideteksi otomatis:
        <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
          <kbd class="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-slate-700">,</kbd>
          <span>atau</span>
          <kbd class="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-slate-700">;</kbd>
        </span>
      </span>
    </button>

    <input
      ref="input"
      type="file"
      accept=".csv,text/csv"
      multiple
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      @change="onChange"
    />

    <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
      <p class="text-xs text-slate-500">Belum punya file untuk dicoba?</p>
      <button
        type="button"
        class="min-h-11 rounded-lg px-2 text-sm font-semibold text-teal-700 underline-offset-4 hover:text-teal-600 hover:underline disabled:opacity-50"
        :disabled="busy"
        @click="emit('sample')"
      >
        Muat 1 file contoh otomatis
      </button>
    </div>
  </section>
</template>
