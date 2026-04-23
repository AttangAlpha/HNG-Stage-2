import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useInvoices } from '../../context/InvoiceContext.jsx';
import DatePicker from '../DatePicker/DatePicker.jsx'
import CustomSelect from '../CustomSelect/CustomSelect.jsx';
import './InvoiceForm.css'

const PAYMENT_TERMS = [
  { label: 'Net 1 Day', value: 'Net 1 Day' },
  { label: 'Net 7 Days', value: 'Net 7 Days' },
  { label: 'Net 14 Days', value: 'Net 14 Days' },
  { label: 'Net 30 Days', value: 'Net 30 Days' },
];

function emptyItem() {
  return { id: uuidv4(), name: '', quantity: 1, price: 0 };
}

function emptyForm() {
  const today = new Date().toISOString().split('T')[0];
  return {
    senderAddress: { street: '', city: '', postCode: '', country: '' },
    clientName: '',
    clientEmail: '',
    clientAddress: { street: '', city: '', postCode: '', country: '' },
    createdAt: today,
    paymentTerms: 'Net 30 Days',
    description: '',
    items: [emptyItem()],
    status: 'pending'
  };
}

function validate(form, isDraft) {
  const errors = {};
  if (isDraft) return errors; // drafts skip validation

  if (!form.senderAddress.street) errors['senderAddress.street'] = 'required';
  if (!form.senderAddress.city) errors['senderAddress.city'] = 'required';
  if (!form.senderAddress.postCode) errors['senderAddress.postCode'] = 'required';
  if (!form.senderAddress.country) errors['senderAddress.country'] = 'required';
  if (!form.clientName) errors.clientName = "can't be empty";
  if (!form.clientEmail) {
    errors.clientEmail = "can't be empty";
  } else if (!/\S+@\S+\.\S+/.test(form.clientEmail)) {
    errors.clientEmail = 'invalid email';
  }
  if (!form.clientAddress.street) errors['clientAddress.street'] = 'required';
  if (!form.clientAddress.city) errors['clientAddress.city'] = 'required';
  if (!form.clientAddress.postCode) errors['clientAddress.postCode'] = 'required';
  if (!form.clientAddress.country) errors['clientAddress.country'] = 'required';
  if (!form.description) errors.description = "can't be empty";

  if (form.items.length === 0) {
    errors.items = 'An item must be added';
  } else {
    form.items.forEach((item, i) => {
      if (!item.name) errors[`item.${i}.name`] = 'required';
      if (!item.price || item.price <= 0) errors[`item.${i}.price`] = 'invalid';
      if (!item.quantity || item.quantity <= 0) errors[`item.${i}.qty`] = 'invalid';
    });
  }

  return errors;
}

export default function InvoiceForm({ invoice, onClose }) {
  const { dispatch } = useInvoices();
  const isEdit = !!invoice;
  const [form, setForm] = useState(isEdit ? {
    ...invoice,
    senderAddress: { ...invoice.senderAddress },
    clientAddress: { ...invoice.clientAddress },
    items: invoice.items.map(i => ({ ...i }))
  } : emptyForm());
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const firstInputRef = useRef();
  const drawerRef = useRef();

  useEffect(() => {
    // Focus trap
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  useEffect(() => {
    // Focus first input after mount
    setTimeout(() => {
      if (firstInputRef.current) firstInputRef.current.focus();
    }, 100);
  }, []);

  function set(path, value) {
    setForm(prev => {
      const next = { ...prev };
      const parts = path.split('.');
      if (parts.length === 1) {
        next[parts[0]] = value;
      } else if (parts.length === 2) {
        next[parts[0]] = { ...next[parts[0]], [parts[1]]: value };
      }
      return next;
    });
  }

  function setItem(idx, field, value) {
    setForm(prev => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === idx ? { ...item, [field]: field === 'quantity' || field === 'price' ? Number(value) : value } : item
      )
    }));
  }

  function addItem() {
    setForm(prev => ({ ...prev, items: [...prev.items, emptyItem()] }));
  }

  function removeItem(idx) {
    setForm(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }));
  }

  function submit(asDraft) {
    const isDraft = asDraft;
    const errs = validate(form, isDraft);
    setTouched(true);
    setErrors(errs);
    if (Object.keys(errs).length > 0 && !isDraft) return;

    const payload = {
      ...form,
      status: isDraft ? 'draft' : (isEdit ? form.status : 'pending')
    };

    if (isEdit) {
      dispatch({ type: 'UPDATE_INVOICE', payload });
    } else {
      dispatch({ type: 'ADD_INVOICE', payload });
    }
    onClose();
  }

  const E = (key) => touched && errors[key] ? errors[key] : null;

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} aria-hidden="true" />
      <div
        className="drawer open"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? `Edit Invoice #${invoice.id}` : 'New Invoice'}
      >
        <div className="drawer-inner">
          <button className="drawer-go-back" onClick={onClose} aria-label="Go back">
            <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
              <path d="M6 1L2 5l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Go back
          </button>
          <h2>
            {isEdit ? <>Edit <span>#</span>{invoice.id}</> : 'New Invoice'}
          </h2>
          <div className="drawer-scroll">
            {/* Bill From */}
            <p className="form-section-title">Bill From</p>

            <div className="form-group">
              <label htmlFor="sender-street">
                Street Address
                {E('senderAddress.street') && <span className="error-msg">{E('senderAddress.street')}</span>}
              </label>
              <input
                id="sender-street"
                ref={firstInputRef}
                className={`form-input${E('senderAddress.street') ? ' error' : ''}`}
                value={form.senderAddress.street}
                onChange={e => set('senderAddress.street', e.target.value)}
              />
            </div>

            <div className="form-row form-row-3">
              <div className="form-group">
                <label htmlFor="sender-city">
                  City
                  {E('senderAddress.city') && <span className="error-msg">{E('senderAddress.city')}</span>}
                </label>
                <input
                  id="sender-city"
                  className={`form-input${E('senderAddress.city') ? ' error' : ''}`}
                  value={form.senderAddress.city}
                  onChange={e => set('senderAddress.city', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="sender-post">
                  Post Code
                  {E('senderAddress.postCode') && <span className="error-msg">{E('senderAddress.postCode')}</span>}
                </label>
                <input
                  id="sender-post"
                  className={`form-input${E('senderAddress.postCode') ? ' error' : ''}`}
                  value={form.senderAddress.postCode}
                  onChange={e => set('senderAddress.postCode', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="sender-country">
                  Country
                  {E('senderAddress.country') && <span className="error-msg">{E('senderAddress.country')}</span>}
                </label>
                <input
                  id="sender-country"
                  className={`form-input${E('senderAddress.country') ? ' error' : ''}`}
                  value={form.senderAddress.country}
                  onChange={e => set('senderAddress.country', e.target.value)}
                />
              </div>
            </div>

            {/* Bill To */}
            <div className="form-section-divider">
              <p className="form-section-title">Bill To</p>
            </div>

            <div className="form-group">
              <label htmlFor="client-name">
                Client's Name
                {E('clientName') && <span className="error-msg">{E('clientName')}</span>}
              </label>
              <input
                id="client-name"
                className={`form-input${E('clientName') ? ' error' : ''}`}
                value={form.clientName}
                onChange={e => set('clientName', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="client-email">
                Client's Email
                {E('clientEmail') && <span className="error-msg">{E('clientEmail')}</span>}
              </label>
              <input
                id="client-email"
                type="email"
                className={`form-input${E('clientEmail') ? ' error' : ''}`}
                value={form.clientEmail}
                placeholder="e.g. email@example.com"
                onChange={e => set('clientEmail', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="client-street">
                Street Address
                {E('clientAddress.street') && <span className="error-msg">{E('clientAddress.street')}</span>}
              </label>
              <input
                id="client-street"
                className={`form-input${E('clientAddress.street') ? ' error' : ''}`}
                value={form.clientAddress.street}
                onChange={e => set('clientAddress.street', e.target.value)}
              />
            </div>

            <div className="form-row form-row-3">
              <div className="form-group">
                <label htmlFor="client-city">City</label>
                <input
                  id="client-city"
                  className={`form-input${E('clientAddress.city') ? ' error' : ''}`}
                  value={form.clientAddress.city}
                  onChange={e => set('clientAddress.city', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="client-post">Post Code</label>
                <input
                  id="client-post"
                  className={`form-input${E('clientAddress.postCode') ? ' error' : ''}`}
                  value={form.clientAddress.postCode}
                  onChange={e => set('clientAddress.postCode', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="client-country">Country</label>
                <input
                  id="client-country"
                  className={`form-input${E('clientAddress.country') ? ' error' : ''}`}
                  value={form.clientAddress.country}
                  onChange={e => set('clientAddress.country', e.target.value)}
                />
              </div>
            </div>

            {/* Invoice Details */}
            <div className="form-row form-row-2" style={{ marginTop: 16 }}>
              <div className="form-group">
                <label>Invoice Date</label>
                <DatePicker
                  value={form.createdAt}
                  onChange={v => set('createdAt', v)}
                  error={E('createdAt')}
                />
              </div>
              <div className="form-group">
                <label>Payment Terms</label>
                <CustomSelect
                  value={form.paymentTerms}
                  onChange={v => set('paymentTerms', v)}
                  options={PAYMENT_TERMS.map(t => t.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">
                Project Description
                {E('description') && <span className="error-msg">{E('description')}</span>}
              </label>
              <input
                id="description"
                className={`form-input${E('description') ? ' error' : ''}`}
                value={form.description}
                placeholder="e.g. Graphic Design Service"
                onChange={e => set('description', e.target.value)}
              />
            </div>

            {/* Item List */}
            <div className="item-list-section">
              <h3>Item List</h3>
              <div className="item-list-header">
                <span>Item Name</span>
                <span className="col-qty-label">Qty.</span>
                <span>Price</span>
                <span>Total</span>
                <span />
              </div>

              {/* {form.items.map((item, idx) => (
                <div className="item-row-form" key={item.id}>
                  <div>
                    <input
                      className={`form-input${E(`item.${idx}.name`) ? ' error' : ''}`}
                      value={item.name}
                      placeholder="Item name"
                      onChange={e => setItem(idx, 'name', e.target.value)}
                      aria-label={`Item ${idx + 1} name`}
                    />
                  </div>
                  <div className="qty-col">
                    <input
                      className={`form-input${E(`item.${idx}.qty`) ? ' error' : ''}`}
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={e => setItem(idx, 'quantity', e.target.value)}
                      aria-label={`Item ${idx + 1} quantity`}
                      style={{ textAlign: 'center' }}
                    />
                  </div>
                  <div>
                    <input
                      className={`form-input${E(`item.${idx}.price`) ? ' error' : ''}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.price}
                      onChange={e => setItem(idx, 'price', e.target.value)}
                      aria-label={`Item ${idx + 1} price`}
                    />
                  </div>
                  <div className="item-total-display">
                    {(item.quantity * item.price).toFixed(2)}
                  </div>
                  <button
                    className="delete-item-btn"
                    onClick={() => removeItem(idx)}
                    aria-label={`Remove item ${idx + 1}`}
                  >
                    <svg width="13" height="16" viewBox="0 0 13 16" fill="none">
                      <path d="M11.583 3.556H8.944l-.777-1.556H4.833l-.777 1.556H1.417L.5 4.667v.778h12v-.778l-.917-1.11zM2.333 13.334c0 .855.679 1.556 1.556 1.556h5.222c.877 0 1.556-.7 1.556-1.556V5.444H2.333v7.89z" fill="currentColor" />
                    </svg>
                  </button>
                </div>
              ))} */}

              {form.items.map((item, idx) => (
                <div className="item-row-form" key={item.id}>
                  <div>
                    {/* Mobile-only label */}
                    <label className="mobile-label">Item Name</label>
                    <input
                      className={`form-input${E(`item.${idx}.name`) ? ' error' : ''}`}
                      value={item.name}
                      placeholder="Item name"
                      onChange={e => setItem(idx, 'name', e.target.value)}
                      aria-label={`Item ${idx + 1} name`}
                    />
                  </div>
                  <div className="qty-col">
                    <label className="mobile-label">Qty.</label>
                    <input
                      className={`form-input${E(`item.${idx}.qty`) ? ' error' : ''}`}
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={e => setItem(idx, 'quantity', e.target.value)}
                      aria-label={`Item ${idx + 1} quantity`}
                      style={{ textAlign: 'center' }}
                    />
                  </div>
                  <div>
                    <label className="mobile-label">Price</label>
                    <input
                      className={`form-input${E(`item.${idx}.price`) ? ' error' : ''}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.price}
                      onChange={e => setItem(idx, 'price', e.target.value)}
                      aria-label={`Item ${idx + 1} price`}
                    />
                  </div>
                  <div className="item-total-display">
                    <label className="mobile-label">Total</label>
                    {(item.quantity * item.price).toFixed(2)}
                  </div>
                  <button
                    className="delete-item-btn"
                    onClick={() => removeItem(idx)}
                    aria-label={`Remove item ${idx + 1}`}
                  >
                    <svg width="13" height="16" viewBox="0 0 13 16" fill="none">
                      <path d="M11.583 3.556H8.944l-.777-1.556H4.833l-.777 1.556H1.417L.5 4.667v.778h12v-.778l-.917-1.11zM2.333 13.334c0 .855.679 1.556 1.556 1.556h5.222c.877 0 1.556-.7 1.556-1.556V5.444H2.333v7.89z" fill="currentColor" />
                    </svg>
                  </button>
                </div>
              ))}

              <button className="add-item-btn" onClick={addItem} type="button">
                + Add New Item
              </button>

              {touched && errors.items && (
                <p className="form-error-summary">{errors.items}</p>
              )}

              {touched && Object.keys(errors).length > 0 && !errors.items && (
                <p className="form-error-summary">- All fields must be added</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="drawer-footer">
          {isEdit ? (
            <>
              <div className="spacer" />
              <button className="btn btn-cancel" onClick={onClose}>Cancel</button>
              <button className="btn btn-save" onClick={() => submit(false)}>Save Changes</button>
            </>
          ) : (
            <>
              <button className="btn-discard" onClick={onClose}>Discard</button>
              <div className="spacer" />
              <button className="btn btn-save-draft" onClick={() => submit(true)}>Save as Draft</button>
              <button className="btn btn-save" onClick={() => submit(false)}>Save &amp; Send</button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
