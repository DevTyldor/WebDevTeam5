import { ref, computed } from "vue";
import { useAPI } from "./useAPI";
import { token, currentUser, expireSession, type CurrentUser } from "./authState";

const userError = ref<string | null>(null);

// This only decodes the payload, which is fine for frontend code.
// https://stackoverflow.com/questions/38552003/how-to-decode-jwt-token-without-using-a-library
function getUserIdFromToken(): number | null {
  if (!token.value) return null;
  try {
    const base64 = token.value
      .split(".")[1]!
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { id?: number; exp?: number };
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return typeof payload.id === "number" ? payload.id : null;
  } catch {
    return null;
  }
}

export function checkToken() {
  if (token.value && getUserIdFromToken() === null) {
    expireSession();
  }
}

export function useCurrentUser() {
  const { request } = useAPI();

  const currentMemberId = computed(() =>
    currentUser.value ? String(currentUser.value.id) : "",
  );
  const currentUserName = computed(() => currentUser.value?.name ?? "");
  const isLoggedIn = computed(() => currentUser.value !== null);
  const isCommittee = computed(() => currentUser.value?.role === "committee");

  async function fetchCurrentUser() {
    userError.value = null;
    checkToken();

    const id = getUserIdFromToken();
    if (id === null) {
      currentUser.value = null;
      return;
    }

    try {
      currentUser.value = await request<CurrentUser>(`/api/users/${id}`);
    } catch (err) {
      currentUser.value = null;
      userError.value =
        err instanceof Error ? err.message : "An unknown error occurred";
    }
  }

  async function ensureCurrentUser() {
    if (!currentUser.value) await fetchCurrentUser();
  }

  function clearCurrentUser() {
    currentUser.value = null;
    userError.value = null;
  }

  return {
    currentUser,
    currentMemberId,
    currentUserName,
    isLoggedIn,
    isCommittee,
    userError,
    fetchCurrentUser,
    ensureCurrentUser,
    clearCurrentUser,
  };
}
