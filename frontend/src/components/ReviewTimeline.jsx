import React from 'react'
import AIInsights from './AIInsights'

function ScorePill({ label, value }) {
  const color =
    value >= 4 ? 'bg-green-100 text-green-700' :
    value >= 3 ? 'bg-yellow-100 text-yellow-700' :
                 'bg-red-100 text-red-700'
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {label}: {value}/5
    </span>
  )
}

function formatMonth(dateStr) {
  if (!dateStr) return ''
  const [year, month] = dateStr.split('-')
  const date = new Date(Number(year), Number(month) - 1, 1)
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

function OverallBadge({ score }) {
  const color =
    score >= 4 ? 'bg-green-600' :
    score >= 3 ? 'bg-yellow-500' :
                 'bg-red-500'
  return (
    <div className={`w-10 h-10 rounded-full ${color} flex items-center justify-center flex-shrink-0`}>
      <span className="text-white text-xs font-bold">{Number(score).toFixed(1)}</span>
    </div>
  )
}

export default function ReviewTimeline({ reviews }) {
  if (!reviews || reviews.length === 0) {
    return (
      <div className="card text-center py-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-gray-500 font-medium">No reviews yet</p>
        <p className="text-gray-400 text-sm mt-1">Your performance history will appear here.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {reviews.map((review, index) => (
        <div key={review.id} className="card">
          {/* Header */}
          <div className="flex items-start gap-4">
            <OverallBadge score={review.overall_score} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="font-semibold text-gray-900">
                  {formatMonth(review.review_month)}
                </h4>
                {index === 0 && (
                  <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                    Latest
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                <ScorePill label="Output Quality" value={review.output_quality} />
                <ScorePill label="Attendance" value={review.attendance} />
                <ScorePill label="Teamwork" value={review.teamwork} />
              </div>
            </div>
          </div>

          {/* Manager comment */}
          <div className="mt-4 pl-14">
            <p className="text-xs text-gray-500 font-medium mb-1">Manager Feedback</p>
            <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-lg px-3 py-2.5 border border-gray-100">
              "{review.manager_comment}"
            </p>
          </div>

          {/* AI Insights */}
          {review.ai_insights && (
            <div className="mt-4 pl-14">
              <AIInsights insights={review.ai_insights} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
