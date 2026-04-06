import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/client.js'

export default function BranchReport({ onClose }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))

  const { data = {}, isLoading } = useQuery({
    queryKey: ['branch_report', date],
    queryFn: () => api.fetchBranchReport(date),
  })

  const entries = Object.entries(data)
  const grandTotal = entries.reduce((s, [, v]) => s + (v.total || 0), 0)

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 480, width: '95vw' }}>
        <div className="modal-header">
          <span className="modal-title">Branch Report</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ marginBottom: 16, width: '100%' }} />

        {isLoading && <div style={{ textAlign: 'center', padding: 20 }}><span className="spinner" /></div>}

        {entries.length === 0 && !isLoading && (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No sales data for this date.</div>
        )}

        {entries.map(([branch, d]) => (
          <div key={branch} className="card" style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{branch}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span style={{ color: 'var(--text-secondary)' }}>{d.transactions} transactions</span>
              <span style={{ fontWeight: 700, color: 'var(--ember)' }}>${d.total?.toFixed(2)}</span>
            </div>
          </div>
        ))}

        {entries.length > 1 && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>All Branches Total</span>
            <span style={{ color: 'var(--ember)' }}>${grandTotal.toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  )
}
