import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOrder } from '../../context/OrderContext.jsx'

export default function QuantityModal({ product, localName, onClose }) {
  const { t } = useTranslation()
  const { addItem } = useOrder()
  const [qty, setQty] = useState(1)
  const [selections, setSelections] = useState({}) // { modifierIndex: Set of option names }

  function toggleOption(modIdx, option, modType) {
    setSelections(prev => {
      const current = prev[modIdx] ? new Set(prev[modIdx]) : new Set()
      if (modType === 'choice') {
        return { ...prev, [modIdx]: new Set([option.name]) }
      }
      if (current.has(option.name)) { current.delete(option.name) }
      else { current.add(option.name) }
      return { ...prev, [modIdx]: current }
    })
  }

  function getSelectedModifiers() {
    const result = []
    ;(product.modifiers || []).forEach((mod, i) => {
      const sel = selections[i] || new Set()
      mod.options.forEach(opt => {
        if (sel.has(opt.name)) result.push({ name: opt.name, price: opt.price || 0 })
      })
    })
    return result
  }

  const selectedMods = getSelectedModifiers()
  const modPrice     = selectedMods.reduce((s, m) => s + m.price, 0)
  const unitPrice    = parseFloat(product.price) + modPrice
  const lineTotal    = unitPrice * qty

  function handleAdd() {
    addItem(product, qty, selectedMods)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 400 }}>
        <div className="modal-header">
          <span className="modal-title">{localName}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Modifiers */}
        {(product.modifiers || []).map((mod, i) => (
          <div key={i} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
              {mod.label} {mod.type === 'choice' ? '(pick one)' : '(optional)'}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {mod.options.map(opt => {
                const active = (selections[i] || new Set()).has(opt.name)
                return (
                  <button
                    key={opt.name}
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => toggleOption(i, opt, mod.type)}
                  >
                    {opt.name}
                    {opt.price > 0 && ` +$${opt.price.toFixed(2)}`}
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        {/* Quantity */}
        <div style={{ marginBottom: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>
            {t('quantity')}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <button className="qty-btn" style={{ width: 36, height: 36, fontSize: 20 }} onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
            <span style={{ fontSize: 28, fontWeight: 700, minWidth: 40, textAlign: 'center' }}>{qty}</span>
            <button className="qty-btn" style={{ width: 36, height: 36, fontSize: 20 }} onClick={() => setQty(q => q + 1)}>+</button>
          </div>
          {/* Quick presets */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 10 }}>
            {[1,2,3,5,10].map(n => (
              <button key={n} className={`btn btn-sm ${qty === n ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setQty(n)}>
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Total + Add button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--ember)' }}>${lineTotal.toFixed(2)}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>${unitPrice.toFixed(2)} × {qty}</div>
          </div>
          <button className="btn btn-primary btn-lg" style={{ flex: 2 }} onClick={handleAdd}>
            {t('add_to_order')}
          </button>
        </div>
      </div>
    </div>
  )
}
