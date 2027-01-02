<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import KanbanCard from './KanbanCard.vue';

const props = defineProps({
  column: { type: Object, required: true },
  index: { type: Number, default: 0 },
  isFirst: Boolean,
  isLast: Boolean,
});

const emit = defineEmits([
  'rename-column',
  'move-column',
  'delete-column',
  'add-card',
  'edit-card',
  'delete-card',
]);

const menuOpen = ref(false);

function closeMenu() {
  menuOpen.value = false;
}

onMounted(() => {
  window.addEventListener('click', closeMenu);
});

onUnmounted(() => {
  window.removeEventListener('click', closeMenu);
});

const themeVariant = computed(() => {
  const name = (props.column.name || '').trim().toLowerCase();
  if (name === 'to do' || name === 'todo' || name === 'backlog') return 'todo';
  if (name === 'in progress' || name === 'doing' || name === 'review') return 'progress';
  if (name === 'done' || name === 'completed' || name === 'closed') return 'done';

  const cycle = ['todo', 'progress', 'done', 'neutral'];
  return cycle[props.index % cycle.length];
});

const isDoneColumn = computed(() => themeVariant.value === 'done');

function toggleMenu(event) {
  event.stopPropagation();
  menuOpen.value = !menuOpen.value;
}
</script>

<template>
  <section
    class="kanban-column"
    :class="`theme-${themeVariant}`"
  >
    <header class="column-header">
      <div class="column-heading">
        <span class="status-dot" aria-hidden="true" />
        <h3 class="column-title">
          {{ column.name }}
          <span class="card-count">({{ column.cards.length }})</span>
        </h3>
      </div>

      <div class="menu-wrap" @click.stop>
        <button
          type="button"
          class="btn btn-ghost menu-trigger"
          title="Column actions"
          @click="toggleMenu"
        >
          ⋮
        </button>

        <div v-if="menuOpen" class="popover-menu">
          <button
            type="button"
            class="popover-item"
            @click="menuOpen = false; $emit('rename-column', column)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            <span>Rename Column</span>
          </button>
          <button
            type="button"
            class="popover-item"
            :disabled="isFirst"
            @click="menuOpen = false; $emit('move-column', { columnId: column.id, position: column.position - 1 })"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>Move Column Left</span>
          </button>
          <button
            type="button"
            class="popover-item"
            :disabled="isLast"
            @click="menuOpen = false; $emit('move-column', { columnId: column.id, position: column.position + 1 })"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
            <span>Move Column Right</span>
          </button>
          <button
            type="button"
            class="popover-item danger"
            @click="menuOpen = false; $emit('delete-column', column)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            <span>Delete Column</span>
          </button>
        </div>
      </div>
    </header>

    <div class="cards-list">
      <KanbanCard
        v-for="card in column.cards"
        :key="card.id"
        :card="card"
        :is-done-column="isDoneColumn"
        @edit="$emit('edit-card', $event)"
        @delete="$emit('delete-card', $event)"
      />
    </div>

    <button type="button" class="add-card-btn" @click="$emit('add-card', column.id)">
      + Add Card
    </button>
  </section>
</template>

<style scoped>
.kanban-column {
  flex: 0 0 308px;
  border-radius: 14px;
  border: 2px solid transparent;
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  max-height: calc(100vh - 150px);
  transition: border-color 0.14s ease;
}

.kanban-column.theme-todo {
  background: linear-gradient(180deg, #fde8e8 0%, #fef2f2 24%, #f8fafc 100%);
  border-color: #fee2e2;
}

.kanban-column.theme-progress {
  background: linear-gradient(180deg, #dbeafe 0%, #eff6ff 24%, #f8fafc 100%);
  border-color: #dbeafe;
}

.kanban-column.theme-done {
  background: linear-gradient(180deg, #dcfce7 0%, #f0fdf4 24%, #f8fafc 100%);
  border-color: #dcfce7;
}

.kanban-column.theme-neutral {
  background: linear-gradient(180deg, #ede9fe 0%, #f5f3ff 24%, #f8fafc 100%);
  border-color: #ede9fe;
}

.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.1rem 0.15rem;
}

.column-heading {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.status-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 3px solid transparent;
}

.theme-todo .status-dot {
  background: #fca5a5;
  border-color: #f87171;
}

.theme-progress .status-dot {
  background: #93c5fd;
  border-color: #3b82f6;
}

.theme-done .status-dot {
  background: #86efac;
  border-color: #22c55e;
}

.theme-neutral .status-dot {
  background: #c4b5fd;
  border-color: #8b5cf6;
}

.column-title {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 700;
  color: #111827;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  word-break: break-word;
}

.card-count {
  font-size: 0.85rem;
  font-weight: 500;
  color: #6b7280;
}

.menu-wrap {
  position: relative;
}

.menu-trigger {
  font-size: 1.15rem;
  line-height: 1;
  padding: 0.25rem 0.45rem;
  color: #4b5563;
}

.popover-menu {
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.25rem;
  width: 184px;
  background: #ffffff;
  border: 1px solid var(--border);
  border-radius: 10px;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.15);
  padding: 0.35rem;
  z-index: 40;
}

.popover-item {
  width: 100%;
  border: none;
  background: transparent;
  padding: 0.5rem 0.65rem;
  border-radius: 7px;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  text-align: left;
  font-size: 0.84rem;
  font-weight: 500;
  color: #1f2937;
}

.popover-item:hover:not(:disabled) {
  background: #f3f4f6;
}

.popover-item:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.popover-item.danger {
  color: var(--danger);
}

.popover-item.danger:hover:not(:disabled) {
  background: #fef2f2;
}

.cards-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  overflow-y: auto;
  padding-right: 2px;
}

.add-card-btn {
  width: 100%;
  border: none;
  background: transparent;
  color: #4f46e5;
  font-weight: 600;
  font-size: 0.88rem;
  padding: 0.5rem;
  border-radius: 8px;
  transition: background-color 0.14s ease;
}

.add-card-btn:hover {
  background: rgba(79, 70, 229, 0.08);
}
</style>
