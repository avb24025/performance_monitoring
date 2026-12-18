import React from 'react'

function ScoreDot({ score, maxScore = 5 }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: maxScore }).map((_, i) => (
        <div
          key={i}
          className={`w-2.5 h-2.5 rounded-full ${
            i < score ? 'bg-indigo-500' : 'bg-gray-200'
          }`}
        />
      ))}
    </div>
  )
}

function ScoreBadge({ score }) {
  const color =
    score >= 4 ? 'text-green-700 bg-green-50 border-green-200' :
    score >= 3 ? 'text-yellow-700 bg-yellow-50 border-yellow-200' :
                 'text-red-700 bg-red-50 border-red-200'
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${color}`}>
      {score.toFixed(1)}
    </span>
  )
}

export default function ScoreCard({ outputQuality, attendance, teamwork, overallScore }) {
  const metrics = [
    { label: 'Output Quality', value: outputQuality },
    { label: 'Attendance',     value: attendance },
    { label: 'Teamwork',       value: teamwork },
  ]

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Performance Scores</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Overall</span>
          <ScoreBadge score={overallScore} />
        </div>
      </div>

      <div className="space-y-4">
        {metrics.map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 w-32">{label}</span>
              <ScoreDot score={value} />
            </div>
            <span className="text-sm font-medium text-gray-900">{value}/5</span>
          </div>
        ))}
      </div>

      {/* Overall bar */}
      <div className="mt-5 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-gray-500">Overall Score</span>
          <span className="text-xs font-semibold text-indigo-600">{overallScore.toFixed(2)} / 5</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className="bg-indigo-500 h-2 rounded-full transition-all"
            style={{ width: `${(overallScore / 5) * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}
