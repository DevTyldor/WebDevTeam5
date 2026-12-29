import { token, expireSession } from "./authState";

export const API_BASE = "http://localhost:3000";

export function useAPI() {
  async function request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");

    if (token.value) {
      headers.set("Authorization", `Bearer ${token.value}`);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      expireSession();
      const { default: router } = await import("@/router");

      const currentPage = router.currentRoute.value;
      if (currentPage.path !== "/login") {
        const query = { redirect: currentPage.fullPath };
        router.push({ path: "/login", query });
      }
      throw new Error("Session expired");
    }

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      let message = `Server responded with status: ${response.status}`;
      if (body?.message) {
        message = body.message;
      }
      if (body?.errors) {
        message = body.errors.join(" ");
      }
      throw new Error(message);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  return { request };
}
