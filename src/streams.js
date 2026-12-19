// Sandbox for every embedded player. Deliberately missing: allow-popups, allow-top-navigation*,
// allow-downloads, allow-forms, allow-modals — so embeds can play but cannot open tabs,
// redirect this page, drop files or throw alert() dialogs.
export const SANDBOX = 'allow-scripts allow-same-origin allow-presentation'

// Turns a pasted link into something the player can show. Returns null for anything unsafe.
export function toSource(raw, { origin, hostname }, prefs = {}) {
  let u
  try { u = new URL(String(raw).trim()) } catch { return null }
  if (u.protocol !== 'https:') return null
  // Same-origin content + allow-scripts + allow-same-origin could lift its own sandbox.
  if (u.origin === origin) return null
  const host = u.hostname.replace(/^(www|m)\./, '')
  const auto = prefs.autoplay ? 1 : 0
  const mute = prefs.muted ? 1 : 0

  let yt = null
  if (host === 'youtu.be') yt = u.pathname.slice(1)
  if (host === 'youtube.com' || host === 'youtube-nocookie.com')
    yt = u.searchParams.get('v') || u.pathname.match(/^\/(?:live|embed|shorts)\/([\w-]+)/)?.[1]
  if (yt && /^[\w-]{6,}$/.test(yt))
    return { kind: 'iframe', label: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=${auto}&mute=${mute}&rel=0` }

  if (host === 'twitch.tv') {
    const channel = u.pathname.split('/')[1]
    if (/^\w+$/.test(channel || ''))
      return { kind: 'iframe', label: 'Twitch', src: `https://player.twitch.tv/?channel=${channel}&parent=${hostname}&autoplay=${!!auto}&muted=${!!mute}` }
  }

  if (/\.(mp4|webm|ogv|m3u8)$/i.test(u.pathname)) return { kind: 'video', label: 'Video file', src: u.href }
  return { kind: 'iframe', label: host, src: u.href }
}
