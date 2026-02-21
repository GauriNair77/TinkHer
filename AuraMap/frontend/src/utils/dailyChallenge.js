// ── AuraMap Daily Challenge Engine ──────────────────────────────────────────
// Challenges rotate daily (seeded from the date so everyone sees the same one)
// All progress stored in localStorage

const KEY_DC = 'auramap_daily_challenge'

const CHALLENGE_POOL = [
  { id: 'stress_check',   title: 'Stress Inspector',    desc: 'Submit 2 stressed vibes today',      target: 2, type: 'mood',     mood: 'stressed',  reward: 30, emoji: '😰' },
  { id: 'happy_spreader', title: 'Happiness Dealer',    desc: 'Submit 3 happy vibes',                target: 3, type: 'mood',     mood: 'happy',     reward: 35, emoji: '😊' },
  { id: 'zone_hopper',    title: 'Zone Hopper',         desc: 'Report from 3 different zones',       target: 3, type: 'zones',                       reward: 40, emoji: '🗺️' },
  { id: 'night_shift',    title: 'Night Shift',         desc: 'Submit a vibe after 10 PM',           target: 1, type: 'night',                       reward: 45, emoji: '🌙' },
  { id: 'cafeteria_spy',  title: 'Cafeteria Spy',       desc: 'Report from Cafeteria 2 times',       target: 2, type: 'zone_specific', zone: 'Cafeteria', reward: 25, emoji: '🍛' },
  { id: 'library_ghost',  title: 'Library Ghost',       desc: 'Report from Library during study hours',target:1, type: 'zone_specific', zone: 'Library', reward: 20, emoji: '📚' },
  { id: 'confession_box', title: 'Anonymous Confessor', desc: 'Drop 2 anonymous comments',           target: 2, type: 'comments',                    reward: 30, emoji: '🙊' },
  { id: 'vibe_machine',   title: 'Vibe Machine',        desc: 'Submit 4 vibes in one day',           target: 4, type: 'vibes',                       reward: 50, emoji: '⚡' },
  { id: 'hostel_rep',     title: 'Hostel Reporter',     desc: 'Report from Hostel',                  target: 1, type: 'zone_specific', zone: 'Hostel', reward: 20, emoji: '🛏️' },
  { id: 'bored_squad',    title: 'Bored Gang',          desc: 'Submit bored mood 3 times',           target: 3, type: 'mood',     mood: 'bored',     reward: 25, emoji: '😑' },
  { id: 'all_zones',      title: 'Campus Explorer',     desc: 'Submit from all 5 zones today',       target: 5, type: 'zones',                       reward: 80, emoji: '🏫' },
  { id: 'triple_stress',  title: 'Chaos Agent',         desc: 'Submit 3 vibes in under 1 hour',      target: 3, type: 'vibes',                       reward: 55, emoji: '🔥' },
  { id: 'safety_check',   title: 'Safety Checker',      desc: 'Report an unsafe zone',               target: 1, type: 'mood',     mood: 'unsafe',    reward: 25, emoji: '⚠️' },
  { id: 'early_bird',     title: 'Early Bird',          desc: 'Submit a vibe before 8 AM',           target: 1, type: 'early',                       reward: 40, emoji: '🌅' },
]

// Deterministic index from date — everyone sees same challenge each day
function todayIndex() {
  const d = new Date()
  const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
  return seed % CHALLENGE_POOL.length
}

export function getTodayChallenge() {
  return CHALLENGE_POOL[todayIndex()]
}

function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY_DC))
    if (!raw) return null
    // Invalidate if stored for a different day
    const today = new Date().toDateString()
    if (raw.date !== today) return null
    return raw
  } catch { return null }
}

function saveProgress(data) {
  try { localStorage.setItem(KEY_DC, JSON.stringify(data)) } catch {}
}

export function getChallengeProgress() {
  const today = new Date().toDateString()
  const challenge = getTodayChallenge()
  const stored = loadProgress()
  if (stored && stored.challengeId === challenge.id) {
    return { challenge, progress: stored.progress, completed: stored.completed }
  }
  return { challenge, progress: 0, completed: false }
}

// Returns { bonus, justCompleted } — call after a vibe/comment submit
export function recordChallengeProgress({ mood, zone, hour, type = 'vibe' }) {
  const today = new Date().toDateString()
  const challenge = getTodayChallenge()
  const prev = getChallengeProgress()

  if (prev.completed) return { bonus: 0, justCompleted: false }

  let increment = 0

  if (challenge.type === 'mood' && type === 'vibe' && mood === challenge.mood) increment = 1
  if (challenge.type === 'vibes' && type === 'vibe') increment = 1
  if (challenge.type === 'zone_specific' && type === 'vibe' && zone === challenge.zone) increment = 1
  if (challenge.type === 'night' && type === 'vibe' && hour >= 22) increment = 1
  if (challenge.type === 'early' && type === 'vibe' && hour < 8) increment = 1
  if (challenge.type === 'comments' && type === 'comment') increment = 1
  if (challenge.type === 'zones' && type === 'vibe') increment = 1 // caller handles dedup

  const newProgress = Math.min(prev.progress + increment, challenge.target)
  const justCompleted = newProgress >= challenge.target && !prev.completed

  saveProgress({
    date:        today,
    challengeId: challenge.id,
    progress:    newProgress,
    completed:   justCompleted || prev.completed,
  })

  return { bonus: justCompleted ? challenge.reward : 0, justCompleted }
}
