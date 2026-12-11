<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useSessions } from '@/composables/useSession'

const route = useRoute()

const {
    currentSession,
    confirmedSignups,
    waitingSignups,
    confirmedCount,
    loading,
    error,
    canCancelSession,
    canDeleteSession,
    canEditSession,
    currentUser,
    isCancelled,
    fetchSession
} = useSessions()

const gamesWithSuitability = computed(() => {
    return (currentSession.value?.games ?? []).map(game => ({
        ...game,
        enoughPlayers: confirmedCount.value >= game.minPlayers
    }))
})

onMounted(() => {
    // Skip the fetch if the session is already loaded, so local signups
    // made on the signup page are not overwritten.
    if (!currentSession.value) {
        fetchSession(Number(route.params.id))
    }
})
</script>

<template>
    <div class="view-session-page">
        <main class="container">
            <p v-if="loading && !currentSession">Loading...</p>

            <section v-else-if="currentSession">
                <div class="section-title">
                    <div>
                        <h2>Session Details</h2>
                    </div>
                    <div>
                        <RouterLink to="/sessions" class="btn btn-primary">
                            Return to sessions list
                        </RouterLink>
                    </div>
                </div>

                <div class="card card-hover">
                    <div class="game-box">
                        <div class="game-icon">🎲</div>
                        <div>
                            <h3>{{ currentSession.name }}</h3>
                            <p><strong>Host:</strong> {{ currentSession.host }}</p>
                            <p><strong>Date:</strong> {{ currentSession.date }}</p>
                            <p><strong>Time:</strong> {{ currentSession.time }}</p>
                            <p><strong>Place:</strong> {{ currentSession.place }}</p>
                            <p>{{ currentSession.description }}</p>
                        </div>
                    </div>
                </div>

                <div class="card card-hover attendance-card">
                    <div>
                        <h4>Capacity</h4>
                        <p>
                            {{ confirmedCount }}/{{ currentSession.capacity }} Confirmed
                        </p>

                        <span class="badge" :class="{
                            approved: currentSession.status === 'Open',
                            rejected: currentSession.status === 'Full'
                                || currentSession.status === 'Cancelled'
                        }">
                            {{ currentSession.status }}
                        </span>
                    </div>

                    <div class="section-divider">
                        <h4>Waiting list</h4>

                        <ol v-if="waitingSignups.length">
                            <li v-for="signup in waitingSignups" :key="signup.id">
                                {{ signup.memberId }}
                            </li>
                        </ol>

                        <p v-else>No one is currently on the waiting list.</p>
                    </div>
                </div>

                <div class="card card-hover">
                    <div class="game-box">
                        <div>
                            <h4>Games</h4>

                            <ul>
                                <li v-for="(game, index) in gamesWithSuitability" :key="`${game.name}-${index}`">
                                    {{ game.name }}
                                    ({{ game.minPlayers }}–{{ game.maxPlayers }} players)

                                    <span v-if="game.enoughPlayers" class="badge approved">
                                        ✓ Enough players
                                    </span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div class="card card-hover">
                    <div class="game-box">
                        <div>
                            <h4>Confirmed participants</h4>

                            <ol v-if="confirmedSignups.length">
                                <li v-for="signup in confirmedSignups" :key="signup.id">
                                    {{ signup.memberId }}

                                    <span v-if="signup.gameId">
                                        → Bringing game #{{ signup.gameId }}
                                    </span>
                                </li>
                            </ol>

                            <p v-else>No confirmed participants yet.</p>
                        </div>
                    </div>
                </div>

                <p v-if="error" class="error" role="alert">
                    {{ error }}
                </p>

                <div class="flex gap-sm">
                    <RouterLink v-if="!isCancelled && currentUser" :to="`/session-signup/${currentSession.id}`"
                        class="btn btn-primary">Sign up</RouterLink>
                    <RouterLink v-else-if="!isCancelled" to="/login" class="btn btn-secondary">Log in to sign up
                    </RouterLink>

                    <RouterLink v-if="canEditSession" :to="`/edit-session/${currentSession.id}`"
                        class="btn btn-primary">Edit</RouterLink>
                    <RouterLink v-if="canCancelSession" :to="`/cancel-session/${currentSession.id}`"
                        class="btn btn-danger">Cancel session</RouterLink>
                    <RouterLink v-if="canDeleteSession" :to="`/delete-session/${currentSession.id}`"
                        class="btn btn-danger">Delete</RouterLink>
                </div>
            </section>

            <section v-else>
                <h2>Session not found</h2>
                <RouterLink to="/sessions" class="btn btn-primary">
                    Return to sessions list
                </RouterLink>
            </section>
        </main>
    </div>
</template>

<style scoped>
.attendance-card {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
}

.section-divider {
    padding-left: 2rem;
    border-left: 1px solid #ddd;
}
</style>