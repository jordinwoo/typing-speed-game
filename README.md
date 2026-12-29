# Typing Speed Game

A 60-second browser typing game: load a passage, type it as accurately as
you can, and see your words-per-minute and mistake count update live.

**Live demo:** https://jordinwoo.github.io/typing-speed-game/

<!-- TODO: add a screenshot or GIF of the game here -->

## Features

- Username entry with validation before the game starts
- Random passage each round (never the same one twice in a row)
- Per-character feedback: correct characters turn green, mistakes turn red
  and underlined, and a marker shows the next character to type
- 60-second countdown that starts on the first keystroke
- Live WPM and mistake tracking
- Restart at any time, or load a fresh passage
- Leaderboard modal — top 10 scores saved in your browser with
  `localStorage`, with an option to clear them
- Responsive layout and keyboard-accessible controls with visible focus states

## Tech stack

- HTML5
- CSS3 (custom styles plus Bootstrap 5.3 via CDN)
- Vanilla JavaScript — no framework, no build step
- Font Awesome icons via CDN
- `localStorage` for score persistence

## How it works

Each passage is split into individual `<span>` elements, one per character.
On every keystroke the game compares the full input value against the
passage and recolours each character, which makes backspace and corrections
behave naturally. WPM is calculated from correct characters using the
standard five-characters-per-word convention, scaled by elapsed time.

The original course version fetched passages from a text API and saved scores
to a class server. For this portfolio version I replaced both with local
passages and `localStorage` so the demo works reliably on static hosting
(GitHub Pages) and offline, with no backend to maintain.

## Run locally

No build step or dependencies to install. Either:

- Open `index.html` directly in a browser, or
- Serve the folder with any static server, for example:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## What I learned / decisions

- **DOM state management:** rendering text as per-character spans and
  recomputing state from the input value is simpler and more robust than
  tracking individual keystroke events.
- **Timer handling:** starting the countdown on first input (rather than on
  page load) keeps the game fair and is a small detail users notice.
- **Reliability over API theatre:** a demo that depends on a third-party API
  or a class server breaks when those go away. Local data keeps the project
  demonstrable years later.
- **Safe rendering:** leaderboard entries are written with `textContent`, so
  a saved username can't inject markup into the page.
- **Accessibility:** labelled inputs, an `aria-live` status line, and visible
  focus outlines make the game usable with a keyboard alone.

## Background

This began as my final project for ICS128 at Camosun College and was later
polished for my portfolio: cleaned-up code and comments, a standalone demo,
accessibility fixes, and this README.

## License

[MIT](LICENSE)
