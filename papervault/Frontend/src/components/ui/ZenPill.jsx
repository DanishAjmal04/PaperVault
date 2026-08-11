import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Timer, X } from 'lucide-react'
import './ZenPill.css'

export default function ZenPill() {
  const [timeLeft,  setTimeLeft]  = useState(null)
  const [duration,  setDuration]  = useState(null)
  const [running,   setRunning]   = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const nav      = useNavigate()
  const location = useLocation()

  // localStorage se sync karo
  useEffect(() => {
    const sync = () => {
      const r  = localStorage.getItem('zen_running')   === 'true'
      const tl = parseInt(localStorage.getItem('zen_timeleft')  || '0')
      const d  = parseInt(localStorage.getItem('zen_duration')  || '0')
      setRunning(r)
      setTimeLeft(tl)
      setDuration(d)
      if (r) setDismissed(false)
    }

    sync()
    const interval = setInterval(sync, 500)
    return () => clearInterval(interval)
  }, [])

  const formatTime = (s) => {
    if (!s && s !== 0) return '00:00'
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const progress = duration > 0 ? 1 - timeLeft / duration : 0
  const circumference = 2 * Math.PI * 14
  const strokeOffset  = circumference * (1 - progress)

  // Zen Mode page pe mat dikhao, ya dismissed ho, ya running nahi
  const isZenPage = location.pathname === '/zen-mode'
  if (!running || dismissed || isZenPage || !timeLeft) return null

  return (
    <div className="zen-pill" onClick={() => nav('/zen-mode')}>
      <div className="zp-ring">
        <svg viewBox="0 0 32 32" className="zp-svg">
          <circle cx="16" cy="16" r="14" className="zp-bg" />
          <circle
            cx="16" cy="16" r="14"
            className="zp-fill"
            strokeDasharray={circumference}
            strokeDashoffset={strokeOffset}
          />
        </svg>
        <Timer size={11} className="zp-icon" />
      </div>

      <span className="zp-time">{formatTime(timeLeft)}</span>
      <span className="zp-label">focusing</span>

      <button
        className="zp-close"
        onClick={e => { e.stopPropagation(); setDismissed(true) }}
      >
        <X size={11} />
      </button>
    </div>
  )
}