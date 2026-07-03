import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { colorFor } from '../lib/colors'

const PRIORITIES = ['low', 'medium', 'high']

export default function TaskForm({ task, groups, goals, onSave, onDelete, onClose }) {
  const [title, setTitle] = useState(task?.title || '')
  const [notes, setNotes] = useState(task?.notes || '')
  const [groupId, setGroupId] = useState(task?.groupId || groups[0]?.id || '')
  const [priority, setPriority] = useState(task?.priority || 'medium')
  const [start, setStart] = useState(task?.start || '')
  const [deadline, setDeadline] = useState(task?.deadline || '')
  const [goalId, setGoalId] = useState(task?.goalId || '')

  const canSave = title.trim().length > 0

  function handleSave() {
    if (!canSave) return
    onSave({
      title: title.trim(),
      notes: notes.trim(),
      groupId,
      priority,
      start: start || undefined,
      deadline: deadline || undefined,
      goalId: goalId || undefined,
    })
  }

  return (
    <div>
      <h2>{task ? 'Edit task' : 'New task'}</h2>

      <div className="field">
        <label>Title</label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" autoFocus />
      </div>

      <div className="field">
        <label>Notes</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional details" />
      </div>

      <div className="field">
        <label>Life area</label>
        <div className="group-picker">
          {groups.map((g) => {
            const c = colorFor(g.colorId)
            const selected = groupId === g.id
            return (
              <button
                key={g.id}
                type="button"
                className={`chip${selected ? ' selected' : ''}`}
                style={selected ? { background: c.bg, borderColor: c.accent, color: c.text } : {}}
                onClick={() => setGroupId(g.id)}
              >
                {g.name}
              </button>
            )
          })}
        </div>
      </div>

      <div className="field">
        <label>Priority</label>
        <div className="priority-picker">
          {PRIORITIES.map((p) => (
            <button
              key={p}
              type="button"
              className={`chip${priority === p ? ' selected' : ''}`}
              onClick={() => setPriority(p)}
            >
              {p[0].toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Start</label>
        <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
      </div>

      <div className="field">
        <label>Deadline</label>
        <input type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </div>

      {goals.length > 0 && (
        <div className="field">
          <label>Linked goal</label>
          <select value={goalId} onChange={(e) => setGoalId(e.target.value)}>
            <option value="">None</option>
            {goals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <button className="btn-primary" disabled={!canSave} onClick={handleSave}>
        {task ? 'Save changes' : 'Add task'}
      </button>

      {task && (
        <button className="btn-secondary btn-danger" onClick={() => onDelete(task.id)}>
          <Trash2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Delete task
        </button>
      )}
      <button className="btn-secondary" onClick={onClose}>
        Cancel
      </button>
    </div>
  )
}
