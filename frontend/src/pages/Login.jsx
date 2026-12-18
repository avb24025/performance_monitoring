import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const EMPLOYEES = [
  { name: 'Jordan Smith',     email: 'employee1@crystal.com' },
  { name: 'Alex Johnson',     email: 'alex.johnson@crystal.com' },
  { name: 'Maria Garcia',     email: 'maria.garcia@crystal.com' },
  { name: 'James Wilson',     email: 'james.wilson@crystal.com' },
  { name: 'Priya Patel',      email: 'priya.patel@crystal.com' },
  { name: 'Daniel Kim',       email: 'daniel.kim@crystal.com' },
  { name: 'Sophie Turner',    email: 'sophie.turner@crystal.com' },
  { name: 'Carlos Rivera',    email: 'carlos.rivera@crystal.com' },
  { name: 'Aisha Mohammed',   email: 'aisha.mohammed@crystal.com' },
  { name: 'Liam Chen',        email: 'liam.chen@crystal.com' },
  { name: 'Emma Davis',       email: 'emma.davis@crystal.com' },
  { name: 'Noah Brown',       email: 'noah.brown@crystal.com' },
  { name: 'Olivia Miller',    email: 'olivia.miller@crystal.com' },
  { name: 'William Taylor',   email: 'william.taylor@crystal.com' },
  { name: 'Ava Anderson',     email: 'ava.anderson@crystal.com' },
  { name: 'Ethan Thomas',     email: 'ethan.thomas@crystal.com' },
  { name: 'Isabella Jackson', email: 'isabella.jackson@crystal.com' },
  { name: 'Mason White',      email: 'mason.white@crystal.com' },
  { name: 'Charlotte Harris', email: 'charlotte.harris@crystal.com' },
  { name: 'Logan Martin',     email: 'logan.martin@crystal.com' },
]

export default function Login() {
  const { login, user } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [showList, setShowList] = useState(false)

  React.useEffect(() => {
    if (user) {
      navigate(user.role === 'manager' ? '/manager' : '/employee', { replace: true })
    }
  }, [user, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const userData = await login(email, password)
      navigate(userData.role === 'manager' ? '/manager' : '/employee', { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const fillEmployee = (empEmail) => {
    setEmail(empEmail)
    setPassword('employee123')
    setShowList(false)
    setError('')
  }

  const fillManager = () => {
    setEmail('manager@crystal.com')
    setPassword('manager123')
    setError('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl flex gap-6 items-start">

        {/* ── Left: Login form ── */}
        <div className="flex-1 min-w-0">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-indigo-600 rounded-2xl mb-4 shadow-lg">
              <span className="text-white font-bold text-xl">C</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Crystal People Lite</h1>
            <p className="text-gray-500 text-sm mt-1">Internal performance management</p>
          </div>

          <div className="card shadow-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Sign in to your account</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email address</label>
                <input
                  type="email"
                  className="input"
                  placeholder="you@crystal.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div>
                <label className="label">Password</label>
                <input
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                  {error}
                </div>
              )}

              <button type="submit" className="btn-primary w-full mt-2" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            {/* Quick fill */}
            <div className="mt-6 pt-5 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-3 font-medium">Quick fill:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={fillManager}
                  className="btn-secondary text-xs py-2.5"
                >
                  <span className="block font-semibold">Manager</span>
                  <span className="text-gray-400">manager@crystal.com</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillEmployee('employee1@crystal.com')}
                  className="btn-secondary text-xs py-2.5"
                >
                  <span className="block font-semibold">Employee (Jordan)</span>
                  <span className="text-gray-400">employee1@crystal.com</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right: Employee directory ── */}
        <div className="w-72 flex-shrink-0">
          <div className="card shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">Employee Accounts</h3>
                <p className="text-xs text-gray-400 mt-0.5">Password: <span className="font-medium text-gray-600">employee123</span></p>
              </div>
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                {EMPLOYEES.length} accounts
              </span>
            </div>

            <div className="space-y-1 max-h-96 overflow-y-auto pr-1">
              {EMPLOYEES.map((emp) => (
                <button
                  key={emp.email}
                  type="button"
                  onClick={() => fillEmployee(emp.email)}
                  className={`w-full text-left rounded-lg px-3 py-2 transition-colors group ${
                    email === emp.email
                      ? 'bg-indigo-50 border border-indigo-200'
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-indigo-700 text-xs font-semibold">
                        {emp.name.charAt(0)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-900 truncate">{emp.name}</p>
                      <p className="text-xs text-gray-400 truncate">{emp.email}</p>
                    </div>
                    {email === emp.email && (
                      <svg className="w-3.5 h-3.5 text-indigo-500 ml-auto flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <p className="text-xs text-gray-400 mt-3 pt-3 border-t border-gray-100 text-center">
              Click any name to fill the form
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
