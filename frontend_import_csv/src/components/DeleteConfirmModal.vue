<script setup>
import { Trash2 } from '@lucide/vue'
import BaseModal from './BaseModal.vue'

defineProps({
  file: { type: Object, default: null },
})
const emit = defineEmits(['cancel', 'confirm'])
</script>

<template>
  <BaseModal :open="!!file" role="alertdialog" labelledby="delete-title" max-width="max-w-md" @close="emit('cancel')">
    <div v-if="file" class="p-6">
      <div class="flex gap-4">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <Trash2 class="size-5" aria-hidden="true" />
        </span>
        <div class="min-w-0">
          <h2 id="delete-title" class="text-base font-semibold">Hapus dari riwayat?</h2>
          <p class="mt-1 text-sm text-slate-600">
            <span class="font-medium break-all text-slate-900">{{ file.name }}</span>
            akan dihapus dari browser ini. Tindakan ini tidak bisa dibatalkan.
          </p>
        </div>
      </div>
      <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" class="btn btn-secondary" data-autofocus @click="emit('cancel')">Batal</button>
        <button type="button" class="btn btn-danger" @click="emit('confirm')">Hapus file</button>
      </div>
    </div>
  </BaseModal>
</template>
