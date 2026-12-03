<script setup>
import { onMounted, ref } from 'vue'
import { checkHealth } from './services/api'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'
const status = ref('loading')
const result = ref(null)
const errorMessage = ref('')

async function testConnection() {
  status.value = 'loading'
  errorMessage.value = ''
  result.value = null

  try {
    result.value = await checkHealth()
    status.value = 'ok'
  } catch (err) {
    errorMessage.value = err.message
    status.value = 'error'
  }
}

onMounted(() => {
  testConnection()
})
</script>

<template>
  <main class="container">
    <section class="card">
      <h1 style="margin-top: 0; font-size: 1.5rem">Status Konektivitas &amp; Konfigurasi</h1>
      <p style="color: #475569; margin-bottom: 1.25rem">
        Halaman ini digunakan untuk memverifikasi koneksi antara
        <strong>Frontend (Vue + Vite + Axios)</strong>, <strong>Backend (Golang)</strong>, dan
        <strong>Database (PostgreSQL)</strong>.
      </p>

      <div style="margin-bottom: 1rem">
        <span
          class="badge"
          :class="{
            'badge-ok': status === 'ok',
            'badge-error': status === 'error',
            'badge-loading': status === 'loading',
          }"
        >
          <template v-if="status === 'loading'">Mengecek koneksi ke Backend Go...</template>
          <template v-else-if="status === 'ok'">Terhubung (FE ↔ BE ↔ PostgreSQL)</template>
          <template v-else>Koneksi Gagal</template>
        </span>
      </div>

      <div style="font-size: 0.92rem; color: #334155; margin-bottom: 1rem">
        <div><strong>Axios Base URL:</strong> <code>{{ apiBaseUrl }}</code></div>
        <div v-if="result" style="margin-top: 0.35rem">
          <strong>Response Backend:</strong> <code>{{ JSON.stringify(result) }}</code>
        </div>
        <div v-if="errorMessage" style="margin-top: 0.5rem; color: #b91c1c">
          <strong>Detail Error:</strong> {{ errorMessage }}
        </div>
      </div>

      <button class="btn btn-primary" :disabled="status === 'loading'" @click="testConnection">
        {{ status === 'loading' ? 'Mengecek...' : 'Uji Koneksi Ulang' }}
      </button>
    </section>
  </main>
</template>
