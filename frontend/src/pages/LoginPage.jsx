import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'km', label: 'ខ្មែរ' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'ar', label: 'عربي' },
  { code: 'ru', label: 'Русский' },
]

export default function LoginPage() {
  const { t, i18n } = useTranslation()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await login(username, password)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'var(--bg-primary)', padding: 16,
    }}>
      <div style={{ width: '100%', maxWidth: 360 }}>
        {/* Language selector */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <select
            value={i18n.language}
            onChange={e => i18n.changeLanguage(e.target.value)}
            style={{ background: 'var(--surface2)', marginBottom: 8 }}
          >
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {/* Logo / Title */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              fontSize: 40, fontWeight: 900, color: 'var(--ember)',
              letterSpacing: 2, lineHeight: 1,
            }}>ATA</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              {t('pos_system')}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 14 }}>
              <input
                type="text"
                placeholder={t('username')}
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoFocus
                required
                style={{ width: '100%' }}
              />
            </div>
            <div style={{ marginBottom: 20 }}>
              <input
                type="password"
                placeholder={t('password')}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                style={{ width: '100%' }}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : t('enter')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
