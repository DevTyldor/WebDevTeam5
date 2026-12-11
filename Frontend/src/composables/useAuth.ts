import { computed } from "vue";
import { useCurrentUser } from "./useCurrentUser";
import { token, setToken, clearAuth } from "./authState";

export function useAuth() {
  const { isCommittee, fetchCurrentUser } = useCurrentUser();
  const isLoggedIn = computed(() => !!token.value);

  async function login(email: string, password: string) {
    const response = await fetch("http://localhost:3000/api/auth/login", {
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

  function logout() {
    clearAuth();
  }

  return { token, isLoggedIn, isCommittee, login, logout };
}
