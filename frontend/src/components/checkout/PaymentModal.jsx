import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOrder } from '../../context/OrderContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useBranch } from '../../context/BranchContext.jsx'
import { useQueryClient } from '@tanstack/react-query'
import { api, usdToKhr } from '../../api/client.js'
import toast from 'react-hot-toast'
import Receipt from './Receipt.jsx'

export default function PaymentModal({ customerName, discountPercent, finalTotal, onClose }) {
  const { t } = useTranslation()
  const { currentOrder, subtotal, clearOrder, currentTabId } = useOrder()
  const { currentUser } = useAuth()
  const { currentBranch } = useBranch()
  const queryClient = useQueryClient()
  const [loading, setLoading]   = useState(false)
  const [receipt, setReceipt]   = useState(null)

  async function handlePayment(method) {
    setLoading(true)
    try {
      const payload = {
        username:        currentUser.username,
        branchId:        currentBranch.id,
        customerName,
        order:           currentOrder.map(item => ({
          id:                  item.id,
          quantity:            item.quantity,
          selected_modifiers:  item.selected_modifiers || [],
          price_at_addition:   item.price_at_addition,
        })),
        paymentMethod:   method,
        discountPercent,
      }

      const data = await api.checkout(payload)

      // Remove parked tab if this was loaded from one
      if (currentTabId) {
        await api.deleteTab(currentTabId).catch(() => {})
        queryClient.invalidateQueries(['tabs'])
      }

      queryClient.invalidateQueries(['products'])
      setReceipt({ ...data, paymentMethod: method, discountPercent })

    } catch (err) {
      toast.error(err.message)
      setLoading(false)
    }
  }

  if (receipt) {
    return (
      <Receipt
        receipt={receipt}
        onClose={() => { clearOrder(); onClose() }}
      />
    )
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 360 }}>
        <div className="modal-header">
          <span className="modal-title">{t('payment')}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Summary */}
        <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: 14, marginBottom: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--ember)' }}>
            ${finalTotal.toFixed(2)}
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            {usdToKhr(finalTotal).toLocaleString()} KHR
          </div>
          {discountPercent > 0 && (
            <div style={{ fontSize: 12, color: 'var(--warning)', marginTop: 4 }}>
              {discountPercent}% discount applied
            </div>
          )}
          {customerName && customerName !== 'Customer' && (
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {customerName}
            </div>
          )}
        </div>

        {/* Payment buttons */}
        <button
          className="btn btn-success btn-full btn-lg"
          style={{ marginBottom: 10 }}
          disabled={loading}
          onClick={() => handlePayment('Cash')}
        >
          {loading ? <span className="spinner" /> : `💵 ${t('cash')}`}
        </button>
        <button
          className="btn btn-primary btn-full btn-lg"
          disabled={loading}
          onClick={() => handlePayment('Bank Transfer')}
        >
          {loading ? <span className="spinner" /> : `🏦 ${t('bank_transfer')}`}
        </button>
      </div>
    </div>
  )
}
