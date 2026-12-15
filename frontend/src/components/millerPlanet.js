/**
 * Our own drawing of Miller's planet: an astronaut knee-deep in a grey ocean,
 * a lander behind, a giant wave on the horizon, under a hazy sepia sky.
 * Original artwork (not a film still), shared by the website and the brand covers.
 *
 * Returns an SVG string. The world is wide (sky and sea run far left and right),
 * so any banner can crop it with its own viewBox.
 */

const SKY = ['#ece3cc', '#d3c8ac', '#aaa594']
const SEA = ['#8b928c', '#5b6461', '#3c4442']

// Same pseudo-random strokes every time, so the picture never changes.
function rng(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function waves(id) {
  const r = rng(7)
  let out = ''
  for (let y = 300; y < 520; y += 6 + (y - 300) * 0.05) {
    const depth = (y - 290) / 230 // 0 far, 1 near
    const w = 14 + depth * 70
    const step = w * (1.6 + r())
    for (let x = -900 + r() * step; x < 2600; x += step) {
      const h = 1 + depth * 5
      const o = (0.18 + depth * 0.32) * (0.6 + r() * 0.4)
      out += `<path d="M${x.toFixed(0)} ${y.toFixed(1)}q${(w / 2).toFixed(1)} ${(-h).toFixed(1)} ${w.toFixed(1)} 0" stroke="#e9ece5" stroke-opacity="${o.toFixed(2)}" stroke-width="${(0.8 + depth * 2).toFixed(1)}" fill="none" stroke-linecap="round" class="${id}-ripple"/>`
    }
  }
  return out
}

function astronaut(x, base, scale, id) {
  return `<g transform="translate(${x} ${base}) scale(${scale})">
    <ellipse cx="0" cy="16" rx="34" ry="20" fill="#fff" fill-opacity=".07"/>
    <rect x="-30" y="-152" width="60" height="74" rx="10" fill="#b5ae9f"/>
    <rect x="-28" y="-66" width="25" height="66" rx="9" fill="#e7e2d6"/>
    <rect x="3" y="-66" width="25" height="66" rx="9" fill="#d3ccbe"/>
    <rect x="-33" y="-142" width="66" height="82" rx="18" fill="#eeeae0"/>
    <rect x="9" y="-140" width="22" height="78" rx="11" fill="#d2cbbd"/>
    <rect x="-33" y="-70" width="66" height="9" rx="3" fill="#a59f92"/>
    <rect x="-15" y="-121" width="30" height="19" rx="3" fill="#8c877d"/>
    <circle cx="8" cy="-111.5" r="3.2" fill="#e8602c"/>
    <rect x="-48" y="-134" width="17" height="64" rx="8.5" fill="#e4dfd3" transform="rotate(9 -40 -134)"/>
    <rect x="31" y="-134" width="17" height="64" rx="8.5" fill="#cfc8ba" transform="rotate(-9 40 -134)"/>
    <circle cx="-48" cy="-70" r="9" fill="#bdb6a8"/>
    <circle cx="48" cy="-70" r="9" fill="#b2ab9d"/>
    <circle cx="0" cy="-168" r="28" fill="#f2eee5"/>
    <path d="M28 -168a28 28 0 0 1 -28 28v-6a22 22 0 0 0 22 -22z" fill="#d6cfc2"/>
    <ellipse cx="4" cy="-166" rx="19" ry="15" fill="#2a2e2f"/>
    <path d="M-8 -175q8 -7 20 -2" stroke="#f5efe2" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M6 -156q8 0 12 -6" stroke="#e8602c" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="1" rx="44" ry="6" fill="none" stroke="#eef0ea" stroke-opacity=".55" stroke-width="2" class="${id}-ring"/>
    <ellipse cx="0" cy="3" rx="70" ry="10" fill="none" stroke="#eef0ea" stroke-opacity=".3" stroke-width="2" class="${id}-ring ${id}-ring2"/>
    <ellipse cx="0" cy="5" rx="100" ry="14" fill="none" stroke="#eef0ea" stroke-opacity=".14" stroke-width="2" class="${id}-ring ${id}-ring3"/>
  </g>`
}

export function millerPlanetSVG({ viewBox = '0 0 1200 500', align = 'xMidYMax slice', astro = 700, animate = false, id = 'mp', label = true } = {}) {
  const style = animate
    ? `<style>
      .${id}-wave{animation:${id}-rise 14s ease-in-out infinite alternate;transform-box:fill-box}
      .${id}-ring{transform-box:fill-box;transform-origin:center;animation:${id}-ring 4s ease-out infinite}
      .${id}-ring2{animation-delay:1.3s}.${id}-ring3{animation-delay:2.6s}
      @keyframes ${id}-rise{from{transform:translateY(26px)}to{transform:translateY(-6px)}}
      @keyframes ${id}-ring{from{transform:scale(.7);opacity:0}30%{opacity:1}to{transform:scale(1.15);opacity:0}}
      @media (prefers-reduced-motion:reduce){.${id}-wave,.${id}-ring{animation:none}}
    </style>`
    : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="${align}" ${label ? 'role="img" aria-label="Drawing of Miller\'s planet: an astronaut stands knee-deep in a grey ocean, a lander behind him and a giant wave on the horizon"' : 'aria-hidden="true"'}>
  ${style}
  <defs>
    <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[0]}"/><stop offset=".6" stop-color="${SKY[1]}"/><stop offset="1" stop-color="${SKY[2]}"/></linearGradient>
    <linearGradient id="${id}-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SEA[0]}"/><stop offset=".45" stop-color="${SEA[1]}"/><stop offset="1" stop-color="${SEA[2]}"/></linearGradient>
    <linearGradient id="${id}-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9ada4"/><stop offset="1" stop-color="#6f7773"/></linearGradient>
    <radialGradient id="${id}-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffaf0" stop-opacity=".75"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient>
    <filter id="${id}-haze" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <rect x="-2000" y="-800" width="5000" height="1100" fill="url(#${id}-sky)"/>
  <ellipse cx="620" cy="190" rx="560" ry="170" fill="url(#${id}-glow)"/>
  <g class="${id}-wave">
    <path d="M-2000 292 L760 292 C840 292 900 226 990 182 C1060 150 1130 152 1168 180 C1150 182 1132 196 1138 212 C1178 240 1240 276 1320 288 L3000 292 Z" fill="url(#${id}-wall)"/>
    <path d="M900 236 C950 200 1010 166 1080 160 C1120 158 1150 166 1166 180" stroke="#f3f1e8" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>
  <rect x="-2000" y="288" width="5000" height="400" fill="url(#${id}-sea)"/>
  <rect x="-2000" y="276" width="5000" height="24" fill="#f4efe2" fill-opacity=".35" filter="url(#${id}-haze)"/>
  ${waves(id)}
  <g>
    <path d="M340 334 L364 282 L548 272 L606 302 L602 334 Z" fill="#43443e"/>
    <path d="M364 282 L548 272 L566 284 L378 294 Z" fill="#7a786e"/>
    <path d="M548 272 L606 302 L590 304 L566 284 Z" fill="#5d5c54"/>
    <path d="M520 284 L560 283 L585 300 L528 302 Z" fill="#23262a"/>
    <rect x="412" y="296" width="44" height="38" rx="3" fill="#1f211e"/>
    <path d="M448 275 L474 240 L490 273 Z" fill="#5a5951"/>
    <rect x="330" y="328" width="290" height="12" fill="${SEA[0]}" fill-opacity=".9"/>
    <ellipse cx="472" cy="333" rx="150" ry="7" fill="none" stroke="#eef0ea" stroke-opacity=".35" stroke-width="1.6"/>
  </g>
  ${astronaut(500, 334, 0.42, id)}
  ${astronaut(astro, 412, 1, id)}
</svg>`
}
