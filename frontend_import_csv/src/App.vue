<script setup>
import { computed } from 'vue'
import NavbarHeader from './components/NavbarHeader.vue'
import SummaryStats from './components/SummaryStats.vue'
import CsvDropzone from './components/CsvDropzone.vue'
import ExportPanel from './components/ExportPanel.vue'
import HistoryTable from './components/HistoryTable.vue'
import PreviewModal from './components/PreviewModal.vue'
import DeleteConfirmModal from './components/DeleteConfirmModal.vue'
import ToastNotification from './components/ToastNotification.vue'
import { useCsvStore } from './composables/useCsvStore'

const store = useCsvStore()
const {
  files,
  selectedId,
  selectedFile,
  filterStatus,
  searchQuery,
  filteredFiles,
  previewFile,
  previewSearch,
  pendingDeleteFile,
  isImporting,
  exportSettings,
  stats,
} = store

const exportedCount = computed(() => files.value.filter((f) => f.status === 'exported').length)
</script>

<template>
  <NavbarHeader
    :can-download="!!selectedFile"
    @template="store.downloadTemplate"
    @download="store.downloadFile()"
  />

  <main class="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
    <h1 class="sr-only">CSVFlow: impor dan ekspor file CSV</h1>

    <SummaryStats :stats="stats" :exported-count="exportedCount" />

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <CsvDropzone
        class="lg:col-span-7"
        :busy="isImporting"
        @files="store.importFiles"
        @sample="store.loadSample"
      />
      <ExportPanel
        class="lg:col-span-5"
        :file="selectedFile"
        :settings="exportSettings"
        @preview="store.openPreview()"
        @download="store.downloadFile()"
      />
    </div>

    <HistoryTable
      v-model:search="searchQuery"
      v-model:status="filterStatus"
      :files="filteredFiles"
      :total-count="files.length"
      :selected-id="selectedId"
      @select="store.selectFile"
      @preview="store.openPreview"
      @download="store.downloadFile"
      @delete="store.requestDelete"
    />
  </main>

  <PreviewModal
    v-model:search="previewSearch"
    :file="previewFile"
    @close="store.closePreview"
    @download="store.downloadFile"
  />
  <DeleteConfirmModal :file="pendingDeleteFile" @cancel="store.cancelDelete" @confirm="store.confirmDelete" />
  <ToastNotification />
</template>
