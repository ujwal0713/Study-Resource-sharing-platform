import { SESSION_KEY, state } from "./state.js";

export async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }
  return data;
}

export function saveSession(user) {
  localStorage.setItem(SESSION_KEY, user.id);
  state.currentUser = user;
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  state.currentUser = null;
}

export function refreshCurrentUser() {
  const sessionUserId = localStorage.getItem(SESSION_KEY);
  state.currentUser = state.users.find((user) => user.id === sessionUserId) || null;
  if (!state.currentUser && sessionUserId) {
    localStorage.removeItem(SESSION_KEY);
  }
}

export async function bootstrap() {
  const data = await api("/api/bootstrap");
  state.resources = data.resources;
  state.users = data.users;
  state.subjects = data.subjects;
  state.departments = data.departments;
  refreshCurrentUser();
  state.bootstrapped = true;
}

export async function reloadData() {
  const data = await api("/api/bootstrap");
  state.resources = data.resources;
  state.users = data.users;
  refreshCurrentUser();
}
