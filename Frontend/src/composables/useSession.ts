import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAPI } from "./useAPI";
import type { Session } from "@/types/game_session/Session";
import type { SessionSignup } from "@/types/game_session/Signup";

// Session as the backend sends it
type SessionResponse = Omit<Session, "status" | "games" | "signups"> & {
  status: string;
  games?: Session["games"];
  signups?: Session["signups"];
};

const sessions = ref<Session[]>([]);

const loading = ref(false);
const error = ref<string | null>(null);

interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

const currentUser = ref<CurrentUser | null>(null);

const currentMemberId = computed(() =>
  currentUser.value ? String(currentUser.value.id) : "",
);
const currentUserName = computed(() => currentUser.value?.name ?? "");

// This only decodes the payload, which is fine for frontend code.
// https://stackoverflow.com/questions/38552003/how-to-decode-jwt-token-without-using-a-library
function getUserIdFromToken(): number | null {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const base64 = token.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { id?: number; exp?: number };

    if (payload.exp && payload.exp * 1000 < Date.now()) return null; // expired
    return typeof payload.id === "number" ? payload.id : null;
  } catch {
    return null;
  }
}

export function useSessions() {
  const { request } = useAPI();
  const route = useRoute();
  const router = useRouter();

  async function fetchCurrentUser() {
    const id = getUserIdFromToken();
    if (id === null) {
      currentUser.value = null;
      return;
    }

    try {
      currentUser.value = await request<CurrentUser>(`/api/users/${id}`);
    } catch (err) {
      currentUser.value = null;
      error.value = getErrorMessage(err);
    }
  }

  const hosts = computed(() => {
    return [...new Set(sessions.value.map((session) => session.host))];
  });

  const places = computed(() => {
    return [...new Set(sessions.value.map((session) => session.place))];
  });

  function getSession(id: number) {
    return sessions.value.find((session) => session.id === id);
  }

  const currentSession = computed(() => {
    return getSession(Number(route.params.id));
  });

  const confirmedSignups = computed(() => {
    return (currentSession.value?.signups ?? [])
      .filter((signup) => signup.status === "Confirmed")
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  });

  const waitingSignups = computed(() => {
    return (currentSession.value?.signups ?? [])
      .filter((signup) => signup.status === "Waiting")
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  });

  const confirmedCount = computed(() => {
    return confirmedSignups.value.length;
  });

  const seatsAvailable = computed(() => {
    if (!currentSession.value) return 0;
    return Math.max(0, currentSession.value.capacity - confirmedCount.value);
  });

  const currentSignup = computed(() => {
    return currentSession.value?.signups.find(
      (signup) => signup.memberId === currentMemberId.value,
    );
  });

  const isSignedUp = computed(() => {
    return currentSignup.value !== undefined;
  });

  function getErrorMessage(err: unknown) {
    if (err instanceof Error) {
      return err.message;
    }
    return "An unknown error occurred";
  }

  // Convert backend session towards frontend session --> caps changes in the status
  function toSession(raw: SessionResponse): Session {
    const session: Session = {
      ...raw,
      games: raw.games ?? [],
      signups: raw.signups ?? [],
      status: raw.status === "cancelled" ? "Cancelled" : "Open",
    };

    updateSessionStatus(session);
    return session;
  }

  function upsertSession(session: Session) {
    const index = sessions.value.findIndex((s) => s.id === session.id);
    if (index === -1) {
      sessions.value.push(session);
    } else {
      sessions.value[index] = session;
    }
  }

  function updateSessionStatus(session: Session) {
    if (session.status === "Cancelled") return;

    const confirmed = session.signups.filter(
      (signup) => signup.status === "Confirmed",
    ).length;

    session.status = confirmed >= session.capacity ? "Full" : "Open";
  }

  function promoteWaitingSignups(session: Session) {
    const confirmed = session.signups.filter(
      (signup) => signup.status === "Confirmed",
    ).length;

    const seatsToFill = Math.max(0, session.capacity - confirmed);

    const waiting = session.signups
      .filter((signup) => signup.status === "Waiting")
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    waiting.slice(0, seatsToFill).forEach((signup) => {
      signup.status = "Confirmed";
    });

    updateSessionStatus(session);
  }

  // If capacity is reduced, the most recently signed-up confirmed
  // members lose their seats first.
  function reduceCapacity(session: Session) {
    const confirmed = session.signups
      .filter((signup) => signup.status === "Confirmed")
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const excessSeats = Math.max(0, confirmed.length - session.capacity);

    confirmed.slice(0, excessSeats).forEach((signup) => {
      signup.status = "Waiting";
    });

    promoteWaitingSignups(session);
  }

  function validateSession(
    name: string,
    date: string,
    time: string,
    place: string,
    host: string,
    capacity: number | null,
    minimumCapacity: number,
  ) {
    if (!name.trim()) return "Please enter a session name.";
    if (!date) return "Please select a date.";
    if (!time) return "Please select a time.";
    if (!place) return "Please select a place.";
    if (!host) return "Please select a host.";

    if (
      capacity === null ||
      !Number.isFinite(capacity) ||
      capacity < minimumCapacity
    ) {
      return `Capacity must be at least ${minimumCapacity}.`;
    }

    return "";
  }

  async function fetchSessions() {
    if (loading.value) return;

    loading.value = true;
    error.value = null;

    try {
      const data = await request<SessionResponse[]>("/api/sessions");
      sessions.value = data.map(toSession);
    } catch (err) {
      error.value = getErrorMessage(err);
    } finally {
      loading.value = false;
    }
  }

  async function fetchSession(id: number) {
    if (loading.value) return;

    loading.value = true;
    error.value = null;

    try {
      const data = await request<SessionResponse>(`/api/sessions/${id}`);
      upsertSession(toSession(data));
    } catch (err) {
      error.value = getErrorMessage(err);
    } finally {
      loading.value = false;
    }
  }

  async function createSession(input: {
    name: string;
    date: string;
    time: string;
    place: string;
    capacity: number | null;
  }) {
    if (loading.value) return "";

    if (!currentUser.value) return "Please log in first.";
    const host = currentUser.value.name;

    const validationError = validateSession(
      input.name,
      input.date,
      input.time,
      input.place,
      host,
      input.capacity,
      1,
    );

    if (validationError) return validationError;

    loading.value = true;
    error.value = null;

    try {
      const created = await request<SessionResponse>("/api/sessions/new", {
        method: "POST",
        body: JSON.stringify({
          name: input.name.trim(),
          description: `A game session: ${input.name.trim()}`,
          host,
          date: input.date,
          time: input.time,
          place: input.place,
          capacity: input.capacity,
        }),
      });

      const session = toSession(created);
      sessions.value.push(session);
      router.push(`/view-session/${session.id}`);
      return "";
    } catch (err) {
      error.value = getErrorMessage(err);
      return error.value;
    } finally {
      loading.value = false;
    }
  }

  async function updateSession(input: {
    date: string;
    time: string;
    place: string;
    host: string;
    capacity: number | null;
  }) {
    if (loading.value) return "";

    const session = currentSession.value;

    if (!session) return "Session not found.";

    if (session.status === "Cancelled") {
      return "Cancelled sessions cannot be edited.";
    }

    const validationError = validateSession(
      session.name,
      input.date,
      input.time,
      input.place,
      input.host,
      input.capacity,
      2,
    );

    if (validationError) return validationError;

    loading.value = true;
    error.value = null;

    try {
      await request<SessionResponse>(`/api/sessions/${session.id}/edit`, {
        method: "POST",
        body: JSON.stringify({
          host: input.host,
          date: input.date,
          time: input.time,
          place: input.place,
          capacity: input.capacity,
        }),
      });

      // Backend returns the session as it was before the update, so apply the changes locally
      session.date = input.date;
      session.time = input.time;
      session.place = input.place;
      session.host = input.host;
      session.capacity = input.capacity!;

      reduceCapacity(session);

      router.push(`/view-session/${session.id}`);
      return "";
    } catch (err) {
      error.value = getErrorMessage(err);
      return error.value;
    } finally {
      loading.value = false;
    }
  }

  async function deleteSession() {
    const session = currentSession.value;

    if (!session) return;

    try {
      await request<{ message: string }>(`/api/sessions/${session.id}/delete`, {
        method: "POST",
      });
      router.push(`/sessions`);
    } catch (err) {
      error.value = getErrorMessage(err);
    }
  }

  async function cancelSession() {
    if (loading.value) return;

    const session = currentSession.value;

    if (!session) return;

    loading.value = true;
    error.value = null;

    try {
      await request<{ message: string }>(`/api/sessions/${session.id}/cancel`, {
        method: "POST",
      });
      session.status = "Cancelled";
      router.push(`/view-session/${session.id}`);
    } catch (err) {
      error.value = getErrorMessage(err);
    } finally {
      loading.value = false;
    }
  }

  function signup(gameId?: number) {
    const session = currentSession.value;

    if (!currentUser.value) return;

    if (!session || isSignedUp.value) return;
    if (session.status === "Cancelled") return;

    const confirmed = session.signups.filter(
      (signup) => signup.status === "Confirmed",
    ).length;

    const status: SessionSignup["status"] =
      confirmed < session.capacity ? "Confirmed" : "Waiting";

    const newSignup: SessionSignup = {
      id: crypto.randomUUID(),
      sessionId: session.id,
      memberId: currentMemberId.value,
      status,
      createdAt: new Date().toISOString(),
      ...(gameId !== undefined ? { gameId } : {}),
    };

    session.signups.push(newSignup);

    updateSessionStatus(session);

    router.push(`/view-session/${session.id}`);
  }

  function cancelSignup() {
    const session = currentSession.value;

    if (!session) return;

    const signupIndex = session.signups.findIndex(
      (signup) => signup.memberId === currentMemberId.value,
    );

    const signup = session.signups[signupIndex];

    if (signupIndex === -1 || !signup) {
      router.push(`/view-session/${session.id}`);
      return;
    }

    session.signups.splice(signupIndex, 1);

    if (signup.status === "Confirmed") {
      promoteWaitingSignups(session);
    } else {
      updateSessionStatus(session);
    }

    router.push(`/view-session/${session.id}`);
  }

  function goToSessions() {
    router.push("/sessions");
  }

  return {
    sessions,
    loading,
    error,
    currentUser,
    currentUserName,
    hosts,
    places,
    currentSession,
    confirmedSignups,
    waitingSignups,
    confirmedCount,
    seatsAvailable,
    isSignedUp,
    currentSignup,
    getSession,
    fetchSessions,
    fetchCurrentUser,
    fetchSession,
    createSession,
    updateSession,
    cancelSession,
    deleteSession,
    signup,
    cancelSignup,
    goToSessions,
  };
}
