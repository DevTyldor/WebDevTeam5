<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

const route = useRoute()
const router = useRouter()
const { register } = useAuth()

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')

const error = ref('')
const loading = ref(false)

function validate() {
    if (name.value.trim().length < 2) return 'Name must be at least 2 characters long.'
    if (!email.value.includes('@')) return 'Please enter a valid email.'
    if (password.value.length < 6) return 'Password must be at least 6 characters long.'
    if (password.value !== confirmPassword.value) return 'Passwords do not match.'
    return ''
}

async function submit() {
    if (loading.value) return

    error.value = validate()
    if (error.value) return

    loading.value = true
    try {
        await register(name.value.trim(), email.value.trim(), password.value)
        const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/sessions'
        router.push(redirect)
    } catch (err) {
        error.value = err instanceof Error ? err.message : 'Registration failed'
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="register-page">
        <header>
            <div class="header-inner">
                <h1>Register</h1>
                <p>Create an account to join game sessions</p>
            </div>
        </header>

        <main class="container">
            <section>
                <form class="card" @submit.prevent="submit">
                    <p>
                        <label for="name"><strong>Name</strong></label><br>
                        <input id="name" v-model="name" type="text" autocomplete="name" required>
                    </p>

                    <p>
                        <label for="email"><strong>Email</strong></label><br>
                        <input id="email" v-model="email" type="email" autocomplete="email" required>
                    </p>

                    <p>
                        <label for="password"><strong>Password</strong></label><br>
                        <input id="password" v-model="password" type="password" autocomplete="new-password"
                            minlength="6" required>
                    </p>

                    <p>
                        <label for="confirm"><strong>Confirm password</strong></label><br>
                        <input id="confirm" v-model="confirmPassword" type="password" autocomplete="new-password"
                            required>
                    </p>

                    <p v-if="error" class="error" role="alert">{{ error }}</p>

                    <div class="flex gap-sm">
                        <button type="submit" class="btn btn-primary" :disabled="loading">
                            {{ loading ? 'Creating account...' : 'Register' }}
                        </button>
                        <RouterLink :to="{ path: '/login', query: route.query }" class="btn btn-secondary">
                            I already have an account
                        </RouterLink>
                    </div>
                </form>
            </section>
        </main>
    </div>
</template>