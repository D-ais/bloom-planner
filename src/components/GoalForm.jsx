import { useState } from 'react'
import { Trash2 } from 'lucide-react'

export default function GoalForm({ goal, groups, onSave, onDelete, onClose }) {
  const [title, setTitle] = useState(goal?.title || '')
  const [description, setDescription] = useState(goal?.description || '')
  const [targetDate, setTargetDate] = useState(goal?.targetDate || '')
  const [groupId, setGroupId] = useState(goal?.groupId || '')

  const canSave = title.trim().length > 0

  function handleSave() {
    if (!canSave) return
    onSave({
      title: title.trim(),
      description: description.trim(),
      targetDate: targetDate || undefined,
      groupId: groupId || undefined,
    })
  }

  return (
    <div>
      <h2>{goal ? 'Edit goal' : 'New goal'}</h2>

      <div className="field">
        <label>Title</label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What do you want to achieve?" autoFocus />
      </div>

      <div className="field">
        <label>Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional details" />
      </div>

      <div className="field">
        <label>Target date</label>
        <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
      </div>

      <div className="field">
        <label>Life area</label>
        <select value={groupId} onChange={(e) => setGroupId(e.target.value)}>
          <option value="">None</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      <button className="btn-primary" disabled={!canSave} onClick={handleSave}>
        {goal ? 'Save changes' : 'Add goal'}
      </button>

      {goal && (
        <button className="btn-secondary btn-danger" onClick={() => onDelete(goal.id)}>
          <Trash2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Delete goal
        </button>
      )}
      <button className="btn-secondary" onClick={onClose}>
        Cancel
      </button>
    </div>
  )
}
