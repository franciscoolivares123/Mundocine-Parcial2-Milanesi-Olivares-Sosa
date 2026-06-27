<template>
  <div class="movie-grid">
    <MovieCard v-for="movie in movies" :key="movie.id" :movie="movie" />
  </div>
</template>

<script setup>
import MovieCard from './MovieCard.vue'
import '@/styles/MovieGrid.css'

defineProps({
  movies: { type: Array, required: true }
})
</script>
