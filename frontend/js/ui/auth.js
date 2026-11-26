// js/ui/auth.js
import { CONFIG, dashboardFor } from "../config.js";

export function getSession() {
  try {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN);
    const user = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.USER) || "null");
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

export function setSession(token, user) {
  localStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN, token);
  localStorage.setItem(CONFIG.STORAGE_KEYS.USER, JSON.stringify(user));
}

export function isLoggedIn() {
  return Boolean(getSession().token);
}

export function logout() {
  localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
  localStorage.removeItem(CONFIG.STORAGE_KEYS.REFRESH);
  localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
  return Promise.resolve();
}

export function requireAuth() {
  const { token } = getSession();
  if (!token) return false;
  return true;
}

export function dashboardForRole(role) {
  return dashboardFor(role);
}