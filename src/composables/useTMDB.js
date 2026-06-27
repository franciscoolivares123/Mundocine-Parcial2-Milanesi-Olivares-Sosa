const API_KEY = 'a41a140d74b7f01bd38ad5ed7e5c08a2'
const BASE_URL = 'https://api.themoviedb.org/3'
const IMG_BASE = 'https://image.tmdb.org/t/p'

export const IMG_W500 = `${IMG_BASE}/w500`
export const IMG_W200 = `${IMG_BASE}/w200`
export const IMG_ORIGINAL = `${IMG_BASE}/original`

async function tmdbFetch(path, params = {}) {
  const url = new URL(`${BASE_URL}${path}`)
  url.searchParams.set('api_key', API_KEY)
  url.searchParams.set('language', 'es-ES')
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`)
  return res.json()
}

export function useTMDB() {
  async function getPopular(page = 1) {
    return tmdbFetch('/movie/popular', { page })
  }

  async function searchMovies(query, page = 1) {
    return tmdbFetch('/search/movie', { query, page })
  }

  async function getMovieDetail(id) {
    return tmdbFetch(`/movie/${id}`, { append_to_response: 'credits,videos' })
  }

  async function getGenres() {
    return tmdbFetch('/genre/movie/list')
  }

  async function discoverMovies(params = {}) {
    return tmdbFetch('/discover/movie', params)
  }

  return { getPopular, searchMovies, getMovieDetail, getGenres, discoverMovies }
}
