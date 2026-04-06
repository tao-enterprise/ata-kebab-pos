import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/client.js'

export default function MonthlySummary({ onClose }) {
  const now = new Date()
  const [month, setMonth] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)

  const { data, isLoading } = useQuery({
    queryKey: ['monthly_summary', month],
    queryFn: () => api.fetchMonthlySummary(month),
  })

  const days = data ? Object.entries(data.summary || {}).sort(([a], [b]) => a.localeCompare(b)) : []

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 580, width: '95vw' }}>
        <div className="modal-header">
          <span className="modal-title">Monthly Summary</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <input type="month" value={month} onChange={e => setMonth(e.target.value)} style={{ marginBottom: 16, width: '100%' }} />

        {isLoading && <div style={{ textAlign: 'center', padding: 20 }}><span className="spinner" /></div>}

        {data && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 16 }}>
              {[
                { label: 'Revenue', value: `$${data.grand_total?.toFixed(2)}`, color: 'var(--ember)' },
                { label: 'COGS',    value: `$${data.total_cogs?.toFixed(2)}`,  color: 'var(--warning)' },
                { label: 'Cash',    value: `$${data.total_cash?.toFixed(2)}`,  color: 'var(--success)' },
                { label: 'Bank',    value: `$${data.total_bank?.toFixed(2)}`,  color: 'var(--info)' },
              ].map(s => (
                <div key={s.label} className="card" style={{ textAlign: 'center', padding: 10 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ maxHeight: '50vh', overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border)', color: 'var(--text-secondary)' }}>
                    <th style={{ textAlign: 'left', padding: '6px 8px' }}>Date</th>
                    <th style={{ textAlign: 'right', padding: '6px 8px' }}>Revenue</th>
                    <th style={{ textAlign: 'right', padding: '6px 8px' }}>COGS</th>
                    <th style={{ textAlign: 'right', padding: '6px 8px' }}>Cash</th>
                    <th style={{ textAlign: 'right', padding: '6px 8px' }}>Bank</th>
                  </tr>
                </thead>
                <tbody>
                  {days.map(([day, d]) => (
                    <tr key={day} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '8px 8px' }}>{day}</td>
                      <td style={{ padding: '8px 8px', textAlign: 'right', color: 'var(--ember)', fontWeight: 600 }}>${d.total?.toFixed(2)}</td>
                      <td style={{ padding: '8px 8px', textAlign: 'right', color: 'var(--warning)' }}>${d.cogs?.toFixed(2)}</td>
                      <td style={{ padding: '8px 8px', textAlign: 'right' }}>${d.Cash?.toFixed(2)}</td>
                      <td style={{ padding: '8px 8px', textAlign: 'right' }}>${d['Bank Transfer']?.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
