import React, { useState, useRef, useEffect } from 'react'
import './CustomSelect.css'

export default function CustomSelect({ value, onChange, options }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="custom-select-wrapper" ref={ref}>
      <div
        className={`custom-select-trigger${open ? ' open' : ''}`}
        onClick={() => setOpen(o => !o)}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') setOpen(o => !o)
          if (e.key === 'Escape') setOpen(false)
        }}
      >
        <span>{value}</span>
        <svg width="11" height="7" viewBox="0 0 11 7" fill="none">
          <path d="M1 1l4.228 4.228L9.456 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </div>

      {open && (
        <div className="custom-select-dropdown" role="listbox" aria-label="Payment terms">
          {options.map(opt => (
            <div
              key={opt}
              className={`custom-select-option${value === opt ? ' selected' : ''}`}
              role="option"
              aria-selected={value === opt}
              onClick={() => { onChange(opt); setOpen(false) }}
              onKeyDown={e => e.key === 'Enter' && (onChange(opt), setOpen(false))}
              tabIndex={0}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
