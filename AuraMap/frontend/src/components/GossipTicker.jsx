import { useState, useEffect } from 'react'
import { getCampusHeadline } from '../api/client'

const FALLBACK_HEADLINES = [
  '📰 LIBRARY WI-FI DOWN FOR 3RD TIME THIS WEEK • STUDENTS FORCED TO THINK FOR THEMSELVES',
  '🔥 CAFETERIA MYSTERY MEAT IDENTIFIED AS SOMETHING • INVESTIGATION ONGOING',
  '😤 LOCAL STUDENT CLAIMS THEY\'RE "TOTALLY FINE" WHILE VIBRATING AT 3000 RPM',
  '📚 PROFESSOR ASSIGNS ADDITIONAL READING • CAMPUS EMOTIONAL INDEX HITS ALL-TIME LOW',
  '⚽ SPORTS GROUND WITNESSES UNPRECEDENTED DISPLAY OF ATHLETIC MEDIOCRITY',
  '🛏️ HOSTEL RESIDENTS ACHIEVE NEW RECORD: 4AM SLEEP BEFORE 8AM EXAM',
]

export default function GossipTicker() {
  const [headlines, setHeadlines] = useState(FALLBACK_HEADLINES)
  const [aiHeadline, setAiHeadline] = useState(null)

  useEffect(() => {
    getCampusHeadline()
      .then(({ data }) => {
        if (data.headline) {
          setAiHeadline(`🤖 BREAKING: ${data.headline.toUpperCase()} • ${data.subheadline || ''}`)
        }
      })
      .catch(() => {})
  }, [])

  const allHeadlines = aiHeadline
    ? [aiHeadline, ...headlines]
    : headlines

  return (
    <div
      className="flex items-center overflow-hidden"
      style={{
        background: '#FFE500',
        borderBottom: '3px solid #1A1A1A',
        height: '36px',
      }}
    >
      <div
        className="shrink-0 px-4 py-1 font-black text-xs uppercase tracking-widest"
        style={{
          background: '#1A1A1A',
          color: '#FFE500',
          borderRight: '3px solid #1A1A1A',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        LIVE FEED
      </div>
      <div className="flex-1 overflow-hidden relative" style={{ height: '100%' }}>
        <div className="ticker-track flex items-center h-full">
          {allHeadlines.map((h, i) => (
            <span key={i} className="font-bold text-sm text-[#1A1A1A] mx-8">
              {h}
              <span className="mx-8 opacity-40">•</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
