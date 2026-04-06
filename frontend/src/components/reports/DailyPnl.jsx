import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useBranch } from '../../context/BranchContext.jsx'
import { api } from '../../api/client.js'

export default function DailyPnl({ onClose }) {
  const { currentBranch } = useBranch()
  const [date, setDate]     = useState(new Date().toISOString().slice(0, 10))
  const [branch, setBranch] = useState(currentBranch?.id || 'orussey')

  const { data, isLoading } = useQuery({
    queryKey: ['daily_pnl', date, branch],
    queryFn: () => api.fetchDailyPnl(date, branch),
  })

  const rows = data ? [
    { label: 'Revenue',          value: data.revenue,     color: 'var(--ember)' },
    { label: 'Food COGS',        value: -data.food_cogs,  color: 'var(--warning)' },
    { label: 'Labour',           value: -data.labour,     color: 'var(--warning)' },
    { label: 'Overhead',         value: -data.overhead,   color: 'var(--warning)' },
    { label: 'OpEx',             value: -data.opex,       color: 'var(--warning)' },
    { label: 'Total Costs',      value: -data.total_cost, color: 'var(--danger)', bold: true },
    { label: 'Net Profit',       value: data.net_profit,  color: data.net_profit >= 0 ? 'var(--success)' : 'var(--danger)', bold: true, size: 18 },
  ] : []

  const BRANCHES = { orussey: 'Orussey Market', olympic: 'Olympic Market', russian: 'Russian Market' }

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 460, width: '95vw' }}>
        <div className="modal-header">
          <span className="modal-title">Daily P&L</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ flex: 1 }} />
          <select value={branch} onChange={e => setBranch(e.target.value)} style={{ flex: 1 }}>
            {Object.entries(BRANCHES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>

        {isLoading && <div style={{ textAlign: 'center', padding: 20 }}><span className="spinner" /></div>}

        {data && (
          <>
            <div style={{ marginBottom: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
              {data.transactions} transactions · Purchase: <span style={{ color: data.purchase_status === 'paid' ? 'var(--success)' : 'var(--warning)' }}>{data.purchase_status}</span>
            </div>

            {rows.map(row => (
              <div key={row.label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 12px', borderBottom: '1px solid var(--border)',
                fontWeight: row.bold ? 700 : 400,
              }}>
                <span style={{ fontSize: 14 }}>{row.label}</span>
                <span style={{ fontSize: row.size || 14, color: row.color }}>
                  {row.value >= 0 ? '+' : ''}${Math.abs(row.value)?.toFixed(2)}
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
