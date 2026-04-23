import React, { useState, useRef, useEffect } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, parseISO } from 'date-fns'
import './DatePicker.css'

export default function DatePicker({ value, onChange, error }) {
  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState(value ? parseISO(value) : new Date())
  const ref = useRef()

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (value) setViewDate(parseISO(value))
  }, [value])

  const start = startOfMonth(viewDate)
  const end = endOfMonth(viewDate)
  const days = eachDayOfInterval({ start, end })
  const padStart = getDay(start) // 0=Sun

  function selectDay(date) {
    onChange(format(date, 'yyyy-MM-dd'))
    setOpen(false)
  }

  const displayValue = value ? format(parseISO(value), 'd MMM yyyy') : ''

  return (
    <div className="date-input-wrapper" ref={ref}>
      <input
        className={`form-input${error ? ' error' : ''}`}
        readOnly
        value={displayValue}
        onClick={() => setOpen(o => !o)}
        style={{ cursor: 'pointer', paddingRight: 48 }}
        aria-label="Invoice date"
        aria-expanded={open}
        role="combobox"
      />
      <span className="calendar-icon" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="2" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M1 6h14" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M5 1v2M11 1v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </span>
      {open && (
        <div className="date-picker" role="dialog" aria-label="Date picker">
          <div className="date-picker-header">
            <button className="date-nav-btn" onClick={() => setViewDate(d => subMonths(d, 1))} aria-label="Previous month" type="button">
              <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
                <path d="M6 1L2 5l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
            <span className="month-year">{format(viewDate, 'MMM yyyy')}</span>
            <button className="date-nav-btn" onClick={() => setViewDate(d => addMonths(d, 1))} aria-label="Next month" type="button">
              <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
                <path d="M1 1l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
          <div className="date-grid">
            {Array.from({ length: padStart }, (_, i) => (
              <span key={`pad-${i}`} className="date-cell other-month" aria-hidden="true" />
            ))}
            {days.map(day => {
              const dayStr = format(day, 'yyyy-MM-dd')
              const isSelected = value === dayStr
              return (
                <button
                  key={dayStr}
                  className={`date-cell${isSelected ? ' selected' : ''}`}
                  onClick={() => selectDay(day)}
                  aria-label={format(day, 'd MMMM yyyy')}
                  aria-pressed={isSelected}
                  type="button"
                >
                  {format(day, 'd')}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
