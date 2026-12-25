# Deploying

1. Commit your changes on `main`.
2. Run `npm run release:deploy`. It builds, prepares each page, runs the lints, checks that the referral address is in the build, and pushes to `gh-pages`.

`npm run release` does the same without publishing. Page preparation needs Chrome or Edge installed (or set `CHROMIUM_PATH`).

The address that connects the referral form to SHARE is not in this repo. The script reads it from the live site. If the Apps Script moves to a new address, put `VITE_APPS_SCRIPT_URL=<new address>` in `.env.local` (ignored by git) for the next deploy.

Do not publish the output of a plain `vite build`: it has no referral address, so referrals would fail, and it lacks the prepared pages for `/refer`, `/privacy` and `/thank-you`.
