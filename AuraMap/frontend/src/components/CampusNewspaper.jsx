import { useState } from 'react'
import { getCampusHeadline, getVibeSummary } from '../api/client'

const today = new Date().toLocaleDateString('en-IN', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
})

export default function CampusNewspaper({ analytics, zones = [], onClose }) {
  const [headline, setHeadline] = useState(null)
  const [summary, setSummary]   = useState(null)
  const [loading, setLoading]   = useState(false)

  async function generate() {
    setLoading(true)
    try {
      const [h, s] = await Promise.all([
        getCampusHeadline().catch(() => ({ data: { headline: 'SAHRDAYA IN CHAOS — SURVIVORS REPORT MODERATE WIFI' } })),
        getVibeSummary({
          campusStressPercent: analytics?.campusStressPercent ?? 50,
          topChillZone: analytics?.topChillZone ?? 'Unknown',
          mostIntenseZone: analytics?.mostIntenseZone ?? 'Unknown',
          moodBreakdown: analytics?.moodBreakdown ?? {},
        }).catch(() => ({ data: { summary: 'The campus mood is best described as "collective suffering with WiFi issues."' } })),
      ])
      setHeadline(h.data.headline)
      setSummary(s.data.summary)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.75)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 16,
    }}
    onClick={onClose}
    >
      <div
        style={{
          background: '#FFFDF0', border: '4px solid #1A1A1A',
          boxShadow: '8px 8px 0 #1A1A1A', maxWidth: 520, width: '100%',
          maxHeight: '90vh', overflowY: 'auto',
          fontFamily: 'Georgia, serif',
        }}
        className="news-open"
        onClick={e => e.stopPropagation()}
      >
        {/* Masthead */}
        <div style={{ borderBottom: '6px double #1A1A1A', padding: '16px 20px', textAlign: 'center' }}>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 10, letterSpacing: '0.3em', textTransform: 'uppercase', color: '#555', marginBottom: 4 }}>
            EST. 2025 · SAHRDAYA COLLEGE OF ENGINEERING AND TECHNOLOGY
          </div>
          <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 28, lineHeight: 1, letterSpacing: '-1px' }}>
            The Sahrdaya Struggle
          </div>
          <div style={{ borderTop: '3px solid #1A1A1A', borderBottom: '3px solid #1A1A1A', margin: '6px 0', padding: '3px 0', display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: "'Space Mono', monospace", fontWeight: 700 }}>
            <span>VOL. 1 · ISSUE #{Math.floor(Math.random()*99)+1}</span>
            <span>{today}</span>
            <span>₹0 (FREE LIKE WIFI SHOULD BE)</span>
          </div>
        </div>

        <div style={{ padding: '16px 20px' }}>
          {!headline && !loading && (
            <div style={{ textAlign: 'center', padding: '30px 0' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🗞️</div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 14, marginBottom: 16 }}>
                Press the button to generate today's campus front page
              </div>
              <button
                onClick={generate}
                style={{
                  fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900,
                  background: '#FFE500', border: '3px solid #1A1A1A', boxShadow: '4px 4px 0 #1A1A1A',
                  padding: '10px 24px', fontSize: 13, cursor: 'pointer',
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}
              >
                📰 PRINT TODAY'S EDITION
              </button>
            </div>
          )}

          {loading && (
            <div style={{ textAlign: 'center', padding: '40px 0', fontFamily: "'Space Mono', monospace", fontWeight: 700 }}>
              <div style={{ fontSize: 32, marginBottom: 12, animation: 'pulse 1s infinite' }}>⌨️</div>
              Groq AI is typesetting your campus drama...<br/>
              <span style={{ fontSize: 11, color: '#888' }}>Please allow 2 seconds for journalistic integrity</span>
            </div>
          )}

          {headline && (
            <>
              {/* Breaking news banner */}
              <div style={{ background: '#FF2D78', color: '#fff', padding: '4px 10px', fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900, fontSize: 11, letterSpacing: '0.1em', marginBottom: 12, display: 'inline-block', border: '2px solid #1A1A1A' }}>
                ⚡ BREAKING NEWS
              </div>

              {/* Main headline */}
              <h1 style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.2, marginBottom: 12, fontFamily: 'Georgia, serif', borderBottom: '3px solid #1A1A1A', paddingBottom: 10 }}>
                {headline}
              </h1>

              {/* Stats row */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
                {[
                  { label: 'Stress Level', val: `${analytics?.campusStressPercent ?? 0}%` },
                  { label: 'Reports Today', val: analytics?.totalReports ?? 0 },
                  { label: 'Chill Zone', val: analytics?.topChillZone ?? 'N/A' },
                  { label: 'Chaos Zone', val: analytics?.mostIntenseZone ?? 'N/A' },
                ].map(s => (
                  <div key={s.label} style={{ flex: '1 1 100px', border: '2px solid #1A1A1A', padding: '6px 10px', background: '#F5F5F5', fontFamily: "'Space Mono', monospace" }}>
                    <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', color: '#888' }}>{s.label}</div>
                    <div style={{ fontSize: 16, fontWeight: 900, fontFamily: "'Space Grotesk', sans-serif" }}>{s.val}</div>
                  </div>
                ))}
              </div>

              {/* Story body */}
              {summary && (
                <p style={{ fontSize: 14, lineHeight: 1.7, borderLeft: '4px solid #FFE500', paddingLeft: 12, marginBottom: 16 }}>
                  {summary}
                </p>
              )}

              {/* Regenerate */}
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button onClick={generate} style={{
                  flex: 1, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900,
                  background: '#00C8FF', border: '3px solid #1A1A1A', boxShadow: '3px 3px 0 #1A1A1A',
                  padding: '8px', fontSize: 12, cursor: 'pointer', textTransform: 'uppercase',
                }}>
                  🔄 NEW EDITION
                </button>
                <button onClick={() => {
                  navigator.clipboard.writeText(`📰 The Sahrdaya Struggle\n${headline}\n\n${summary ?? ''}\n\n— AuraMap`)
                  alert('Copied! Forward to your department group 😈')
                }} style={{
                  flex: 1, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900,
                  background: '#FFE500', border: '3px solid #1A1A1A', boxShadow: '3px 3px 0 #1A1A1A',
                  padding: '8px', fontSize: 12, cursor: 'pointer', textTransform: 'uppercase',
                }}>
                  📤 SHARE GOSSIP
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div onClick={onClose} style={{
          borderTop: '3px solid #1A1A1A', padding: '8px', textAlign: 'center',
          fontFamily: "'Space Mono', monospace", fontSize: 10, fontWeight: 700,
          cursor: 'pointer', background: '#f0f0f0', color: '#888',
        }}>
          CLICK ANYWHERE TO CLOSE · "All the news that's far from fit to print"
        </div>
      </div>
    </div>
  )
}
