import { useState, useEffect, useMemo } from 'react'
import { apiCall } from '../utils/api'
import { Loader, AlertCircle, ChevronRight, ChevronDown, ExternalLink } from 'lucide-react'
import './ExaminerAnalysis.css'

const LEVEL_MAP   = { o_level: 'O Level', a_level: 'A Level' }
const SESSION_MAP = { mj: 'May/June', on: 'Oct/Nov', fm: 'Feb/Mar' }

export default function ExaminerAnalysis() {

  const [level,   setLevel]   = useState('')
  const [subject, setSubject] = useState('')
  const [session, setSession] = useState('')
  const [year,    setYear]    = useState('')

  const [allReports, setAllReports] = useState([])
  const [subjects,   setSubjects]   = useState([])
  const [loading,    setLoading]    = useState(false)
  const [error,      setError]      = useState(null)
  const [expandedQ,  setExpandedQ]  = useState(null)

  // Subjects fetch
  useEffect(() => {
    apiCall('/papers/subjects/')
      .then(data => setSubjects(Array.isArray(data) ? data : []))
      .catch(() => setSubjects([]))
  }, [])

  // Sare reports ek baar fetch
  useEffect(() => {
    setLoading(true)
    setError(null)
    apiCall('/examiner/reports/')
      .then(data => setAllReports(Array.isArray(data) ? data : []))
      .catch(() => setError('Reports load nahi ho paaye'))
      .finally(() => setLoading(false))
  }, [])

  // Level change pe reset
  useEffect(() => { setSubject(''); setSession(''); setYear('') }, [level])
  useEffect(() => { setSession(''); setYear('') }, [subject])

  // Filtered reports
  const reports = useMemo(() => {
    let f = [...allReports]
    if (level)   f = f.filter(r => r.level   === level)
    if (subject) f = f.filter(r => String(r.subject) === String(subject))
    if (session) f = f.filter(r => r.session === session)
    if (year)    f = f.filter(r => String(r.year) === String(year))
    return f
  }, [level, subject, session, year, allReports])

  // Dynamic subjects — level ke hisaab se
  const availableSubjects = useMemo(() => {
    let base = [...allReports]
    if (level) base = base.filter(r => r.level === level)
    const seen = new Set()
    const subs = []
    base.forEach(r => {
      if (!seen.has(r.subject)) {
        seen.add(r.subject)
        subs.push({ id: String(r.subject), name: r.subject_name })
      }
    })
    return subs
  }, [level, allReports])

  // Dynamic sessions — level + subject ke hisaab se
  const availableSessions = useMemo(() => {
    let base = [...allReports]
    if (level)   base = base.filter(r => r.level === level)
    if (subject) base = base.filter(r => String(r.subject) === String(subject))
    return [...new Set(base.map(r => r.session))]
  }, [level, subject, allReports])

  // Dynamic years — level + subject + session ke hisaab se
  const availableYears = useMemo(() => {
    let base = [...allReports]
    if (level)   base = base.filter(r => r.level === level)
    if (subject) base = base.filter(r => String(r.subject) === String(subject))
    if (session) base = base.filter(r => r.session === session)
    return [...new Set(base.map(r => String(r.year)))].sort((a, b) => b - a)
  }, [level, subject, session, allReports])

  const hasFilters = level || subject || session || year

  return (
    <div className="ea-page">

      <div className="ea-header fade-up">
        <h1 className="ea-title">Examiner Analysis</h1>
        <p className="ea-sub">Cambridge examiner reports — question breakdowns and common mistakes</p>
      </div>

      {/* FILTERS */}
      <div className="ea-filters fade-up-1">

        {/* LEVEL */}
        <div className="filter-block">
          <p className="filter-label">Level</p>
          <select className="ea-select" value={level}
            onChange={e => setLevel(e.target.value)}>
            <option value="">All Levels</option>
            <option value="o_level">O Level</option>
            <option value="a_level">A Level</option>
          </select>
        </div>

        {/* SUBJECT */}
        <div className="filter-block">
          <p className="filter-label">Subject</p>
          <select className="ea-select" value={subject}
            onChange={e => { setSubject(e.target.value); setSession(''); setYear('') }}>
            <option value="">All Subjects</option>
            {availableSubjects.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        {/* SESSION */}
        <div className="filter-block">
          <p className="filter-label">Session</p>
          <select className="ea-select" value={session}
            onChange={e => { setSession(e.target.value); setYear('') }}>
            <option value="">All Sessions</option>
            {availableSessions.map(s => (
              <option key={s} value={s}>{SESSION_MAP[s] || s}</option>
            ))}
          </select>
        </div>

        {/* YEAR */}
        <div className="filter-block">
          <p className="filter-label">Year</p>
          <select className="ea-select" value={year}
            onChange={e => setYear(e.target.value)}>
            <option value="">All Years</option>
            {availableYears.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="filter-block">
            <button className="clear-btn"
              onClick={() => { setLevel(''); setSubject(''); setSession(''); setYear('') }}>
              Clear
            </button>
          </div>
        )}

      </div>

      {/* Results count */}
      {!loading && (
        <div className="ea-results-bar fade-up-2">
          <b>{reports.length}</b> report{reports.length !== 1 ? 's' : ''} found
          {hasFilters && ' (filtered)'}
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="ea-empty fade-up-2">
          <Loader size={24} className="spin" style={{ color: 'var(--accent)' }} />
          <p>Loading reports...</p>
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="ea-empty fade-up-2">
          <AlertCircle size={20} style={{ color: 'var(--coral)' }} />
          <p>{error}</p>
        </div>
      )}

      {/* NO RESULTS */}
      {!loading && !error && reports.length === 0 && (
        <div className="ea-empty fade-up-2">
          <div className="empty-icon">📋</div>
          <p className="empty-title">No reports found</p>
          <p className="empty-sub">Try changing filters</p>
        </div>
      )}

      {/* REPORTS */}
      {!loading && reports.map(report => (
        <div key={report.id} className="report-card fade-up-2">

          {/* Report header */}
          <div className="report-header">
            <div className="report-meta">
              <h2 className="report-title">{report.subject_name}</h2>
              <div className="report-chips">
                <span className="r-chip chip-accent">{LEVEL_MAP[report.level] || report.level}</span>
                <span className="r-chip chip-teal">{SESSION_MAP[report.session] || report.session}</span>
                <span className="r-chip chip-amber">{report.year}</span>
              </div>
            </div>
            {report.pdf_url && (
              <a
                href={report.pdf_url}
                target="_blank"
                rel="noreferrer"
                className="report-pdf-btn"
              >
                <ExternalLink size={13} /> View PDF
              </a>
            )}
          </div>

          {/* Questions */}
          {report.questions?.length > 0 && (
            <div className="report-questions">
              <p className="rq-heading">Question Breakdown</p>
              {report.questions.map(q => (
                <div key={q.id} className="ea-q-card">
                  <div
                    className="ea-q-row"
                    onClick={() => setExpandedQ(prev => prev === q.id ? null : q.id)}
                  >
                    <span className="q-num-badge">{q.number}</span>
                    <span className="q-topic-text">{q.topic}</span>
                    {expandedQ === q.id
                      ? <ChevronDown size={14} style={{ color: 'var(--muted)', marginLeft: 'auto' }} />
                      : <ChevronRight size={14} style={{ color: 'var(--muted)', marginLeft: 'auto' }} />
                    }
                  </div>

                  {expandedQ === q.id && (
                    <div className="ea-q-expanded">
                      {q.common_mistakes?.length > 0 && (
                        <div className="ea-mistakes">
                          <p className="ea-section-label" style={{ color: 'var(--coral)' }}>⚠ Common Mistakes</p>
                          {q.common_mistakes.map((m, i) => (
                            <p key={i} className="ea-mistake-item">{m}</p>
                          ))}
                        </div>
                      )}
                      {q.examiner_note && (
                        <div className="ea-note">
                          <p className="ea-section-label" style={{ color: 'var(--teal)' }}>💡 Examiner Note</p>
                          <p className="ea-note-text">{q.examiner_note}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

        </div>
      ))}

    </div>
  )
}