import { useState, useRef } from 'react'
import {
  Upload, X, Loader, Sparkles,
  AlertCircle, Clock, CheckCircle,
  ChevronDown, ChevronUp, Trash2
} from 'lucide-react'
import { apiCall } from '../utils/api'
import './AIChecker.css'

export default function AIChecker() {
  const [image,        setImage]       = useState(null)
  const [preview,      setPreview]     = useState(null)
  const [loading,      setLoading]     = useState(false)
  const [result,       setResult]      = useState(null)
  const [error,        setError]       = useState(null)
  const [dragOver,     setDragOver]    = useState(false)
  const [history,      setHistory]     = useState(() => {
    try {
      const saved = localStorage.getItem('ai_checker_history')
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })
  const [expandedId,   setExpandedId]  = useState(null)
  const [flashcards,   setFlashcards]  = useState([])
  const [flashLoading, setFlashLoading]= useState(false)
  const [flashError,   setFlashError]  = useState(null)

  const fileRef = useRef()

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setImage(file)
    setResult(null)
    setError(null)
    setFlashcards([])
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const removeImage = () => {
    setImage(null)
    setPreview(null)
    setResult(null)
    setError(null)
    setFlashcards([])
  }

  const checkPaper = async () => {
    if (!image) return
    setLoading(true)
    setError(null)
    setResult(null)
    setFlashcards([])

    try {
      const base64     = preview.split(',')[1]
      const media_type = image?.type || 'image/jpeg'

      const data = await apiCall('/papers/ai-check/', {
        method: 'POST',
        body: JSON.stringify({ image: base64, media_type }),
      })

      setResult(data)
      setHistory(prev => {
        const updated = [{
          id:           Date.now(),
          timestamp:    new Date().toISOString(),
          imageName:    image.name,
          imagePreview: preview,
          result:       data,
        }, ...prev].slice(0, 20)
        localStorage.setItem('ai_checker_history', JSON.stringify(updated))
        return updated
      })

    } catch (err) {
      setError(err?.error || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const generateFlashcards = async () => {
    if (!result) return
    setFlashLoading(true)
    setFlashError(null)

    try {
      const data = await apiCall('/papers/flashcards/generate/', {
        method: 'POST',
        body: JSON.stringify({
          subject:    result.subject,
          chapter:    result.overview || 'General',
          level:      result.level,
          difficulty: result.overallDifficulty || 'Medium',
        }),
      })
      setFlashcards(data.flashcards || [])
    } catch (err) {
      setFlashError(err?.error || 'Flashcard generation failed')
    } finally {
      setFlashLoading(false)
    }
  }

  const deleteHistory = (id, e) => {
    e.stopPropagation()
    setHistory(prev => {
      const updated = prev.filter(h => h.id !== id)
      localStorage.setItem('ai_checker_history', JSON.stringify(updated))
      return updated
    })
    if (expandedId === id) setExpandedId(null)
  }

  const formatTime = (date) => {
    const d    = typeof date === 'string' ? new Date(date) : date
    const diff = Math.floor((new Date() - d) / 1000)
    if (diff < 60)    return 'just now'
    if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return d.toLocaleDateString()
  }

  // ── Reusable full result renderer
  const renderResult = (r) => (
    <>
      {/* Meta */}
      <div className="result-meta">
        <div className="meta-row">
          {r.subject && <span className="meta-chip chip-accent">{r.subject}</span>}
          {r.level   && <span className="meta-chip chip-teal">{r.level}</span>}
          {r.year    && <span className="meta-chip chip-amber">{r.year}</span>}
          {r.overallDifficulty && (
            <span className={`meta-chip ${
              r.overallDifficulty === 'Easy' ? 'chip-green' :
              r.overallDifficulty === 'Hard' ? 'chip-coral' : 'chip-blue'
            }`}>{r.overallDifficulty}</span>
          )}
          {r.estimatedScore && (
            <span className="meta-chip chip-accent">Score: {r.estimatedScore}</span>
          )}
        </div>
        <p className="result-overview">{r.overview}</p>
      </div>

      {/* Questions */}
      {r.questions?.length > 0 && (
        <div className="result-section">
          <h3 className="rs-title">Question Answers</h3>
          <div className="questions-list">
            {r.questions.map((q, i) => (
              <div className="q-item" key={i}>
                <div className="q-header">
                  <span className="q-num">{q.number}</span>
                  <span className="q-topic">{q.topic}</span>
                  {q.marks > 0 && <span className="q-marks">{q.marks} marks</span>}
                  {q.type && (
                    <span className={`q-type-badge ${q.type === 'mcq' ? 'badge-mcq' : 'badge-structured'}`}>
                      {q.type === 'mcq' ? 'MCQ' : 'Structured'}
                    </span>
                  )}
                </div>
                {q.answer && (
                  <div className="q-answer-box">
                    <p className="q-answer-label">✅ Answer</p>
                    <p className="q-answer-text">{q.answer}</p>
                  </div>
                )}
                {q.feedback && <p className="q-feedback">💡 {q.feedback}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Common mistakes */}
      {r.commonMistakes?.length > 0 && (
        <div className="result-section">
          <h3 className="rs-title" style={{ color: 'var(--coral)' }}>Common Mistakes</h3>
          <ul className="tips-list">
            {r.commonMistakes.map((m, i) => (
              <li key={i} className="tip-item mistake">{m}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Examiner tips */}
      {r.examinerTips?.length > 0 && (
        <div className="result-section">
          <h3 className="rs-title" style={{ color: 'var(--teal)' }}>Examiner Tips</h3>
          <ul className="tips-list">
            {r.examinerTips.map((t, i) => (
              <li key={i} className="tip-item tip">{t}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="result-footer">
        <CheckCircle size={12} style={{ color: 'var(--teal)' }} />
        <span>Analysis by AI · Cambridge syllabus aligned</span>
      </div>
    </>
  )

  return (
    <div className="checker-page">

      {/* Header */}
      <div className="checker-header fade-up">
        <div className="checker-badge">
          <Sparkles size={12} />
          <span>AI Powered</span>
        </div>
        <h1 className="checker-title">AI Paper Checker</h1>
        <p className="checker-sub">
          Upload Cambridge paper → AI analysis + Flashcards generation
        </p>
      </div>

      {/* Body */}
      <div className="checker-body fade-up-1">

        {/* Upload col */}
        <div className="upload-col">
          {!preview ? (
            <div
              className={`dropzone ${dragOver ? 'drag-over' : ''}`}
              onClick={() => fileRef.current.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <div className="dz-icon"><Upload size={26} /></div>
              <p className="dz-title">Drop your paper here</p>
              <p className="dz-sub">or click to browse</p>
              <p className="dz-hint">JPG, PNG, WEBP supported</p>
              <input
                type="file"
                accept="image/*"
                ref={fileRef}
                style={{ display: 'none' }}
                onChange={(e) => handleFile(e.target.files[0])}
              />
            </div>
          ) : (
            <div className="preview-wrap">
              <button className="remove-btn" onClick={removeImage}>
                <X size={13} />
              </button>
              <img src={preview} alt="preview" className="preview-img" />
              <div className="preview-meta">
                <span className="preview-name">{image.name}</span>
                <span className="preview-size">{(image.size / 1024).toFixed(0)} KB</span>
              </div>
              <button
                className={`check-btn ${loading ? 'loading' : ''}`}
                onClick={checkPaper}
                disabled={loading}
              >
                {loading
                  ? <><Loader size={14} className="spin" /> Analyzing...</>
                  : <><Sparkles size={14} /> Check with AI</>
                }
              </button>
            </div>
          )}
        </div>

        {/* Result col */}
        <div className="result-col">

          {!result && !error && !loading && (
            <div className="result-empty">
              <div className="empty-icon">📄</div>
              <p className="empty-title">No paper analyzed yet</p>
              <p className="empty-sub">Upload an image to get AI feedback</p>
            </div>
          )}

          {loading && (
            <div className="result-empty">
              <Loader size={32} className="spin" style={{ color: 'var(--accent)' }} />
              <p className="empty-title" style={{ marginTop: 16 }}>Analyzing your paper...</p>
              <p className="empty-sub">AI is reading the content</p>
            </div>
          )}

          {error && (
            <div className="error-card">
              <AlertCircle size={16} style={{ color: 'var(--coral)', flexShrink: 0 }} />
              <p className="error-msg">{error}</p>
            </div>
          )}

          {result && (
            <div className="result-card">
              {renderResult(result)}

              {/* Flashcard button */}
              <button
                className="flash-btn"
                onClick={generateFlashcards}
                disabled={flashLoading}
              >
                {flashLoading
                  ? <><Loader size={14} className="spin" /> Generating Flashcards...</>
                  : <><Sparkles size={14} /> Generate Flashcards from this Paper</>
                }
              </button>

              {flashError && (
                <div className="error-card" style={{ margin: '10px 0 0' }}>
                  <AlertCircle size={14} style={{ color: 'var(--coral)', flexShrink: 0 }} />
                  <p className="error-msg">{flashError}</p>
                </div>
              )}

              {/* Flashcards */}
              {flashcards.length > 0 && (
                <div className="flashcard-section">
                  <p className="rs-title" style={{ marginBottom: 10 }}>
                    Generated Flashcards ({flashcards.length})
                  </p>
                  {flashcards.map((card, i) => (
                    <div className="flashcard-item" key={i}>
                      <p className="fc-q">
                        <span className="fc-q-num">Q{i + 1}</span>
                        {card.question}
                      </p>
                      <div className="fc-opts">
                        {card.options?.map((opt, j) => (
                          <div
                            key={j}
                            className={`fc-opt ${['A','B','C','D'][j] === card.correct ? 'fc-opt-correct' : ''}`}
                          >
                            <span className="fc-opt-letter">{['A','B','C','D'][j]}</span>
                            <span>{opt}</span>
                          </div>
                        ))}
                      </div>
                      {card.explanation && (
                        <p className="fc-explanation">💡 {card.explanation}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="history-section fade-up-4">
          <div className="history-header">
            <Clock size={14} style={{ color: 'var(--muted)' }} />
            <span className="history-title">Upload History</span>
            <span className="history-count">{history.length} paper{history.length > 1 ? 's' : ''}</span>
          </div>

          <div className="history-list">
            {history.map(item => (
              <div key={item.id} className="history-item">

                <div
                  className="history-row"
                  onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                >
                  <img src={item.imagePreview} alt="" className="history-thumb" />
                  <div className="history-info">
                    <span className="history-name">{item.imageName}</span>
                    <div className="history-chips">
                      {item.result.subject && <span className="meta-chip chip-accent">{item.result.subject}</span>}
                      {item.result.level   && <span className="meta-chip chip-teal">{item.result.level}</span>}
                      {item.result.year    && <span className="meta-chip chip-amber">{item.result.year}</span>}
                      {item.result.overallDifficulty && (
                        <span className={`meta-chip ${
                          item.result.overallDifficulty === 'Easy' ? 'chip-green' :
                          item.result.overallDifficulty === 'Hard' ? 'chip-coral' : 'chip-blue'
                        }`}>{item.result.overallDifficulty}</span>
                      )}
                    </div>
                  </div>
                  <div className="history-right">
                    <span className="history-time">{formatTime(item.timestamp)}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button className="hist-del-btn" onClick={(e) => deleteHistory(item.id, e)}>
                        <Trash2 size={13} />
                      </button>
                      {expandedId === item.id
                        ? <ChevronUp size={15} style={{ color: 'var(--muted)' }} />
                        : <ChevronDown size={15} style={{ color: 'var(--muted)' }} />
                      }
                    </div>
                  </div>
                </div>

                {expandedId === item.id && (
                  <div className="history-expanded">
                    <div className="result-card compact">
                      {renderResult(item.result)}
                    </div>
                  </div>
                )}

              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}