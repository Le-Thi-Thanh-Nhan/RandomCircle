# AGENTS.md

Guide for AI coding agents and contributors working in **RandomCircle**.

## Project Overview

**RandomCircle** is a client-side React web application that renders an interactive spinning wheel to randomly select a name from a user-managed list. It has no backend; all state is managed in React and persisted in `localStorage`.

## Tech Stack

- **Framework:** React 18 (`react`, `react-dom`)
- **Build Tool:** Vite 6 (`@vitejs/plugin-react`)
- **Rendering:** HTML5 `<canvas>` with `requestAnimationFrame` and high-DPI (`devicePixelRatio`) scaling
- **Audio:** Browser Web Audio API (`src/utils/sound.js`, zero external audio assets)
- **Styling:** Vanilla CSS with CSS custom properties (`src/styles/global.css`)

## Commands

Run from the repository root (`d:\Project\RandomCircle`):

- `npm install` — install dependencies
- `npm run dev` — start Vite development server
- `npm run build` — create production bundle in `dist/`
- `npm run preview` — preview the production build locally

## Repository Structure

```text
RandomCircle/
├── AGENTS.md                   # Project guide for AI agents
├── README.md                   # User & developer documentation
├── docs/
│   └── architecture.md         # Technical deep-dive (math, canvas, audio)
├── index.html                  # HTML entry point & Google Fonts (Be Vietnam Pro)
├── package.json                # Dependencies and npm scripts
├── vite.config.js              # Vite configuration
└── src/
    ├── main.jsx                # React root mount
    ├── App.jsx                 # Top-level state, localStorage sync, layout
    ├── constants/
    │   └── wheelPalette.js     # Slice color palette and default sample names
    ├── utils/
    │   ├── wheelMath.js        # Angle normalization, CSPRNG, pointer & target math
    │   └── sound.js            # Web Audio tick and win fanfare synthesizers
    ├── components/
    │   ├── WheelCanvas.jsx     # Canvas drawing, spin animation, center button
    │   ├── NameManager.jsx     # Add/bulk-add/remove/shuffle/sort/reset name list
    │   ├── WinnerModal.jsx     # Winner announcement modal + CSS confetti
    │   └── SpinHistory.jsx     # Recent winners log (max 30 entries)
    └── styles/
        └── global.css          # Dark theme, responsive grid, modal & confetti styles
```

## Key Invariants & Architecture Notes

1. **Pointer & Slice Alignment (`src/utils/wheelMath.js`):**
   - The visual pointer sits at **12 o'clock** (`POINTER_ANGLE = 3π / 2` radians in Canvas coordinates where `0` is 3 o'clock and angles increase clockwise).
   - Slice `i` spans `[rotation + i * sliceAngle, rotation + (i + 1) * sliceAngle]`.
   - `getSliceIndexAtPointer(rotation, count)` and `computeTargetRotation(...)` must remain mathematically consistent so the announced winner always matches the slice visually under the pointer.
2. **Randomness:**
   - Winner selection uses `crypto.getRandomValues` via `secureRandom()` in `src/utils/wheelMath.js`, falling back to `Math.random()` only if Web Crypto is unavailable.
3. **Spin Lock:**
   - While `isSpinning` is `true`, all list mutations (`Add`, `Remove`, `Shuffle`, `Sort`, `Clear`, `Reset`) and duration changes are disabled to prevent slice count/index drift mid-animation.
4. **Persistence Keys (`src/App.jsx`):**
   - `randomcircle_names_v1` — array of name strings
   - `randomcircle_history_v1` — array of `{ id, name, time }`
   - `randomcircle_sound_v1` — boolean

## Coding Conventions

- Use functional React components and hooks.
- Keep pure geometry/randomness logic in `src/utils/` and UI components in `src/components/`.
- Preserve accessible contrast pairs in `WHEEL_PALETTE` (`{ bg, text }`).
- Avoid adding external runtime dependencies unless strictly necessary; the app is intentionally lightweight.
