import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import TaskItem from './TaskItem'
import { monthGrid, monthLabel, taskOccursOn, todayStr, formatDayLabel } from '../lib/dates'
import { colorFor } from '../lib/colors'

export default function CalendarView({ tasks, groups, onOpenTask, onAddTask, onToggleTask }) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selectedDay, setSelectedDay] = useState(todayStr())

  const groupById = Object.fromEntries(groups.map((g) => [g.id, g]))
  const days = useMemo(() => monthGrid(year, month), [year, month])

  const dayDots = useMemo(() => {
    const map = {}
    days.forEach(({ dayStr }) => {
      const groupIds = new Set()
      tasks.forEach((t) => {
        if (taskOccursOn(t, dayStr)) groupIds.add(t.groupId)
      })
      map[dayStr] = [...groupIds].slice(0, 4)
    })
    return map
  }, [days, tasks])

  const agenda = tasks.filter((t) => taskOccursOn(t, selectedDay))

  function shiftMonth(delta) {
    let m = month + delta
    let y = year
    if (m < 0) { m = 11; y -= 1 }
    if (m > 11) { m = 0; y += 1 }
    setMonth(m)
    setYear(y)
  }

  return (
    <div>
      <div className="month-nav">
        <button className="icon-btn" onClick={() => shiftMonth(-1)} aria-label="Previous month">
          <ChevronLeft size={20} />
        </button>
        <h2>{monthLabel(year, month)}</h2>
        <button className="icon-btn" onClick={() => shiftMonth(1)} aria-label="Next month">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="calendar-grid">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
          <div key={d} className="calendar-dow">{d}</div>
        ))}
        {days.map(({ dayStr, inMonth }) => (
          <div
            key={dayStr}
            className={`calendar-day${inMonth ? '' : ' out-month'}${dayStr === todayStr() ? ' today' : ''}${
              dayStr === selectedDay ? ' selected' : ''
            }`}
            onClick={() => setSelectedDay(dayStr)}
          >
            <span>{Number(dayStr.slice(8, 10))}</span>
            <span className="calendar-dots">
              {dayDots[dayStr].map((gid) => (
                <span key={gid} style={{ background: colorFor(groupById[gid]?.colorId).accent }} />
              ))}
            </span>
          </div>
        ))}
      </div>

      <div className="section-label">{formatDayLabel(selectedDay)}</div>
      {agenda.length === 0 ? (
        <div className="empty-state">No tasks on this day.</div>
      ) : (
        agenda.map((t) => (
          <TaskItem key={t.id} task={t} group={groupById[t.groupId]} onToggle={onToggleTask} onClick={onOpenTask} />
        ))
      )}

      <button className="fab" onClick={() => onAddTask(selectedDay)} aria-label="Add task">
        <Plus size={24} />
      </button>
    </div>
  )
}
