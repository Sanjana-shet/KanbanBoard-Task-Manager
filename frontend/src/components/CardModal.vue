<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  open: Boolean,
  card: { type: Object, default: null },
  columns: { type: Array, default: () => [] },
  defaultColumnId: { type: Number, default: null },
  busy: Boolean,
  error: { type: String, default: '' },
});

const emit = defineEmits(['close', 'save', 'delete', 'move']);

const title = ref('');
const description = ref('');
const selectedColumnId = ref(null);
const selectedPosition = ref(0);

watch(
  () => [props.open, props.card, props.defaultColumnId],
  () => {
    if (!props.open) return;
    if (props.card) {
      title.value = props.card.title || '';
      description.value = props.card.description || '';
      selectedColumnId.value = props.card.column_id;
      selectedPosition.value = props.card.position ?? 0;
    } else {
      title.value = '';
      description.value = '';
      selectedColumnId.value = props.defaultColumnId;
      selectedPosition.value = 0;
    }
  },
  { immediate: true }
);

function submit() {
  emit('save', {
    title: title.value.trim(),
    description: description.value.trim() || null,
  });
}

function submitMove() {
  if (!props.card) return;
  emit('move', {
    cardId: props.card.id,
    columnId: Number(selectedColumnId.value),
    position: Math.max(0, Number(selectedPosition.value) || 0),
  });
}
</script>

<template>
  <div v-if="open" class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-card" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h2>{{ card ? 'Edit Card' : 'Add New Card' }}</h2>
        <button type="button" class="btn btn-ghost close-btn" @click="$emit('close')">×</button>
      </div>

      <div v-if="error" class="error-banner">{{ error }}</div>

      <form @submit.prevent="submit">
        <label class="field">
          <span>Title <em class="req">*</em></span>
          <input
            v-model="title"
            type="text"
            class="input"
            placeholder="e.g. Fix login bug"
            required
            maxlength="255"
            autofocus
          />
        </label>

        <label class="field">
          <span>Description</span>
          <textarea
            v-model="description"
            class="input textarea"
            rows="4"
            placeholder="Describe the bug or task..."
          />
        </label>

        <div class="modal-actions">
          <button
            v-if="card"
            type="button"
            class="btn btn-outline-danger"
            :disabled="busy"
            @click="$emit('delete', card)"
          >
            Delete Card
          </button>
          <div class="spacer" />
          <button type="button" class="btn btn-secondary" :disabled="busy" @click="$emit('close')">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" :disabled="busy || !title.trim()">
            {{ busy ? 'Saving...' : card ? 'Update Card' : 'Add Card' }}
          </button>
        </div>
      </form>

      <div v-if="card && columns.length" class="move-box">
        <h3>Move Card to Column & Position</h3>
        <div class="move-controls">
          <select v-model.number="selectedColumnId" class="input">
            <option v-for="col in columns" :key="col.id" :value="col.id">
              {{ col.name }}
            </option>
          </select>
          <input
            v-model.number="selectedPosition"
            type="number"
            min="0"
            class="input pos-input"
            title="Zero-based position"
          />
          <button type="button" class="btn btn-secondary" :disabled="busy" @click="submitMove">
            Move
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.1rem;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
}

.close-btn {
  font-size: 1.25rem;
  line-height: 1;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #374151;
}

.req {
  color: var(--danger);
  font-style: normal;
}

.textarea {
  resize: vertical;
}

.modal-actions {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-top: 0.25rem;
}

.spacer {
  flex: 1;
}

.move-box {
  margin-top: 1.15rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
}

.move-box h3 {
  margin: 0 0 0.5rem;
  font-size: 0.82rem;
  color: var(--text-muted);
}

.move-controls {
  display: flex;
  gap: 0.5rem;
}

.pos-input {
  width: 80px;
}
</style>
