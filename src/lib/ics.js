import { datePart, timePart } from './dates'

function icsDate(value) {
  const d = datePart(value)
  const t = timePart(value)
  const [y, m, day] = d.split('-')
  if (t) {
    const [hh, mm] = t.split(':')
    return `${y}${m}${day}T${hh}${mm}00`
  }
  return `${y}${m}${day}`
}

function escapeText(str = '') {
  return str.replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n')
}

export function tasksToIcs(tasks) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bloom Planner//EN']
  tasks
    .filter((t) => t.start || t.deadline)
    .forEach((t) => {
      const dt = t.start || t.deadline
      const hasTime = !!timePart(dt)
      lines.push('BEGIN:VEVENT')
      lines.push(`UID:${t.id}@bloom-planner`)
      lines.push(`SUMMARY:${escapeText(t.title)}`)
      if (t.notes) lines.push(`DESCRIPTION:${escapeText(t.notes)}`)
      if (hasTime) {
        lines.push(`DTSTART:${icsDate(dt)}`)
      } else {
        lines.push(`DTSTART;VALUE=DATE:${icsDate(dt)}`)
      }
      lines.push('END:VEVENT')
    })
  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export function downloadIcs(tasks) {
  const content = tasksToIcs(tasks)
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'bloom-calendar.ics'
  a.click()
  URL.revokeObjectURL(url)
}

export function googleCalendarUrl(task) {
  const dt = task.start || task.deadline
  const hasTime = !!timePart(dt)
  const d = datePart(dt)
  const [y, m, day] = d.split('-')
  let dates
  if (hasTime) {
    const start = icsDate(dt)
    const end = icsDate(dt) // 1-hour default handled by Google if same; use +1h below
    const startDate = new Date(`${d}T${timePart(dt)}:00`)
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000)
    const fmt = (dd) =>
      `${dd.getFullYear()}${String(dd.getMonth() + 1).padStart(2, '0')}${String(dd.getDate()).padStart(2, '0')}T${String(
        dd.getHours()
      ).padStart(2, '0')}${String(dd.getMinutes()).padStart(2, '0')}00`
    dates = `${fmt(startDate)}/${fmt(endDate)}`
  } else {
    const nextDay = new Date(Number(y), Number(m) - 1, Number(day) + 1)
    const fmt = (dd) => `${dd.getFullYear()}${String(dd.getMonth() + 1).padStart(2, '0')}${String(dd.getDate()).padStart(2, '0')}`
    dates = `${y}${m}${day}/${fmt(nextDay)}`
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: task.title,
    dates,
    details: task.notes || '',
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}
