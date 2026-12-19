import { useEffect, useState } from 'react'
import { fetchMatches } from './api.js'
import { useStore } from './store.js'
import { kickoff } from './format.js'
import Home from './Home.jsx'
import Watch from './Watch.jsx'
import Settings from './Settings.jsx'

function useMatches() {
  const [data, setData] = useState({ matches: [], error: null, loading: true })
  useEffect(() => {
    let alive = true
    const load = () => fetchMatches()
      .then((matches) => alive && setData({ matches, error: null, loading: false }))
      .catch((e) => alive && setData((d) => ({ ...d, error: e.message, loading: false })))
    load()
    const t = setInterval(load, 90_000) // ponytail: polling; scores lag up to 90s
    return () => { alive = false; clearInterval(t) }
  }, [])
  return data
}

function useHash() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const f = () => { setHash(location.hash); window.scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return hash
}

function Ticker({ matches }) {
  const live = matches.filter((m) => m.state === 'in')
  const next = matches.find((m) => m.state === 'pre')
  if (!live.length) return (
    <div className="ticker idle">
      <span className="ticker-tag">Off air</span>
      <span className="ticker-quiet">{next ? `Nothing live. Next up: ${next.home.short} v ${next.away.short}, ${kickoff(next.date)}` : 'Nothing live right now.'}</span>
    </div>
  )
  const items = live.map((m) => (
    <a key={m.key} href={`#/watch/${m.key}`} className="ticker-item">
      <b>{m.league.name}</b> {m.home.short} <span className="mono">{m.home.score}–{m.away.score}</span> {m.away.short} <i>{m.detail}</i>
    </a>
  ))
  return (
    <div className="ticker">
      <span className="ticker-tag"><span className="dot" /> Live</span>
      <div className="ticker-track">
        <div className="ticker-run">{items}</div>
        <div className="ticker-run" aria-hidden="true">{items}</div>
      </div>
    </div>
  )
}

export default function App() {
  const { matches, error, loading } = useMatches()
  const { prefs } = useStore()
  const hash = useHash()
  const [query, setQuery] = useState('')

  useEffect(() => { document.documentElement.dataset.theme = prefs.theme }, [prefs.theme])

  const watchKey = hash.match(/^#\/watch\/(.+)$/)?.[1]
  const page = watchKey
    ? <Watch match={matches.find((m) => m.key === watchKey)} loading={loading} />
    : hash === '#/settings' ? <Settings />
    : <Home matches={matches} query={query} loading={loading} error={error} />

  return (
    <>
      <header className="top">
        <a href="#/" className="brand" aria-label="StreamClean home">STREAM<span>CLEAN</span></a>
        <input
          className="search" type="search" placeholder="Search teams or competitions" aria-label="Search matches"
          value={query} onChange={(e) => { setQuery(e.target.value); if (location.hash) location.hash = '' }}
        />
        <nav>
          <a href="#/" aria-current={!watchKey && hash !== '#/settings' ? 'page' : undefined}>Matches</a>
          <a href="#/settings" aria-current={hash === '#/settings' ? 'page' : undefined}>Settings</a>
        </nav>
      </header>
      {!(watchKey && prefs.theater) && <Ticker matches={matches} />}
      <main>{page}</main>
    </>
  )
}
