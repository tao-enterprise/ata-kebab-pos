import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client.js'
import toast from 'react-hot-toast'

const CATEGORIES = ['Wraps', 'Burgers', 'Pita', 'Rice Plates', 'Other']
const EMPTY = { id:'', name:'', name_km:'', name_tr:'', name_ar:'', name_ru:'', price:0, price_khr:0, cost:0, stock:0, category:'Wraps', description:'', modifiers:[] }

export default function ProductMgmt({ onClose }) {
  const qc = useQueryClient()
  const { data: products = {} } = useQuery({ queryKey: ['products'], queryFn: api.fetchProducts })
  const [form, setForm]   = useState(null) // null = list view
  const [saving, setSaving] = useState(false)

  const productList = Object.values(products)

  async function handleSave() {
    if (!form.id || !form.name) return toast.error('ID and Name required')
    setSaving(true)
    try {
      if (products[form.id]) {
        await api.updateProduct(form.id, form)
        toast.success('Product updated')
      } else {
        await api.addProduct(form)
        toast.success('Product added')
      }
      qc.invalidateQueries(['products'])
      setForm(null)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm(`Delete ${products[id]?.name}?`)) return
    try {
      await api.deleteProduct(id)
      qc.invalidateQueries(['products'])
      toast.success('Deleted')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 680, width: '95vw' }}>
        <div className="modal-header">
          <span className="modal-title">
            {form ? (form.id && products[form.id] ? 'Edit Product' : 'Add Product') : 'Products'}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            {form && <button className="btn btn-ghost btn-sm" onClick={() => setForm(null)}>← Back</button>}
            {!form && <button className="btn btn-primary btn-sm" onClick={() => setForm({ ...EMPTY })}>+ Add</button>}
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
        </div>

        {/* List view */}
        {!form && (
          <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            {productList.map(p => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                {p.image_url && <img src={p.image_url} alt={p.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} />}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{p.name} <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>({p.id})</span></div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{p.category} · ${p.price} · Stock: {p.stock}</div>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => setForm({ ...p })}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Del</button>
              </div>
            ))}
          </div>
        )}

        {/* Edit/Add form */}
        {form && (
          <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FormField label="ID *" disabled={!!products[form.id]}>
                <input value={form.id} onChange={e => setForm(f => ({ ...f, id: e.target.value }))} disabled={!!products[form.id]} style={{ width: '100%' }} />
              </FormField>
              <FormField label="Category">
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={{ width: '100%' }}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </FormField>
              <FormField label="Name (EN) *">
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={{ width: '100%' }} />
              </FormField>
              <FormField label="Name (KM)">
                <input value={form.name_km || ''} onChange={e => setForm(f => ({ ...f, name_km: e.target.value }))} style={{ width: '100%' }} />
              </FormField>
              <FormField label="Name (TR)">
                <input value={form.name_tr || ''} onChange={e => setForm(f => ({ ...f, name_tr: e.target.value }))} style={{ width: '100%' }} />
              </FormField>
              <FormField label="Name (AR)">
                <input value={form.name_ar || ''} onChange={e => setForm(f => ({ ...f, name_ar: e.target.value }))} dir="rtl" style={{ width: '100%' }} />
              </FormField>
              <FormField label="Price (USD) *">
                <input type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: parseFloat(e.target.value) || 0 }))} style={{ width: '100%' }} />
              </FormField>
              <FormField label="Cost (USD)">
                <input type="number" step="0.01" value={form.cost || 0} onChange={e => setForm(f => ({ ...f, cost: parseFloat(e.target.value) || 0 }))} style={{ width: '100%' }} />
              </FormField>
              <FormField label="Stock">
                <input type="number" value={form.stock || 0} onChange={e => setForm(f => ({ ...f, stock: parseInt(e.target.value) || 0 }))} style={{ width: '100%' }} />
              </FormField>
              <FormField label="Description" fullWidth>
                <input value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ width: '100%' }} />
              </FormField>
            </div>

            <div style={{ marginTop: 20, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={saving} onClick={handleSave}>
                {saving ? <span className="spinner" /> : 'Save Product'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function FormField({ label, children, fullWidth }) {
  return (
    <div style={fullWidth ? { gridColumn: '1 / -1' } : {}}>
      <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  )
}
