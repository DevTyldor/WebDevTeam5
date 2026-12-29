// This file serves as a fix for the circular import bug
import { ref } from "vue";

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export const token = ref(localStorage.getItem("auth_token") || "");
export const currentUser = ref<CurrentUser | null>(null);
export const sessionExpired = ref(false);

export function setToken(value: string) {
  token.value = value;
  sessionExpired.value = false;
  localStorage.setItem("auth_token", value);
}

export function clearAuth() {
  token.value = "";
  currentUser.value = null;
  localStorage.removeItem("auth_token");
  localStorage.removeItem("user_role"); // old key, can go once cleaned up
}

export function expireSession() {
  clearAuth();
  sessionExpired.value = true;
}
