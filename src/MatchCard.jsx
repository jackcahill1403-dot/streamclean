import { kickoff } from './format.js'

export function Crest({ team, size = 36 }) {
  return team.logo
    ? <img className="crest" src={team.logo} alt="" width={size} height={size} loading="lazy" />
    : <span className="crest crest-blank" style={{ width: size, height: size }}>{team.short.slice(0, 3)}</span>
}

export function Status({ match }) {
  if (match.state === 'in') return <span className="badge live"><span className="dot" />LIVE · {match.detail}</span>
  if (match.state === 'post') return <span className="badge done">{match.detail}</span>
  return <span className="badge mono">{kickoff(match.date)}</span>
}

export default function MatchCard({ match, hasStream }) {
  const scored = match.state !== 'pre'
  return (
    <a href={`#/watch/${match.key}`} className={`card ${match.state}`}>
      <div className="card-head">
        <span className="comp">{match.league.name}</span>
        <Status match={match} />
      </div>
      {[match.home, match.away].map((t, i) => (
        <div className="row" key={i}>
          <Crest team={t} size={28} />
          <span className="team">{t.name}</span>
          {scored && <span className="score mono">{t.score}</span>}
        </div>
      ))}
      <div className="card-foot">{hasStream ? <span className="ready">Stream added</span> : <span>No stream added</span>}</div>
    </a>
  )
}
