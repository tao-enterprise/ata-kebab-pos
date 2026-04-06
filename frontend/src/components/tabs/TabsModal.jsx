import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client.js'
import { useOrder } from '../../context/OrderContext.jsx'
import toast from 'react-hot-toast'

export default function TabsModal({ onClose }) {
  const { t } = useTranslation()
  const { loadTab } = useOrder()
  const qc = useQueryClient()
  const [view, setView] = useState('active') // 'active' | 'history'

  const { data: tabs = {} } = useQuery({
    queryKey: ['tabs'],
    queryFn: api.fetchTabs,
  })

  const today = new Date().toISOString().slice(0, 10)
  const { data: history } = useQuery({
    queryKey: ['sales_report', today],
    queryFn: () => api.fetchReport(today),
    enabled: view === 'history',
  })

  async function handleDeleteTab(id) {
    try {
      await api.deleteTab(id)
      qc.invalidateQueries(['tabs'])
    } catch (err) {
      toast.error(err.message)
    }
  }

  function handleLoadTab(tab) {
    loadTab(tab)
    onClose()
  }

  const tabList = Object.values(tabs)

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 480, width: '100%' }}>
        <div className="modal-header">
          <span className="modal-title">{t('active_tabs')}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Toggle */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button
            className={`btn btn-sm ${view === 'active' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setView('active')}
          >
            {t('active_orders')} ({tabList.length})
          </button>
          <button
            className={`btn btn-sm ${view === 'history' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setView('history')}
          >
            {t('order_history')}
          </button>
        </div>

        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
          {view === 'active' && (
            tabList.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No active tabs</div>
            ) : tabList.map(tab => (
              <div key={tab.id} className="card" style={{ marginBottom: 8, cursor: 'pointer' }}
                   onClick={() => handleLoadTab(tab)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{tab.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {(tab.items || []).length} items · {tab.branch_id}
                    </div>
                    {tab.note && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{tab.note}</div>}
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={e => { e.stopPropagation(); handleDeleteTab(tab.id) }}
                  >
                    ✕
                  </button>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                  ${(tab.items || []).reduce((s, i) => s + (i.price_at_addition * i.quantity), 0).toFixed(2)}
                </div>
              </div>
            ))
          )}

          {view === 'history' && (
            !history ? (
              <div style={{ textAlign: 'center', padding: 20 }}><span className="spinner" /></div>
            ) : history.transactions?.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No sales today</div>
            ) : (
              history.transactions?.map(tx => (
                <div key={tx.id} className="card" style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{tx.customer_name || 'Customer'}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {tx.time} · {tx.cashier} · {tx.method}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {(tx.items || []).join(', ')}
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--ember)' }}>
                      ${tx.net?.toFixed(2)}
                    </div>
                  </div>
                </div>
              ))
            )
          )}
        </div>

        {view === 'history' && history && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 8, display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Today's total</span>
            <strong style={{ color: 'var(--ember)' }}>${history.grand_total?.toFixed(2)}</strong>
          </div>
        )}
      </div>
    </div>
  )
}
