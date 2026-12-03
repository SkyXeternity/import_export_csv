import axios from 'axios'

/**
 * Konfigurasi HTTP client Axios untuk menghubungkan Frontend Vue dengan Backend Go.
 * Base URL dibaca dari .env (VITE_API_BASE_URL), default: http://localhost:8080/api
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
})

// Interceptor untuk menstandarkan penanganan error request/response dari Backend Go
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'Terjadi kesalahan saat menghubungi server backend.'

    if (error.response) {
      const data = error.response.data
      if (data && typeof data === 'object' && data.error) {
        message = data.error
      } else if (data && typeof data === 'object' && data.message) {
        message = data.message
      } else {
        message = `Server merespons status ${error.response.status}`
      }
    } else if (error.request) {
      message = 'Tidak dapat terhubung ke backend Go (pastikan server Go aktif & CORS mengizinkan port 5173).'
    } else if (error.message) {
      message = error.message
    }

    return Promise.reject(new Error(message))
  },
)

/**
 * Mengecek konektivitas Vue (Axios) -> Backend Go -> PostgreSQL.
 * Endpoint: GET /api/health
 */
export async function checkHealth() {
  const { data } = await apiClient.get('/health')
  return data
}

export default apiClient
