import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useBranch } from '../../context/BranchContext.jsx'

const BASE_URL = import.meta.env.VITE_API_URL || ''

const QUICK_ACTIONS = [
  { key: 'daily_summary', icon: '📊', labelKey: 'ai_summarise' },
  { key: 'inventory',     icon: '📦', labelKey: 'ai_restock' },
  { key: 'anomaly',       icon: '🔍', labelKey: 'ai_anomaly' },
  { key: 'freeform',      icon: '📅', labelKey: 'ai_monthly' },
]

export default function AIAssistant({ onClose }) {
  const { t } = useTranslation()
  const { currentBranch } = useBranch()
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hi! I'm Ata, your AI business assistant. Ask me anything about today's sales, inventory, or P&L." }
  ])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const bottomRef = useRef(null)
  const token = localStorage.getItem('ata_token')

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(question, contextType = 'freeform') {
    if (!question.trim()) return
    const userMsg = { role: 'user', text: question }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    // Add a placeholder assistant message for streaming
    setMessages(prev => [...prev, { role: 'assistant', text: '', streaming: true }])

    try {
      const res = await fetch(`${BASE_URL}/api/ai/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          question,
          context_type: contextType,
          branch_id: currentBranch?.id,
        }),
      })

      if (!res.ok) throw new Error('AI request failed')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const evt = JSON.parse(line.slice(6))
            if (evt.type === 'text') {
              fullText += evt.text
              setMessages(prev => {
                const updated = [...prev]
                updated[updated.length - 1] = { role: 'assistant', text: fullText, streaming: true }
                return updated
              })
            } else if (evt.type === 'done') {
              setMessages(prev => {
                const updated = [...prev]
                updated[updated.length - 1] = { role: 'assistant', text: fullText, streaming: false }
                return updated
              })
            } else if (evt.type === 'error') {
              throw new Error(evt.error)
            }
          } catch {
            // Skip malformed SSE lines
          }
        }
      }
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = { role: 'assistant', text: `Error: ${err.message}`, streaming: false, error: true }
        return updated
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 560, width: '95vw', display: 'flex', flexDirection: 'column', height: '80vh', maxHeight: 600 }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 24 }}>🤖</span>
            <div>
              <div className="modal-title">{t('ai_assistant')}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Powered by Claude · {currentBranch?.name}</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Quick action cards */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
          {QUICK_ACTIONS.map(a => (
            <button
              key={a.key}
              className="btn btn-ghost btn-sm"
              disabled={loading}
              style={{ fontSize: 12 }}
              onClick={() => sendMessage(t(a.labelKey), a.key)}
            >
              {a.icon} {t(a.labelKey)}
            </button>
          ))}
        </div>

        {/* Chat history */}
        <div style={{ flex: 1, overflowY: 'auto', marginBottom: 12 }}>
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                marginBottom: 12,
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <div style={{
                maxWidth: '80%',
                padding: '10px 14px',
                borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                background: msg.role === 'user' ? 'var(--ember)' : 'var(--surface2)',
                color: msg.error ? 'var(--danger)' : 'var(--text-primary)',
                fontSize: 14,
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
              }}>
                {msg.text}
                {msg.streaming && <span style={{ opacity: 0.6, marginLeft: 4 }}>▌</span>}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={t('ai_ask')}
            disabled={loading}
            style={{ flex: 1 }}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
          />
          <button
            className="btn btn-primary"
            disabled={loading || !input.trim()}
            onClick={() => sendMessage(input)}
          >
            {loading ? <span className="spinner" /> : t('ai_send')}
          </button>
        </div>
      </div>
    </div>
  )
}
