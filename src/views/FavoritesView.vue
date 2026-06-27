<script setup>
import { storeToRefs } from 'pinia'
import { useFavoritesStore } from '@/stores/favorites'
import MovieCardVuetify from '@/components/MovieCardVuetify.vue'

const store = useFavoritesStore()
const { favorites } = storeToRefs(store)
</script>

<template>
  <section class="favorites-view">
    <v-container>
      <!-- Header -->
      <div class="favorites-header">
        <div>
          <p class="eyebrow">Tu selección</p>
          <h1 class="page-title">Mis Favoritos</h1>
          <p class="page-subtitle">Guardá películas para ver más tarde.</p>
        </div>

        <v-chip v-if="favorites.length" color="error" variant="flat" size="small" class="count-chip">
          {{ favorites.length }} {{ favorites.length === 1 ? 'película' : 'películas' }}
        </v-chip>
      </div>

      <div v-if="favorites.length === 0" class="empty-card">
        <div class="icon-circle">
          <v-icon size="70" color="error">mdi-heart-outline</v-icon>
        </div>

        <h2>Sin favoritos aún</h2>
        <p>Explorá el catálogo y guardá las películas que más te gusten.</p>

        <v-btn to="/" color="error" variant="flat" rounded="sm" size="large" class="explore-btn">
          Explorar películas
        </v-btn>
      </div>

      <!-- Grid -->
      <v-row v-else class="favorites-grid">
        <v-col
          v-for="movie in favorites"
          :key="movie.id"
          cols="6" sm="4" md="3" lg="2"
        >
          <MovieCardVuetify :movie="movie" />
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<style scoped>
.favorites-view {
  min-height: calc(100vh - 150px);
  padding: 56px 0 80px;
}

.favorites-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 42px;
}

.eyebrow {
  color: #e50914;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 0.75rem;
  font-weight: 800;
  margin-bottom: 8px;
}

.page-title {
  font-size: clamp(2.2rem, 5vw, 4rem);
  line-height: 1;
  font-weight: 900;
  color: #ffffff;
  text-shadow: 0 6px 24px rgba(0,0,0,.55);
}

.page-subtitle {
  margin-top: 10px;
  color: rgba(255,255,255,.62);
  font-size: 1rem;
}

.count-chip {
  font-weight: 700;
}

.empty-card {
  max-width: 560px;
  margin: 72px auto 0;
  padding: 48px 32px;
  text-align: center;
  border-radius: 22px;
  background: linear-gradient(180deg, #202020 0%, #171717 100%);
  border: 1px solid rgba(255,255,255,.08);
  box-shadow: 0 24px 70px rgba(0,0,0,.42);
}

.icon-circle {
  width: 124px;
  height: 124px;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(229, 9, 20, 0.10);
  border: 1px solid rgba(229, 9, 20, 0.25);
}

.empty-card h2 {
  color: #ffffff;
  font-size: 1.7rem;
  font-weight: 800;
  margin-bottom: 10px;
}

.empty-card p {
  color: rgba(255,255,255,.62);
  margin-bottom: 28px;
}

.explore-btn {
  font-weight: 800;
  letter-spacing: .08em;
}

.favorites-grid {
  animation: fadeIn .25s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 600px) {
  .favorites-view {
    padding: 36px 0 56px;
  }

  .favorites-header {
    align-items: flex-start;
    flex-direction: column;
    margin-bottom: 26px;
  }

  .empty-card {
    margin-top: 34px;
    padding: 38px 22px;
  }

  .icon-circle {
    width: 104px;
    height: 104px;
  }
}
</style>
