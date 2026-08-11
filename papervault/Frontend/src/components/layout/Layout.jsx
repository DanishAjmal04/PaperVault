import { useState, useEffect, useRef } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Trophy, Zap, Sun, Moon, Timer, X, Lock, Unlock, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import './Layout.css'

export default function Layout() {
  const nav      = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  const [light, setLight] = useState(false)

  // ── Global Zen Timer ───────────────────────────
  const [zenRunning,   setZenRunning]   = useState(false)
  const [zenTimeLeft,  setZenTimeLeft]  = useState(25 * 60)
  const [zenDuration,  setZenDuration]  = useState(25 * 60)
  const [zenCompleted, setZenCompleted] = useState(false)

  // ── Focus Lock ────────────────────────────────
  const [focusLocked,      setFocusLocked]      = useState(false)
  const [unlockMethod,     setUnlockMethod]      = useState('button')
  const [lockPassword,     setLockPassword]      = useState('')
  const [unlockInput,      setUnlockInput]       = useState('')
  const [lockError,        setLockError]         = useState('')
  const [unlockBreathDone, setUnlockBreathDone]  = useState(false)
  const [breathingActive,  setBreathingActive]   = useState(false)
  const [breathPhase,      setBreathPhase]       = useState(0)
  const [breathCount,      setBreathCount]       = useState(0)
  const [breathProgress,   setBreathProgress]    = useState(0)

  const timerRef  = useRef(null)
  const breathRef = useRef(null)

  const BREATHING_PHASES = [
    { label: 'Inhale', duration: 4, color: 'var(--teal)'   },
    { label: 'Hold',   duration: 7, color: 'var(--accent)' },
    { label: 'Exhale', duration: 8, color: 'var(--coral)'  },
  ]

  // ── Timer ──────────────────────────────────────
  useEffect(() => {
    if (zenRunning && zenTimeLeft > 0) {
      timerRef.current = setInterval(() => {
        setZenTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current)
            setZenRunning(false)
            setZenCompleted(true)
            setFocusLocked(true)
            return 0
          }
          return t - 1
        })
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [zenRunning])

  // ── Focus lock keyboard + scroll block ─────────
  useEffect(() => {
    if (!focusLocked) return
    const block = (e) => e.preventDefault()
    document.addEventListener('keydown', block)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', block)
      document.body.style.overflow = ''
    }
  }, [focusLocked])

  // ── Breathing ──────────────────────────────────
  useEffect(() => {
    if (!breathingActive) {
      clearInterval(breathRef.current)
      setBreathProgress(0)
      return
    }
    let phase   = breathPhase
    let elapsed = 0
    const tick  = 50

    breathRef.current = setInterval(() => {
      const phaseDur = BREATHING_PHASES[phase].duration * 1000
      elapsed += tick
      setBreathProgress(elapsed / phaseDur)
      if (elapsed >= phaseDur) {
        elapsed = 0
        phase   = (phase + 1) % BREATHING_PHASES.length
        setBreathPhase(phase)
        setBreathProgress(0)
        if (phase === 0) {
          setBreathCount(c => {
            const next = c + 1
            if (next >= 3 && unlockMethod === 'breathing') setUnlockBreathDone(true)
            return next
          })
        }
      }
    }, tick)

    return () => clearInterval(breathRef.current)
  }, [breathingActive, unlockMethod])

  // ── Light mode ─────────────────────────────────
  useEffect(() => {
    if (light) document.documentElement.classList.add('light')
    else        document.documentElement.classList.remove('light')
  }, [light])

  // ── Unlock ─────────────────────────────────────
  const tryUnlock = () => {
    if (unlockMethod === 'button') {
      doUnlock()
    } else if (unlockMethod === 'password') {
      if (unlockInput === lockPassword) doUnlock()
      else setLockError('Wrong password. Try again.')
    } else if (unlockMethod === 'breathing') {
      if (unlockBreathDone) doUnlock()
      else setLockError('Complete 3 breathing cycles first.')
    }
  }

  const doUnlock = () => {
    setFocusLocked(false)
    setUnlockInput('')
    setLockError('')
    setBreathingActive(false)
    setBreathCount(0)
    setBreathPhase(0)
    setUnlockBreathDone(false)
  }

  // ── Logout ─────────────────────────────────────
  const handleLogout = async () => {
    await logout()
    nav('/login')
  }

  // ── Helpers ────────────────────────────────────
  const formatTime = (s) => {
    const m   = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const userInitials = user?.username?.slice(0, 2).toUpperCase() || 'PV'

  const progress      = 1 - zenTimeLeft / zenDuration
  const circumference = 2 * Math.PI * 14
  const strokeOffset  = circumference * (1 - progress)
  const isZenPage     = location.pathname === '/zen-mode'
  const currentPhase  = BREATHING_PHASES[breathPhase]

  return (
    <div className="layout">

      <header className="topbar">
        <div className="topbar-logo" onClick={() => nav('/dashboard')}>
          <span className="logo-paper">Paper</span>
          <span className="logo-vault">Vault</span>
        </div>

        <div className="topbar-center">
          <Zap size={13} className="topbar-icon" />
          <span className="topbar-streak">
            {user?.username ? `Hey, ${user.username} 👋` : '12 day streak 🔥'}
          </span>
        </div>

        <div className="topbar-right">
          <div className="points-badge">
            <Trophy size={13} style={{ color: 'var(--amber)' }} />
            <span>Zen Points</span>
          </div>

          {user?.city && (
            <div className="rank-badge">{user.city}</div>
          )}

          <button className="theme-toggle" onClick={() => setLight(p => !p)} title="Toggle theme">
            {light ? <Moon size={15} /> : <Sun size={15} />}
          </button>

          <div className="user-menu">
            <div className="user-avatar" title={user?.email || ''}>
              {userInitials}
            </div>
            <button className="logout-btn" onClick={handleLogout} title="Logout">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="page-content">
        <Outlet context={{
          zenRunning,    setZenRunning,
          zenTimeLeft,   setZenTimeLeft,
          zenDuration,   setZenDuration,
          zenCompleted,  setZenCompleted,
          focusLocked,   setFocusLocked,
          unlockMethod,  setUnlockMethod,
          lockPassword,  setLockPassword,
        }} />
      </main>

      {/* Floating Zen Pill */}
      {zenRunning && !isZenPage && (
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
          <span className="zp-time">{formatTime(zenTimeLeft)}</span>
          <span className="zp-label">focusing</span>
          <button
            className="zp-close"
            onClick={e => { e.stopPropagation(); setZenRunning(false) }}
          >
            <X size={11} />
          </button>
        </div>
      )}

      {/* Global Focus Lock Overlay */}
      {focusLocked && (
        <div className="global-lock-overlay">
          <div className="global-lock-modal">

            <div className="lock-icon-wrap">
              <Lock size={28} />
            </div>

            <h2 className="lock-title">
              {zenCompleted ? 'Session Complete! 🎉' : 'Focus Lock Active'}
            </h2>
            <p className="lock-sub">
              {zenCompleted
                ? `You earned ${Math.floor(zenDuration / 60) * 10} Zen Points this session.`
                : 'Timer is running. Stay focused.'}
            </p>

            <div className="unlock-method-tabs">
              {['button', 'password', 'breathing'].map(m => (
                <button
                  key={m}
                  className={`um-tab ${unlockMethod === m ? 'active' : ''}`}
                  onClick={() => { setUnlockMethod(m); setLockError('') }}
                >
                  {m === 'button' ? 'One Click' : m === 'password' ? 'Password' : 'Breathing'}
                </button>
              ))}
            </div>

            {unlockMethod === 'password' && (
              <input
                className="unlock-input"
                type="password"
                placeholder="Enter your password"
                value={unlockInput}
                autoFocus
                onChange={e => { setUnlockInput(e.target.value); setLockError('') }}
                onKeyDown={e => e.key === 'Enter' && tryUnlock()}
              />
            )}

            {unlockMethod === 'breathing' && (
              <div className="unlock-breath">
                <div
                  className="breath-mini-circle"
                  style={{
                    transform:  `scale(${0.8 + breathProgress * 0.4})`,
                    background: currentPhase.color,
                    opacity:    0.85,
                  }}
                />
                <p className="breath-mini-label">{currentPhase.label}</p>
                <p className="breath-mini-count">{breathCount} / 3 cycles</p>
                {!breathingActive && (
                  <button className="breath-start-btn" onClick={() => setBreathingActive(true)}>
                    Start Breathing
                  </button>
                )}
                {unlockBreathDone && <p className="breath-done">✓ 3 cycles complete!</p>}
              </div>
            )}

            {lockError && <p className="lock-error">{lockError}</p>}

            <button
              className="unlock-btn"
              onClick={tryUnlock}
              disabled={unlockMethod === 'breathing' && !unlockBreathDone}
            >
              <Unlock size={15} /> Unlock
            </button>

          </div>
        </div>
      )}

    </div>
  )
}