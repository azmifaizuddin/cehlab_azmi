import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/courses')
      .then((res) => setCourses(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const pct = (done, total) => (total > 0 ? Math.round((done / total) * 100) : 0)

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

      <div className="p-8 max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white">Dashboard</h2>
          <p className="text-gray-500 mt-1 text-sm">Select a course to begin your training</p>
        </div>

        {loading ? (
          <div className="text-gray-500 text-sm animate-pulse">Loading courses...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.slug}
                onClick={() => navigate(`/courses/${course.slug}`)}
                className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-green-500/50 transition cursor-pointer group"
              >
                <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-500/20 transition">
                  <span className="text-2xl">🛡️</span>
                </div>
                <h3 className="text-white font-semibold text-lg">{course.title}</h3>
                <p className="text-gray-500 text-sm mt-1 line-clamp-2">{course.description}</p>

                <div className="mt-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{course.module_count} Modules · {course.total_labs} Labs</span>
                    <span>{pct(course.completed_labs, course.total_labs)}%</span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-1.5">
                    <div
                      className="bg-green-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${pct(course.completed_labs, course.total_labs)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}

            <div className="bg-gray-900/50 border border-gray-800/50 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-2 text-center">
              <span className="text-3xl text-gray-700">+</span>
              <p className="text-gray-600 text-sm">More courses coming soon</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
