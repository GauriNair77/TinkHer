import { useState, useEffect, useCallback } from 'react'
import { fetchComments, postComment, likeComment } from '../api/client'
import { MOOD_COLORS } from '../utils/moodColors'
import { recordComment } from '../utils/gamification'
import toast from 'react-hot-toast'

const ZONE_LIST = ['All', 'Library', 'Cafeteria', 'Sports Ground', 'Hostel', 'Main Building']
const ZONE_SHORT = { All: '🌐 ALL', Library: '📚 LIB', Cafeteria: '🍜 CAFE', 'Sports Ground': '⚽ SPORT', Hostel: '🛏 HOSTEL', 'Main Building': '🏛 MAIN' }
const MAX_CHARS = 280

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000
  if (diff < 60)    return `${Math.round(diff)}s ago`
  if (diff < 3600)  return `${Math.round(diff / 60)}m ago`
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`
  return `${Math.round(diff / 86400)}d ago`
}

const NEO_BTN = {
  background: '#1A1A1A', color: '#FFE500',
  border: '3px solid #1A1A1A', boxShadow: '4px 4px 0 #FFE500',
  fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900,
  cursor: 'pointer', padding: '7px 14px', fontSize: 12,
  textTransform: 'uppercase', letterSpacing: '0.05em',
}

export default function CommentsPanel() {
  const [selectedZone, setSelectedZone] = useState('All')
  const [comments, setComments]         = useState([])
  const [loading, setLoading]           = useState(false)
  const [text, setText]                 = useState('')
  const [mood, setMood]                 = useState('Neutral')
  const [postZone, setPostZone]         = useState('Main Building')
  const [submitting, setSubmitting]     = useState(false)
  const [showForm, setShowForm]         = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await fetchComments(selectedZone === 'All' ? '' : selectedZone)
      setComments(Array.isArray(data?.comments) ? data.comments : [])
    } catch { setComments([]) }
    finally { setLoading(false) }
  }, [selectedZone])

  useEffect(() => { load() }, [load])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    setSubmitting(true)
    try {
      await postComment({ text: text.trim(), zone: postZone, mood })
      toast.success('🔥 Confession dropped anonymously!')
      recordComment()
      window.dispatchEvent(new Event('auramap:points'))
      setText('')
      setShowForm(false)
      load()
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Post failed')
    } finally { setSubmitting(false) }
  }

  async function handleLike(id) {
    try {
      await likeComment(id)
      setComments(cs => cs.map(c => c._id === id ? { ...c, likes: c.likes + 1 } : c))
    } catch {/* ignore */}
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#F5F5F5' }}>

      {/* Header */}
      <div style={{
        padding: '8px 12px', borderBottom: '3px solid #1A1A1A',
        fontFamily: "'Space Grotesk', sans-serif", fontWeight: 900,
        fontSize: 13, background: '#B000FF', color: '#fff', letterSpacing: '-0.5px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span>💬 ANON CONFESSIONS</span>
        <button
          onClick={() => setShowForm(v => !v)}
          style={{
            background: showForm ? '#FFE500' : '#1A1A1A',
            color: showForm ? '#1A1A1A' : '#FFE500',
            border: '2px solid #FFE500',
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 900, fontSize: 10, cursor: 'pointer',
            padding: '3px 10px', textTransform: 'uppercase', letterSpacing: '0.05em',
          }}
        >
          {showForm ? '✕ CLOSE' : '✍️ CONFESS'}
        </button>
      </div>

      {/* Zone filter */}
      <div style={{ display:'flex', overflowX:'auto', borderBottom:'3px solid #1A1A1A', flexShrink:0, scrollbarWidth:'none', msOverflowStyle:'none' }}>
        {ZONE_LIST.map((z, i) => (
          <button key={z} onClick={() => setSelectedZone(z)} style={{
            flex:'0 0 auto', padding:'6px 9px', border:'none',
            borderRight: i < ZONE_LIST.length - 1 ? '2px solid #1A1A1A' : 'none',
            background: selectedZone === z ? '#FFE500' : '#F5F5F5',
            fontFamily:"'Space Grotesk', sans-serif", fontWeight:900,
            fontSize:9, cursor:'pointer', color:'#1A1A1A',
            textTransform:'uppercase', whiteSpace:'nowrap',
          }}>
            {ZONE_SHORT[z]}
          </button>
        ))}
      </div>

      {/* Comment list */}
      <div style={{ flex:1, overflowY:'auto', padding:10, display:'flex', flexDirection:'column', gap:8 }}>
        {loading ? (
          <div style={{ textAlign:'center', fontFamily:'Space Mono,monospace', fontSize:12, padding:24 }}>Loading gossip...</div>
        ) : comments.length === 0 ? (
          <div style={{ textAlign:'center', padding:32, fontFamily:'Space Mono,monospace', fontSize:12, color:'#888' }}>
            No confessions yet.<br/>Be the first to spill tea ☕
          </div>
        ) : comments.map(c => (
          <div key={c._id} style={{
            background:'#fff', border:'3px solid #1A1A1A',
            boxShadow:'4px 4px 0 #1A1A1A', padding:'8px 10px',
            fontFamily:"'Space Grotesk', sans-serif",
          }}>
            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:5 }}>
              <span style={{
                background: MOOD_COLORS[c.mood]?.hex ?? '#888', border:'2px solid #1A1A1A',
                padding:'1px 7px', fontSize:10, fontWeight:900, fontFamily:'Space Mono,monospace',
              }}>
                {MOOD_COLORS[c.mood]?.emoji} {c.mood}
              </span>
              <span style={{ fontWeight:900, fontSize:11, color:'#555' }}>📍 {c.zone}</span>
              <span style={{ marginLeft:'auto', fontFamily:'Space Mono,monospace', fontSize:10, color:'#999' }}>
                {timeAgo(c.timestamp)}
              </span>
            </div>
            <p style={{ margin:'0 0 6px', fontSize:13, fontWeight:600, lineHeight:1.45, wordBreak:'break-word' }}>
              {c.text}
            </p>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontSize:10, fontFamily:'Space Mono,monospace', color:'#999', fontWeight:700 }}>— {c.anonName}</span>
              <button onClick={() => handleLike(c._id)} style={{
                marginLeft:'auto', background:'none', border:'2px solid #1A1A1A',
                cursor:'pointer', padding:'2px 8px',
                fontFamily:'Space Mono,monospace', fontSize:11, fontWeight:900,
              }}>
                ❤️ {c.likes}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Post form – collapsible */}
      {showForm && <form onSubmit={handleSubmit} style={{
        borderTop:'3px solid #1A1A1A', padding:10, flexShrink:0,
        background:'#fff', display:'flex', flexDirection:'column', gap:8,
      }}>
        <div style={{ display:'flex', gap:6 }}>
          <select value={postZone} onChange={e => setPostZone(e.target.value)} style={{
            flex:1, border:'3px solid #1A1A1A', padding:'4px 6px',
            fontFamily:'Space Mono,monospace', fontSize:11, fontWeight:700, cursor:'pointer',
          }}>
            {ZONE_LIST.filter(z => z !== 'All').map(z => <option key={z}>{z}</option>)}
          </select>
          <select value={mood} onChange={e => setMood(e.target.value)} style={{
            flex:1, border:'3px solid #1A1A1A', padding:'4px 6px',
            fontFamily:'Space Mono,monospace', fontSize:11, fontWeight:700, cursor:'pointer',
            background: MOOD_COLORS[mood]?.hex ?? '#fff',
          }}>
            {Object.keys(MOOD_COLORS).map(m => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div style={{ position:'relative' }}>
          <textarea
            value={text}
            onChange={e => setText(e.target.value.slice(0, MAX_CHARS))}
            placeholder="Spill your campus tea anonymously... (280 chars)"
            rows={3}
            style={{
              width:'100%', resize:'none', boxSizing:'border-box',
              border:`3px solid ${text.length >= MAX_CHARS ? '#FF2D78' : '#1A1A1A'}`,
              padding:'7px 9px', fontFamily:"'Space Grotesk', sans-serif", fontSize:13, fontWeight:500,
            }}
          />
          <span style={{
            position:'absolute', bottom:6, right:8,
            fontFamily:'Space Mono,monospace', fontSize:10,
            color: text.length >= MAX_CHARS ? '#FF2D78' : '#999', fontWeight:700,
          }}>
            {text.length}/{MAX_CHARS}
          </span>
        </div>
        <button type="submit" disabled={submitting || !text.trim()} style={{
          ...NEO_BTN, opacity: submitting || !text.trim() ? 0.5 : 1,
          cursor: submitting || !text.trim() ? 'not-allowed' : 'pointer',
        }}>
          {submitting ? '⏳ Dropping...' : '🔥 CONFESS ANONYMOUSLY'}
        </button>
      </form>}
    </div>
  )
}
