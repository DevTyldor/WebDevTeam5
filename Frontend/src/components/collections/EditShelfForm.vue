<script setup lang="ts">
import { ref } from 'vue'
import type { Shelf } from '../../types/Shelf'

const props = defineProps<{
    shelf: Shelf
}>()

const emit = defineEmits<{
    save: [name: string, description: string, isPublic: boolean]
}>()

const name = ref<string>(props.shelf.name)
const description = ref<string>(props.shelf.description)
const isPublic = ref<string>(props.shelf.isPublic ? 'Yes' : 'No')
const formError = ref<string>('')

function handleSubmit() {
    if (name.value.trim().length < 2) {
        formError.value = 'Name must be at least 2 characters'
        return
    }

    emit('save', name.value.trim(), description.value, isPublic.value === 'Yes')
    formError.value = ''
}
</script>

<template>
    <form class="card" @submit.prevent="handleSubmit">
        <div class="form-group">
            <label for="edit-name">Name</label>
            <input type="text" id="edit-name" v-model="name" required>
        </div>

        <div class="form-group">
            <label for="edit-description">Description</label>
            <textarea id="edit-description" v-model="description"></textarea>
        </div>

        <div class="form-group">
            <label for="edit-public">Public</label>
            <select id="edit-public" v-model="isPublic" required>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
            </select>
        </div>

        <p v-if="formError" class="notice error">{{ formError }}</p>

        <button type="submit" class="btn btn-primary">Save Shelf</button>
    </form>
</template>
