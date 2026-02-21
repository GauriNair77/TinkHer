import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import confetti from 'canvas-confetti'
import { submitReport } from '../api/client'
import { getTherapist, getConfession } from '../api/client'
import { ZONE_POLYGONS } from '../utils/zones'
import { recordVibe, getLevelInfo } from '../utils/gamification'
import { getExamStatus } from '../utils/examPanic'

const MOODS = [
  { value: 'happy',    emoji: '😄', label: 'Happy',    color: '#00FF7F', desc: 'Living my best life' },
  { value: 'bored',    emoji: '😑', label: 'Bored',    color: '#FFE500', desc: 'My soul has left' },
  { value: 'stressed', emoji: '😤', label: 'Stressed', color: '#FF6B35', desc: 'Send help. No really.' },
  { value: 'unsafe',   emoji: '😰', label: 'Unsafe',   color: '#B000FF', desc: 'Big yikes energy' },
]
const CROWDS = [
  { value: 'low',    emoji: '👤', label: 'Ghost Town' },
  { value: 'medium', emoji: '👥', label: 'Normal People' },
  { value: 'high',   emoji: '🫂', label: 'Sardine Can' },
]
const NOISES = [
  { value: 'quiet',  emoji: '🔇', label: 'Pin Drop' },
  { value: 'normal', emoji: '🔉', label: 'Bearable' },
  { value: 'loud',   emoji: '🔊', label: 'Ringing Ears' },
]

// rate-limit: 1 per minute via localStorage
function canSubmit() {
  const last = localStorage.getItem('auramap_last_submit')
  if (!last) return true
  return Date.now() - parseInt(last, 10) > 60000
}
function recordSubmit() {
  localStorage.setItem('auramap_last_submit', Date.now().toString())
}
function secondsUntilNext() {
  const last = parseInt(localStorage.getItem('auramap_last_submit') || '0', 10)
  return Math.max(0, Math.round((60000 - (Date.now() - last)) / 1000))
}

export default function SubmitModal({ open, onClose }) {
  const [mood, setMood]   = useState(null)
  const [crowd, setCrowd] = useState(null)
  const [noise, setNoise] = useState(null)
  const [zone, setZone]   = useState(ZONE_POLYGONS[0].id)
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [aiTherapist, setAiTherapist] = useState(null)
  const [aiConfession, setAiConfession] = useState(null)
  const [step, setStep] = useState('form') // 'form' | 'result'
  const [confetti, setConfetti] = useState([])
  const [pointsEarned, setPointsEarned] = useState(0)
  const [newBadges, setNewBadges] = useState([])
  const [challengeBonus, setChallengeBonus] = useState(0)
  const [justCompleted, setJustCompleted] = useState(false)

  useEffect(() => {
    if (!open) {
      setStep('form')
      setAiTherapist(null)
      setAiConfession(null)
      setJustCompleted(false)
      setChallengeBonus(0)
    }
    setCooldown(secondsUntilNext())
    const id = setInterval(() => setCooldown(secondsUntilNext()), 1000)
    return () => clearInterval(id)
  }, [open])

  const handleSubmit = async () => {
    if (!mood || !crowd || !noise) {
      toast.error('Pick your mood, crowd, AND noise level!', { icon: '🤔' })
      return
    }
    if (!canSubmit()) {
      toast.error(`Chill! Submit again in ${cooldown}s`, { icon: '⏱️' })
      return
    }
    setLoading(true)
    try {
      await submitReport({ mood, crowdDensity: crowd, noiseLevel: noise, zone })
      recordSubmit()

      // Gamification
      const examStatus = getExamStatus()
      const result = recordVibe({ zone, mood, isExamWeek: examStatus.panic })
      setPointsEarned(result.pointsEarned)
      setNewBadges(result.newBadges)
      setChallengeBonus(result.challengeBonus || 0)
      setJustCompleted(result.justCompleted || false)
      window.dispatchEvent(new Event('auramap:points'))

      // Canvas confetti 🎉
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.5 },
        colors: ['#FF2D78','#FFE500','#00FF7F','#00C8FF','#B000FF','#fff'] })

      // Legacy confetti squares
      setConfetti(Array.from({ length: 12 }, (_, i) => ({
        id: i,
        color: ['#FF2D78','#FFE500','#00FF7F','#00C8FF','#B000FF'][i % 5],
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 0.4}s`,
      })))
      setTimeout(() => setConfetti([]), 1000)

      toast.success('VIBE UPDATED! Campus thanks you 🙏', {
        icon: '✨',
        style: { border: '3px solid #1A1A1A', boxShadow: '4px 4px 0 #1A1A1A', fontWeight: 700 },
      })

      // Load AI reactions
      setStep('result')
      Promise.all([
        getTherapist({ mood, zone }),
        getConfession({ mood, zone }),
      ]).then(([t, c]) => {
        setAiTherapist(t.data.advice)
        setAiConfession(c.data.confession)
      }).catch(() => {})
    } catch (err) {
      if (err.response?.status === 429) {
        toast.error('Rate limit hit! Wait a minute, speed demon.', { icon: '🚦' })
      } else {
        toast.error('Server exploded. Try again.', { icon: '💥' })
      }
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 9999, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="bounce-in relative w-full max-w-md overflow-hidden"
        style={{ border: '3px solid #1A1A1A', boxShadow: '8px 8px 0 #1A1A1A', background: '#FFFBF0' }}
      >
        {/* Confetti */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {confetti.map(c => (
            <div key={c.id} className="confetti-piece" style={{ background: c.color, left: c.left, top: '40%', animationDelay: c.delay }} />
          ))}
        </div>

        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-3"
          style={{ background: '#1A1A1A', borderBottom: '3px solid #1A1A1A' }}
        >
          <div>
            <div className="font-black text-white text-lg uppercase tracking-tight">
              {step === 'form' ? '✦ DROP YOUR VIBE' : '🤖 AI RESPONSE'}
            </div>
            <div className="text-xs font-bold" style={{ color: '#FFE500' }}>100% ANONYMOUS • lasts 24h</div>
          </div>
          <button
            onClick={onClose}
            className="font-black text-white text-xl hover:opacity-60"
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >✕</button>
        </div>

        {step === 'form' ? (
          <div className="p-5 space-y-5">
            {/* Mood */}
            <div>
              <label className="block font-black text-sm uppercase tracking-widest mb-2">YOUR MOOD 👇</label>
              <div className="grid grid-cols-2 gap-2">
                {MOODS.map(m => (
                  <button
                    key={m.value}
                    onClick={() => setMood(m.value)}
                    className="p-3 text-left transition-all"
                    style={{
                      border: `3px solid ${mood === m.value ? '#1A1A1A' : '#ccc'}`,
                      boxShadow: mood === m.value ? `4px 4px 0 #1A1A1A` : '2px 2px 0 #ccc',
                      background: mood === m.value ? m.color : 'white',
                      transform: mood === m.value ? 'translate(-1px,-1px)' : 'none',
                    }}
                  >
                    <div className="text-2xl">{m.emoji}</div>
                    <div className="font-black text-sm">{m.label}</div>
                    <div className="text-xs font-medium text-gray-500">{m.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Crowd + Noise */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-black text-sm uppercase tracking-widest mb-2">CROWD 👥</label>
                <div className="space-y-2">
                  {CROWDS.map(c => (
                    <button
                      key={c.value}
                      onClick={() => setCrowd(c.value)}
                      className="w-full py-2 px-3 flex items-center gap-2 font-bold text-sm"
                      style={{
                        border: `3px solid ${crowd === c.value ? '#1A1A1A' : '#ddd'}`,
                        boxShadow: crowd === c.value ? '3px 3px 0 #1A1A1A' : '2px 2px 0 #ddd',
                        background: crowd === c.value ? '#FFE500' : 'white',
                      }}
                    >
                      <span>{c.emoji}</span> {c.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-black text-sm uppercase tracking-widest mb-2">NOISE 🔊</label>
                <div className="space-y-2">
                  {NOISES.map(n => (
                    <button
                      key={n.value}
                      onClick={() => setNoise(n.value)}
                      className="w-full py-2 px-3 flex items-center gap-2 font-bold text-sm"
                      style={{
                        border: `3px solid ${noise === n.value ? '#1A1A1A' : '#ddd'}`,
                        boxShadow: noise === n.value ? '3px 3px 0 #1A1A1A' : '2px 2px 0 #ddd',
                        background: noise === n.value ? '#00C8FF' : 'white',
                      }}
                    >
                      <span>{n.emoji}</span> {n.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Zone */}
            <div>
              <label className="block font-black text-sm uppercase tracking-widest mb-2">LOCATION 📍</label>
              <div
                className="relative"
                style={{ border: '3px solid #1A1A1A', boxShadow: '3px 3px 0 #1A1A1A' }}
              >
                <select
                  value={zone}
                  onChange={e => setZone(e.target.value)}
                  className="w-full py-3 px-3 font-bold text-sm bg-white outline-none appearance-none"
                >
                  {ZONE_POLYGONS.map(z => (
                    <option key={z.id} value={z.id}>{z.label} — {z.description}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-black">▼</div>
              </div>
            </div>

            {/* Submit */}
            {cooldown > 0 ? (
              <div
                className="w-full py-3 text-center font-black uppercase text-sm"
                style={{ border: '3px solid #1A1A1A', background: '#eee', color: '#888' }}
              >
                ⏱️ RECHARGE IN {cooldown}s
              </div>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-3 font-black uppercase text-sm neo-btn neo-btn-pink"
                style={{ justifyContent: 'center', fontSize: '0.95rem' }}
              >
                {loading ? '⏳ SUBMITTING...' : '🚀 SUBMIT VIBE'}
              </button>
            )}
          </div>
        ) : (
          /* Result screen */
          <div className="p-5 space-y-4">
            <div
              className="text-center py-4"
              style={{ border: '3px solid #1A1A1A', background: '#00FF7F', boxShadow: '4px 4px 0 #1A1A1A' }}
            >
              <div className="text-4xl">✨</div>
              <div className="font-black text-xl">VIBE SUBMITTED!</div>
              <div className="font-bold text-sm">Your emotional data is now live on the map</div>
            </div>

            {/* Points earned card */}
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1, border: '3px solid #1A1A1A', background: '#FFE500', boxShadow: '4px 4px 0 #1A1A1A', padding: '12px', textAlign: 'center' }}>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 28, lineHeight: 1 }}>+{pointsEarned}</div>
                <div style={{ fontFamily: 'Space Mono, monospace', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', marginTop: 2 }}>⚡ Points Earned</div>
              </div>
              {newBadges.length > 0 && (
                <div style={{ flex: 1, border: '3px solid #1A1A1A', background: '#B000FF', color: '#fff', boxShadow: '4px 4px 0 #FFE500', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: 22 }}>�️</div>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11 }}>NEW BADGE{newBadges.length > 1 ? 'S' : ''}!</div>
                  {newBadges.map(id => <div key={id} style={{ fontFamily: 'Space Mono, monospace', fontSize: 9, fontWeight: 700, marginTop: 2 }}>{id.replace(/_/g,' ').toUpperCase()}</div>)}
                </div>
              )}
            </div>

            {/* Challenge completion banner */}
            {justCompleted && (
              <div style={{
                border: '3px solid #1A1A1A', background: '#00FF7F',
                boxShadow: '4px 4px 0 #1A1A1A', padding: '10px 14px',
                display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <span style={{ fontSize: 24 }}>⚡</span>
                <div>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 13 }}>
                    DAILY CHALLENGE COMPLETE!
                  </div>
                  <div style={{ fontFamily: 'Space Mono, monospace', fontSize: 10, fontWeight: 700 }}>
                    +{challengeBonus} bonus XP earned!
                  </div>
                </div>
              </div>
            )}

            {aiTherapist ? (
              <div style={{ border: '3px solid #1A1A1A', background: '#FFE500', boxShadow: '4px 4px 0 #1A1A1A', padding: '14px' }}>
                <div className="font-black text-sm uppercase mb-2">🧠 DR. AURABOT SAYS:</div>
                <div className="font-semibold text-sm">{aiTherapist}</div>
              </div>
            ) : (
              <div className="font-bold text-sm text-center text-gray-400 py-2">
                ⏳ AI therapist is processing your emotional damage...
              </div>
            )}

            {aiConfession && (
              <div style={{ border: '3px solid #1A1A1A', background: '#e8f0ff', boxShadow: '4px 4px 0 #1A1A1A', padding: '14px' }}>
                <div className="font-black text-sm uppercase mb-2">📝 ANONYMOUS CONFESSION GENERATED:</div>
                <div className="font-semibold text-sm italic">"{aiConfession}"</div>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full neo-btn neo-btn-dark"
              style={{ justifyContent: 'center' }}
            >
              BACK TO MAP →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
