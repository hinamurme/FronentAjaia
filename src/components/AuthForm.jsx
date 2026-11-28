import { FileText, LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AuthForm({ mode, error, loading, onSubmit }) {
  const isLogin = mode === 'login'

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={(event) => {
        event.preventDefault()
        const formData = new FormData(event.currentTarget)
        onSubmit({
          email: formData.get('email'),
          password: formData.get('password'),
        })
      }}>
        <div className="brand-mark"><FileText size={21} /></div>
        <h1>Ajaia Docs</h1>
        <p className="auth-subtitle">A focused space for your documents.</p>
        <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2>
        <label htmlFor="auth-email">Email</label>
        <input id="auth-email" name="email" type="email" autoComplete="email" required />
        <label htmlFor="auth-password">Password</label>
        <input
          id="auth-password"
          name="password"
          type="password"
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          minLength={8}
          required
        />
        {!isLogin && <small className="field-hint">Use at least 8 characters (maximum 72 UTF-8 bytes).</small>}
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="primary-button auth-submit" type="submit" disabled={loading}>
          {loading ? 'Please wait...' : isLogin ? 'Sign in' : 'Create account'}
        </button>
        <p className="auth-switch">
          {isLogin ? 'New to Ajaia Docs?' : 'Already have an account?'}{' '}
          <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Create an account' : 'Sign in'}</Link>
        </p>
        <div className="auth-note"><LockKeyhole size={14} /> Accounts are protected with hashed passwords.</div>
      </form>
    </main>
  )
}
