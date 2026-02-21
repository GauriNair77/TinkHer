// AuraMap – central API client
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
})

// ── Reports & Zones ──────────────────────────────────────────────────────────
export const submitReport = (data) => api.post('/report', data)
export const fetchZones   = ()     => api.get('/zones')
export const fetchAnalytics = ()   => api.get('/analytics')
export const fetchZoneNames = ()   => api.get('/zone-names')

// ── Comments Endpoints ──────────────────────────────────────────────────────
export const postComment   = (data) => api.post('/comments', data)
export const fetchComments = (zone) => api.get(`/comments${zone ? `?zone=${encodeURIComponent(zone)}` : ''}`)
export const likeComment   = (id)   => api.post(`/comments/${id}/like`)

// ── Leaderboard Endpoints ────────────────────────────────────────────────────
export const fetchLeaderboard = ()       => api.get('/leaderboard')
export const pushLeaderboard  = (data)   => api.post('/leaderboard', data)
export const fetchMyRank      = (id)     => api.get(`/leaderboard/${encodeURIComponent(id)}`)

// ── Groq AI Endpoints ────────────────────────────────────────────────────────
export const roastZone      = (zoneId, mood, stressLevel) => api.post('/groq/roast-zone', { zone: zoneId, mood, stressLevel })
export const getVibeSummary = (data) => api.post('/groq/vibe-summary', data)
export const getHoroscope   = ()     => api.get('/groq/horoscope')
export const getTherapist   = (data) => api.post('/groq/therapist', data)
export const getConfession  = (data) => api.post('/groq/confession', data)
export const getSurvivalGuide = (data) => api.post('/groq/survival-guide', data)
export const getCampusHeadline = ()  => api.get('/groq/campus-headline')

export default api
