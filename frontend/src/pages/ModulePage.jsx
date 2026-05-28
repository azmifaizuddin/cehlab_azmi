import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const STATUS_STYLE = {
  completed: 'bg-green-500/10 text-green-400',
  in_progress: 'bg-yellow-500/10 text-yellow-400',
  not_started: 'bg-gray-800 text-gray-500',
}

const STATUS_LABEL = {
  completed: 'Completed',
  in_progress: 'In Progress',
  not_started: 'Not Started',
}

export default function ModulePage() {
  const { courseSlug, moduleSlug } = useParams()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [module, setModule] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/courses/${courseSlug}/modules/${moduleSlug}`)
      .then((res) => setModule(res.data))
      .catch(() => navigate(`/courses/${courseSlug}`))
      .finally(() => setLoading(false))
  }, [courseSlug, moduleSlug])

  const handleLogout = () => { logout(); navigate('/login') }

  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-gray-500 text-sm animate-pulse">Loading...</div>
    </div>
  )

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
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/dashboard" className="hover:text-green-400 transition">Dashboard</Link>
          <span>/</span>
          <Link to={`/courses/${courseSlug}`} className="hover:text-green-400 transition">
            {module.course_title}
          </Link>
          <span>/</span>
          <span className="text-gray-300">{module.title}</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-mono text-gray-500 bg-gray-800 px-2 py-1 rounded">
              Module {String(module.order).padStart(2, '0')}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white">{module.title}</h2>
          <p className="text-gray-400 mt-2 text-sm">{module.description}</p>
          <p className="text-gray-600 text-xs mt-3">
            {module.completed_labs}/{module.total_labs} labs completed
          </p>
        </div>

        {/* Labs List */}
        <div className="space-y-3">
          {module.labs?.map((lab) => (
            <div
              key={lab.id}
              onClick={() => navigate(`/labs/${lab.id}`)}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-green-500/50 transition cursor-pointer group flex items-center justify-between"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="w-9 h-9 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 font-mono text-xs font-bold group-hover:bg-green-500/10 group-hover:text-green-400 transition shrink-0">
                  {String(lab.order).padStart(2, '0')}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium text-sm">{lab.title}</h3>
                  <p className="text-gray-500 text-xs mt-0.5 truncate">{lab.objective}</p>
                  {lab.has_target && (
                    <span className="inline-block mt-1 text-xs text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
                      Docker Target
                    </span>
                  )}
                </div>
              </div>

              <span className={`ml-4 shrink-0 text-xs px-2 py-1 rounded-full ${STATUS_STYLE[lab.status]}`}>
                {STATUS_LABEL[lab.status]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
