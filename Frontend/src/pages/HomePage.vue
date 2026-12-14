<script setup lang="ts">
import { useCurrentUser } from '@/composables/useCurrentUser'

const { currentUser } = useCurrentUser()

const features = [
  {
    title: 'Game sessions',
    text: 'Find a game night, sign up for a seat or join the waiting list.',
    to: '/sessions',
    action: 'Browse sessions',
    requiresAuth: false
  },
  {
    title: 'Collection',
    text: 'Keep track of the games you own and organise them on shelves.',
    to: '/collection',
    action: 'View collection',
    requiresAuth: true
  },
  {
    title: 'Wishlist',
    text: 'Save the games you want to play or buy next.',
    to: '/wishlist',
    action: 'Open wishlist',
    requiresAuth: false
  },
  {
    title: 'Lending',
    text: 'Borrow games from other members and lend out your own.',
    to: '/lending',
    action: 'Go to lending',
    requiresAuth: false
  }
]
</script>

<template>
  <div class="home-page">
    <header>
      <div class="header-inner">
        <h1>GameShelf</h1>
        <p v-if="currentUser">Welcome back, {{ currentUser.name }}.</p>
        <p v-else>Your board game club, sessions and collection in one place.</p>
      </div>
    </header>

    <main class="container">
      <section v-if="!currentUser" class="card hero-card">
        <h2>Join the club</h2>
        <p>Create an account to sign up for sessions, host your own game nights and manage your collection.</p>

        <div class="flex gap-sm">
          <RouterLink to="/register" class="btn btn-primary">Create an account</RouterLink>
          <RouterLink to="/login" class="btn btn-secondary">Log in</RouterLink>
        </div>
      </section>

      <section>
        <div class="section-title">
          <h2>What you can do</h2>
        </div>

        <div class="grid">
          <div v-for="feature in features" :key="feature.to" class="card card-hover">
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.text }}</p>

            <RouterLink v-if="!feature.requiresAuth || currentUser" :to="feature.to" class="btn btn-secondary">
              {{ feature.action }}
            </RouterLink>

            <RouterLink v-else :to="{ path: '/login', query: { redirect: feature.to } }" class="btn btn-secondary">
              Log in to view
            </RouterLink>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.hero-card {
  margin-bottom: 2rem;
}
</style>