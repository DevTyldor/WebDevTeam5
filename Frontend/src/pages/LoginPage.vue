<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { sessionExpired } from '../composables/authState'

const route = useRoute()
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
        const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
        router.push(redirect)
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

        <p v-if="sessionExpired" class="notice">Your session has expired. Please log in again.</p>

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

            <div class="flex gap-sm">
                <button type="submit" class="btn btn-primary" :disabled="loading">Log-in</button>

                <RouterLink :to="{ path: '/register', query: route.query }" class="btn btn-secondary">
                    Create an account
                </RouterLink>
            </div>
        </form>
    </section>
</template>