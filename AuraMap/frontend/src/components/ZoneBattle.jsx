import { useState, useEffect } from 'react'

const ZONES  = ['Library', 'Cafeteria', 'Sports Ground', 'Hostel', 'Main Building']
const EMOJIS = { Library: '📚', Cafeteria: '🍜', 'Sports Ground': '⚽', Hostel: '🛏️', 'Main Building': '🏛️' }
const COLORS = ['#FF2D78', '#FFE500', '#00FF7F', '#00C8FF', '#B000FF']

function loadVotes() {
  try { return JSON.parse(localStorage.getItem('auramap_battle') || '{}') }
  catch { return {} }
}
function saveVotes(v) { localStorage.setItem('auramap_battle', JSON.stringify(v)) }

export default function ZoneBattle() {
  const [votes, setVotes] = useState(loadVotes)
  const [userVote, setUserVote] = useState(() => localStorage.getItem('auramap_battle_user') || null)
  const [flash, setFlash] = useState(null)

  const total = Object.values(votes).reduce((a, b) => a + b, 0) || 1

  function castVote(zone) {
    if (userVote) return
    const next = { ...votes, [zone]: (votes[zone] || 0) + 1 }
    setVotes(next)
    saveVotes(next)
    setUserVote(zone)
    localStorage.setItem('auramap_battle_user', zone)
    setFlash(zone)
    setTimeout(() => setFlash(null), 1500)
  }

  // Sort zones by votes desc
  const sorted = [...ZONES].sort((a, b) => (votes[b] || 0) - (votes[a] || 0))

  return (
    <div style={{ border: '3px solid #1A1A1A', boxShadow: '4px 4px 0 #1A1A1A', background: '#1A1A1A', overflow: 'hidden' }}>
      {/* Title */}
      <div style={{
        padding: '10px 14px', background: '#FF2D78', borderBottom: '3px solid #1A1A1A',
        fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900,
        fontSize: 13, color: '#fff', letterSpacing: '-0.3px',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        ⚔️ ZONE BATTLE — CHAOS EDITION
        <span style={{ marginLeft: 'auto', fontSize: 10, fontFamily: 'Space Mono, monospace', background: '#1A1A1A', padding: '2px 6px', color: '#FF2D78' }}>
          {total} VOTES
        </span>
      </div>

      <div style={{ padding: '10px' }}>
        {userVote ? (
          <div style={{ fontSize: 11, fontFamily: 'Space Mono, monospace', color: '#FFE500', marginBottom: 6, fontWeight: 700 }}>
            ✅ You voted for {userVote} — now watch the chaos unfold
          </div>
        ) : (
          <div style={{ fontSize: 11, fontFamily: 'Space Mono, monospace', color: '#888', marginBottom: 6, fontWeight: 700 }}>
            👆 VOTE: Which zone is the most chaotic right now?
          </div>
        )}

        {sorted.map((zone, i) => {
          const v     = votes[zone] || 0
          const pct   = Math.round((v / total) * 100)
          const color = COLORS[ZONES.indexOf(zone) % COLORS.length]
          const isTop = i === 0 && v > 0
          return (
            <div
              key={zone}
              onClick={() => castVote(zone)}
              className={flash === zone ? 'rank-flash' : ''}
              style={{
                marginBottom: 7, cursor: userVote ? 'default' : 'pointer',
                border: `2px solid ${userVote === zone ? '#FFE500' : '#555'}`,
                background: userVote === zone ? '#2a2a2a' : '#111',
                overflow: 'hidden',
                transition: 'border-color .2s',
              }}
            >
              <div style={{ padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 14 }}>{EMOJIS[zone]}</span>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 12, color: '#fff', flex: 1 }}>
                  {isTop && <span style={{ background: '#FF2D78', color: '#fff', padding: '0 5px', fontSize: 9, marginRight: 5 }}>🔥 #1</span>}
                  {zone}
                </span>
                <span style={{ fontFamily: 'Space Mono, monospace', fontSize: 11, fontWeight: 700, color: color }}>
                  {v} ({pct}%)
                </span>
              </div>
              {/* Vote bar */}
              <div style={{ height: 4, background: '#333' }}>
                <div style={{
                  height: '100%', width: `${pct}%`,
                  background: color, transition: 'width .6s ease',
                }} />
              </div>
            </div>
          )
        })}

        {userVote && (
          <button
            onClick={() => {
              setVotes({})
              setUserVote(null)
              localStorage.removeItem('auramap_battle')
              localStorage.removeItem('auramap_battle_user')
            }}
            style={{
              width: '100%', marginTop: 4, background: 'none',
              border: '2px solid #555', color: '#888',
              fontFamily: 'Space Mono, monospace', fontSize: 10, fontWeight: 700,
              padding: '4px', cursor: 'pointer',
            }}
          >
            RESET VOTES
          </button>
        )}
      </div>
    </div>
  )
}
