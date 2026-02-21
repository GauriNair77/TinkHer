// ── AuraMap Gamification Engine v2 ──────────────────────────────────────────
// Points, badges, streaks, leaderboard sync — localStorage + backend

import { pushLeaderboard } from '../api/client'
import { recordChallengeProgress } from './dailyChallenge'

const KEY_PROFILE = 'auramap_profile'

export const BADGES = {
  first_vibe:       { id: 'first_vibe',       emoji: '🌱', label: 'First Pulse',        desc: 'Submitted your very first vibe',                     points: 0   },
  five_vibes:       { id: 'five_vibes',        emoji: '🔥', label: 'Vibe Machine',       desc: 'Submitted 5 vibes',                                  points: 50  },
  ten_vibes:        { id: 'ten_vibes',         emoji: '💎', label: 'Campus Oracle',      desc: 'Submitted 10 vibes',                                 points: 100 },
  twenty_vibes:     { id: 'twenty_vibes',      emoji: '👑', label: 'Vibe Deity',         desc: 'Submitted 20 vibes — you live here',                 points: 200 },
  night_owl:        { id: 'night_owl',         emoji: '🦉', label: 'Night Owl',          desc: 'Submitted a vibe after midnight',                    points: 25  },
  early_bird:       { id: 'early_bird',        emoji: '🌅', label: 'Early Bird',         desc: 'Submitted a vibe before 7 AM',                       points: 25  },
  stress_reporter:  { id: 'stress_reporter',   emoji: '📰', label: 'Stress Reporter',    desc: 'Reported stressed mood 3 times',                     points: 30  },
  chill_master:     { id: 'chill_master',      emoji: '😎', label: 'Chill Master',       desc: 'Reported happy mood 3 times',                        points: 30  },
  unsafe_alert:     { id: 'unsafe_alert',      emoji: '⚠️',  label: 'Safety Guardian',   desc: 'Reported an unsafe zone — keeping campus safe',      points: 20  },
  zone_explorer:    { id: 'zone_explorer',     emoji: '🗺️',  label: 'Zone Explorer',     desc: 'Submitted from all 5 zones',                         points: 75  },
  exam_survivor:    { id: 'exam_survivor',     emoji: '📚', label: 'Exam Survivor',      desc: 'Submitted during KTU exam week — brave soul',        points: 50  },
  streak_3:         { id: 'streak_3',          emoji: '⚡', label: 'On Fire',            desc: '3-day submission streak',                            points: 60  },
  streak_7:         { id: 'streak_7',          emoji: '💥', label: 'Unbreakable',        desc: '7-day submission streak — absolute legend',          points: 150 },
  hostel_hero:      { id: 'hostel_hero',       emoji: '🛏️',  label: 'Hostel Hero',       desc: 'Submitted from Hostel 3+ times',                     points: 20  },
  confessional:     { id: 'confessional',      emoji: '🙊', label: 'Confessional',       desc: 'Dropped an anonymous comment',                       points: 15  },
  chatterbox:       { id: 'chatterbox',        emoji: '💬', label: 'Chatterbox',         desc: 'Posted 5 comments — certified campus gossip',        points: 40  },
  weekend_warrior:  { id: 'weekend_warrior',   emoji: '🎉', label: 'Weekend Warrior',    desc: 'Submitted on a Saturday or Sunday',                  points: 20  },
  chaos_prophet:    { id: 'chaos_prophet',     emoji: '🔮', label: 'Chaos Prophet',      desc: 'Reported from every zone in a single day',           points: 100 },
  daily_grinder:    { id: 'daily_grinder',     emoji: '⚙️',  label: 'Daily Grinder',     desc: 'Completed your first daily challenge',               points: 30  },
  challenge_master: { id: 'challenge_master',  emoji: '🏆', label: 'Challenge Master',   desc: 'Completed 5 daily challenges total',                 points: 100 },
}

export const POINT_VALUES = {
  submit_vibe:      10,
  submit_stressed:  5,
  submit_night:     15,
  submit_early:     10,
  submit_exam_week: 20,
  submit_weekend:   8,
  post_comment:     8,
  like_received:    3,
  daily_streak:     25,
}

// ── Levels ────────────────────────────────────────────────────────────────────
export const LEVELS = [
  { level: 1, title: 'Campus Ghost',        min: 0,    color: '#888888', bg: '#222222' },
  { level: 2, title: 'Vibe Apprentice',     min: 30,   color: '#00C8FF', bg: '#002740' },
  { level: 3, title: 'Stress Analyst',      min: 80,   color: '#00FF7F', bg: '#003320' },
  { level: 4, title: 'Chaos Correspondent', min: 180,  color: '#FFE500', bg: '#2A2400' },
  { level: 5, title: 'Campus Legend',       min: 350,  color: '#FF2D78', bg: '#38001A' },
  { level: 6, title: 'AuraMap God',         min: 600,  color: '#B000FF', bg: '#1E0033' },
  { level: 7, title: 'Sahrdaya Deity',      min: 1000, color: '#FF6B00', bg: '#2A0F00' },
]

// ── Storage helpers ───────────────────────────────────────────────────────────
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)) } catch {}
}

const ADJECTIVES = ['ChaosGoblin','NightOwl','CaffeineBot','StressedSoul','WiFiGhost','ExamZombie','MaggiKing','KTUSurvivor','LibraryGhost','AttendanceRisk','LabReport','CGPAChaser']
const DEPTS      = ['CSE','ECE','ME','CE','EEE','AIDS']
const BATCHES    = ['22','23','24','25']
function makeStudentId() {
  return `${ADJECTIVES[Math.random()*ADJECTIVES.length|0]}_${DEPTS[Math.random()*DEPTS.length|0]}${BATCHES[Math.random()*BATCHES.length|0]}`
}

export function getProfile() {
  const defaults = {
    studentId: makeStudentId(), points: 0, level: 1, badges: [],
    vibeCount: 0, stressCount: 0, happyCount: 0, unsafeCount: 0, boredCount: 0,
    zonesVisited: [], todayZones: [], todayZonesDate: null,
    hostelCount: 0, commentCount: 0, lastSubmit: null, streak: 0,
    totalLikes: 0, challengesCompleted: 0,
  }
  const stored = load(KEY_PROFILE, null)
  if (!stored) { save(KEY_PROFILE, defaults); return defaults }
  return { ...defaults, ...stored }
}

function saveProfile(p) { save(KEY_PROFILE, p) }

export function getLevelInfo(points) {
  let current = LEVELS[0], next = LEVELS[1]
  for (let i = 0; i < LEVELS.length; i++) {
    if (points >= LEVELS[i].min) { current = LEVELS[i]; next = LEVELS[i + 1] || null }
  }
  const progress = next ? Math.min(100, Math.round(((points - current.min) / (next.min - current.min)) * 100)) : 100
  return { ...current, next, progress }
}

// ── Backend leaderboard sync (debounced 1.2s, silent on failure) ─────────────
let _pushTimer = null
export function syncLeaderboard(profile) {
  clearTimeout(_pushTimer)
  _pushTimer = setTimeout(async () => {
    try {
      const info = getLevelInfo(profile.points)
      await pushLeaderboard({
        studentId: profile.studentId, points: profile.points,
        level: info.level, levelTitle: info.title,
        badgeCount: profile.badges.length, vibeCount: profile.vibeCount,
        streak: profile.streak, badges: profile.badges, zonesVisited: profile.zonesVisited,
      })
    } catch { /* offline or server down — best effort */ }
  }, 1200)
}

// ── Record vibe submission ────────────────────────────────────────────────────
export function recordVibe({ zone, mood, isExamWeek = false }) {
  const p   = getProfile()
  const now = new Date()
  const hour = now.getHours()
  const isNight   = hour >= 0 && hour < 5
  const isEarly   = hour < 7
  const isWeekend = now.getDay() === 0 || now.getDay() === 6
  const today     = now.toDateString()
  const newBadges = []
  let earned = POINT_VALUES.submit_vibe

  if (mood === 'stressed') { earned += POINT_VALUES.submit_stressed; p.stressCount++ }
  if (mood === 'happy')    { p.happyCount++ }
  if (mood === 'unsafe')   { p.unsafeCount++ }
  if (mood === 'bored')    { p.boredCount++ }
  if (isNight)    earned += POINT_VALUES.submit_night
  if (isEarly)    earned += POINT_VALUES.submit_early
  if (isWeekend)  earned += POINT_VALUES.submit_weekend
  if (isExamWeek) earned += POINT_VALUES.submit_exam_week

  // Streak logic
  if (p.lastSubmit) {
    const lastDay   = new Date(p.lastSubmit).toDateString()
    const yesterday = new Date(now - 86400000).toDateString()
    if (lastDay === yesterday) { p.streak++; if (p.streak >= 3) earned += POINT_VALUES.daily_streak }
    else if (lastDay !== today) { p.streak = 1 }
  } else { p.streak = 1 }
  p.lastSubmit = now.toISOString()
  p.vibeCount++
  p.points += earned

  if (!p.zonesVisited.includes(zone)) p.zonesVisited.push(zone)
  if (zone === 'Hostel') p.hostelCount++

  // Today zones (for chaos_prophet)
  if (p.todayZonesDate !== today) { p.todayZones = []; p.todayZonesDate = today }
  if (!p.todayZones.includes(zone)) p.todayZones.push(zone)

  // Badge helper
  const earn = id => { if (!p.badges.includes(id)) { newBadges.push(id); p.points += BADGES[id].points } }

  if (p.vibeCount === 1)          earn('first_vibe')
  if (p.vibeCount >= 5)           earn('five_vibes')
  if (p.vibeCount >= 10)          earn('ten_vibes')
  if (p.vibeCount >= 20)          earn('twenty_vibes')
  if (isNight)                    earn('night_owl')
  if (isEarly)                    earn('early_bird')
  if (isWeekend)                  earn('weekend_warrior')
  if (p.stressCount >= 3)         earn('stress_reporter')
  if (p.happyCount >= 3)          earn('chill_master')
  if (p.unsafeCount >= 1)         earn('unsafe_alert')
  if (p.zonesVisited.length >= 5) earn('zone_explorer')
  if (isExamWeek)                 earn('exam_survivor')
  if (p.streak >= 3)              earn('streak_3')
  if (p.streak >= 7)              earn('streak_7')
  if (p.hostelCount >= 3)         earn('hostel_hero')
  if (p.todayZones.length >= 5)   earn('chaos_prophet')

  p.badges.push(...newBadges)

  // Daily challenge
  const { bonus: challengeBonus, justCompleted } = recordChallengeProgress({ mood, zone, hour, type: 'vibe' })
  if (justCompleted) {
    earned += challengeBonus
    p.points += challengeBonus
    p.challengesCompleted = (p.challengesCompleted || 0) + 1
    earn('daily_grinder')
    if (p.challengesCompleted >= 5) earn('challenge_master')
    p.badges.push(...newBadges.filter(b => !p.badges.includes(b)))
  }

  p.level = getLevelInfo(p.points).level
  saveProfile(p)
  syncLeaderboard(p)

  return { pointsEarned: earned, newBadges, profile: p, justCompleted, challengeBonus: justCompleted ? challengeBonus : 0 }
}

// ── Record comment post ───────────────────────────────────────────────────────
export function recordComment() {
  const p = getProfile()
  p.points += POINT_VALUES.post_comment
  p.commentCount++
  const newBadges = []
  const earn = id => { if (!p.badges.includes(id)) { newBadges.push(id); p.points += BADGES[id].points } }
  earn('confessional')
  if (p.commentCount >= 5) earn('chatterbox')

  const { bonus: challengeBonus, justCompleted } = recordChallengeProgress({ type: 'comment' })
  if (justCompleted) {
    p.points += challengeBonus
    p.challengesCompleted = (p.challengesCompleted || 0) + 1
    earn('daily_grinder')
    if (p.challengesCompleted >= 5) earn('challenge_master')
  }

  p.badges.push(...newBadges)
  p.level = getLevelInfo(p.points).level
  saveProfile(p)
  syncLeaderboard(p)
  return { pointsEarned: POINT_VALUES.post_comment + (justCompleted ? challengeBonus : 0), newBadges, profile: p }
}

export function recordLikeReceived() {
  const p = getProfile()
  p.points += POINT_VALUES.like_received
  p.totalLikes = (p.totalLikes || 0) + 1
  saveProfile(p)
  syncLeaderboard(p)
}
