import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import CoursePage from './pages/CoursePage'
import ModulePage from './pages/ModulePage'
import LabPage from './pages/LabPage'

const Protected = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/courses/:courseSlug" element={<Protected><CoursePage /></Protected>} />
          <Route path="/courses/:courseSlug/modules/:moduleSlug" element={<Protected><ModulePage /></Protected>} />
          <Route path="/labs/:labId" element={<Protected><LabPage /></Protected>} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
