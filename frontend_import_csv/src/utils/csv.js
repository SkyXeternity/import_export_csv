/**
 * Utilitas CSV client-side: deteksi delimiter, parsing RFC 4180,
 * penyusunan string CSV (dengan BOM), dan trigger download di browser.
 */

const BOM = '\uFEFF'

/** Ambil baris pertama yang berada di luar tanda kutip. */
function firstLogicalLine(text) {
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '"') inQuotes = !inQuotes
    else if (!inQuotes && (ch === '\n' || ch === '\r')) return text.slice(0, i)
  }
  return text
}

/**
 * Bandingkan jumlah koma dan titik koma di baris pertama (di luar kutip).
 * Seri atau tidak ada keduanya dianggap koma.
 */
export function detectDelimiter(text) {
  const line = firstLogicalLine(text.replace(/^\uFEFF/, ''))
  let commas = 0
  let semicolons = 0
  let inQuotes = false
  for (const ch of line) {
    if (ch === '"') inQuotes = !inQuotes
    else if (!inQuotes && ch === ',') commas++
    else if (!inQuotes && ch === ';') semicolons++
  }
  return semicolons > commas ? ';' : ','
}

/**
 * Parser RFC 4180: mendukung sel berkutip, delimiter / baris baru di dalam kutip,
 * kutip ganda yang di-escape (""), serta akhir baris CRLF maupun LF.
 * @returns {{ delimiter: string, headers: string[], rows: string[][] }}
 */
export function parseCSV(text, forcedDelimiter) {
  const source = text.replace(/^\uFEFF/, '')
  const delimiter = forcedDelimiter || detectDelimiter(source)

  const records = []
  let record = []
  let field = ''
  let inQuotes = false
  let i = 0

  while (i < source.length) {
    const ch = source[i]

    if (inQuotes) {
      if (ch === '"') {
        if (source[i + 1] === '"') {
          field += '"'
          i += 2
          continue
        }
        inQuotes = false
      } else {
        field += ch
      }
      i++
      continue
    }

    if (ch === '"') {
      inQuotes = true
    } else if (ch === delimiter) {
      record.push(field)
      field = ''
    } else if (ch === '\r' || ch === '\n') {
      record.push(field)
      records.push(record)
      record = []
      field = ''
      if (ch === '\r' && source[i + 1] === '\n') i++
    } else {
      field += ch
    }
    i++
  }

  if (field !== '' || record.length > 0) {
    record.push(field)
    records.push(record)
  }

  // Buang baris yang benar-benar kosong (misalnya newline di akhir file).
  const nonEmpty = records.filter((r) => !(r.length === 1 && r[0].trim() === ''))
  const [headers = [], ...rows] = nonEmpty

  return { delimiter, headers: headers.map((h) => h.trim()), rows }
}

function escapeCell(value, delimiter) {
  const str = value == null ? '' : String(value)
  if (str.includes('"') || str.includes(delimiter) || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

/** Susun string CSV berawalan UTF-8 BOM agar Excel membaca karakter dengan benar. */
export function buildCSVString(headers, rows, delimiter = ',', includeHeader = true) {
  const lines = []
  if (includeHeader) lines.push(headers.map((h) => escapeCell(h, delimiter)).join(delimiter))
  for (const row of rows) lines.push(row.map((c) => escapeCell(c, delimiter)).join(delimiter))
  return BOM + lines.join('\r\n')
}

export function triggerBrowserDownload(filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Pastikan nama file output berakhiran .csv dan bebas karakter terlarang. */
export function normalizeFilename(name, fallback = 'export.csv') {
  const cleaned = (name || '').trim().replace(/[\\/:*?"<>|]+/g, '_')
  if (!cleaned) return fallback
  return /\.csv$/i.test(cleaned) ? cleaned : `${cleaned}.csv`
}

export const SAMPLE_FILENAME = 'data_mahasiswa_ap3.csv'

/** Isi file contoh. Sengaja memuat sel berkutip berisi koma untuk menguji parser. */
export const SAMPLE_CSV = [
  'nim,nama,prodi,angkatan,ipk,kota_asal',
  '2301001,Andi Pratama,Teknik Informatika,2023,3.62,Bandung',
  '2301002,Siti Nurhaliza,Sistem Informasi,2023,3.78,"Depok, Jawa Barat"',
  '2301003,Budi Santoso,Teknik Informatika,2023,3.15,Bekasi',
  '2201004,"Dewi ""Dee"" Lestari",Manajemen Informatika,2022,3.91,Bogor',
  '2201005,Rizky Ramadhan,Sistem Informasi,2022,2.98,Jakarta Selatan',
  '2201006,Putri Ayu,Teknik Informatika,2022,3.44,Tangerang',
  '2101007,Fajar Nugroho,Manajemen Informatika,2021,3.27,"Cimahi, Jawa Barat"',
  '2101008,Nadia Kusuma,Sistem Informasi,2021,3.85,Jakarta Timur',
].join('\n')
