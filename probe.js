// Loaded inside the same sandbox the player uses. Tries what ad scripts try, reports the outcome.
const result = { popup: 'blocked', redirect: 'blocked' }
try { if (window.open('about:blank', '_blank')) result.popup = 'allowed' } catch {}
try { window.top.location.href = 'https://example.com/'; result.redirect = 'allowed' } catch {}
parent.postMessage({ streamcleanProbe: result }, '*')
