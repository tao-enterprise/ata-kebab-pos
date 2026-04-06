import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOrder } from '../../context/OrderContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useBranch } from '../../context/BranchContext.jsx'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client.js'
import toast from 'react-hot-toast'

export default function ParkModal({ onClose }) {
  const { t } = useTranslation()
  const { currentOrder, currentTabId, clearOrder } = useOrder()
  const { currentBranch } = useBranch()
  const qc = useQueryClient()
  const [name, setName]     = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!name.trim()) return
    setSaving(true)
    try {
      if (currentTabId) {
        await api.updateTab(currentTabId, { items: currentOrder, note: name.trim() })
      } else {
        await api.saveTab({
          name: name.trim(),
          branch_id: currentBranch?.id || '',
          items: currentOrder,
          note: '',
        })
      }
      qc.invalidateQueries(['tabs'])
      clearOrder()
      onClose()
      toast.success('Tab saved!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 360 }}>
        <div className="modal-header">
          <span className="modal-title">{t('park_tab')}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <input
          type="text"
          placeholder={t('tab_label')}
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          autoFocus
          style={{ width: '100%', marginBottom: 16 }}
        />

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={onClose}>{t('cancel')}</button>
          <button className="btn btn-primary" style={{ flex: 2 }} disabled={saving || !name.trim()} onClick={handleSave}>
            {saving ? <span className="spinner" /> : t('save_tab')}
          </button>
        </div>
      </div>
    </div>
  )
}
