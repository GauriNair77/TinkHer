import { useState } from 'react'
import {
  MapContainer, TileLayer, Polygon,
  Marker, Popup, useMap,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { ZONE_POLYGONS, CAMPUS_CENTER } from '../utils/zones'
import { MOOD_COLORS } from '../utils/moodColors'
import { roastZone } from '../api/client'

// Fix Vite + Leaflet icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Build a colourful DivIcon label for each zone
function makeLabelIcon(zone) {
  const color = MOOD_COLORS[zone?.dominantMood || 'Neutral']?.hex ?? '#888'
  return L.divIcon({
    className: '',
    html: `<div style="
      background:${color};
      border:3px solid #1A1A1A;
      box-shadow:3px 3px 0 #1A1A1A;
      padding:3px 8px;
      font-family:'Space Grotesk',sans-serif;
      font-weight:900;
      font-size:12px;
      white-space:nowrap;
      pointer-events:none;
      color:#1A1A1A;
    ">${zone.icon} ${zone.label}</div>`,
    iconAnchor: [50, 12],
    iconSize:   [100, 24],
  })
}

function zoneColor(zone) {
  return MOOD_COLORS[zone?.dominantMood || 'Neutral']?.hex ?? '#888888'
}
function zoneOpacity(zone) {
  return 0.35 + ((zone?.stressLevel ?? 40) / 100) * 0.45
}

// Zoom-to-zone helper
function FlyTo({ target }) {
  const map = useMap()
  if (target) map.flyTo(target.center, 18, { duration: 1 })
  return null
}

export default function AuraMap({ zones = [], onZoneSelect }) {
  const [roastText, setRoastText] = useState(null)
  const [loadingRoast, setLoadingRoast] = useState(false)
  const [activeZone, setActiveZone] = useState(null)

  const enriched = ZONE_POLYGONS.map(poly => ({
    ...poly,
    ...(zones.find(z => z.id === poly.id) || {}),
  }))

  async function handleZoneClick(zone) {
    setActiveZone(zone)
    onZoneSelect?.(zone)
    setLoadingRoast(true)
    setRoastText(null)
    try {
      const { data } = await roastZone(zone.id, zone.dominantMood ?? 'Neutral', zone.stressLevel ?? 50)
      setRoastText(data.roast)
    } catch {
      setRoastText('⚡ AI too stressed to roast right now lol')
    } finally {
      setLoadingRoast(false)
    }
  }

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', border: '3px solid #1A1A1A' }}>

      {/* ── Header bar ── */}
      <div style={{
        background: '#FFE500', borderBottom: '3px solid #1A1A1A',
        padding: '7px 12px', display: 'flex', alignItems: 'center', gap: 8,
        fontFamily: "'Space Grotesk', sans-serif", flexShrink: 0, zIndex: 2,
      }}>
        <span style={{ fontWeight: 900, fontSize: 13, letterSpacing: '-0.5px' }}>
          📍 SAHRDAYA LIVE AURA MAP
        </span>
        <span style={{
          background: '#1A1A1A', color: '#00FF7F',
          padding: '1px 7px', fontSize: 10, fontFamily: 'Space Mono, monospace',
          fontWeight: 700, border: '2px solid #00FF7F',
          animation: 'pulse 1.5s infinite',
        }}>● LIVE</span>
        <span style={{ marginLeft: 'auto', fontSize: 10, fontFamily: 'Space Mono, monospace', opacity: 0.65 }}>
          Kodakara · Thrissur · Kerala
        </span>
      </div>

      {/* ── Map fills remaining space ── */}
      <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
        <MapContainer
          center={[CAMPUS_CENTER[1], CAMPUS_CENTER[0]]}
          zoom={17}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
          scrollWheelZoom={true}
          attributionControl={false}
        >
          {/* Colourful Voyager tiles — free, no token */}
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            attribution="&copy; CartoDB"
            maxZoom={20}
          />

          <FlyTo target={activeZone} />

          {/* Zone fill polygons */}
          {enriched.map(zone => (
            <Polygon
              key={zone.id}
              positions={zone.polygon}
              pathOptions={{
                color: '#1A1A1A',
                weight: 4,
                fillColor: zoneColor(zone),
                fillOpacity: zoneOpacity(zone),
                dashArray: (zone.stressLevel ?? 0) >= 75 ? '8 5' : null,
              }}
              eventHandlers={{ click: () => handleZoneClick(zone) }}
            />
          ))}

          {/* Zone label markers */}
          {enriched.map(zone => (
            <Marker
              key={`lbl-${zone.id}`}
              position={zone.center}
              icon={makeLabelIcon(zone)}
              eventHandlers={{ click: () => handleZoneClick(zone) }}
            >
              <Popup>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', minWidth: 170 }}>
                  <div style={{ fontWeight: 900, fontSize: 16, marginBottom: 3 }}>
                    {zone.icon} {zone.label}
                  </div>
                  <div style={{ fontSize: 11, color: '#666', marginBottom: 6 }}>{zone.description}</div>
                  {zone.dominantMood && (
                    <div style={{ background: zoneColor(zone), border: '2px solid #1A1A1A', padding: '2px 8px', display: 'inline-block', fontWeight: 900, fontSize: 12, marginBottom: 4 }}>
                      {MOOD_COLORS[zone.dominantMood]?.emoji} {zone.dominantMood} vibes
                    </div>
                  )}
                  <div style={{ fontSize: 11, marginTop: 4, display: 'flex', gap: 10 }}>
                    {zone.reportCount != null && <span>📊 {zone.reportCount} reports</span>}
                    {zone.stressLevel  != null && <span>⚡ {zone.stressLevel}% stress</span>}
                  </div>
                  <div style={{ fontSize: 10, color: '#999', marginTop: 6 }}>Click zone polygon for AI roast ⚡</div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* ── AI Roast strip ── */}
        {(loadingRoast || roastText) && (
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 1000,
            background: '#FF2D78', color: '#fff', borderTop: '3px solid #1A1A1A',
            padding: '7px 12px', fontFamily: 'Space Mono, monospace', fontSize: 12, fontWeight: 700,
          }}>
            {loadingRoast
              ? <span style={{ animation: 'pulse 1s infinite' }}>🤖 Groq AI is judging this zone with full disrespect...</span>
              : `🤖 ${roastText}`}
          </div>
        )}

        {/* ── Mood legend ── */}
        <div style={{
          position: 'absolute', top: 8, right: 8, zIndex: 1000,
          background: '#fff', border: '3px solid #1A1A1A', boxShadow: '4px 4px 0 #1A1A1A',
          padding: '7px 9px', display: 'flex', flexDirection: 'column', gap: 4,
          fontFamily: 'Space Mono, monospace', fontSize: 11, fontWeight: 700,
        }}>
          <div style={{ fontWeight: 900, fontSize: 10, marginBottom: 2, fontFamily: "'Space Grotesk', sans-serif" }}>CAMPUS VIBES</div>
          {Object.entries(MOOD_COLORS).map(([mood, cfg]) => (
            <div key={mood} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 13, height: 13, background: cfg.hex, border: '2px solid #1A1A1A', flexShrink: 0 }} />
              {cfg.emoji} {mood}
            </div>
          ))}
        </div>

        {/* ── Zone quick-pick buttons ── */}
        <div style={{
          position: 'absolute', bottom: roastText || loadingRoast ? 52 : 8, left: 8,
          zIndex: 1000, display: 'flex', flexDirection: 'column', gap: 4,
        }}>
          {enriched.map(zone => {
            const stress = zone.stressLevel ?? 0
            return (
              <button
                key={zone.id}
                onClick={() => handleZoneClick(zone)}
                style={{
                  background: zoneColor(zone),
                  border: '2px solid #1A1A1A', boxShadow: '2px 2px 0 #1A1A1A',
                  padding: '3px 9px', cursor: 'pointer',
                  fontFamily: 'Space Mono, monospace', fontSize: 10, fontWeight: 700,
                  display: 'flex', alignItems: 'center', gap: 5,
                  outline: activeZone?.id === zone.id ? '3px solid #FF2D78' : 'none',
                }}
              >
                {zone.icon} {zone.label}
                {stress >= 75 && <span style={{ fontSize: 8, background: '#FF2D78', color: '#fff', padding: '1px 4px', marginLeft: 2 }}>🔥HOT</span>}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
