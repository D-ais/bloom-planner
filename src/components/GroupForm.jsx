import { useState } from 'react'
import { PALETTE, PALETTE_IDS } from '../lib/colors'

export default function GroupForm({ onSave, onClose }) {
  const [name, setName] = useState('')
  const [colorId, setColorId] = useState(PALETTE_IDS[0])

  const canSave = name.trim().length > 0

  return (
    <div>
      <h2>New life area</h2>

      <div className="field">
        <label>Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Fitness" autoFocus />
      </div>

      <div className="field">
        <label>Color</label>
        <div className="priority-picker">
          {PALETTE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={`color-swatch${colorId === id ? ' selected' : ''}`}
              style={{ background: PALETTE[id].accent }}
              onClick={() => setColorId(id)}
              title={PALETTE[id].name}
            />
          ))}
        </div>
      </div>

      <button
        className="btn-primary"
        disabled={!canSave}
        onClick={() => canSave && onSave({ name: name.trim(), colorId })}
      >
        Add area
      </button>
      <button className="btn-secondary" onClick={onClose}>
        Cancel
      </button>
    </div>
  )
}
