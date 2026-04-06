import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { useBranch } from '../context/BranchContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api/client.js'

export default function BranchPage() {
  const { t } = useTranslation()
  const { selectBranch } = useBranch()
  const { currentUser, logout } = useAuth()

  const { data: branches = {} } = useQuery({
    queryKey: ['branches'],
    queryFn: api.getBranches,
  })

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'var(--bg-primary)', padding: 16,
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div className="card" style={{ padding: 32 }}>
          <div style={{ textAlign: 'center', marginBottom: 8 }}>
            <div style={{ fontSize: 36, fontWeight: 900, color: 'var(--ember)' }}>ATA KEBAB</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
              {t('logged_in_as')} <strong>{currentUser?.username}</strong>
            </div>
          </div>

          <h3 style={{ textAlign: 'center', margin: '24px 0 16px', color: 'var(--text-secondary)' }}>
            {t('select_branch')}
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {Object.entries(branches).map(([id, name]) => (
              <button
                key={id}
                className="btn btn-secondary btn-lg"
                style={{ justifyContent: 'flex-start', gap: 12 }}
                onClick={() => selectBranch(id, name)}
              >
                <span style={{ fontSize: 20 }}>🏪</span>
                <span>{name}</span>
              </button>
            ))}
          </div>

          <button
            className="btn btn-ghost btn-sm btn-full"
            style={{ marginTop: 20 }}
            onClick={logout}
          >
            {t('logout')}
          </button>
        </div>
      </div>
    </div>
  )
}
