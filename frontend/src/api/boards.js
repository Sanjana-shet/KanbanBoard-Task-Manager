import apiClient from './client';

export function getBoards() {
  return apiClient.get('/boards').then((res) => res.data);
}

export function createBoard(name) {
  return apiClient.post('/boards', { name }).then((res) => res.data);
}

export function getBoard(id) {
  return apiClient.get(`/boards/${id}`).then((res) => res.data);
}

export function updateBoard(id, name) {
  return apiClient.patch(`/boards/${id}`, { name }).then((res) => res.data);
}

export function deleteBoard(id) {
  return apiClient.delete(`/boards/${id}`);
}
