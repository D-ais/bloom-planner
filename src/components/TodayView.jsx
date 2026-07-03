import { Plus } from 'lucide-react'
import TaskItem from './TaskItem'
import { isOverdue, isSomeday, todayStr } from '../lib/dates'
import { todaysTasks } from '../lib/stats'

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 }

function sortTasks(list) {
  return [...list].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    const pr = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
    if (pr !== 0) return pr
    return (a.start || a.deadline || '').localeCompare(b.start || b.deadline || '')
  })
}

export default function TodayView({ tasks, groups, onToggleTask, onOpenTask, onAddTask }) {
  const groupById = Object.fromEntries(groups.map((g) => [g.id, g]))
  const overdue = sortTasks(tasks.filter((t) => isOverdue(t)))
  const today = sortTasks(todaysTasks(tasks, todayStr()).filter((t) => !isOverdue(t)))
  const someday = sortTasks(tasks.filter((t) => isSomeday(t)))

  return (
    <div>
      <h2>Today</h2>

      {overdue.length > 0 && (
        <>
          <div className="banner-overdue">
            {overdue.length} overdue task{overdue.length > 1 ? 's' : ''} need attention
          </div>
          {overdue.map((t) => (
            <TaskItem key={t.id} task={t} group={groupById[t.groupId]} onToggle={onToggleTask} onClick={onOpenTask} />
          ))}
        </>
      )}

      {today.length === 0 ? (
        <div className="empty-state">Nothing scheduled for today. Enjoy the calm, or add a task.</div>
      ) : (
        today.map((t) => (
          <TaskItem key={t.id} task={t} group={groupById[t.groupId]} onToggle={onToggleTask} onClick={onOpenTask} />
        ))
      )}

      {someday.length > 0 && (
        <>
          <div className="section-label">Someday</div>
          {someday.map((t) => (
            <TaskItem key={t.id} task={t} group={groupById[t.groupId]} onToggle={onToggleTask} onClick={onOpenTask} />
          ))}
        </>
      )}

      <button className="fab" onClick={onAddTask} aria-label="Add task">
        <Plus size={24} />
      </button>
    </div>
  )
}
