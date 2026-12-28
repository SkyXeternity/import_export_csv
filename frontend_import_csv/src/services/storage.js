/**
 * Lapisan penyimpanan riwayat file.
 * v1.0 memakai localStorage (100% client-side sesuai PRD). Saat backend Go siap,
 * cukup ganti isi loadFiles/saveFiles dengan panggilan apiClient di ./api.js
 * tanpa perlu mengubah komponen.
 */

const STORAGE_KEY = 'csvflow:files:v1'

function isValidFile(f) {
  return (
    f &&
    typeof f.id === 'string' &&
    typeof f.name === 'string' &&
    Array.isArray(f.headers) &&
    Array.isArray(f.rows)
  )
}

export function loadFiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isValidFile) : []
  } catch {
    return []
  }
}

/** @returns {boolean} false jika browser menolak penyimpanan (kuota penuh / diblokir). */
export function saveFiles(files) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(files))
    return true
  } catch {
    return false
  }
}
