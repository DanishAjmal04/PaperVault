import { useState, useEffect } from 'react'
import { apiCall } from '/utils/api'

export function useSubjects() {
  const [subjects, setSubjects] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  useEffect(() => {
    apiCall('/papers/subjects/')
      .then(setSubjects)
      .catch(e => setError(e))
      .finally(() => setLoading(false))
  }, [])

  return { subjects, loading, error }
}

export function useTopics(subjectId) {
  const [topics,  setTopics]  = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!subjectId) { setTopics([]); return }
    setLoading(true)
    apiCall(`/papers/topics/?subject=${subjectId}`)
      .then(setTopics)
      .catch(() => setTopics([]))
      .finally(() => setLoading(false))
  }, [subjectId])

  return { topics, loading }
}

export function usePastPapers(filters = {}) {
  const [papers,  setPapers]  = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const fetchPapers = async (f = filters) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      Object.entries(f).forEach(([k, v]) => {
        if (Array.isArray(v)) v.forEach(val => params.append(k, val))
        else if (v) params.append(k, v)
      })
      const data = await apiCall(`/papers/past-papers/?${params}`)
      setPapers(data)
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (Object.values(filters).some(v => v)) fetchPapers()
  }, [JSON.stringify(filters)])

  return { papers, loading, error, fetchPapers }
}

export function useTopicalFilter(filters = {}) {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const fetch = async (f = filters) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      Object.entries(f).forEach(([k, v]) => { if (v) params.append(k, v) })
      const data = await apiCall(`/papers/topical-filter/?${params}`)
      setResults(data)
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (Object.values(filters).some(v => v)) fetch()
  }, [JSON.stringify(filters)])

  return { results, loading, error, fetch }
}

export function useTopicalPDFs(filters = {}) {
  const [pdfs,    setPdfs]    = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const fetch = async (f = filters) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      Object.entries(f).forEach(([k, v]) => { if (v) params.append(k, v) })
      const data = await apiCall(`/papers/topical-pdfs/?${params}`)
      setPdfs(data)
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch()
  }, [JSON.stringify(filters)])

  return { pdfs, loading, error, fetch }
}