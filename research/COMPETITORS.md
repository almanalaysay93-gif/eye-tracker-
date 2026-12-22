# Competitor and Reference Discovery

Date: 2026-12-22.
Owner: Agent 15 (Competitor and Repository Researcher).
Scope: Up to 3 direct or adjacent eye-donation references, 2 Phase 1 aspirational health references, and 2 Phase 2 design inspirations for horizontal-scrolling 3D editorial craft and serene green-and-white visual direction.

## Direct and Adjacent Eye-Donation References

### S1. Eye Bank Foundation of the Philippines (EBFP / Santa Lucia International Eye Bank of Manila)

- URL: `https://eyebankphil.org/` (public search also cites `eyebankphil.org/e-pledge`).
- Audience and job fit: Highest local relevance for Filipino families referring a deceased loved one for eye donation in the Philippines.
- Observed facts (via host `search_web` only):
  - Operates the Santa Lucia International Eye Bank of Manila (SLIEB) at the UP-PGH Compound, Taft Avenue, Ermita, Manila.
  - Publishes a 24/7 on-call mobile referral number (`+63 917-8935995`) and landlines (`(02) 5310-1994`, `(02) 8714-6996`).
  - Notes Philippine legal frameworks RA 7170 (Organ Donation Act) and RA 7885 in its Hospital Retrieval Program materials.
  - Offers an online voluntary donor pledge flow (`eyebankphil.org/e-pledge`) that generates a temporary donor card code.
  - Public Philippines cornea-donation guidance notes a timely window (ideally within 12 hours of death and before embalming), zero cost to donor families, and preservation of appearance for the wake.
- Observed friction and limitations:
  - Live host `https://eyebankphil.org/` and `https://www.eyebankphil.org/` failed with `net::ERR_CONNECTION_RESET` in Chromium and HTTP `000` in `curl.exe` on 2026-12-22.
  - Desktop (`1440x900`) and mobile (`390x844`) layout, navigation, accessibility, and bilingual Filipino support are **unverified**.
  - Inference: Public materials emphasize living donor pledges and phone retrieval rather than a guided bilingual family referral flow.
- Opportunity for our product: Provide a reliable, mobile-first bilingual English and Filipino family referral intake paired with an always-visible coordinator call path and clear Philippines donation facts.
- Confidence: Low for UI structure (live site unreachable), Medium for Philippines domain facts (corroborated across multiple search results).

### S2. Eversight

- URL: `https://eversightvision.org/`, `https://eversightvision.org/donation`, `https://eversightvision.org/our-focus/donor-family-resources/`.
- Audience and job fit: Direct nonprofit eye bank benchmark serving donor families, recipients, and clinicians.
- Observed strengths (live Playwright probe at `1440x900` and `390x844`, HTTP 200):
  - Dedicated donor family resource page frames eye donation with explicit empathy ("often comes at a time of profound sorrow").
  - Exposes click-to-call phone links (`tel:18002477250`) directly in the DOM on desktop and mobile.
  - Includes a `Skip to content` link (`#main-content`), full semantic landmarks (`header`, `nav`, `main`, `footer`), and zero images missing `alt` attributes (`0` of `23`).
  - Renders with zero horizontal overflow at both `1440px` (`scrollWidth: 1440`) and `390px` (`scrollWidth: 390`).
- Observed friction:
  - Homepage contains no `<h1>` element (`h1s: []`), weakening heading hierarchy for assistive technologies.
  - Top navigation mixes surgeon tissue requests, academy links, fundraising, and donor family links in one dense menu.
  - No language switcher was observed (`lang="en"` only).
  - Unverified states: Form submission behavior, multi-step validation, and logged-in partner portals were not exercised.
- Mobile evidence: Verified at `390x844` with zero horizontal overflow and retained `tel:` links.
- Opportunity for our product: Adopt compassionate grief-aware copy, visible click-to-call coordinator contact, and strong landmark accessibility while separating family referral tasks from institutional clutter.
- Confidence: High for live homepage and subpage DOM structure.

### S3. Eye Bank Association of America (EBAA / RestoreSight)

- URL: `https://restoresight.org/` and `https://restoresight.org/cornea-donation/`.
- Audience and job fit: Adjacent national eye-banking association benchmark with clear public cornea-donation education.
- Observed strengths (live Playwright probe at `1440x900` and `390x844`, HTTP 200):
  - Dedicated `/cornea-donation/` page explains core facts plainly, including that no artificial cornea exists and donated corneas come from deceased human donors.
  - Uses scannable educational sections ("The Donation Process", "What is an eye bank?", and impact metrics).
  - Includes `Skip to primary navigation`, `Skip to main content`, and `Skip to footer` links in DOM text, full landmarks (`header`, `nav`, `main`, `footer`), and zero images missing `alt` (`0` of `33`).
  - Renders with zero horizontal overflow at `1440px` and `390px`.
- Observed friction:
  - Primary navigation prioritizes member eye banks, journals, events, and accreditation rather than an urgent grieving family referral journey.
  - No `tel:` click-to-call link or language switcher was observed on the inspected pages.
  - Unverified states: External eye-bank directory search and contact form submission were not executed.
- Mobile evidence: Verified at `390x844` with zero horizontal overflow (`scrollWidth: 390`).
- Opportunity for our product: Adapt EBAA's myth-busting educational clarity and concise step-by-step donation explanation into horizontal editorial magazine spreads that lead directly into referral submission.
- Confidence: High for live desktop and mobile DOM observations.

## Aspirational Health References (Phase 1)

### S4. Vibrant Wellness

- URL: `https://vibrant-wellness.com/`.
- Audience and job fit: Aspirational interactive healthcare and diagnostics website recognized on Awwwards for 3D and motion-led health storytelling.
- Observed strengths (live Playwright probe at `1440x900` and `390x844`, HTTP 200):
  - Uses ambient `<video>` elements (`2` detected) and structured visual sections to turn technical medical services into an approachable narrative.
  - Mobile viewport (`390x844`) showed zero horizontal overflow (`scrollWidth: 390`).
- Observed friction (cautionary patterns to avoid):
  - Desktop viewport (`1440x900`) exhibited horizontal overflow (`scrollWidth: 1676` vs `innerWidth: 1440`).
  - Accessibility gaps observed: no `<main>` landmark, no skip link, and `31` of `92` images lacked an `alt` attribute.
  - Heavy visual assets and dense test-catalog navigation create cognitive load unsuitable for a grieving family in a time-sensitive window.
  - Unverified states: Scroll-triggered WebGL or GSAP runtime frame rates and reduced-motion fallbacks were not measured.
- Opportunity for our product: Prove that 3D parallax and animated backgrounds must ship with strict `overflow-x` containment, full semantic landmarks, `alt` hygiene, and `prefers-reduced-motion` fallbacks.
- Confidence: High for live DOM and viewport overflow findings.

### S5. Oura

- URL: `https://ouraring.com/`.
- Audience and job fit: Aspirational calm, human-centric health experience combining warm editorial hierarchy with refined motion and clear onboarding.
- Observed strengths (live Playwright probe at `1440x900` and `390x844`, HTTP 200):
  - Warm, restrained headline hierarchy ("Health is a gift") and story-driven social proof ("Real members, real stories of impact").
  - Strong accessibility baseline: explicit `Skip Navigation to Main Content` link, full landmarks (`header`, `nav`, `main`, `footer`), and zero images missing `alt` (`0` of `14`).
  - Zero horizontal overflow at both `1440px` (`scrollWidth: 1440`) and `390px` (`scrollWidth: 390`).
  - Provides a visible locale or language switcher control in the live page.
- Observed friction:
  - Commercial e-commerce framing (cart, checkout offers) does not fit non-commercial eye donation.
  - Unverified states: Interactive scroll animations, Core Web Vitals, and checkout flows were not measured.
- Opportunity for our product: Adopt calm editorial pacing, warm restrained typography, clean language-toggle discoverability, and strict zero-overflow responsive layout while replacing commerce patterns with compassionate referral guidance.
- Confidence: High for live desktop and mobile DOM observations.

## Phase 2 Design Inspirations (Q13, Q16, Q28, Q32)

### S8. Palazzo Monti (Horizontal Editorial Magazine and WebGL Canvas Benchmark)

- URL: `https://www.palazzomonti.org/`.
- Audience and job fit: Awwwards-recognized cultural editorial website pairing horizontal desktop gallery spreads, clean sans typography (`Aeonik`), and a live `<canvas>` background layer.
- Observed strengths (live Playwright probe at `1440x900` and `390x844`, HTTP 200):
  - Desktop viewport (`1440x900`) delivers a full-viewport horizontal magazine experience (`scrollHeight: 921`, `19` internal horizontal containers) with zero document overflow (`scrollWidth: 1440`).
  - Integrates a dedicated `<canvas>` visual layer alongside crisp white editorial surfaces and high-contrast dark typography.
  - Mobile viewport (`390x844`) preserves zero horizontal overflow (`scrollWidth: 390`) while adapting container layout cleanly (`scrollHeight: 10522`).
- Observed friction (cautionary patterns to avoid):
  - Missing `<h1>` element (`h1Text: null`), missing `<main>` and `<nav>` landmarks, missing skip link, and `1` image lacking `alt`.
  - Unverified states: Keyboard arrow navigation across spreads, wheel-to-horizontal smoothness, and `prefers-reduced-motion` pause behavior were not exercised interactively.
- Opportunity for our product: Adopt the crisp desktop horizontal magazine spread pacing paired with a WebGL `<canvas>` atmosphere while enforcing strict WCAG 2.2 AA landmarks, single `<h1>`, keyboard arrow controls, chapter jump buttons, and mobile swipeable spreads with visible page indicators.
- Confidence: High for live desktop and mobile DOM structure.

### S9. Cleveland Clinic (Serene Medical Green-and-White Palette Benchmark)

- URL: `https://my.clevelandclinic.org/`.
- Audience and job fit: Leading clinical healthcare benchmark using a serene, high-trust green-and-white visual identity paired with compassionate patient-first messaging.
- Observed strengths (live Playwright probe at `1440x900` and `390x844`, HTTP 200):
  - Grounded medical green palette (`rgb(27, 118, 56)` `#1B7638` and `rgb(29, 133, 83)` `#1D8553`) paired with generous white surfaces and dark readable body text (`rgb(0, 0, 0)`).
  - Empathetic, clear hero headline ("We're here when you need us") with clean sans typography.
  - Zero images missing `alt` (`0` of `40`) and zero horizontal overflow at both `1440px` (`scrollWidth: 1440`) and `390px` (`scrollWidth: 390`).
- Observed friction (cautionary patterns to avoid):
  - Missing `<main>` and `<nav>` landmarks and no visible skip link detected in the initial DOM probe.
  - Vertical institutional portal layout does not provide horizontal magazine storytelling.
  - Unverified states: Internal clinical forms and interactive modals were not exercised.
- Opportunity for our product: Pair serene botanical/clinical forest green and crisp white surfaces with one warm third accent color (such as muted warm gold or soft sage-amber for glimmer CTA accents) while keeping full semantic landmarks and keyboard accessibility.
- Confidence: High for live desktop and mobile DOM structure and extracted palette evidence.

Note: `threejs.org` (`r188`) was also probed live (HTTP 200) as a technical catalog reference, and MIT repositories `codrops/3DCarousel` (`main@6b4ecd8d86`) and `codrops/HorizontalSmoothScrollLayout` (`main@bc0bbec7cf`) were inspected read-only on GitHub because `tympanus.net` demos hit connection reset and anti-bot 403 responses.

## Adopt, Adapt, and Avoid Recommendations

- **Adopt**:
  - Compassionate, grief-respectful voice and prominent `tel:` click-to-call coordinator button (`S2`).
  - Plain-language corneal donation facts covering eligibility, appearance preservation, zero cost, and timely referral guidance (`S1`, `S3`).
  - Full landmark hygiene (`skip` link, single `<h1>`, `<main>`, `<nav>`, `alt` on all informative images) and zero horizontal overflow at `1440px` and `390px` (`S2`, `S3`, `S5`).
  - Serene clinical green and white primary surface hierarchy with high-contrast text (`S9`) plus one restrained third accent color.
  - Desktop horizontal editorial magazine spreads layered over an ambient WebGL `<canvas>` with zero document overflow (`S8`).
  - Always-reachable English and Filipino language switcher (`S5` pattern adapted to `en` and `fil`).
- **Adapt**:
  - Transform institutional eye-bank education (`S3`) into swipeable/scrollable 3D parallax magazine spreads on Landing (`/`), followed by calm vertical Signup (`/refer`) and Thank You (`/thank-you`) pages.
  - Pair dramatic Three.js depth particles and HyperFrames-style shader atmosphere on desktop with scaled complexity on mobile and static fallback under `prefers-reduced-motion` (`S4`, `S8`).
- **Avoid**:
  - Mixing clinician portals, fundraising, and donor-family referral tasks in one crowded navigation bar (`S2`, `S3`).
  - Missing `<h1>`, `<main>`, `<nav>`, skip links, or image `alt` attributes in motion-heavy editorial layouts (`S4`, `S8`, `S9`).
  - Desktop horizontal document overflow (`S4`) or commercial sales urgency (`S5`).

## Shortlisted References for Agent 11 Teardown

1. **Eversight (`S2`)**: Direct eye-bank benchmark for donor-family empathy, skip links, and click-to-call urgency (Phase 1 teardown complete).
2. **EBAA / RestoreSight (`S3`)**: Educational cornea-donation benchmark for myth clarification and process copy (Phase 1 teardown complete).
3. **Oura (`S5`)**: Calm health editorial pacing, landmark accessibility, and language toggle benchmark (Phase 1 teardown complete).
4. **Palazzo Monti (`S8`)**: Phase 2 horizontal-scrolling editorial magazine plus WebGL `<canvas>` benchmark with zero document overflow.
5. **Cleveland Clinic (`S9`)**: Phase 2 serene medical green-and-white visual palette and compassionate hero benchmark.

Note: `S1` (EBFP, `eyebankphil.org`) remains mandatory Philippines domain context, and `S4` (Vibrant Wellness) remains a negative control for motion accessibility guardrails.

## Focused Questions for Agent 11

- Q1 (Agent 11): How should `S8` horizontal magazine spreads and `S9` green-and-white palette tokens combine with one third accent color in `DESIGN.md` without losing WCAG 2.2 AA contrast on glimmer CTAs?
- Q2 (Agent 11): Which exact accessibility guardrails must wrap the `S8`-inspired desktop horizontal magazine track so keyboard users, screen readers, and `390px` touch users experience zero focus traps or overflow?
