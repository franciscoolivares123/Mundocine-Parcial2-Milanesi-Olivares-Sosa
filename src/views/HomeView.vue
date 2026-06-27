<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useTMDB } from '@/composables/useTMDB'
import { useFavoritesStore } from '@/stores/favorites'
import MovieCardVuetify from '@/components/MovieCardVuetify.vue'

const { getPopular, searchMovies, getGenres, discoverMovies } = useTMDB()
const store = useFavoritesStore()

const query = ref('')
const movies = ref([])
const genres = ref([])
const page = ref(1)
const totalPages = ref(1)
const totalResults = ref(0)
const loading = ref(false)
const error = ref(null)
const genreFilter = ref('')
const ratingFilter = ref('')
const showFilters = ref(false)

// --- SLIDER ---
const heroMovies = ref([])   // las 5 películas destacadas
const currentSlide = ref(0)  // índice del slide activo
let autoplayTimer = null

const currentHero = computed(() => heroMovies.value[currentSlide.value] || null)
const isCurrentFav = computed(() => currentHero.value && store.isFavorite(currentHero.value.id))

function nextSlide() {
  currentSlide.value = (currentSlide.value + 1) % heroMovies.value.length
}

function prevSlide() {
  currentSlide.value = (currentSlide.value - 1 + heroMovies.value.length) % heroMovies.value.length
}

function goToSlide(index) {
  currentSlide.value = index
  resetAutoplay()
}

function startAutoplay() {
  autoplayTimer = setInterval(nextSlide, 6000)
}

function resetAutoplay() {
  clearInterval(autoplayTimer)
  startAutoplay()
}

function toggleFavHero() {
  if (currentHero.value) store.toggleFavorite(currentHero.value)
}

// ---

const ratingOptions = [
  { title: 'Cualquiera', value: '' },
  { title: '5+', value: '5' },
  { title: '6+', value: '6' },
  { title: '7+', value: '7' },
  { title: '8+', value: '8' },
]

const sectionTitle = computed(() => {
  if (query.value.trim()) return `Resultados para "${query.value}"`
  if (genreFilter.value || ratingFilter.value) return 'Películas filtradas'
  return 'Populares ahora'
})

async function loadMovies() {
  loading.value = true
  error.value = null
  try {
    let data
    if (query.value.trim()) {
      data = await searchMovies(query.value, page.value)
    } else if (genreFilter.value || ratingFilter.value) {
      const params = { page: page.value, sort_by: 'popularity.desc' }
      if (genreFilter.value) params.with_genres = genreFilter.value
      if (ratingFilter.value) params['vote_average.gte'] = ratingFilter.value
      data = await discoverMovies(params)
    } else {
      data = await getPopular(page.value)
    }
    movies.value = data.results || []
    totalPages.value = data.total_pages || 1
    totalResults.value = data.total_results || 0

    // Tomar las primeras 5 películas con backdrop para el slider
    if (heroMovies.value.length === 0) {
      heroMovies.value = movies.value
        .filter(m => m.backdrop_path)
        .slice(0, 5)
    }
  } catch {
    error.value = 'No se pudo conectar con la API. Verificá tu API Key.'
    movies.value = []
  } finally {
    loading.value = false
  }
}

function onSearch() { page.value = 1; loadMovies() }
function onFilter() { page.value = 1; loadMovies() }
function clearFilters() { genreFilter.value = ''; ratingFilter.value = ''; onFilter() }
function changePage(p) { page.value = p; loadMovies(); window.scrollTo({ top: 0, behavior: 'smooth' }) }

onMounted(async () => {
  await loadMovies()
  startAutoplay()
  try { const d = await getGenres(); genres.value = d.genres || [] } catch {}
})

onUnmounted(() => clearInterval(autoplayTimer))
</script>

<template>

  <!-- ═══════════════════════════════════
       HERO SLIDER
  ═══════════════════════════════════ -->
  <div class="hero-wrapper">

    <!-- v-window es el componente de slides de Vuetify -->
    <v-window v-model="currentSlide" class="hero-window">
      <v-window-item
        v-for="(film, index) in heroMovies"
        :key="film.id"
        :value="index"
      >
        <!-- Fondo backdrop de cada slide -->
        <div
          class="hero-slide"
          :style="`background: linear-gradient(to right, rgba(0,0,0,0.92) 35%, rgba(0,0,0,0.35) 100%),
                   url('https://image.tmdb.org/t/p/original${film.backdrop_path}') center/cover no-repeat`"
        >
          <v-container class="hero-content">
            <v-row>
              <v-col cols="12" md="6" lg="5">

                <v-chip color="error" variant="flat" size="small" class="mb-4">
                  <v-icon start>mdi-fire</v-icon>
                  Destacada
                </v-chip>

                <h1 class="hero-title mb-3">{{ film.title }}</h1>

                <div class="d-flex align-center ga-3 mb-4">
                  <span class="text-warning font-weight-bold">
                    <v-icon size="small" color="warning">mdi-star</v-icon>
                    {{ film.vote_average?.toFixed(1) }}
                  </span>
                  <span class="text-medium-emphasis">{{ film.release_date?.slice(0,4) }}</span>
                </div>

                <p class="hero-overview mb-6">
                  {{ film.overview?.slice(0, 200) + (film.overview?.length > 200 ? '...' : '') }}
                </p>

                <div class="d-flex ga-3 flex-wrap">
                  <v-btn
                    :to="`/movie/${film.id}`"
                    color="white"
                    variant="flat"
                    size="large"
                    prepend-icon="mdi-play"
                    rounded="sm"
                  >
                    Ver detalles
                  </v-btn>
                  <v-btn
                    :color="store.isFavorite(film.id) ? 'error' : 'white'"
                    :variant="store.isFavorite(film.id) ? 'flat' : 'outlined'"
                    size="large"
                    :prepend-icon="store.isFavorite(film.id) ? 'mdi-heart' : 'mdi-heart-outline'"
                    rounded="sm"
                    @click="store.toggleFavorite(film)"
                  >
                    {{ store.isFavorite(film.id) ? 'En favoritos' : 'Mi lista' }}
                  </v-btn>
                </div>

              </v-col>
            </v-row>
          </v-container>
        </div>
      </v-window-item>
    </v-window>

    <!-- Botones anterior / siguiente -->
    <v-btn
      icon="mdi-chevron-left"
      variant="flat"
      color="black"
      class="slider-btn slider-btn--left"
      @click="prevSlide(); resetAutoplay()"
    />
    <v-btn
      icon="mdi-chevron-right"
      variant="flat"
      color="black"
      class="slider-btn slider-btn--right"
      @click="nextSlide(); resetAutoplay()"
    />

    <!-- Indicadores (dots) -->
    <div class="slider-dots">
      <button
        v-for="(film, index) in heroMovies"
        :key="film.id"
        class="dot"
        :class="{ 'dot--active': currentSlide === index }"
        @click="goToSlide(index)"
      />
    </div>

    <!-- Miniaturas de las 5 películas (abajo a la derecha) -->
    <div class="slider-thumbs d-none d-md-flex">
      <div
        v-for="(film, index) in heroMovies"
        :key="film.id"
        class="thumb"
        :class="{ 'thumb--active': currentSlide === index }"
        @click="goToSlide(index)"
      >
        <img
          :src="`https://image.tmdb.org/t/p/w185${film.poster_path}`"
          :alt="film.title"
        />
      </div>
    </div>

  </div>
  <!-- fin hero -->


  <!-- ═══════════════════════════════════
       BÚSQUEDA Y FILTROS
  ═══════════════════════════════════ -->
  <v-container class="mt-6">
    <v-row>
      <v-col cols="12" md="8">
        <v-text-field
          v-model="query"
          @keyup.enter="onSearch"
          @click:append-inner="onSearch"
          label="Buscar películas..."
          variant="outlined"
          density="comfortable"
          append-inner-icon="mdi-magnify"
          clearable
          @click:clear="() => { query = ''; onSearch() }"
          bg-color="#1f1f1f"
          hide-details
        />
      </v-col>
      <v-col cols="12" md="4" class="d-flex align-center ga-2">
        <v-btn
          :color="showFilters ? 'primary' : 'default'"
          :variant="showFilters ? 'flat' : 'outlined'"
          prepend-icon="mdi-tune"
          @click="showFilters = !showFilters"
          rounded="sm"
        >
          Filtros
        </v-btn>
        <v-btn v-if="genreFilter || ratingFilter" variant="text" color="error" @click="clearFilters" size="small">
          Limpiar
        </v-btn>
      </v-col>
    </v-row>

    <v-expand-transition>
      <v-row v-if="showFilters" class="mt-2">
        <v-col cols="12" sm="6" md="4">
          <v-select
            v-model="genreFilter"
            :items="[{ title: 'Todos los géneros', value: '' }, ...genres.map(g => ({ title: g.name, value: String(g.id) }))]"
            label="Género"
            variant="outlined"
            density="comfortable"
            bg-color="#1f1f1f"
            hide-details
            @update:model-value="onFilter"
          />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-select
            v-model="ratingFilter"
            :items="ratingOptions"
            label="Puntaje mínimo"
            variant="outlined"
            density="comfortable"
            bg-color="#1f1f1f"
            hide-details
            @update:model-value="onFilter"
          />
        </v-col>
      </v-row>
    </v-expand-transition>
  </v-container>


  <!-- ═══════════════════════════════════
       GRID DE PELÍCULAS
  ═══════════════════════════════════ -->
  <v-container class="mt-4 mb-2">
    <div class="d-flex align-center ga-3">
      <h2 class="section-title">{{ sectionTitle }}</h2>
      <span class="text-caption text-disabled">{{ totalResults.toLocaleString() }} resultados</span>
    </div>
  </v-container>

  <v-container v-if="loading" class="d-flex justify-center py-16">
    <v-progress-circular indeterminate color="error" size="48" />
  </v-container>

  <v-container v-else-if="error" class="py-12 text-center">
    <v-icon size="48" color="error" class="mb-3">mdi-alert-circle</v-icon>
    <p class="text-body-1 text-error">{{ error }}</p>
  </v-container>

  <v-container v-else-if="movies.length === 0" class="py-12 text-center">
    <v-icon size="64" color="grey-darken-1" class="mb-3">mdi-movie-search</v-icon>
    <p class="text-h6 text-medium-emphasis">No se encontraron películas</p>
  </v-container>

  <v-container v-else>
    <v-row>
      <v-col
        v-for="movie in movies"
        :key="movie.id"
        cols="6" sm="4" md="3" lg="2"
      >
        <MovieCardVuetify :movie="movie" />
      </v-col>
    </v-row>

    <div v-if="totalPages > 1" class="d-flex justify-center align-center ga-4 mt-8 mb-4">
      <v-btn variant="outlined" :disabled="page <= 1" @click="changePage(page - 1)" rounded="sm">
        <v-icon>mdi-chevron-left</v-icon> Anterior
      </v-btn>
      <span class="text-body-2 text-medium-emphasis">{{ page }} / {{ Math.min(totalPages, 500) }}</span>
      <v-btn variant="outlined" :disabled="page >= totalPages" @click="changePage(page + 1)" rounded="sm">
        Siguiente <v-icon>mdi-chevron-right</v-icon>
      </v-btn>
    </div>
  </v-container>

</template>

<style scoped>
/* ── HERO WRAPPER ── */
.hero-wrapper {
  position: relative;
}

/* ── SLIDES ── */
.hero-window {
  /* v-window necesita altura fija para mostrar los slides */
}

.hero-slide {
  min-height: 85vh;
  display: flex;
  align-items: center;
  padding-top: 64px; /* altura del navbar */
}

.hero-content {
  width: 100%;
  padding-top: 3rem;
  padding-bottom: 5rem;
}

.hero-title {
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 900;
  line-height: 1.05;
  color: white;
}

.hero-overview {
  color: rgba(255,255,255,0.8);
  font-size: 1rem;
  line-height: 1.6;
  max-width: 480px;
}

/* ── BOTONES PREV / NEXT ── */
.slider-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.slider-btn:hover {
  opacity: 1;
}

.slider-btn--left  { left: 1rem; }
.slider-btn--right { right: 1rem; }

/* ── DOTS ── */
.slider-dots {
  position: absolute;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 0.5rem;
  z-index: 10;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255,255,255,0.4);
  border: none;
  cursor: pointer;
  transition: all 0.3s;
  padding: 0;
}

.dot--active {
  background: white;
  width: 24px;
  border-radius: 4px;
}

/* ── MINIATURAS ── */
.slider-thumbs {
  position: absolute;
  bottom: 3rem;
  right: 3rem;
  display: flex;
  gap: 0.5rem;
  z-index: 10;
}

.thumb {
  width: 56px;
  height: 84px;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  opacity: 0.45;
  border: 2px solid transparent;
  transition: opacity 0.2s, border-color 0.2s;
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb:hover {
  opacity: 0.8;
}

.thumb--active {
  opacity: 1;
  border-color: white;
}

/* ── SECTION TITLE ── */
.section-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: white;
}
</style>
