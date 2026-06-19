import { useState, useRef, useEffect, KeyboardEvent } from 'react'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const API_BASE = import.meta.env.VITE_API_URL || ''

const SUGGESTIONS = [
  { icon: '🔬', text: 'Explain quantum computing in simple terms', category: 'Learn' },
  { icon: '🐍', text: 'Write a Python script to scrape a website', category: 'Code' },
  { icon: '📊', text: 'Help me build a go-to-market strategy', category: 'Business' },
  { icon: '✍️', text: 'Review my essay and suggest improvements', category: 'Writing' },
  { icon: '🔧', text: 'Debug this error: TypeError undefined is not a function', category: 'Debug' },
  { icon: '💡', text: 'Brainstorm 10 startup ideas in fintech', category: 'Ideas' },
]

function UserAvatar() {
  return (
    <div style={{
      width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0,
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '14px', fontWeight: 700, color: '#fff',
      boxShadow: '0 2px 8px rgba(99,102,241,0.4)',
    }}>
      U
    </div>
  )
}

function AIAvatar() {
  return (
    <div style={{
      width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0,
      background: 'linear-gradient(135deg, #1f2335, #2d3158)',
      border: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
        <path d="M9 1L13 7H15L11 13H13L7 17L9 11H7L11 5H9L9 1Z" fill="var(--accent)" opacity="0.9"/>
      </svg>
    </div>
  )
}

function TypingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: '4px', alignItems: 'center', height: '18px', padding: '2px 0' }}>
      {[0, 1, 2].map(n => (
        <span key={n} style={{
          width: '7px', height: '7px', borderRadius: '50%',
          background: 'var(--accent2)',
          display: 'inline-block',
          animation: `pulse-dot 1.3s ${n * 0.18}s infinite`,
        }} />
      ))}
    </span>
  )
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const inputRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const autoResize = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  }

  const send = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim()
    if (!text || streaming) return

    const userMsg: Message = { role: 'user', content: text }
    const history = [...messages, userMsg]
    setMessages(history)
    setInput('')
    if (textareaRef.current) { textareaRef.current.style.height = 'auto' }
    setStreaming(true)

    const aiPlaceholder: Message = { role: 'assistant', content: '' }
    setMessages(prev => [...prev, aiPlaceholder])

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      })

      if (!res.ok) throw new Error(`Server error: HTTP ${res.status}`)

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let aiText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const payload = line.slice(6)
          if (payload === '[DONE]') break
          try {
            const { text: chunk } = JSON.parse(payload)
            aiText += chunk
            setMessages(prev => {
              const next = [...prev]
              next[next.length - 1] = { role: 'assistant', content: aiText }
              return next
            })
          } catch {}
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error'
      setMessages(prev => {
        const next = [...prev]
        next[next.length - 1] = {
          role: 'assistant',
          content: `⚠️ ${msg}\n\nMake sure the backend is running and your ANTHROPIC_API_KEY is set in backend/.env`,
        }
        return next
      })
    } finally {
      setStreaming(false)
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const msgCount = messages.length

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Message area */}
      {msgCount === 0 ? (
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '40px 24px', gap: '32px',
          animation: 'fadeUp 0.4s ease',
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '72px', height: '72px', borderRadius: '20px', margin: '0 auto 20px',
              background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))',
              border: '1px solid rgba(99,102,241,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: 'glow 3s ease infinite',
            }}>
              <svg width="32" height="32" viewBox="0 0 18 18" fill="none">
                <path d="M9 1L13 7H15L11 13H13L7 17L9 11H7L11 5H9L9 1Z" fill="var(--accent)" opacity="0.9"/>
              </svg>
            </div>
            <h2 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px', letterSpacing: '-0.5px' }}>
              What can I help you with?
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '15px', maxWidth: '420px', lineHeight: 1.6 }}>
              I'm Claude Opus 4.8 with extended thinking. I reason carefully through complex problems before responding.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', maxWidth: '680px', width: '100%' }}>
            {SUGGESTIONS.map(s => (
              <button
                key={s.text}
                onClick={() => { setInput(s.text); textareaRef.current?.focus() }}
                style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--text-2)',
                  fontSize: '13px',
                  textAlign: 'left',
                  transition: 'all 0.18s',
                  cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', gap: '6px',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent)'
                  ;(e.currentTarget as HTMLButtonElement).style.background = 'var(--surface2)'
                  ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'
                  ;(e.currentTarget as HTMLButtonElement).style.boxShadow = 'var(--shadow)'
                }}
                onMouseLeave={e => {
                  ;(e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'
                  ;(e.currentTarget as HTMLButtonElement).style.background = 'var(--surface)'
                  ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
                  ;(e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '16px' }}>{s.icon}</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.category}</span>
                </span>
                <span style={{ lineHeight: 1.4 }}>{s.text}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, overflowY: 'auto', padding: '28px 0' }}>
          <div style={{ maxWidth: '760px', margin: '0 auto', padding: '0 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: '12px',
                  flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                  alignItems: 'flex-start',
                  animation: 'fadeUp 0.2s ease',
                }}
              >
                {msg.role === 'user' ? <UserAvatar /> : <AIAvatar />}
                <div style={{ maxWidth: '75%', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-faint)', fontWeight: 600, letterSpacing: '0.04em', paddingInline: '4px' }}>
                    {msg.role === 'user' ? 'You' : 'InsightAI'}
                  </span>
                  <div style={{
                    padding: '13px 17px',
                    borderRadius: msg.role === 'user' ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
                    background: msg.role === 'user' ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'var(--surface)',
                    color: msg.role === 'user' ? '#fff' : 'var(--text)',
                    fontSize: '14px', lineHeight: 1.65,
                    border: msg.role === 'assistant' ? '1px solid var(--border)' : 'none',
                    boxShadow: msg.role === 'user' ? '0 4px 12px rgba(99,102,241,0.3)' : 'var(--shadow-sm)',
                    whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                  }}>
                    {msg.content === '' && streaming && i === messages.length - 1
                      ? <TypingDots />
                      : msg.content}
                  </div>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </div>
      )}

      {/* Input bar */}
      <div ref={inputRef} style={{
        borderTop: '1px solid var(--border)',
        background: 'var(--surface)',
        padding: '16px 24px 20px',
      }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <div style={{
            display: 'flex', gap: '10px', alignItems: 'flex-end',
            background: 'var(--bg2)',
            border: '1.5px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '8px 8px 8px 16px',
            transition: 'border-color 0.18s',
          }}
            onFocusCapture={e => { e.currentTarget.style.borderColor = 'var(--accent)' }}
            onBlurCapture={e => { e.currentTarget.style.borderColor = 'var(--border)' }}
          >
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => { setInput(e.target.value); autoResize() }}
              onKeyDown={onKeyDown}
              placeholder="Ask anything… (Enter to send, Shift+Enter for newline)"
              disabled={streaming}
              rows={1}
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                color: 'var(--text)', fontSize: '14px', lineHeight: 1.6,
                resize: 'none', minHeight: '24px', maxHeight: '160px',
                paddingTop: '4px',
              }}
            />

            <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-end', flexShrink: 0 }}>
              {messages.length > 0 && (
                <button
                  onClick={() => !streaming && setMessages([])}
                  disabled={streaming}
                  title="New chat"
                  style={{
                    width: '36px', height: '36px',
                    borderRadius: '10px', border: '1px solid var(--border)',
                    background: 'transparent', color: 'var(--text-muted)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s',
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <path d="M7 1v6M4 4l3-3 3 3"/><path d="M2 9v3a1 1 0 001 1h8a1 1 0 001-1V9"/>
                  </svg>
                </button>
              )}

              <button
                onClick={() => send()}
                disabled={!input.trim() || streaming}
                style={{
                  width: '36px', height: '36px',
                  borderRadius: '10px', border: 'none',
                  background: input.trim() && !streaming
                    ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                    : 'var(--surface3)',
                  color: input.trim() && !streaming ? '#fff' : 'var(--text-faint)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.18s',
                  boxShadow: input.trim() && !streaming ? '0 2px 8px rgba(99,102,241,0.4)' : 'none',
                  transform: input.trim() && !streaming ? 'scale(1.05)' : 'scale(1)',
                }}
              >
                {streaming ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 0.8s linear infinite' }}>
                    <circle cx="12" cy="12" r="10" opacity="0.25"/>
                    <path d="M12 2a10 10 0 0110 10" strokeLinecap="round"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M2 14L14 8 2 2v5l8 1-8 1v5z" fill="currentColor"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', padding: '0 4px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-faint)' }}>
              {streaming ? '⚡ Generating response…' : 'Enter to send · Shift+Enter for newline'}
            </span>
            {messages.length > 0 && (
              <span style={{ fontSize: '11px', color: 'var(--text-faint)' }}>
                {Math.floor(messages.length / 2)} exchange{Math.floor(messages.length / 2) !== 1 ? 's' : ''} in this session
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
