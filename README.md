# Sistem Import, Parallel Data Cleaning & Export CSV

Repository ini berisi fondasi **Frontend (Vue 3 + Vite + Axios)**, **Backend (Golang + Gin + PostgreSQL)**, dan konfigurasi **CORS & Database** yang sudah terhubung end-to-end.

## Struktur Folder

```text
import_export_csv/
├── backend_import_csv/     # Server Go (Gin), CORS middleware, config .env, koneksi PostgreSQL (pgxpool)
└── frontend_import_csv/    # Aplikasi Vue 3 + Vite + konfigurasi Axios (src/services/api.js)
```

---

## Prasyarat

Pastikan di laptop masing-masing sudah terpasang:
- **Go** (versi 1.24 atau lebih baru)
- **Node.js & npm** (disarankan Node.js LTS)
- **PostgreSQL** & **pgAdmin 4** (atau DBeaver)
- **Git**

---

## 1. Clone Repository

```bash
git clone https://github.com/SkyXeternity/import_export_csv.git
cd import_export_csv
```

---

## 2. Setup Database PostgreSQL (via pgAdmin 4)

1. Buka **pgAdmin 4** dan sambungkan ke server PostgreSQL lokal kamu.
2. Klik kanan **Databases** → **Create** → **Database...**
   - **Database**: `db_import_csv`
   - **Owner**: `postgres`
   - Klik **Save**.
3. Klik kanan database **`db_import_csv`** → **Query Tool**, lalu jalankan query berikut (juga tersedia di `backend_import_csv/migrations/001_init_tables.sql`):

```sql
-- 1. Tabel Master untuk Metadata File CSV
CREATE TABLE IF NOT EXISTS file_csv (
    id SERIAL PRIMARY KEY,
    nama_file VARCHAR(255) NOT NULL,
    jenis_kasus VARCHAR(50) NOT NULL DEFAULT '',
    headers JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_baris INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Jika tabel file_csv sudah terlanjur dibuat sebelumnya, pastikan kolom tambahan tersedia
ALTER TABLE file_csv ADD COLUMN IF NOT EXISTS jenis_kasus VARCHAR(50) NOT NULL DEFAULT '';
ALTER TABLE file_csv ADD COLUMN IF NOT EXISTS headers JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 2. Tabel Detail untuk Menyimpan Baris Data Hasil Cleaning
CREATE TABLE IF NOT EXISTS data_csv (
    id SERIAL PRIMARY KEY,
    file_id INT NOT NULL,
    row_data JSONB NOT NULL,
    CONSTRAINT fk_file_csv FOREIGN KEY (file_id) REFERENCES file_csv(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_data_csv_file_id ON data_csv(file_id);
```

> **Catatan:** Saat Backend Go dijalankan (`go run main.go`), fungsi `EnsureSchema` di `config/database.go` juga otomatis memastikan kedua tabel di atas sudah tersedia di dalam `db_import_csv`.

---

## 3. Setup & Jalankan Backend (`backend_import_csv`)

1. Masuk ke folder backend:
   ```bash
   cd backend_import_csv
   ```

2. Buat file `.env` dari `.env.example`:
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```
   - **macOS / Linux / Git Bash:**
     ```bash
     cp .env.example .env
     ```

3. Buka file `.env` dan sesuaikan dengan konfigurasi PostgreSQL di **pgAdmin 4** kamu:
   *(Untuk mengecek port/user di pgAdmin 4: klik kanan server PostgreSQL kamu → **Properties** → tab **Connection**)*
   ```env
   # Server Configuration
   SERVER_PORT=8080
   CORS_ALLOWED_ORIGIN=http://localhost:5173
   WORKER_COUNT=4

   # PostgreSQL Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=isi_password_postgres_kamu
   DB_NAME=db_import_csv
   DB_SSLMODE=disable
   ```

4. Download dependency Go dan jalankan server:
   ```bash
   go mod download
   go run main.go
   ```
   Jika berhasil, terminal akan menampilkan:
   `Backend Go berjalan di http://localhost:8080 (CORS Origin: http://localhost:5173)`

---

## 4. Setup & Jalankan Frontend (`frontend_import_csv`)

1. Buka **terminal baru** (biarkan terminal backend tetap menyala), lalu masuk ke folder frontend:
   ```bash
   cd frontend_import_csv
   ```

2. Buat file `.env` dari `.env.example`:
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```
   - **macOS / Linux / Git Bash:**
     ```bash
     cp .env.example .env
     ```
   Isi default `.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api
   ```

3. Install dependency npm dan jalankan Vite dev server:
   ```bash
   npm install
   npm run dev
   ```

---

## 5. Verifikasi Koneksi (FE ↔ BE ↔ PostgreSQL)

1. Buka browser dan akses `http://localhost:5173`.
2. Pastikan muncul badge hijau: **`Terhubung (FE ↔ BE ↔ PostgreSQL)`** dengan respons JSON:
   ```json
   {"database":"connected","message":"Backend Go & PostgreSQL terhubung","status":"ok"}
   ```

---

## Panduan Pengembangan Fitur Lanjutan (Untuk Tim)

- **Tim Backend (`backend_import_csv/`):**
  - Tambahkan modul Goroutine Worker Pool (data cleaning paralel), repository, service, dan handler.
  - Daftarkan endpoint berikut di `main.go` pada grup `/api`:
    - `POST /api/csv/import`
    - `GET /api/csv/files`
    - `GET /api/csv/files/:id` (opsional preview)
    - `GET /api/csv/files/:id/export`
  - Saat testing concurrency goroutine, jalankan dengan `go run -race main.go` / `go test -race ./...`.
  - Simpan jenis dataset di kolom `file_csv.jenis_kasus` dan urutan kolom CSV (beserta kolom turunan) di `file_csv.headers` agar urutan kolom saat Preview & Export CSV tetap konsisten.
- **Tim Frontend (`frontend_import_csv/`):**
  - Gunakan instance `apiClient` di `src/services/api.js` untuk memanggil endpoint `/csv/...`.
  - Buat komponen UI (upload/dropzone `.csv`, tabel riwayat file, dan trigger download CSV `responseType: 'blob'`).
  - Untuk request Export CSV di `src/services/api.js`, gunakan `responseType: 'blob'` dan `headers: { Accept: 'text/csv' }` (error JSON berbentuk `Blob` sudah ditangani oleh interceptor).

---

## Troubleshooting Umum

- **`Koneksi PostgreSQL gagal` saat menjalankan `go run main.go`:**
  - Cek kembali `DB_PASSWORD`, `DB_PORT`, dan pastikan database `db_import_csv` sudah dibuat di server PostgreSQL yang aktif.
  - Pastikan service PostgreSQL di Windows/macOS/Linux sedang berjalan.
- **Status di `localhost:5173` merah (`Tidak dapat terhubung ke backend Go`):**
  - Pastikan `go run main.go` sedang berjalan di port `8080`.
  - Pastikan `CORS_ALLOWED_ORIGIN` di `backend_import_csv/.env` bernilai `http://localhost:5173`.
