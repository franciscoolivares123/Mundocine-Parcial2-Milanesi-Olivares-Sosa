<script setup>
import { ref, computed } from 'vue'
import { RouterView } from 'vue-router'
import { useFavoritesStore } from '@/stores/favorites'

const store = useFavoritesStore()
const favCount = computed(() => store.favorites.length)
const drawer = ref(false)
</script>

<template>
  <v-app theme="dark">

    <!-- NAVBAR -->
    <v-app-bar flat color="#000000" height="64">
      <template #prepend>
        <v-app-bar-nav-icon @click="drawer = !drawer" class="d-flex d-md-none" />
      </template>

      <v-app-bar-title>
        <router-link to="/" style="text-decoration:none">
          <p style="font-family:'Arial Black',sans-serif; font-size:1.6rem; color:#E50914; letter-spacing:0.04em;">
            MUNDO CINE
          </p>
        </router-link>
      </v-app-bar-title>

      <template #append>
        <div class="d-none d-md-flex align-center ga-6 mr-4">
          <router-link to="/" class="nav-link">Inicio</router-link>
          <router-link to="/favorites" class="nav-link">
            Favoritos
            <v-chip v-if="favCount > 0" color="error" size="x-small" class="ml-1">{{ favCount }}</v-chip>
          </router-link>
        </div>
      </template>
    </v-app-bar>

    <!-- MOBILE DRAWER -->
    <v-navigation-drawer v-model="drawer" temporary color="#1a1a1a">
      <v-list>
        <v-list-item
          prepend-icon="mdi-home"
          title="Inicio"
          to="/"
          @click="drawer = false"
        />
        <v-list-item
          prepend-icon="mdi-heart"
          :title="`Favoritos ${favCount > 0 ? '(' + favCount + ')' : ''}`"
          to="/favorites"
          @click="drawer = false"
        />
      </v-list>
    </v-navigation-drawer>

    <!-- MAIN CONTENT -->
    <v-main style="background:#141414;">
      <RouterView />
    </v-main>

    <!-- FOOTER -->
    <v-footer color="#000000" class="footer-app pa-6">
      <v-container class="text-center">
        <p class="text-caption text-medium-emphasis mb-1">
          Datos provistos por
          <a href="https://www.themoviedb.org" target="_blank" class="text-error">TMDB</a>
          · Mundo Cine 2026
        </p>
      </v-container>
    </v-footer>

  </v-app>
</template>

<style>
body { background: #141414 !important; }

.nav-link {
  text-decoration: none;
  color: #b3b3b3;
  font-size: 0.9rem;
  font-weight: 500;
  transition: color 0.2s;
}
.nav-link:hover,
.router-link-active.nav-link {
  color: #ffffff;
}
</style>
