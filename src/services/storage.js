const KEYS = {
  TEMARIOS: 'opoquiz_temarios_v1',
  STATS: 'opoquiz_stats_v1',
  STREAK: 'opoquiz_streak_v1',
  LAST_STUDY: 'opoquiz_last_study_v1',
  SESSIONS: 'opoquiz_sessions_v1',
}

function get(key) {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}
function set(key, val) {
  localStorage.setItem(key, JSON.stringify(val))
}

// ── Temarios ──────────────────────────────────────────────────────────────────

export function getTemarios() {
  return get(KEYS.TEMARIOS) || []
}

export function saveTemario(id, nombre, preguntas) {
  const temarios = getTemarios()
  const existing = temarios.findIndex(t => t.id === id)
  const entry = { id, nombre, addedAt: new Date().toISOString(), preguntas }
  if (existing >= 0) temarios[existing] = entry
  else temarios.push(entry)
  set(KEYS.TEMARIOS, temarios)
}

export function deleteTemario(id) {
  const temarios = getTemarios().filter(t => t.id !== id)
  set(KEYS.TEMARIOS, temarios)
  // Borrar stats de este temario
  const stats = getAllStats()
  const filtered = {}
  Object.entries(stats).forEach(([k, v]) => {
    if (!k.startsWith(`${id}_`)) filtered[k] = v
  })
  set(KEYS.STATS, filtered)
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export function getAllStats() {
  return get(KEYS.STATS) || {}
}

export function getStatsForTemario(temarioId) {
  const all = getAllStats()
  const result = {}
  Object.entries(all).forEach(([k, v]) => {
    if (k.startsWith(`${temarioId}_`)) result[k] = v
  })
  return result
}

export function recordAnswer(temarioId, questionId, correct) {
  const all = getAllStats()
  const key = `${temarioId}_${questionId}`
  if (!all[key]) all[key] = { correctCount: 0, wrongCount: 0 }
  if (correct) all[key].correctCount++
  else all[key].wrongCount++
  all[key].lastSeen = new Date().toISOString()
  set(KEYS.STATS, all)
  touchStudyDate()
}

export function getWeight(stat) {
  if (!stat) return 1
  const net = 1 + (stat.wrongCount * 2) - stat.correctCount
  return Math.max(1, Math.min(20, net))
}

// ── Streak ────────────────────────────────────────────────────────────────────

export function getStreak() {
  checkStreakReset()
  return get(KEYS.STREAK) || 0
}

function dayOnly(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function checkStreakReset() {
  const lastRaw = localStorage.getItem(KEYS.LAST_STUDY)
  if (!lastRaw) return
  const last = new Date(JSON.parse(lastRaw))
  const today = dayOnly(new Date())
  const lastDay = dayOnly(last)
  const diff = Math.round((today - lastDay) / 86400000)
  if (diff > 1) set(KEYS.STREAK, 0)
}

function touchStudyDate() {
  const lastRaw = localStorage.getItem(KEYS.LAST_STUDY)
  const now = new Date()
  const today = dayOnly(now)
  if (lastRaw) {
    const last = new Date(JSON.parse(lastRaw))
    const lastDay = dayOnly(last)
    const diff = Math.round((today - lastDay) / 86400000)
    if (diff === 1) set(KEYS.STREAK, (get(KEYS.STREAK) || 0) + 1)
    else if (diff > 1) set(KEYS.STREAK, 1)
  } else {
    set(KEYS.STREAK, 1)
  }
  set(KEYS.LAST_STUDY, now.toISOString())
}

// ── Sessions ──────────────────────────────────────────────────────────────────

export function getSessions() {
  return get(KEYS.SESSIONS) || []
}

export function saveSession(temarioId, temarioNombre, answered, correct) {
  const sessions = getSessions()
  sessions.unshift({
    temarioId, temarioNombre, answered, correct,
    date: new Date().toISOString()
  })
  if (sessions.length > 30) sessions.splice(30)
  set(KEYS.SESSIONS, sessions)
}

// ── Quiz helpers ──────────────────────────────────────────────────────────────

export function buildWeightedQueue(preguntas, stats, temarioId) {
  const valid = preguntas.filter(q => q.respuesta_correcta)
  const pool = []
  valid.forEach(q => {
    const stat = stats[`${temarioId}_${q.id}`]
    const w = getWeight(stat)
    for (let i = 0; i < w; i++) pool.push(q)
  })
  // Shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]]
  }
  // Remove consecutive duplicates
  const queue = []
  pool.forEach(q => {
    if (!queue.length || queue[queue.length - 1].id !== q.id) queue.push(q)
  })
  const max = Math.min(queue.length, Math.max(valid.length, 50))
  return queue.slice(0, max)
}

// ── Stats helpers ─────────────────────────────────────────────────────────────

export function answeredCount(preguntas, stats, temarioId) {
  return preguntas.filter(q => stats[`${temarioId}_${q.id}`]?.correctCount > 0 ||
    stats[`${temarioId}_${q.id}`]?.wrongCount > 0).length
}

export function accuracy(preguntas, stats, temarioId) {
  let total = 0, correct = 0
  preguntas.forEach(q => {
    const s = stats[`${temarioId}_${q.id}`]
    if (s) { total += (s.correctCount + s.wrongCount); correct += s.correctCount }
  })
  return total === 0 ? 0 : correct / total
}
