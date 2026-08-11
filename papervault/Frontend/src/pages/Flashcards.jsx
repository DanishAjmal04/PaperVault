import { useState, useEffect } from 'react'
import { Sparkles, RotateCcw, ChevronLeft, ChevronRight, Loader } from 'lucide-react'
import { apiCall } from '../utils/api'
import './Flashcards.css'

export default function Flashcards() {
  const [subjects, setSubjects]   = useState([])
  const [subject, setSubject]     = useState('')
  const [level, setLevel]         = useState('o_level')
  const [chapter, setChapter]     = useState('')
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)
  const [cards, setCards]         = useState([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [flipped, setFlipped]     = useState(false)
  const [results, setResults]     = useState([])
  const [finished, setFinished]   = useState(false)

  const canGenerate = !!subject && chapter.trim().length > 2 && !loading

  // Subjects fetch — level change pe dobara
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const data = await apiCall(`/papers/subjects/?level=${level}`)
        setSubjects(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Subjects load error', err)
        setSubjects([])
      }
    }
    fetchSubjects()
    setSubject('')
    setCards([])
    setFinished(false)
  }, [level])

  const generateFlashcards = async () => {
    if (!canGenerate) return

    setLoading(true)
    setError(null)
    setCards([])
    setCurrentIdx(0)
    setFlipped(false)
    setResults([])
    setFinished(false)

    try {
      const data = await apiCall('/papers/flashcards/generate/', {
        method: 'POST',
        body: JSON.stringify({
          subject: Number(subject),
          level,
          chapter: chapter.trim(),
        }),
      })

      if (!data?.flashcards?.length) {
        setError('AI ne valid flashcards return nahi kiye.')
        return
      }

      setCards(data.flashcards)
      setResults(new Array(data.flashcards.length).fill(null))

    } catch (err) {
      setError(err?.error || err?.detail || 'Flashcards generate nahi ho sake.')
    } finally {
      setLoading(false)
    }
  }

  const handleAnswer = (letter) => {
    if (results[currentIdx] !== null) return
    const isCorrect = letter === cards[currentIdx]?.correct
    const newResults = [...results]
    newResults[currentIdx] = isCorrect ? 'correct' : 'wrong'
    setResults(newResults)
    setFlipped(true)
  }

  const goNext = () => {
    if (currentIdx === cards.length - 1) { setFinished(true); return }
    setCurrentIdx(i => i + 1)
    setFlipped(false)
  }

  const goPrev = () => {
    if (currentIdx === 0) return
    setCurrentIdx(i => i - 1)
    setFlipped(false)
  }

  const restart = () => {
    setCurrentIdx(0)
    setFlipped(false)
    setResults(new Array(cards.length).fill(null))
    setFinished(false)
  }

  const score = results.filter(r => r === 'correct').length
  const card  = cards[currentIdx]

  return (
    <div className="fc-page">

      <div className="fc-header fade-up">
        <h1 className="fc-title">AI Flashcards</h1>
        <p className="fc-sub">Subject select karo, chapter likho — Claude AI flashcards generate karega</p>
      </div>

      {/* Setup */}
      <div className="fc-setup fade-up-1">

        {/* Level pills */}
        <div className="level-pills">
          {[{ id: 'o_level', label: 'O Level' }, { id: 'a_level', label: 'A Level' }].map(l => (
            <button
              key={l.id}
              className={`level-pill ${level === l.id ? 'active' : ''}`}
              onClick={() => setLevel(l.id)}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Subject dropdown */}
        <div className="fc-field">
          <label className="fc-label">Subject</label>
          <select
            className="fc-select"
            value={subject}
            onChange={e => {
              setSubject(e.target.value)
              setCards([])
              setFinished(false)
            }}
          >
            <option value="">-- Select Subject --</option>
            {subjects.length === 0 && (
              <option disabled>Loading subjects...</option>
            )}
            {subjects.map(s => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Chapter input */}
        <div className="fc-field">
          <label className="fc-label">Chapter / Topic</label>
          <input
            className="fc-input"
            placeholder="e.g. Trigonometry, Organic Chemistry..."
            value={chapter}
            onChange={e => setChapter(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && generateFlashcards()}
          />
        </div>

        {/* Generate button */}
        <button
          className="generate-btn"
          onClick={generateFlashcards}
          disabled={!canGenerate}
        >
          {loading
            ? <><Loader size={15} className="spin" /> Generating...</>
            : <><Sparkles size={15} /> Generate Flashcards</>
          }
        </button>

        {error && <p className="fc-error">{error}</p>}
      </div>

      {/* Cards area */}
      {cards.length > 0 && card && !finished && (
        <div className="fc-area fade-up-2">

          {/* Progress */}
          <div className="fc-progress">
            <div className="fc-progress-bar">
              <div
                className="fc-progress-fill"
                style={{ width: `${((currentIdx + 1) / cards.length) * 100}%` }}
              />
            </div>
            <span className="fc-progress-label">{currentIdx + 1} / {cards.length}</span>
          </div>

          {/* Question */}
          <div className="fc-card">
            <p className="fc-question">{card.question}</p>
          </div>

          {/* Options */}
          <div className="fc-options">
            {card.options?.map((opt, i) => {
              const letter    = ['A', 'B', 'C', 'D'][i]
              const answered  = results[currentIdx] !== null
              const isCorrect = letter === card.correct
              const chosen    = answered && results[currentIdx] !== null

              let cls = 'fc-option'
              if (answered) {
                if (isCorrect) cls += ' opt-correct'
                else cls += ' opt-wrong'
              }

              return (
                <button
                  key={i}
                  className={cls}
                  onClick={() => handleAnswer(letter)}
                  disabled={answered}
                >
                  <span className="opt-letter">{letter}</span>
                  <span className="opt-text">{opt}</span>
                </button>
              )
            })}
          </div>

          {/* Explanation */}
          {flipped && (
            <div className="fc-explanation fade-up">
              <span className="fc-exp-label">💡 Explanation</span>
              <p>{card.explanation}</p>
            </div>
          )}

          {/* Nav */}
          <div className="fc-nav">
            <button className="fc-nav-btn" onClick={goPrev} disabled={currentIdx === 0}>
              <ChevronLeft size={16} /> Prev
            </button>
            <button className="fc-nav-btn fc-nav-next" onClick={goNext}>
              {currentIdx === cards.length - 1 ? 'Finish' : 'Next'}
              <ChevronRight size={16} />
            </button>
          </div>

        </div>
      )}

      {/* Results */}
      {finished && (
        <div className="fc-results fade-up">
          <div className="fc-score-circle">
            <span className="fc-score-big">{Math.round((score / cards.length) * 100)}%</span>
            <span className="fc-score-small">{score}/{cards.length} correct</span>
          </div>

          <p className="fc-results-msg">
            {score === cards.length ? '🎉 Perfect score!' :
             score >= cards.length * 0.7 ? '👍 Well done!' :
             '📚 Keep practicing!'}
          </p>

          <div className="fc-results-btns">
            <button className="fc-retry-btn" onClick={restart}>
              <RotateCcw size={14} /> Retry
            </button>
            <button className="generate-btn" onClick={generateFlashcards}>
              <Sparkles size={14} /> New Set
            </button>
          </div>
        </div>
      )}

    </div>
  )
}