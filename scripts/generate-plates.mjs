// Generates the duotone print plates for TD-2.0.0 (spec section 5).
// Every colour comes from src/styles/tokens.css, so the plates follow the tokens.
// Usage: node scripts/generate-plates.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8');
const OUT = path.join(ROOT, 'public/plates');

function token(name) {
  const match = TOKENS.match(new RegExp(`${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`Token ${name} not found in tokens.css`);
  const value = match[1].trim();
  const ref = value.match(/^var\((--[a-z0-9-]+)\)$/);
  return ref ? token(ref[1]) : value;
}

const INK = token('--color-plate-ink');
const PAPER = token('--color-plate-paper');
const ON_BAND = token('--color-ink-on-band');
const STAT = token('--color-stat-on-band');

const grainFilter = (id, opacity) => `
  <filter id="${id}" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" seed="7"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${opacity} 0"/>
    <feComposite operator="in" in2="SourceGraphic"/>
  </filter>`;

function grain() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" seed="3"/><feColorMatrix type="saturate" values="0"/></filter>
  <rect width="200" height="200" filter="url(#n)"/>
</svg>
`;
}

function coverLens() {
  // 4 / 5 plate: light passing through a lens. Concentric rings, two duotone values.
  const cx = 230;
  const cy = 230;
  const rings = [];
  for (let i = 0; i < 22; i += 1) {
    const r = 18 + i * 17;
    const width = Math.max(1, 9 - i * 0.35);
    const op = (0.92 - i * 0.035).toFixed(3);
    rings.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="${width.toFixed(2)}" stroke-opacity="${op}"/>`);
  }
  const rays = [];
  for (let i = 0; i < 9; i += 1) {
    const y = 300 + i * 22;
    rays.push(`<line x1="0" y1="${y}" x2="400" y2="${y - 120}" stroke="${INK}" stroke-width="1" stroke-opacity="${(0.28 - i * 0.025).toFixed(3)}"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="glow" cx="0.575" cy="0.46" r="0.55">
      <stop offset="0" stop-color="${PAPER}"/>
      <stop offset="0.35" stop-color="${PAPER}"/>
      <stop offset="1" stop-color="${INK}" stop-opacity="0.85"/>
    </radialGradient>
    ${grainFilter('g', 0.22)}
  </defs>
  <rect width="400" height="500" fill="${PAPER}"/>
  <rect width="400" height="500" fill="url(#glow)"/>
  ${rays.join('\n  ')}
  ${rings.join('\n  ')}
  <circle cx="${cx}" cy="${cy}" r="10" fill="${PAPER}"/>
  <rect width="400" height="500" fill="${INK}" filter="url(#g)"/>
</svg>
`;
}

function stillWindow() {
  // 3 / 2 plate: soft window light. Bands and soft rectangles, two duotone values.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="fall" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${PAPER}"/>
      <stop offset="1" stop-color="${INK}" stop-opacity="0.55"/>
    </linearGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="14"/></filter>
    ${grainFilter('g', 0.2)}
  </defs>
  <rect width="600" height="400" fill="${INK}"/>
  <g filter="url(#soft)">
    <polygon points="150,0 330,0 470,400 210,400" fill="url(#fall)"/>
    <polygon points="350,0 450,0 590,400 500,400" fill="${PAPER}" fill-opacity="0.55"/>
  </g>
  <g stroke="${INK}" stroke-width="10" stroke-opacity="0.85">
    <line x1="240" y1="0" x2="345" y2="400"/>
    <line x1="400" y1="0" x2="545" y2="400"/>
    <line x1="168" y1="120" x2="560" y2="150"/>
  </g>
  <rect x="40" y="300" width="520" height="100" fill="${INK}" fill-opacity="0.65" filter="url(#soft)"/>
  <rect width="600" height="400" fill="${PAPER}" filter="url(#g)"/>
</svg>
`;
}

function corneaLine() {
  // Static line diagram, eye in profile with the cornea arc marked. Stroke only.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 280" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="150" cy="140" r="90" stroke="${ON_BAND}" stroke-width="2"/>
  <path d="M 70 98 A 52 52 0 0 0 70 182" stroke="${STAT}" stroke-width="5"/>
  <path d="M 84 110 C 96 124 96 156 84 170" stroke="${ON_BAND}" stroke-width="2"/>
  <ellipse cx="104" cy="140" rx="10" ry="26" stroke="${ON_BAND}" stroke-width="2"/>
  <path d="M 240 140 L 268 140" stroke="${ON_BAND}" stroke-width="2"/>
  <circle cx="232" cy="140" r="4" stroke="${ON_BAND}" stroke-width="2"/>
  <path d="M 44 70 L 62 92" stroke="${STAT}" stroke-width="1.5"/>
  <circle cx="40" cy="64" r="4" stroke="${STAT}" stroke-width="1.5"/>
</svg>
`;
}

fs.mkdirSync(OUT, { recursive: true });
const files = {
  'grain.svg': grain(),
  'cover-lens.svg': coverLens(),
  'still-window.svg': stillWindow(),
  'cornea-line.svg': corneaLine(),
};
for (const [name, body] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, name), body);
  console.log(`wrote public/plates/${name} (${body.length} bytes)`);
}
