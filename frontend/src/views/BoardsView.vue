<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useBoardStore } from '../stores/board';
import { extractApiError } from '../api/client';
import ConfirmDialog from '../components/ConfirmDialog.vue';

const auth = useAuthStore();
const boardStore = useBoardStore();
const router = useRouter();

const newBoardName = ref('');
const error = ref('');
const creating = ref(false);

const openMenuId = ref(null);
const renameTarget = ref(null);
const renameDraft = ref('');
const renaming = ref(false);

const deleteTarget = ref(null);
const deleting = ref(false);

function closeMenus() {
  openMenuId.value = null;
}

onMounted(async () => {
  window.addEventListener('click', closeMenus);
  try {
    await boardStore.fetchBoards();
  } catch (err) {
    error.value = extractApiError(err, 'Failed to load boards.');
  }
});

onUnmounted(() => {
  window.removeEventListener('click', closeMenus);
});

function formatDate(iso) {
  if (!iso) return 'Today';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Today';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

async function handleCreate() {
  const name = newBoardName.value.trim();
  if (!name) return;
  error.value = '';
  creating.value = true;
  try {
    await boardStore.createBoard(name);
    newBoardName.value = '';
  } catch (err) {
    error.value = extractApiError(err, 'Failed to create board.');
  } finally {
    creating.value = false;
  }
}

function toggleMenu(event, boardId) {
  event.stopPropagation();
  openMenuId.value = openMenuId.value === boardId ? null : boardId;
}

function openRenameModal(board) {
  openMenuId.value = null;
  renameTarget.value = board;
  renameDraft.value = board.name;
}

async function submitRename() {
  const name = renameDraft.value.trim();
  if (!renameTarget.value || !name) return;
  renaming.value = true;
  error.value = '';
  try {
    await boardStore.renameBoard(renameTarget.value.id, name);
    renameTarget.value = null;
  } catch (err) {
    error.value = extractApiError(err, 'Failed to rename board.');
  } finally {
    renaming.value = false;
  }
}

function openDeleteConfirm(board) {
  openMenuId.value = null;
  deleteTarget.value = board;
}

async function confirmDelete() {
  if (!deleteTarget.value) return;
  deleting.value = true;
  error.value = '';
  try {
    await boardStore.deleteBoard(deleteTarget.value.id);
    deleteTarget.value = null;
  } catch (err) {
    error.value = extractApiError(err, 'Failed to delete board.');
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="boards-page">
    <header class="boards-topbar">
      <div>
        <h1>My Boards</h1>
        <p class="subtitle">Create and manage your Kanban boards</p>
      </div>
      <div class="user-pill">
        <span class="avatar">{{ (auth.user?.name || 'U').charAt(0).toUpperCase() }}</span>
        <span class="greeting">Hello, {{ auth.user?.name }}</span>
      </div>
    </header>

    <form class="create-bar" @submit.prevent="handleCreate">
      <input
        v-model="newBoardName"
        type="text"
        class="input create-input"
        placeholder="Enter board name..."
        maxlength="255"
        required
      />
      <button type="submit" class="btn btn-primary create-btn" :disabled="creating || !newBoardName.trim()">
        {{ creating ? 'Creating...' : 'Create Board' }}
      </button>
    </form>

    <div v-if="error" class="error-banner">{{ error }}</div>

    <div v-if="boardStore.loading" class="loading-box">Loading boards...</div>

    <div v-else class="boards-grid">
      <article
        v-for="board in boardStore.boards"
        :key="board.id"
        class="board-card"
        @click="router.push(`/boards/${board.id}`)"
      >
        <div class="board-card-top">
          <div class="board-thumb" aria-hidden="true">
            <span class="thumb-col t1" />
            <span class="thumb-col t2" />
            <span class="thumb-col t3" />
          </div>

          <div class="menu-wrap" @click.stop>
            <button
              type="button"
              class="btn btn-ghost menu-trigger"
              title="Board options"
              @click="toggleMenu($event, board.id)"
            >
              ⋮
            </button>
            <div v-if="openMenuId === board.id" class="popover-menu">
              <button type="button" class="popover-item" @click="router.push(`/boards/${board.id}`)">
                Open Board
              </button>
              <button type="button" class="popover-item" @click="openRenameModal(board)">
                Rename Board
              </button>
              <button type="button" class="popover-item danger" @click="openDeleteConfirm(board)">
                Delete Board
              </button>
            </div>
          </div>
        </div>

        <div class="board-info">
          <h2 class="board-name">{{ board.name }}</h2>
          <p class="board-date">Created: {{ formatDate(board.created_at) }}</p>
          <p class="board-counts">
            {{ board.columns_count ?? 0 }} columns • {{ board.cards_count ?? 0 }} cards
          </p>
        </div>
      </article>
    </div>

    <div v-if="renameTarget" class="modal-backdrop" @click.self="renameTarget = null">
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2>Rename Board</h2>
          <button type="button" class="btn btn-ghost" @click="renameTarget = null">×</button>
        </div>
        <form @submit.prevent="submitRename">
          <label class="field">
            <span>Board Name *</span>
            <input v-model="renameDraft" type="text" class="input" required maxlength="255" autofocus />
          </label>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" :disabled="renaming" @click="renameTarget = null">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" :disabled="renaming || !renameDraft.trim()">
              {{ renaming ? 'Saving...' : 'Rename' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Delete Board"
      :message="`Delete '${deleteTarget?.name}' and all its columns and cards? This cannot be undone.`"
      confirm-label="Delete Board"
      :busy="deleting"
      @confirm="confirmDelete"
      @cancel="deleteTarget = null"
    />
  </div>
</template>

<style scoped>
.boards-page {
  padding: 1.75rem 2rem;
  max-width: 1180px;
  width: 100%;
}

.boards-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.boards-topbar h1 {
  margin: 0;
  font-size: 1.7rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.subtitle {
  margin: 0.2rem 0 0;
  color: var(--text-muted);
  font-size: 0.92rem;
}

.user-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  background: #fff;
  border: 1px solid var(--border);
  padding: 0.35rem 0.85rem 0.35rem 0.45rem;
  border-radius: 999px;
}

.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  font-size: 0.85rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.greeting {
  font-size: 0.86rem;
  font-weight: 600;
  color: #374151;
}

.create-bar {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1.75rem;
}

.create-input {
  flex: 1;
  background: #fff;
  padding: 0.7rem 1rem;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.create-btn {
  padding-inline: 1.4rem;
  white-space: nowrap;
}

.boards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(235px, 1fr));
  gap: 1.15rem;
}

.board-card {
  min-height: 178px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 1.05rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}

.board-card:hover {
  transform: translateY(-2px);
  border-color: #c7d2fe;
  box-shadow: 0 10px 24px rgba(79, 70, 229, 0.1);
}

.board-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.board-thumb {
  width: 66px;
  height: 44px;
  border-radius: 8px;
  background: #eef2ff;
  border: 1px solid #e0e7ff;
  padding: 5px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
}

.thumb-col {
  border-radius: 4px;
}
.thumb-col.t1 { background: #fca5a5; height: 85%; }
.thumb-col.t2 { background: #93c5fd; height: 65%; }
.thumb-col.t3 { background: #6ee7b7; height: 95%; }

.menu-wrap {
  position: relative;
}

.menu-trigger {
  font-size: 1.15rem;
  line-height: 1;
  padding: 0.25rem 0.5rem;
}

.popover-menu {
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.25rem;
  width: 155px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 10px;
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.14);
  padding: 0.35rem;
  z-index: 30;
}

.popover-item {
  width: 100%;
  border: none;
  background: transparent;
  padding: 0.5rem 0.65rem;
  border-radius: 6px;
  text-align: left;
  font-size: 0.85rem;
  color: var(--text-main);
}

.popover-item:hover {
  background: #f3f4f6;
}

.popover-item.danger {
  color: var(--danger);
}

.popover-item.danger:hover {
  background: #fef2f2;
}

.board-name {
  margin: 0 0 0.3rem;
  font-size: 1.06rem;
  font-weight: 700;
  color: var(--text-main);
  word-break: break-word;
}

.board-date,
.board-counts {
  margin: 0;
  font-size: 0.78rem;
  color: var(--text-muted);
  line-height: 1.45;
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
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1.1rem;
  font-size: 0.875rem;
  font-weight: 600;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
}

.loading-box {
  padding: 2rem;
  text-align: center;
  color: var(--text-muted);
}
</style>
