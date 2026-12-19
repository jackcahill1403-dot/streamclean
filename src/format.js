const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })
const day = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' })

export function kickoff(date) {
  const today = new Date().toDateString()
  const tomorrow = new Date(Date.now() + 864e5).toDateString()
  const d = date.toDateString()
  return `${d === today ? 'Today' : d === tomorrow ? 'Tomorrow' : day.format(date)} · ${time.format(date)}`
}
