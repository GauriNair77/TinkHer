// Mood → visual config mapping for neobrutalism + Mapbox

export const MOOD_CONFIG = {
  happy: {
    color: '#00FF7F',
    mapColor: '#00FF7F',
    emoji: '😄',
    label: 'Happy',
    bg: 'bg-[#00FF7F]',
    text: 'text-[#1A1A1A]',
    border: 'border-[#1A1A1A]',
    hex: '#00FF7F',
    intensity: 0.2,
    tailwind: '#00FF7F',
  },
  bored: {
    color: '#FFE500',
    mapColor: '#FFE500',
    emoji: '😑',
    label: 'Bored',
    bg: 'bg-[#FFE500]',
    text: 'text-[#1A1A1A]',
    border: 'border-[#1A1A1A]',
    hex: '#FFE500',
    intensity: 0.4,
    tailwind: '#FFE500',
  },
  stressed: {
    color: '#FF6B35',
    mapColor: '#FF6B35',
    emoji: '😤',
    label: 'Stressed',
    bg: 'bg-[#FF6B35]',
    text: 'text-white',
    border: 'border-[#1A1A1A]',
    hex: '#FF6B35',
    intensity: 0.8,
    tailwind: '#FF6B35',
  },
  unsafe: {
    color: '#B000FF',
    mapColor: '#B000FF',
    emoji: '😰',
    label: 'Unsafe',
    bg: 'bg-[#B000FF]',
    text: 'text-white',
    border: 'border-[#1A1A1A]',
    hex: '#B000FF',
    intensity: 1.0,
    tailwind: '#B000FF',
  },
}

export const CROWD_CONFIG = {
  low:    { emoji: '👤', label: 'Low',    color: '#00FF7F' },
  medium: { emoji: '👥', label: 'Medium', color: '#FFE500' },
  high:   { emoji: '👨‍👩‍👧‍👦', label: 'High',   color: '#FF6B35' },
}

export const NOISE_CONFIG = {
  quiet:  { emoji: '🔇', label: 'Quiet',  color: '#00C8FF' },
  normal: { emoji: '🔉', label: 'Normal', color: '#FFE500' },
  loud:   { emoji: '🔊', label: 'Loud',   color: '#FF6B35' },
}

export const CHAOS_LEVELS = [
  { min: 0,  max: 20, label: 'Zen Garden 🧘',         color: '#00FF7F', bg: '#00FF7F' },
  { min: 20, max: 40, label: 'Mildly Chaotic 🙃',     color: '#FFE500', bg: '#FFE500' },
  { min: 40, max: 60, label: 'Vibes Unstable ⚡',     color: '#FF6B35', bg: '#FF6B35' },
  { min: 60, max: 80, label: 'Full Exam Week 🔥',     color: '#FF2D78', bg: '#FF2D78' },
  { min: 80, max: 101, label: 'TOTAL ANARCHY 💀',     color: '#B000FF', bg: '#B000FF' },
]

export function getChaosLevel(stressPct) {
  return CHAOS_LEVELS.find(l => stressPct >= l.min && stressPct < l.max) || CHAOS_LEVELS[0]
}

// Capitalised-key alias used by AuraMap + CommentsPanel (matches backend enum)
export const MOOD_COLORS = {
  Happy:    { ...MOOD_CONFIG.happy,    hex: '#00FF7F', emoji: '😄' },
  Bored:    { ...MOOD_CONFIG.bored,    hex: '#FFE500', emoji: '😑' },
  Stressed: { ...MOOD_CONFIG.stressed, hex: '#FF6B35', emoji: '😤' },
  Unsafe:   { ...MOOD_CONFIG.unsafe,   hex: '#B000FF', emoji: '😰' },
  Neutral:  { hex: '#00C8FF', emoji: '😐' },
}

export function getMoodColor(mood) {
  return MOOD_CONFIG[mood]?.color || '#999'
}

export function getMoodEmoji(mood) {
  return MOOD_CONFIG[mood]?.emoji || '🤔'
}
