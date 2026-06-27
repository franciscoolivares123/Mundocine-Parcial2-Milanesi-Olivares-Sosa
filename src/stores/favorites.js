import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useFavoritesStore = defineStore('favorites', () => {
  const favorites = ref(JSON.parse(localStorage.getItem('cineapp_favorites') || '[]'))

  watch(favorites, (val) => {
    localStorage.setItem('cineapp_favorites', JSON.stringify(val))
  }, { deep: true })

  function isFavorite(id) {
    return favorites.value.some(m => m.id === id)
  }

  function toggleFavorite(movie) {
    const idx = favorites.value.findIndex(m => m.id === movie.id)
    if (idx === -1) {
      favorites.value.push(movie)
    } else {
      favorites.value.splice(idx, 1)
    }
  }

  function removeFavorite(id) {
    favorites.value = favorites.value.filter(m => m.id !== id)
  }

  return { favorites, isFavorite, toggleFavorite, removeFavorite }
})
