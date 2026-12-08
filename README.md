# CHQ 时间轴复盘 · 公开脱敏版

A reusable vertical event-timeline review site. Pure static frontend, zero build, runs on GitHub Pages.

## What's inside

- `index.html` — timeline + two open-question assessment blocks
- `login.html` — invited-access passphrase gate
- `assets/css/style.css` — dual theme (light default / dark), 3D nodes, border particle flow, responsive
- `assets/js/i18n.js` — UI copy dictionary (zh / en)
- `assets/js/data.js` — nodes + assessment data (data-driven)
- `assets/js/app.js` — render, live clock, theme/language toggle, auth gate, background stars

## Features

- Live digital clock linked to an SVG clock hand, refreshed every second.
- One-click Chinese / English switch; light / dark theme switch (persisted locally).
- Alternating 3D timeline, hover lift + gradient border + conic particle rotation; star-field background.
- Five node types: Verified / To verify / Assessment / Source missing / Risk.
- Facts and assessment are physically separated; assessment lists evidence on both sides and open questions only.
- Responsive: two columns on desktop, single column on narrow screens.

## Reuse for another client

1. Copy the whole project; replace `assets/js/data.js` (`nodes`, `judge`) and adjust `i18n.js` copy.
2. Node fields: `id / date{zh,en} / tag / level / source / title{zh,en} / bullets[{zh,en}] / files[{name,ver,sha,k}]`.
3. Before going public, derive a desensitized version: names → role aliases; remove pricing, cycle, internal judgment, leadership attitude, internal paths and fingerprints.

## Note

This is a desensitized capability and method review. It does not represent any client's official position. Some early nodes are reconstructed from later transcripts; time and attribution are pending verification.

© 2026 CHQ Company · All rights reserved.
