/** Each paper layer moves with its parent wing or tail at the shoulder or rump. */
export function Dove() {
  const ivory = 'url(#dove-ivory)';
  const green = 'url(#dove-green)';
  const gold = 'url(#dove-gold)';
  const cut = 'url(#dove-cut)';
  return (
    <div className="pc-dove" data-dove aria-hidden="true">
      <svg viewBox="0 0 240 190" className="pc-dove__svg" focusable="false">
        <defs>
          <linearGradient id="dove-ivory" x1="0" y1="0" x2=".4" y2="1">
            <stop stopColor="var(--dove-highlight)" />
            <stop offset=".62" stopColor="var(--dove-paper)" />
            <stop offset="1" stopColor="var(--dove-fold)" />
          </linearGradient>
          <linearGradient id="dove-green" x2=".6" y2="1">
            <stop stopColor="var(--color-ink-deep-strong)" />
            <stop offset=".65" stopColor="var(--color-ink-deep)" />
            <stop offset="1" stopColor="var(--dove-sage)" />
          </linearGradient>
          <linearGradient id="dove-gold" x2=".3" y2="1">
            <stop stopColor="var(--dove-honey)" />
            <stop offset="1" stopColor="var(--decor-gold)" />
          </linearGradient>
          <filter id="dove-cut" x="-30%" y="-40%" width="170%" height="200%" colorInterpolationFilters="sRGB">
            <feDropShadow dx="-1" dy="2.5" stdDeviation="1.8" floodColor="var(--dove-shadow)" floodOpacity=".62" />
          </filter>
          <filter id="dove-grain" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".84" numOctaves="3" seed="11" result="fiber" />
            <feColorMatrix in="fiber" type="saturate" values="0" result="paper" />
            <feComponentTransfer in="paper" result="subtle">
              <feFuncA type="linear" slope=".24" />
            </feComponentTransfer>
            <feComposite in="subtle" in2="SourceGraphic" operator="in" result="grain" />
            <feBlend in="SourceGraphic" in2="grain" mode="soft-light" />
          </filter>
        </defs>
        <g filter="url(#dove-grain)" fill={ivory}>
          <g className="pc-dove__far-wing" data-dove-part="far-wing">
            <path fill={green} d="M126 111Q139 35 186 13Q177 41 193 48Q171 89 161 109Z" />
            <path filter={cut} d="M144 106Q146 37 203 5Q188 24 189 48Q185 81 161 108Z" />
            <path filter={cut} d="M151 108Q171 49 219 22C199 47 208 75 164 107Z" />
            <path filter={cut} d="M150 111Q185 68 171 16C149 47 147 64 150 111Z" />
            <path filter={cut} d="M155 108Q169 63 147 33Q135 80 155 108Z" />
            <path filter={cut} d="M150 111Q155 84 134 56Q125 92 150 111Z" />
          </g>
          <g className="pc-dove__tail" data-dove-part="tail">
            <path fill={green} d="M114 119Q76 163 39 182Q24 190 23 177Q10 175 16 162Q3 155 11 144Q18 135 114 119Z" />
            <path filter={cut} d="M117 117Q86 161 45 181C29 188 25 175 38 163L82 129Z" />
            <path filter={cut} d="M115 118Q69 154 37 167C16 175 10 164 24 153Q52 130 115 118Z" />
            <path fill={gold} filter={cut} d="M109 120Q68 151 35 155Q18 151 38 142Q69 130 109 120Z" />
            <path filter={cut} d="M111 117Q58 141 23 143Q-1 142 17 131Q53 115 111 117Z" />
          </g>
          <g className="pc-dove__body" data-dove-part="body">
            <path fill={green} filter={cut} d="M66 164Q103 114 149 100C180 96 186 64 212 79L223 88C192 92 199 123 161 132Q105 144 66 164Z" />
            <path fill={gold} d="M213 82Q227 82 236 92L214 89Z" />
            <path filter={cut} d="M70 149Q99 118 140 101C173 110 181 67 202 73Q215 74 222 87C187 82 198 115 157 126Q105 135 70 149Z" />
            <path fill="var(--color-ink-deep-strong)" d="M200 80Q206 76 211 82Q205 85 200 80Z" />
          </g>
          <g className="pc-dove__near-wing" data-dove-part="near-wing">
            <path fill={green} filter={cut} d="M158 109C121 145 61 129 40 92Q25 69 16 43Q40 63 48 47Q48 25 58 12Q84 71 158 109Z" />
            <path fill={green} filter={cut} d="M135 113Q66 135 27 69Q61 89 135 113Z" />
            <path fill={green} filter={cut} d="M126 106Q66 114 38 35Q77 78 126 106Z" />
            <path filter={cut} d="M144 113Q93 143 56 102Q88 114 144 113Z" />
            <path filter={cut} d="M146 111Q82 131 47 76Q98 102 146 111Z" />
            <path filter={cut} d="M146 110Q71 111 49 48Q101 94 146 110Z" />
            <path filter={cut} d="M145 108Q78 97 58 22Q92 64 145 108Z" />
            <path filter={cut} d="M151 109Q93 92 78 8C97 40 131 59 151 109Z" />
            <path fill={gold} filter={cut} d="M158 109C138 105 111 74 98 22C119 51 137 49 158 109Z" />
            <path filter={cut} d="M171 99C150 121 125 103 111 79C137 104 142 69 171 99Z" />
          </g>
        </g>
      </svg>
    </div>
  );
}
