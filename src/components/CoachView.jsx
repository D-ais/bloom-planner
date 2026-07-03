import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { askDailyAdvice, askOnTrack, askSummary, askChat, AiError } from '../lib/ai'

const MAX_HISTORY = 30

export default function CoachView({ stats, todayTasks, activeGoals, profile, apiKey, history, onAppendHistory }) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const logRef = useRef(null)

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
  }, [history, loading])

  function append(entries) {
    const next = [...history, ...entries].slice(-MAX_HISTORY)
    onAppendHistory(next)
  }

  async function runQuickAction(label, fn) {
    setError('')
    setLoading(true)
    append([{ role: 'user', content: label }])
    try {
      const text = await fn()
      append([{ role: 'assistant', content: text }])
    } catch (e) {
      setError(e instanceof AiError ? e.message : 'Something went wrong reaching Claude. Try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSend() {
    const message = input.trim()
    if (!message || loading) return
    setInput('')
    setError('')
    setLoading(true)
    append([{ role: 'user', content: message }])
    try {
      const text = await askChat({ apiKey, history, message, stats, profile })
      append([{ role: 'assistant', content: text }])
    } catch (e) {
      setError(e instanceof AiError ? e.message : 'Something went wrong reaching Claude. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2>Coach</h2>

      {!apiKey && (
        <div className="notice warn">
          Add your Anthropic API key in Settings to use the AI coach.
        </div>
      )}

      <div className="coach-actions">
        <button
          className="coach-action-btn"
          disabled={loading}
          onClick={() => runQuickAction("Today's advice", () => askDailyAdvice({ apiKey, stats, todayTasks, activeGoals, profile }))}
        >
          Today's advice
        </button>
        <button
          className="coach-action-btn"
          disabled={loading}
          onClick={() => runQuickAction('Am I on track?', () => askOnTrack({ apiKey, stats, profile }))}
        >
          Am I on track?
        </button>
        <button
          className="coach-action-btn"
          disabled={loading}
          onClick={() => runQuickAction('Weekly summary', () => askSummary({ apiKey, period: 'weekly', stats, profile }))}
        >
          Weekly summary
        </button>
        <button
          className="coach-action-btn"
          disabled={loading}
          onClick={() => runQuickAction('Monthly summary', () => askSummary({ apiKey, period: 'monthly', stats, profile }))}
        >
          Monthly summary
        </button>
        <button
          className="coach-action-btn"
          disabled={loading}
          onClick={() => runQuickAction('Annual summary', () => askSummary({ apiKey, period: 'annual', stats, profile }))}
        >
          Annual summary
        </button>
      </div>

      {error && <div className="notice warn">{error}</div>}

      <div className="chat-log" ref={logRef} style={{ flex: 1, overflowY: 'auto' }}>
        {history.length === 0 && !loading && (
          <div className="empty-state">Ask a quick question below, or use one of the actions above.</div>
        )}
        {history.map((h, i) => (
          <div key={i} className={`chat-bubble ${h.role}`}>
            {h.content}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble assistant">
            <div className="spinner" />
          </div>
        )}
      </div>

      <div className="chat-input-row">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask the coach anything..."
        />
        <button className="chat-send" onClick={handleSend} disabled={loading} aria-label="Send">
          <Send size={17} />
        </button>
      </div>
    </div>
  )
}
