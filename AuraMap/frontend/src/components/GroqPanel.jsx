import { useState, useEffect } from 'react'
import { getHoroscope, getTherapist, roastZone } from '../api/client'
import { ZONE_POLYGONS } from '../utils/zones'
import { MOOD_CONFIG } from '../utils/moodColors'

const TABS = ['🔮 HOROSCOPE', '🧠 THERAPIST', '🎯 ROAST']

const ZONE_META = {
  'Library':       { icon: '📚', bg: '#00C8FF', label: 'LIBRARY'        },
  'Cafeteria':     { icon: '🍜', bg: '#FF8C00', label: 'CAFETERIA'      },
  'Sports Ground': { icon: '⚽', bg: '#00FF7F', label: 'SPORTS GROUND'  },
  'Hostel':        { icon: '🛏️', bg: '#B000FF', label: 'HOSTEL',  text: '#fff' },
  'Main Building': { icon: '🏛️', bg: '#FF2D78', label: 'MAIN BUILDING', text: '#fff' },
}

export default function GroqPanel({ zones = [] }) {
  const [activeTab, setActiveTab] = useState(0)
  const [horoscope, setHoroscope] = useState(null)
  const [horoLoading, setHoroLoading] = useState(false)

  const [therapistMood, setTherapistMood] = useState('stressed')
  const [therapistZone, setTherapistZone] = useState(ZONE_POLYGONS[0].id)
  const [therapistReply, setTherapistReply] = useState(null)
  const [therapistLoading, setTherapistLoading] = useState(false)

  const [roastTarget, setRoastTarget] = useState(null)
  const [roastText, setRoastText] = useState(null)
  const [roastLoading, setRoastLoading] = useState(false)

  // Load horoscope on tab switch
  useEffect(() => {
    if (activeTab === 0 && !horoscope) loadHoroscope()
  }, [activeTab]) // eslint-disable-line

  const loadHoroscope = async () => {
    setHoroLoading(true)
    setHoroscope(null)
    try {
      const { data } = await getHoroscope()
      setHoroscope(data.horoscope)
    } catch {
      setHoroscope({ raw: 'The stars have gone offline. Contact Mercury. 🪐' })
    } finally {
      setHoroLoading(false)
    }
  }

  const askTherapist = async () => {
    setTherapistLoading(true)
    setTherapistReply(null)
    try {
      const { data } = await getTherapist({ mood: therapistMood, zone: therapistZone })
      setTherapistReply(data.advice)
    } catch {
      setTherapistReply('I\'m overwhelmed. Have you tried turning the campus off and on again?')
    } finally {
      setTherapistLoading(false)
    }
  }

  const handleRoast = async (zone) => {
    setRoastTarget(zone.id)
    setRoastText(null)
    setRoastLoading(true)
    try {
      const { data } = await roastZone({
        zone: zone.id,
        dominantMood: zone.dominantMood || 'bored',
        stressScore: zone.stressScore || 0.3,
        reportCount: zone.reportCount || 5,
        dominantCrowd: zone.dominantCrowd || 'medium',
      })
      setRoastText(data.roast)
    } catch {
      setRoastText('The AI took one look at this zone and refused. That says everything. 💀')
    } finally {
      setRoastLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full" style={{ background: '#FFFBF0' }}>
      {/* Tab bar */}
      <div className="flex" style={{ borderBottom: '3px solid #1A1A1A' }}>
        {TABS.map((tab, i) => (
          <button
            key={i}
            onClick={() => setActiveTab(i)}
            className="flex-1 py-2.5 font-black text-xs uppercase tracking-wider cursor-pointer"
            style={{
              border: 'none',
              borderRight: i < TABS.length - 1 ? '3px solid #1A1A1A' : 'none',
              background: activeTab === i ? '#FFE500' : '#F5F5F5',
              color: '#1A1A1A',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">

        {/* ── Horoscope Tab ─────────────────────────────────────────────────── */}
        {activeTab === 0 && (
          <>
            <div className="flex items-center justify-between">
              <div className="font-black text-sm uppercase">CAMPUS HOROSCOPE ✨</div>
              <button onClick={loadHoroscope} className="neo-btn neo-btn-purple" style={{ padding: '5px 12px', fontSize: '0.7rem' }}>
                🔄 REFRESH
              </button>
            </div>
            {horoLoading && (
              <div className="py-8 text-center font-bold text-gray-500 animate-pulse">
                Consulting the campus stars... 🌟
              </div>
            )}
            {horoscope && (
              <div className="space-y-2">
                {horoscope.raw ? (
                  <div style={{ border: '3px solid #1A1A1A', background: '#B000FF', boxShadow: '4px 4px 0 #1A1A1A', padding: '14px', color: 'white' }}>
                    <p className="font-semibold text-sm">{horoscope.raw}</p>
                  </div>
                ) : (
                  Object.entries(horoscope).map(([zone, prediction]) => {
                    const meta = ZONE_META[zone] || { icon: '🌟', bg: '#FFE500', label: zone.toUpperCase() }
                    const textColor = meta.text || '#1A1A1A'
                    return (
                      <div
                        key={zone}
                        style={{
                          border: '3px solid #1A1A1A',
                          boxShadow: '4px 4px 0 #1A1A1A',
                          background: 'white',
                          overflow: 'hidden',
                        }}
                      >
                        {/* Zone header strip */}
                        <div style={{
                          background: meta.bg,
                          borderBottom: '3px solid #1A1A1A',
                          padding: '8px 12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}>
                          <span style={{ fontSize: 22 }}>{meta.icon}</span>
                          <div>
                            <div style={{
                              fontFamily: "'Space Grotesk', sans-serif",
                              fontWeight: 900,
                              fontSize: 11,
                              letterSpacing: '0.08em',
                              color: textColor,
                              textTransform: 'uppercase',
                            }}>
                              {meta.label}
                            </div>
                            <div style={{ fontFamily: 'Space Mono, monospace', fontSize: 9, color: textColor, opacity: 0.75 }}>
                              TODAY&apos;S COSMIC FORECAST
                            </div>
                          </div>
                          <span style={{
                            marginLeft: 'auto', fontSize: 16, opacity: 0.7,
                          }}>✦</span>
                        </div>
                        {/* Prediction text */}
                        <div style={{ padding: '12px 14px' }}>
                          <p style={{
                            margin: 0,
                            fontFamily: "'Space Grotesk', sans-serif",
                            fontWeight: 600,
                            fontSize: 12.5,
                            lineHeight: 1.55,
                            color: '#1A1A1A',
                          }}>{prediction}</p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            )}
          </>
        )}

        {/* ── Therapist Tab ─────────────────────────────────────────────────── */}
        {activeTab === 1 && (
          <>
            <div className="font-black text-sm uppercase">DR. AURABOT — CAMPUS THERAPIST 🧠</div>
            <div
              className="p-4 text-center"
              style={{ border: '3px solid #1A1A1A', background: '#e8f5ff', boxShadow: '3px 3px 0 #1A1A1A' }}
            >
              <div className="text-3xl mb-2">🤖</div>
              <div className="font-black text-sm">NOT real therapy. Hilariously bad advice.</div>
            </div>

            <div>
              <label className="block font-black text-xs uppercase tracking-wider mb-2">I'M FEELING...</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(MOOD_CONFIG).map(([m, cfg]) => (
                  <button
                    key={m}
                    onClick={() => setTherapistMood(m)}
                    className="py-2 px-3 flex items-center gap-2 font-bold text-sm"
                    style={{
                      border: `3px solid ${therapistMood === m ? '#1A1A1A' : '#ddd'}`,
                      boxShadow: therapistMood === m ? '3px 3px 0 #1A1A1A' : '2px 2px 0 #ddd',
                      background: therapistMood === m ? cfg.color : 'white',
                    }}
                  >
                    {cfg.emoji} {cfg.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-black text-xs uppercase tracking-wider mb-2">AT...</label>
              <div className="relative" style={{ border: '3px solid #1A1A1A', boxShadow: '3px 3px 0 #1A1A1A' }}>
                <select
                  value={therapistZone}
                  onChange={e => setTherapistZone(e.target.value)}
                  className="w-full py-3 px-3 font-bold text-sm bg-white outline-none appearance-none"
                >
                  {ZONE_POLYGONS.map(z => <option key={z.id} value={z.id}>{z.label}</option>)}
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-black">▼</div>
              </div>
            </div>

            <button
              onClick={askTherapist}
              disabled={therapistLoading}
              className="w-full neo-btn neo-btn-blue"
              style={{ justifyContent: 'center' }}
            >
              {therapistLoading ? '⏳ PROCESSING ISSUES...' : '🛋️ GET THERAPY'}
            </button>

            {therapistReply && (
              <div
                className="bounce-in p-4"
                style={{ border: '3px solid #1A1A1A', background: '#FFE500', boxShadow: '4px 4px 0 #1A1A1A' }}
              >
                <div className="font-black text-xs uppercase tracking-wider mb-2">DR. AURABOT PRESCRIBES:</div>
                <p className="font-semibold text-sm leading-relaxed">{therapistReply}</p>
              </div>
            )}
          </>
        )}

        {/* ── Roast Tab ─────────────────────────────────────────────────────── */}
        {activeTab === 2 && (
          <>
            <div className="font-black text-sm uppercase">ZONE ROAST MACHINE 🎯</div>
            <div
              className="p-3 text-sm font-bold"
              style={{ border: '3px solid #1A1A1A', background: '#FF2D78', color: 'white', boxShadow: '3px 3px 0 #1A1A1A' }}
            >
              Click a zone below. AI will absolutely destroy it. 💀
            </div>

            <div className="space-y-2">
              {(zones.length ? zones : ZONE_POLYGONS).map(zone => {
                const moodCfg = MOOD_CONFIG[zone.dominantMood] || MOOD_CONFIG.bored
                const isTarget = roastTarget === zone.id
                return (
                  <div key={zone.id} style={{ border: '3px solid #1A1A1A', boxShadow: isTarget ? '4px 4px 0 #1A1A1A' : '2px 2px 0 #ccc', background: 'white' }}>
                    <button
                      onClick={() => handleRoast(zone)}
                      disabled={roastLoading && isTarget}
                      className="w-full flex items-center justify-between px-4 py-3"
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{moodCfg.emoji}</span>
                        <div className="text-left">
                          <div className="font-black text-sm">{zone.id}</div>
                          <div className="text-xs font-bold text-gray-500">{zone.dominantMood || 'bored'} • {zone.reportCount || 0} vibes</div>
                        </div>
                      </div>
                      <span className="neo-btn neo-btn-orange" style={{ padding: '4px 12px', fontSize: '0.7rem' }}>
                        {roastLoading && isTarget ? '⏳' : '🔥 ROAST'}
                      </span>
                    </button>
                    {isTarget && roastText && (
                      <div
                        className="bounce-in mx-3 mb-3 p-3"
                        style={{ background: '#FFE500', border: '2px solid #1A1A1A', fontSize: '0.82rem', fontWeight: 600, lineHeight: 1.5 }}
                      >
                        🤖 {roastText}
                      </div>
                    )}
                    {isTarget && roastLoading && (
                      <div className="mx-3 mb-3 py-2 text-center font-bold text-xs text-gray-500 animate-pulse">
                        AI loading its most devastating insults...
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
