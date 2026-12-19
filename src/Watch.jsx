import { useEffect, useRef, useState } from 'react'
import { update, useStore } from './store.js'
import { SANDBOX, toSource } from './streams.js'
import { kickoff } from './format.js'
import { Crest, Status } from './MatchCard.jsx'

function Player({ source, prefs }) {
  const box = useRef(null)
  const [full, setFull] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const f = () => setFull(document.fullscreenElement === box.current)
    document.addEventListener('fullscreenchange', f)
    return () => document.removeEventListener('fullscreenchange', f)
  }, [])
  useEffect(() => setFailed(false), [source.src])

  const toggle = () => (document.fullscreenElement ? document.exitFullscreen() : box.current.requestFullscreen())

  return (
    <div className="player" ref={box}>
      {source.kind === 'video'
        ? <video key={source.src} src={source.src} controls playsInline autoPlay={prefs.autoplay} muted={prefs.muted} onError={() => setFailed(true)} />
        : <iframe
            key={source.src} src={source.src} title="Stream player"
            sandbox={SANDBOX}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
          />}
      {failed && <p className="player-msg">This browser can't play that video file. Chrome and Brave play .mp4 and .webm; .m3u8 needs an embed page instead.</p>}
      <button className="player-fs" onClick={toggle}>{full ? 'Exit fullscreen' : 'Fullscreen'}</button>
    </div>
  )
}

function StreamForm({ matchKey, current }) {
  const [error, setError] = useState('')
  const save = (e) => {
    e.preventDefault()
    const value = String(new FormData(e.currentTarget).get('url')).trim()
    if (!toSource(value, location)) return setError('Use a full https:// link to an embed page, YouTube or Twitch, or an .mp4/.webm file.')
    setError('')
    update('streams', { [matchKey]: value })
  }
  return (
    <form className="stream-form" onSubmit={save}>
      <label htmlFor="stream-url">Stream link</label>
      <input id="stream-url" type="url" inputMode="url" placeholder="https://" name="url" defaultValue={current} />
      {error && <p className="field-error">{error}</p>}
      <div className="form-actions">
        <button className="btn primary" type="submit">{current ? 'Replace stream' : 'Add stream'}</button>
        {current && <button className="btn" type="button" onClick={(e) => { update('streams', { [matchKey]: undefined }); e.currentTarget.form.url.value = '' }}>Remove stream</button>}
      </div>
      <p className="hint">Saved on this device only. Every stream plays inside a sandbox that blocks popups, new tabs and redirects.</p>
    </form>
  )
}

export default function Watch({ match, loading }) {
  const { streams, prefs } = useStore()
  if (!match) return <p className="empty pad">{loading ? 'Loading match…' : <>This match is no longer in the schedule. <a href="#/">Back to matches</a></>}</p>

  const url = streams[match.key]
  const source = url && toSource(url, location, prefs)

  return (
    <div className={`watch ${prefs.theater ? 'theater' : ''}`}>
      <div className="stage">
        {source
          ? <Player source={source} prefs={prefs} />
          : <div className="player player-empty"><p>No stream added for this match yet.</p><p className="hint">Paste a link you have access to in the panel{prefs.theater ? ' below' : ''}.</p></div>}
        <div className="stage-bar">
          <span className="mono">{source ? `Source: ${source.label}` : 'No source'}</span>
          <button className="btn small" onClick={() => update('prefs', { theater: !prefs.theater })}>{prefs.theater ? 'Exit theater mode' : 'Theater mode'}</button>
        </div>
      </div>

      <aside className="panel">
        <div className="panel-block">
          <div className="panel-head"><span className="comp">{match.league.name}</span><Status match={match} /></div>
          {[match.home, match.away].map((t, i) => (
            <div className="row big" key={i}>
              <Crest team={t} size={40} />
              <span className="team">{t.name}<small>{i ? 'Away' : 'Home'}</small></span>
              {match.state !== 'pre' && <span className="score mono">{t.score}</span>}
            </div>
          ))}
          <dl className="facts">
            <dt>Kickoff</dt><dd>{kickoff(match.date)}</dd>
            {match.venue && <><dt>Venue</dt><dd>{match.venue}</dd></>}
            <dt>Sport</dt><dd>{match.league.sport}</dd>
          </dl>
        </div>
        <div className="panel-block"><StreamForm key={match.key} matchKey={match.key} current={url} /></div>
      </aside>
    </div>
  )
}
