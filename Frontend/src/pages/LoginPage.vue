<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { login } = useAuth()

const email = ref<string>('')
const password = ref<string>('')
const error = ref<string>('')
const loading = ref<boolean>(false)

async function handleLogin() {
    loading.value = true
    error.value = ''

    try {
        await login(email.value, password.value)
        router.push('/collection')
    } catch (err) {
        if (err instanceof Error) {
            error.value = err.message
        } else {
            error.value = 'Unknown error'
        }
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <section>
        <div class="section-title">
            <h2>Log-in</h2>
        </div>

        <form class="card" @submit.prevent="handleLogin">
            <div class="form-group">
                <label for="email">Email</label>
                <input type="email" id="email" v-model="email" required>
            </div>

            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" v-model="password" required>
            </div>

            <p v-if="error" class="notice error">{{ error }}</p>

            <button type="submit" class="btn btn-primary" :disabled="loading">Log-in</button>
        </form>
    </section>
</template>
