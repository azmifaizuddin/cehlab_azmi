import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const pct = (done, total) => (total > 0 ? Math.round((done / total) * 100) : 0)

export default function CoursePage() {
  const { courseSlug } = useParams()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/courses/${courseSlug}`)
      .then((res) => setCourse(res.data))
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false))
  }, [courseSlug])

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

      <div className="p-8 max-w-5xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/dashboard" className="hover:text-green-400 transition">Dashboard</Link>
          <span>/</span>
          <span className="text-gray-300">{course.title}</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white">{course.title}</h2>
          <p className="text-gray-400 mt-2 text-sm">{course.description}</p>

          <div className="mt-4 flex items-center gap-6">
            <span className="text-xs text-gray-500">{course.modules?.length} Modules</span>
            <span className="text-xs text-gray-500">{course.total_labs} Labs</span>
            <span className="text-xs text-green-400">
              {course.completed_labs}/{course.total_labs} completed
            </span>
          </div>

          <div className="mt-3 w-full max-w-sm bg-gray-800 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${pct(course.completed_labs, course.total_labs)}%` }}
            />
          </div>
        </div>

        {/* Modules List */}
        <div className="space-y-3">
          {course.modules?.map((module) => (
            <div
              key={module.id}
              onClick={() => navigate(`/courses/${courseSlug}/modules/${module.slug}`)}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-green-500/50 transition cursor-pointer group flex items-center justify-between"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 font-mono text-sm font-bold group-hover:bg-green-500/10 group-hover:text-green-400 transition shrink-0">
                  {String(module.order).padStart(2, '0')}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium">{module.title}</h3>
                  <p className="text-gray-500 text-xs mt-0.5 truncate">{module.description}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="w-32 bg-gray-800 rounded-full h-1">
                      <div
                        className="bg-green-500 h-1 rounded-full transition-all"
                        style={{ width: `${pct(module.completed_labs, module.total_labs)}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-600">
                      {module.completed_labs}/{module.total_labs} labs
                    </span>
                  </div>
                </div>
              </div>

              <div className="ml-4 shrink-0">
                {module.completed_labs === module.total_labs && module.total_labs > 0 ? (
                  <span className="text-xs bg-green-500/10 text-green-400 px-2 py-1 rounded-full">Done</span>
                ) : module.completed_labs > 0 ? (
                  <span className="text-xs bg-yellow-500/10 text-yellow-400 px-2 py-1 rounded-full">In Progress</span>
                ) : (
                  <span className="text-xs bg-gray-800 text-gray-500 px-2 py-1 rounded-full">Not Started</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
