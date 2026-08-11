import { useState, useEffect, useMemo, useRef } from 'react'
import { FileText, Download, X, SlidersHorizontal, ChevronDown } from 'lucide-react'
import { apiCall } from '../utils/api'
import './TopicalFilter.css'

function FilterSelect({ label, value, options, onChange, color = 'accent', loading = false }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const selected = options.find(o => String(o.id ?? o) === String(value))
  const displayLabel = selected ? (selected.name ?? String(selected)) : label

  return (
    <div className="fs-wrap" ref={ref}>
      <button
        className={`fs-btn ${value ? `fs-active-${color}` : ''}`}
        onClick={() => setOpen(p => !p)}
      >
        <span className="fs-label">
          {loading ? 'Loading...' : displayLabel}
        </span>
        {value ? (
          <X size={12} className="fs-clear"
            onClick={(e) => { e.stopPropagation(); onChange(''); setOpen(false) }} />
        ) : (
          <ChevronDown size={12} className="fs-arrow" />
        )}
      </button>

      {open && !loading && (
        <div className="fs-menu">
          <div className="fs-item fs-item-reset"
            onClick={() => { onChange(''); setOpen(false) }}>
            All
          </div>
          {options.map(o => {
            const id  = o.id !== undefined ? String(o.id) : String(o)
            const lbl = o.name !== undefined ? o.name : String(o)
            return (
              <div key={id}
                className={`fs-item ${String(value) === id ? 'fs-item-active' : ''}`}
                onClick={() => { onChange(id); setOpen(false) }}>
                {lbl}
              </div>
            )
          })}
          {options.length === 0 && (
            <div className="fs-item" style={{ color: 'var(--muted)', cursor: 'default' }}>
              No options
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const LEVELS = [
  { id: 'o_level', name: 'O Level' },
  { id: 'a_level', name: 'A Level' },
]

const ALL_PAPERS = [
  { id: 'p1', name: 'Paper 1' },
  { id: 'p2', name: 'Paper 2' },
  { id: 'p3', name: 'Paper 3' },
]

export default function TopicalFilter() {
  const [allResults, setAllResults] = useState([])
  const [loading,    setLoading]    = useState(false)

  const [level,   setLevel]   = useState('')
  const [subject, setSubject] = useState('')
  const [topic,   setTopic]   = useState('')
  const [paperNo, setPaperNo] = useState('')

  // Sare results ek baar fetch
  useEffect(() => {
    setLoading(true)
    apiCall('/papers/topical-filter/')
      .then(data => setAllResults(Array.isArray(data) ? data : data?.results || []))
      .catch(() => setAllResults([]))
      .finally(() => setLoading(false))
  }, [])

  // Reset downstream filters
  useEffect(() => { setSubject(''); setTopic(''); setPaperNo('') }, [level])
  useEffect(() => { setTopic(''); setPaperNo('') }, [subject])
  useEffect(() => { setPaperNo('') }, [topic])

  // Filtered results
  const results = useMemo(() => {
    let f = [...allResults]
    if (level)   f = f.filter(r => r.subject_level === level)
    if (subject) f = f.filter(r => String(r.subject) === String(subject))
    if (topic)   f = f.filter(r => String(r.topic)   === String(topic))
    if (paperNo) f = f.filter(r => r.paper_no === paperNo)
    return f
  }, [level, subject, topic, paperNo, allResults])

  // Dynamic subjects — level ke hisaab se
  const availableSubjects = useMemo(() => {
    let base = [...allResults]
    if (level) base = base.filter(r => r.subject_level === level)
    const seen = new Set()
    const subs = []
    base.forEach(r => {
      if (!seen.has(r.subject)) {
        seen.add(r.subject)
        subs.push({ id: String(r.subject), name: r.subject_name })
      }
    })
    return subs
  }, [level, allResults])

  // Dynamic topics — level + subject ke hisaab se
  const availableTopics = useMemo(() => {
    let base = [...allResults]
    if (level)   base = base.filter(r => r.subject_level === level)
    if (subject) base = base.filter(r => String(r.subject) === String(subject))
    const seen = new Set()
    const tops = []
    base.forEach(r => {
      if (r.topic && !seen.has(r.topic)) {
        seen.add(r.topic)
        tops.push({ id: String(r.topic), name: r.topic_name })
      }
    })
    return tops
  }, [level, subject, allResults])

  // Dynamic paper nos — level + subject + topic ke hisaab se
  const availablePaperNos = useMemo(() => {
    let base = [...allResults]
    if (level)   base = base.filter(r => r.subject_level === level)
    if (subject) base = base.filter(r => String(r.subject) === String(subject))
    if (topic)   base = base.filter(r => String(r.topic)   === String(topic))
    const nos = [...new Set(base.map(r => r.paper_no).filter(Boolean))]
    return ALL_PAPERS.filter(p => nos.includes(p.id))
  }, [level, subject, topic, allResults])

  const hasAnyFilter = level || subject || topic || paperNo

  const clearAll = () => { setLevel(''); setSubject(''); setTopic(''); setPaperNo('') }

  return (
    <div className="tf-page">

      <div className="fade-up">
        <h1 className="tf-title">Topical Filter</h1>
        <p className="tf-sub">Filter past papers by level, subject, topic and paper</p>
      </div>

      {/* Filter bar */}
      <div className="tf-filter-bar fade-up-1">
        <div className="tf-filter-top">
          <div className="tf-filter-icon">
            <SlidersHorizontal size={14} />
            <span>Filters</span>
          </div>
          {hasAnyFilter && (
            <button className="tf-clear-all" onClick={clearAll}>
              <X size={12} /> Clear all
            </button>
          )}
        </div>

        <div className="tf-filter-row">
          <FilterSelect
            label="Level"
            value={level}
            options={LEVELS}
            onChange={setLevel}
            color="accent"
          />
          <FilterSelect
            label="Subject"
            value={subject}
            options={availableSubjects}
            onChange={setSubject}
            color="accent"
          />
          <FilterSelect
            label="Topic"
            value={topic}
            options={availableTopics}
            onChange={setTopic}
            color="teal"
          />
          <FilterSelect
            label="Paper"
            value={paperNo}
            options={availablePaperNos}
            onChange={setPaperNo}
            color="coral"
          />
        </div>

        {/* Active chips */}
        {hasAnyFilter && (
          <div className="tf-active-chips">
            {level   && <span className="tf-chip">{LEVELS.find(l => l.id === level)?.name}<button onClick={() => setLevel('')}><X size={10}/></button></span>}
            {subject && <span className="tf-chip">{availableSubjects.find(s => s.id === subject)?.name}<button onClick={() => setSubject('')}><X size={10}/></button></span>}
            {topic   && <span className="tf-chip">{availableTopics.find(t => t.id === topic)?.name}<button onClick={() => setTopic('')}><X size={10}/></button></span>}
            {paperNo && <span className="tf-chip">{ALL_PAPERS.find(p => p.id === paperNo)?.name}<button onClick={() => setPaperNo('')}><X size={10}/></button></span>}
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="tf-empty fade-up-2">
          <div className="tf-spinner" />
          <p className="tf-empty-title">Loading papers...</p>
        </div>
      )}

      {/* Results count */}
      {!loading && (
        <div className="tf-results-bar fade-up-2">
          <span className="tf-results-count">
            <b>{results.length}</b> paper{results.length !== 1 ? 's' : ''} found
            {hasAnyFilter && ' (filtered)'}
          </span>
        </div>
      )}

      {/* No results */}
      {!loading && results.length === 0 && hasAnyFilter && (
        <div className="tf-empty fade-up-2">
          <span className="tf-empty-icon">📂</span>
          <p className="tf-empty-title">No papers found</p>
          <p className="tf-empty-sub">Try changing filters</p>
        </div>
      )}

      {/* No results — no filter */}
      {!loading && results.length === 0 && !hasAnyFilter && allResults.length === 0 && (
        <div className="tf-empty fade-up-2">
          <span className="tf-empty-icon">📂</span>
          <p className="tf-empty-title">No papers in database</p>
          <p className="tf-empty-sub">Add papers from admin panel</p>
        </div>
      )}

      {/* Results grid */}
      {!loading && results.length > 0 && (
        <div className="tf-grid fade-up-2">
          {results.map(paper => (
            <div className="tf-card" key={paper.id}>
              <div className="tf-card-top">
                <div className="tf-file-icon">
                  <FileText size={18} />
                </div>
                <div className="tf-card-chips">
                  {paper.paper_no && (
                    <span className="tf-tag tag-teal">
                      {ALL_PAPERS.find(p => p.id === paper.paper_no)?.name || paper.paper_no}
                    </span>
                  )}
                  {paper.topic_name && (
                    <span className="tf-tag tag-muted">{paper.topic_name}</span>
                  )}
                </div>
              </div>
              <p className="tf-card-title">{paper.title}</p>
              {paper.subject_name  && <p className="tf-card-subject">{paper.subject_name}</p>}
              {paper.description   && <p className="tf-card-topic">📌 {paper.description}</p>}
              <button
                className="tf-download-btn"
                onClick={() => paper.file_url && window.open(paper.file_url, '_blank')}
                disabled={!paper.file_url}
              >
                <Download size={13} /> View PDF
              </button>
            </div>
          ))}
        </div>
      )}

    </div>
  )
}