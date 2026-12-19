import { useState } from 'react'
import { useStore } from './store.js'
import MatchCard, { Crest, Status } from './MatchCard.jsx'

function Section({ title, matches, streams, empty }) {
  return (
    <section className="section">
      <h2>{title} <span className="count mono">{matches.length}</span></h2>
      {matches.length
        ? <div className="grid">{matches.map((m) => <MatchCard key={m.key} match={m} hasStream={!!streams[m.key]} />)}</div>
        : <p className="empty">{empty}</p>}
    </section>
  )
}

function Featured({ match, hasStream }) {
  return (
    <a href={`#/watch/${match.key}`} className={`featured ${match.state}`}>
      <div className="featured-meta">
        <span className="comp">{match.league.name}{match.venue ? ` · ${match.venue}` : ''}</span>
        <Status match={match} />
      </div>
      <div className="featured-teams">
        <div className="side"><Crest team={match.home} size={72} /><span>{match.home.name}</span></div>
        <div className="featured-score mono">{match.state === 'pre' ? 'v' : `${match.home.score} – ${match.away.score}`}</div>
        <div className="side"><Crest team={match.away} size={72} /><span>{match.away.name}</span></div>
      </div>
      <span className="featured-cta">{hasStream ? 'Watch now' : 'Open match'}</span>
    </a>
  )
}

export default function Home({ matches, query, loading, error }) {
  const { streams } = useStore()
  const [sport, setSport] = useState('All')
  const sports = ['All', ...new Set(matches.map((m) => m.league.sport))]
  const q = query.trim().toLowerCase()
  const shown = matches.filter((m) =>
    (sport === 'All' || m.league.sport === sport) &&
    (!q || [m.home.name, m.away.name, m.league.name].some((s) => s.toLowerCase().includes(q))))

  const live = shown.filter((m) => m.state === 'in')
  const upcoming = shown.filter((m) => m.state === 'pre')
  const finished = shown.filter((m) => m.state === 'post').reverse()
  const featured = live.find((m) => streams[m.key]) || live[0] || upcoming.find((m) => streams[m.key]) || upcoming[0]

  if (loading && !matches.length) return <p className="empty pad">Loading fixtures…</p>
  return (
    <>
      {error && <p className="notice">{error}{matches.length ? ' Showing the last results that loaded.' : ''}</p>}
      <div className="chips" role="group" aria-label="Sport">
        {sports.map((s) => (
          <button key={s} aria-pressed={s === sport} className="chip" onClick={() => setSport(s)}>{s}</button>
        ))}
      </div>
      {featured && <Featured match={featured} hasStream={!!streams[featured.key]} />}
      {q && !shown.length && <p className="empty">No matches for “{query}”. Try a team or competition name.</p>}
      <Section title="Live now" matches={live} streams={streams} empty="Nothing live in this selection." />
      <Section title="Upcoming" matches={upcoming} streams={streams} empty="No fixtures in the next three days." />
      {finished.length > 0 && <Section title="Finished today" matches={finished} streams={streams} />}
    </>
  )
}
