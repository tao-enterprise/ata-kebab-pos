import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOrder } from '../../context/OrderContext.jsx'
import { usdToKhr } from '../../api/client.js'
import PaymentModal from './PaymentModal.jsx'

const PRESETS = [0, 5, 10, 20, 50]

export default function DiscountModal({ customerName, onClose }) {
  const { t } = useTranslation()
  const { subtotal } = useOrder()
  const [discount, setDiscount] = useState(0)
  const [custom, setCustom]     = useState('')
  const [next, setNext]         = useState(false)

  const discPct  = custom !== '' ? parseFloat(custom) || 0 : discount
  const discAmt  = subtotal * (discPct / 100)
  const finalUsd = subtotal - discAmt
  const finalKhr = usdToKhr(finalUsd)

  if (next) return (
    <PaymentModal
      customerName={customerName}
      discountPercent={discPct}
      finalTotal={finalUsd}
      onClose={onClose}
    />
  )

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 380 }}>
        <div className="modal-header">
          <span className="modal-title">{t('apply_discount')}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Preset buttons */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
          {PRESETS.map(p => (
            <button
              key={p}
              className={`btn btn-sm ${discPct === p && custom === '' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => { setDiscount(p); setCustom('') }}
            >
              {p === 0 ? 'No discount' : `${p}%`}
            </button>
          ))}
        </div>

        {/* Custom input */}
        <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="number" min="0" max="100"
            placeholder="Custom %"
            value={custom}
            onChange={e => setCustom(e.target.value)}
            style={{ width: '100%' }}
          />
          <span style={{ color: 'var(--text-secondary)' }}>%</span>
        </div>

        {/* Preview */}
        <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: 14, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
            <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
          </div>
          {discPct > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13, color: 'var(--warning)' }}>
              <span>Discount {discPct}%</span><span>−${discAmt.toFixed(2)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 18 }}>
            <span>Total</span>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: 'var(--ember)' }}>${finalUsd.toFixed(2)}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{finalKhr.toLocaleString()} KHR</div>
            </div>
          </div>
        </div>

        <button className="btn btn-primary btn-full" onClick={() => setNext(true)}>
          {t('next_payment')} →
        </button>
      </div>
    </div>
  )
}
