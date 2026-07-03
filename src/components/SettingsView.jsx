import { useState } from 'react'
import { Plus, Trash2, Download } from 'lucide-react'
import { colorFor } from '../lib/colors'
import { downloadIcs } from '../lib/ics'

export default function SettingsView({
  groups,
  tasks,
  profile,
  apiKey,
  onAddGroup,
  onDeleteGroup,
  onProfileChange,
  onApiKeyChange,
  onExportBackup,
  onReset,
}) {
  const [confirmingReset, setConfirmingReset] = useState(false)

  return (
    <div>
      <h2>Settings</h2>

      <div className="section-label">Life areas</div>
      {groups.map((g) => {
        const c = colorFor(g.colorId)
        return (
          <div key={g.id} className="settings-group-row">
            <span className="dot" style={{ background: c.accent }} />
            <span className="name">{g.name}</span>
            <button className="icon-btn" onClick={() => onDeleteGroup(g.id)} aria-label={`Delete ${g.name}`}>
              <Trash2 size={16} />
            </button>
          </div>
        )
      })}
      <button className="link-btn" onClick={onAddGroup}>
        <Plus size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
        Add life area
      </button>

      <div className="section-label">About you</div>
      <div className="field">
        <textarea
          value={profile}
          onChange={(e) => onProfileChange(e.target.value)}
          placeholder="Work style, habits, what motivates you — used to personalize AI advice."
        />
      </div>

      <div className="section-label">AI coach</div>
      <div className="notice">
        Bloom calls the Anthropic API directly from your browser using your own key. The key is stored only in
        this browser's local storage and is sent only to api.anthropic.com — never to any other server. Don't use
        this on a shared or public computer, and prefer a key with a spending limit.
      </div>
      <div className="field">
        <label>Anthropic API key</label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => onApiKeyChange(e.target.value)}
          placeholder="sk-ant-..."
        />
      </div>

      <div className="section-label">Data</div>
      <button className="btn-secondary" onClick={() => downloadIcs(tasks)}>
        <Download size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
        Export calendar (.ics)
      </button>
      <button className="btn-secondary" onClick={onExportBackup}>
        <Download size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
        Export full backup (.json)
      </button>

      {!confirmingReset ? (
        <button className="btn-secondary btn-danger" onClick={() => setConfirmingReset(true)}>
          Reset all data
        </button>
      ) : (
        <div className="notice warn">
          This deletes every area, task, and goal permanently.
          <div className="row" style={{ marginTop: 10, gap: 8 }}>
            <button className="btn-secondary" onClick={() => setConfirmingReset(false)}>
              Cancel
            </button>
            <button
              className="btn-secondary btn-danger"
              onClick={() => {
                setConfirmingReset(false)
                onReset()
              }}
            >
              Yes, reset
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
