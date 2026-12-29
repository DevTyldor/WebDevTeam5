<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useCollection } from '../../composables/useCollection'
import { useShelves } from '../../composables/useShelves'
import ShelfGamesTable from './ShelfGamesTable.vue'
import ShelfGameForm from './ShelfGameForm.vue'
import EditShelfForm from './EditShelfForm.vue'

const route = useRoute()
const { myGames, loading, error, fetchCollection } = useCollection()
const { getShelf, getShelfGames, addToShelf, removeFromShelf, updateShelf } = useShelves()

const shelfId = Number(route.params.id)

const shelf = computed(() => getShelf(shelfId))
const shelfGames = computed(() => getShelfGames(shelfId))

const gamesToAdd = computed(() => {
    return myGames.value.filter(record => !shelfGames.value.some(shelfRecord => shelfRecord.id === record.id))
})

async function handleAdd(gameId: number) {
    await addToShelf(shelfId, gameId)
}

async function handleRemove(gameId: number) {
    await removeFromShelf(shelfId, gameId)
}

async function handleSave(name: string, description: string, isPublic: boolean) {
    await updateShelf(shelfId, name, description, isPublic)
}

onMounted(() => {
    fetchCollection()
})
</script>

<template>
    <p v-if="loading" class="notice">Loading games...</p>
    <p v-else-if="error" class="notice error">{{ error }}</p>
    <div v-else-if="shelf">
        <section>
            <div class="section-title">
                <h2>{{ shelf.name }}</h2>
                <RouterLink to="/collection/shelves" class="btn btn-secondary">Back to shelves</RouterLink>
            </div>

            <div class="card">
                <p>{{ shelf.description }}</p>
                <p>Public: {{ shelf.isPublic ? 'Yes' : 'No' }}</p>
                <p v-if="shelf.isPublic">
                    <RouterLink :to="`/collection/public-shelf/${shelf.id}`">View public shelf</RouterLink>
                </p>
            </div>
        </section>

        <!-- Games on this shelf -->
        <section>
            <div class="section-title">
                <h2>Games on this shelf</h2>
            </div>

            <ShelfGamesTable :records="shelfGames" :can-remove="true" @remove="handleRemove" />
        </section>

        <!-- Add game to shelf -->
        <section>
            <div class="section-title">
                <h2>Add game to shelf</h2>
            </div>

            <ShelfGameForm :records="gamesToAdd" @add="handleAdd" />
        </section>

        <!-- Edit shelf -->
        <section>
            <div class="section-title">
                <h2>Edit shelf</h2>
            </div>

            <EditShelfForm :shelf="shelf" @save="handleSave" />
        </section>
    </div>

    <div v-else>
        <section>
            <div class="section-title">
                <h2>Shelf not found</h2>
                <RouterLink to="/collection/shelves" class="btn btn-secondary">Back to shelves</RouterLink>
            </div>

            <div class="card">
                <p>No shelf exists with ID {{ shelfId }}.</p>
            </div>
        </section>
    </div>
</template>
