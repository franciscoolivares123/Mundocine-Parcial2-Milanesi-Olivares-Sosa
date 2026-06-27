<script setup>
import { computed } from 'vue'
import { useFavoritesStore } from '@/stores/favorites'

const props = defineProps({ movie: { type: Object, required: true } })
const store = useFavoritesStore()
const isFav = computed(() => store.isFavorite(props.movie.id))
function toggleFav() { store.toggleFavorite(props.movie) }
</script>

<template>
  <v-card
    :to="`/movie/${movie.id}`"
    color="#1f1f1f"
    rounded="sm"
    class="movie-card"
    elevation="0"
  >
    <!-- POSTER -->
    <v-img
      v-if="movie.poster_path"
      :src="`https://image.tmdb.org/t/p/w342${movie.poster_path}`"
      :alt="movie.title"
      aspect-ratio="0.667"
      cover
    >
      <!-- overlay on hover -->
      <div class="card-overlay d-flex flex-column justify-space-between pa-2">
        <!-- Top: rating + fav -->
        <div class="d-flex justify-space-between align-start">
          <v-chip
            v-if="movie.vote_average"
            color="black"
            variant="flat"
            size="x-small"
            class="rating-chip"
          >
            <v-icon start size="10" color="warning">mdi-star</v-icon>
            {{ movie.vote_average.toFixed(1) }}
          </v-chip>
          <v-btn
            :icon="isFav ? 'mdi-heart' : 'mdi-heart-outline'"
            :color="isFav ? 'error' : 'white'"
            variant="text"
            size="x-small"
            @click.prevent="toggleFav"
          />
        </div>

        <!-- Bottom: title + year -->
        <div class="card-info-hover pa-1">
          <p class="text-caption font-weight-bold text-white text-truncate">{{ movie.title }}</p>
          <p class="text-caption text-success">{{ movie.release_date?.slice(0,4) }}</p>
        </div>
      </div>
    </v-img>

    <!-- No poster fallback -->
    <div v-else class="no-poster d-flex align-center justify-center">
      <v-icon size="40" color="grey-darken-1">mdi-movie-off</v-icon>
    </div>

    <!-- Card bottom info -->
    <v-card-text class="pa-2">
      <p class="text-caption text-truncate text-medium-emphasis">{{ movie.title }}</p>
      <p class="text-caption text-disabled">{{ movie.release_date?.slice(0,4) || '—' }}</p>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.movie-card {
  transition: transform 0.2s ease;
  cursor: pointer;
}

.movie-card:hover {
  transform: scale(1.06);
  z-index: 2;
}

.card-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.1) 100%);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.movie-card:hover .card-overlay {
  opacity: 1;
}

.rating-chip {
  opacity: 0.9;
  backdrop-filter: blur(4px);
}

.card-info-hover {
  background: transparent;
}

.no-poster {
  aspect-ratio: 2/3;
  background: #2a2a2a;
}
</style>
