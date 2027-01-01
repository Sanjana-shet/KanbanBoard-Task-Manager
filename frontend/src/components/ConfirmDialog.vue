<script setup>
defineProps({
  open: Boolean,
  title: { type: String, default: 'Confirm action' },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: 'Delete' },
  busy: Boolean,
});

defineEmits(['confirm', 'cancel']);
</script>

<template>
  <div v-if="open" class="modal-backdrop" @click.self="$emit('cancel')">
    <div class="modal-card" role="dialog" aria-modal="true">
      <h2 class="dialog-title">{{ title }}</h2>
      <p class="dialog-message">{{ message }}</p>
      <div class="dialog-actions">
        <button type="button" class="btn btn-secondary" :disabled="busy" @click="$emit('cancel')">
          Cancel
        </button>
        <button type="button" class="btn btn-danger" :disabled="busy" @click="$emit('confirm')">
          {{ busy ? 'Working...' : confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dialog-title {
  margin: 0 0 0.5rem;
  font-size: 1.1rem;
}

.dialog-message {
  margin: 0 0 1.25rem;
  color: var(--text-muted);
  font-size: 0.92rem;
  line-height: 1.45;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
}
</style>
