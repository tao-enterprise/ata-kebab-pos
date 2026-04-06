import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/client.js'

export default function DailyReport({ onClose }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))

  const { data, isLoading } = useQuery({
    queryKey: ['daily_report', date],
    queryFn: () => api.fetchReport(date),
    enabled: !!date,
  })

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 640, width: '95vw' }}>
        <div className="modal-header">
          <span className="modal-title">Daily Sales Report</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ marginBottom: 16, width: '100%' }} />

        {isLoading && <div style={{ textAlign: 'center', padding: 20 }}><span className="spinner" /></div>}

        {data && (
          <>
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <StatChip label="Revenue" value={`$${data.grand_total?.toFixed(2)}`} color="var(--ember)" />
              <StatChip label="COGS"    value={`$${data.total_cogs?.toFixed(2)}`}  color="var(--warning)" />
              <StatChip label="Gross Profit" value={`$${((data.grand_total || 0) - (data.total_cogs || 0)).toFixed(2)}`} color="var(--success)" />
              <StatChip label="Transactions" value={data.transactions?.length || 0} />
            </div>

            <div style={{ maxHeight: '50vh', overflowY: 'auto' }}>
              {(data.transactions || []).map(tx => (
                <div key={tx.id} className="card" style={{ marginBottom: 8, padding: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{tx.customer_name || 'Customer'}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {tx.time} · {tx.cashier} · {tx.method}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {(tx.items || []).join(' · ')}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: 'var(--ember)' }}>${tx.net?.toFixed(2)}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>COGS ${tx.cogs?.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function StatChip({ label, value, color }) {
  return (
    <div className="card" style={{ flex: 1, textAlign: 'center', padding: 10 }}>
      <div style={{ fontSize: 18, fontWeight: 700, color: color || 'var(--text-primary)' }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{label}</div>
    </div>
  )
}
