export function todayStr() {
  return toDateStr(new Date())
}

export function toDateStr(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// Accepts "YYYY-MM-DD" or "YYYY-MM-DDTHH:MM", returns just the date part.
export function datePart(value) {
  if (!value) return null
  return value.slice(0, 10)
}

export function timePart(value) {
  if (!value || value.length <= 10) return null
  return value.slice(11, 16)
}

export function isOverdue(task) {
  if (!task.deadline || task.completed) return false
  const d = datePart(task.deadline)
  return d < todayStr()
}

// Does this task appear on the given day (YYYY-MM-DD)?
export function taskOccursOn(task, dayStr) {
  const start = datePart(task.start)
  const deadline = datePart(task.deadline)
  if (!start && !deadline) return false
  if (start && deadline) return dayStr >= start && dayStr <= deadline
  if (start) return dayStr === start
  return dayStr === deadline
}

export function isSomeday(task) {
  return !task.start && !task.deadline
}

export function formatDayLabel(dayStr) {
  const [y, m, d] = dayStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

export function formatShort(value) {
  if (!value) return ''
  const d = datePart(value)
  const [y, m, day] = d.split('-').map(Number)
  const date = new Date(y, m - 1, day)
  const label = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  const t = timePart(value)
  return t ? `${label}, ${t}` : label
}

export function monthLabel(year, month) {
  return new Date(year, month, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

// Returns array of { dayStr, inMonth } covering a full 6-week grid, Monday-first.
export function monthGrid(year, month) {
  const first = new Date(year, month, 1)
  const startOffset = (first.getDay() + 6) % 7 // Monday = 0
  const gridStart = new Date(year, month, 1 - startOffset)
  const days = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart)
    d.setDate(gridStart.getDate() + i)
    days.push({ dayStr: toDateStr(d), inMonth: d.getMonth() === month, dateObj: d })
  }
  return days
}

export function addDays(dayStr, n) {
  const [y, m, d] = dayStr.split('-').map(Number)
  const date = new Date(y, m - 1, d + n)
  return toDateStr(date)
}

export function currentStreak(tasks) {
  const completedDays = new Set(
    tasks
      .filter((t) => t.completed && t.completedAt)
      .map((t) => datePart(t.completedAt))
  )
  let streak = 0
  let cursor = todayStr()
  while (completedDays.has(cursor)) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}
