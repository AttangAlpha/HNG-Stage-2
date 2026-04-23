import React, { useState, useRef, useEffect } from 'react';
import { useInvoices } from '../../context/InvoiceContext.jsx';
import './FilterDropdown.css'

export default function FilterDropdown() {
  const { state, dispatch } = useInvoices();
  const [open, setOpen] = useState(false);
  const ref = useRef();

  const options = ['draft', 'pending', 'paid'];

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function toggle(opt) {
    dispatch({ type: 'SET_FILTER', filter: state.filter === opt ? 'all' : opt });
  }

  return (
    <div className="filter-wrapper" ref={ref}>
      <button
        className="filter-btn"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="filter-label">Filter by status</span>
        <span className="filter-label-short" style={{display:'none'}}>Filter</span>
        <svg width="11" height="7" viewBox="0 0 11 7" fill="none"
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          <path d="M1 1l4.228 4.228L9.456 1" stroke="#7C5DFA" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </button>
      {open && (
        <div className="filter-dropdown" role="listbox" aria-label="Filter invoices by status">
          {options.map(opt => (
            <label key={opt} className="filter-option" role="option" aria-selected={state.filter === opt}>
              <div className={`filter-checkbox ${state.filter === opt ? 'checked' : ''}`}
                onClick={() => toggle(opt)}
                onKeyDown={e => e.key === 'Enter' && toggle(opt)}
                tabIndex={0}
                role="checkbox"
                aria-checked={state.filter === opt}
              >
                {state.filter === opt && (
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1.5 4L3.5 6L8.5 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              {opt.charAt(0).toUpperCase() + opt.slice(1)}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
