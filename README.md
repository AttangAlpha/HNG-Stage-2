# Invoice Management App

A fully functional, responsive invoice management application built with React. Faithful to the provided Figma design system.

---

## Setup Instructions

### Prerequisites
- Node.js 16+
- npm 7+

### Install & Run

```bash
# Clone / unzip project, then:
cd invoice-app
npm install
npm run dev
# Opens at http://localhost:5173
```

### Production Build

```bash
npm run build
# Output in /dist — deploy to any static host (Netlify, Vercel, GitHub Pages)
```

---

## Architecture

```
src/
├── assets/
│   └── empty-illustration.png
├── components/
│   ├── CustomSelect/
│   │   ├── CustomSelect.css
│   │   └── CustomSelect.jsx
│   ├── DatePicker/
│   │   ├── DatePicker.css
│   │   └── DatePicker.jsx
│   ├── FilterDropdown/
│   │   ├── FilterDropdown.css
│   │   └── FilterDropdown.jsx
│   ├── InvoiceDetail/
│   │   ├── InvoiceDetail.css
│   │   └── InvoiceDetail.jsx
│   ├── InvoiceForm/
│   │   ├── InvoiceForm.css
│   │   └── InvoiceForm.jsx
│   ├── InvoiceList/
│   │   ├── InvoiceList.css
│   │   └── InvoiceList.jsx
│   ├── Sidebar/
│   │   ├── Sidebar.css
│   │   └── Sidebar.jsx
│   └── StatusBadge/
│       ├── StatusBadge.css
│       └── StatusBadge.jsx
├── context/
│   └── InvoiceContext.jsx
├── App.jsx
├── index.css
└── main.jsx
```

### State Management

State lives in a single `useReducer` in `InvoiceContext`. Actions:

| Action | Effect |
|---|---|
| `ADD_INVOICE` | Generates random ID (e.g. AB1234), computes total, adds to list |
| `UPDATE_INVOICE` | Replaces invoice by ID, recomputes total & paymentDue |
| `DELETE_INVOICE` | Removes invoice by ID |
| `MARK_PAID` | Sets status → `paid` |
| `SET_FILTER` | Sets active status filter |
| `TOGGLE_THEME` | Switches light ↔ dark |
| `LOAD` | Hydrates from localStorage |

### Persistence

- **Invoices**: saved to `localStorage` on every state change via `useEffect`
- **Theme preference**: saved to `localStorage` key `invoice_theme`, applied via `data-theme` attribute on `<html>`
- On first load, sample data (7 invoices) is used; once user makes changes, their data takes over

### Routing

Simple stateful routing — no React Router dependency. `App.js` holds `selectedId`; when null → list view, when set → detail view.

---

## Feature Checklist

- ✅ **Create** invoices with full form validation
- ✅ **Read** invoice list with all meta, and full detail view
- ✅ **Update** invoices via sliding drawer form
- ✅ **Delete** with confirmation modal
- ✅ **Draft** — save without sending; draft→pending via "Send Invoice"
- ✅ **Mark as Paid** — pending invoices only; paid status is terminal
- ✅ **Filter** by Draft / Pending / Paid, toggle-style; empty state when no match
- ✅ **Dark mode** — full theme switch, persisted across sessions
- ✅ **Responsive** — desktop, tablet (≤900px), mobile (≤600px)
- ✅ **Hover states** on all interactive elements
- ✅ **Form validation** — required fields, email format, positive numbers, at least one item

---

## Trade-offs & Decisions

**No React Router**: The app has two views (list, detail) and a sliding drawer. A simple `selectedId` state avoids a routing dependency and keeps the bundle smaller. Trade-off: no shareable URLs per invoice.

**No external UI library**: All components are custom. This ensures pixel-perfect alignment with the Figma design and avoids bloat, but means more CSS to maintain.

**useReducer over Redux**: The state shape is relatively simple. `useReducer` + Context gives Redux-like predictability without the boilerplate. For a larger app with more entities, Redux Toolkit would be preferable.

**LocalStorage over IndexedDB**: Data is small (JSON invoices). LocalStorage is synchronous and simpler; IndexedDB would be better for large datasets or binary attachments.

**Custom DatePicker**: Built from scratch using `date-fns` to match the design exactly. Trade-off: lacks keyboard arrow navigation a mature library would provide.

**CSS variables for theming**: All colors are CSS custom properties on `:root` / `[data-theme="dark"]`. No runtime style injection needed — the browser handles the switch instantly.

---

## Accessibility Notes

- Semantic HTML: `<main>`, `<aside>`, `<ul>/<li>` for list, `role="table"` on items grid
- All interactive elements are `<button>` or have `role="button"` + `tabIndex`
- Form fields have associated `<label>` via `htmlFor`
- Delete modal: `role="dialog"`, `aria-modal`, `aria-labelledby`, `autoFocus` on first button, ESC key dismissal
- Drawer: `role="dialog"`, `aria-modal`, `aria-label`, ESC key closes
- Filter dropdown: `aria-expanded`, `aria-haspopup`, `role="listbox"`, `aria-selected`
- Status badges: `role="status"`, decorative dot has `aria-hidden`
- Empty state: `role="status"`
- Color contrast: purple `#7C5DFA` on white passes WCAG AA for large text; status colors use background tints to avoid contrast issues on small text
- Keyboard: all buttons and interactive cards are keyboard focusable

---

## Possible Improvements

1. **URL-based routing** (React Router) for shareable invoice links and browser back/forward
2. **PDF export** of individual invoices using `jsPDF` or `react-pdf`
3. **Search** invoices by client name, ID, or description
4. **Pagination or virtual scrolling** for large invoice lists
5. **Undo delete** — brief toast with undo action instead of modal confirmation
6. **Email sending** integration (e.g. via a backend API or SendGrid)
7. **Multi-currency support** with currency selector per invoice
8. **IndexedDB** for more robust offline persistence with larger datasets
9. **E2E tests** with Playwright or Cypress covering all CRUD flows
10. **Backend + auth** (e.g. Next.js API + Postgres) to make data truly persistent and multi-user
