# The Clockmaker's Last Hour (钟表匠的最后一小时)

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/TangJinZhu-Dev/clockmakers-last-hour/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/TangJinZhu-Dev/clockmakers-last-hour/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An atmospheric, fully procedural point-and-click escape room game set inside a master horologist's workshop during the final hour before midnight. Built entirely with zero external assets: all visuals are rendered in Canvas 2D with custom lighting, woodgrain, brass speculars, rainfall, and animated clockwork; all sound effects and melodies are synthesized live via WebAudio.

## How to Play

- **Explore 3 Connected Rooms**: *Workshop Main Hall (工坊主间)*, *Study Alcove (书房角落)*, and *Vault Foyer (保险门厅)*.
- **Mouse Controls**:
  - Hover over objects to inspect labels; click to examine, collect items, or use the currently selected item.
  - Click items in the bottom brass inventory tray to select them; click **Inspect** (or double-click) on readable items like the Old Photograph or Dial Calibration Slip.
  - Click the left/right arrows or top room tabs to move between rooms.
  - Close-up interactive views exist for the Mantel Clock, Ornate Music Box, Celestial Painting, Wall Safe Keypad, and Brass Combination Dial.
- **Keyboard Controls**:
  - `A` / `D` or `Left` / `Right`: Switch rooms (or rotate the brass dial when zoomed in).
  - `1`–`8`: Select/deselect inventory slots (when the safe keypad is closed).
  - `Tab` / `Shift+Tab`: Cycle hotspots in the current room; `Enter` / `Space` interacts.
  - `0`–`9`, `Backspace`, `Enter`: Operate the Safe Keypad directly from the keyboard.
  - `H`: Open progressive 3-tier hints (never spoils on the first click).
  - `J`: Open/close the Clue Journal.
  - `M`: Toggle WebAudio sound mute.
  - `Esc`: Close any open examine view or overlay.

## Running Locally

```bash
node serve.ts
# Open http://localhost:8080 in your browser
```

Optional port override:

```bash
node serve.ts --port 8090
```

## Deterministic Views & Self-Test

- `?shot=start` — Title screen
- `?shot=room` — Workshop Main Hall panorama with mid-game inventory and highlighted hotspot
- `?shot=keypad` — Wall Safe Keypad close-up
- `?shot=escape` — Vault Foyer with the exit door unlocked and Escape Victory screen
- `?autotest=1` — Runs the complete 8-step automated walkthrough and writes results to `window.__autotestResult`, console, and `document.title`

## Packaging Entry

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/)</sub>
