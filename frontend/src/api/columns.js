import apiClient from './client';

export function createColumn(boardId, name) {
  return apiClient.post(`/boards/${boardId}/columns`, { name }).then((res) => res.data);
}

export function updateColumn(columnId, payload) {
  return apiClient.patch(`/columns/${columnId}`, payload).then((res) => res.data);
}

export function deleteColumn(columnId) {
  return apiClient.delete(`/columns/${columnId}`);
}
