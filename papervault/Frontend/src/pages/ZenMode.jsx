import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  Play, Pause, RotateCcw, Lock, Unlock, CheckSquare,
  Square, Volume2, VolumeX, Plus, X, Star
} from 'lucide-react'
import './ZenMode.css'

const DURATIONS = [
  { label: '15 min', value: 15 * 60 },
  { label: '25 min', value: 25 * 60 },
  { label: '45 min', value: 45 * 60 },
  { label: '1 hr',   value: 60 * 60 },
  { label: '2 hr',   value: 120 * 60 },
]

const SOUNDS = [
  {
    id: 'lofi',
    label: 'Lofi',
    emoji: '🎵',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 'rain',
    label: 'Rain',
    emoji: '🌧️',
    url: 'https://assets.mixkit.co/active_storage/sfx/2515/2515-preview.mp3',
  },
  {
    id: 'classical',
    label: 'Classical',
    emoji: '🎻',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
  },
  {
    id: 'none',
    label: 'Silent',
    emoji: '🔇',
    url: null,
  },
]

export default function ZenMode() {
  const {
    zenRunning,  setZenRunning,
    zenTimeLeft, setZenTimeLeft,
    zenDuration, setZenDuration,
  } = useOutletContext()

  const [activeSound,     setActiveSound]     = useState('none')
  const [muted,           setMuted]           = useState(false)
  const [tab,             setTab]             = useState('timer')
  const [tasks,           setTasks]           = useState([
    { id: 1, text: 'Revise Chapter 5 — Organic Chemistry', done: false },
    { id: 2, text: 'Solve 10 MCQs from 2022 paper',        done: false },
    { id: 3, text: 'Review examiner report notes',          done: false },
  ])
  const [newTask,          setNewTask]         = useState('')
  const [focusLocked,      setFocusLocked]     = useState(false)
  const [lockPassword,     setLockPassword]    = useState('')
  const [unlockInput,      setUnlockInput]     = useState('')
  const [unlockMethod,     setUnlockMethod]    = useState('button')
  const [lockError,        setLockError]       = useState('')
  const [showReceipt,      setShowReceipt]     = useState(false)
  const [sessionStats,     setSessionStats]    = useState(null)
  const [completed,        setCompleted]       = useState(false)
  const [customMinutes,    setCustomMinutes]   = useState('')
  const [customError,      setCustomError]     = useState('')
  const [editingTime,      setEditingTime]     = useState(false)
  const [editInput,        setEditInput]       = useState('')

  const audioRef     = useRef(null)
  const tabPenalty   = useRef(false)
  const tasksAtStart = useRef(0)

  // ── Audio management
  useEffect(() => {
    const sound = SOUNDS.find(s => s.id === activeSound)

    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }

    if (sound?.url) {
      const audio       = new Audio(sound.url)
      audio.loop        = true
      audio.volume      = muted ? 0 : 0.4
      audioRef.current  = audio
      if (zenRunning) audio.play().catch(() => {})
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [activeSound])

  // Play/pause audio with timer
  useEffect(() => {
    if (!audioRef.current) return
    if (zenRunning) {
      audioRef.current.play().catch(() => {})
    } else {
      audioRef.current.pause()
    }
  }, [zenRunning])

  // Mute/unmute
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : 0.4
    }
  }, [muted])

  // Session complete
  useEffect(() => {
    if (zenTimeLeft === 0 && !completed && sessionStats === null) {
      handleSessionComplete()
    }
  }, [zenTimeLeft])

  // Focus lock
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

  // ── Format time
  const formatTime = (s) => {
    const h   = Math.floor(s / 3600)
    const m   = Math.floor((s % 3600) / 60)
    const sec = s % 60
    if (h > 0) {
      return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
    }
    return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
  }

  // ── Apply edited time
  const applyEditTime = () => {
    setEditingTime(false)
    const parts = editInput.trim().split(':').map(Number)
    let totalSeconds = 0

    if (parts.length === 3) {
      const [h, m, s] = parts
      totalSeconds = (h * 3600) + (m * 60) + (s || 0)
    } else if (parts.length === 2) {
      const [m, s] = parts
      totalSeconds = (m * 60) + (s || 0)
    } else if (parts.length === 1 && !isNaN(parts[0])) {
      totalSeconds = parts[0] * 60
    }

    if (!totalSeconds || totalSeconds < 10 || totalSeconds > 86399) return
    setZenDuration(totalSeconds)
    setZenTimeLeft(totalSeconds)
    setCompleted(false)
  }

  const handleStart = () => {
    if (!zenRunning) tasksAtStart.current = tasks.filter(t => t.done).length
    setZenRunning(r => !r)
    setCompleted(false)
    tabPenalty.current = false
  }

  const handleReset = () => {
    setZenRunning(false)
    setCompleted(false)
    setZenTimeLeft(zenDuration)
    setFocusLocked(false)
    setSessionStats(null)
    tabPenalty.current = false
    if (audioRef.current) audioRef.current.pause()
  }

  const handleDurationChange = (val) => {
    if (zenRunning) return
    setZenDuration(val)
    setZenTimeLeft(val)
    setCompleted(false)
  }

  const applyCustomDuration = () => {
    const val = parseInt(customMinutes)
    if (!customMinutes || isNaN(val)) { setCustomError('Enter a number.'); return }
    if (val < 1 || val > 1439)        { setCustomError('1 to 1439 mins only.'); return }
    const seconds = val * 60
    setZenDuration(seconds)
    setZenTimeLeft(seconds)
    setCompleted(false)
    setCustomMinutes('')
    setCustomError('')
  }

  const handleSessionComplete = () => {
    setCompleted(true)
    setZenRunning(false)
    setFocusLocked(true)
    if (audioRef.current) audioRef.current.pause()
    const tasksDone = Math.max(0, tasks.filter(t => t.done).length - tasksAtStart.current)
    setSessionStats({ duration: zenDuration, tasksDone, sound: activeSound })
    setTimeout(() => setShowReceipt(true), 600)
  }

  const addTask = () => {
    if (!newTask.trim()) return
    setTasks(t => [...t, { id: Date.now(), text: newTask.trim(), done: false }])
    setNewTask('')
  }

  const toggleTask = (id) => {
    setTasks(t => t.map(task => {
      if (task.id !== id) return task
      return { ...task, done: !task.done }
    }))
  }

  const removeTask = (id) => setTasks(t => t.filter(task => task.id !== id))

  const tryUnlock = () => {
    if (unlockMethod === 'button') {
      setFocusLocked(false); setUnlockInput(''); setLockError('')
    } else if (unlockMethod === 'password') {
      if (unlockInput === lockPassword) {
        setFocusLocked(false); setUnlockInput(''); setLockError('')
      } else {
        setLockError('Wrong password. Try again.')
      }
    }
  }

  const progress      = 1 - zenTimeLeft / zenDuration
  const circumference = 2 * Math.PI * 108
  const strokeOffset  = circumference * (1 - progress)

  return (
    <div className="zen-page">

      {/* Focus Lock Overlay */}
      {focusLocked && (
        <div className="lock-overlay">
          <div className="lock-modal">
            <div className="lock-icon-wrap"><Lock size={28} /></div>
            <h2 className="lock-title">{completed ? 'Session Complete!' : 'Focus Lock Active'}</h2>
            <p className="lock-sub">
              {completed ? 'Session finished. Well done!' : 'Timer is running. Stay focused.'}
            </p>

            <div className="unlock-method-tabs">
              {['button', 'password'].map(m => (
                <button key={m}
                  className={`um-tab ${unlockMethod === m ? 'active' : ''}`}
                  onClick={() => { setUnlockMethod(m); setLockError('') }}
                >
                  {m === 'button' ? 'One Click' : 'Password'}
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

            {lockError && <p className="lock-error">{lockError}</p>}

            <button className="unlock-btn" onClick={tryUnlock}>
              <Unlock size={15} /> Unlock
            </button>

            {completed && (
              <button className="view-receipt-btn" onClick={() => setShowReceipt(true)}>
                View Session Receipt
              </button>
            )}
          </div>
        </div>
      )}

      {/* Receipt */}
      {showReceipt && sessionStats && (
        <div className="receipt-overlay" onClick={() => setShowReceipt(false)}>
          <div className="receipt-modal" onClick={e => e.stopPropagation()}>
            <div className="receipt-top">
              <Star size={22} style={{ color: 'var(--amber)' }} />
              <h2 className="receipt-title">Session Complete!</h2>
              <p className="receipt-sub">Great work. Here's your summary.</p>
            </div>
            <div className="receipt-rows">
              <div className="receipt-row">
                <span>Duration</span>
                <span>{formatTime(sessionStats.duration)}</span>
              </div>
              <div className="receipt-row">
                <span>Sound</span>
                <span style={{ textTransform: 'capitalize' }}>{sessionStats.sound}</span>
              </div>
              <div className="receipt-row">
                <span>Tasks Completed</span>
                <span>{sessionStats.tasksDone}</span>
              </div>
            </div>
            <button className="receipt-close" onClick={() => setShowReceipt(false)}>Done</button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="zen-page-header fade-up">
        <div className="zen-page-badge"><Lock size={11} /><span>Focus Lock Enabled</span></div>
        <h1 className="zen-page-title">Zen Mode</h1>
        <p className="zen-page-sub">Deep focus sessions with ambient sounds</p>
      </div>

      <div className="zen-layout fade-up-1">

        {/* Left Panel */}
        <div className="zen-left">

          {/* Duration pills */}
          <div className="zen-card">
            <p className="zc-label">Session Duration</p>
            <div className="duration-pills">
              {DURATIONS.map(d => (
                <button key={d.value}
                  className={`dur-pill ${zenDuration === d.value ? 'active' : ''}`}
                  onClick={() => handleDurationChange(d.value)}
                  disabled={zenRunning}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <div className="custom-duration-row">
              <input
                className="custom-dur-input"
                type="number" min="1" max="1439"
                placeholder="Custom mins..."
                value={customMinutes}
                disabled={zenRunning}
                onChange={e => { setCustomMinutes(e.target.value); setCustomError('') }}
                onKeyDown={e => e.key === 'Enter' && applyCustomDuration()}
              />
              <button className="custom-dur-btn" onClick={applyCustomDuration} disabled={zenRunning}>
                Set
              </button>
            </div>
            {customError && <p className="custom-dur-error">{customError}</p>}
          </div>

          {/* Timer Circle */}
          <div className="zen-card timer-card">
            <div className="timer-wrap">
              <svg className="timer-circle-svg" viewBox="0 0 240 240">
                <circle cx="120" cy="120" r="108" className="tc-bg" />
                <circle cx="120" cy="120" r="108" className="tc-fill"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  style={{
                    stroke: completed ? 'var(--amber)' : zenRunning ? 'var(--teal)' : 'var(--accent)'
                  }}
                />
              </svg>
              <div className="timer-center-content">
                {editingTime ? (
                  <input
                    className="tc-time-input"
                    type="text"
                    value={editInput}
                    autoFocus
                    onChange={e => setEditInput(e.target.value)}
                    onBlur={applyEditTime}
                    onKeyDown={e => {
                      if (e.key === 'Enter')  applyEditTime()
                      if (e.key === 'Escape') setEditingTime(false)
                    }}
                    placeholder="e.g. 1:30:00"
                  />
                ) : (
                  <span
                    className="tc-time"
                    title={zenRunning ? '' : 'Click to edit'}
                    style={{
                      color: completed ? 'var(--amber)' : zenRunning ? 'var(--teal)' : 'var(--text)',
                      cursor: zenRunning || completed ? 'default' : 'pointer',
                    }}
                    onClick={() => {
                      if (zenRunning || completed) return
                      setEditInput(formatTime(zenTimeLeft))
                      setEditingTime(true)
                    }}
                  >
                    {formatTime(zenTimeLeft)}
                  </span>
                )}
                <span className="tc-status">
                  {completed   ? '🎉 done!'     :
                   zenRunning  ? 'focusing...'  :
                   editingTime ? 'editing...'   :
                   'click to edit'}
                </span>
              </div>
            </div>

            <div className="timer-controls">
              <button className="tc-btn reset" onClick={handleReset}>
                <RotateCcw size={16} />
              </button>
              <button
                className={`tc-btn play ${zenRunning ? 'pause' : 'start'}`}
                onClick={handleStart}
                disabled={completed}
              >
                {zenRunning ? <Pause size={20} /> : <Play size={20} />}
                {zenRunning ? 'Pause' : 'Start Focus'}
              </button>
              <button
                className={`tc-btn lock-btn ${focusLocked ? 'locked' : ''}`}
                onClick={() => setFocusLocked(f => !f)}
              >
                {focusLocked ? <Lock size={16} /> : <Unlock size={16} />}
              </button>
            </div>
          </div>

          {/* Sound */}
          <div className="zen-card">
            <div className="zc-row">
              <p className="zc-label">Ambient Sound</p>
              <button className="mute-btn" onClick={() => setMuted(m => !m)}>
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </div>
            <div className="sound-grid">
              {SOUNDS.map(s => (
                <button key={s.id}
                  className={`sound-btn ${activeSound === s.id ? 'active' : ''}`}
                  onClick={() => setActiveSound(s.id)}
                >
                  <span className="sound-emoji">{s.emoji}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
            {activeSound !== 'none' && (
              <p className="sound-playing-label">
                🎧 {SOUNDS.find(s => s.id === activeSound)?.label} —
                {zenRunning ? ' playing' : ' will play when started'}
              </p>
            )}
          </div>

          {/* Focus Lock Setup */}
          <div className="zen-card">
            <p className="zc-label">Focus Lock Setup</p>
            <p className="zc-sub">Set unlock method for when session ends</p>
            <div className="lock-method-select">
              {['button', 'password'].map(m => (
                <button key={m}
                  className={`lm-btn ${unlockMethod === m ? 'active' : ''}`}
                  onClick={() => setUnlockMethod(m)}
                >
                  {m === 'button' ? '👆 One Click' : '🔑 Password'}
                </button>
              ))}
            </div>
            {unlockMethod === 'password' && (
              <input
                className="password-set-input"
                type="password"
                placeholder="Set your unlock password..."
                value={lockPassword}
                onChange={e => setLockPassword(e.target.value)}
              />
            )}
          </div>

        </div>

        {/* Right Panel */}
        <div className="zen-right">
          <div className="zen-tabs">
            <button className={`z-tab ${tab === 'timer' ? 'active' : ''}`} onClick={() => setTab('timer')}>
              Overview
            </button>
            <button className={`z-tab ${tab === 'tasks' ? 'active' : ''}`} onClick={() => setTab('tasks')}>
              Tasks
              {tasks.filter(t => !t.done).length > 0 && (
                <span className="tab-badge">{tasks.filter(t => !t.done).length}</span>
              )}
            </button>
          </div>

          {/* Overview Tab */}
          {tab === 'timer' && (
            <div className="tab-content">
              <div className="overview-stats">
                <div className="ov-stat">
                  <span className="ov-val" style={{ color: 'var(--teal)' }}>
                    {formatTime(zenDuration - zenTimeLeft)}
                  </span>
                  <span className="ov-lbl">Time Elapsed</span>
                </div>
                <div className="ov-stat">
                  <span className="ov-val" style={{ color: 'var(--accent)' }}>
                    {Math.round(progress * 100)}%
                  </span>
                  <span className="ov-lbl">Progress</span>
                </div>
                <div className="ov-stat">
                  <span className="ov-val" style={{ color: 'var(--green)' }}>
                    {tasks.filter(t => t.done).length}
                  </span>
                  <span className="ov-lbl">Tasks Done</span>
                </div>
              </div>
              <div className="overview-prog">
                <div className="op-bar">
                  <div className="op-fill" style={{
                    width: `${progress * 100}%`,
                    background: zenRunning ? 'var(--teal)' : 'var(--accent)'
                  }} />
                </div>
              </div>
              <div className="info-box" style={{ borderColor: 'rgba(240,112,96,0.2)', background: 'var(--coral-dim)' }}>
                <p className="info-title" style={{ color: 'var(--coral)' }}>Focus Lock</p>
                <p className="info-desc">
                  When your session ends, the page locks automatically. Unlock via your chosen method.
                </p>
              </div>
            </div>
          )}

          {/* Tasks Tab */}
          {tab === 'tasks' && (
            <div className="tab-content tasks-tab">
              <div className="task-add-row">
                <input
                  className="task-input"
                  placeholder="Add a task for this session..."
                  value={newTask}
                  onChange={e => setNewTask(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addTask()}
                />
                <button className="task-add-btn" onClick={addTask}><Plus size={16} /></button>
              </div>
              <div className="task-list">
                {tasks.length === 0 && <p className="task-empty">No tasks yet. Add one above!</p>}
                {tasks.map(task => (
                  <div className={`task-item ${task.done ? 'done' : ''}`} key={task.id}>
                    <button className="task-check" onClick={() => toggleTask(task.id)}>
                      {task.done
                        ? <CheckSquare size={16} style={{ color: 'var(--teal)' }} />
                        : <Square size={16} style={{ color: 'var(--muted)' }} />
                      }
                    </button>
                    <span className="task-text">{task.text}</span>
                    <button className="task-remove" onClick={() => removeTask(task.id)}>
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
              {tasks.length > 0 && (
                <div className="task-progress">
                  <div className="tp-meta">
                    <span className="tp-label">
                      {tasks.filter(t => t.done).length} / {tasks.length} done
                    </span>
                  </div>
                  <div className="tp-bar">
                    <div className="tp-fill" style={{
                      width: `${(tasks.filter(t => t.done).length / tasks.length) * 100}%`
                    }} />
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}