import { ref } from 'vue';
import { defineStore } from 'pinia';
import * as boardsApi from '../api/boards';
import * as columnsApi from '../api/columns';
import * as cardsApi from '../api/cards';

const DEFAULT_COLUMNS = ['To Do', 'In Progress', 'Done'];

function cloneColumns(columns) {
  return columns.map((col) => ({
    ...col,
    cards: (col.cards || []).map((card) => ({ ...card })),
  }));
}

export const useBoardStore = defineStore('board', () => {
  const boards = ref([]);
  const activeBoard = ref(null);
  const loading = ref(false);
  const error = ref('');

  async function fetchBoards() {
    loading.value = true;
    error.value = '';
    try {
      boards.value = await boardsApi.getBoards();
    } finally {
      loading.value = false;
    }
  }

  async function createBoard(name) {
    const board = await boardsApi.createBoard(name);
    // Seed default Kanban columns (To Do, In Progress, Done) when created in the UI.
    for (const colName of DEFAULT_COLUMNS) {
      await columnsApi.createColumn(board.id, colName);
    }
    const created = {
      ...board,
      columns_count: DEFAULT_COLUMNS.length,
      cards_count: 0,
    };
    boards.value.push(created);
    return created;
  }

  async function createDefaultColumns(boardId) {
    for (const colName of DEFAULT_COLUMNS) {
      await addColumn(boardId, colName);
    }
  }

  async function renameBoard(id, name) {
    const updated = await boardsApi.updateBoard(id, name);
    const listEntry = boards.value.find((b) => b.id === Number(id));
    if (listEntry) {
      listEntry.name = updated.name;
    }
    if (activeBoard.value && activeBoard.value.id === Number(id)) {
      activeBoard.value.name = updated.name;
    }
    return updated;
  }

  async function deleteBoard(id) {
    await boardsApi.deleteBoard(id);
    boards.value = boards.value.filter((b) => b.id !== Number(id));
    if (activeBoard.value && activeBoard.value.id === Number(id)) {
      activeBoard.value = null;
    }
  }

  async function fetchBoard(id) {
    loading.value = true;
    error.value = '';
    try {
      const data = await boardsApi.getBoard(id);
      data.columns = (data.columns || [])
        .slice()
        .sort((a, b) => a.position - b.position)
        .map((col) => ({
          ...col,
          cards: (col.cards || []).slice().sort((a, b) => a.position - b.position),
        }));
      activeBoard.value = data;
      return data;
    } finally {
      loading.value = false;
    }
  }

  async function addColumn(boardId, name) {
    const column = await columnsApi.createColumn(boardId, name);
    if (activeBoard.value && activeBoard.value.id === Number(boardId)) {
      activeBoard.value.columns.push({ ...column, cards: [] });
    }
    return column;
  }

  async function renameColumn(columnId, name) {
    const updated = await columnsApi.updateColumn(columnId, { name });
    const col = activeBoard.value?.columns.find((c) => c.id === columnId);
    if (col) {
      col.name = updated.name;
    }
    return updated;
  }

  async function reorderColumn(columnId, newPosition) {
    if (!activeBoard.value) return;
    const snapshot = cloneColumns(activeBoard.value.columns);
    const cols = activeBoard.value.columns;
    const currentIndex = cols.findIndex((c) => c.id === columnId);
    if (currentIndex === -1) return;

    const clamped = Math.max(0, Math.min(newPosition, cols.length - 1));
    const [moved] = cols.splice(currentIndex, 1);
    cols.splice(clamped, 0, moved);
    cols.forEach((c, idx) => {
      c.position = idx;
    });

    try {
      await columnsApi.updateColumn(columnId, { position: clamped });
    } catch (err) {
      activeBoard.value.columns = snapshot;
      throw err;
    }
  }

  async function deleteColumn(columnId) {
    await columnsApi.deleteColumn(columnId);
    if (activeBoard.value) {
      activeBoard.value.columns = activeBoard.value.columns
        .filter((c) => c.id !== columnId)
        .map((c, idx) => ({ ...c, position: idx }));
    }
  }

  async function addCard(columnId, payload) {
    const card = await cardsApi.createCard(columnId, payload);
    const col = activeBoard.value?.columns.find((c) => c.id === columnId);
    if (col) {
      col.cards.push(card);
    }
    return card;
  }

  async function updateCard(cardId, payload) {
    const updated = await cardsApi.updateCard(cardId, payload);
    if (activeBoard.value) {
      for (const col of activeBoard.value.columns) {
        const idx = col.cards.findIndex((c) => c.id === cardId);
        if (idx !== -1) {
          col.cards[idx] = { ...col.cards[idx], ...updated };
          break;
        }
      }
    }
    return updated;
  }

  async function deleteCard(cardId) {
    await cardsApi.deleteCard(cardId);
    if (activeBoard.value) {
      for (const col of activeBoard.value.columns) {
        const before = col.cards.length;
        col.cards = col.cards
          .filter((c) => c.id !== cardId)
          .map((c, idx) => ({ ...c, position: idx }));
        if (col.cards.length !== before) break;
      }
    }
  }

  async function moveCard(cardId, targetColumnId, targetPosition) {
    if (!activeBoard.value) return;
    const snapshot = cloneColumns(activeBoard.value.columns);

    let sourceCol = null;
    let movedCard = null;
    for (const col of activeBoard.value.columns) {
      const idx = col.cards.findIndex((c) => c.id === cardId);
      if (idx !== -1) {
        sourceCol = col;
        [movedCard] = col.cards.splice(idx, 1);
        break;
      }
    }

    const targetCol = activeBoard.value.columns.find((c) => c.id === targetColumnId);
    if (!movedCard || !targetCol) {
      activeBoard.value.columns = snapshot;
      return;
    }

    const clamped = Math.max(0, Math.min(targetPosition, targetCol.cards.length));
    movedCard.column_id = targetColumnId;
    targetCol.cards.splice(clamped, 0, movedCard);

    sourceCol.cards.forEach((c, idx) => {
      c.position = idx;
    });
    if (targetCol !== sourceCol) {
      targetCol.cards.forEach((c, idx) => {
        c.position = idx;
      });
    }

    try {
      await cardsApi.moveCard(cardId, {
        column_id: targetColumnId,
        position: clamped,
      });
    } catch (err) {
      activeBoard.value.columns = snapshot;
      throw err;
    }
  }

  return {
    boards,
    activeBoard,
    loading,
    error,
    fetchBoards,
    createBoard,
    createDefaultColumns,
    renameBoard,
    deleteBoard,
    fetchBoard,
    addColumn,
    renameColumn,
    reorderColumn,
    deleteColumn,
    addCard,
    updateCard,
    deleteCard,
    moveCard,
  };
});
