import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const InvoiceContext = createContext();

const STORAGE_KEY = 'invoices_data';
const THEME_KEY = 'invoice_theme';

function generateId() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const l1 = letters[Math.floor(Math.random() * 26)];
  const l2 = letters[Math.floor(Math.random() * 26)];
  const nums = String(Math.floor(Math.random() * 9000) + 1000);
  return `${l1}${l2}${nums}`;
}

function addPaymentDue(dateStr, terms) {
  const days = parseInt(terms) || 30;
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

const sampleInvoices = [
  {
    id: 'RT3080',
    createdAt: '2021-08-01',
    paymentDue: '2021-08-19',
    description: 'Re-branding',
    paymentTerms: 'Net 1 Day',
    clientName: 'Jensen Huang',
    clientEmail: 'jensenh@mail.com',
    status: 'paid',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '106 Kendell Street', city: 'Sharford', postCode: 'SF1 1AT', country: 'United Kingdom' },
    items: [{ id: uuidv4(), name: 'Brand Guidelines', quantity: 1, price: 1800.90 }],
    total: 1800.90
  },
  {
    id: 'XM9141',
    createdAt: '2021-08-21',
    paymentDue: '2021-09-20',
    description: 'Graphic Design',
    paymentTerms: 'Net 30 Days',
    clientName: 'Alex Grim',
    clientEmail: 'alexgrim@mail.com',
    status: 'pending',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '84 Church Way', city: 'Bradford', postCode: 'BD1 9PB', country: 'United Kingdom' },
    items: [
      { id: uuidv4(), name: 'Banner Design', quantity: 1, price: 156.00 },
      { id: uuidv4(), name: 'Email Design', quantity: 2, price: 200.00 }
    ],
    total: 556.00
  },
  {
    id: 'RG0314',
    createdAt: '2021-09-01',
    paymentDue: '2021-10-01',
    description: 'Website Redesign',
    paymentTerms: 'Net 30 Days',
    clientName: 'John Morrison',
    clientEmail: 'jm@myco.com',
    status: 'paid',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '79 Dover Road', city: 'Westhall', postCode: 'IV23 2PX', country: 'United Kingdom' },
    items: [
      { id: uuidv4(), name: 'Website Redesign', quantity: 1, price: 14002.33 }
    ],
    total: 14002.33
  },
  {
    id: 'TY9141',
    createdAt: '2021-09-15',
    paymentDue: '2021-09-24',
    description: 'Logo Design',
    paymentTerms: 'Net 7 Days',
    clientName: 'Alysa Werner',
    clientEmail: 'alysa@email.co.uk',
    status: 'pending',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '63 Warwick Road', city: 'Carlisle', postCode: 'CA20 2TF', country: 'United Kingdom' },
    items: [{ id: uuidv4(), name: 'Logo Sketches', quantity: 1, price: 102.04 }],
    total: 102.04
  },
  {
    id: 'FV2353',
    createdAt: '2021-09-20',
    paymentDue: '2021-10-11',
    description: 'Brand Identity',
    paymentTerms: 'Net 14 Days',
    clientName: 'Mellisa Clarke',
    clientEmail: 'mellisa@prefix.com',
    status: 'pending',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '46 Abbey Row', city: 'Cambridge', postCode: 'CB5 6EG', country: 'United Kingdom' },
    items: [
      { id: uuidv4(), name: 'New Logo', quantity: 1, price: 1532.33 },
      { id: uuidv4(), name: 'Brand Guidelines', quantity: 1, price: 2500.00 }
    ],
    total: 4032.33
  },
  {
    id: 'RV1049',
    createdAt: '2021-10-01',
    paymentDue: '2021-10-08',
    description: 'Website Maintenance',
    paymentTerms: 'Net 7 Days',
    clientName: 'Julius Serif',
    clientEmail: 'julius.s@icloud.com',
    status: 'pending',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '3 Millbrook Road', city: 'London', postCode: 'SW1V 4WF', country: 'United Kingdom' },
    items: [
      { id: uuidv4(), name: 'Copy Writing', quantity: 4, price: 500.00 },
      { id: uuidv4(), name: 'Web Design', quantity: 2, price: 1000.00 },
      { id: uuidv4(), name: 'Web Development', quantity: 1, price: 1000.00 }
    ],
    total: 6155.91
  },
  {
    id: 'AA1449',
    createdAt: '2021-10-10',
    paymentDue: '2021-11-10',
    description: 'Web App Development',
    paymentTerms: 'Net 30 Days',
    clientName: 'Sheridan McDermott',
    clientEmail: 'sheridan@mcd.com',
    status: 'draft',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '53 Sunset Lane', city: 'New York', postCode: 'NY 10001', country: 'United States' },
    items: [
      { id: uuidv4(), name: 'App Development', quantity: 1, price: 3102.04 }
    ],
    total: 3102.04
  }
];

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_INVOICE': {
      const invoice = {
        ...action.payload,
        id: generateId(),
        total: action.payload.items.reduce((sum, item) => sum + (item.quantity * item.price), 0),
        paymentDue: addPaymentDue(action.payload.createdAt, action.payload.paymentTerms)
      };
      return { ...state, invoices: [invoice, ...state.invoices] };
    }
    case 'UPDATE_INVOICE': {
      const updated = {
        ...action.payload,
        total: action.payload.items.reduce((sum, item) => sum + (item.quantity * item.price), 0),
        paymentDue: addPaymentDue(action.payload.createdAt, action.payload.paymentTerms)
      };
      return {
        ...state,
        invoices: state.invoices.map(inv => inv.id === updated.id ? updated : inv)
      };
    }
    case 'DELETE_INVOICE':
      return { ...state, invoices: state.invoices.filter(inv => inv.id !== action.id) };
    case 'MARK_PAID':
      return {
        ...state,
        invoices: state.invoices.map(inv =>
          inv.id === action.id ? { ...inv, status: 'paid' } : inv
        )
      };
    case 'SET_FILTER':
      return { ...state, filter: action.filter };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };
    case 'LOAD':
      return { ...state, invoices: action.invoices };
    default:
      return state;
  }
}

export function InvoiceProvider({ children }) {
  const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
  const [state, dispatch] = useReducer(reducer, {
    invoices: sampleInvoices,
    filter: 'all',
    theme: savedTheme
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const invoices = JSON.parse(saved);
        if (Array.isArray(invoices) && invoices.length > 0) {
          dispatch({ type: 'LOAD', invoices });
        }
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.invoices));
  }, [state.invoices]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, state.theme);
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  const filtered = state.filter === 'all'
    ? state.invoices
    : state.invoices.filter(inv => inv.status === state.filter);

  return (
    <InvoiceContext.Provider value={{ state, dispatch, filtered }}>
      {children}
    </InvoiceContext.Provider>
  );
}

export function useInvoices() {
  return useContext(InvoiceContext);
}
