import { Check } from 'lucide-react'
import { colorFor } from '../lib/colors'
import { formatShort, isOverdue } from '../lib/dates'

const PRIORITY_DOTS = { low: 1, medium: 2, high: 3 }

export default function TaskItem({ task, group, onToggle, onClick }) {
  const color = colorFor(group?.colorId)
  const dots = PRIORITY_DOTS[task.priority] || 1
  const overdue = isOverdue(task)

  return (
    <div
      className="task-card"
      style={{ '--card-accent': color.accent }}
      onClick={() => onClick(task)}
    >
      <div
        className={`task-checkbox${task.completed ? ' checked' : ''}`}
        onClick={(e) => {
          e.stopPropagation()
          onToggle(task)
        }}
      >
        {task.completed && <Check size={13} color="#fff" strokeWidth={3} />}
      </div>
      <div className="task-body">
        <div className={`task-title${task.completed ? ' completed' : ''}${task.priority === 'high' ? ' high' : ''}`}>
          {task.title}
        </div>
        <div className="task-meta">
          <span className="priority-dots">
            {[0, 1, 2].map((i) => (
              <span key={i} className={i < dots ? 'filled' : ''} />
            ))}
          </span>
          {group && (
            <span className="pill" style={{ background: color.bg, color: color.text }}>
              {group.name}
            </span>
          )}
          {task.deadline && (
            <span style={{ color: overdue ? 'var(--warning-text)' : undefined }}>
              {formatShort(task.deadline)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
