<p align="center">
  <img src="assets/logo-192.png" alt="GreenCard360 logo" width="120">
</p>

<h1 align="center">GreenCard360</h1>
<p align="center"><b>Your complete Green Card tracking companion</b></p>

GreenCard360 turns the raw JSON from your USCIS online account into a readable I-485 timeline: lanes for receipt, biometrics, evidence, interview and decision, plain-English meanings for event codes, appointment countdowns, and change highlighting between refreshes.

**Everything stays in your browser. Nothing is uploaded to any server.**

## Features
- Lane-by-lane timeline and stage pipeline
- Decoded event codes (NIEM v5.0 list plus community-described codes)
- Visa Bulletin panel (auto-updated): latest cutoff dates (Final Action and Dates for Filing), which chart USCIS accepts, and a check of your own priority date
- AI forecast tab: predicted Final Action and Dates for Filing cutoffs for the next bulletin, with hold/advance/retrogress odds and your own chance of becoming current
- "Since your last check" panel that lists new events after each refresh
- Appointment countdown, reminders and personal notes
- Days since filing, days since last event and longest gap
- Change highlighting when you paste a fresh copy
- Share studio: anonymous timeline images and Reddit-ready text (receipt number and name are never drawn)
- Daylight light theme by default (dark theme available), four export styles (Daylight, Sky, Sunrise, Midnight), privacy blur, receipt-number toggle

## Use it
1. Sign in at [myaccount.uscis.gov](https://myaccount.uscis.gov) in your browser.
2. Open the USCIS case-status API link shown in the app's **Add case** dialog, after entering your receipt number.
3. Select all (Ctrl+A), copy (Ctrl+C), and paste into GreenCard360.

Run it locally by opening `index.html`, or host it with GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).

## Updating the Visa Bulletin data (automatic)
Nothing to edit by hand. `.github/workflows/update-visa-bulletin.yml` runs every 6 hours, looks for the next month's bulletin on travel.state.gov, and when it appears it rewrites `data/visa-bulletin.json` (Final Action and Dates for Filing cutoffs, month-to-month movement, the State Department retrogression warning, and the chart USCIS chose). The site loads that file on every visit, so the Visa Bulletin card and the AI forecast tab refresh on their own.

Requirements: host the site on GitHub Pages (Settings, Pages, Deploy from branch, `main` / root) and leave Actions enabled. Opening `index.html` straight from disk uses the built-in fallback snapshot, because browsers block local file requests. If the State Department changes the page layout and the parser cannot read it, the data simply stays on the last good month. Check parsing offline with `python scripts/test_update_bulletin.py`.

## Privacy
Cases are saved only in your browser's local storage. Do not commit real receipt numbers or case JSON to this repository.

## Disclaimer
Unofficial tool. Not affiliated with USCIS or DHS, and not legal advice. Rely on your USCIS notices and a licensed immigration attorney.

## License
MIT

## Spillover Tracker

`spillover.js` reads `data/spillover.json`. `.github/workflows/update-spillover.yml` runs weekly and adds new limits and category usage. If travel.state.gov blocks it, upload the saved bulletin (.html) or `TableV_FY2025.pdf` to `data/incoming/`. The `aos` figures are updated by hand.
