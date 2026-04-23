import React from 'react';
import { useInvoices } from '../../context/InvoiceContext.jsx';
import './Sidebar.css'

function MoonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path fillRule="evenodd" clipRule="evenodd"
        d="M19.502 11.342a.703.703 0 00-.588-.169 6.75 6.75 0 01-1.44.155 6.819 6.819 0 01-6.82-6.81c0-.537.064-1.06.185-1.563a.703.703 0 00-.948-.808A10.003 10.003 0 000 10a10 10 0 0010 10 10.003 10.003 0 009.843-8.107.703.703 0 00-.341-.551z"
        fill="currentColor"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="3" fill="currentColor"/>
      <path d="M10 1v2M10 17v2M1 10h2M17 10h2M3.22 3.22l1.42 1.42M15.36 15.36l1.42 1.42M3.22 16.78l1.42-1.42M15.36 4.64l1.42-1.42"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

export default function Sidebar() {
  const { state, dispatch } = useInvoices();
  const isDark = state.theme === 'dark';

  return (
    <aside className="sidebar" aria-label="Application sidebar">
      <div className="sidebar-logo" aria-label="Invoice App">
        <svg width="28" height="26" viewBox="0 0 28 26" fill="none">
          <path d="M20.513 0L28 13l-7.487 13H7.513L0 13 7.513 0z" fill="white" opacity="0.3"/>
          <path d="M20.513 0L28 13l-7.487 13H7.513L0 13 7.513 0z" fill="white" clipPath="url(#half)"/>
          <defs>
            <clipPath id="half">
              <rect x="0" y="13" width="28" height="13"/>
            </clipPath>
          </defs>
          <path d="M14 6L20 16H8L14 6z" fill="white"/>
        </svg>
      </div>

      <div className="sidebar-bottom">
        <button
          className="theme-btn"
          onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
        <div className="sidebar-divider" />
        <div className="avatar" role="img" aria-label="User avatar">
          <div style={{
            width: '100%', height: '100%',
            background: 'linear-gradient(135deg, #7C5DFA 0%, #9277FF 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 700, fontSize: '14px'
          }}>A</div>
        </div>
      </div>
    </aside>
  );
}
