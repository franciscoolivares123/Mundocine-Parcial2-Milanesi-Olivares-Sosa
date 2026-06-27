<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTMDB } from '@/composables/useTMDB'
import { useFavoritesStore } from '@/stores/favorites'

const route = useRoute()
const { getMovieDetail } = useTMDB()
const store = useFavoritesStore()

const movie = ref(null)
const loading = ref(false)
const error = ref(null)

const isFav = computed(() => movie.value ? store.isFavorite(movie.value.id) : false)
const releaseYear = computed(() => movie.value?.release_date?.slice(0, 4))
const cast = computed(() => movie.value?.credits?.cast?.slice(0, 8) || [])
const trailer = computed(() => movie.value?.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube'))

function formatMoney(n) {
  return n ? '$' + n.toLocaleString('es-AR') : '—'
}

function toggleFav() {
  if (movie.value) store.toggleFavorite(movie.value)
}

async function load(id) {
  loading.value = true
  error.value = null
  movie.value = null
  try {
    movie.value = await getMovieDetail(id)
  } catch {
    error.value = 'No se pudo cargar la película. Verificá tu API Key.'
  } finally {
    loading.value = false
  }
}

onMounted(() => load(route.params.id))
watch(() => route.params.id, id => { if (id) load(id) })
</script>

<template>
  <!-- LOADING -->
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height:80vh">
    <v-progress-circular indeterminate color="error" size="56" />
  </div>

  <!-- ERROR -->
  <v-container v-else-if="error" class="text-center py-16">
    <v-icon size="64" color="error" class="mb-4">mdi-alert-circle</v-icon>
    <p class="text-h6 text-error mb-4">{{ error }}</p>
    <v-btn to="/" color="error" variant="outlined">← Volver al inicio</v-btn>
  </v-container>

  <!-- MOVIE DETAIL -->
  <div v-else-if="movie">

    <!-- BACKDROP -->
    <div class="backdrop-section" :style="movie.backdrop_path
      ? `background: linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, #141414 100%), url('https://image.tmdb.org/t/p/original${movie.backdrop_path}') center/cover`
      : 'background: #141414'">
    </div>

    <!-- CONTENT -->
    <v-container class="content-section">
      <!-- Back button -->
      <v-btn
        variant="text"
        color="white"
        prepend-icon="mdi-arrow-left"
        class="mb-6"
        @click="$router.back()"
      >
        Volver
      </v-btn>

      <v-row>
        <!-- POSTER -->
        <v-col cols="12" sm="4" md="3">
          <v-img
            v-if="movie.poster_path"
            :src="`https://image.tmdb.org/t/p/w500${movie.poster_path}`"
            :alt="movie.title"
            aspect-ratio="0.667"
            cover
            rounded="sm"
            class="mb-4"
          />
          <div v-else class="no-poster-box d-flex align-center justify-center mb-4">
            <v-icon size="60" color="grey-darken-2">mdi-movie-off</v-icon>
          </div>

          <v-btn
            :color="isFav ? 'error' : 'white'"
            :variant="isFav ? 'flat' : 'outlined'"
            :prepend-icon="isFav ? 'mdi-heart' : 'mdi-heart-outline'"
            block
            rounded="sm"
            @click="toggleFav"
          >
            {{ isFav ? 'En favoritos' : 'Agregar a favoritos' }}
          </v-btn>
        </v-col>

        <!-- INFO -->
        <v-col cols="12" sm="8" md="9">
          <h1 class="movie-title mb-1">{{ movie.title }}</h1>
          <p v-if="movie.tagline" class="text-body-2 text-medium-emphasis font-italic mb-4">
            "{{ movie.tagline }}"
          </p>

          <!-- Chips -->
          <div class="d-flex flex-wrap ga-2 mb-5">
            <v-chip v-if="releaseYear" variant="outlined" size="small">
              <v-icon start size="14">mdi-calendar</v-icon>
              {{ releaseYear }}
            </v-chip>
            <v-chip v-if="movie.runtime" variant="outlined" size="small">
              <v-icon start size="14">mdi-clock-outline</v-icon>
              {{ movie.runtime }} min
            </v-chip>
            <v-chip v-if="movie.vote_average" color="warning" variant="flat" size="small">
              <v-icon start size="14">mdi-star</v-icon>
              {{ movie.vote_average.toFixed(1) }}
              <span class="text-caption ml-1">({{ movie.vote_count?.toLocaleString() }})</span>
            </v-chip>
            <v-chip v-if="movie.original_language" variant="outlined" size="small">
              {{ movie.original_language?.toUpperCase() }}
            </v-chip>
          </div>

          <!-- Genres -->
          <div v-if="movie.genres?.length" class="d-flex flex-wrap ga-2 mb-5">
            <v-chip
              v-for="g in movie.genres"
              :key="g.id"
              color="error"
              variant="tonal"
              size="small"
              rounded="sm"
            >
              {{ g.name }}
            </v-chip>
          </div>

          <!-- Overview -->
          <div v-if="movie.overview" class="mb-6">
            <h3 class="section-label mb-2">Sinopsis</h3>
            <p class="text-body-1" style="line-height:1.7; color:rgba(255,255,255,0.85);">
              {{ movie.overview }}
            </p>
          </div>

          <!-- Extra info -->
          <v-row class="mb-6">
            <v-col cols="6" sm="4" v-if="movie.budget">
              <p class="extra-label">Presupuesto</p>
              <p class="extra-value">{{ formatMoney(movie.budget) }}</p>
            </v-col>
            <v-col cols="6" sm="4" v-if="movie.revenue">
              <p class="extra-label">Recaudación</p>
              <p class="extra-value">{{ formatMoney(movie.revenue) }}</p>
            </v-col>
            <v-col cols="6" sm="4" v-if="movie.status">
              <p class="extra-label">Estado</p>
              <p class="extra-value">{{ movie.status }}</p>
            </v-col>
            <v-col cols="12" sm="6" v-if="movie.production_countries?.length">
              <p class="extra-label">País</p>
              <p class="extra-value">{{ movie.production_countries.map(c => c.name).join(', ') }}</p>
            </v-col>
          </v-row>

          <!-- Trailer -->
          <div v-if="trailer" class="mb-6">
            <h3 class="section-label mb-3">Tráiler</h3>
            <v-btn
              :href="`https://www.youtube.com/watch?v=${trailer.key}`"
              target="_blank"
              color="error"
              variant="flat"
              prepend-icon="mdi-youtube"
              rounded="sm"
            >
              Ver en YouTube
            </v-btn>
          </div>

          <!-- Cast -->
          <div v-if="cast.length">
            <h3 class="section-label mb-3">Reparto</h3>
            <v-row>
              <v-col
                v-for="person in cast"
                :key="person.id"
                cols="6" sm="4" md="3"
              >
                <v-card color="#1f1f1f" elevation="0" rounded="sm" class="cast-card">
                  <v-img
                    v-if="person.profile_path"
                    :src="`https://image.tmdb.org/t/p/w200${person.profile_path}`"
                    :alt="person.name"
                    aspect-ratio="0.75"
                    cover
                  />
                  <div v-else class="d-flex align-center justify-center" style="aspect-ratio:0.75;background:#2a2a2a">
                    <v-icon size="36" color="grey-darken-1">mdi-account</v-icon>
                  </div>
                  <v-card-text class="pa-2">
                    <p class="text-caption font-weight-bold text-truncate">{{ person.name }}</p>
                    <p class="text-caption text-disabled text-truncate">{{ person.character }}</p>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </div>

        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<style scoped>
.v-card:hover .v-img {
  transform: scale(1.05);
}

.cast-card {
  overflow: hidden;
  transition: transform 0.2s ease;
}

.cast-card:hover {
  transform: scale(1.05);
}

.cast-card:hover .v-img {
  transition: opacity 0.2s ease;
}

.backdrop-section {
  height: 420px;
  margin-top: -64px;
}

.content-section {
  margin-top: -220px;
  position: relative;
  z-index: 1;
}

.movie-title {
  font-size: clamp(1.8rem, 4vw, 3rem);
  font-weight: 900;
  color: white;
  line-height: 1.1;
}

.section-label {
  font-size: 1rem;
  font-weight: 700;
  color: white;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.extra-label {
  font-size: 0.72rem;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 2px;
}

.extra-value {
  font-size: 0.9rem;
  color: rgba(255,255,255,0.85);
  font-weight: 500;
}

.no-poster-box {
  aspect-ratio: 2/3;
  background: #2a2a2a;
  border-radius: 4px;
}
</style>
