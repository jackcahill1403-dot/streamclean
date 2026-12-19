import assert from 'node:assert/strict'
import { toSource, SANDBOX } from './streams.js'

const loc = { origin: 'http://localhost:5173', hostname: 'localhost' }
const on = { autoplay: true, muted: true }

assert.equal(toSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ', loc, on).src,
  'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1&rel=0')
assert.match(toSource('https://youtu.be/dQw4w9WgXcQ', loc).src, /embed\/dQw4w9WgXcQ\?autoplay=0&mute=0/)
assert.match(toSource('https://youtube.com/live/abcDEF123', loc).src, /embed\/abcDEF123/)
assert.equal(toSource('https://twitch.tv/somechannel', loc, on).src,
  'https://player.twitch.tv/?channel=somechannel&parent=localhost&autoplay=true&muted=true')
assert.equal(toSource('https://cdn.example.com/a/b.MP4', loc).kind, 'video')
assert.equal(toSource('https://player.example.com/embed/9', loc).kind, 'iframe')

for (const bad of ['javascript:alert(1)', 'http://example.com/x', 'data:text/html,hi', 'not a url', '', 'http://localhost:5173/probe.html'])
  assert.equal(toSource(bad, loc), null, bad)

for (const flag of ['allow-popups', 'allow-top-navigation', 'allow-downloads', 'allow-modals', 'allow-forms'])
  assert.ok(!SANDBOX.includes(flag), flag)

console.log('streams: all checks passed')
