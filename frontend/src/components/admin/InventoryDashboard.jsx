import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client.js'
import toast from 'react-hot-toast'

export default function InventoryDashboard({ onClose }) {
  const qc = useQueryClient()
  const { data: products = {} } = useQuery({ queryKey: ['products'], queryFn: api.fetchProducts })
  const [search, setSearch]       = useState('')
  const [lowOnly, setLowOnly]     = useState(false)
  const [edits, setEdits]         = useState({})
  const [saving, setSaving]       = useState(false)

  const list = Object.values(products)
    .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))
    .filter(p => !lowOnly || (p.stock || 0) <= 10)
    .sort((a, b) => (a.stock || 0) - (b.stock || 0))

  function handleEdit(id, val) {
    setEdits(e => ({ ...e, [id]: val }))
  }

  async function handleSave() {
    const changed = Object.entries(edits).filter(([id, v]) => v !== '' && v !== undefined)
    if (!changed.length) return toast('No changes to save')
    setSaving(true)
    try {
      await Promise.all(changed.map(([id, val]) => api.adjustStock(id, parseFloat(val))))
      qc.invalidateQueries(['products'])
      setEdits({})
      toast.success('Stock updated')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  function stockStatus(stock) {
    if (stock <= 0)  return { label: 'Out', color: 'var(--danger)' }
    if (stock <= 10) return { label: 'Low', color: 'var(--warning)' }
    return { label: 'OK', color: 'var(--success)' }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 680, width: '95vw' }}>
        <div className="modal-header">
          <span className="modal-title">Inventory</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
          <input
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1 }}
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
            <input type="checkbox" checked={lowOnly} onChange={e => setLowOnly(e.target.checked)} />
            Low stock only
          </label>
        </div>

        <div style={{ maxHeight: '55vh', overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)', color: 'var(--text-secondary)' }}>
                <th style={{ textAlign: 'left', padding: '6px 8px' }}>ID</th>
                <th style={{ textAlign: 'left', padding: '6px 8px' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '6px 8px' }}>Category</th>
                <th style={{ textAlign: 'right', padding: '6px 8px' }}>Current</th>
                <th style={{ textAlign: 'right', padding: '6px 8px' }}>New Stock</th>
                <th style={{ textAlign: 'center', padding: '6px 8px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map(p => {
                const st = stockStatus(p.stock || 0)
                const editVal = edits[p.id]
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '8px 8px', color: 'var(--text-muted)' }}>{p.id}</td>
                    <td style={{ padding: '8px 8px', fontWeight: 600 }}>{p.name}</td>
                    <td style={{ padding: '8px 8px', color: 'var(--text-secondary)' }}>{p.category}</td>
                    <td style={{ padding: '8px 8px', textAlign: 'right' }}>{p.stock}</td>
                    <td style={{ padding: '4px 8px', textAlign: 'right' }}>
                      <input
                        type="number" min="0"
                        value={editVal !== undefined ? editVal : ''}
                        placeholder={p.stock}
                        onChange={e => handleEdit(p.id, e.target.value)}
                        style={{ width: 70, textAlign: 'right', padding: '4px 6px', fontSize: 13 }}
                      />
                    </td>
                    <td style={{ padding: '8px 8px', textAlign: 'center' }}>
                      <span style={{ color: st.color, fontWeight: 600, fontSize: 11 }}>{st.label}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" disabled={saving} onClick={handleSave}>
            {saving ? <span className="spinner" /> : 'Save All Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
