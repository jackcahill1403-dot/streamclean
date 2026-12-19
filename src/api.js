export const LEAGUES = [
  { id: 'epl', path: 'soccer/eng.1', name: 'Premier League', sport: 'Football' },
  { id: 'laliga', path: 'soccer/esp.1', name: 'LaLiga', sport: 'Football' },
  { id: 'ucl', path: 'soccer/uefa.champions', name: 'Champions League', sport: 'Football' },
  { id: 'nba', path: 'basketball/nba', name: 'NBA', sport: 'Basketball' },
  { id: 'nfl', path: 'football/nfl', name: 'NFL', sport: 'American football' },
  { id: 'nhl', path: 'hockey/nhl', name: 'NHL', sport: 'Ice hockey' },
]

const ymd = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`

const side = (comp, where) => {
  const c = comp.competitors.find((x) => x.homeAway === where) || {}
  const t = c.team || {}
  return { name: t.displayName || 'TBD', short: t.shortDisplayName || t.abbreviation || 'TBD', logo: t.logo, score: c.score }
}

const toMatch = (e, league) => {
  const comp = e.competitions[0]
  return {
    key: `${league.id}-${e.id}`,
    league,
    date: new Date(e.date),
    state: e.status.type.state, // pre | in | post
    detail: e.status.type.shortDetail,
    home: side(comp, 'home'),
    away: side(comp, 'away'),
    venue: comp.venue?.fullName,
  }
}

// ESPN's date-range query is broken, so ask for today and the next two days separately.
export async function fetchMatches() {
  const days = [0, 1, 2].map((n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d) })
  const jobs = LEAGUES.flatMap((league) => days.map((day) =>
    fetch(`https://site.api.espn.com/apis/site/v2/sports/${league.path}/scoreboard?dates=${day}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((j) => (j.events || []).map((e) => toMatch(e, league)))))
  const ok = (await Promise.allSettled(jobs)).filter((r) => r.status === 'fulfilled')
  if (!ok.length) throw new Error('Match data could not be reached. Check your connection.')
  const byKey = new Map(ok.flatMap((r) => r.value).map((m) => [m.key, m]))
  return [...byKey.values()].sort((a, b) => a.date - b.date)
}
