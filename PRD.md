# PRD: Bloom — Personal Planner with an AI Coach

**Document version:** 1.0
**Status:** implemented (working prototype)
**Product format:** web app (React), runs as a Claude Artifact on claude.ai and in the Claude apps (iOS/Android/desktop)

---

## 1. Overview

Bloom is a minimalist daily planner that splits the user's life into color-coded areas (work, university, home, etc.), lets tasks carry a priority, shows everything on a built-in calendar, and includes a personal AI coach built on Claude. The coach turns goals into a concrete action plan, gives time-management advice, and gives an honest read on whether the user is actually making progress or procrastinating.

The app is mobile-first, but works identically on phone and PC, since it's a single web artifact rather than two separate native apps.

---

## 2. Problem

The user needs to:
- keep tasks from different life areas (work / university / home / general) in one place without mixing them up visually;
- plan not just "for today" but ahead of time — with a start time and a deadline;
- quickly tell which tasks matter more than others;
- have a calendar, without setting up complicated sync;
- get AI help breaking goals into tasks and staying honest with themselves — without an extra subscription or a paid API;
- use this mainly from a phone, but sometimes from a computer, without losing data between devices;
- have minimal visual noise and animation — just the essentials.

---

## 3. Target user

A single active user (not a team) juggling several roles — e.g. work, university, and personal/home matters — who wants:
- a simple but not simplistic task tracker;
- easy personalization (their own areas, their own colors);
- an AI assistant that knows their actual tasks and goals, rather than giving generic advice "in a vacuum."

---

## 4. Goals and Non-Goals

### 4.1 Product goals
1. Organize tasks into color-coded life areas with flexible prioritization.
2. Provide a single calendar (month view + daily agenda) for planning ahead.
3. Let long-term goals be linked to concrete tasks and track progress.
4. Use AI (Claude) to: (a) break goals into a plan, (b) give daily advice, (c) give an honest "progress vs. procrastination" analysis.
5. Work on both phone and PC with the same data, with no separate install and no paid API key.
6. Visually — a calm, pastel, minimalist interface with no complex animation.

### 4.2 Non-goals (deliberately out of scope)
- A native App Store / Google Play app.
- Full two-way OAuth sync with Google Calendar (unsafe and not feasible inside the artifact sandbox).
- Multi-user / team features.
- Push notifications and reminders (a web artifact has no background process).
- Recurring tasks — not implemented in v1.

---

## 5. Functional Requirements

### 5.1 Life areas (Groups)
- 4 default areas: **Work**, **University**, **Home**, **General**.
- Each area has a name and a color from a palette of 8 pastel tones (see section 8).
- Full CRUD from Settings: add an area, pick a color, delete it.
- Deleting an area doesn't delete its tasks — they just lose the area label.

### 5.2 Tasks
Task fields:
| Field | Description |
|---|---|
| `title` | task title |
| `notes` | notes (optional) |
| `groupId` | linked life area |
| `priority` | `low` / `medium` / `high` |
| `start` | start date + time (optional) |
| `deadline` | deadline date + time (optional) |
| `goalId` | linked goal (optional) |
| `completed`, `completedAt` | completion status and timestamp |

Display rules:
- **Priority** is visualized separately from the area's color: a dot-intensity indicator (1/2/3 dots for low/medium/high) plus bold text for high. This is deliberately kept separate from the area's colored left-border stripe, so "importance" and "category" never blur together visually.
- **Overdue tasks** (deadline in the past, not completed) get a dedicated "Overdue" banner on the Today screen.
- **Tasks with no dates** ("Someday") are collected in a separate section at the bottom.
- A task can span several days (if it has both `start` and `deadline`) — it then shows up on every day in that range.

### 5.3 Calendar
- Month grid with colored dots per day (which life areas have tasks that day).
- Tapping a day → that day's task list (agenda).
- Export all tasks as **.ics** (for import into Google/Apple/Outlook Calendar) — button in Settings.
- **"Add to Google Calendar"** button on every task — opens a prefilled Google event-creation page (no OAuth, no credentials handled by the app, just a deep link with event parameters).

> Technical note: full two-way sync with Google Calendar would require OAuth and a backend — this was deliberately left out for safety and simplicity. Instead, two one-directional export channels are implemented, as described above.

### 5.4 Goals
Goal fields: `title`, `description`, `targetDate`, `groupId` (optional).

Functionality:
- Goal progress = percentage of linked tasks marked complete.
- **"Ask AI to build a plan"** button: Claude receives context (goal title and description, target date, the user's life areas, the "about you" profile) and returns 4–8 concrete steps, each with a suggested priority, deadline, and best-fit area.
- The user sees the suggested steps as a checklist, can deselect any, and adds the rest — they become regular tasks linked to the goal.

### 5.5 AI Coach
Quick actions (buttons):
- **"Today's advice"** — what to focus on today, specifically.
- **"Am I on track?"** — an honest read: real progress or procrastination.
- **"Weekly / Monthly / Annual summary"** — a summary of achievements for the period.

Plus a free-form chat for open-ended questions.

**Key architectural principle:** every number (tasks completed, tasks overdue, streak, goal progress) is **computed locally in the app's own code first**, and only those already-computed facts are handed to Claude as ground truth. The model doesn't invent statistics — it interprets and comments on them. This is intentional, so the progress analysis is honest and verifiable rather than confident-sounding hallucination.

Personalization: Settings has an "About you" free-text field (work style, habits, motivation) that's included in every AI request so advice is tailored to the specific person.

### 5.6 Settings
- Manage life areas (add / delete / pick a color).
- "About you" field for AI personalization.
- Export calendar (.ics).
- Export a full data backup (.json).
- Full data reset (with confirmation).

---

## 6. UX / UI Principles

- **Mobile-first**: the UI is a "phone-width" container (up to 430px) centered on screen even on desktop, so it feels like using a phone app.
- **Bottom navigation** with 4 tabs: Today / Calendar / Goals / Coach.
- **Bottom sheets** (panels sliding up from the bottom) instead of separate pages — used for add/edit forms.
- **Minimal animation**: only simple 150–200ms transitions (a sheet sliding up, a loading spinner) — no elaborate animation sequences.
- **Typography**: Quicksand (rounded, friendly) for headings and branding; Inter for body text and data.
- **Color**: a neutral warm background plus one "brand" accent (sage green) for buttons/navigation, plus 8 pastel colors for life areas (chosen not to overlap in meaning with the interface accent).

---

## 7. Technical Architecture

| Aspect | Solution |
|---|---|
| Platform | A single React component (`.jsx`), rendered as a Claude Artifact |
| Device access | claude.ai in a browser + the Claude apps (phone/desktop); can be added to a phone's home screen |
| State | React hooks (`useState`, `useEffect`), no external state library |
| Data storage | `window.storage` (the artifact's personal key-value store), with try/catch around every call |
| Storage keys | `bloom-groups-v1`, `bloom-tasks-v1`, `bloom-goals-v1`, `bloom-coach-v1` |
| Icons | `lucide-react` |
| Backend | none — all logic runs client-side except AI calls |
| AI integration | `fetch` to `https://api.anthropic.com/v1/messages`, model `claude-sonnet-4-6`, `max_tokens: 1000` per request; no API key needed — the call goes through Anthropic's built-in artifact infrastructure, so there's no separate cost beyond normal Claude usage |
| Calendar | `.ics` generated client-side; deep link to `calendar.google.com/calendar/render` to add a single event |

Cross-device sync works because `window.storage` is tied to the user's account rather than to a specific device — opening the artifact on a phone and a PC under the same account shows the same data.

---

## 8. Design Tokens

### 8.1 Interface colors
| Token | Hex | Purpose |
|---|---|---|
| Background (inner) | `#F7F6F3` | app's main background |
| Background (outer, desktop) | `#EDEBE4` | backdrop around the "phone" container |
| Primary text | `#2E2C28` | warm charcoal instead of pure black |
| Secondary text | `#8B8578` | labels, metadata |
| App accent | `#6E9C7D` (sage) | buttons, active tab, focus |
| Soft accent | `#E4EFE7` | highlighting selected states |
| Warning (soft) | `#F8DCD3` bg / `#B4523C` text | overdue tasks |

### 8.2 Life-area palette (8 pastel colors)
| Name | Background | Accent | Text |
|---|---|---|---|
| Sky | `#E3F2FB` | `#8EC6EF` | `#2B6CB0` |
| Lavender | `#F0EAFB` | `#C4AAEF` | `#6B46C1` |
| Mint | `#E4F7EF` | `#8FE0BD` | `#2F855A` |
| Peach | `#FDECE3` | `#F5AC89` | `#C05621` |
| Rose | `#FBE7EE` | `#F0A0C0` | `#B83280` |
| Butter | `#FBF3D9` | `#EBCB63` | `#8A6D0B` |
| Teal | `#E1F3F1` | `#87CFC6` | `#1F7A6C` |
| Sand | `#F1EFEA` | `#D2CABA` | `#7A7060` |

### 8.3 Typography
- Headings / branding / navigation: **Quicksand** (500, 700)
- Body text / data: **Inter** (400, 500, 600)

---

## 9. Data Model

```txt
Group {
  id: string
  name: string
  colorId: "sky" | "lavender" | "mint" | "peach" | "rose" | "butter" | "teal" | "sand"
}

Task {
  id: string
  title: string
  notes?: string
  groupId: string
  priority: "low" | "medium" | "high"
  start?: string        // "YYYY-MM-DD" or "YYYY-MM-DDTHH:MM"
  deadline?: string      // "YYYY-MM-DD" or "YYYY-MM-DDTHH:MM"
  goalId?: string
  completed: boolean
  completedAt?: string   // ISO timestamp
  createdAt: string      // ISO timestamp
}

Goal {
  id: string
  title: string
  description?: string
  targetDate?: string    // "YYYY-MM-DD"
  groupId?: string
  createdAt: string
}

CoachState {
  profile: string                 // "about you" text used to personalize the AI
  history: { role: "user" | "assistant", content: string }[]  // last ~30 messages
}
```

---

## 10. How the AI Coach Works

1. **Goal decomposition** — Claude receives a system prompt strictly requiring valid JSON in the shape `{ tasks: [...], advice: string }` and generates 4–8 steps. The app matches the returned `groupHint` against the user's real life areas and converts `daysFromToday` into an actual deadline date.
2. **Daily advice / chat questions** — the prompt includes: today's tasks, the number of overdue tasks, the current streak, active goals with their progress, and the user's profile. Response is capped at ~150 words.
3. **Periodic summaries (weekly/monthly/annual)** — the app computes statistics locally (`computeStats`): tasks completed vs. total, breakdown by area, high-priority completion rate, overdue count, streak, and goal progress — then hands these numbers to Claude with instructions not to invent data and to name procrastination patterns directly if the numbers show them. Response is capped at ~180 words.

In every case the model is `claude-sonnet-4-6`, with the response token limit fixed at 1000 (to keep replies a predictable length without requiring extra setup from the user).

---

## 11. Current Limitations (v1)

- Not a native app — it's installed as a web shortcut ("Add to Home Screen"), not through the App Store/Google Play.
- No two-way Google Calendar sync — only .ics export and an "add event" deep link.
- No push notifications or local reminders.
- No recurring tasks.
- AI responses are capped at ~1000 tokens per call (roughly 700–750 words).
- Storage uses "last write wins" — there's no advanced conflict resolution for simultaneous edits from two devices.

---

## 12. Possible Future Directions (not in v1)

- Recurring tasks (daily/weekly templates).
- Local reminders/notifications for deadlines.
- Dark mode.
- Full OAuth sync with Google Calendar (would require a separate backend).
- A native mobile app (e.g. via Claude Code) for offline mode and system-level notifications.
- A home-screen widget for quick task entry.
- Habit/streak visualizations in a dedicated stats section.

---

## 13. Possible Success Metrics

- Share of tasks completed before their deadline (by area and overall).
- How regularly the coach is used (advice/summary requests per week).
- Plan-to-actual alignment: share of AI-generated goal steps that actually get completed.
- Streak length (consecutive days with at least one completed task).
