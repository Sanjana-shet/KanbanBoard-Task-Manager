import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import * as authApi from '../api/auth';
import {
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  saveStoredSession,
} from '../utils/authStorage';

export const useAuthStore = defineStore('auth', () => {
  const initialToken = getStoredToken();
  const initialUser = initialToken ? getStoredUser() : null;
  if (initialToken && !initialUser) {
    clearStoredSession();
  }

  const token = ref(initialUser ? initialToken : null);
  const user = ref(initialUser);

  const isAuthenticated = computed(() => Boolean(token.value));

  function setSession(nextToken, nextUser) {
    token.value = nextToken;
    user.value = nextUser;
    saveStoredSession(nextToken, nextUser);
  }

  function clearSession() {
    token.value = null;
    user.value = null;
    clearStoredSession();
  }

  async function register(payload) {
    const data = await authApi.register(payload);
    clearSession();
    return data;
  }

  async function login(payload) {
    const data = await authApi.login(payload);
    setSession(data.token, data.user);
    return data;
  }

  async function logout() {
    try {
      if (token.value) {
        await authApi.logout();
      }
    } finally {
      clearSession();
    }
  }

  async function deleteAccount(password) {
    await authApi.deleteAccount(password);
    clearSession();
  }

  return {
    token,
    user,
    isAuthenticated,
    register,
    login,
    logout,
    deleteAccount,
    clearSession,
  };
});
