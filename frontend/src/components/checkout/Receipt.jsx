import { useTranslation } from 'react-i18next'
import { useBranch } from '../../context/BranchContext.jsx'
import { usdToKhr, api } from '../../api/client.js'
import toast from 'react-hot-toast'

export default function Receipt({ receipt, onClose }) {
  const { t } = useTranslation()
  const { currentBranch } = useBranch()

  const {
    receipt_id, receipt_data = [], subtotal = 0,
    discount_percent = 0, total_verified = 0,
    payment_method, customer_name, cashier,
  } = receipt

  async function handlePrint() {
    // Try ESC/POS first
    try {
      await api.printReceipt({
        receipt_id, branch: currentBranch?.name, cashier, customer_name,
        items: receipt_data,
        subtotal, discount_percent,
        total_usd: total_verified,
        payment_method,
        timestamp: new Date().toLocaleString(),
      })
      toast.success('Receipt printed!')
    } catch {
      // Fallback to browser print
      window.print()
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box print-receipt" style={{ maxWidth: 380 }}>
        <div className="modal-header no-print">
          <span className="modal-title">{t('receipt')}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Receipt content */}
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontWeight: 900, fontSize: 20, color: 'var(--ember)' }}>ATA KEBAB</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{currentBranch?.name}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            #{receipt_id} · {new Date().toLocaleString()}
          </div>
          {customer_name && customer_name !== 'Customer' && (
            <div style={{ fontSize: 12, marginTop: 2 }}>Customer: {customer_name}</div>
          )}
          {cashier && (
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Cashier: {cashier}</div>
          )}
        </div>

        <hr style={{ borderColor: 'var(--border)', marginBottom: 12 }} />

        {/* Items */}
        {receipt_data.map((item, i) => {
          const mods = item.selected_modifiers || []
          const price = parseFloat(item.price_at_addition || item.price || 0)
          const qty   = parseFloat(item.quantity || 1)
          return (
            <div key={i} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span>{qty}× {item.name}</span>
                <span>${(price * qty).toFixed(2)}</span>
              </div>
              {mods.map(m => (
                <div key={m.name} style={{ fontSize: 11, color: 'var(--text-muted)', paddingLeft: 12 }}>
                  + {m.name}
                </div>
              ))}
            </div>
          )
        })}

        <hr style={{ borderColor: 'var(--border)', margin: '12px 0' }} />

        {/* Totals */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
          <span>Subtotal</span><span>${parseFloat(subtotal).toFixed(2)}</span>
        </div>
        {discount_percent > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13, color: 'var(--warning)' }}>
            <span>Discount {discount_percent}%</span>
            <span>−${(subtotal * discount_percent / 100).toFixed(2)}</span>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 18, marginBottom: 4 }}>
          <span>TOTAL</span>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: 'var(--ember)' }}>${parseFloat(total_verified).toFixed(2)}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{usdToKhr(total_verified).toLocaleString()} KHR</div>
          </div>
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
          {payment_method}
        </div>

        <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
          Thank you! / អរគុណ! / Teşekkürler! / شكراً!
        </div>

        {/* Actions */}
        <div className="no-print" style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={handlePrint}>
            🖨 Print
          </button>
          <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={onClose}>
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  )
}
