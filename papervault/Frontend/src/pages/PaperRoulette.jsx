import { useState, useEffect, useMemo } from 'react'
import { Shuffle, ExternalLink, RotateCcw, Loader } from 'lucide-react'
import { apiCall } from '../utils/api'
import './PaperRoulette.css'

const ALL_PAPERS = [
  { id: 'p1', label: 'Paper 1' },
  { id: 'p2', label: 'Paper 2' },
  { id: 'p3', label: 'Paper 3' },
]

const SEASON_MAP = { mj: 'May/June', on: 'Oct/Nov', fm: 'Feb/Mar' }

export default function PaperRoulette() {
  const [allPapers,       setAllPapers]       = useState([])
  const [subjects,        setSubjects]        = useState([])
  const [loadingSubjects, setLoadingSubjects] = useState(true)

  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedYears,   setSelectedYears]   = useState([])
  const [selectedPaper,   setSelectedPaper]   = useState(null)

  const [spinning,   setSpinning]   = useState(false)
  const [result,     setResult]     = useState(null)
  const [spinCount,  setSpinCount]  = useState(0)
  const [noResults,  setNoResults]  = useState(false)

  // Sare papers fetch
  useEffect(() => {
    apiCall('/papers/past-papers/')
      .then(data => setAllPapers(Array.isArray(data) ? data : []))
      .catch(() => setAllPapers([]))
  }, [])

  // Subjects fetch
  useEffect(() => {
    apiCall('/papers/subjects/')
      .then(data => setSubjects(Array.isArray(data) ? data : []))
      .catch(() => setSubjects([]))
      .finally(() => setLoadingSubjects(false))
  }, [])

  // Subject change pe reset
  useEffect(() => {
    setSelectedYears([])
    setSelectedPaper(null)
    setResult(null)
    setNoResults(false)
  }, [selectedSubject])

  // Dynamic years — selected subject ke papers se
  const availableYears = useMemo(() => {
    if (!selectedSubject) return []
    const base = allPapers.filter(p => String(p.subject) === String(selectedSubject))
    return [...new Set(base.map(p => p.year))].sort((a, b) => b - a)
  }, [selectedSubject, allPapers])

  // Dynamic paper nos — selected subject ke papers se
  const availablePapers = useMemo(() => {
    if (!selectedSubject) return []
    const base = allPapers.filter(p => String(p.subject) === String(selectedSubject))
    const nos  = [...new Set(base.map(p => p.paper_no))]
    return ALL_PAPERS.filter(x => nos.includes(x.id))
  }, [selectedSubject, allPapers])

  const canSpin     = !!selectedSubject
  const subSelected = !!selectedSubject

  const toggleYear = (y) => {
    setSelectedYears(prev =>
      prev.includes(y) ? prev.filter(x => x !== y) : [...prev, y]
    )
    setResult(null)
    setNoResults(false)
  }

  const toggleAllYears = () => {
    setSelectedYears(prev =>
      prev.length === availableYears.length ? [] : [...availableYears]
    )
    setResult(null)
    setNoResults(false)
  }

  const spin = async () => {
    if (!canSpin || spinning) return
    setSpinning(true)
    setResult(null)
    setNoResults(false)

    try {
      const params = new URLSearchParams()
      params.append('subject', selectedSubject)
      if (selectedYears.length > 0) {
        selectedYears.forEach(y => params.append('years', String(y)))
      }
      if (selectedPaper) {
        params.append('paper_no', selectedPaper)
      }

      const data = await apiCall(`/papers/roulette/?${params}`)
      setTimeout(() => {
        setSpinning(false)
        setResult(data)
        setSpinCount(c => c + 1)
      }, 1800)

    } catch {
      setTimeout(() => {
        setSpinning(false)
        setNoResults(true)
      }, 1800)
    }
  }

  const reset = () => {
    setResult(null)
    setNoResults(false)
  }

  return (
    <div className="roulette-page">

      <div className="roulette-header fade-up">
        <h1 className="roulette-title">Paper Roulette</h1>
        <p className="roulette-sub">Select a subject then spin — years and paper are optional 🎯</p>
        {spinCount > 0 && (
          <div className="spin-count-badge">
            <Shuffle size={12} />
            <span>{spinCount} spin{spinCount > 1 ? 's' : ''} this session</span>
          </div>
        )}
      </div>

      <div className="roulette-body fade-up-1">
        <div className="roulette-filters">

          {/* STEP 1 — SUBJECT */}
          <div className="filter-step">
            <div className="step-label">
              <span className="step-num">1</span>
              <span>Select Subject</span>
            </div>
            {loadingSubjects ? (
              <div style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--muted)' }}>
                <Loader size={14} /> Loading...
              </div>
            ) : (
              <select
                className="subject-dropdown"
                value={selectedSubject}
                onChange={e => setSelectedSubject(e.target.value)}
              >
                <option value="">-- Select Subject --</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            )}
          </div>

          {/* STEP 2 — YEARS */}
          <div className={`filter-step ${!subSelected ? 'locked' : ''}`}>
            <div className="step-label">
              <span className="step-num">2</span>
              <span>Select Years <span className="optional-tag">optional</span></span>
              {subSelected && selectedYears.length > 0 && (
                <span className="selected-count">{selectedYears.length} selected</span>
              )}
              {subSelected && (
                <button className="select-all-btn" onClick={toggleAllYears}>
                  {selectedYears.length === availableYears.length ? 'Clear All' : 'Select All'}
                </button>
              )}
            </div>

            {!subSelected ? (
              <p className="locked-hint">Select a subject first</p>
            ) : availableYears.length === 0 ? (
              <p className="locked-hint">No years available</p>
            ) : (
              <div className="year-pills">
                {availableYears.map(y => (
                  <button
                    key={y}
                    className={`year-pill ${selectedYears.includes(y) ? 'active' : ''}`}
                    onClick={() => toggleYear(y)}
                  >
                    {y}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* STEP 3 — PAPER */}
          <div className={`filter-step ${!subSelected ? 'locked' : ''}`}>
            <div className="step-label">
              <span className="step-num">3</span>
              <span>Select Paper <span className="optional-tag">optional</span></span>
            </div>

            {!subSelected ? (
              <p className="locked-hint">Select a subject first</p>
            ) : availablePapers.length === 0 ? (
              <p className="locked-hint">No papers available</p>
            ) : (
              <div className="paper-pills">
                {availablePapers.map(p => (
                  <button
                    key={p.id}
                    className={`paper-pill ${selectedPaper === p.id ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedPaper(prev => prev === p.id ? null : p.id)
                      setResult(null)
                      setNoResults(false)
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* SPIN AREA */}
        <div className="spin-area">

          <div className={`spin-btn-wrap ${spinning ? 'spinning' : ''} ${!canSpin ? 'disabled' : ''}`}>
            <button className="spin-btn" onClick={spin} disabled={!canSpin || spinning}>
              <div className={`spin-icon ${spinning ? 'rotate' : ''}`}>
                <Shuffle size={28} />
              </div>
              <span className="spin-label">
                {spinning ? 'Spinning...' : 'Spin'}
              </span>
            </button>
          </div>

          {!selectedSubject && <p className="spin-hint">Select a subject to spin</p>}

          {noResults && (
            <div className="no-result-card">
              😕 No paper found
              <button className="try-again-btn" onClick={reset}>
                <RotateCcw size={13} /> Try Again
              </button>
            </div>
          )}

          {result && !spinning && (
            <div className="result-card">
              <h3 className="rc-subject">{result.subject_name}</h3>
              <div className="rc-chips">
                {result.year     && <span className="r-chip chip-teal">{result.year}</span>}
                {result.paper_no && <span className="r-chip chip-amber">{ALL_PAPERS.find(x => x.id === result.paper_no)?.label || result.paper_no}</span>}
                {result.season   && <span className="r-chip chip-muted">{SEASON_MAP[result.season] || result.season}</span>}
              </div>
              {result.code && <p className="rc-code">{result.code}</p>}
              <button
                className="result-solve-btn"
                onClick={() => result.file_url && window.open(result.file_url, '_blank')}
                disabled={!result.file_url}
              >
                <ExternalLink size={14} /> Open Paper
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}