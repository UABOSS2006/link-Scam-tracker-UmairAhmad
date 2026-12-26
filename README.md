# Link Scam Tracker
Checks a web address or message for scam warning signs, in the browser. It can be wrong.

Live site: https://uaboss2006.github.io/link-Scam-tracker-UmairAhmad/

## Run and test (Windows)
Needs Python. In this folder:

    py -m http.server 8000

Open http://localhost:8000 (double-clicking index.html cannot load the data files).

    py -m pip install playwright
    py -m playwright install chromium
    py tests/test_site.py

## Architecture
Plain HTML, CSS and JavaScript. No server, database or build step.
`index.html` holds the page; `css/styles.css` the look; `js/` one file per job.
Scripts share global names, so keep the order of the script tags.
`js/helpers.js` provides `$` and `el`; `js/theme.js` applies the saved theme early.

## Design
All tokens are at the top of `css/styles.css`. Paper theme by default, dark optional. Components: inspection sheet, verdict stamp, numbered ledger sections.

## Features
### Link check
- What: gives a verdict with advice, and highlights the main domain (Link X-ray).
- How: official list, lookalike, app store, saved, AI score, popular list. The first match wins.
- Files: `js/checker.js`, `js/check-link.js`
- Modify: add verified sites to `official` in `checker.js`.
- Edge cases: trailing dots, spaces, IP addresses. Names of 3 letters or fewer must be a separate word.

### AI score and popular list
- What: flags suspicious spelling and recognises popular addresses.
- How: logistic regression on 3 to 5 letter pieces (`model.bin`); a Bloom filter of 986,818 hosts (`popular.bin`). Loaded on first use.
- Files: `js/checker.js`
- Modify: the data files must be rebuilt with matching hashing. The training script is not included here.
- Edge cases: on 25 Dec 2026 it caught about 76% of bad test addresses and wrongly flagged 2% of popular ones.

### Saved sites
- What: your own trusted list. It never changes other visitors' results.
- How: localStorage key `saved`.
- Files: `js/saved-sites.js`
- Use: type an address, press Save; Remove deletes it.
- Edge cases: addresses with warnings are refused, as is saving when data cannot load.

### Dashboard
- What: history, bookmarks, search, sorting and charts.
- How: localStorage key `history`; latest 500 plus bookmarks.
- Files: `js/dashboard.js`
- Use: select a bar to filter; Clear history needs two presses and keeps bookmarks.
- Edge cases: unreadable storage shows a notice; failed checks are not recorded.

### Message checker
- What: checks a pasted SMS or WhatsApp message.
- How: word rules plus up to 5 links. Two or more signs, or a copy, means High risk.
- Files: `js/message-checker.js`
- Modify: edit `WARNING_RULES`.
- Edge cases: simple rules miss scams and can misread genuine messages.

### Urdu and Share
- What: Urdu advice and sharing of a result.
- How: key `urdu`; Web Share, or the clipboard.
- Files: `js/urdu-and-share.js`
- Modify: edit `URDU_ADVICE`.
- Edge cases: only advice is translated; Share uses the link that was checked.

### Quiz
- What and how: five addresses in a loop.
- Files: `js/quiz.js`
- Modify: edit `questions`.
- Edge case: no score is kept.

### Report or suggest
- What and how: opens a public GitHub issue (account needed).
- Files: `js/report.js`
- Modify: change the repository address.
- Edge cases: blank input is blocked; pop-up blockers may interfere. Never include private details.

## Credits
Popular sites: https://github.com/zakird/crux-top-lists
Malicious addresses: https://github.com/romainmarcoux/malicious-domains
Built with help from an AI assistant (Claude).
