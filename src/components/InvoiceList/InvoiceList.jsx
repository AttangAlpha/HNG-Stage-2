import React, { useState } from 'react';
import { useInvoices } from '../../context/InvoiceContext.jsx';
import StatusBadge from '../StatusBadge/StatusBadge.jsx';
import FilterDropdown from '../FilterDropdown/FilterDropdown.jsx';
import InvoiceForm from '../InvoiceForm/InvoiceForm.jsx';
import { format, parseISO } from 'date-fns';
import './InvoiceList.css';
import emptyImg from '../../assets/empty-illustration.png'

function formatCurrency(amount) {
  return `£ ${Number(amount).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function EmptyIllustration() {
  return (
    <img
      src={emptyImg}
      alt=""
      className="empty-state-img"
      aria-hidden="true"
    />
  );
}

export default function InvoiceList({ onSelect }) {
  const { filtered, state } = useInvoices();
  const [showForm, setShowForm] = useState(false);

  const count = filtered.length;
  const filterLabel = state.filter === 'all' ? '' : ` ${state.filter}`;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Invoices</h1>
          <p>
            {count === 0
              ? 'No invoices'
              : <><span className="count-full">There are {count}{filterLabel} total invoice{count !== 1 ? 's' : ''}</span><span className="count-short">{count}{filterLabel} invoice{count !== 1 ? 's' : ''}</span></>
            }
          </p>
        </div>
        <div className="page-header-right">
          <FilterDropdown />
          <button className="new-invoice-btn" onClick={() => setShowForm(true)} aria-label="Create new invoice">
            <span className="icon-circle" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <path d="M6.313 0v4.688H11v1.624H6.313V11H4.688V6.312H0V4.688h4.688V0z" fill="#7C5DFA" />
              </svg>
            </span>
            <span>New <span className="btn-label-invoice">Invoice</span></span>
          </button>
        </div>
      </div>

      {count === 0 ? (
        <div className="empty-state" role="status">
          <EmptyIllustration />
          <h2>There is nothing here</h2>
          <p>
            Create{' '}
            <span className="empty-text-tablet">a new</span>
            <span className="empty-text-default">an</span>
            {' '}invoice by clicking the{' '}
            <strong>New<span className="btn-label-invoice"> Invoice</span></strong>
            {' '}button and get started
          </p>
        </div>
      ) : (
        <ul className="invoice-list" role="list">
          {filtered.map((inv, idx) => (
            <li key={inv.id} style={{ animationDelay: `${idx * 0.05}s` }}>
              <div
                className="invoice-card"
                onClick={() => onSelect(inv.id)}
                role="button"
                tabIndex={0}
                onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onSelect(inv.id)}
                aria-label={`Invoice ${inv.id}, ${inv.clientName}, ${formatCurrency(inv.total)}, ${inv.status}`}
              >
                <span className="invoice-id">
                  <span>#</span>{inv.id}
                </span>
                <span className="invoice-due">
                  Due {inv.paymentDue ? format(parseISO(inv.paymentDue), 'd MMM yyyy') : '–'}
                </span>
                <span className="invoice-client">{inv.clientName}</span>
                <span className="invoice-amount">{formatCurrency(inv.total)}</span>
                <StatusBadge status={inv.status} />
                <span className="chevron-right" aria-hidden="true">
                  <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
                    <path d="M1 1l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {showForm && <InvoiceForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
