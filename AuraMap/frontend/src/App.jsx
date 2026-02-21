import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { useZones } from './hooks/useZones'
import { useAnalytics } from './hooks/useAnalytics'
import Header from './components/Header'
import GossipTicker from './components/GossipTicker'
import DramaAlert from './components/DramaAlert'
import AuraMap from './components/AuraMap'
import AnalyticsPanel from './components/AnalyticsPanel'
import GroqPanel from './components/GroqPanel'
import SubmitModal from './components/SubmitModal'
import CommentsPanel from './components/CommentsPanel'
import GamificationPanel from './components/GamificationPanel'

export default function App() {
  const { zones, updatedAt, refresh: refreshZones } = useZones(30000)
  const { analytics, refresh: refreshAnalytics } = useAnalytics(30000)
  const [showModal, setShowModal] = useState(false)
  const [rightPanel, setRightPanel] = useState('analytics') // 'analytics' | 'ai'

  const stressPct = analytics?.campusStressPercent ?? 0

  // Keyboard shortcut: press V to open vibe modal
  useEffect(() => {
    const handler = (e) => {
      if ((e.key === 'v' || e.key === 'V') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = document.activeElement?.tagName?.toLowerCase()
        if (tag !== 'input' && tag !== 'textarea') setShowModal(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Live tab title reflecting campus stress
  useEffect(() => {
    if (stressPct > 0) {
      document.title = `🔥 ${stressPct}% STRESSED — AuraMap`
    } else {
      document.title = 'AuraMap — Sahrdaya Campus Vibes'
    }
  }, [stressPct])

  const handleModalClose = () => {
    setShowModal(false)
    refreshZones()
    refreshAnalytics()
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            border: '3px solid #1A1A1A',
            boxShadow: '4px 4px 0 #1A1A1A',
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
          },
        }}
      />

      {/* Header */}
      <Header
        campusStressPct={stressPct}
        onAddVibe={() => setShowModal(true)}
        lastUpdated={updatedAt}
      />

      {/* Drama Alert */}
      <DramaAlert stressPercent={stressPct} />

      {/* Gossip Ticker */}
      <GossipTicker />

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">

        {/* Map — min-height:0 is critical for Leaflet in flex containers */}
        <div className="flex-1 relative" style={{ minHeight: 0 }}>
          <AuraMap zones={zones} onZoneSelect={(z) => console.log('zone', z)} />

          {/* Mobile FAB */}
          <button
            onClick={() => setShowModal(true)}
            className="lg:hidden absolute bottom-24 right-4 z-20 neo-btn neo-btn-pink"
            style={{ width: '60px', height: '60px', fontSize: '1.5rem', padding: 0, justifyContent: 'center', borderRadius: 0 }}
          >
            +
          </button>
        </div>

        {/* Right sidebar — desktop only */}
        <div
          className="hidden lg:flex flex-col"
          style={{ width: '380px', borderLeft: '3px solid #1A1A1A', overflow: 'hidden' }}
        >
          {/* Panel switcher */}
          <div className="flex" style={{ borderBottom: '3px solid #1A1A1A', flexShrink: 0 }}>
            {[
              { key: 'analytics',     label: '📊 STATS'   },
              { key: 'ai',            label: '🤖 AI'       },
              { key: 'comments',      label: '💬 TEA'      },
              { key: 'gamification',  label: '🏆 XP'       },
            ].map((p, i) => (
              <button
                key={p.key}
                onClick={() => setRightPanel(p.key)}
                className="flex-1 py-3 font-black text-xs uppercase tracking-wider cursor-pointer"
                style={{
                  border: 'none',
                  borderRight: i < 3 ? '3px solid #1A1A1A' : 'none',
                  background: rightPanel === p.key ? '#FFE500' : '#F5F5F5',
                  color: '#1A1A1A',
                  letterSpacing: '0.03em',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Panel content */}
          <div className="flex-1 overflow-hidden">
            {rightPanel === 'analytics' ? (
              <AnalyticsPanel analytics={analytics} zones={zones} onAddVibe={() => setShowModal(true)} />
            ) : rightPanel === 'ai' ? (
              <GroqPanel zones={zones} />
            ) : rightPanel === 'comments' ? (
              <CommentsPanel />
            ) : (
              <GamificationPanel />
            )}
          </div>
        </div>
      </div>

      {/* Mobile bottom bar */}
      <div
        className="lg:hidden flex"
        style={{ borderTop: '3px solid #1A1A1A', height: '52px', flexShrink: 0 }}
      >
        {[
          { key: 'analytics',    label: '📊' },
          { key: 'ai',           label: '🤖' },
          { key: 'comments',     label: '💬' },
          { key: 'gamification', label: '🏆' },
        ].map((p, i) => (
          <button
            key={p.key}
            onClick={() => setRightPanel(p.key)}
            className="flex-1 font-black text-base"
            style={{
              border: 'none',
              borderRight: i < 3 ? '3px solid #1A1A1A' : 'none',
              background: rightPanel === p.key ? '#FFE500' : '#F5F5F5',
              cursor: 'pointer',
            }}
          >
            {p.label}
          </button>
        ))}
        <button
          onClick={() => setShowModal(true)}
          className="px-4 font-black text-xs uppercase tracking-wider"
          style={{ background: '#FF2D78', color: 'white', border: 'none', borderLeft: '3px solid #1A1A1A', cursor: 'pointer', minWidth: 60, flexShrink: 0 }}
        >
          +VIBE
        </button>
      </div>

      {/* Submit modal */}
      <SubmitModal open={showModal} onClose={handleModalClose} />
    </div>
  )
}
