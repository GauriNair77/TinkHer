import { useState, useEffect } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { getChaosLevel } from '../utils/moodColors'
import { getExamStatus, getPanicTheme } from '../utils/examPanic'

export default function Header({ campusStressPct = 0, onAddVibe, lastUpdated }) {
  const chaos = getChaosLevel(campusStressPct)
  const [logoShake, setLogoShake] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [examStatus, setExamStatus] = useState(() => getExamStatus())

  useEffect(() => {
    const id = setInterval(() => setExamStatus(getExamStatus()), 60_000)
    return () => clearInterval(id)
  }, [])

  const panicTheme = getPanicTheme(examStatus.urgency)
  const headerBg = examStatus.urgency === 'critical' ? '#C0000A'
                 : examStatus.urgency === 'high' ? '#8B0000'
                 : '#1A1A1A'

  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'

  return (
    <>
    {/* Exam panic banner */}
    {examStatus.panic && (
      <div
        className="flex items-center justify-center gap-3 px-4 py-1 font-black text-xs uppercase tracking-wider"
        style={{ background: panicTheme.accent, color: '#1A1A1A', borderBottom: '3px solid #1A1A1A' }}
      >
        <span className="animate-pulse">⚠️</span>
        <span>{examStatus.message}</span>
        {examStatus.daysLeft != null && (
          <span style={{ background: '#1A1A1A', color: panicTheme.accent, padding: '1px 8px' }}>
            {examStatus.daysLeft === 0 ? 'TODAY 😱' : `${examStatus.daysLeft}d LEFT 😱`}
          </span>
        )}
        {examStatus.daysUntil != null && (
          <span style={{ background: '#1A1A1A', color: panicTheme.accent, padding: '1px 8px' }}>
            IN {examStatus.daysUntil}d 😬
          </span>
        )}
        <span className="animate-pulse">⚠️</span>
      </div>
    )}
    <header
      style={{ borderBottom: '3px solid #1A1A1A', background: headerBg, transition: 'background 0.3s' }}
      className="flex items-center justify-between px-4 py-2 z-50 relative"
    >
      {/* Logo */}
      <button
        className={`flex items-center gap-2 cursor-pointer ${logoShake ? 'shake' : ''}`}
        style={{ background: 'none', border: 'none', padding: 0 }}
        onClick={() => { setLogoShake(true); setTimeout(() => setLogoShake(false), 700) }}
      >
        <div
          className="flex items-center justify-center w-10 h-10 font-black text-xl"
          style={{ background: '#FF2D78', border: '3px solid #FFE500', boxShadow: '3px 3px 0 #FFE500', color: 'white' }}
        >
          A
        </div>
        <div>
          <div className="font-black text-white text-xl leading-none tracking-tight">
            AURA<span style={{ color: '#FF2D78' }}>MAP</span>
          </div>
          <div className="text-xs font-bold" style={{ color: '#FFE500', letterSpacing: '0.1em' }}>
            CAMPUS EMOTIONAL HEATMAP
          </div>
        </div>
      </button>

      {/* Chaos level */}
      <div
        className="hidden md:flex items-center gap-3 px-4 py-1.5 font-bold text-sm"
        style={{ background: chaos.bg, border: '2px solid #FFE500', boxShadow: '3px 3px 0 #FFE500', color: '#1A1A1A' }}
      >
        <span className="text-lg">{chaos.label}</span>
        <span className="font-black">| {campusStressPct}% STRESS</span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {lastUpdated && (
          <span className="hidden lg:block text-xs font-bold" style={{ color: '#888' }}>
            LIVE • {new Date(lastUpdated).toLocaleTimeString()}
          </span>
        )}
        {/* QR button */}
        <button
          onClick={() => setShowQR(v => !v)}
          title="Share AuraMap"
          style={{
            background: showQR ? '#FFE500' : '#333',
            border: '2px solid #FFE500',
            boxShadow: '2px 2px 0 #FFE500',
            color: showQR ? '#1A1A1A' : '#FFE500',
            fontWeight: 900,
            fontSize: '1rem',
            padding: '6px 10px',
            cursor: 'pointer',
            lineHeight: 1,
          }}
        >
          📱
        </button>
        <button
          onClick={onAddVibe}
          className="neo-btn neo-btn-pink float"
          style={{ fontSize: '0.85rem', padding: '8px 16px' }}
        >
          ✦ ADD VIBE
        </button>
      </div>

      {/* QR dropdown */}
      {showQR && (
        <div
          className="absolute right-4 top-full mt-2 p-4 flex flex-col items-center gap-2"
          style={{
            background: '#1A1A1A',
            border: '3px solid #FFE500',
            boxShadow: '6px 6px 0 #FFE500',
            zIndex: 9999,
          }}
        >
          <div className="font-black text-xs text-yellow-300 uppercase tracking-wider mb-1">
            Scan to open AuraMap
          </div>
          <div style={{ background: 'white', padding: 8 }}>
            <QRCodeSVG value={appUrl} size={150} />
          </div>
          <div className="text-xs font-bold mt-1" style={{ color: '#888', maxWidth: 150, textAlign: 'center', wordBreak: 'break-all' }}>
            {appUrl}
          </div>
        </div>
      )}
    </header>
    </>
  )
}
