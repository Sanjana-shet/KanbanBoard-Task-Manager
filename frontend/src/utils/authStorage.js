const TOKEN_KEY = 'kanban_auth_token';
const USER_KEY = 'kanban_auth_user';

/**
 * Read the bearer token for the current browser tab session.
 */
export function getStoredToken() {
  const raw = sessionStorage.getItem(TOKEN_KEY);
  if (!raw || raw === 'null' || raw === 'undefined' || !raw.trim()) {
    sessionStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return raw;
}

/**
 * Read the cached user profile for the current browser tab session.
 */
export function getStoredUser() {
  try {
    const raw = sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    sessionStorage.removeItem(USER_KEY);
    return null;
  }
}

/**
 * Persist token and user profile in tab-scoped sessionStorage so new browser
 * windows/tabs start at the login screen while refreshes stay authenticated.
 */
export function saveStoredSession(token, user) {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

/**
 * Remove stored auth credentials for the current browser tab session.
 */
export function clearStoredSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}
