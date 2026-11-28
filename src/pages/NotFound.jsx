import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Page not found</h1>
        <p className="auth-subtitle">This page does not exist.</p>
        <Link className="primary-button auth-submit" to="/">Go to your documents</Link>
      </section>
    </main>
  )
}
