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
-- Menggunakan JSONB agar fleksibel menerima berbagai struktur kolom CSV
CREATE TABLE IF NOT EXISTS data_csv (
    id SERIAL PRIMARY KEY,
    file_id INT NOT NULL,
    row_data JSONB NOT NULL,
    CONSTRAINT fk_file_csv FOREIGN KEY (file_id) REFERENCES file_csv(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_data_csv_file_id ON data_csv(file_id);
