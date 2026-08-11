import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Filter, Timer, Brain, Shuffle, FileText,
  BarChart2, Trophy, CheckSquare,
  Lock, ScanSearch
} from 'lucide-react'
import './Dashboard.css'

const FEATURE_GROUPS = [
  {
    section: 'AI Features',
    desc: 'Powered by Claude — smarter than any other platform',
    features: [
      { label: 'AI Paper Checker', desc: 'Upload any past paper image — AI analyzes it and gives examiner-style feedback instantly.', path: '/ai-checker', icon: ScanSearch, color: 'accent', chip: 'New', chipColor: 'teal' },
    ],
  },
  {
    section: 'Study Tools',
    desc: 'Practice, focus, and sharpen your exam skills',
    features: [
      { label: 'Topical Filter',  desc: 'Filter by subject, topic & year. Track your progress per topic.',     path: '/topical-filter',  icon: Filter,      color: 'accent', chip: 'Most Used', chipColor: 'amber'  },
      { label: 'Zen Mode',        desc: 'Focus sessions with ambient sounds, breathing & Focus Lock.',          path: '/zen-mode',        icon: Timer,       color: 'teal',   chip: 'Unique',    chipColor: 'teal'   },
      { label: 'AI Flashcards',   desc: 'Gemini AI generates infinite flashcards from Cambridge syllabus.',     path: '/flashcards',      icon: Brain,       color: 'accent', chip: 'Gemini AI', chipColor: 'accent' },
      { label: 'Paper Roulette',  desc: 'Spin to get a random past paper. Challenge yourself.',                 path: '/paper-roulette',  icon: Shuffle,     color: 'amber',  chip: 'Fun',       chipColor: 'amber'  },
    ],
  },
  {
    section: 'Resources',
    desc: 'Study material, reports, and past paper downloads',
    features: [
      { label: 'Topical PDFs',      desc: 'Download curated topical past papers. Login required.',         path: '/topical-pdfs',      icon: FileText,    color: 'coral',  chip: 'Download',  chipColor: 'coral'  },
      { label: 'Examiner Analysis', desc: 'Common mistakes, marking trends & examiner reports.',           path: '/examiner-analysis', icon: BarChart2,   color: 'blue',   chip: 'Insights',  chipColor: 'blue'   },
      { label: 'Leaderboard',       desc: 'Weekly & all-time rankings based on Zen Points.',               path: '/leaderboard',       icon: Trophy,      color: 'amber',  chip: 'Compete',   chipColor: 'amber'  },
      { label: 'Past Paper Solver', desc: 'Attempt papers, auto-check MCQs, save your progress.',         path: '/past-paper-solver', icon: CheckSquare, color: 'green',  chip: null                              },
    ],
  },
]

export default function Dashboard() {
  const nav        = useNavigate()
  const { user }   = useAuth()

  const firstName  = user?.username || 'Student'
  const city       = user?.city     || ''
  const level      = user?.level === 'o_level' ? 'O Level' : user?.level === 'a_level' ? 'A Level' : ''

  return (
    <div className="dashboard">

      {/* Welcome */}
      <div className="fade-up">
        <h1 className="dash-welcome">
          Welcome back, <span>{firstName}</span> 👋
        </h1>
        <p className="dash-sub">
          {[level, city].filter(Boolean).join(' · ')}
          {level || city ? ' · ' : ''}
          Start studying today
        </p>
      </div>

      {/* Zen Hero */}
      <div className="zen-hero fade-up-1" onClick={() => nav('/zen-mode')}>
        <div className="zen-hero-left">
          <div className="zen-badge">
            <Lock size={11} />
            <span>Focus Lock — Exclusive</span>
          </div>
          <h2 className="zen-title">Zen Mode</h2>
          <p className="zen-desc">
            Deep focus sessions with ambient sounds, 4-7-8 breathing exercises,
            and the unique Focus Lock feature that no other platform has.
          </p>
          <div className="zen-tags">
            {['Focus Timer', 'Lofi / Rain', '4-7-8 Breathing', 'Points Gamification'].map(t => (
              <span key={t} className="zen-tag">{t}</span>
            ))}
          </div>
        </div>
        <div className="zen-hero-right">
          <div className="timer-ring">
            <svg viewBox="0 0 80 80" className="timer-svg">
              <circle cx="40" cy="40" r="34" className="ring-bg" />
              <circle
                cx="40" cy="40" r="34"
                className="ring-fill"
                strokeDasharray="213.6"
                strokeDashoffset="53.4"
              />
            </svg>
            <div className="timer-center">
              <span className="timer-num">25:00</span>
              <span className="timer-lbl">focus</span>
            </div>
          </div>
        </div>
      </div>

      {/* All Features */}
      <div className="fade-up-2">
        <div className="section-header" style={{ marginBottom: 20, marginTop: 8 }}>
          <span className="all-features-heading">All Features</span>
        </div>
        {FEATURE_GROUPS.map(group => (
          <div key={group.section} className="feature-group">
            <div className="group-header">
              <h3 className="group-title">{group.section}</h3>
              <span className="group-desc">{group.desc}</span>
            </div>
            <div className="features-grid">
              {group.features.map(f => (
                <div
                  className={`feature-card feat-${f.color}`}
                  key={f.label}
                  onClick={() => nav(f.path)}
                >
                  <div className={`feat-icon-wrap ic-${f.color}`}>
                    <f.icon size={17} strokeWidth={1.8} />
                  </div>
                  <div className="feat-title">{f.label}</div>
                  <div className="feat-desc">{f.desc}</div>
                  {f.chip && (
                    <span className={`feat-chip chip-${f.chipColor}`}>{f.chip}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}