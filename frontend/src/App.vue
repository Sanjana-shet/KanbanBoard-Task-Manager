<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from './stores/auth';
import { useBoardStore } from './stores/board';
import { extractApiError } from './api/client';
import BugTrackerLogo from './components/BugTrackerLogo.vue';

const auth = useAuthStore();
const boardStore = useBoardStore();
const route = useRoute();
const router = useRouter();

const profileOpen = ref(false);
const confirmDeleteOpen = ref(false);
const deletePassword = ref('');
const deleteError = ref('');
const deletingAccount = ref(false);

const showWorkspaceShell = computed(() => auth.isAuthenticated && !route.meta.guestOnly);

function openProfile() {
  confirmDeleteOpen.value = false;
  deletePassword.value = '';
  deleteError.value = '';
  profileOpen.value = true;
}

function closeProfile() {
  if (deletingAccount.value) return;
  profileOpen.value = false;
  confirmDeleteOpen.value = false;
  deletePassword.value = '';
  deleteError.value = '';
}

async function handleLogout() {
  await auth.logout();
  boardStore.boards = [];
  boardStore.activeBoard = null;
  router.push({ name: 'login' });
}

async function handleDeleteAccount() {
  if (!deletePassword.value) return;
  deletingAccount.value = true;
  deleteError.value = '';
  try {
    await auth.deleteAccount(deletePassword.value);
    boardStore.boards = [];
    boardStore.activeBoard = null;
    profileOpen.value = false;
    confirmDeleteOpen.value = false;
    deletePassword.value = '';
    router.push({ name: 'login' });
  } catch (err) {
    deleteError.value = extractApiError(err, 'Unable to delete account.');
  } finally {
    deletingAccount.value = false;
  }
}
</script>

<template>
  <div v-if="showWorkspaceShell" class="workspace-shell">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <router-link to="/boards" class="brand-link">
          <BugTrackerLogo dark :size="28" />
        </router-link>
      </div>

      <nav class="sidebar-nav">
        <router-link to="/boards" class="nav-item" active-class="is-active">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span>My Boards</span>
        </router-link>

        <button type="button" class="nav-item" @click="openProfile">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="8" r="4" />
            <path d="M20 21a8 8 0 0 0-16 0" />
          </svg>
          <span>Profile</span>
        </button>

        <button type="button" class="nav-item" @click="handleLogout">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Logout</span>
        </button>
      </nav>
    </aside>

    <main class="workspace-main">
      <router-view />
    </main>

    <div v-if="profileOpen" class="modal-backdrop" @click.self="closeProfile">
      <div class="modal-card profile-modal" role="dialog" aria-modal="true">
        <div class="profile-header">
          <h2>Account Profile</h2>
          <button type="button" class="btn btn-ghost" :disabled="deletingAccount" @click="closeProfile">×</button>
        </div>

        <div class="profile-row">
          <div class="profile-avatar">
            {{ (auth.user?.name || 'U').charAt(0).toUpperCase() }}
          </div>
          <div>
            <div class="profile-name">{{ auth.user?.name }}</div>
            <div class="profile-email">{{ auth.user?.email }}</div>
          </div>
        </div>

        <div class="danger-zone">
          <div class="danger-header">
            <div>
              <h3>Delete Account</h3>
              <p>Permanently remove your account and all boards, columns, and cards.</p>
            </div>
            <button
              v-if="!confirmDeleteOpen"
              type="button"
              class="btn btn-outline-danger"
              @click="confirmDeleteOpen = true"
            >
              Delete Account
            </button>
          </div>

          <form v-if="confirmDeleteOpen" class="delete-confirm-form" @submit.prevent="handleDeleteAccount">
            <div v-if="deleteError" class="error-banner">{{ deleteError }}</div>
            <label class="field">
              <span>Enter your password to confirm</span>
              <input
                v-model="deletePassword"
                type="password"
                class="input"
                placeholder="Current password"
                required
                autocomplete="current-password"
                autofocus
              />
            </label>
            <div class="delete-actions">
              <button
                type="button"
                class="btn btn-secondary"
                :disabled="deletingAccount"
                @click="confirmDeleteOpen = false; deletePassword = ''; deleteError = ''"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="btn btn-danger"
                :disabled="deletingAccount || !deletePassword"
              >
                {{ deletingAccount ? 'Deleting...' : 'Permanently Delete Account' }}
              </button>
            </div>
          </form>
        </div>

        <div class="profile-footer">
          <button type="button" class="btn btn-secondary" :disabled="deletingAccount" @click="closeProfile">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>

  <router-view v-else />
</template>

<style scoped>
.workspace-shell {
  min-height: 100vh;
  display: flex;
  background: var(--bg-page);
}

.sidebar {
  width: 224px;
  flex-shrink: 0;
  background: var(--bg-sidebar);
  color: #e2e8f0;
  display: flex;
  flex-direction: column;
  padding: 1.35rem 0.9rem;
}

.sidebar-brand {
  padding: 0 0.5rem 1.75rem;
}

.brand-link:hover {
  text-decoration: none;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.nav-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.65rem 0.85rem;
  border-radius: 9px;
  border: none;
  background: transparent;
  color: #cbd5e1;
  font-size: 0.92rem;
  font-weight: 500;
  text-align: left;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  text-decoration: none;
}

.nav-item.is-active {
  background: linear-gradient(90deg, #4338ca 0%, #394075 100%);
  color: #ffffff;
  font-weight: 600;
}

.workspace-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.profile-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.profile-header h2 {
  margin: 0;
  font-size: 1.1rem;
}

.profile-row {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.75rem;
  background: #f8fafc;
  border: 1px solid var(--border);
  border-radius: 10px;
  margin-bottom: 1.1rem;
}

.profile-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  font-weight: 700;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-name {
  font-weight: 700;
  font-size: 0.98rem;
}

.profile-email {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.danger-zone {
  border: 1px solid #fecaca;
  background: #fef2f2;
  border-radius: 10px;
  padding: 0.9rem;
  margin-bottom: 1.1rem;
}

.danger-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.danger-header h3 {
  margin: 0 0 0.2rem;
  font-size: 0.92rem;
  color: #991b1b;
}

.danger-header p {
  margin: 0;
  font-size: 0.78rem;
  color: #b91c1c;
  line-height: 1.35;
}

.delete-confirm-form {
  margin-top: 0.9rem;
  padding-top: 0.85rem;
  border-top: 1px solid #fecaca;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 0.85rem;
  font-size: 0.82rem;
  font-weight: 600;
  color: #7f1d1d;
}

.delete-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.profile-footer {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 760px) {
  .workspace-shell {
    flex-direction: column;
  }
  .sidebar {
    width: 100%;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem 1rem;
  }
  .sidebar-brand {
    padding: 0;
  }
  .sidebar-nav {
    flex-direction: row;
    gap: 0.25rem;
  }
  .nav-item span {
    display: none;
  }
}
</style>
