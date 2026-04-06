import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { api } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useBranch } from '../context/BranchContext.jsx'
import Topbar from '../components/pos/Topbar.jsx'
import ProductGrid from '../components/pos/ProductGrid.jsx'
import OrderPanel from '../components/pos/OrderPanel.jsx'
import AdminDrawer from '../components/admin/AdminDrawer.jsx'

export default function POSPage() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeModal, setActiveModal] = useState(null) // 'products'|'inventory'|'users'|'daily-report'|...

  const { data: products = {} } = useQuery({
    queryKey: ['products'],
    queryFn: api.fetchProducts,
    staleTime: 60_000,
  })

  return (
    <div className="pos-layout">
      <Topbar onMenuClick={() => setDrawerOpen(true)} />

      <div className="pos-products">
        <ProductGrid products={products} />
      </div>

      <div className="pos-order">
        <OrderPanel />
      </div>

      {drawerOpen && (
        <AdminDrawer
          onClose={() => setDrawerOpen(false)}
          onAction={(action) => { setActiveModal(action); setDrawerOpen(false) }}
        />
      )}

      {/* Lazy-loaded admin panels */}
      {activeModal && (
        <ModalRouter action={activeModal} onClose={() => setActiveModal(null)} />
      )}
    </div>
  )
}

// Lazily mounts the correct management panel based on drawer action
function ModalRouter({ action, onClose }) {
  const panels = {
    'manage-products':  () => import('../components/admin/ProductMgmt.jsx'),
    'manage-inventory': () => import('../components/admin/InventoryDashboard.jsx'),
    'manage-users':     () => import('../components/admin/UserMgmt.jsx'),
    'daily-report':     () => import('../components/reports/DailyReport.jsx'),
    'monthly-summary':  () => import('../components/reports/MonthlySummary.jsx'),
    'branch-report':    () => import('../components/reports/BranchReport.jsx'),
    'daily-purchases':  () => import('../components/purchases/DailyPurchases.jsx'),
    'daily-pnl':        () => import('../components/reports/DailyPnl.jsx'),
    'ai-assistant':     () => import('../components/ai/AIAssistant.jsx'),
  }

  const loader = panels[action]
  if (!loader) return null

  return <LazyPanel loader={loader} onClose={onClose} />
}

function LazyPanel({ loader, onClose }) {
  const [Component, setComponent] = useState(null)

  if (!Component) {
    loader().then(mod => setComponent(() => mod.default))
    return (
      <div className="modal-overlay">
        <div style={{ color: 'var(--text-secondary)' }}><span className="spinner" /></div>
      </div>
    )
  }

  return <Component onClose={onClose} />
}
