import { useState } from 'react'
import { getChaosLevel, MOOD_CONFIG, MOOD_COLORS } from '../utils/moodColors'
import { getVibeSummary } from '../api/client'
import CampusNewspaper from './CampusNewspaper'
import ZoneBattle from './ZoneBattle'

const ZONE_ICONS = { Library:'📚', Cafeteria:'🍜', 'Sports Ground':'⚽', Hostel:'🛏️', 'Main Building':'🏛️' }
const MEDAL = ['🥇','🥈','🥉','4️⃣','5️⃣']

export default function AnalyticsPanel({ analytics, zones = [], onAddVibe }) {
  const [vibeSummary, setVibeSummary] = useState(null)
  const [summaryLoading, setSummaryLoading]   = useState(false)
  const [showNewspaper, setShowNewspaper]     = useState(false)
  const [expanded, setExpanded]               = useState(true)

  if (!analytics) return (
    <div style={{ padding: 20, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 14 }}>
      <span style={{ animation: 'pulse 1s infinite', display: 'inline-block' }}>⏳ Loading campus intel...</span>
    </div>
  )

  const {
    campusStressPercent = 0,
    topChillZone        = 'N/A',
    mostIntenseZone     = 'N/A',
    moodBreakdown       = {},
    totalReports        = 0,
  } = analytics

  const chaos = getChaosLevel(campusStressPercent)

  async function handleVibeSummary() {
    setSummaryLoading(true)
    setVibeSummary(null)
    try {
      const { data } = await getVibeSummary({ campusStressPercent, topChillZone, mostIntenseZone, moodBreakdown })
      setVibeSummary(data.summary)
    } catch {
      setVibeSummary('AI is currently having an existential crisis. Same, honestly.')
    } finally { setSummaryLoading(false) }
  }

  const total = totalReports || 1
  const moodBars = Object.entries(moodBreakdown).map(([mood, count]) => ({
    mood, count, pct: Math.round((count / total) * 100),
    config: MOOD_CONFIG[mood],
  })).sort((a,b) => b.count - a.count)

  // Zones sorted by stress for leaderboard
  const zoneSorted = [...zones].sort((a,b) => (b.stressScore||0) - (a.stressScore||0))

  return (
    <div className="h-full overflow-y-auto flex flex-col gap-3 p-3" style={{ background: '#FFFBF0' }}>

      {/* ── Header ── */}
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer"
        style={{ background: '#1A1A1A', border: '3px solid #FFE500', boxShadow: '4px 4px 0 #FFE500' }}
        onClick={() => setExpanded(!expanded)}
      >
        <div>
          <div className="font-black text-white uppercase tracking-wider text-sm">📊 CAMPUS INTEL</div>
          <div className="font-bold text-xs" style={{ color: '#FFE500' }}>{totalReports} vibes collected · live</div>
        </div>
        <span className="text-white font-black">{expanded ? '▲' : '▼'}</span>
      </div>

      {expanded && (<>

        {/* ── Chaos-o-meter ── */}
        <div className="p-4" style={{ border: '3px solid #1A1A1A', boxShadow: '4px 4px 0 #1A1A1A', background: chaos.bg }}>
          <div className="font-black text-sm uppercase mb-1">CHAOS-O-METER</div>
          <div className="font-black text-3xl">{chaos.label}</div>
          <div className="mt-2 relative h-5 overflow-hidden" style={{ background: 'rgba(0,0,0,0.2)', border: '2px solid #1A1A1A' }}>
            <div className="stress-fill h-full" style={{ width: `${campusStressPercent}%`, background: 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 4 }}>
              {campusStressPercent > 10 && <span style={{ fontFamily:'Space Mono,monospace', fontSize: 10, fontWeight: 900 }}>{campusStressPercent}%</span>}
            </div>
          </div>
          <div className="font-black text-xs mt-1 uppercase tracking-wider opacity-80">{campusStressPercent}% CAMPUS STRESS RIGHT NOW</div>
        </div>

        {/* ── Quick stats row ── */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 text-center" style={{ border: '3px solid #1A1A1A', boxShadow: '3px 3px 0 #1A1A1A', background: '#00FF7F' }}>
            <div className="text-xl">🌿</div>
            <div className="font-black text-xs uppercase tracking-wider mt-1">CHILL ZONE</div>
            <div className="font-black text-sm mt-1">{topChillZone}</div>
          </div>
          <div className="p-3 text-center" style={{ border: '3px solid #1A1A1A', boxShadow: '3px 3px 0 #1A1A1A', background: '#FF2D78', color: 'white' }}>
            <div className="text-xl">🔥</div>
            <div className="font-black text-xs uppercase tracking-wider mt-1">CHAOS ZONE</div>
            <div className="font-black text-sm mt-1">{mostIntenseZone}</div>
          </div>
        </div>

        {/* ── Zone Leaderboard ── */}
        <div style={{ border: '3px solid #1A1A1A', boxShadow: '3px 3px 0 #1A1A1A', background: '#1A1A1A', overflow: 'hidden' }}>
          <div className="px-4 py-3 font-black text-sm uppercase tracking-wider flex items-center gap-2"
            style={{ borderBottom: '3px solid #FFE500', background: '#1A1A1A', color: '#FFE500', fontFamily: "'Space Grotesk', sans-serif" }}>
            🏆 STRESS LEADERBOARD
            <span style={{ marginLeft:'auto', fontSize:10, fontFamily:'Space Mono,monospace', color:'#888' }}>real-time</span>
          </div>
          {zoneSorted.length === 0 ? (
            <div style={{ padding: 16, color: '#888', fontFamily: 'Space Mono, monospace', fontSize: 12, fontWeight: 700 }}>No zone data yet — submit some vibes! 👆</div>
          ) : zoneSorted.map((zone, i) => {
            const pct = Math.round((zone.stressScore || 0) * 100)
            const moodCfg = MOOD_CONFIG[zone.dominantMood] || MOOD_CONFIG.bored
            const barColor = MOOD_COLORS[
              zone.dominantMood
                ? zone.dominantMood.charAt(0).toUpperCase() + zone.dominantMood.slice(1)
                : 'Neutral'
            ]?.hex ?? moodCfg.color
            return (
              <div key={zone.id} style={{ borderBottom: i < zoneSorted.length-1 ? '2px solid #333' : 'none' }}>
                {/* Zone row */}
                <div style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 16 }}>{MEDAL[i]}</span>
                  <span style={{ fontSize: 18 }}>{ZONE_ICONS[zone.id] || '📍'}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:900, fontSize:12, color:'#fff' }}>
                      {zone.id}
                    </div>
                    <div style={{ fontFamily:'Space Mono,monospace', fontSize:10, color:'#888', fontWeight:700 }}>
                      {moodCfg.emoji} {zone.dominantMood || 'unknown'} · {zone.reportCount || 0} vibes
                    </div>
                  </div>
                  <div style={{
                    background: barColor, border: '2px solid #fff',
                    padding: '2px 8px', fontFamily:'Space Mono,monospace',
                    fontSize:12, fontWeight:900, color:'#1A1A1A',
                  }}>
                    {pct}🔥
                  </div>
                </div>
                {/* Stress bar */}
                <div style={{ height: 5, background: '#333' }}>
                  <div className="stress-fill" style={{ height:'100%', width:`${pct}%`, background: barColor }} />
                </div>
              </div>
            )
          })}
        </div>

        {/* ── Zone Battle ── */}
        <ZoneBattle />

        {/* ── Mood breakdown ── */}
        <div style={{ border: '3px solid #1A1A1A', boxShadow: '3px 3px 0 #1A1A1A', background: 'white' }}>
          <div className="px-4 py-3 font-black text-sm uppercase tracking-wider" style={{ borderBottom: '3px solid #1A1A1A', background: '#F5F5F5' }}>
            CAMPUS MOOD MIX
          </div>
          <div className="p-4" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {moodBars.map(({ mood, count, pct, config }) => config && (
              <div key={mood}>
                <div className="flex justify-between mb-1">
                  <span className="font-bold text-sm">{config.emoji} {config.label}</span>
                  <span className="font-black text-sm" style={{ fontFamily:'Space Mono,monospace' }}>{count} ({pct}%)</span>
                </div>
                <div className="h-4 overflow-hidden" style={{ background: '#eee', border: '2px solid #1A1A1A' }}>
                  <div className="stress-fill h-full flex items-center justify-end pr-1"
                    style={{ width:`${pct}%`, background:config.color }}>
                    {pct > 15 && <span style={{ fontSize:9, fontWeight:900, fontFamily:'Space Mono,monospace' }}>{pct}%</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Campus Newspaper button ── */}
        <button
          onClick={() => setShowNewspaper(true)}
          style={{
            width: '100%', padding: '14px', fontFamily:"'Space Grotesk',sans-serif",
            fontWeight: 900, fontSize: 14, cursor: 'pointer',
            background: '#FFFDF0', border: '3px solid #1A1A1A', boxShadow: '4px 4px 0 #1A1A1A',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            letterSpacing: '-0.3px', textTransform: 'uppercase',
          }}
        >
          <span>🗞️ TODAY'S SAHRDAYA STRUGGLE</span>
          <span style={{ background: '#FF2D78', color:'#fff', padding:'2px 8px', fontSize:10, border:'2px solid #1A1A1A' }}>EXCLUSIVE</span>
        </button>

        {/* ── AI Vibe Summary ── */}
        <div style={{ border: '3px solid #1A1A1A', boxShadow: '3px 3px 0 #1A1A1A', background: 'white' }}>
          <button onClick={handleVibeSummary} disabled={summaryLoading}
            className="w-full px-4 py-3 font-black text-sm uppercase tracking-wider flex items-center justify-between"
            style={{ background: '#00C8FF', borderBottom: '3px solid #1A1A1A', cursor: 'pointer' }}>
            <span>🤖 AI CAMPUS REPORTER</span>
            <span>{summaryLoading ? '⏳' : '▶'}</span>
          </button>
          <div className="p-4">
            {summaryLoading && (
              <div className="text-center py-4 font-bold text-sm text-gray-500"
                style={{ animation: 'pulse 1s infinite' }}>
                AI is writing a dramatic monologue...
              </div>
            )}
            {vibeSummary && <p className="font-semibold text-sm leading-relaxed">{vibeSummary}</p>}
            {!vibeSummary && !summaryLoading && (
              <p className="text-sm font-bold text-gray-400">Click above for an AI-generated campus news report 📺</p>
            )}
          </div>
        </div>

        {/* ── Add Vibe CTA ── */}
        <button onClick={onAddVibe} className="w-full neo-btn neo-btn-pink"
          style={{ justifyContent: 'center', fontSize: '0.95rem' }}>
          ✦ ADD YOUR VIBE
        </button>

      </>)}

      {/* Newspaper modal */}
      {showNewspaper && (
        <CampusNewspaper analytics={analytics} zones={zones} onClose={() => setShowNewspaper(false)} />
      )}
    </div>
  )
}
