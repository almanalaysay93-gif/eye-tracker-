import { plate } from '../scenes/shared';

// Source contours are traced in a 400-unit square. The outer viewBox restores
// the composition and leaves room for the independent print layers.
const subjects = {
  sight: {
    file: '17-sight.webp',
    path: 'M12 202 Q104 133 206 98 Q282 68 347 99 L370 84 Q362 106 332 125 L388 108 Q362 145 319 151 Q336 175 378 198 Q339 257 294 276 Q125 301 12 202Z',
  },
  coordinator: {
    file: '21-coordinator.webp',
    path: 'M1 288 Q17 256 40 252 L89 237 L103 230 C86 217 87 199 96 189 Q96 170 124 162 L120 154 Q105 145 110 123 Q101 105 115 86 C138 15 212 -8 250 22 Q281 32 285 74 Q294 98 283 133 L289 155 L304 176 L313 211 L298 240 L355 260 Q372 271 398 365 L377 376 L352 373 L316 383 L274 379 L230 392 L196 384 L143 394 L92 380 L51 386 L4 372Z',
  },
  family: {
    file: '20-timing.webp',
    path: 'M2 246 Q9 204 60 196 L66 184 L90 197 Q95 127 129 127 Q157 124 172 154 Q206 125 230 162 L235 180 Q257 151 292 184 L315 193 Q339 198 356 231 Q382 274 381 303 L362 304 L318 333 L289 356 L238 343 L187 342 L146 331 L103 346 L63 339 L37 306 L4 288Z',
  },
  conversation: {
    file: '11-family-conversation.webp',
    path: 'M1 355 L10 301 Q25 223 67 198 L70 186 Q41 198 34 161 Q26 130 54 106 C64 26 125 40 133 103 L134 143 L141 172 L136 180 Q142 216 113 216 L110 220 Q142 227 148 286 L162 344 L148 362 L151 388 L118 381 L73 397 L36 382 L6 387Z M244 371 L254 310 Q265 247 298 252 L286 239 Q264 242 265 212 L259 191 L263 165 Q244 83 281 83 Q319 40 352 120 Q399 172 374 233 Q395 235 400 270 L398 374 L354 391 L321 385 L281 398 L242 387Z',
  },
  referral: { file: 'referral-team.webp', path: '' },
  caller: {
    file: '22-stay-connected.webp',
    path: 'M25 354 L42 321 L71 260 L81 247 L85 202 L103 169 L134 158 L143 148 L148 150 L151 115 C112 66 166 21 219 38 Q282 30 296 67 C329 88 305 161 283 179 L282 210 L302 212 L319 237 L395 274 L399 352 L375 370 L321 384 L279 377 L203 397 L136 380 L83 387 L28 368Z',
  },
};

export function EditorialCutout({ subject }: { readonly subject: keyof typeof subjects }) {
  const { file, path } = subjects[subject];
  const id = 'press-' + subject;
  const wide = subject === 'conversation';
  const rays = subject === 'sight' || subject === 'caller';
  const family = subject === 'family';
  return (
    <svg className={`pc-cutout pc-print pc-print--${subject}`} viewBox="0 0 440 440" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={id}><path d={path} /></clipPath>
        <pattern id={id + '-dots'} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.25" fill="var(--color-ink-deep)" />
        </pattern>
      </defs>
      <g className="pc-piece">
        {rays ? (
          <g transform="translate(220 214)">
            <circle r="141" fill="var(--paper-tab)" />
            {Array.from({ length: 24 }, (_, index) => (
              <path key={index} fill="var(--paper-tab)" transform={`rotate(${index * 15})`} d="M-12 -126 L-4 -191 L6 -184 L13 -125Z" />
            ))}
          </g>
        ) : (
          <path fill={wide ? 'var(--color-border-hairline)' : 'var(--paper-tab)'} d="M31 225 L47 156 89 91 167 54 232 45 320 64 368 110 402 185 396 261 351 329 280 364 160 371 78 321Z" />
        )}
        <circle cx={family || wide ? 165 : 302} cy="174" r="129" fill={`url(#${id}-dots)`} />
      </g>
      <g className="pc-piece pc-print__subject">
        <g transform={wide ? 'translate(3 36) scale(1.08 .88)' : family ? 'translate(16 -40) scale(1.04 1.14)' : 'translate(20 12)'}>
          <image href={plate(file)} width="400" height="400" preserveAspectRatio="none" clipPath={path ? `url(#${id})` : undefined} />
        </g>
      </g>
      <g className="pc-piece" stroke="var(--color-ink-deep)" strokeWidth="4" fill="none" strokeLinecap="round">
        {!rays && subject !== 'coordinator' && (
          <path d="M50 120L19 109M61 98L35 74M82 83L66 51" />
        )}
        <path stroke="var(--decor-gold)" d="M237 405 Q302 385 398 389 M270 411 Q321 399 368 400" />
      </g>
    </svg>
  );
}
