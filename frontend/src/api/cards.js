import apiClient from './client';

export function createCard(columnId, payload) {
  return apiClient.post(`/columns/${columnId}/cards`, payload).then((res) => res.data);
}

export function updateCard(cardId, payload) {
  return apiClient.patch(`/cards/${cardId}`, payload).then((res) => res.data);
}

export function deleteCard(cardId) {
  return apiClient.delete(`/cards/${cardId}`);
}

export function moveCard(cardId, payload) {
  return apiClient.post(`/cards/${cardId}/move`, payload).then((res) => res.data);
}
