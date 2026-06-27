<template>
  <div class="search-bar-wrapper">
    <div class="search-row">
      <div class="search-input-wrap">
        <span class="search-icon">🔍</span>
        <input
          v-model="localQuery"
          @input="onInput"
          @keyup.enter="onSearch"
          type="text"
          placeholder="Buscar películas..."
          class="search-input"
        />
        <button v-if="localQuery" class="clear-btn" @click="clearSearch">✕</button>
      </div>
      <button class="filter-toggle" @click="filtersOpen = !filtersOpen">
        Filtros {{ filtersOpen ? '▲' : '▼' }}
      </button>
    </div>

    <transition name="slide-up">
      <div class="filters-row" v-if="filtersOpen">
        <div class="filter-group">
          <label>Género</label>
          <select v-model="localGenre" @change="emitFilters">
            <option value="">Todos</option>
            <option v-for="g in genres" :key="g.id" :value="g.id">{{ g.name }}</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Clasificación (edad)</label>
          <select v-model="localCert" @change="emitFilters">
            <option value="">Todas</option>
            <option value="G">G – Apta para todo público</option>
            <option value="PG">PG – Guía parental sugerida</option>
            <option value="PG-13">PG-13 – Mayores de 13</option>
            <option value="R">R – Restringida</option>
            <option value="NC-17">NC-17 – Solo adultos</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Puntaje mínimo</label>
          <select v-model="localRating" @change="emitFilters">
            <option value="">Cualquiera</option>
            <option value="5">5+</option>
            <option value="6">6+</option>
            <option value="7">7+</option>
            <option value="8">8+</option>
          </select>
        </div>
        <button class="reset-btn" @click="resetFilters">Limpiar filtros</button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import '@/styles/SearchBar.css'

const props = defineProps({
  genres: { type: Array, default: () => [] },
  modelValue: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'search', 'filter-change'])

const localQuery = ref(props.modelValue)
const localGenre = ref('')
const localCert = ref('')
const localRating = ref('')
const filtersOpen = ref(false)

let debounceTimer = null
function onInput() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    emit('update:modelValue', localQuery.value)
    emit('search', localQuery.value)
  }, 400)
}

function onSearch() {
  clearTimeout(debounceTimer)
  emit('update:modelValue', localQuery.value)
  emit('search', localQuery.value)
}

function clearSearch() {
  localQuery.value = ''
  emit('update:modelValue', '')
  emit('search', '')
}

function emitFilters() {
  emit('filter-change', {
    genre: localGenre.value,
    certification: localCert.value,
    minRating: localRating.value
  })
}

function resetFilters() {
  localGenre.value = ''
  localCert.value = ''
  localRating.value = ''
  emitFilters()
}

watch(() => props.modelValue, v => { localQuery.value = v })
</script>
