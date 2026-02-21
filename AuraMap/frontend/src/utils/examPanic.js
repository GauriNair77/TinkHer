// KTU Exam Panic Mode — detects upcoming/ongoing exam periods
// Returns panic state based on current date vs hardcoded exam windows

const KTU_EXAMS = [
  // Format: { name, start: 'YYYY-MM-DD', end: 'YYYY-MM-DD' }
  { name: 'S4 Regular Exams',    start: '2026-04-14', end: '2026-04-28' },
  { name: 'S6 Regular Exams',    start: '2026-04-14', end: '2026-04-30' },
  { name: 'S2 Supplementary',    start: '2026-05-05', end: '2026-05-15' },
  { name: 'S4 Supplementary',    start: '2026-06-01', end: '2026-06-14' },
  { name: 'S3 Regular Exams',    start: '2026-11-10', end: '2026-11-25' },
  { name: 'S5 Regular Exams',    start: '2026-11-10', end: '2026-11-28' },
  // Add more as needed
]

export function getExamStatus() {
  const now = new Date()

  for (const exam of KTU_EXAMS) {
    const start = new Date(exam.start)
    const end   = new Date(exam.end)
    const daysUntil = Math.ceil((start - now) / 86400000)
    const daysLeft  = Math.ceil((end   - now) / 86400000)

    if (now >= start && now <= end) {
      return {
        active:     true,
        panic:      true,
        phase:      'ONGOING',
        examName:   exam.name,
        daysLeft,
        daysUntil:  0,
        message:    `${exam.name} — ${daysLeft} day${daysLeft !== 1 ? 's' : ''} left. Godspeed. 🙏`,
        urgency:    daysLeft <= 3 ? 'critical' : 'high',
      }
    }

    if (daysUntil > 0 && daysUntil <= 7) {
      return {
        active:     true,
        panic:      true,
        phase:      'INCOMING',
        examName:   exam.name,
        daysUntil,
        daysLeft:   0,
        message:    `${exam.name} in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}. Have you started studying? 👀`,
        urgency:    daysUntil <= 3 ? 'critical' : 'high',
      }
    }

    if (daysUntil > 7 && daysUntil <= 14) {
      return {
        active:     true,
        panic:      false,
        phase:      'WARNING',
        examName:   exam.name,
        daysUntil,
        daysLeft:   0,
        message:    `${exam.name} in ${daysUntil} days. Start the syllabus. Just kidding, nobody does that. 📖`,
        urgency:    'medium',
      }
    }
  }

  return {
    active:   false,
    panic:    false,
    phase:    'CHILL',
    message:  null,
    urgency:  'none',
  }
}

// Returns background + text colors for exam panic mode
export function getPanicTheme(urgency) {
  switch (urgency) {
    case 'critical': return { bg: '#FF2D78', text: '#fff', accent: '#FFE500', border: '#FFE500' }
    case 'high':     return { bg: '#FF6B35', text: '#fff', accent: '#FFE500', border: '#1A1A1A' }
    case 'medium':   return { bg: '#FFE500', text: '#1A1A1A', accent: '#FF2D78', border: '#1A1A1A' }
    default:         return null
  }
}
