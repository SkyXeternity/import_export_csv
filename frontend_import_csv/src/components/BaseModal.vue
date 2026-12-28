<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  labelledby: { type: String, required: true },
  maxWidth: { type: String, default: 'max-w-lg' },
  role: { type: String, default: 'dialog' },
})
const emit = defineEmits(['close'])

const panel = ref(null)
let lastFocused = null

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function onKeydown(e) {
  if (e.key === 'Escape') {
    e.stopPropagation()
    emit('close')
    return
  }
  // Jaga fokus tetap di dalam modal saat menekan Tab.
  if (e.key === 'Tab' && panel.value) {
    const items = [...panel.value.querySelectorAll(FOCUSABLE)]
    if (items.length === 0) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      lastFocused = document.activeElement
      document.body.style.overflow = 'hidden'
      await nextTick()
      const target = panel.value?.querySelector('[data-autofocus]') || panel.value?.querySelector(FOCUSABLE)
      target?.focus()
    } else {
      document.body.style.overflow = ''
      lastFocused?.focus?.()
    }
  },
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-100 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-6"
        @mousedown.self="emit('close')"
        @keydown="onKeydown"
      >
        <div
          ref="panel"
          :role="role"
          aria-modal="true"
          :aria-labelledby="labelledby"
          class="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl"
          :class="maxWidth"
        >
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
