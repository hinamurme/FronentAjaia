import { useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AuthForm from '../components/AuthForm'
import Loader from '../components/Loader'
import { clearAuthError, signIn, signUp } from '../features/auth/authSlice'

export default function AuthPage({ mode }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, checking, loading, error } = useSelector((state) => state.auth)

  useEffect(() => {
    dispatch(clearAuthError())
  }, [dispatch, mode])

  if (checking) return <Loader label="Checking your account..." />
  if (user) return <Navigate to="/" replace />

  async function submit(credentials) {
    const action = mode === 'login' ? signIn : signUp
    try {
      await dispatch(action(credentials)).unwrap()
      navigate('/', { replace: true })
    } catch {
      // The auth slice stores the message shown by the form.
    }
  }

  return <AuthForm mode={mode} error={error} loading={loading} onSubmit={submit} />
}
