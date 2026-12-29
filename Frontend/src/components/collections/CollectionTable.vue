<script setup lang="ts">
import { useCollection } from '../../composables/useCollection'
import type { CollectionRecord } from '../../types/CollectionRecord'

defineProps<{
    records: CollectionRecord[]
}>()

const emit = defineEmits<{
    play: [id: number]
    rate: [id: number, rating: number]
    note: [id: number, note: string]
    remove: [id: number]
}>()

const { getImage } = useCollection()

function changeRating(id: number, event: Event) {
    const select = event.target as HTMLSelectElement
    emit('rate', id, Number(select.value))
}

function changeNote(id: number, event: Event) {
    const input = event.target as HTMLInputElement
    emit('note', id, input.value)
}
</script>

<template>
    <div class="table-wrapper">
        <table>
            <thead>
                <tr>
                    <th>Image</th>
                    <th>Game</th>
                    <th>Status</th>
                    <th>Plays</th>
                    <th>Rating</th>
                    <th>Note</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="record in records" :key="record.id">
                    <td>
                        <img v-if="getImage(record.game.id)" :src="getImage(record.game.id)" :alt="record.game.title" width="60">
                    </td>
                    <td>{{ record.game.title }}</td>
                    <td>{{ record.status }}</td>
                    <td>{{ record.plays }}</td>
                    <td>
                        <select v-if="record.status === 'Played'" :value="record.rating"
                            @change="changeRating(record.id, $event)">
                            <option v-if="record.rating === 0" :value="0">-</option>
                            <option :value="1">1</option>
                            <option :value="2">2</option>
                            <option :value="3">3</option>
                            <option :value="4">4</option>
                            <option :value="5">5</option>
                        </select>
                    </td>
                    <td>
                        <input type="text" :value="record.note" @change="changeNote(record.id, $event)">
                    </td>
                    <td>
                        <div class="flex gap-sm">
                            <button type="button" class="btn btn-primary" @click="emit('play', record.id)">+1 play</button>
                            <button type="button" class="btn btn-secondary" @click="emit('remove', record.id)">Remove</button>
                        </div>
                    </td>
                </tr>
                <tr v-if="records.length === 0">
                    <td colspan="7">No games in your collection yet</td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
