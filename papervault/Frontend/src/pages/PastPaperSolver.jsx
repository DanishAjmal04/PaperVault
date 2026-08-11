import { useState, useEffect, useRef, useMemo } from 'react'
import { ChevronDown, BookOpen, FileText, ExternalLink } from 'lucide-react'
import { apiCall } from '../utils/api'
import './PastPaperSolver.css'

const LEVELS = [
  { id: 'o_level', name: 'O Level' },
  { id: 'a_level', name: 'A Level' },
]

const ALL_PAPER_NOS = [
  { id: 'p1', name: 'Paper 1' },
  { id: 'p2', name: 'Paper 2' },
  { id: 'p3', name: 'Paper 3' },
]

const SEASON_MAP = { mj: 'May/June', on: 'Oct/Nov', fm: 'Feb/Mar' }

function Dropdown({ icon, value, options, onChange, placeholder }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const selected = options.find(o => String(o.id) === String(value))

  return (
    <div className="dropdown-wrap" ref={ref}>
      <button
        className={`dropdown-btn ${value ? 'active' : ''}`}
        onClick={() => setOpen(p => !p)}
      >
        {icon}
        <span>{selected ? selected.name : placeholder}</span>
        <ChevronDown size={14} style={{ color: 'var(--muted)', marginLeft: 'auto' }} />
      </button>
      {open && (
        <div className="dropdown-menu">
          <div
            className={`dropdown-item ${!value ? 'active' : ''}`}
            onClick={() => { onChange(''); setOpen(false) }}
          >
            {placeholder}
          </div>
          {options.map(o => (
            <div
              key={o.id}
              className={`dropdown-item ${String(value) === String(o.id) ? 'active' : ''}`}
              onClick={() => { onChange(o.id); setOpen(false) }}
            >
              {o.name}
            </div>
          ))}
          {options.length === 0 && (
            <div className="dropdown-item" style={{ color: 'var(--muted)', cursor: 'default' }}>
              No options available
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function PastPaperSolver() {
  const [allPapers, setAllPapers] = useState([])
  const [level,     setLevel]     = useState('')
  const [subject,   setSubject]   = useState('')
  const [paperNo,   setPaperNo]   = useState('')
  const [loading,   setLoading]   = useState(false)

  // Sare papers ek baar fetch
  useEffect(() => {
    setLoading(true)
    apiCall('/papers/past-papers/')
      .then(data => setAllPapers(Array.isArray(data) ? data : []))
      .catch(() => setAllPapers([]))
      .finally(() => setLoading(false))
  }, [])

  // Level change pe reset
  useEffect(() => { setSubject(''); setPaperNo('') }, [level])

  // Subject change pe reset
  useEffect(() => { setPaperNo('') }, [subject])

  // Filtered papers
  const papers = useMemo(() => {
    let f = [...allPapers]
    if (level)   f = f.filter(p => p.subject_level === level)
    if (subject) f = f.filter(p => String(p.subject) === String(subject))
    if (paperNo) f = f.filter(p => p.paper_no === paperNo)
    return f
  }, [level, subject, paperNo, allPapers])

  // Available subjects — level ke hisaab se
  const availableSubjects = useMemo(() => {
    let base = [...allPapers]
    if (level) base = base.filter(p => p.subject_level === level)
    const seen = new Set()
    const subs = []
    base.forEach(p => {
      if (!seen.has(p.subject)) {
        seen.add(p.subject)
        subs.push({ id: String(p.subject), name: p.subject_name })
      }
    })
    return subs
  }, [level, allPapers])

  // Available paper nos — level + subject ke hisaab se
  const availablePaperNos = useMemo(() => {
    let base = [...allPapers]
    if (level)   base = base.filter(p => p.subject_level === level)
    if (subject) base = base.filter(p => String(p.subject) === String(subject))
    const nos = [...new Set(base.map(p => p.paper_no))]
    return ALL_PAPER_NOS.filter(x => nos.includes(x.id))
  }, [level, subject, allPapers])

  const hasFilters = level || subject || paperNo

  return (
    <div className="solver-page">

      <div className="solver-header fade-up">
        <h1 className="solver-title">Past Paper Solver</h1>
        <p className="solver-sub">Filter papers by level, subject and paper number</p>
      </div>

      <div className="selectors-row fade-up-1">
        <Dropdown
          placeholder="All Levels"
          icon={<BookOpen size={14} style={{ color: 'var(--accent)' }} />}
          value={level}
          options={LEVELS}
          onChange={setLevel}
        />
        <Dropdown
          placeholder="All Subjects"
          icon={<BookOpen size={14} style={{ color: 'var(--teal)' }} />}
          value={subject}
          options={availableSubjects}
          onChange={setSubject}
        />
        <Dropdown
          placeholder="All Papers"
          icon={<BookOpen size={14} style={{ color: 'var(--amber)' }} />}
          value={paperNo}
          options={availablePaperNos}
          onChange={setPaperNo}
        />
        {hasFilters && (
          <button className="clear-filters-btn"
            onClick={() => { setLevel(''); setSubject(''); setPaperNo('') }}>
            Clear filters
          </button>
        )}
      </div>

      {!loading && (
        <div className="solver-results-bar fade-up-2">
          <span>
            <b>{papers.length}</b> paper{papers.length !== 1 ? 's' : ''} found
            {hasFilters && ' (filtered)'}
          </span>
        </div>
      )}

      {loading && (
        <div className="solver-empty fade-up-2">
          <div className="solver-spinner" />
          <p className="empty-title">Loading papers...</p>
        </div>
      )}

      {!loading && papers.length === 0 && (
        <div className="solver-empty fade-up-2">
          <div className="empty-icon">📂</div>
          <p className="empty-title">No papers found</p>
          <p className="empty-sub">Try changing filters</p>
        </div>
      )}

      {!loading && papers.length > 0 && (
        <div className="papers-grid fade-up-2">
          {papers.map(p => (
            <div className="paper-card" key={p.id}>
              <div className="paper-card-top">
                <div className="paper-file-icon">
                  <FileText size={20} />
                </div>
                <div className="paper-chips">
                  {p.year     && <span className="p-chip chip-teal">{p.year}</span>}
                  {p.paper_no && <span className="p-chip chip-amber">{ALL_PAPER_NOS.find(x => x.id === p.paper_no)?.name || p.paper_no}</span>}
                  {p.season   && <span className="p-chip chip-muted">{SEASON_MAP[p.season] || p.season}</span>}
                </div>
              </div>
              <p className="paper-title">{p.subject_name}</p>
              {p.code && <p className="paper-code">{p.code}</p>}
              <button
                className="paper-open-btn"
                onClick={() => p.file_url && window.open(p.file_url, '_blank')}
                disabled={!p.file_url}
              >
                <ExternalLink size={13} /> Open Paper
              </button>
            </div>
          ))}
        </div>
      )}

    </div>
  )
}