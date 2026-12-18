import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import ReviewForm from '../components/ReviewForm'
import { getManagerDashboard } from '../services/api'

function DeptBadge({ dept }) {
  const colors = {
    Engineering: 'bg-blue-100 text-blue-700',
    Product: 'bg-purple-100 text-purple-700',
    Sales: 'bg-green-100 text-green-700',
    Marketing: 'bg-pink-100 text-pink-700',
    Operations: 'bg-orange-100 text-orange-700',
    HR: 'bg-teal-100 text-teal-700',
  }
  const cls = colors[dept] || 'bg-gray-100 text-gray-700'
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${cls}`}>
      {dept}
    </span>
  )
}

export default function ManagerDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [search, setSearch] = useState('')

  const fetchDashboard = async () => {
    try {
      const { data: d } = await getManagerDashboard()
      setData(d)
    } catch (err) {
      setError('Failed to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const filtered = data?.employees?.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.department.toLowerCase().includes(search.toLowerCase())
  ) || []

  const handleReviewSuccess = () => {
    fetchDashboard() // refresh stats
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Manager Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Review and score your team's monthly performance</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="card">
            <p className="text-sm text-gray-500">Total Employees</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{data?.total_employees ?? 0}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500">Reviews This Month</p>
            <p className="text-3xl font-bold text-indigo-600 mt-1">{data?.reviews_this_month ?? 0}</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-6">
            {error}
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Employee list */}
          <div className="lg:col-span-2">
            <div className="card h-full">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Team Members</h2>
                <span className="text-xs text-gray-400">{filtered.length} shown</span>
              </div>
              <input
                type="text"
                className="input mb-4"
                placeholder="Search by name or department…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                {filtered.map((emp) => (
                  <button
                    key={emp.id}
                    onClick={() => setSelectedEmployee(emp)}
                    className={`w-full text-left rounded-lg border px-4 py-3 transition-all ${
                      selectedEmployee?.id === emp.id
                        ? 'border-indigo-400 bg-indigo-50 shadow-sm'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-indigo-700 font-semibold text-sm">
                          {emp.name.charAt(0)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{emp.name}</p>
                        <DeptBadge dept={emp.department} />
                      </div>
                    </div>
                  </button>
                ))}
                {filtered.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-6">No employees found</p>
                )}
              </div>
            </div>
          </div>

          {/* Review form */}
          <div className="lg:col-span-3">
            {selectedEmployee ? (
              <div className="card">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                  <div className="w-11 h-11 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-indigo-700 font-semibold">
                      {selectedEmployee.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900">{selectedEmployee.name}</h2>
                    <div className="flex items-center gap-2 mt-0.5">
                      <DeptBadge dept={selectedEmployee.department} />
                    </div>
                  </div>
                </div>
                <ReviewForm
                  employee={selectedEmployee}
                  onSuccess={handleReviewSuccess}
                />
              </div>
            ) : (
              <div className="card flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <p className="text-gray-500 font-medium">Select an employee</p>
                <p className="text-gray-400 text-sm mt-1">Choose a team member from the list to submit their monthly review.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
