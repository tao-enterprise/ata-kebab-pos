import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client.js'
import toast from 'react-hot-toast'

export default function UserMgmt({ onClose }) {
  const qc = useQueryClient()
  const { data: users = {} } = useQuery({ queryKey: ['users'], queryFn: api.fetchUsers })
  const [form, setForm] = useState({ username: '', password: '', role: 'cashier' })
  const [saving, setSaving] = useState(false)

  async function handleAdd(e) {
    e.preventDefault()
    if (!form.username || !form.password) return toast.error('Username and password required')
    setSaving(true)
    try {
      await api.addUser(form)
      qc.invalidateQueries(['users'])
      setForm({ username: '', password: '', role: 'cashier' })
      toast.success('Staff added')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(username) {
    if (!confirm(`Remove ${username}?`)) return
    try {
      await api.deleteUser(username)
      qc.invalidateQueries(['users'])
      toast.success('Removed')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 500, width: '95vw' }}>
        <div className="modal-header">
          <span className="modal-title">Manage Staff</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Current staff */}
        <div style={{ marginBottom: 20, maxHeight: 260, overflowY: 'auto' }}>
          {Object.entries(users).map(([uname, u]) => (
            <div key={uname} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: 600 }}>{uname}</span>
                {' '}
                <span className={`badge badge-${u.role}`}>{u.role}</span>
              </div>
              {uname !== 'admin' && (
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(uname)}>Remove</button>
              )}
            </div>
          ))}
        </div>

        {/* Add form */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 12 }}>Add Staff Member</div>
          <form onSubmit={handleAdd}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
              <input
                placeholder="Username" value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value.toLowerCase() }))}
                required
              />
              <input
                type="password" placeholder="Password" value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <select
                value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                style={{ flex: 1 }}
              >
                <option value="cashier">Cashier</option>
                <option value="manager">Manager</option>
              </select>
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 2 }}>
                {saving ? <span className="spinner" /> : 'Add Staff'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
