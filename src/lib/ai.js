const MODEL = 'claude-sonnet-5'
const API_URL = 'https://api.anthropic.com/v1/messages'

class AiError extends Error {}

async function callClaude({ apiKey, system, messages, maxTokens = 1000 }) {
  if (!apiKey) {
    throw new AiError('Add your Anthropic API key in Settings to use the AI coach.')
  }
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages,
    }),
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new AiError(`Claude API error (${res.status}): ${body.slice(0, 200)}`)
  }
  const data = await res.json()
  return (data.content || []).map((block) => block.text || '').join('')
}

function profileContext(profile) {
  return profile ? `About the user (for personalization): ${profile}` : 'The user has not filled in an "about you" profile yet.'
}

export async function askDailyAdvice({ apiKey, stats, todayTasks, activeGoals, profile }) {
  const system = [
    'You are Bloom, a calm and honest personal planning coach embedded in a task-planner app.',
    'You are given already-computed real statistics about the user\'s tasks. Never invent numbers — only interpret the ones given.',
    'Keep your response under 150 words. Be specific and actionable, not generic.',
    profileContext(profile),
  ].join('\n')
  const content = [
    `Today's date: ${stats.date}`,
    `Today's tasks: ${JSON.stringify(todayTasks.map((t) => ({ title: t.title, priority: t.priority, completed: t.completed })))}`,
    `Overdue tasks: ${stats.overdue}`,
    `Current streak: ${stats.streak} day(s)`,
    `Active goals: ${JSON.stringify(activeGoals.map((g) => ({ title: g.title, progress: g.progress })))}`,
    'Give the user focused, specific advice on what to prioritize today.',
  ].join('\n')
  return callClaude({ apiKey, system, messages: [{ role: 'user', content }] })
}

export async function askOnTrack({ apiKey, stats, profile }) {
  const system = [
    'You are Bloom, an honest personal planning coach. You do not sugar-coat procrastination, but you stay warm and constructive.',
    'You are given already-computed real statistics. Never invent numbers.',
    'Keep your response under 150 words.',
    profileContext(profile),
  ].join('\n')
  const content = [
    `Stats: ${JSON.stringify(stats)}`,
    'Give an honest read: is the user making real progress, or procrastinating? Point to specific numbers to justify your read.',
  ].join('\n')
  return callClaude({ apiKey, system, messages: [{ role: 'user', content }] })
}

export async function askSummary({ apiKey, period, stats, profile }) {
  const system = [
    'You are Bloom, a personal planning coach producing a periodic performance summary.',
    'You are given already-computed real statistics — never invent data. Name procrastination patterns directly if the numbers show them.',
    'Keep your response under 180 words.',
    profileContext(profile),
  ].join('\n')
  const content = [`Period: ${period}`, `Stats: ${JSON.stringify(stats)}`, 'Write the summary now.'].join('\n')
  return callClaude({ apiKey, system, messages: [{ role: 'user', content }], maxTokens: 1000 })
}

export async function askChat({ apiKey, history, message, stats, profile }) {
  const system = [
    'You are Bloom, a personal planning coach chatting with the user about their tasks and goals.',
    'Ground your answers in the real stats provided; never invent numbers.',
    'Keep replies conversational and under 180 words.',
    profileContext(profile),
    `Current stats: ${JSON.stringify(stats)}`,
  ].join('\n')
  const messages = [...history.map((h) => ({ role: h.role, content: h.content })), { role: 'user', content: message }]
  return callClaude({ apiKey, system, messages })
}

export async function askGoalPlan({ apiKey, goal, groups, profile }) {
  const system = [
    'You are Bloom, a planning coach. Break the user\'s goal into 4-8 concrete, specific steps.',
    'Respond with ONLY valid JSON, no markdown fences, in exactly this shape:',
    '{"tasks": [{"title": string, "priority": "low"|"medium"|"high", "daysFromToday": number, "groupHint": string}], "advice": string}',
    'groupHint should be the name of the life area from the provided list that best fits the step.',
    'advice is a short (<=60 word) note on how to approach the goal.',
    profileContext(profile),
  ].join('\n')
  const content = [
    `Goal: ${goal.title}`,
    goal.description ? `Description: ${goal.description}` : '',
    goal.targetDate ? `Target date: ${goal.targetDate}` : 'No target date set.',
    `Life areas available: ${groups.map((g) => g.name).join(', ')}`,
  ]
    .filter(Boolean)
    .join('\n')
  const raw = await callClaude({ apiKey, system, messages: [{ role: 'user', content }] })
  const jsonStr = raw.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/, '')
  try {
    return JSON.parse(jsonStr)
  } catch {
    throw new AiError('Claude returned an unexpected response. Try again.')
  }
}

export { AiError }
