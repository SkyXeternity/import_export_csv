import { computed, reactive, ref, watch } from 'vue'
import { loadFiles, saveFiles } from '../services/storage'
import {
  buildCSVString,
  normalizeFilename,
  parseCSV,
  SAMPLE_CSV,
  SAMPLE_FILENAME,
  triggerBrowserDownload,
} from '../utils/csv'
import { useToast } from './useToast'

const toast = useToast()

const files = ref(loadFiles())
const selectedId = ref(files.value[0]?.id ?? null)
const filterStatus = ref('all')
const searchQuery = ref('')
const previewFileId = ref(null)
const previewSearch = ref('')
const pendingDeleteId = ref(null)
const isImporting = ref(false)

/** Pengaturan ekspor untuk file aktif di Panel Export. */
const exportSettings = reactive({ filename: '', delimiter: ',', includeHeader: true })

let storageWarned = false
watch(
  files,
  (value) => {
    const ok = saveFiles(value)
    if (!ok && !storageWarned) {
      storageWarned = true
      toast.error('Penyimpanan browser penuh atau diblokir. Riwayat tidak akan tersimpan setelah refresh.')
    } else if (ok) {
      storageWarned = false
    }
  },
  { deep: true },
)

const selectedFile = computed(() => files.value.find((f) => f.id === selectedId.value) ?? null)
const previewFile = computed(() => files.value.find((f) => f.id === previewFileId.value) ?? null)
const pendingDeleteFile = computed(
  () => files.value.find((f) => f.id === pendingDeleteId.value) ?? null,
)

// Saat file aktif berganti, isi ulang nama output & delimiter dari file tersebut.
watch(
  selectedFile,
  (file, prev) => {
    if (!file || file.id === prev?.id) return
    exportSettings.filename = file.name
    exportSettings.delimiter = file.delimiter
    exportSettings.includeHeader = true
  },
  { immediate: true },
)

const stats = computed(() => ({
  totalFiles: files.value.length,
  totalRows: files.value.reduce((sum, f) => sum + f.rows.length, 0),
  totalSize: files.value.reduce((sum, f) => sum + (f.size || 0), 0),
}))

const filteredFiles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return files.value.filter((f) => {
    if (filterStatus.value !== 'all' && f.status !== filterStatus.value) return false
    return !q || f.name.toLowerCase().includes(q)
  })
})

function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function addParsed(name, size, text) {
  const { delimiter, headers, rows } = parseCSV(text)
  if (headers.length === 0 || headers.every((h) => h === '')) {
    throw new Error(`"${name}" kosong atau tidak punya baris header.`)
  }
  const file = {
    id: createId(),
    name,
    size,
    uploadedAt: new Date().toISOString(),
    status: 'ready',
    delimiter,
    headers,
    rows,
  }
  files.value = [file, ...files.value]
  return file
}

async function importFiles(fileList) {
  const list = Array.from(fileList || [])
  if (list.length === 0) return

  isImporting.value = true
  let lastAdded = null
  let added = 0

  try {
    for (const f of list) {
      if (!/\.csv$/i.test(f.name)) {
        toast.error(`"${f.name}" ditolak. Hanya file .csv yang bisa diimpor.`)
        continue
      }
      try {
        const text = await f.text()
        if (!text.replace(/^\uFEFF/, '').trim()) throw new Error(`"${f.name}" kosong.`)
        lastAdded = addParsed(f.name, f.size, text)
        added++
      } catch (err) {
        toast.error(err.message || `Gagal membaca "${f.name}".`)
      }
    }
  } finally {
    isImporting.value = false
  }

  if (lastAdded) {
    selectedId.value = lastAdded.id
    toast.success(
      added === 1
        ? `${lastAdded.name} diimpor: ${lastAdded.rows.length} baris, ${lastAdded.headers.length} kolom.`
        : `${added} file berhasil diimpor.`,
    )
  }
}

function loadSample() {
  const size = new Blob([SAMPLE_CSV]).size
  const file = addParsed(SAMPLE_FILENAME, size, SAMPLE_CSV)
  selectedId.value = file.id
  toast.success(`File contoh dimuat: ${file.rows.length} baris.`)
}

function downloadTemplate() {
  triggerBrowserDownload('template_csvflow.csv', '\uFEFF' + SAMPLE_CSV)
  toast.info('Template CSV diunduh.')
}

/**
 * Unduh file. File aktif memakai pengaturan Panel Export,
 * file lain memakai nama & delimiter aslinya dengan header.
 */
function downloadFile(id = selectedId.value) {
  const file = files.value.find((f) => f.id === id)
  if (!file) {
    toast.error('Pilih file dulu sebelum mengunduh.')
    return
  }

  const useSettings = file.id === selectedId.value
  const delimiter = useSettings ? exportSettings.delimiter : file.delimiter
  const includeHeader = useSettings ? exportSettings.includeHeader : true
  const filename = normalizeFilename(useSettings ? exportSettings.filename : file.name, file.name)

  triggerBrowserDownload(filename, buildCSVString(file.headers, file.rows, delimiter, includeHeader))
  file.status = 'exported'
  toast.success(`${filename} diunduh.`)
}

function selectFile(id) {
  selectedId.value = id
}

function openPreview(id = selectedId.value) {
  if (!id) return
  previewSearch.value = ''
  previewFileId.value = id
}

function closePreview() {
  previewFileId.value = null
}

function requestDelete(id) {
  pendingDeleteId.value = id
}

function cancelDelete() {
  pendingDeleteId.value = null
}

function confirmDelete() {
  const file = pendingDeleteFile.value
  if (!file) return
  files.value = files.value.filter((f) => f.id !== file.id)
  if (selectedId.value === file.id) selectedId.value = files.value[0]?.id ?? null
  if (previewFileId.value === file.id) previewFileId.value = null
  pendingDeleteId.value = null
  toast.info(`${file.name} dihapus dari riwayat.`)
}

export function useCsvStore() {
  return {
    files,
    selectedId,
    selectedFile,
    filterStatus,
    searchQuery,
    filteredFiles,
    previewFileId,
    previewFile,
    previewSearch,
    pendingDeleteId,
    pendingDeleteFile,
    isImporting,
    exportSettings,
    stats,
    importFiles,
    loadSample,
    downloadTemplate,
    downloadFile,
    selectFile,
    openPreview,
    closePreview,
    requestDelete,
    cancelDelete,
    confirmDelete,
  }
}
