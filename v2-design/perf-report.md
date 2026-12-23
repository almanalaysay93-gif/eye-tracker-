# Wave 4 performance review

Field INP remains open. The local tests meet the initial JS, LCP and CLS targets.

Chromium 1243 ran the prerendered production build on localhost with no CPU or network limits. The phone profile uses a 390 by 844 viewport. The desktop profile uses 1440 by 900. Each result represents one run. The test sampled LCP and CLS 2.1 seconds after DOMContentLoaded, before scroll.

| Profile | LCP in ms | CLS |
|---|---:|---:|
| Phone | 712 | 0 |
| Phone with reduced motion | 612 | 0 |
| Desktop | 740 | 0.000113 |

Initial scripts total 171,635 bytes after gzip, down from 371,290. This count excludes the deferred renderer. The first scroll can still load about 200 KB of additional compressed code. Vite warns about the size of the Three.js chunk.

The phone test measured 24 to 40 ms for recorded events when the user opened Contents and pressed Escape. This sample cannot establish field INP. The 60-frame scroll sample averaged 100.6 frames per second on the test host. Physical phone performance remains unknown.

The eye has 2,448 triangles per the Wave 3 test record. The renderer caps DPR at 2. With WebGL disabled, the poster remained after scroll. With JavaScript disabled, the prerendered page contained seven scenes and the poster.

Run check.mjs and lab.mjs in v2-design/qa/wave4 against the preview on port 4186. See results.log, lab.log and gates.log in that folder.
