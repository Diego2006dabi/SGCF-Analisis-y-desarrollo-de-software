"use strict";

const SESSION_KEY = "sgcf-session-user";

async function getCurrentUser(force = false) {
  if (!force) {
    const cached = sessionStorage.getItem(SESSION_KEY);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (_error) {
        sessionStorage.removeItem(SESSION_KEY);
      }
    }
  }

  const result = await window.sgcfApi("/auth/me");
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(result.data));
  return result.data;
}

function clearSessionUser() {
  sessionStorage.removeItem(SESSION_KEY);
}

window.sgcfSession = {
  getCurrentUser,
  clearSessionUser
};
