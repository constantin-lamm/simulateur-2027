# Simulateur 2027

**[simulateur2027.fr](https://simulateur2027.fr)**: a free, non-partisan website about the 2027 French presidential election. The website itself is in French.

## What the website does

**The forecast (3 min).** The visitor builds a scenario, from the right-wing primary to the second-round count:
- which candidates run, and turnout;
- first-round scores, starting from the latest published poll;
- vote transfers from eliminated candidates, and turnout in the second round;
- animated result, an image to share, a personal link, and the anonymous average of other visitors' forecasts.

**The thinkers game (11 min).** 24 questions in three parts: philosophy, economics, history. After each answer, the strongest objection to it. At the end:
- the closest thinker and the closest economist among 51 (from Socrates to Piketty);
- a position on seven political axes;
- the candidate with the closest positions, calculated the same way for every candidate.

**Information pages.** Candidate profiles, second-round match-ups, poll history, profiles of the 51 thinkers, method and sources.

## Principles

- **Neutrality**: the same rules for every candidate. Candidates are listed from right to left, as in poll tables, then ranked by score. No candidate is named in the game's questions.
- **Sources**: starting figures come from published polls (pollster, date, sample size); candidates' positions are sourced.
- **Privacy**: no account, no cookies, no identifier; anonymous audience measurement.

## Technical overview

| | |
|---|---|
| Interface | HTML, CSS and JavaScript without a framework, mobile first, light and dark themes |
| Data | `data.js` (candidates, polls, vote transfers), `philo-data.js` and `eco-data.js` (game questions) |
| Generated pages | candidate, match-up, poll and thinker pages produced by a script from the data, for search engines |
| Server | two Vercel functions (`api/`) with Upstash Redis: anonymous average of forecasts, leaderboard of a mini-game |
| App | installable on a phone (manifest and service worker) |
| Hosting | Vercel, deployed automatically on every update of this repository |

## Main files

| File | Role |
|---|---|
| `index.html`, `app.js` | Home page and forecast |
| `philosophie.html` | Thinkers game |
| `common.js`, `pages.js` | Shared functions; candidate, match-up and poll pages |
| `styles.css` | Design |
| `candidats/`, `second-tour/`, `penseurs/` | Generated pages |
| `api/` | Server functions |
| `sw.js`, `site.webmanifest` | Installable app |
| `vercel.json` | Routes, headers and caching |
