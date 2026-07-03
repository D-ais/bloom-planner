import { useState } from 'react'
import { Plus, Sparkles, Check } from 'lucide-react'
import { colorFor } from '../lib/colors'
import { addDays, todayStr } from '../lib/dates'
import { askGoalPlan, AiError } from '../lib/ai'

function matchGroup(groups, hint) {
  if (!hint) return groups[0]
  const lower = hint.toLowerCase()
  return groups.find((g) => g.name.toLowerCase() === lower) || groups.find((g) => g.name.toLowerCase().includes(lower)) || groups[0]
}

export default function GoalsView({ goals, groups, stats, apiKey, profile, onOpenGoal, onAddGoal, onCreateTasksFromPlan }) {
  const [planFor, setPlanFor] = useState(null) // goalId
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function requestPlan(goal) {
    setPlanFor(goal.id)
    setPlan(null)
    setError('')
    setLoading(true)
    try {
      const result = await askGoalPlan({ apiKey, goal, groups, profile })
      const steps = (result.tasks || []).map((s, i) => ({
        id: `step-${i}`,
        title: s.title,
        priority: ['low', 'medium', 'high'].includes(s.priority) ? s.priority : 'medium',
        deadline: addDays(todayStr(), Number(s.daysFromToday) || 0),
        groupId: matchGroup(groups, s.groupHint)?.id,
        selected: true,
      }))
      setPlan({ steps, advice: result.advice })
    } catch (e) {
      setError(e instanceof AiError ? e.message : 'Something went wrong asking Claude. Try again.')
    } finally {
      setLoading(false)
    }
  }

  function toggleStep(stepId) {
    setPlan((p) => ({ ...p, steps: p.steps.map((s) => (s.id === stepId ? { ...s, selected: !s.selected } : s)) }))
  }

  function addSelected(goalId) {
    const selected = plan.steps.filter((s) => s.selected)
    onCreateTasksFromPlan(goalId, selected)
    setPlanFor(null)
    setPlan(null)
  }

  return (
    <div>
      <h2>Goals</h2>

      {goals.length === 0 && <div className="empty-state">No goals yet. Add one to get an AI-built plan.</div>}

      {goals.map((goal) => {
        const gp = stats.goalProgress.find((g) => g.goalId === goal.id) || { progress: 0, total: 0, completed: 0 }
        const group = groups.find((g) => g.id === goal.groupId)
        const color = group ? colorFor(group.colorId) : null
        return (
          <div key={goal.id} className="goal-card">
            <div className="row" onClick={() => onOpenGoal(goal)} style={{ cursor: 'pointer' }}>
              <strong style={{ fontSize: 14 }}>{goal.title}</strong>
              {color && (
                <span className="pill" style={{ background: color.bg, color: color.text }}>
                  {group.name}
                </span>
              )}
            </div>
            {goal.targetDate && (
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>Target: {goal.targetDate}</div>
            )}
            <div className="goal-progress-track">
              <div className="goal-progress-fill" style={{ width: `${gp.progress}%` }} />
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
              {gp.completed}/{gp.total} tasks complete ({gp.progress}%)
            </div>

            {planFor !== goal.id && (
              <button className="link-btn" onClick={() => requestPlan(goal)}>
                <Sparkles size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Ask AI to build a plan
              </button>
            )}

            {planFor === goal.id && (
              <div style={{ marginTop: 10 }}>
                {loading && (
                  <div className="row" style={{ justifyContent: 'center', padding: 12 }}>
                    <div className="spinner" />
                  </div>
                )}
                {error && <div className="notice warn">{error}</div>}
                {plan && (
                  <>
                    {plan.advice && <div className="notice">{plan.advice}</div>}
                    {plan.steps.map((s) => (
                      <div key={s.id} className="plan-step" onClick={() => toggleStep(s.id)} style={{ cursor: 'pointer' }}>
                        <div className={`task-checkbox${s.selected ? ' checked' : ''}`} style={{ '--card-accent': 'var(--accent)' }}>
                          {s.selected && <Check size={13} color="#fff" strokeWidth={3} />}
                        </div>
                        <div>
                          <div style={{ fontSize: 13.5 }}>{s.title}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                            {s.priority} priority &middot; due {s.deadline}
                          </div>
                        </div>
                      </div>
                    ))}
                    <button className="btn-primary" onClick={() => addSelected(goal.id)}>
                      Add selected steps as tasks
                    </button>
                  </>
                )}
                <button className="btn-secondary" onClick={() => { setPlanFor(null); setPlan(null) }}>
                  Close
                </button>
              </div>
            )}
          </div>
        )
      })}

      <button className="fab" onClick={onAddGoal} aria-label="Add goal">
        <Plus size={24} />
      </button>
    </div>
  )
}
