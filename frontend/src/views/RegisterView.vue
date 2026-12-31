<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { extractApiError } from '../api/client';
import BugTrackerLogo from '../components/BugTrackerLogo.vue';

const auth = useAuthStore();
const router = useRouter();

const name = ref('');
const email = ref('');
const password = ref('');
const showPassword = ref(false);
const error = ref('');
const submitting = ref(false);

async function submit() {
  error.value = '';
  submitting.value = true;
  try {
    await auth.register({
      name: name.value,
      email: email.value,
      password: password.value,
    });
    router.push({ name: 'login', query: { registered: '1' } });
  } catch (err) {
    error.value = extractApiError(err, 'Unable to create account.');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-shell">
      <div class="auth-hero">
        <BugTrackerLogo :size="36" />

        <div class="hero-preview">
          <div class="preview-topbar">
            <span class="dot red" />
            <span class="dot yellow" />
            <span class="dot green" />
          </div>
          <div class="preview-cols">
            <div class="pcol todo">
              <div class="pcol-title">To Do</div>
              <div class="pcard">
                <span class="pline w80" />
                <span class="pline w50" />
              </div>
              <div class="pcard">
                <span class="pline w70" />
              </div>
            </div>
            <div class="pcol progress">
              <div class="pcol-title">In Progress</div>
              <div class="pcard">
                <span class="pline w85" />
                <span class="pline w60" />
              </div>
              <div class="pcard">
                <span class="pline w65" />
              </div>
            </div>
            <div class="pcol done">
              <div class="pcol-title">Done</div>
              <div class="pcard">
                <span class="pline w75" />
              </div>
              <div class="pcard">
                <span class="pline w80" />
                <span class="pline w45" />
              </div>
            </div>
          </div>
        </div>

        <div class="hero-copy">
          <h2>Track. Organize.<br />Get it Done.</h2>
          <p>A modern Kanban board for managing your bugs and tasks.</p>
        </div>
      </div>

      <div class="auth-form-panel">
        <form class="auth-card" @submit.prevent="submit">
          <h1>Create Account</h1>
          <p class="subtitle">Start managing your boards and bugs</p>

          <div v-if="error" class="error-banner">{{ error }}</div>

          <div class="input-group">
            <span class="input-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="8" r="4" />
                <path d="M20 21a8 8 0 0 0-16 0" />
              </svg>
            </span>
            <input
              v-model.trim="name"
              type="text"
              class="input auth-input with-icon"
              placeholder="Full Name"
              required
              autocomplete="name"
            />
          </div>

          <div class="input-group">
            <span class="input-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </span>
            <input
              v-model.trim="email"
              type="email"
              class="input auth-input with-icon"
              placeholder="Email Address"
              required
              autocomplete="email"
            />
          </div>

          <div class="input-group">
            <span class="input-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              class="input auth-input with-icon with-toggle"
              placeholder="Password (min 8 characters)"
              minlength="8"
              required
              autocomplete="new-password"
            />
            <button
              type="button"
              class="toggle-pw"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? 'Hide' : 'Show' }}
            </button>
          </div>

          <button type="submit" class="btn btn-primary auth-btn full-width" :disabled="submitting">
            {{ submitting ? 'Creating account...' : 'Create Account' }}
          </button>

          <div class="divider"><span>OR</span></div>

          <router-link to="/login" class="btn btn-secondary auth-btn full-width">
            Sign in to existing account
          </router-link>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: radial-gradient(circle at top left, #eef2ff 0%, #e0e7ff 45%, #f5f3ff 100%);
}

.auth-shell {
  width: min(1240px, 94vw);
  min-height: min(740px, 88vh);
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 24px;
  box-shadow: 0 28px 70px rgba(79, 70, 229, 0.16);
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  overflow: hidden;
}

.auth-hero {
  padding: 3.25rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2.25rem;
  background: linear-gradient(155deg, rgba(238, 242, 255, 0.95) 0%, rgba(224, 231, 255, 0.6) 100%);
}

.preview-topbar {
  display: flex;
  gap: 7px;
  margin-bottom: 1rem;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.dot.red { background: #f87171; }
.dot.yellow { background: #fbbf24; }
.dot.green { background: #34d399; }

.hero-preview {
  background: #fff;
  border: 1px solid #e0e7ff;
  border-radius: 18px;
  padding: 1.35rem;
  box-shadow: 0 16px 36px rgba(79, 70, 229, 0.12);
}

.preview-cols {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.85rem;
}

.pcol {
  border-radius: 10px;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-height: 165px;
}
.pcol.todo { background: #fef2f2; }
.pcol.progress { background: #eff6ff; }
.pcol.done { background: #ecfdf5; }

.pcol-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: #374151;
}

.pcard {
  background: #fff;
  border-radius: 7px;
  padding: 0.55rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.pline {
  display: block;
  height: 6px;
  border-radius: 999px;
  background: #e5e7eb;
}
.pline.w85 { width: 85%; }
.pline.w80 { width: 80%; }
.pline.w75 { width: 75%; }
.pline.w70 { width: 70%; }
.pline.w65 { width: 65%; }
.pline.w60 { width: 60%; background: #f3f4f6; }
.pline.w50 { width: 50%; background: #f3f4f6; }
.pline.w45 { width: 45%; background: #f3f4f6; }

.hero-copy h2 {
  margin: 0 0 0.65rem;
  font-size: 2.2rem;
  line-height: 1.18;
  color: #111827;
  font-weight: 800;
}

.hero-copy p {
  margin: 0;
  font-size: 1.05rem;
  color: #4b5563;
  line-height: 1.55;
}

.auth-form-panel {
  background: #fff;
  padding: 3.5rem 3.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-card {
  width: 100%;
  max-width: 430px;
}

h1 {
  margin: 0 0 0.35rem;
  font-size: 1.85rem;
  font-weight: 800;
}

.subtitle {
  margin: 0 0 1.75rem;
  color: var(--text-muted);
  font-size: 1rem;
}

.input-group {
  position: relative;
  margin-bottom: 1.15rem;
}

.input-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  display: inline-flex;
  pointer-events: none;
}

.auth-input {
  padding-top: 0.8rem;
  padding-bottom: 0.8rem;
  font-size: 0.98rem;
}

.input.with-icon {
  padding-left: 2.75rem;
}

.input.with-toggle {
  padding-right: 3.8rem;
}

.toggle-pw {
  position: absolute;
  right: 0.8rem;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  color: #6b7280;
  font-size: 0.8rem;
  font-weight: 600;
}

.auth-btn {
  padding: 0.82rem 1.25rem;
  font-size: 0.98rem;
}

.full-width {
  width: 100%;
}

.divider {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin: 1.25rem 0;
  color: #9ca3af;
  font-size: 0.8rem;
  font-weight: 600;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}

@media (max-width: 900px) {
  .auth-shell {
    grid-template-columns: 1fr;
    min-height: auto;
    width: min(520px, 94vw);
  }
  .auth-hero {
    display: none;
  }
  .auth-form-panel {
    padding: 2.25rem 1.75rem;
  }
}
</style>
