import { useEffect, useState } from 'react'
import { update, useStore } from './store.js'
import { SANDBOX } from './streams.js'

// Runs public/probe.js inside the exact sandbox the player uses and reports what it could do.
function ProtectionTest() {
  const [result, setResult] = useState(null)
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (!run) return
    const onMsg = (e) => { if (e.data?.streamcleanProbe) setResult(e.data.streamcleanProbe) }
    addEventListener('message', onMsg)
    return () => removeEventListener('message', onMsg)
  }, [run])

  const ok = (v) => <b className={v === 'blocked' ? 'good' : 'bad'}>{v}</b>
  return (
    <div className="probe">
      <button className="btn" onClick={() => { setResult(null); setRun((n) => n + 1) }}>Run protection test</button>
      {run > 0 && <iframe key={run} src="probe.html" sandbox={SANDBOX} title="Protection test" hidden />}
      {result && <p className="mono">Popup attempt: {ok(result.popup)} · Redirect attempt: {ok(result.redirect)}</p>}
      {run > 0 && !result && <p className="hint">Running…</p>}
    </div>
  )
}

const Toggle = ({ label, hint, checked, onChange }) => (
  <label className="toggle">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span><b>{label}</b>{hint && <small>{hint}</small>}</span>
  </label>
)

export default function Settings() {
  const { prefs, streams } = useStore()
  const saved = Object.keys(streams).length
  const set = (patch) => update('prefs', patch)

  return (
    <div className="settings">
      <section className="panel-block">
        <h2>Theme</h2>
        <div className="chips" role="radiogroup" aria-label="Theme">
          {[['dark', 'Dark'], ['oled', 'Pure black'], ['light', 'Light']].map(([id, name]) => (
            <button key={id} role="radio" aria-checked={prefs.theme === id} className="chip" onClick={() => set({ theme: id })}>{name}</button>
          ))}
        </div>
      </section>

      <section className="panel-block">
        <h2>Player</h2>
        <Toggle label="Autoplay streams" hint="Browsers only autoplay when the stream starts muted." checked={prefs.autoplay} onChange={(v) => set({ autoplay: v })} />
        <Toggle label="Start muted" checked={prefs.muted} onChange={(v) => set({ muted: v })} />
        <Toggle label="Open matches in theater mode" hint="Wide player, no ticker." checked={prefs.theater} onChange={(v) => set({ theater: v })} />
      </section>

      <section className="panel-block">
        <h2>Popup protection <span className="badge live">On</span></h2>
        <ul className="shield">
          <li>Popups and new tabs from embeds are blocked</li>
          <li>Embeds can't redirect this page</li>
          <li>Embeds can't start downloads or show alert dialogs</li>
          <li>This page runs only its own scripts (Content Security Policy)</li>
          <li>Only https:// stream links are accepted</li>
        </ul>
        <p className="hint mono">sandbox="{SANDBOX}"</p>
        <ProtectionTest />
        <p className="hint">Protection can't be switched off. A player that won't work without popups or redirects isn't supported — use the broadcaster's own site for that stream.</p>
      </section>

      <section className="panel-block">
        <h2>Saved streams</h2>
        <p>{saved ? `${saved} stream link${saved > 1 ? 's' : ''} saved on this device.` : 'No stream links saved.'}</p>
        {saved > 0 && <button className="btn" onClick={() => update('streams', Object.fromEntries(Object.keys(streams).map((k) => [k, undefined])))}>Remove all stream links</button>}
      </section>
    </div>
  )
}
