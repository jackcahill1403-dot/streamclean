# StreamClean

A clean, private sports dashboard: live scores and fixtures (Premier League, LaLiga, Champions League, NBA, NFL, NHL) with a locked-down player for stream links you add yourself.

## Run it

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build: `npm run build`, then `npm run preview` (or host the `dist/` folder anywhere static).
Self-check for the link parser and sandbox flags: `npm test`.

## How it works

- **Match data** comes from ESPN's public scoreboard API (today + next two days), refreshed every 90 seconds. No backend.
- **Streams**: open a match, paste a link (an embed page, YouTube, Twitch, or a direct .mp4/.webm file). Links are saved in this browser only (localStorage).
- **Popup and redirect protection**: every embed runs in `<iframe sandbox="allow-scripts allow-same-origin allow-presentation">`. With no `allow-popups`, `allow-top-navigation`, `allow-downloads`, `allow-forms` or `allow-modals`, an embed cannot open tabs or windows, redirect this page, start downloads or show dialogs. The page's own Content Security Policy allows only its own scripts. Settings → *Run protection test* runs a probe inside the same sandbox and reports what it was able to do.
- Protection cannot be turned off. A player that only works with popups or top-level redirects is not supported.
