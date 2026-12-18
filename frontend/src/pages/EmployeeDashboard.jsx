import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import ScoreCard from '../components/ScoreCard'
import ReviewTimeline from '../components/ReviewTimeline'
import { getEmployeeDashboard } from '../services/api'

function StatBadge({ label, value, color = 'indigo' }) {
  const colors = {
    indigo: 'bg-indigo-50 border-indigo-100 text-indigo-700',
    green: 'bg-green-50 border-green-100 text-green-700',
    yellow: 'bg-yellow-50 border-yellow-100 text-yellow-700',
    red: 'bg-red-50 border-red-100 text-red-700',
  }
  return (
    <div className={`rounded-xl border px-4 py-3 ${colors[color]}`}>
      <p className="text-xs font-medium opacity-70 mb-0.5">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  )
}

export default function EmployeeDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data: d } = await getEmployeeDashboard()
        setData(d)
      } catch (err) {
        setError('Failed to load your dashboard. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    )
  }

  const { employee, latest_review, reviews } = data || {}

  const overallColor =
    !latest_review ? 'indigo' :
    latest_review.overall_score >= 4 ? 'green' :
    latest_review.overall_score >= 3 ? 'yellow' : 'red'

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {employee?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {employee?.department} · Your personal performance history
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-6">
            {error}
          </div>
        )}

        {/* Latest scores summary */}
        {latest_review ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <StatBadge
                label="Overall Score"
                value={`${Number(latest_review.overall_score).toFixed(1)}/5`}
                color={overallColor}
              />
              <StatBadge label="Output Quality" value={`${latest_review.output_quality}/5`} color="indigo" />
              <StatBadge label="Attendance" value={`${latest_review.attendance}/5`} color="indigo" />
              <StatBadge label="Teamwork" value={`${latest_review.teamwork}/5`} color="indigo" />
            </div>

            {/* Score card for latest */}
            <div className="mb-6">
              <ScoreCard
                outputQuality={latest_review.output_quality}
                attendance={latest_review.attendance}
                teamwork={latest_review.teamwork}
                overallScore={Number(latest_review.overall_score)}
              />
            </div>
          </>
        ) : (
          <div className="card text-center py-10 mb-6">
            <p className="text-gray-500 font-medium">No reviews submitted yet</p>
            <p className="text-gray-400 text-sm mt-1">Your manager hasn't submitted a review for you yet.</p>
          </div>
        )}

        {/* Timeline */}
        <div>
          <h2 className="font-semibold text-gray-900 mb-4">
            Performance History
            <span className="ml-2 text-sm font-normal text-gray-400">({reviews?.length || 0} reviews)</span>
          </h2>
          <ReviewTimeline reviews={reviews || []} />
        </div>
      </main>
    </div>
  )
}
