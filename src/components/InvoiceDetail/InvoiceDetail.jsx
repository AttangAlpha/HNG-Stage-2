import React, { useState } from 'react';
import { useInvoices } from '../../context/InvoiceContext.jsx';
import StatusBadge from '../StatusBadge/StatusBadge.jsx';
import InvoiceForm from '../InvoiceForm/InvoiceForm.jsx';
import { format, parseISO } from 'date-fns';
import './InvoiceDetail.css'

function formatCurrency(amount) {
  return `£ ${Number(amount).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function ActionButtons({ invoice, onEdit, onDelete, onMarkPaid, dispatch }) {
  return (
    <>
      {invoice.status !== 'paid' && (
        <button className="btn btn-edit" onClick={onEdit}>Edit</button>
      )}
      <button className="btn btn-delete" onClick={onDelete}>Delete</button>
      {invoice.status === 'pending' && (
        <button className="btn btn-mark-paid" onClick={onMarkPaid}>Mark as Paid</button>
      )}
      {invoice.status === 'draft' && (
        <button className="btn btn-mark-paid" onClick={() => dispatch({ type: 'UPDATE_INVOICE', payload: { ...invoice, status: 'pending' } })}>
          Send Invoice
        </button>
      )}
    </>
  );
}

function DeleteModal({ invoiceId, onConfirm, onCancel }) {
  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onKeyDown={e => e.key === 'Escape' && onCancel()}
    >
      <div className="modal">
        <h2 id="delete-modal-title">Confirm Deletion</h2>
        <p>
          Are you sure you want to delete invoice #{invoiceId}? This action cannot be undone.
        </p>
        <div className="modal-actions">
          <button className="btn btn-cancel" onClick={onCancel} autoFocus>Cancel</button>
          <button className="btn btn-delete" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function InvoiceDetail({ invoiceId, onBack }) {
  const { state, dispatch } = useInvoices();
  const invoice = state.invoices.find(inv => inv.id === invoiceId);
  const [showDelete, setShowDelete] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  if (!invoice) {
    return (
      <div className="detail-page">
        <button className="back-btn" onClick={onBack}>
          <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
            <path d="M6 1L2 5l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Go back
        </button>
        <p>Invoice not found.</p>
      </div>
    );
  }

  function handleDelete() {
    dispatch({ type: 'DELETE_INVOICE', id: invoice.id });
    setShowDelete(false);
    onBack();
  }

  function handleMarkPaid() {
    dispatch({ type: 'MARK_PAID', id: invoice.id });
  }

  const grandTotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);

  return (
    <div className="detail-page">
      <button className="back-btn" onClick={onBack} aria-label="Go back to invoice list">
        <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
          <path d="M6 1L2 5l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        Go back
      </button>

      {/* Actions bar — desktop */}
      <div className="detail-actions-bar">
        <span className="status-label">Status</span>
        <StatusBadge status={invoice.status} />
        <div className="detail-actions-buttons">
          <ActionButtons
            invoice={invoice}
            onEdit={() => setShowEdit(true)}
            onDelete={() => setShowDelete(true)}
            onMarkPaid={handleMarkPaid}
            dispatch={dispatch}
          />
        </div>
      </div>

      {/* Detail card */}
      <div className="detail-card">
        <div className="detail-header">
          <div>
            <div className="detail-id"><span>#</span>{invoice.id}</div>
            <div className="detail-desc">{invoice.description}</div>
          </div>
          <div className="detail-from-addr">
            <div>{invoice.senderAddress.street}</div>
            <div>{invoice.senderAddress.city}</div>
            <div>{invoice.senderAddress.postCode}</div>
            <div>{invoice.senderAddress.country}</div>
          </div>
        </div>

        <div className="detail-meta">
          <div>
            <div className="detail-meta-group">
              <span className="label">Invoice Date</span>
              <span className="value">
                {invoice.createdAt ? format(parseISO(invoice.createdAt), 'd MMM yyyy') : '–'}
              </span>
            </div>
            <div className="detail-meta-group" style={{ marginTop: 32 }}>
              <span className="label">Payment Due</span>
              <span className="value">
                {invoice.paymentDue ? format(parseISO(invoice.paymentDue), 'd MMM yyyy') : '–'}
              </span>
            </div>
          </div>

          <div className="detail-meta-group">
            <span className="label">Bill To</span>
            <span className="value">{invoice.clientName}</span>
            <div className="addr-line">{invoice.clientAddress.street}</div>
            <div className="addr-line">{invoice.clientAddress.city}</div>
            <div className="addr-line">{invoice.clientAddress.postCode}</div>
            <div className="addr-line">{invoice.clientAddress.country}</div>
          </div>

          <div className="detail-meta-group">
            <span className="label">Sent to</span>
            <span className="email">{invoice.clientEmail}</span>
          </div>
        </div>

        {/* Items table */}
        <div className="items-table" role="table" aria-label="Invoice items">
          <div className="items-table-header" role="row">
            <span role="columnheader">Item Name</span>
            <span role="columnheader" style={{ textAlign: 'center' }}>QTY.</span>
            <span role="columnheader" className="col-right">Price</span>
            <span role="columnheader" className="col-right">Total</span>
          </div>
          <div className="items-table-body" role="rowgroup">
            {invoice.items.map(item => (
              <div className="item-row" key={item.id} role="row">
                <div className="item-left">
                  <span className="item-name" role="cell">{item.name}</span>
                  <span className="item-meta">
                    <span className="item-qty" role="cell">{item.quantity}</span>
                    <span className="item-x"> x </span>
                    <span className="item-price" role="cell">{formatCurrency(item.price)}</span>
                  </span>
                </div>
                <span className="item-total" role="cell">{formatCurrency(item.quantity * item.price)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="items-total">
          <span className="label">Amount Due</span>
          <span className="grand-total">{formatCurrency(grandTotal)}</span>
        </div>
      </div>

      {/* Actions bar — mobile fixed bottom */}
      <div className="detail-actions-bottom">
        <ActionButtons
          invoice={invoice}
          onEdit={() => setShowEdit(true)}
          onDelete={() => setShowDelete(true)}
          onMarkPaid={handleMarkPaid}
          dispatch={dispatch}
        />
      </div>

      {showDelete && (
        <DeleteModal
          invoiceId={invoice.id}
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
        />
      )}

      {showEdit && (
        <InvoiceForm invoice={invoice} onClose={() => setShowEdit(false)} />
      )}
    </div>
  );
}