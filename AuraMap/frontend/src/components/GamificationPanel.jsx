import { useState, useEffect, useCallback } from 'react'
import { getProfile, getLevelInfo, BADGES, LEVELS } from '../utils/gamification'
import { getChallengeProgress, getTodayChallenge } from '../utils/dailyChallenge'
import { fetchLeaderboard } from '../api/client'

const S = {
  mono:  { fontFamily: 'Space Mono, monospace', fontWeight: 700 },
  bold:  { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900 },
  border:'3px solid #1A1A1A',
}

const MEDAL = ['🥇','🥈','🥉']
const RANK_COLORS = ['#FFD700','#C0C0C0','#CD7F32']

// ──────────────────────────────────────────────────────────────────────────────
export default function GamificationPanel() {
  const [tab, setTab]           = useState('profile')  // 'profile' | 'board' | 'daily'
  const [profile, setProfile]   = useState(null)
  const [levelUp, setLevelUp]   = useState(false)
  const [prevLevel, setPrevLevel] = useState(null)

  const refresh = useCallback(() => {
    const p = getProfile()
    setProfile(prev => {
      if (prev && getLevelInfo(p.points).level > getLevelInfo(prev.points).level) {
        setLevelUp(true)
        setTimeout(() => setLevelUp(false), 3000)
      }
      return p
    })
  }, [])

  useEffect(() => {
    setProfile(getProfile())
    window.addEventListener('auramap:points', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('auramap:points', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [refresh])

  if (!profile) return (
    <div style={{ padding: 24, ...S.mono, fontSize: 12, color: '#888', textAlign: 'center' }}>
      Loading your profile...
    </div>
  )

  const info = getLevelInfo(profile.points)

  const TABS = [
    { key: 'profile', label: '👤 ME'        },
    { key: 'board',   label: '🏆 BOARD'     },
    { key: 'daily',   label: '⚡ DAILY XP'  },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#FFFBF0', overflow: 'hidden' }}>

      {/* Level-up overlay */}
      {levelUp && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 9998,
          background: 'rgba(26,26,26,0.92)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 12, animation: 'fadeIn 0.3s ease',
        }}>
          <div style={{ fontSize: 56 }}>🎉</div>
          <div style={{ ...S.bold, fontSize: 22, color: info.color, textAlign: 'center' }}>
            LEVEL UP!
          </div>
          <div style={{ ...S.bold, fontSize: 15, color: '#FFE500' }}>
            You are now: {info.title}
          </div>
          <div style={{
            marginTop: 8, padding: '8px 20px',
            background: info.color, color: '#1A1A1A',
            ...S.bold, fontSize: 13, border: S.border,
            boxShadow: '4px 4px 0 #FFE500',
          }}>
            LVL {info.level} UNLOCKED
          </div>
        </div>
      )}

      {/* Profile mini-card — always visible */}
      <ProfileCard profile={profile} info={info} />

      {/* Sub-tab bar */}
      <div style={{ display: 'flex', borderBottom: S.border, flexShrink: 0 }}>
        {TABS.map((t, i) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{
              flex: 1, border: 'none',
              borderRight: i < TABS.length - 1 ? S.border : 'none',
              padding: '8px 4px',
              background: tab === t.key ? '#FFE500' : '#F5F5F5',
              ...S.bold, fontSize: 10, cursor: 'pointer', textTransform: 'uppercase',
              letterSpacing: '0.04em', color: '#1A1A1A',
            }}
          >{t.label}</button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {tab === 'profile' && <ProfileTab profile={profile} info={info} />}
        {tab === 'board'   && <LeaderboardTab myId={profile.studentId} />}
        {tab === 'daily'   && <DailyTab profile={profile} />}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
function ProfileCard({ profile, info }) {
  return (
    <div style={{ background: '#1A1A1A', borderBottom: S.border, padding: '12px 14px', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Avatar */}
        <div style={{
          width: 48, height: 48, flexShrink: 0,
          background: info.color, border: '3px solid #FFE500',
          boxShadow: '3px 3px 0 #FFE500',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          ...S.bold, fontSize: 20, color: '#1A1A1A',
        }}>{info.level}</div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ ...S.bold, fontSize: 12, color: '#FFE500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {profile.studentId}
          </div>
          <div style={{ ...S.mono, fontSize: 10, color: info.color, marginTop: 1 }}>
            {info.title}
          </div>
        </div>

        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ ...S.bold, fontSize: 24, color: '#FFE500', lineHeight: 1 }}>{profile.points}</div>
          <div style={{ ...S.mono, fontSize: 9, color: '#666' }}>PTS</div>
        </div>
      </div>

      {/* XP Bar */}
      <div style={{ marginTop: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
          <span style={{ ...S.mono, fontSize: 9, color: '#555' }}>LVL {info.level}</span>
          <span style={{ ...S.mono, fontSize: 9, color: '#555' }}>
            {info.next ? `${profile.points} / ${info.next.min} → LVL ${info.level + 1}` : '👑 MAX LEVEL'}
          </span>
        </div>
        <div style={{ height: 7, background: '#333', border: '1px solid #444', overflow: 'hidden', position: 'relative' }}>
          <div style={{
            height: '100%', width: `${info.progress}%`,
            background: `linear-gradient(90deg, ${info.color}99, ${info.color})`,
            transition: 'width 1.2s ease',
            boxShadow: `0 0 8px ${info.color}88`,
          }} />
        </div>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
function ProfileTab({ profile, info }) {
  const [showLocked, setShowLocked] = useState(false)
  const earned = profile.badges.map(id => BADGES[id]).filter(Boolean)
  const locked = Object.values(BADGES).filter(b => !profile.badges.includes(b.id))

  return (
    <div>
      {/* Quick stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', borderBottom: S.border }}>
        {[
          { label: 'VIBES',   val: profile.vibeCount,              color: '#FF2D78' },
          { label: 'STREAK',  val: `${profile.streak}🔥`,          color: '#FFE500' },
          { label: 'BADGES',  val: profile.badges.length,          color: '#B000FF' },
          { label: 'ZONES',   val: `${profile.zonesVisited.length}/5`, color: '#00FF7F' },
        ].map((s, i) => (
          <div key={s.label} style={{
            padding: '10px 4px', textAlign: 'center', background: '#fff',
            borderRight: i < 3 ? S.border : 'none',
          }}>
            <div style={{ ...S.bold, fontSize: 17, color: s.color }}>{s.val}</div>
            <div style={{ ...S.mono, fontSize: 8, color: '#888' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Badge toggle */}
      <div style={{ display: 'flex', borderBottom: S.border }}>
        {[['🏅 EARNED', false], ['🔒 LOCKED', true]].map(([label, isLocked], i) => (
          <button key={label} onClick={() => setShowLocked(isLocked)}
            style={{
              flex: 1, border: 'none', borderRight: i === 0 ? S.border : 'none',
              padding: '8px 4px', ...S.bold, fontSize: 10, cursor: 'pointer',
              background: showLocked === isLocked ? '#FFE500' : '#F5F5F5',
              textTransform: 'uppercase',
            }}>
            {label} ({isLocked ? locked.length : earned.length})
          </button>
        ))}
      </div>

      {/* Badge grid */}
      <BadgeGrid badges={showLocked ? locked : earned} showLocked={showLocked} />

      {/* Zones explored */}
      <div style={{ padding: '10px 12px', borderTop: S.border, background: '#fff' }}>
        <div style={{ ...S.bold, fontSize: 10, marginBottom: 7, textTransform: 'uppercase' }}>
          🗺️ Zones Explored
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {['Library','Cafeteria','Sports Ground','Hostel','Main Building'].map(z => {
            const visited = profile.zonesVisited.includes(z)
            return (
              <div key={z} style={{
                padding: '3px 8px', border: '2px solid #1A1A1A',
                ...S.mono, fontSize: 9,
                background: visited ? '#00FF7F' : '#F5F5F5',
                color: visited ? '#1A1A1A' : '#aaa',
              }}>
                {visited ? '✓' : '○'} {z.split(' ')[0]}
              </div>
            )
          })}
        </div>
      </div>

      {/* Level roadmap */}
      <LevelRoadmap currentPoints={profile.points} />

      {/* Points table */}
      <div style={{ padding: '10px 12px', background: '#F5F5F5', borderTop: S.border }}>
        <div style={{ ...S.bold, fontSize: 10, marginBottom: 7, textTransform: 'uppercase' }}>⚡ How to Earn</div>
        {[
          ['Submit a vibe',          '+10'],
          ['Stressed mood bonus',    '+5'],
          ['After midnight',         '+15 🦉'],
          ['Before 7AM',             '+10 🌅'],
          ['Weekend submit',         '+8 🎉'],
          ['Exam week',              '+20 📚'],
          ['Post a confession',      '+8'],
          ['3-day streak',           '+25 ⚡'],
          ['Complete daily challenge','variable ⚡'],
        ].map(([a, p]) => (
          <div key={a} style={{
            display: 'flex', justifyContent: 'space-between',
            ...S.mono, fontSize: 9, padding: '3px 0', borderBottom: '1px solid #e0e0e0',
          }}>
            <span style={{ color: '#555' }}>{a}</span>
            <span style={{ color: '#FF2D78', fontWeight: 900 }}>{p}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
function LeaderboardTab({ myId }) {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [myRank, setMyRank]   = useState(null)
  const [lastFetch, setLastFetch] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const { data } = await fetchLeaderboard()
      setEntries(Array.isArray(data) ? data : [])
      const mine = data.find(e => e.studentId === myId)
      if (mine) setMyRank(mine.rank)
      setLastFetch(new Date())
    } catch {
      setError('Could not load leaderboard. Is the backend running?')
    } finally { setLoading(false) }
  }, [myId])

  useEffect(() => { load() }, [load])

  return (
    <div style={{ background: '#0D0D0D', minHeight: '100%' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 14px', borderBottom: S.border, background: '#1A1A1A',
      }}>
        <div style={{ ...S.bold, fontSize: 12, color: '#FFE500', textTransform: 'uppercase' }}>
          🏆 Sahrdaya Leaderboard
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {myRank && (
            <div style={{
              ...S.mono, fontSize: 10, color: '#FFE500',
              background: '#2A2A00', border: '2px solid #FFE500',
              padding: '2px 8px',
            }}>
              YOUR RANK: #{myRank}
            </div>
          )}
          <button onClick={load} disabled={loading}
            style={{
              ...S.mono, fontSize: 10, background: '#FF2D78', color: '#fff',
              border: '2px solid #FF2D78', padding: '3px 10px', cursor: 'pointer',
              opacity: loading ? 0.5 : 1,
            }}>
            {loading ? '...' : '↻'}
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: 20, ...S.mono, fontSize: 11, color: '#FF6B6B', textAlign: 'center' }}>
          {error}
        </div>
      )}

      {loading && !entries.length && (
        <div style={{ padding: 20, ...S.mono, fontSize: 11, color: '#666', textAlign: 'center' }}>
          Loading top students...
        </div>
      )}

      {!loading && !error && entries.length === 0 && (
        <div style={{ padding: 24, ...S.mono, fontSize: 11, color: '#555', textAlign: 'center' }}>
          No entries yet.<br />Submit a vibe to be first! 🌟
        </div>
      )}

      {/* Entries */}
      {entries.map((e, i) => {
        const isMe = e.studentId === myId
        const info = { color: LEVELS.find(l => l.level === (e.level || 1))?.color || '#888' }
        const levelInfo = LEVELS.find(l => l.level === (e.level || 1)) || LEVELS[0]

        return (
          <div key={e.studentId} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '9px 12px',
            background: isMe ? '#1A2E00' : (i % 2 === 0 ? '#141414' : '#111'),
            borderBottom: '1px solid #222',
            borderLeft: isMe ? '4px solid #00FF7F' : '4px solid transparent',
            transition: 'background 0.2s',
          }}>
            {/* Rank */}
            <div style={{
              width: 28, flexShrink: 0, textAlign: 'center',
              ...S.bold, fontSize: i < 3 ? 18 : 13,
              color: i < 3 ? RANK_COLORS[i] : '#555',
            }}>
              {i < 3 ? MEDAL[i] : `#${e.rank}`}
            </div>

            {/* Level badge */}
            <div style={{
              width: 30, height: 30, flexShrink: 0,
              background: levelInfo.color, border: '2px solid #333',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              ...S.bold, fontSize: 13, color: '#1A1A1A',
            }}>{e.level || 1}</div>

            {/* Name + title */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                ...S.bold, fontSize: 11, color: isMe ? '#00FF7F' : '#ddd',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {e.studentId} {isMe && '← YOU'}
              </div>
              <div style={{ ...S.mono, fontSize: 9, color: levelInfo.color, marginTop: 1 }}>
                {e.levelTitle || 'Campus Ghost'} · {e.vibeCount || 0} vibes · {e.streak || 0}🔥
              </div>
            </div>

            {/* Points */}
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{
                ...S.bold, fontSize: 16,
                color: i < 3 ? RANK_COLORS[i] : '#FFE500',
              }}>{e.points}</div>
              <div style={{ ...S.mono, fontSize: 8, color: '#555' }}>
                {e.badgeCount || 0} 🏅
              </div>
            </div>
          </div>
        )
      })}

      {lastFetch && (
        <div style={{ padding: '8px 12px', ...S.mono, fontSize: 9, color: '#444', textAlign: 'center', borderTop: '1px solid #222' }}>
          Updated {lastFetch.toLocaleTimeString()}
        </div>
      )}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
function DailyTab({ profile }) {
  const { challenge, progress, completed } = getChallengeProgress()
  const pct = Math.min(100, Math.round((progress / challenge.target) * 100))
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); tomorrow.setHours(0,0,0,0)
  const msLeft = tomorrow - Date.now()
  const hLeft  = Math.floor(msLeft / 3600000)
  const mLeft  = Math.floor((msLeft % 3600000) / 60000)

  return (
    <div style={{ padding: 14 }}>
      {/* Today's challenge card */}
      <div style={{
        background: completed ? '#003320' : '#1A1A1A',
        border: `3px solid ${completed ? '#00FF7F' : '#FFE500'}`,
        boxShadow: `5px 5px 0 ${completed ? '#00FF7F' : '#FFE500'}`,
        padding: 16, marginBottom: 14,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div style={{ ...S.mono, fontSize: 9, color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Today's Challenge
          </div>
          <div style={{
            ...S.bold, fontSize: 10, padding: '2px 8px',
            background: completed ? '#00FF7F' : '#FFE500',
            color: '#1A1A1A', border: '2px solid #1A1A1A',
          }}>
            +{challenge.reward} XP
          </div>
        </div>

        <div style={{ fontSize: 32, marginBottom: 6 }}>{challenge.emoji}</div>

        <div style={{ ...S.bold, fontSize: 16, color: '#FFE500', marginBottom: 4 }}>
          {challenge.title}
        </div>
        <div style={{ ...S.mono, fontSize: 11, color: '#aaa', marginBottom: 12, lineHeight: 1.4 }}>
          {challenge.desc}
        </div>

        {/* Progress bar */}
        <div style={{ marginBottom: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ ...S.mono, fontSize: 10, color: completed ? '#00FF7F' : '#FFE500', fontWeight: 900 }}>
              {completed ? '✅ COMPLETE!' : `${progress} / ${challenge.target}`}
            </span>
            <span style={{ ...S.mono, fontSize: 10, color: '#666' }}>{pct}%</span>
          </div>
          <div style={{ height: 10, background: '#333', border: '2px solid #444', overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${pct}%`,
              background: completed ? '#00FF7F' : `linear-gradient(90deg, #FFE500, #FF2D78)`,
              transition: 'width 0.8s ease',
              boxShadow: completed ? '0 0 10px #00FF7F88' : '0 0 8px #FF2D7888',
            }} />
          </div>
        </div>
      </div>

      {/* Resets in */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '8px 12px', border: S.border, background: '#fff',
        ...S.mono, fontSize: 10, color: '#888', gap: 6, marginBottom: 14,
      }}>
        🕐 New challenge in <strong style={{ color: '#FF2D78' }}>{hLeft}h {mLeft}m</strong>
      </div>

      {/* Challenges completed */}
      <div style={{
        background: '#1A1A1A', border: S.border,
        padding: 12, marginBottom: 12,
      }}>
        <div style={{ ...S.bold, fontSize: 10, color: '#FFE500', marginBottom: 8, textTransform: 'uppercase' }}>
          📊 Your Challenge Stats
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[
            { label: 'Completed', val: profile.challengesCompleted || 0, color: '#00FF7F' },
            { label: 'Total Vibes', val: profile.vibeCount, color: '#FF2D78' },
            { label: 'Comments',   val: profile.commentCount, color: '#00C8FF' },
            { label: 'Streak',     val: `${profile.streak}🔥`, color: '#FFE500' },
          ].map(s => (
            <div key={s.label} style={{
              background: '#262626', border: '2px solid #333',
              padding: '8px 10px', textAlign: 'center',
            }}>
              <div style={{ ...S.bold, fontSize: 20, color: s.color }}>{s.val}</div>
              <div style={{ ...S.mono, fontSize: 9, color: '#666' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* All challenges preview */}
      <div style={{ ...S.bold, fontSize: 10, textTransform: 'uppercase', marginBottom: 8, color: '#888' }}>
        🔄 Upcoming Challenges (Preview)
      </div>
      {[
        { emoji: '😰', title: 'Stress Inspector',  desc: 'Submit 2 stressed vibes', reward: 30 },
        { emoji: '🗺️', title: 'Zone Hopper',        desc: 'Report from 3 zones',     reward: 40 },
        { emoji: '🌙', title: 'Night Shift',         desc: 'Submit after 10PM',       reward: 45 },
        { emoji: '⚡', title: 'Vibe Machine',        desc: 'Submit 4 vibes today',    reward: 50 },
      ].map(c => (
        <div key={c.title} style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '8px 10px', marginBottom: 6,
          background: '#F5F5F5', border: '2px solid #ddd',
          opacity: 0.7,
        }}>
          <span style={{ fontSize: 18 }}>{c.emoji}</span>
          <div style={{ flex: 1 }}>
            <div style={{ ...S.bold, fontSize: 11 }}>{c.title}</div>
            <div style={{ ...S.mono, fontSize: 9, color: '#888' }}>{c.desc}</div>
          </div>
          <div style={{ ...S.bold, fontSize: 11, color: '#00FF7F' }}>+{c.reward}</div>
        </div>
      ))}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
function BadgeGrid({ badges, showLocked }) {
  return (
    <div style={{ padding: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, background: '#FFFBF0' }}>
      {badges.length === 0 && (
        <div style={{
          gridColumn: '1/-1', textAlign: 'center', padding: 20,
          ...S.mono, fontSize: 11, color: '#888',
        }}>
          {showLocked ? '🏆 All badges earned! Legendary!' : 'No badges yet — submit a vibe! 👆'}
        </div>
      )}
      {badges.map(badge => (
        <div key={badge.id} style={{
          border: S.border,
          boxShadow: showLocked ? 'none' : '3px 3px 0 #1A1A1A',
          background: showLocked ? '#F0F0F0' : '#fff',
          padding: '8px 10px',
          opacity: showLocked ? 0.5 : 1,
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{ fontSize: 22, marginBottom: 2 }}>{showLocked ? '🔒' : badge.emoji}</div>
          <div style={{ ...S.bold, fontSize: 11 }}>{badge.label}</div>
          <div style={{ ...S.mono, fontSize: 9, color: '#888', marginTop: 2, lineHeight: 1.3 }}>{badge.desc}</div>
          {badge.points > 0 && (
            <div style={{
              marginTop: 5, display: 'inline-block',
              background: showLocked ? '#e5e5e5' : '#FFE500',
              border: '2px solid #1A1A1A', padding: '1px 6px',
              ...S.mono, fontSize: 9, fontWeight: 900,
            }}>+{badge.points} pts</div>
          )}
        </div>
      ))}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
function LevelRoadmap({ currentPoints }) {
  return (
    <div style={{ padding: '10px 12px', background: '#1A1A1A', borderTop: S.border }}>
      <div style={{ ...S.bold, fontSize: 10, color: '#FFE500', marginBottom: 10, textTransform: 'uppercase' }}>
        🎯 Level Roadmap
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {LEVELS.map(lvl => {
          const active = currentPoints >= lvl.min
          const isCurrent = active && (LEVELS[lvl.level] ? currentPoints < LEVELS[lvl.level].min : true)
          return (
            <div key={lvl.level} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              opacity: active ? 1 : 0.4,
            }}>
              <div style={{
                width: 26, height: 26, flexShrink: 0,
                background: active ? lvl.color : '#333',
                border: isCurrent ? `3px solid ${lvl.color}` : '2px solid #333',
                boxShadow: isCurrent ? `0 0 8px ${lvl.color}` : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                ...S.bold, fontSize: 11, color: '#1A1A1A',
              }}>{lvl.level}</div>
              <div style={{ flex: 1 }}>
                <div style={{ ...S.bold, fontSize: 11, color: active ? lvl.color : '#555' }}>
                  {lvl.title} {isCurrent && '← You'}
                </div>
                <div style={{ ...S.mono, fontSize: 9, color: '#666' }}>{lvl.min} pts</div>
              </div>
              {active && <span style={{ fontSize: 12 }}>✓</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
