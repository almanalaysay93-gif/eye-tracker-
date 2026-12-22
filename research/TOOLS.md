# Research Tools and Environment Verification

Date: 2026-12-22.
Project: SHARE Eye Donation family referral website and web application (`D:\al ai\projects\eye-donation-referral`).
Policy: Zero-cost public and keyless routes only.
Phase: Phase 1 baseline plus Phase 2 consolidated reconciliation for Grill Me Rounds 2 to 4.

## Verification Summary

| Tool or Route | Version or Build | Backend | Outcome | Notes |
| --- | --- | --- | --- | --- |
| `agent-reach version` | `1.6.1` (`uv`) | local CLI | PASS | Verified with `$env:PYTHONUTF8=1` in PowerShell. |
| `agent-reach channels` | `1.6.1` | local CLI | PASS | Listed `github` and `web` as default keyless channels. |
| `agent-reach doctor` | `1.6.1` | local CLI | PASS | Reported `github` and `web` installed with public-first policy. |
| `agent-reach check github` | `1.6.1` | `gh`, `github-api` | PASS | Both `search` and `read` passed without new keys. |
| `agent-reach check web` | `1.6.1` | `exa`, `jina` | FAIL (`RATE_LIMITED`) | Rechecked in Phase 2 reconciliation and still rate-limited on Exa free MCP and Jina. |
| Host `search_web` | built-in | public web search | PASS (fallback) | Used for Philippines eye bank discovery, editorial design references, and Apps Script CORS documentation. |
| `gh api` (read-only) | local GitHub CLI | public REST API | PASS (fallback) | Used to inspect exact default branches, HEAD commit SHAs, SPDX licenses, `package.json`, and script files. |
| Local Playwright Chromium | `chromium-1248` (`chrome.exe`) | headless local browser | PASS (fallback) | Used with `--no-sandbox --disable-quic` at `1440x900` and `390x844` viewports. |

## Exact Commands and Observed Outcomes

1. `agent-reach` version and channel inventory:
   - Command: `$env:PYTHONUTF8=1; agent-reach version; agent-reach channels`
   - Outcome: `ok: true`, version `1.6.1`, install method `uv`.
   - Channel schema facts: `github` exposes `search` and `read` on backends `gh` and `github-api` with `login: null`.
   - Channel schema facts: `web` exposes `search` on backend `exa` and `read` on backends `jina` and `exa` with `login: null`.

2. `agent-reach` channel health checks:
   - Phase 1 command: `$env:PYTHONUTF8=1; agent-reach check github; agent-reach check web`
   - Phase 2 recheck command: `$env:PYTHONUTF8=1; agent-reach check web`
   - Outcome for `github`: `ok: true` across both `search` and `read`.
   - Outcome for `web`: `ok: false` in both Phase 1 and Phase 2 with `RATE_LIMITED` on Exa free MCP and Jina.
   - Compliance action: No Exa API key was configured and the `web` channel was not retried in a loop.

3. `agent-reach` GitHub discovery and repository reads:
   - Phase 1 queries with `$env:PYTHONUTF8=1`:
     - `agent-reach github search "react parallax 3d tilt scroll" --limit 6`
     - `agent-reach github search "threejs interactive background webgl" --limit 6`
     - `agent-reach github search "i18n react lightweight translation" --limit 6`
     - `agent-reach github search "atropos 3d parallax" --limit 5`
     - `agent-reach github search "react-scroll-parallax" --limit 5`
     - `agent-reach github search "vanta 3d animated background" --limit 5`
     - `agent-reach github search "pmndrs drei react-three-fiber" --limit 5`
     - `agent-reach github search "darkroomengineering lenis" --limit 5`
     - `agent-reach github search "react-parallax-tilt" --limit 5`
     - `agent-reach github search "react-i18next" --limit 5`
     - `agent-reach github search "react-hook-form" --limit 5`
     - `agent-reach github search "rosetta i18n lukeed" --limit 5`
   - Phase 2 reconciliation queries with `$env:PYTHONUTF8=1`:
     - `agent-reach github search "mrdoob three.js" --limit 3`
     - `agent-reach github search "greensock GSAP" --limit 3`
     - `agent-reach github search "form to google sheets apps script" --limit 6`
     - `agent-reach github search "google apps script doPost email sheet" --limit 6`
     - `agent-reach github search "html form google sheet email no server" --limit 6`
     - `agent-reach github search "jamiewilson form-to-google-sheets" --limit 3`
     - `agent-reach github search "levinunnink html-form-to-google-sheet" --limit 3`
     - `agent-reach github search "learn-to-send-email-via-google-script-html-no-server" --limit 3`
     - `agent-reach github search "MailApp.sendEmail google sheets form" --limit 6`
     - `agent-reach github search "apps script form email sheets" --limit 6`
     - `agent-reach github search "horizontal scroll parallax react" --limit 6`
     - `agent-reach github search "embla-carousel" --limit 4`
     - `agent-reach github search "swiper parallax horizontal" --limit 5`
     - `agent-reach github search "locomotive-scroll horizontal" --limit 4`
     - `agent-reach github search "nolimits4web swiper" --limit 3`
     - `agent-reach github search "davidjerleke embla-carousel" --limit 3`
     - `agent-reach github search "codrops 3DCarousel" --limit 3`
     - `agent-reach github search "threejs showcase horizontal scroll" --limit 5`
     - `agent-reach github search "green editorial three.js portfolio" --limit 5`
   - Phase 1 `agent-reach github read` targets (10 repositories): `pmndrs/react-three-fiber`, `nolimits4web/atropos`, `jscottsmith/react-scroll-parallax`, `mkosir/react-parallax-tilt`, `tengbao/vanta`, `darkroomengineering/lenis`, `i18next/react-i18next`, `eotechlabs/eo-locale`, `react-hook-form/react-hook-form`, `lukeed/rosetta`.
   - Phase 2 `agent-reach github read` targets (10 repositories): `mrdoob/three.js`, `greensock/GSAP`, `jamiewilson/form-to-google-sheets`, `levinunnink/html-form-to-google-sheet`, `dwyl/learn-to-send-email-via-google-script-html-no-server`, `nolimits4web/swiper`, `davidjerleke/embla-carousel`, `xiel/embla-carousel-wheel-gestures`, `codrops/HorizontalSmoothScrollLayout`, `codrops/3DCarousel`.
   - Outcome: Every `agent-reach github read` command exited with code `0`.

4. Local browser fallback verification:
   - Python package: `playwright` is installed in Python 3.13 (`C:\Users\ORGANTRANSPLANT\AppData\Local\Programs\Python\Python313\Lib\site-packages\playwright`).
   - Local Chromium binary: `%LOCALAPPDATA%\ms-playwright\chromium-1248\chrome-win64\chrome.exe`.
   - Runtime flags: `--no-sandbox --disable-quic` at `1440x900` and `390x844`.
   - Phase 1 live HTTP 200 probes: `eversightvision.org`, `restoresight.org`, `vibrant-wellness.com`, `ouraring.com`, `organdonation.nhs.uk`, `saving-sight.org`.
   - Phase 1 unreachable target: `eyebankphil.org` failed with `net::ERR_CONNECTION_RESET`.
   - Phase 2 live HTTP 200 probes: `palazzomonti.org`, `my.clevelandclinic.org`, `threejs.org`.
   - Phase 2 blocked or unreachable targets (not bypassed): `tympanus.net` demos and `orrisparis.com` hit `net::ERR_CONNECTION_RESET` or anti-bot 403, and `seed.com`, `kew.org`, and `onemedical.com` returned HTTP 403 or challenge pages.

## Zero-Cost and Safety Compliance

No API keys were created, read, or configured.
No paid services, trials, or credits were used.
No account logins, cookie imports, challenge bypasses, or form submissions occurred.
No candidate repositories were cloned, installed, or executed.
All research files live strictly under `D:\al ai\projects\eye-donation-referral\research\`.
