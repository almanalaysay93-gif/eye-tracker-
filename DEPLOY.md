# Deploying

1. Commit your changes on `main`.
2. Run `npm run release:deploy`. It builds, prepares each page, runs the lints, checks that the referral address is in the build, and pushes to `gh-pages`.

`npm run release` does the same without publishing. Page preparation needs Chrome or Edge installed (or set `CHROMIUM_PATH`).

If the SHARE Apps Script is ever redeployed at a new address, update `VITE_APPS_SCRIPT_URL` in `.env.production`.

Do not publish the output of a plain `vite build`: it lacks the prepared pages for `/refer`, `/privacy` and `/thank-you`.
