import { useState, useEffect } from 'react'
import { Search, FileText, Download, X, Loader } from 'lucide-react'
import { apiCall } from '../utils/api'
import './TopicalPDFs.css'

export default function TopicalPDFs() {
  const [search, setSearch] = useState('')
  const [pdfs, setPdfs] = useState([])
  const [loading, setLoading] = useState(true)

  const [subjects, setSubjects] = useState([])

  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedLevel, setSelectedLevel] = useState('')

  // 🔥 load subjects
  useEffect(() => {
    const params = new URLSearchParams()
    if (selectedLevel) params.append('level', selectedLevel)
  
    apiCall(`/papers/subjects/?${params}`)
      .then(data => setSubjects(Array.isArray(data) ? data : []))
      .catch(() => setSubjects([]))
  
    // Level change pe subject reset karo
    setSelectedSubject('')
  }, [selectedLevel])

  // 🔥 fetch PDFs with filters
  useEffect(() => {
    setLoading(true)

    const params = new URLSearchParams()

    if (selectedSubject) params.append('subject', selectedSubject)
    if (selectedLevel) params.append('level', selectedLevel)

    apiCall(`/papers/topical-pdfs/?${params}`)
      .then(data => setPdfs(Array.isArray(data) ? data : data.results || []))
      .catch(() => setPdfs([]))
      .finally(() => setLoading(false))

  }, [selectedSubject, selectedLevel])

  return (
    <div className="tp-page">

      <h1 className="tp-title">Topical PDFs</h1>

      {/* 🔥 FILTERS */}
      <div className="tp-filters">

        {/* LEVEL */}
        <select value={selectedLevel} onChange={e => setSelectedLevel(e.target.value)}>
          <option value="">All Levels</option>
          <option value="o_level">O Level</option>
          <option value="a_level">A Level</option>
        </select>

        {/* SUBJECT */}
        <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
          <option value="">All Subjects</option>
          {subjects.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

      </div>

      {/* SEARCH */}
      <div className="tp-search-box">
        <Search size={16} />
        <input
          placeholder="Search PDFs..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && <X onClick={() => setSearch('')} />}
      </div>

      {/* LOADING */}
      {loading && <Loader className="tp-spinner" />}

      {/* GRID */}
      <div className="pdf-grid">
        {pdfs
          .filter(p => p.title.toLowerCase().includes(search.toLowerCase()))
          .map(pdf => (
            <div className="pdf-card" key={pdf.id}>
              <FileText />

              <h3>{pdf.title}</h3>

              <p>{pdf.subject_name} · {pdf.topic_name}</p>

              <a href={pdf.file_url} target="_blank" rel="noreferrer">
                <Download size={14} /> Download
              </a>
            </div>
          ))
        }
      </div>

    </div>
  )
}