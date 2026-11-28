import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Loader from './Loader'

export default function ProtectedRoute({ children }) {
  const { user, checking } = useSelector((state) => state.auth)

  if (checking) return <Loader label="Checking your account..." />
  if (!user) return <Navigate to="/login" replace />
  return children
}
