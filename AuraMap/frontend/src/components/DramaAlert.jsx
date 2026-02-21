import { useState, useEffect } from 'react'

export default function DramaAlert({ stressPercent }) {
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (stressPercent >= 75 && !dismissed) setVisible(true)
    else setVisible(false)
  }, [stressPercent, dismissed])

  if (!visible) return null

  return (
    <div
      className="alert-slide fixed top-14 left-0 right-0 z-50 flex items-center justify-between px-4 py-2"
      style={{
        background: '#B000FF',
        border: '3px solid #FFE500',
        borderTop: 'none',
        boxShadow: '0 4px 0 #FFE500',
        color: 'white',
      }}
    >
      <div className="flex items-center gap-3 font-black text-sm uppercase tracking-widest">
        <span className="text-xl pulse-danger inline-block">🚨</span>
        CAMPUS DRAMA ALERT — {stressPercent}% STRESS DETECTED — Students are not okay —{' '}
        <span style={{ color: '#FFE500' }}>THIS IS NOT A DRILL</span>
        <span className="text-xl">🚨</span>
      </div>
      <button
        onClick={() => { setDismissed(true); setVisible(false) }}
        className="ml-4 font-black text-white text-lg hover:opacity-70"
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        ✕
      </button>
    </div>
  )
}
