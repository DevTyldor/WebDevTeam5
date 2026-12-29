<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useCollection } from '../../composables/useCollection'
import type { Shelf } from '../../types/Shelf'

const route = useRoute()
const { getPublicShelf } = useCollection()

const shelfId = Number(route.params.id)

const shelf = ref<Shelf | null>(null)
const loading = ref<boolean>(true)

onMounted(async () => {
    const result = await getPublicShelf(shelfId)
    if (result) {
        shelf.value = result
    }
    loading.value = false
})
</script>

<template>
    <p v-if="loading" class="notice">Loading shelf...</p>
    <div v-else-if="shelf">
        <!-- Shelf info -->
        <section>
            <div class="section-title">
                <h2>{{ shelf.name }} - shelf of {{ shelf.owner?.name }}</h2>
                <RouterLink to="/collection" class="btn btn-secondary">Back to collection</RouterLink>
            </div>

            <div class="card">
                <p>{{ shelf.description }}</p>
                <p>Owner: {{ shelf.owner?.name }}</p>
            </div>
        </section>

        <!-- Games on this shelf -->
        <section>
            <div class="section-title">
                <h2>Games on this shelf</h2>
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Game</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="game in shelf.games" :key="game.id">
                            <td>
                                <img v-if="game.image" :src="game.image" :alt="game.title" width="60">
                            </td>
                            <td>{{ game.title }}</td>
                        </tr>
                        <tr v-if="shelf.games.length === 0">
                            <td colspan="2">No games on this shelf yet</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>

    <div v-else>
        <section>
            <div class="section-title">
                <h2>Shelf not found</h2>
                <RouterLink to="/collection" class="btn btn-secondary">Back to collection</RouterLink>
            </div>

            <div class="card">
                <p>No public shelf exists with ID {{ shelfId }}.</p>
            </div>
        </section>
    </div>
</template>
