import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAPI } from "./useAPI";
import type { Session } from "@/types/game_session/Session";
import type { SessionSignup } from "@/types/game_session/Signup";
import { useCurrentUser } from "./useCurrentUser";

const {
  currentUser,
  currentMemberId,
  currentUserName,
  isCommittee,
  fetchCurrentUser,
  ensureCurrentUser,
} = useCurrentUser();

// Session as the backend sends it
type SessionResponse = Omit<Session, "status" | "games" | "signups"> & {
  status: string;
  games?: Session["games"];
  signups?: Session["signups"];
};

const sessions = ref<Session[]>([]);

const loading = ref(false);
const error = ref<string | null>(null);

export function useSessions() {
  const { request } = useAPI();
  const route = useRoute();
  const router = useRouter();

  const isHost = computed(
    () =>
      !!currentUser.value &&
      currentSession.value?.host === currentUserName.value,
  );

  const canManageSession = computed(() => isCommittee.value || isHost.value);

  const isCancelled = computed(
    () => currentSession.value?.status === "Cancelled",
  );

  const canEditSession = computed(
    () => canManageSession.value && !isCancelled.value,
  );
  const canCancelSession = computed(
    () => canManageSession.value && !isCancelled.value,
  );
  const canDeleteSession = computed(() => isCommittee.value);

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
      (signup) => String(signup.memberId) === String(currentMemberId.value),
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
  function capitalise(value: string) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function toSession(raw: SessionResponse): Session {
    const session: Session = {
      ...raw,
      games: raw.games ?? [],
      signups: (raw.signups ?? []).map((signup) => ({
        ...signup,
        status: capitalise(signup.status) as SessionSignup["status"],
      })),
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

    await ensureCurrentUser();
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

    if (!canEditSession.value) {
      return session.status === "Cancelled"
        ? "Cancelled sessions cannot be edited."
        : "Only the host or committee can edit this session.";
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
      const data = await request<SessionResponse>(
        `/api/sessions/${session.id}/edit`,
        {
          method: "POST",
          body: JSON.stringify({
            host: input.host,
            date: input.date,
            time: input.time,
            place: input.place,
            capacity: input.capacity,
          }),
        },
      );

      upsertSession(toSession(data));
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
    if (loading.value) return;

    const session = currentSession.value;
    if (!session) return;

    loading.value = true;
    error.value = null;

    try {
      await request<{ message: string }>(`/api/sessions/${session.id}/delete`, {
        method: "POST",
      });
      sessions.value = sessions.value.filter((s) => s.id !== session.id);
      router.push("/sessions");
    } catch (err) {
      error.value = getErrorMessage(err);
    } finally {
      loading.value = false;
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

  async function signup(gameId?: number) {
    if (loading.value) return;

    const session = currentSession.value;
    if (!currentUser.value || !session || isSignedUp.value) return;
    if (session.status === "Cancelled") return;

    loading.value = true;
    error.value = null;

    try {
      const data = await request<SessionResponse>(
        `/api/sessions/${session.id}/signup`,
        {
          method: "POST",
          body: JSON.stringify({ gameId: gameId ?? null }),
        },
      );
      upsertSession(toSession(data));
      router.push(`/view-session/${session.id}`);
    } catch (err) {
      error.value = getErrorMessage(err);
    } finally {
      loading.value = false;
    }
  }

  async function cancelSignup() {
    if (loading.value) return;

    const session = currentSession.value;
    if (!session) return;

    if (!isSignedUp.value) {
      router.push(`/view-session/${session.id}`);
      return;
    }

    loading.value = true;
    error.value = null;

    try {
      const data = await request<SessionResponse>(
        `/api/sessions/${session.id}/cancel-signup`,
        { method: "POST" },
      );
      upsertSession(toSession(data));
      router.push(`/view-session/${session.id}`);
    } catch (err) {
      error.value = getErrorMessage(err);
    } finally {
      loading.value = false;
    }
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
    isCommittee,
    canManageSession,
    canEditSession,
    canCancelSession,
    canDeleteSession,
    isCancelled,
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
