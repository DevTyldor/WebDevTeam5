import { computed } from "vue";
import { useCurrentUser } from "./useCurrentUser";
import { token, setToken, clearAuth } from "./authState";

const API_BASE = "http://localhost:3000";

export function useAuth() {
  const { isCommittee, fetchCurrentUser } = useCurrentUser();
  const isLoggedIn = computed(() => !!token.value);

  async function login(email: string, password: string) {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error("Invalid email or password");
    }

    const data = await response.json();
    setToken(data.token);
    await fetchCurrentUser();
  }

  async function register(name: string, email: string, password: string) {
    const response = await fetch(`${API_BASE}/api/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      // 400 sends { errors: [...] }, 409 sends { message }
      const message =
        body?.errors?.join(" ") ?? body?.message ?? "Registration failed";
      throw new Error(message);
    }

    await login(email, password);
  }

  function logout() {
    clearAuth();
  }

  return { token, isLoggedIn, isCommittee, login, register, logout };
}
