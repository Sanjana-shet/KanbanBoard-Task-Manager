import apiClient from './client';

export function register(payload) {
  return apiClient.post('/register', payload).then((res) => res.data);
}

export function login(payload) {
  return apiClient.post('/login', payload).then((res) => res.data);
}

export function logout() {
  return apiClient.post('/logout');
}

export function deleteAccount(password) {
  return apiClient.delete('/account', { data: { password } });
}
