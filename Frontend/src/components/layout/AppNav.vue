<script setup lang="ts">
import { useAuth } from '../../composables/useAuth'

const { isLoggedIn, logout } = useAuth()
</script>

<template>
    <nav class="navigation" aria-label="Hoofdnavigatie">
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/about">About</RouterLink>
        <RouterLink to="/sessions">Game Sessions</RouterLink>
        <RouterLink v-if="isLoggedIn" to="/collection">Collection</RouterLink>
        <RouterLink to="/wishlist">Wishlist</RouterLink>
        <RouterLink to="/lending">Lending</RouterLink>
        <RouterLink v-if="!isLoggedIn" to="/login">Login</RouterLink>
        <a v-else href="#" @click.prevent="logout">Logout</a>
    </nav>
</template>