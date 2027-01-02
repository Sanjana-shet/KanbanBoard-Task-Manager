<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useBoardStore } from '../stores/board';
import { extractApiError } from '../api/client';
import KanbanColumn from '../components/KanbanColumn.vue';
import CardModal from '../components/CardModal.vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';

const route = useRoute();
const auth = useAuthStore();
const boardStore = useBoardStore();

const boardId = computed(() => Number(route.params.id));
const error = ref('');
const notFound = ref(false);

const renamingBoard = ref(false);
const draftBoardName = ref('');

const addColumnModalOpen = ref(false);
const newColumnName = ref('');
const addingColumn = ref(false);

const columnToRename = ref(null);
const renameColumnDraft = ref('');
const renamingColumn = ref(false);

const cardModalOpen = ref(false);
const editingCard = ref(null);
const defaultColumnId = ref(null);
const modalBusy = ref(false);
const modalError = ref('');

const cardToDelete = ref(null);
const deletingCard = ref(false);

const columnToDelete = ref(null);
const deletingColumn = ref(false);

const searchQuery = ref('');

const filteredColumns = computed(() => {
  const columns = boardStore.activeBoard?.columns || [];
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return columns;

  return columns.map((col) => ({
    ...col,
    cards: (col.cards || []).filter((card) =>
      (card.title || '').toLowerCase().includes(query)
    ),
  }));
});

onMounted(async () => {
  error.value = '';
  notFound.value = false;
  try {
    await boardStore.fetchBoard(boardId.value);
  } catch (err) {
    if (err.response?.status === 404) {
      notFound.value = true;
    } else {
      error.value = extractApiError(err, 'Failed to load board.');
    }
  }
});

function startBoardRename() {
  if (!boardStore.activeBoard) return;
  renamingBoard.value = true;
  draftBoardName.value = boardStore.activeBoard.name;
}

async function saveBoardRename() {
  const next = draftBoardName.value.trim();
  if (next && boardStore.activeBoard && next !== boardStore.activeBoard.name) {
    error.value = '';
    try {
      await boardStore.renameBoard(boardStore.activeBoard.id, next);
    } catch (err) {
      error.value = extractApiError(err, 'Failed to rename board.');
    }
  }
  renamingBoard.value = false;
}

function openAddColumnModal() {
  newColumnName.value = '';
  addColumnModalOpen.value = true;
}

async function handleAddColumn() {
  const name = newColumnName.value.trim();
  if (!name || !boardStore.activeBoard) return;
  addingColumn.value = true;
  error.value = '';
  try {
    await boardStore.addColumn(boardStore.activeBoard.id, name);
    addColumnModalOpen.value = false;
  } catch (err) {
    error.value = extractApiError(err, 'Failed to add column.');
  } finally {
    addingColumn.value = false;
  }
}

async function handleSeedDefaultColumns() {
  if (!boardStore.activeBoard) return;
  addingColumn.value = true;
  error.value = '';
  try {
    await boardStore.createDefaultColumns(boardStore.activeBoard.id);
  } catch (err) {
    error.value = extractApiError(err, 'Failed to create default columns.');
  } finally {
    addingColumn.value = false;
  }
}

function openRenameColumnModal(column) {
  columnToRename.value = column;
  renameColumnDraft.value = column.name;
}

async function submitRenameColumn() {
  const next = renameColumnDraft.value.trim();
  if (!columnToRename.value || !next) return;
  renamingColumn.value = true;
  error.value = '';
  try {
    await boardStore.renameColumn(columnToRename.value.id, next);
    columnToRename.value = null;
  } catch (err) {
    error.value = extractApiError(err, 'Failed to rename column.');
  } finally {
    renamingColumn.value = false;
  }
}

async function handleMoveColumn({ columnId, position }) {
  error.value = '';
  try {
    await boardStore.reorderColumn(columnId, position);
  } catch (err) {
    error.value = extractApiError(err, 'Failed to reorder column.');
  }
}

async function confirmDeleteColumn() {
  if (!columnToDelete.value) return;
  deletingColumn.value = true;
  error.value = '';
  try {
    await boardStore.deleteColumn(columnToDelete.value.id);
    columnToDelete.value = null;
  } catch (err) {
    error.value = extractApiError(err, 'Failed to delete column.');
  } finally {
    deletingColumn.value = false;
  }
}

function openCreateCard(columnId) {
  editingCard.value = null;
  defaultColumnId.value = columnId;
  modalError.value = '';
  cardModalOpen.value = true;
}

function openEditCard(card) {
  editingCard.value = card;
  defaultColumnId.value = card.column_id;
  modalError.value = '';
  cardModalOpen.value = true;
}

async function handleSaveCard(payload) {
  modalBusy.value = true;
  modalError.value = '';
  try {
    if (editingCard.value) {
      await boardStore.updateCard(editingCard.value.id, payload);
    } else {
      await boardStore.addCard(defaultColumnId.value, payload);
    }
    cardModalOpen.value = false;
  } catch (err) {
    modalError.value = extractApiError(err, 'Failed to save card.');
  } finally {
    modalBusy.value = false;
  }
}

async function handleModalDeleteCard(card) {
  modalBusy.value = true;
  modalError.value = '';
  try {
    await boardStore.deleteCard(card.id);
    cardModalOpen.value = false;
  } catch (err) {
    modalError.value = extractApiError(err, 'Failed to delete card.');
  } finally {
    modalBusy.value = false;
  }
}

async function confirmDeleteCard() {
  if (!cardToDelete.value) return;
  deletingCard.value = true;
  error.value = '';
  try {
    await boardStore.deleteCard(cardToDelete.value.id);
    cardToDelete.value = null;
  } catch (err) {
    error.value = extractApiError(err, 'Failed to delete card.');
  } finally {
    deletingCard.value = false;
  }
}

async function handleModalMove({ cardId, columnId, position }) {
  modalBusy.value = true;
  modalError.value = '';
  try {
    await boardStore.moveCard(cardId, columnId, position);
    cardModalOpen.value = false;
  } catch (err) {
    modalError.value = extractApiError(err, 'Failed to move card.');
  } finally {
    modalBusy.value = false;
  }
}
</script>

<template>
  <div class="board-page">
    <div v-if="notFound" class="not-found">
      <h2>Board not found</h2>
      <p>This board does not exist or belongs to another account.</p>
      <router-link to="/boards" class="btn btn-primary">Back to My Boards</router-link>
    </div>

    <template v-else-if="boardStore.activeBoard">
      <header class="board-topbar">
        <div class="toolbar-left">
          <router-link to="/boards" class="back-link" title="Back to My Boards">←</router-link>

          <form v-if="renamingBoard" class="inline-rename" @submit.prevent="saveBoardRename">
            <input
              v-model="draftBoardName"
              type="text"
              class="input"
              required
              maxlength="255"
              autofocus
              @blur="saveBoardRename"
              @keydown.escape="renamingBoard = false"
            />
          </form>
          <div v-else class="board-title-group">
            <h1 class="board-heading">{{ boardStore.activeBoard.name }}</h1>
            <button type="button" class="btn btn-ghost edit-board-btn" title="Rename board" @click="startBoardRename">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>
          </div>
        </div>

        <div class="toolbar-right">
          <input
            v-model="searchQuery"
            type="search"
            class="input search-input"
            placeholder="Search cards by title..."
            aria-label="Search cards by title"
          />
          <button type="button" class="btn btn-primary" @click="openAddColumnModal">
            + Add Column
          </button>
          <div class="user-pill">
            <span class="avatar">{{ (auth.user?.name || 'U').charAt(0).toUpperCase() }}</span>
            <span class="user-name">{{ auth.user?.name }}</span>
          </div>
        </div>
      </header>

      <div v-if="error" class="error-banner">{{ error }}</div>

      <div class="columns-canvas">
        <KanbanColumn
          v-for="(column, index) in filteredColumns"
          :key="column.id"
          :column="column"
          :index="index"
          :is-first="index === 0"
          :is-last="index === filteredColumns.length - 1"
          @rename-column="openRenameColumnModal"
          @move-column="handleMoveColumn"
          @delete-column="columnToDelete = $event"
          @add-card="openCreateCard"
          @edit-card="openEditCard"
          @delete-card="cardToDelete = $event"
        />

        <div v-if="boardStore.activeBoard.columns.length === 0" class="empty-board-hint">
          <p>This board has no columns yet.</p>
          <div class="empty-actions">
            <button type="button" class="btn btn-primary" :disabled="addingColumn" @click="handleSeedDefaultColumns">
              Create To Do, In Progress & Done
            </button>
            <button type="button" class="btn btn-secondary" @click="openAddColumnModal">
              + Add Custom Column
            </button>
          </div>
        </div>
      </div>
    </template>

    <div v-else class="loading-state">Loading board...</div>

    <!-- Add Column Modal -->
    <div v-if="addColumnModalOpen" class="modal-backdrop" @click.self="addColumnModalOpen = false">
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2>Add Column</h2>
          <button type="button" class="btn btn-ghost close-btn" @click="addColumnModalOpen = false">×</button>
        </div>
        <form @submit.prevent="handleAddColumn">
          <label class="field">
            <span>Column Name <em class="req">*</em></span>
            <input
              v-model="newColumnName"
              type="text"
              class="input"
              placeholder="e.g. QA Review"
              required
              maxlength="255"
              autofocus
            />
          </label>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" :disabled="addingColumn" @click="addColumnModalOpen = false">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" :disabled="addingColumn || !newColumnName.trim()">
              {{ addingColumn ? 'Adding...' : 'Add Column' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Rename Column Modal -->
    <div v-if="columnToRename" class="modal-backdrop" @click.self="columnToRename = null">
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2>Rename Column</h2>
          <button type="button" class="btn btn-ghost close-btn" @click="columnToRename = null">×</button>
        </div>
        <form @submit.prevent="submitRenameColumn">
          <label class="field">
            <span>New Column Name <em class="req">*</em></span>
            <input
              v-model="renameColumnDraft"
              type="text"
              class="input"
              required
              maxlength="255"
              autofocus
            />
          </label>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" :disabled="renamingColumn" @click="columnToRename = null">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" :disabled="renamingColumn || !renameColumnDraft.trim()">
              {{ renamingColumn ? 'Renaming...' : 'Rename' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <CardModal
      :open="cardModalOpen"
      :card="editingCard"
      :columns="boardStore.activeBoard?.columns ?? []"
      :default-column-id="defaultColumnId"
      :busy="modalBusy"
      :error="modalError"
      @close="cardModalOpen = false"
      @save="handleSaveCard"
      @delete="handleModalDeleteCard"
      @move="handleModalMove"
    />

    <ConfirmDialog
      :open="Boolean(cardToDelete)"
      title="Delete Card"
      :message="`Delete '${cardToDelete?.title}'? This cannot be undone.`"
      confirm-label="Delete Card"
      :busy="deletingCard"
      @confirm="confirmDeleteCard"
      @cancel="cardToDelete = null"
    />

    <ConfirmDialog
      :open="Boolean(columnToDelete)"
      title="Delete Column"
      :message="
        columnToDelete?.cards?.length
          ? `Delete '${columnToDelete.name}' and its ${columnToDelete.cards.length} card(s)? This cannot be undone.`
          : `Delete '${columnToDelete?.name}'?`
      "
      confirm-label="Delete Column"
      :busy="deletingColumn"
      @confirm="confirmDeleteColumn"
      @cancel="columnToDelete = null"
    />
  </div>
</template>

<style scoped>
.board-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 1.4rem 1.75rem;
  overflow: hidden;
}

.board-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.back-link {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid var(--border);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-main);
  font-weight: 700;
}

.back-link:hover {
  background: #f9fafb;
  text-decoration: none;
}

.board-title-group {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.board-heading {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: -0.015em;
}

.edit-board-btn {
  padding: 0.35rem;
}

.inline-rename {
  width: 260px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.search-input {
  width: 220px;
  background: #fff;
}

.user-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: #fff;
  border: 1px solid var(--border);
  padding: 0.3rem 0.8rem 0.3rem 0.35rem;
  border-radius: 999px;
}

.avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  font-size: 0.8rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-name {
  font-size: 0.85rem;
  font-weight: 600;
  color: #374151;
}

.columns-canvas {
  flex: 1;
  display: flex;
  align-items: flex-start;
  gap: 1.1rem;
  overflow-x: auto;
  padding-bottom: 1rem;
}

.empty-board-hint,
.loading-state,
.not-found {
  background: #fff;
  border: 1px dashed var(--border-strong);
  border-radius: 14px;
  padding: 2rem;
  text-align: center;
  color: var(--text-muted);
  margin: 1rem auto;
  max-width: 500px;
}

.empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
  margin-top: 1rem;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.1rem;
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
  margin-bottom: 1.1rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #374151;
}

.req {
  color: var(--danger);
  font-style: normal;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.55rem;
}
</style>
