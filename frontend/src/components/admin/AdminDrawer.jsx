import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext.jsx'
import { useBranch } from '../../context/BranchContext.jsx'

export default function AdminDrawer({ onClose, onAction }) {
  const { t } = useTranslation()
  const { currentUser, isManager, logout } = useAuth()
  const { currentBranch, clearBranch } = useBranch()

  function handleAction(action) { onAction(action) }

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <aside className="drawer">
        {/* User info */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{currentUser?.username}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            <span className={`badge badge-${currentUser?.role}`}>{currentUser?.role}</span>
            {' · '}{currentBranch?.name}
          </div>
        </div>

        {/* Operations (all roles) */}
        <nav style={{ padding: '12px 0' }}>
          <div style={{ padding: '6px 16px', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
            {t('nav_operations')}
          </div>
          <DrawerItem icon="🗂" label={t('view_tabs')} onClick={() => handleAction('view-tabs')} />

          {isManager && (
            <>
              <DrawerItem icon="🛒" label={t('daily_purchases')} onClick={() => handleAction('daily-purchases')} />
              <DrawerItem icon="📊" label={t('daily_pnl')}       onClick={() => handleAction('daily-pnl')} />
              <DrawerItem icon="🍖" label={t('manage_products')} onClick={() => handleAction('manage-products')} />
              <DrawerItem icon="📦" label={t('manage_inventory')} onClick={() => handleAction('manage-inventory')} />
              <DrawerItem icon="👤" label={t('manage_users')}    onClick={() => handleAction('manage-users')} />
            </>
          )}

          {isManager && (
            <>
              <div style={{ padding: '6px 16px', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginTop: 8 }}>
                {t('nav_reports')}
              </div>
              <DrawerItem icon="📈" label={t('daily_report')}     onClick={() => handleAction('daily-report')} />
              <DrawerItem icon="📅" label={t('monthly_summary')}  onClick={() => handleAction('monthly-summary')} />
              <DrawerItem icon="🏪" label={t('branch_report')}    onClick={() => handleAction('branch-report')} />
              <DrawerItem icon="🤖" label={t('ai_assistant')}     onClick={() => handleAction('ai-assistant')} highlight />
            </>
          )}
        </nav>

        {/* Footer */}
        <div style={{ marginTop: 'auto', padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
          <button
            className="btn btn-ghost btn-sm btn-full"
            style={{ marginBottom: 8 }}
            onClick={() => { clearBranch(); onClose() }}
          >
            Switch Branch
          </button>
          <button className="btn btn-danger btn-sm btn-full" onClick={logout}>
            {t('logout')}
          </button>
        </div>
      </aside>
    </>
  )
}

function DrawerItem({ icon, label, onClick, highlight }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '10px 16px', background: 'none', border: 'none',
        color: highlight ? 'var(--ember)' : 'var(--text-primary)',
        cursor: 'pointer', fontSize: 14, textAlign: 'left',
        transition: 'background 0.1s',
      }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
      onMouseLeave={e => e.currentTarget.style.background = 'none'}
    >
      <span style={{ fontSize: 18, width: 24, textAlign: 'center' }}>{icon}</span>
      {label}
    </button>
  )
}
