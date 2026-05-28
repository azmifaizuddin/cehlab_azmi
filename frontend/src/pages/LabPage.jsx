import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function LabPage() {
  const { labId } = useParams()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [lab, setLab] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [showHints, setShowHints] = useState(false)
  const [session, setSession] = useState(null)
  const [containerLoading, setContainerLoading] = useState(false)
  const [containerError, setContainerError] = useState('')

  useEffect(() => {
    api.get(`/labs/${labId}`)
      .then((res) => {
        setLab(res.data)
        if (res.data.has_target) {
          api.get(`/labs/${labId}/container/status`)
            .then((r) => { if (r.data.status === 'running') setSession(r.data) })
            .catch(() => {})
        }
      })
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false))
  }, [labId])

  const handleLogout = () => { logout(); navigate('/login') }

  const updateStatus = async (status) => {
    setUpdating(true)
    try {
      const res = await api.post(`/labs/${labId}/progress`, { status })
      setLab((prev) => ({ ...prev, status: res.data.status }))
    } catch (err) {
      console.error(err)
    } finally {
      setUpdating(false)
    }
  }

  const startTarget = async () => {
    setContainerLoading(true)
    setContainerError('')
    try {
      const res = await api.post(`/labs/${labId}/container/start`)
      setSession(res.data)
      if (lab.status === 'not_started') updateStatus('in_progress')
    } catch (err) {
      setContainerError(err.response?.data?.detail || 'Failed to start container')
    } finally {
      setContainerLoading(false)
    }
  }

  const stopTarget = async () => {
    setContainerLoading(true)
    try {
      await api.post(`/labs/${labId}/container/stop`)
      setSession(null)
    } catch (err) {
      console.error(err)
    } finally {
      setContainerLoading(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-gray-500 text-sm animate-pulse">Loading...</div>
    </div>
  )

  const isCompleted = lab.status === 'completed'
  const isStarted = lab.status === 'in_progress'

  return (
    <div className="min-h-screen bg-gray-950">
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-green-400 font-mono tracking-wider">CyberKaze</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-400 text-sm">
            Welcome, <span className="text-white font-medium">{user?.username}</span>
          </span>
          <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-red-400 transition cursor-pointer">
            Logout
          </button>
        </div>
      </nav>

      <div className="p-8 max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6 flex-wrap">
          <Link to="/dashboard" className="hover:text-green-400 transition">Dashboard</Link>
          <span>/</span>
          <Link to={`/courses/${lab.course_slug}`} className="hover:text-green-400 transition">
            {lab.course_title}
          </Link>
          <span>/</span>
          <Link to={`/courses/${lab.course_slug}/modules/${lab.module_slug}`} className="hover:text-green-400 transition">
            {lab.module_title}
          </Link>
          <span>/</span>
          <span className="text-gray-300">{lab.title}</span>
        </div>

        {/* Lab Header */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-mono text-gray-500 bg-gray-800 px-2 py-1 rounded">
                Lab {String(lab.order).padStart(2, '0')}
              </span>
              <h2 className="text-xl font-bold text-white mt-2">{lab.title}</h2>
            </div>
            <span className={`shrink-0 text-xs px-3 py-1.5 rounded-full font-medium ${
              isCompleted ? 'bg-green-500/10 text-green-400' :
              isStarted ? 'bg-yellow-500/10 text-yellow-400' :
              'bg-gray-800 text-gray-500'
            }`}>
              {isCompleted ? 'Completed' : isStarted ? 'In Progress' : 'Not Started'}
            </span>
          </div>

          {/* Objective */}
          <div className="mt-4 bg-green-500/5 border border-green-500/20 rounded-lg p-4">
            <p className="text-xs font-semibold text-green-400 mb-1">OBJECTIVE</p>
            <p className="text-gray-300 text-sm">{lab.objective}</p>
          </div>
        </div>

        {/* Docker Target Panel */}
        {lab.has_target && (
          <div className={`border rounded-xl p-5 mb-6 ${
            session?.status === 'running'
              ? 'bg-blue-950/30 border-blue-700/50'
              : 'bg-gray-900 border-gray-800'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-blue-400 text-sm font-semibold">Target Environment</span>
                {session?.status === 'running' && (
                  <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full animate-pulse">
                    Running
                  </span>
                )}
              </div>
            </div>

            {!session && (
              <div className="flex items-center gap-3">
                <button
                  onClick={startTarget}
                  disabled={containerLoading}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer"
                >
                  {containerLoading ? 'Starting... (may take ~30s)' : 'Start Target'}
                </button>
                <p className="text-gray-500 text-xs">Spin up an isolated Docker container as the attack target</p>
              </div>
            )}

            {session?.status === 'running' && (
              <div className="space-y-3">
                <div className="bg-gray-900 rounded-lg p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Access Target</p>
                    <a
                      href={session.target_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-400 hover:text-blue-300 font-mono text-sm transition"
                    >
                      {session.target_url} ↗
                    </a>
                  </div>
                  <button
                    onClick={stopTarget}
                    disabled={containerLoading}
                    className="text-xs text-red-400 hover:text-red-300 border border-red-800 hover:border-red-600 px-3 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
                  >
                    {containerLoading ? 'Stopping...' : 'Stop Target'}
                  </button>
                </div>
                <p className="text-xs text-gray-600">
                  Wait ~15 seconds after starting for the service to fully initialize.
                </p>
              </div>
            )}

            {containerError && (
              <p className="mt-2 text-xs text-red-400 bg-red-950/30 border border-red-800/50 rounded px-3 py-2">
                {containerError}
              </p>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
          <h3 className="text-sm font-semibold text-gray-300 mb-4">Instructions</h3>
          <pre className="text-gray-400 text-sm font-mono whitespace-pre-wrap leading-relaxed">
            {lab.instructions}
          </pre>
        </div>

        {/* Hints */}
        {lab.hints?.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
            <button
              onClick={() => setShowHints(!showHints)}
              className="flex items-center justify-between w-full text-left cursor-pointer"
            >
              <h3 className="text-sm font-semibold text-yellow-400">
                💡 Hints ({lab.hints.length})
              </h3>
              <span className="text-gray-500 text-xs">{showHints ? 'Hide' : 'Show'}</span>
            </button>
            {showHints && (
              <ul className="mt-4 space-y-2">
                {lab.hints.map((hint, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                    <span className="text-yellow-500 shrink-0">→</span>
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {!isStarted && !isCompleted && (
            <button
              onClick={() => updateStatus('in_progress')}
              disabled={updating}
              className="bg-gray-800 hover:bg-gray-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50 cursor-pointer"
            >
              {updating ? 'Starting...' : 'Start Lab'}
            </button>
          )}
          {!isCompleted && (
            <button
              onClick={() => updateStatus('completed')}
              disabled={updating}
              className="bg-green-500 hover:bg-green-400 text-black px-5 py-2.5 rounded-lg text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
            >
              {updating ? 'Saving...' : 'Mark as Complete'}
            </button>
          )}
          {isCompleted && (
            <div className="flex items-center gap-2 text-green-400 text-sm font-medium">
              <span>✓</span>
              <span>Lab Completed</span>
            </div>
          )}
          <button
            onClick={() => navigate(`/courses/${lab.course_slug}/modules/${lab.module_slug}`)}
            className="text-gray-500 hover:text-gray-300 text-sm transition cursor-pointer"
          >
            ← Back to Module
          </button>
        </div>
      </div>
    </div>
  )
}
