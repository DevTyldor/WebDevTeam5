<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
    add: [title: string, publisher: string, releaseYear: number, category: string, minPlayers: number, maxPlayers: number, playingTime: number, image: string]
}>()

const newTitle = ref<string>('')
const newPublisher = ref<string>('')
const newReleaseYear = ref<number>(0)
const newCategory = ref<string>('')
const newMinPlayers = ref<number>(0)
const newMaxPlayers = ref<number>(0)
const newPlayingTime = ref<number>(0)
const newImage = ref<string>('')
const formError = ref<string>('')

function handleSubmit() {
    if (newTitle.value.trim() === '' || newPublisher.value.trim() === '' || newCategory.value.trim() === '') {
        formError.value = 'Please enter a title, publisher and category'
        return
    }

    if (newReleaseYear.value <= 0 || newMinPlayers.value <= 0 || newPlayingTime.value <= 0) {
        formError.value = 'Please enter a release year, players and playing time'
        return
    }

    if (newMaxPlayers.value < newMinPlayers.value) {
        formError.value = 'Maximum players must be at least the minimum players'
        return
    }

    emit(
        'add',
        newTitle.value.trim(),
        newPublisher.value.trim(),
        newReleaseYear.value,
        newCategory.value.trim(),
        newMinPlayers.value,
        newMaxPlayers.value,
        newPlayingTime.value,
        newImage.value.trim()
    )

    newTitle.value = ''
    newPublisher.value = ''
    newReleaseYear.value = 0
    newCategory.value = ''
    newMinPlayers.value = 0
    newMaxPlayers.value = 0
    newPlayingTime.value = 0
    newImage.value = ''
    formError.value = ''
}
</script>

<template>
    <form class="card" @submit.prevent="handleSubmit">
        <div class="form-group">
            <label for="new-game-title">Title</label>
            <input type="text" id="new-game-title" v-model="newTitle">
        </div>

        <div class="form-group">
            <label for="new-game-publisher">Publisher</label>
            <input type="text" id="new-game-publisher" v-model="newPublisher">
        </div>

        <div class="form-group">
            <label for="new-game-year">Release year</label>
            <input type="number" id="new-game-year" v-model.number="newReleaseYear">
        </div>

        <div class="form-group">
            <label for="new-game-category">Category</label>
            <input type="text" id="new-game-category" v-model="newCategory">
        </div>

        <div class="form-group">
            <label for="new-game-min-players">Minimum players</label>
            <input type="number" id="new-game-min-players" v-model.number="newMinPlayers">
        </div>

        <div class="form-group">
            <label for="new-game-max-players">Maximum players</label>
            <input type="number" id="new-game-max-players" v-model.number="newMaxPlayers">
        </div>

        <div class="form-group">
            <label for="new-game-playing-time">Playing time (minutes)</label>
            <input type="number" id="new-game-playing-time" v-model.number="newPlayingTime">
        </div>

        <div class="form-group">
            <label for="new-game-image">Image URL (optional)</label>
            <input type="url" id="new-game-image" v-model="newImage">
        </div>

        <p v-if="formError" class="notice error">{{ formError }}</p>

        <button type="submit" class="btn btn-primary">Create Game</button>
    </form>
</template>
