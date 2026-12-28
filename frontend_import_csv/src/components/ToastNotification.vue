<script setup>
import { CircleAlert, CircleCheck, Info, X } from '@lucide/vue'
import { useToast } from '../composables/useToast'

const { toasts, dismiss } = useToast()

const styles = {
  success: { icon: CircleCheck, tone: 'text-emerald-700' },
  info: { icon: Info, tone: 'text-teal-700' },
  error: { icon: CircleAlert, tone: 'text-rose-600' },
}
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6"
    aria-live="polite"
    aria-atomic="false"
  >
    <TransitionGroup
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-for="t in toasts"
        :key="t.id"
        :role="t.type === 'error' ? 'alert' : 'status'"
        class="pointer-events-auto flex w-full items-start gap-3 rounded-xl border bg-white py-3 pr-2 pl-4 shadow-lg sm:w-96"
        :class="t.type === 'error' ? 'border-rose-200 bg-rose-50' : 'border-slate-200'"
      >
        <component :is="styles[t.type].icon" class="mt-0.5 size-5 shrink-0" :class="styles[t.type].tone" aria-hidden="true" />
        <p class="flex-1 py-0.5 text-sm break-words text-slate-800">{{ t.message }}</p>
        <button type="button" class="icon-btn -my-1 size-8 md:size-8" aria-label="Tutup notifikasi" @click="dismiss(t.id)">
          <X class="size-4" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
