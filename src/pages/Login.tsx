import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Lock, LogIn, User, Wrench } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { isLoggedIn, login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isLoggedIn) {
    return <Navigate to="/" replace />
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const ok = login(username, password)
    if (!ok) {
      setError('Invalid username or password')
      setLoading(false)
      return
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-slate-900 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center text-white">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 shadow-lg">
            <Wrench className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold">Dwarka Enterprises</h1>
          <p className="mt-1 text-sm text-brand-200">GST Invoice Billing System</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200/10 bg-white p-8 shadow-2xl"
        >
          <h2 className="mb-6 text-center text-lg font-semibold text-slate-800">Sign in</h2>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
          )}

          <div className="space-y-4">
            <div>
              <label className="label">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-9"
                  placeholder="Enter username"
                  autoComplete="username"
                  required
                />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9"
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary mt-6 w-full py-2.5"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-brand-300">
          Authorized access only — Dwarka Enterprises
        </p>
      </div>
    </div>
  )
}
