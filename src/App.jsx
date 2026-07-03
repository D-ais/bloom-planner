import { useEffect, useState } from 'react'
import { Settings as SettingsIcon, ChevronLeft } from 'lucide-react'
import BottomNav from './components/BottomNav'
import Sheet from './components/Sheet'
import TaskForm from './components/TaskForm'
import GoalForm from './components/GoalForm'
import GroupForm from './components/GroupForm'
import TodayView from './components/TodayView'
import CalendarView from './components/CalendarView'
import GoalsView from './components/GoalsView'
import CoachView from './components/CoachView'
import SettingsView from './components/SettingsView'
import { loadJSON, saveJSON, KEYS } from './lib/storage'
import { makeId } from './lib/id'
import { DEFAULT_GROUPS } from './lib/colors'
import { computeStats, todaysTasks } from './lib/stats'
import { todayStr } from './lib/dates'

export default function App() {
  const [groups, setGroups] = useState(() => loadJSON(KEYS.groups, DEFAULT_GROUPS))
  const [tasks, setTasks] = useState(() => loadJSON(KEYS.tasks, []))
  const [goals, setGoals] = useState(() => loadJSON(KEYS.goals, []))
  const [coach, setCoach] = useState(() => loadJSON(KEYS.coach, { profile: '', history: [] }))
  const [settings, setSettings] = useState(() => loadJSON(KEYS.settings, { apiKey: '' }))

  const [tab, setTab] = useState('today')
  const [showSettings, setShowSettings] = useState(false)
  const [sheet, setSheet] = useState(null)

  useEffect(() => { saveJSON(KEYS.groups, groups) }, [groups])
  useEffect(() => { saveJSON(KEYS.tasks, tasks) }, [tasks])
  useEffect(() => { saveJSON(KEYS.goals, goals) }, [goals])
  useEffect(() => { saveJSON(KEYS.coach, coach) }, [coach])
  useEffect(() => { saveJSON(KEYS.settings, settings) }, [settings])

  const stats = computeStats(tasks, goals, groups)
  const todayTaskList = todaysTasks(tasks, todayStr())
  const activeGoalsWithProgress = goals.map((g) => ({
    ...g,
    progress: stats.goalProgress.find((p) => p.goalId === g.id)?.progress || 0,
  }))

  function toggleTask(task) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : undefined }
          : t
      )
    )
  }

  function saveTask(data) {
    if (sheet?.task) {
      setTasks((prev) => prev.map((t) => (t.id === sheet.task.id ? { ...t, ...data } : t)))
    } else {
      setTasks((prev) => [...prev, { id: makeId(), completed: false, createdAt: new Date().toISOString(), ...data }])
    }
    setSheet(null)
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    setSheet(null)
  }

  function saveGoal(data) {
    if (sheet?.goal) {
      setGoals((prev) => prev.map((g) => (g.id === sheet.goal.id ? { ...g, ...data } : g)))
    } else {
      setGoals((prev) => [...prev, { id: makeId(), createdAt: new Date().toISOString(), ...data }])
    }
    setSheet(null)
  }

  function deleteGoal(id) {
    setGoals((prev) => prev.filter((g) => g.id !== id))
    setTasks((prev) => prev.map((t) => (t.goalId === id ? { ...t, goalId: undefined } : t)))
    setSheet(null)
  }

  function addGroup(data) {
    setGroups((prev) => [...prev, { id: makeId(), ...data }])
    setSheet(null)
  }

  function deleteGroup(id) {
    setGroups((prev) => prev.filter((g) => g.id !== id))
    setTasks((prev) => prev.map((t) => (t.groupId === id ? { ...t, groupId: undefined } : t)))
    setGoals((prev) => prev.map((g) => (g.groupId === id ? { ...g, groupId: undefined } : g)))
  }

  function createTasksFromPlan(goalId, steps) {
    const newTasks = steps.map((s) => ({
      id: makeId(),
      title: s.title,
      groupId: s.groupId,
      priority: s.priority,
      deadline: s.deadline,
      goalId,
      completed: false,
      createdAt: new Date().toISOString(),
    }))
    setTasks((prev) => [...prev, ...newTasks])
  }

  function exportBackup() {
    const backup = { groups, tasks, goals, coach, exportedAt: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'bloom-backup.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function resetAll() {
    setGroups(DEFAULT_GROUPS)
    setTasks([])
    setGoals([])
    setCoach({ profile: '', history: [] })
  }

  const titles = { today: 'Bloom', calendar: 'Calendar', goals: 'Goals', coach: 'Coach' }

  return (
    <div className="app-outer">
      <div className="app-shell">
        <div className="app-header">
          {showSettings ? (
            <button className="icon-btn" onClick={() => setShowSettings(false)} aria-label="Back">
              <ChevronLeft size={20} />
            </button>
          ) : (
            <span />
          )}
          <h1>{showSettings ? 'Settings' : titles[tab]}</h1>
          {showSettings ? (
            <span style={{ width: 36 }} />
          ) : (
            <button className="icon-btn" onClick={() => setShowSettings(true)} aria-label="Settings">
              <SettingsIcon size={20} />
            </button>
          )}
        </div>

        <div className="app-main">
          {showSettings ? (
            <SettingsView
              groups={groups}
              tasks={tasks}
              profile={coach.profile}
              apiKey={settings.apiKey}
              onAddGroup={() => setSheet({ type: 'group' })}
              onDeleteGroup={deleteGroup}
              onProfileChange={(profile) => setCoach((c) => ({ ...c, profile }))}
              onApiKeyChange={(apiKey) => setSettings((s) => ({ ...s, apiKey }))}
              onExportBackup={exportBackup}
              onReset={resetAll}
            />
          ) : (
            <>
              {tab === 'today' && (
                <TodayView
                  tasks={tasks}
                  groups={groups}
                  onToggleTask={toggleTask}
                  onOpenTask={(task) => setSheet({ type: 'task', task })}
                  onAddTask={() => setSheet({ type: 'task', task: null })}
                />
              )}
              {tab === 'calendar' && (
                <CalendarView
                  tasks={tasks}
                  groups={groups}
                  onToggleTask={toggleTask}
                  onOpenTask={(task) => setSheet({ type: 'task', task })}
                  onAddTask={(day) => setSheet({ type: 'task', task: null, presetDay: day })}
                />
              )}
              {tab === 'goals' && (
                <GoalsView
                  goals={goals}
                  groups={groups}
                  stats={stats}
                  apiKey={settings.apiKey}
                  profile={coach.profile}
                  onOpenGoal={(goal) => setSheet({ type: 'goal', goal })}
                  onAddGoal={() => setSheet({ type: 'goal', goal: null })}
                  onCreateTasksFromPlan={createTasksFromPlan}
                />
              )}
              {tab === 'coach' && (
                <CoachView
                  stats={stats}
                  todayTasks={todayTaskList}
                  activeGoals={activeGoalsWithProgress}
                  profile={coach.profile}
                  apiKey={settings.apiKey}
                  history={coach.history}
                  onAppendHistory={(history) => setCoach((c) => ({ ...c, history }))}
                />
              )}
            </>
          )}
        </div>

        {!showSettings && <BottomNav active={tab} onChange={setTab} />}

        {sheet?.type === 'task' && (
          <Sheet onClose={() => setSheet(null)}>
            <TaskForm
              task={sheet.task}
              groups={groups}
              goals={goals}
              onSave={(data) =>
                saveTask(sheet.presetDay && !sheet.task ? { ...data, start: data.start || sheet.presetDay } : data)
              }
              onDelete={deleteTask}
              onClose={() => setSheet(null)}
            />
          </Sheet>
        )}

        {sheet?.type === 'goal' && (
          <Sheet onClose={() => setSheet(null)}>
            <GoalForm
              goal={sheet.goal}
              groups={groups}
              onSave={saveGoal}
              onDelete={deleteGoal}
              onClose={() => setSheet(null)}
            />
          </Sheet>
        )}

        {sheet?.type === 'group' && (
          <Sheet onClose={() => setSheet(null)}>
            <GroupForm onSave={addGroup} onClose={() => setSheet(null)} />
          </Sheet>
        )}
      </div>
    </div>
  )
}
