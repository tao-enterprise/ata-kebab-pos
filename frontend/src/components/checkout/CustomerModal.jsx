import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOrder } from '../../context/OrderContext.jsx'
import { usdToKhr } from '../../api/client.js'
import DiscountModal from './DiscountModal.jsx'

export default function CustomerModal({ onClose }) {
  const { t } = useTranslation()
  const { subtotal } = useOrder()
  const [customerName, setCustomerName] = useState('')
  const [next, setNext] = useState(false)

  if (next) return <DiscountModal customerName={customerName || 'Customer'} onClose={onClose} />

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 380 }}>
        <div className="modal-header">
          <span className="modal-title">{t('customer_name')}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div style={{ marginBottom: 8, color: 'var(--text-secondary)', fontSize: 13 }}>
          Subtotal: <strong style={{ color: 'var(--text-primary)' }}>${subtotal.toFixed(2)}</strong>
          {' '}/ {usdToKhr(subtotal).toLocaleString()} KHR
        </div>

        <input
          type="text"
          placeholder={t('customer_name')}
          value={customerName}
          onChange={e => setCustomerName(e.target.value)}
          autoFocus
          style={{ width: '100%', marginBottom: 16 }}
          onKeyDown={e => e.key === 'Enter' && setNext(true)}
        />

        <button className="btn btn-primary btn-full" onClick={() => setNext(true)}>
          {t('next_discount')} →
        </button>
      </div>
    </div>
  )
}
