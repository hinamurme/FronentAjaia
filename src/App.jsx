import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import './App.css'
import ProtectedRoute from './components/ProtectedRoute'
import { restoreSession, sessionEnded } from './features/auth/authSlice'
import { getToken } from './services/api'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Register from './pages/Register'

export default function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    if (getToken()) dispatch(restoreSession())
    else dispatch(sessionEnded())
  }, [dispatch])

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={(
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        )}
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
