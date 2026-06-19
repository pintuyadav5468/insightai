import { useState, useRef } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || ''

const EXAMPLES = [
  {
    label: 'Research Paper',
    icon: '🔬',
    text: `Large language models (LLMs) have demonstrated remarkable capabilities across diverse natural language processing tasks. However, their deployment at scale raises significant concerns about computational efficiency, energy consumption, and environmental impact. Recent work has explored various techniques to reduce the inference cost of these models, including quantization, pruning, knowledge distillation, and speculative decoding. Quantization reduces numerical precision from 32-bit floats to lower bit-widths (8-bit, 4-bit, or even 1-bit), dramatically reducing memory footprint and accelerating matrix operations on specialized hardware. Structured pruning removes entire neurons, attention heads, or layers, while unstructured pruning zeroes out individual weights. Knowledge distillation transfers capabilities from a large "teacher" model to a smaller "student" model. Speculative decoding uses a smaller draft model to propose token sequences that are then verified by the larger model in parallel. Each approach presents different trade-offs between compression ratio, task performance degradation, and implementation complexity. Hardware-aware neural architecture search (NAS) has emerged as a promising direction to co-design models and hardware for optimal efficiency.`,
  },
  {
    label: 'News Article',
    icon: '📰',
    text: `The global electric vehicle (EV) market continued its rapid expansion in 2024, with sales surpassing 14 million units worldwide—a 35% increase from the previous year. China maintained its dominance, accounting for approximately 60% of global EV sales, driven by aggressive government subsidies, an extensive charging infrastructure network, and intense competition among domestic manufacturers. In Europe, stricter emissions regulations pushed automakers to accelerate electrification timelines, with EVs now representing nearly 25% of new car sales in markets like Norway and the Netherlands. The United States saw more modest growth of 18%, hampered by higher vehicle prices and uneven charging infrastructure outside major metropolitan areas. Battery technology improvements played a pivotal role, with energy density increasing by 12% year-over-year and average battery pack costs falling below $100 per kWh for the first time—a milestone long considered a threshold for price parity with internal combustion engines.`,
  },
]

function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" opacity="0.2"/>
      <path d="M12 2a10 10 0 0110 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
        style={{ animation: 'spin 0.75s linear infinite', transformOrigin: 'center' }}/>
    </svg>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={copy}
      style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '7px 14px', borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border)',
        background: copied ? 'rgba(34,197,94,0.1)' : 'var(--surface2)',
        color: copied ? '#22c55e' : 'var(--text-muted)',
        fontSize: '12px', fontWeight: 500,
        transition: 'all 0.18s',
      }}
    >
      {copied ? (
        <><svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 7l3 3 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg> Copied!</>
      ) : (
        <><svg width="13" height="13" viewBox="0 0 13 13" fill="none"><rect x="1" y="3" width="7" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M4 3V2a1 1 0 011-1h5a1 1 0 011 1v7a1 1 0 01-1 1H9" stroke="currentColor" strokeWidth="1.3"/></svg> Copy</>
      )}
    </button>
  )
}

export default function Summarizer() {
  const [text, setText] = useState('')
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [stats, setStats] = useState<{ input: number; output: number; compression: number } | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0
  const charCount = text.length
  const summaryWordCount = summary.trim() ? summary.trim().split(/\s+/).length : 0

  const summarize = async () => {
    if (!text.trim() || loading) return
    setLoading(true)
    setSummary('')
    setError('')
    setStats(null)

    try {
      const res = await fetch(`${API_BASE}/api/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error((err as { detail?: string }).detail || `Server error: HTTP ${res.status}`)
      }

      const data = await res.json() as { summary: string; input_tokens: number; output_tokens: number }
      setSummary(data.summary)
      setStats({
        input: data.input_tokens,
        output: data.output_tokens,
        compression: Math.round((1 - summaryWordCount / wordCount) * 100),
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const loadExample = (exampleText: string) => {
    setText(exampleText)
    textareaRef.current?.focus()
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '28px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>

        {/* Example loaders */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, marginRight: '4px' }}>Try an example:</span>
          {EXAMPLES.map(ex => (
            <button
              key={ex.label}
              onClick={() => loadExample(ex.text)}
              style={{
                padding: '5px 12px', borderRadius: '20px',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text-muted)', fontSize: '12px',
                display: 'flex', alignItems: 'center', gap: '5px',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent)'
                ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--accent2)'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'
                ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)'
              }}
            >
              {ex.icon} {ex.label}
            </button>
          ))}
        </div>

        {/* Two-column layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', alignItems: 'start' }}>
          {/* Input column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Input Text</span>
                <span style={{
                  padding: '2px 8px', borderRadius: '10px',
                  background: 'var(--surface2)', border: '1px solid var(--border)',
                  fontSize: '11px', color: 'var(--text-muted)',
                }}>Paste or type</span>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-faint)', display: 'flex', gap: '12px' }}>
                <span>{wordCount.toLocaleString()} words</span>
                <span>{charCount.toLocaleString()} chars</span>
              </div>
            </div>

            <textarea
              ref={textareaRef}
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Paste any text here — articles, research papers, reports, meeting notes, legal documents…"
              style={{
                minHeight: '380px',
                padding: '18px',
                borderRadius: 'var(--radius)',
                border: '1.5px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text)',
                fontSize: '14px', lineHeight: 1.7,
                resize: 'vertical', outline: 'none',
                transition: 'border-color 0.18s',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--accent)' }}
              onBlur={e => { e.target.style.borderColor = 'var(--border)' }}
            />

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={summarize}
                disabled={!text.trim() || loading}
                style={{
                  flex: 1, padding: '13px 24px',
                  borderRadius: 'var(--radius)',
                  border: 'none',
                  background: text.trim() && !loading
                    ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                    : 'var(--surface2)',
                  color: text.trim() && !loading ? '#fff' : 'var(--text-faint)',
                  fontWeight: 700, fontSize: '14px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  transition: 'all 0.18s',
                  boxShadow: text.trim() && !loading ? '0 4px 14px rgba(99,102,241,0.35)' : 'none',
                  cursor: text.trim() && !loading ? 'pointer' : 'not-allowed',
                }}
              >
                {loading ? <><Spinner size={16} /> Summarizing…</> : <>✨ Summarize</>}
              </button>

              {text && (
                <button
                  onClick={() => { setText(''); setSummary(''); setStats(null); setError('') }}
                  style={{
                    padding: '13px 16px', borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)',
                    background: 'transparent', color: 'var(--text-muted)',
                    fontSize: '13px', transition: 'all 0.15s',
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Output column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Summary</span>
                {summary && (
                  <span style={{
                    padding: '2px 8px', borderRadius: '10px',
                    background: 'rgba(99,102,241,0.12)',
                    border: '1px solid rgba(99,102,241,0.25)',
                    fontSize: '11px', color: 'var(--accent2)',
                  }}>
                    {summaryWordCount} words
                  </span>
                )}
              </div>
              {stats && (
                <div style={{ fontSize: '11px', color: 'var(--text-faint)', display: 'flex', gap: '10px' }}>
                  <span>{stats.input.toLocaleString()} → {stats.output.toLocaleString()} tokens</span>
                </div>
              )}
            </div>

            <div style={{
              minHeight: '380px',
              padding: '18px',
              borderRadius: 'var(--radius)',
              border: '1.5px solid var(--border)',
              background: 'var(--surface)',
              fontSize: '14px', lineHeight: 1.75,
              overflowY: 'auto',
              position: 'relative',
              display: 'flex', flexDirection: 'column',
            }}>
              {loading && (
                <div style={{
                  flex: 1, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: '16px',
                  color: 'var(--text-muted)',
                }}>
                  <div style={{ position: 'relative' }}>
                    <Spinner size={40} />
                    <div style={{
                      position: 'absolute', inset: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)', animation: 'glow 1.5s ease infinite' }} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: '4px' }}>Analyzing text…</div>
                    <div style={{ fontSize: '12px' }}>Claude is reading and identifying key insights</div>
                  </div>
                  {/* Skeleton lines */}
                  {[80, 95, 70, 88, 60].map((w, i) => (
                    <div key={i} style={{
                      width: `${w}%`, height: '13px', borderRadius: '4px',
                      background: `linear-gradient(90deg, var(--surface2) 25%, var(--surface3) 50%, var(--surface2) 75%)`,
                      backgroundSize: '200% 100%',
                      animation: `shimmer 1.5s ${i * 0.1}s infinite`,
                    }} />
                  ))}
                </div>
              )}

              {!loading && error && (
                <div style={{
                  flex: 1, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: '12px',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '32px' }}>⚠️</div>
                  <div style={{ fontWeight: 600, color: 'var(--rose)', fontSize: '15px' }}>Something went wrong</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '320px', lineHeight: 1.6 }}>{error}</div>
                </div>
              )}

              {!loading && !error && summary && (
                <div style={{ color: 'var(--text)', whiteSpace: 'pre-wrap', flex: 1 }}>{summary}</div>
              )}

              {!loading && !error && !summary && (
                <div style={{
                  flex: 1, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: '12px',
                  color: 'var(--text-faint)',
                }}>
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <rect x="8" y="10" width="32" height="4" rx="2" fill="currentColor" opacity="0.3"/>
                    <rect x="8" y="20" width="24" height="4" rx="2" fill="currentColor" opacity="0.2"/>
                    <rect x="8" y="30" width="28" height="4" rx="2" fill="currentColor" opacity="0.15"/>
                    <rect x="8" y="40" width="20" height="4" rx="2" fill="currentColor" opacity="0.1"/>
                  </svg>
                  <div style={{ fontSize: '14px', textAlign: 'center' }}>
                    Your summary will appear here.<br />
                    <span style={{ fontSize: '12px' }}>Paste text on the left and click Summarize.</span>
                  </div>
                </div>
              )}
            </div>

            {summary && !loading && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <CopyButton text={summary} />
                {stats && wordCount > 0 && summaryWordCount > 0 && (
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: 'auto', display: 'flex', gap: '14px' }}>
                    <span>
                      <span style={{ color: 'var(--accent2)', fontWeight: 600 }}>{wordCount}</span> → <span style={{ color: '#22c55e', fontWeight: 600 }}>{summaryWordCount}</span> words
                    </span>
                    <span style={{ color: 'var(--text-faint)' }}>
                      ~{Math.round((1 - summaryWordCount / wordCount) * 100)}% reduced
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom feature strip */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '12px', paddingTop: '8px',
          borderTop: '1px solid var(--border)',
        }}>
          {[
            { icon: '🌐', title: 'Any Language', desc: 'Summarizes content in 50+ languages' },
            { icon: '📏', title: 'Any Length', desc: 'From tweets to 100K-word documents' },
            { icon: '🎯', title: 'Key Points', desc: 'Identifies the most important insights' },
            { icon: '🔒', title: 'Private', desc: 'Text processed securely via Anthropic API' },
          ].map(f => (
            <div key={f.title} style={{
              padding: '14px 16px',
              borderRadius: 'var(--radius)',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              display: 'flex', flexDirection: 'column', gap: '5px',
            }}>
              <span style={{ fontSize: '18px' }}>{f.icon}</span>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)' }}>{f.title}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
