package main

import (
	"context"
	"log"

	"backend_import_csv/config"
	"backend_import_csv/handler"
	"backend_import_csv/middleware"

	"github.com/gin-gonic/gin"
)

func main() {
	cfg := config.Load()

	ctx := context.Background()
	pool, err := config.NewPostgresPool(ctx, cfg)
	if err != nil {
		log.Fatalf("Koneksi PostgreSQL gagal: %v", err)
	}
	defer pool.Close()

	if err := config.EnsureSchema(ctx, pool); err != nil {
		log.Fatalf("Inisialisasi tabel PostgreSQL gagal: %v", err)
	}

	healthHandler := handler.NewHealthHandler(pool)

	router := gin.Default()
	router.MaxMultipartMemory = 32 << 20 // 32 MB batas memori multipart upload CSV
	router.Use(middleware.CORS(cfg.CORSAllowedOrigin))

	api := router.Group("/api")
	{
		// Endpoint uji konektivitas FE (Vue/Axios) <-> BE (Go) <-> DB (PostgreSQL)
		api.GET("/health", healthHandler.Check)

		// Area untuk mendaftarkan endpoint fitur:
		// POST   /api/csv/import
		// GET    /api/csv/files
		// GET    /api/csv/files/:id
		// GET    /api/csv/files/:id/export
	}

	log.Printf("Backend Go berjalan di http://localhost:%s (CORS Origin: %s)", cfg.ServerPort, cfg.CORSAllowedOrigin)
	if err := router.Run(":" + cfg.ServerPort); err != nil {
		log.Fatalf("Server berhenti dengan error: %v", err)
	}
}
