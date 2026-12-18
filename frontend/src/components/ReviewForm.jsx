import React, { useState } from 'react'
import { createReview, improveComment } from '../services/api'

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

function ScoreInput({ label, value, onChange }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex gap-2 mt-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`w-10 h-10 rounded-lg border text-sm font-semibold transition-all ${
              value === n
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                : 'bg-white border-gray-300 text-gray-700 hover:border-indigo-400 hover:text-indigo-600'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ReviewForm({ employee, onSuccess }) {
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() // 0-indexed

  const [form, setForm] = useState({
    outputQuality: 0,
    attendance: 0,
    teamwork: 0,
    comment: '',
    month: currentMonth,
    year: currentYear,
  })
  const [loading, setLoading] = useState(false)
  const [improving, setImproving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const overallPreview =
    form.outputQuality && form.attendance && form.teamwork
      ? ((form.outputQuality + form.attendance + form.teamwork) / 3).toFixed(2)
      : null

  const handleImprove = async () => {
    if (!form.comment.trim()) {
      setError('Write a rough comment first, then click Improve.')
      return
    }
    if (!form.outputQuality || !form.attendance || !form.teamwork) {
      setError('Select all three scores before improving the comment.')
      return
    }
    setError('')
    setImproving(true)
    try {
      const { data } = await improveComment({
        employee_name: employee.name,
        output_quality: form.outputQuality,
        attendance: form.attendance,
        teamwork: form.teamwork,
        raw_comment: form.comment.trim(),
      })
      setForm({ ...form, comment: data.improved_comment })
    } catch (err) {
      setError(err.response?.data?.detail || 'AI improvement unavailable. Please write your comment manually.')
    } finally {
      setImproving(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.outputQuality || !form.attendance || !form.teamwork) {
      setError('Please select a score for all three dimensions.')
      return
    }
    if (!form.comment.trim()) {
      setError('Manager comment is required.')
      return
    }

    const reviewMonth = `${form.year}-${String(form.month + 1).padStart(2, '0')}-01`

    setLoading(true)
    try {
      const { data } = await createReview({
        employee_id: employee.id,
        review_month: reviewMonth,
        output_quality: form.outputQuality,
        attendance: form.attendance,
        teamwork: form.teamwork,
        manager_comment: form.comment.trim(),
      })

      setSuccess(data.message)
      setForm({
        outputQuality: 0,
        attendance: 0,
        teamwork: 0,
        comment: '',
        month: currentMonth,
        year: currentYear,
      })
      if (onSuccess) onSuccess(data.review)
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to submit review. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Review period */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Month</label>
          <select
            className="input"
            value={form.month}
            onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}
          >
            {MONTHS.map((m, i) => (
              <option key={i} value={i}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Year</label>
          <select
            className="input"
            value={form.year}
            onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
          >
            {[currentYear - 1, currentYear].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Scores */}
      <ScoreInput
        label="Output Quality"
        value={form.outputQuality}
        onChange={(v) => setForm({ ...form, outputQuality: v })}
      />
      <ScoreInput
        label="Attendance"
        value={form.attendance}
        onChange={(v) => setForm({ ...form, attendance: v })}
      />
      <ScoreInput
        label="Teamwork"
        value={form.teamwork}
        onChange={(v) => setForm({ ...form, teamwork: v })}
      />

      {/* Overall preview */}
      {overallPreview && (
        <div className="bg-indigo-50 rounded-lg px-4 py-3 flex items-center justify-between">
          <span className="text-sm text-indigo-700 font-medium">Overall Score Preview</span>
          <span className="text-lg font-bold text-indigo-700">{overallPreview} / 5</span>
        </div>
      )}

      {/* Comment */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="label mb-0">Manager Comment <span className="text-red-500">*</span></label>
          <button
            type="button"
            onClick={handleImprove}
            disabled={improving || !form.comment.trim()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {improving ? (
              <>
                <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Improving…
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                </svg>
                ✨ Improve with AI
              </>
            )}
          </button>
        </div>
        <textarea
          className="input resize-none"
          rows={4}
          placeholder="Write a rough comment and click 'Improve with AI' to make it professional…"
          value={form.comment}
          onChange={(e) => setForm({ ...form, comment: e.target.value })}
        />
        <p className="text-xs text-gray-400 mt-1">
          Tip: Type a quick note, then let AI rewrite it professionally.
        </p>
      </div>

      {/* Feedback */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3">
          {success}
        </div>
      )}

      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? 'Submitting…' : 'Submit Review'}
      </button>
    </form>
  )
}
