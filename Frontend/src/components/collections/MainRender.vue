<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useCollection } from '../../composables/useCollection'
import CollectionTable from './CollectionTable.vue'
import CollectionForm from './CollectionForm.vue'
import NewGameForm from './NewGameForm.vue'

const {
    games,
    myGames,
    tooManyInProgress,
    loading,
    error,
    fetchCollection,
    addNewGame,
    hasGame,
    addGame,
    removeGame,
    addPlay,
    rateGame,
    updateNote
} = useCollection()

const gamesToAdd = computed(() => {
    return games.value.filter(game => !hasGame(game.id))
})

async function handleNewGame(title: string, publisher: string, releaseYear: number, category: string, minPlayers: number, maxPlayers: number, playingTime: number, image: string) {
    const created = await addNewGame(title, publisher, releaseYear, category, minPlayers, maxPlayers, playingTime, image)
    if (created) {
        await addGame(created.id, 'Not played yet', '')
    }
}

onMounted(() => {
    fetchCollection()
})
</script>

<template>
    <p v-if="loading" class="notice">Loading games...</p>
    <p v-else-if="error" class="notice error">{{ error }}</p>
    <div v-else>
        <!-- Collection -->
        <section>
            <div class="section-title">
                <h2>My collection</h2>
                <div class="flex gap-sm">
                    <RouterLink to="/collection/shelves" class="btn btn-secondary">My shelves</RouterLink>
                    <RouterLink to="/collection/public-shelves" class="btn btn-secondary">Public shelves</RouterLink>
                </div>
            </div>

            <CollectionTable :records="myGames" @play="addPlay" @rate="rateGame" @note="updateNote" @remove="removeGame" />
        </section>

        <!-- Add game to collection -->
        <section>
            <div class="section-title">
                <h2>Add game to collection</h2>
            </div>

            <CollectionForm :games="gamesToAdd" :too-many-in-progress="tooManyInProgress" @add="addGame" />
        </section>

        <!-- Create a new game -->
        <section>
            <div class="section-title">
                <h2>Create game</h2>
            </div>

            <NewGameForm @add="handleNewGame" />
        </section>
    </div>
</template>
