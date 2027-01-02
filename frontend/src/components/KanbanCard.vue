<script setup>
import { computed } from 'vue';

const props = defineProps({
  card: { type: Object, required: true },
  isDoneColumn: Boolean,
});

defineEmits(['edit', 'delete']);

const formattedDate = computed(() => {
  if (!props.card.created_at) return 'Today';
  const date = new Date(props.card.created_at);
  if (Number.isNaN(date.getTime())) return 'Today';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
});
</script>

<template>
  <article
    class="kanban-card"
    @click="$emit('edit', card)"
  >
    <h4 class="card-title">{{ card.title }}</h4>
    <p v-if="card.description" class="card-desc">{{ card.description }}</p>

    <div class="card-footer">
      <div class="card-date" :class="{ done: isDoneColumn }">
        <svg
          v-if="isDoneColumn"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="#10b981"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" stroke="#ffffff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <svg
          v-else
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <span>{{ formattedDate }}</span>
      </div>

      <div class="card-actions" @click.stop>
        <button
          type="button"
          class="icon-btn"
          title="Edit card"
          @click="$emit('edit', card)"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>
        <button
          type="button"
          class="icon-btn danger"
          title="Delete card"
          @click="$emit('delete', card)"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.kanban-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 0.85rem 0.9rem;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05);
  transition: transform 0.12s ease, box-shadow 0.15s ease, opacity 0.15s ease, border-color 0.15s ease;
}

.kanban-card:hover {
  border-color: #c7d2fe;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
}

.card-title {
  margin: 0;
  font-size: 0.94rem;
  font-weight: 700;
  color: #111827;
  line-height: 1.35;
  word-break: break-word;
}

.card-desc {
  margin: 0.35rem 0 0;
  font-size: 0.81rem;
  color: #6b7280;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}

.card-footer {
  margin-top: 0.7rem;
  padding-top: 0.55rem;
  border-top: 1px solid #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.card-date {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.75rem;
  color: #6b7280;
  font-weight: 500;
}

.card-date.done {
  color: #059669;
  font-weight: 600;
}

.card-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
}

.icon-btn {
  border: none;
  background: transparent;
  color: #6b7280;
  padding: 0.28rem;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.icon-btn:hover {
  background: #f3f4f6;
  color: #111827;
}

.icon-btn.danger {
  color: #ef4444;
}

.icon-btn.danger:hover {
  background: #fef2f2;
  color: #dc2626;
}
</style>
