import { ListChecks, CalendarDays, Target, Sparkles } from 'lucide-react'

const TABS = [
  { id: 'today', label: 'Today', Icon: ListChecks },
  { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { id: 'goals', label: 'Goals', Icon: Target },
  { id: 'coach', label: 'Coach', Icon: Sparkles },
]

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="bottom-nav">
      {TABS.map(({ id, label, Icon }) => (
        <button
          key={id}
          className={`nav-btn${active === id ? ' active' : ''}`}
          onClick={() => onChange(id)}
        >
          <Icon size={20} strokeWidth={2} />
          {label}
        </button>
      ))}
    </nav>
  )
}
