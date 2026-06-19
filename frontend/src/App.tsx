import { useState, useEffect } from 'react'
import Chat from './components/Chat'
import Summarizer from './components/Summarizer'

type Tab = 'chat' | 'summarize'

const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
)

const MoonIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
  </svg>
)

export default function App() {
  const [tab, setTab] = useState<Tab>('chat')
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    (localStorage.getItem('theme') as 'dark' | 'light') || 'dark'
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '0 28px',
        display: 'flex',
        alignItems: 'center',
        gap: '0',
        height: '64px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backdropFilter: 'blur(12px)',
        boxShadow: 'var(--shadow-sm)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginRight: '32px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(99,102,241,0.4)',
            flexShrink: 0,
          }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 1L13 7H15L11 13H13L7 17L9 11H7L11 5H9L9 1Z" fill="white" opacity="0.9"/>
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '17px', color: 'var(--text)', letterSpacing: '-0.3px' }}>InsightAI</div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '-2px', letterSpacing: '0.05em' }}>POWERED BY CLAUDE</div>
          </div>
        </div>

        {/* Tabs */}
        <nav style={{
          display: 'flex', gap: '4px',
          background: 'var(--bg2)',
          padding: '4px',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)',
        }}>
          {[
            { id: 'chat' as Tab, label: 'AI Chat', icon: '💬' },
            { id: 'summarize' as Tab, label: 'Summarizer', icon: '✨' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: '7px 16px',
                borderRadius: '8px',
                border: 'none',
                background: tab === t.id ? 'var(--accent)' : 'transparent',
                color: tab === t.id ? '#fff' : 'var(--text-muted)',
                fontWeight: tab === t.id ? 600 : 500,
                fontSize: '13px',
                transition: 'all 0.18s',
                display: 'flex', alignItems: 'center', gap: '6px',
                boxShadow: tab === t.id ? '0 2px 8px rgba(99,102,241,0.4)' : 'none',
              }}
            >
              <span style={{ fontSize: '14px' }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>

        {/* Right side */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '5px 12px',
            borderRadius: '20px',
            background: 'var(--bg2)',
            border: '1px solid var(--border)',
            fontSize: '12px', color: 'var(--text-muted)',
          }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', boxShadow: '0 0 6px #22c55e' }} />
            claude-opus-4-8
          </div>

          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            style={{
              width: '38px', height: '38px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)',
              background: 'var(--surface2)',
              color: 'var(--text-muted)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.18s',
            }}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </header>

      {/* Hero Banner (shown only on first visit feel) */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(139,92,246,0.06) 50%, transparent 100%)',
        borderBottom: '1px solid var(--border)',
        padding: '20px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '24px',
        flexWrap: 'wrap',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{
              padding: '3px 10px', borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))',
              border: '1px solid rgba(99,102,241,0.3)',
              fontSize: '11px', fontWeight: 700, color: 'var(--accent3)',
              letterSpacing: '0.08em', textTransform: 'uppercase',
            }}>
              AI-Powered
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-faint)' }}>Extended Thinking Enabled</span>
          </div>
          <h1 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.4px', marginBottom: '4px' }}>
            {tab === 'chat'
              ? 'Intelligent Conversations with Deep Reasoning'
              : 'Transform Long Text into Clear Insights'}
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '560px' }}>
            {tab === 'chat'
              ? 'Ask complex questions, explore ideas, debug code, or brainstorm. Claude thinks through every response carefully before answering.'
              : 'Paste articles, research papers, reports, or any long-form content. Get structured summaries with key points highlighted in seconds.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {(tab === 'chat'
            ? [
                { icon: '🧠', label: 'Adaptive Thinking', desc: 'Reasons deeply on complex tasks' },
                { icon: '💬', label: 'Multi-turn Chat', desc: 'Remembers full conversation' },
                { icon: '⚡', label: 'Streaming', desc: 'Real-time token-by-token output' },
              ]
            : [
                { icon: '📄', label: 'Any Length', desc: 'Articles, papers, reports' },
                { icon: '🎯', label: 'Key Points', desc: 'Structured, actionable summaries' },
                { icon: '📋', label: 'Copy Ready', desc: 'One-click copy to clipboard' },
              ]
          ).map(f => (
            <div key={f.label} style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius)',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: '10px',
              minWidth: '180px',
            }}>
              <span style={{ fontSize: '20px' }}>{f.icon}</span>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-2)' }}>{f.label}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        {tab === 'chat' ? <Chat /> : <Summarizer />}
      </main>
    </div>
  )
}
