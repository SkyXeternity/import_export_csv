package config

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

// NewPostgresPool membuat connection pool ke PostgreSQL dan memverifikasi koneksi awal.
func NewPostgresPool(ctx context.Context, cfg *Config) (*pgxpool.Pool, error) {
	poolCfg, err := pgxpool.ParseConfig(cfg.DatabaseURL())
	if err != nil {
		return nil, fmt.Errorf("gagal parse konfigurasi database: %w", err)
	}

	poolCfg.MaxConns = 10
	poolCfg.MinConns = 2
	poolCfg.MaxConnLifetime = 30 * time.Minute

	pool, err := pgxpool.NewWithConfig(ctx, poolCfg)
	if err != nil {
		return nil, fmt.Errorf("gagal membuat pool PostgreSQL: %w", err)
	}

	pingCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	if err := pool.Ping(pingCtx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("gagal ping PostgreSQL (%s:%s/%s): %w", cfg.DBHost, cfg.DBPort, cfg.DBName, err)
	}

	return pool, nil
}

// EnsureSchema memastikan tabel file_csv dan data_csv tersedia di database.
func EnsureSchema(ctx context.Context, pool *pgxpool.Pool) error {
	const ddl = `
CREATE TABLE IF NOT EXISTS file_csv (
    id SERIAL PRIMARY KEY,
    nama_file VARCHAR(255) NOT NULL,
    jenis_kasus VARCHAR(50) NOT NULL DEFAULT '',
    headers JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_baris INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE file_csv ADD COLUMN IF NOT EXISTS jenis_kasus VARCHAR(50) NOT NULL DEFAULT '';
ALTER TABLE file_csv ADD COLUMN IF NOT EXISTS headers JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE IF NOT EXISTS data_csv (
    id SERIAL PRIMARY KEY,
    file_id INT NOT NULL,
    row_data JSONB NOT NULL,
    CONSTRAINT fk_file_csv FOREIGN KEY (file_id) REFERENCES file_csv(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_data_csv_file_id ON data_csv(file_id);
`
	if _, err := pool.Exec(ctx, ddl); err != nil {
		return fmt.Errorf("gagal inisialisasi skema tabel: %w", err)
	}
	return nil
}
