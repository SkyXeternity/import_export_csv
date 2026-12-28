import { ref } from 'vue'

const toasts = ref([])
let counter = 0

export function useToast() {
  function dismiss(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  /** @param {'success'|'info'|'error'} type */
  function show(message, type = 'info', duration = 4000) {
    const id = ++counter
    toasts.value = [...toasts.value, { id, message, type }].slice(-4)
    if (duration > 0) setTimeout(() => dismiss(id), duration)
  }

  return {
    toasts,
    dismiss,
    success: (m) => show(m, 'success'),
    info: (m) => show(m, 'info'),
    error: (m) => show(m, 'error', 6000),
  }
}
