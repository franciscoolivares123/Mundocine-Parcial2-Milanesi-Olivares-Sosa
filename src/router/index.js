import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import MovieDetailView from '@/views/MovieDetailView.vue'
import FavoritesView from '@/views/FavoritesView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/movie/:id', name: 'movie', component: MovieDetailView },
    { path: '/favorites', name: 'favorites', component: FavoritesView }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
