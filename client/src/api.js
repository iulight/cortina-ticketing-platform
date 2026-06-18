import axios from 'axios'

const getServerBase = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL

  if (typeof window !== 'undefined' && window.location.hostname === 'tickets.build-time.net') {
    return 'https://tickets-api.build-time.net'
  }

  return 'http://localhost:3001'
}

export const SERVER_BASE = getServerBase()
export const CLIENT_BASE = import.meta.env.VITE_CLIENT_URL || window.location.origin

const API = axios.create({
  baseURL: `${SERVER_BASE}/api`
})

const SERVER_ASSET_PREFIXES = ['/posters/', '/seats/']
const DEMO_SEAT_ASSET_PATTERN = /^\/seats\/[A-Z]\d+\.(jpe?g|png|webp)$/i

export const assetUrl = (path) => {
  if (!path || path.startsWith('http')) return path

  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const assetBase = SERVER_ASSET_PREFIXES.some(prefix => normalizedPath.startsWith(prefix)) &&
    !DEMO_SEAT_ASSET_PATTERN.test(normalizedPath)
    ? SERVER_BASE
    : CLIENT_BASE

  return `${assetBase}${normalizedPath}`
}

export default API
