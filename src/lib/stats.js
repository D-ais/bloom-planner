import { isOverdue, currentStreak, todayStr } from './dates'

export function computeStats(tasks, goals, groups) {
  const total = tasks.length
  const completed = tasks.filter((t) => t.completed).length
  const overdue = tasks.filter((t) => isOverdue(t)).length

  const byArea = groups.map((g) => {
    const groupTasks = tasks.filter((t) => t.groupId === g.id)
    const groupCompleted = groupTasks.filter((t) => t.completed).length
    return {
      groupId: g.id,
      name: g.name,
      total: groupTasks.length,
      completed: groupCompleted,
      rate: groupTasks.length ? Math.round((groupCompleted / groupTasks.length) * 100) : null,
    }
  })

  const highPriority = tasks.filter((t) => t.priority === 'high')
  const highPriorityRate = highPriority.length
    ? Math.round((highPriority.filter((t) => t.completed).length / highPriority.length) * 100)
    : null

  const goalProgress = goals.map((g) => {
    const linked = tasks.filter((t) => t.goalId === g.id)
    const done = linked.filter((t) => t.completed).length
    return {
      goalId: g.id,
      title: g.title,
      total: linked.length,
      completed: done,
      progress: linked.length ? Math.round((done / linked.length) * 100) : 0,
    }
  })

  return {
    date: todayStr(),
    total,
    completed,
    overdue,
    completionRate: total ? Math.round((completed / total) * 100) : null,
    byArea,
    highPriorityRate,
    streak: currentStreak(tasks),
    goalProgress,
  }
}

export function todaysTasks(tasks, dayStr) {
  return tasks.filter((t) => {
    const start = t.start ? t.start.slice(0, 10) : null
    const deadline = t.deadline ? t.deadline.slice(0, 10) : null
    if (start && deadline) return dayStr >= start && dayStr <= deadline
    if (start) return dayStr === start
    if (deadline) return dayStr === deadline
    return false
  })
}
