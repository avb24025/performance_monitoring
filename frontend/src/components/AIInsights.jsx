import React, { useState } from 'react'

export default function AIInsights({ insights }) {
  const [open, setOpen] = useState(false)

  if (!insights) return null

  const { summary, strengths = [], improvement_areas = [], action_plan = [] } = insights

  return (
    <div className="border border-indigo-100 bg-indigo-50/50 rounded-lg overflow-hidden">
      {/* Toggle header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-indigo-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <span className="text-sm font-semibold text-indigo-700">AI Performance Insights</span>
        </div>
        <svg
          className={`w-4 h-4 text-indigo-500 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24" fill="none" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-4">
          {/* Summary */}
          <div>
            <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-1">Summary</p>
            <p className="text-sm text-gray-700 leading-relaxed">{summary}</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            {/* Strengths */}
            {strengths.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-2">
                  Strengths
                </p>
                <ul className="space-y-1">
                  {strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-sm text-gray-700">
                      <span className="text-green-500 mt-0.5">✓</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Areas for improvement */}
            {improvement_areas.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-orange-600 uppercase tracking-wide mb-2">
                  Areas to Improve
                </p>
                <ul className="space-y-1">
                  {improvement_areas.map((a, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-sm text-gray-700">
                      <span className="text-orange-500 mt-0.5">→</span>
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action plan */}
            {action_plan.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-2">
                  Action Plan
                </p>
                <ol className="space-y-1">
                  {action_plan.map((step, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-sm text-gray-700">
                      <span className="text-indigo-500 font-medium mt-0.5">{i + 1}.</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
