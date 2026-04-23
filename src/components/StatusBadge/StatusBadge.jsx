import React from 'react';
import './StatusBadge.css'

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status}`} role="status">
      <span className="dot" aria-hidden="true" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
