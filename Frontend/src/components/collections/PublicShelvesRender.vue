<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useCollection } from '../../composables/useCollection'
import type { Shelf } from '../../types/Shelf'

const { error, getAllPublicShelves } = useCollection()

const shelves = ref<Shelf[]>([])
const loading = ref<boolean>(true)

function gameNames(shelf: Shelf) {
    return shelf.games.map(game => game.title).join(', ')
}

onMounted(async () => {
    const result = await getAllPublicShelves()
    if (result) {
        shelves.value = result
    }
    loading.value = false
})
</script>

<template>
    <p v-if="loading" class="notice">Loading shelves...</p>
    <p v-else-if="error" class="notice error">{{ error }}</p>
    <div v-else>
        <section>
            <div class="section-title">
                <h2>Public shelves</h2>
                <RouterLink to="/collection" class="btn btn-secondary">Back to collection</RouterLink>
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Shelf</th>
                            <th>Owner</th>
                            <th>Description</th>
                            <th>Games</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="shelf in shelves" :key="shelf.id">
                            <td><RouterLink :to="`/collection/public-shelf/${shelf.id}`">{{ shelf.name }}</RouterLink></td>
                            <td>{{ shelf.owner?.name }}</td>
                            <td>{{ shelf.description }}</td>
                            <td>{{ gameNames(shelf) }}</td>
                        </tr>
                        <tr v-if="shelves.length === 0">
                            <td colspan="4">No public shelves yet</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>
