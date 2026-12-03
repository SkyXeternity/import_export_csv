import axios from 'axios'

/**
 * Konfigurasi HTTP client Axios untuk menghubungkan Frontend Vue dengan Backend Go.
 * Base URL dibaca dari .env (VITE_API_BASE_URL), default: http://localhost:8080/api
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 60000,
})

// Interceptor untuk menstandarkan penanganan error (termasuk respons error berbentuk Blob)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    let message = 'Terjadi kesalahan saat menghubungi server backend.'

    if (error.response) {
      let data = error.response.data

      // Jika request memakai responseType: 'blob' tetapi backend mengembalikan JSON error
      if (typeof Blob !== 'undefined' && data instanceof Blob) {
        try {
          const text = await data.text()
          data = JSON.parse(text)
        } catch {
          data = null
        }
      }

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
