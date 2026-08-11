import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

import Layout from './components/layout/Layout'

import Dashboard from './pages/Dashboard'
import AIChecker from './pages/AIChecker'
import TopicalFilter from './pages/TopicalFilter'
import ZenMode from './pages/ZenMode'
import Flashcards from './pages/Flashcards'
import PaperRoulette from './pages/PaperRoulette'
import TopicalPDFs from './pages/TopicalPDFs'
import ExaminerAnalysis from './pages/ExaminerAnalysis'
import Leaderboard from './pages/Leaderboard'
import Simulations from './pages/Simulations'
import PastPaperSolver from './pages/PastPaperSolver'
import Login from './pages/Login'
import Register from './pages/Register'

// Protected Route
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) return <div>Loading...</div>
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return children
}

// Guest Route
function GuestRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) return <div>Loading...</div>
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  return children
}

export default function App() {
  return (
    <Routes>

      {/* Public */}
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

      {/* Protected */}
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>

        <Route index element={<Navigate to="/dashboard" replace />} />

        <Route path="dashboard" element={<Dashboard />} />
        <Route path="ai-checker" element={<AIChecker />} />
        <Route path="topical-filter" element={<TopicalFilter />} />
        <Route path="zen-mode" element={<ZenMode />} />

        {/* 🔥 FIXED ROUTE */}
        <Route path="flashcards" element={<Flashcards />} />

        <Route path="paper-roulette" element={<PaperRoulette />} />
        <Route path="topical-pdfs" element={<TopicalPDFs />} />
        <Route path="examiner-analysis" element={<ExaminerAnalysis />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="simulations" element={<Simulations />} />
        <Route path="past-paper-solver" element={<PastPaperSolver />} />

      </Route>
    </Routes>
  )
}