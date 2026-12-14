<script setup lang="ts">
import { useCurrentUser } from '@/composables/useCurrentUser'

const { currentUser } = useCurrentUser()

const sections = [
  {
    title: 'Game sessions',
    text: 'Members can host game nights, sign up for a seat and join a waiting list when a session is full. When someone cancels, the next person on the list moves up automatically.'
  },
  {
    title: 'Collections and shelves',
    text: 'Keep track of the games you own with a status, play count, rating and note. You can have at most three campaign games in progress and only rate a game after playing it. Sort your games onto shelves and make a shelf public to share it with other members.'
  },
  {
    title: 'Wishlist',
    text: 'Save the games you want to play or buy next, so you never lose track of a recommendation.'
  },
  {
    title: 'Lending',
    text: 'Lend your games to other members and borrow theirs, with requests and loans kept in one overview.'
  }
]
</script>

<template>
  <div class="about-page">
    <header>
      <div class="header-inner">
        <h1>About GameShelf</h1>
        <p>A home for our board game club</p>
      </div>
    </header>

    <main class="container">
      <section class="card intro-card">
        <h2>What is GameShelf?</h2>
        <p>
          GameShelf brings everything the club needs into one place: planning game nights,
          keeping track of who owns which games, and sharing them with other members.
        </p>
      </section>

      <section>
        <div class="section-title">
          <h2>Features</h2>
        </div>

        <div class="grid">
          <div v-for="section in sections" :key="section.title" class="card card-hover">
            <h3>{{ section.title }}</h3>
            <p>{{ section.text }}</p>
          </div>
        </div>
      </section>

      <section class="card">
        <h2>Members and committee</h2>
        <p>
          Every member can create sessions and manage their own signups. Hosts can edit or
          cancel the sessions they run, and the committee can manage and remove any session.
        </p>
      </section>

      <div class="flex gap-sm">
        <RouterLink to="/sessions" class="btn btn-primary">Browse sessions</RouterLink>
        <RouterLink v-if="!currentUser" to="/register" class="btn btn-secondary">
          Create an account
        </RouterLink>
      </div>
    </main>
  </div>
</template>

<style scoped>
.intro-card {
  margin-bottom: 2rem;
}
</style>