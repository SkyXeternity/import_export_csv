package config

import (
	"net"
	"net/url"
	"os"
	"runtime"
	"strconv"

	"github.com/joho/godotenv"
)

// Config menyimpan seluruh konfigurasi aplikasi backend dari file .env / environment variables.
type Config struct {
	ServerPort        string
	CORSAllowedOrigin string
	WorkerCount       int

	DBHost     string
	DBPort     string
	DBUser     string
	DBPassword string
	DBName     string
	DBSSLMode  string
}

// Load membaca file .env (jika ada) dan mengisi struct Config dengan fallback default.
func Load() *Config {
	_ = godotenv.Load()

	workerCount := getEnvInt("WORKER_COUNT", runtime.NumCPU())
	if workerCount < 1 {
		workerCount = 1
	}

	return &Config{
		ServerPort:        getEnv("SERVER_PORT", "8080"),
		CORSAllowedOrigin: getEnv("CORS_ALLOWED_ORIGIN", "http://localhost:5173"),
		WorkerCount:       workerCount,
		DBHost:            getEnv("DB_HOST", "localhost"),
		DBPort:            getEnv("DB_PORT", "5432"),
		DBUser:            getEnv("DB_USER", "postgres"),
		DBPassword:        getEnv("DB_PASSWORD", ""),
		DBName:            getEnv("DB_NAME", "db_import_csv"),
		DBSSLMode:         getEnv("DB_SSLMODE", "disable"),
	}
}

// DatabaseURL membentuk connection string PostgreSQL untuk pgxpool dengan encoding kredensial yang aman.
func (c *Config) DatabaseURL() string {
	query := url.Values{}
	query.Set("sslmode", c.DBSSLMode)

	u := &url.URL{
		Scheme:   "postgres",
		User:     url.UserPassword(c.DBUser, c.DBPassword),
		Host:     net.JoinHostPort(c.DBHost, c.DBPort),
		Path:     "/" + c.DBName,
		RawQuery: query.Encode(),
	}
	return u.String()
}

func getEnv(key, fallback string) string {
	if value, ok := os.LookupEnv(key); ok && value != "" {
		return value
	}
	return fallback
}

func getEnvInt(key string, fallback int) int {
	value, ok := os.LookupEnv(key)
	if !ok || value == "" {
		return fallback
	}
	parsed, err := strconv.Atoi(value)
	if err != nil {
		return fallback
	}
	return parsed
}
