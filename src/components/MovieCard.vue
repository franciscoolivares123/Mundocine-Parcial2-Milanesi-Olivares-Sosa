<template>
  <router-link :to="`/movie/${movie.id}`" class="card">
    <div class="card-poster">
      <img
        v-if="movie.poster_path"
        :src="`https://image.tmdb.org/t/p/w500${movie.poster_path}`"
        :alt="movie.title"
        loading="lazy"
      />
      <div v-else class="no-poster">
        <span>SIN PÓSTER</span>
      </div>
      <div class="card-overlay">
        <button
          class="fav-btn"
          :class="{ active: isFav }"
          @click.prevent="toggleFav"
          :aria-label="isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'"
        >
          {{ isFav ? '♥' : '♡' }}
        </button>
        <div class="rating" v-if="movie.vote_average">
          <span class="star">★</span>
          <span>{{ movie.vote_average.toFixed(1) }}</span>
        </div>
      </div>
    </div>
    <div class="card-info">
      <h3>{{ movie.title }}</h3>
      <p class="year">{{ movie.release_date?.slice(0, 4) || '—' }}</p>
    </div>
  </router-link>
</template>

<script setup>
import { computed } from 'vue'
import { useFavoritesStore } from '@/stores/favorites'
import '@/styles/MovieCard.css'

const props = defineProps({
  movie: { type: Object, required: true }
})

const store = useFavoritesStore()
const isFav = computed(() => store.isFavorite(props.movie.id))

function toggleFav() {
  store.toggleFavorite(props.movie)
}
</script>
