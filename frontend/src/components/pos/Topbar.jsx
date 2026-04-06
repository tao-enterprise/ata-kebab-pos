import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext.jsx'
import { useBranch } from '../../context/BranchContext.jsx'

const LANGUAGES = [
  { code: 'en', label: 'EN' }, { code: 'km', label: 'ខ្មែរ' },
  { code: 'tr', label: 'TR' }, { code: 'ar', label: 'AR' },
  { code: 'ru', label: 'RU' },
]

export default function Topbar({ onMenuClick }) {
  const { t, i18n } = useTranslation()
  const { currentUser } = useAuth()
  const { currentBranch } = useBranch()

  return (
    <header className="pos-topbar">
      <button
        onClick={onMenuClick}
        style={{
          background: 'none', border: 'none', color: 'var(--text-primary)',
          fontSize: 22, cursor: 'pointer', padding: '0 4px', lineHeight: 1,
        }}
        aria-label="Menu"
      >
        ☰
      </button>

      <div style={{ fontWeight: 900, fontSize: 18, color: 'var(--ember)', letterSpacing: 1 }}>
        ATA KEBAB
      </div>

      {currentBranch && (
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 4 }}>
          {currentBranch.name}
        </div>
      )}

      <div style={{ flex: 1 }} />

      <select
        value={i18n.language}
        onChange={e => i18n.changeLanguage(e.target.value)}
        style={{ background: 'var(--surface2)', fontSize: 12, padding: '4px 8px' }}
      >
        {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
      </select>

      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginLeft: 8 }}>
        {currentUser?.username}
        {' '}
        <span className={`badge badge-${currentUser?.role}`}>{currentUser?.role}</span>
      </div>
    </header>
  )
}
