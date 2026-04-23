import React, { useState } from 'react'
import { InvoiceProvider } from './context/InvoiceContext.jsx'
import Sidebar from './components/Sidebar/Sidebar.jsx'
import InvoiceList from './components/InvoiceList/InvoiceList.jsx'
import InvoiceDetail from './components/InvoiceDetail/InvoiceDetail.jsx'

function AppContent() {
  const [selectedId, setSelectedId] = useState(null)

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content" role="main">
        {selectedId ? (
          <InvoiceDetail
            invoiceId={selectedId}
            onBack={() => setSelectedId(null)}
          />
        ) : (
          <InvoiceList onSelect={id => setSelectedId(id)} />
        )}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <InvoiceProvider>
      <AppContent />
    </InvoiceProvider>
  )
}
