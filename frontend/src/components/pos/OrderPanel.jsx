import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOrder } from '../../context/OrderContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useBranch } from '../../context/BranchContext.jsx'
import { usdToKhr } from '../../api/client.js'
import TabsModal from '../tabs/TabsModal.jsx'
import ParkModal from '../tabs/ParkModal.jsx'
import CustomerModal from '../checkout/CustomerModal.jsx'

export default function OrderPanel() {
  const { t } = useTranslation()
  const { currentOrder, updateQty, removeItem, clearOrder, subtotal } = useOrder()
  const { currentUser } = useAuth()
  const [showTabs,     setShowTabs]     = useState(false)
  const [showPark,     setShowPark]     = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{
        padding: '12px 14px', borderBottom: '1px solid var(--border)',
        fontWeight: 700, fontSize: 15,
      }}>
        {t('current_order')}
        {currentOrder.length > 0 && (
          <button
            className="btn btn-ghost btn-sm"
            style={{ float: 'right', padding: '2px 8px' }}
            onClick={clearOrder}
          >
            ✕
          </button>
        )}
      </div>

      {/* Items */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {currentOrder.length === 0 ? (
          <div style={{ padding: 20, color: 'var(--text-muted)', fontSize: 13, textAlign: 'center' }}>
            {t('empty_order')}
          </div>
        ) : (
          currentOrder.map((item, i) => (
            <div key={i} className="order-item">
              <div style={{ flex: 1 }}>
                <div className="order-item-name">{item.name}</div>
                {item.selected_modifiers?.length > 0 && (
                  <div className="order-item-mods">
                    + {item.selected_modifiers.map(m => m.name).join(', ')}
                  </div>
                )}
              </div>
              <div className="order-item-qty">
                <button className="qty-btn" onClick={() => updateQty(i, item.quantity - 1)}>−</button>
                <span style={{ minWidth: 20, textAlign: 'center', fontSize: 14 }}>{item.quantity}</span>
                <button className="qty-btn" onClick={() => updateQty(i, item.quantity + 1)}>+</button>
              </div>
              <div className="order-item-price">
                ${(item.price_at_addition * item.quantity).toFixed(2)}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Totals + actions */}
      {currentOrder.length > 0 && (
        <div style={{ padding: 14, borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontWeight: 700, fontSize: 16 }}>
            <span>{t('total')}</span>
            <span style={{ color: 'var(--ember)' }}>${subtotal.toFixed(2)}</span>
          </div>
          <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>
            {usdToKhr(subtotal).toLocaleString()} KHR
          </div>

          <button className="btn btn-primary btn-full btn-lg" style={{ marginBottom: 8 }} onClick={() => setShowCheckout(true)}>
            {t('complete_sale')}
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setShowPark(true)}>
              {t('park_tab')}
            </button>
            <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setShowTabs(true)}>
              {t('view_tabs')}
            </button>
          </div>
        </div>
      )}

      {currentOrder.length === 0 && (
        <div style={{ padding: 14, borderTop: '1px solid var(--border)' }}>
          <button className="btn btn-secondary btn-full btn-sm" onClick={() => setShowTabs(true)}>
            {t('view_tabs')}
          </button>
        </div>
      )}

      {showTabs    && <TabsModal onClose={() => setShowTabs(false)} />}
      {showPark    && <ParkModal onClose={() => setShowPark(false)} />}
      {showCheckout && <CustomerModal onClose={() => setShowCheckout(false)} />}
    </div>
  )
}
