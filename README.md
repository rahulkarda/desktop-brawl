# Desktop Brawl

9 pixel-art heroes that roam, fight, and brawl on your macOS desktop.

![Desktop Brawl](assets/app-icon.svg)

## Characters

| Hero | Special Trait |
|------|--------------|
| 🦇 Batman | Broods silently at night (after 9pm) |
| 💚 Hulk | Smashes walls — whole screen shakes |
| 🔴 Iron Man | Floats (low gravity), rocket trail |
| 🃏 Deadpool | Confetti trail, random power combos |
| 🕷️ Spider-Man | Wall-crawl on edges, web-strand trail |
| ⚡ Goku | SSJ burst speed, ki-orb trail |
| 🔴 Among Us Crewmate | Erratic bouncy physics |
| ⚡ Pikachu | Spark trail, sleepy animation after 10pm |
| 🐕 Doge | Such physics. Very bounce. Wow. |

## Features

- **Play mode** — character bounces around your screen with per-hero physics (gravity, speed, bounce damping)
- **Battle mode** — 2 characters spawn and chase each other across the screen
- **Chaos mode** — Konami code (`↑↑↓↓←→←→BA`) spawns all 9 characters simultaneously
- **Rage-click** — click the character 5× in 1.5s to trigger their signature power move
- **Wall-crawl** — Spider-Man sticks to screen edges and crawls vertically
- **Screen shake** — Hulk trembles the whole screen on wall impact
- **Trail effects** — Iron Man, Pikachu, Deadpool, Goku, Spider-Man, Doge each have unique particle trails
- **Time-of-day idle** — Batman broods at night, Pikachu sleeps after 10pm
- **Scroll to resize** — mouse wheel over the character to scale it
- **Drag to reposition** — drag anywhere on screen
- **Single-click to stop** — click the character during play mode to stop

## Controls

| Action | How |
|--------|-----|
| Start / stop play | Click the character, or tray icon left-click |
| Stop play mid-bounce | Single click on character |
| Drag | Click and drag the character |
| Resize | Scroll wheel over the character |
| Power move | Click the character 5× rapidly |
| Battle mode | Right-click tray → Battle, or right-click character |
| Change character | Right-click tray → Change Character |
| Chaos mode | `↑↑↓↓←→←→BA` (Konami code) while window focused |
| Mute sounds | Right-click tray → Mute |
| Quit | Right-click tray → Quit |

## Getting Started

### Prerequisites

- macOS 13+
- Node.js 20+
- npm 10+

### Dev mode

```bash
git clone https://github.com/rahulkarda/desktop-brawl
cd desktop-brawl
npm install
npm run dev
```

### Build a distributable `.app`

```bash
# Build icon assets first (requires macOS for iconutil)
npm run build:icons
npm run build:app-icon

# Package
npm run package        # outputs to dist/mac-arm64/Desktop Brawl.app
npm run dist           # builds a .dmg installer
```

After packaging, ad-hoc sign for local use:
```bash
codesign --force --deep --sign - "dist/mac-arm64/Desktop Brawl.app"
```

## Stack

- **Electron 32** — macOS `type: panel` window (always-on-top, transparent, screen-saver level)
- **electron-vite** — fast dev/build pipeline
- **React 18 + TypeScript** — renderer UI
- **Framer Motion** — idle + power-move animations
- **Web Audio API** — all sounds synthesized in-browser (no audio files)
- **electron-store** — settings persistence

## Project Structure

```
src/
  main/           Electron main process
    funEngine.ts    60Hz physics tick (play mode)
    battleEngine.ts 2-fighter chase physics
    chaosEngine.ts  9-character chaos mode
    avatarWindow.ts frameless panel window management
    ipcHandlers.ts  main ↔ renderer IPC bridge
    tray.ts         menubar tray icon
  renderer/
    apps/Avatar.tsx     floating character widget
    apps/Picker.tsx     character selection grid
    components/
      Characters.tsx    9 inline SVG pixel-art characters
      Trail.tsx         particle trail effects
      soundEngine.ts    Web Audio synthesized SFX
  shared/
    types.ts        shared TypeScript types
    characters.ts   per-character physics + sound profiles
    ipc.ts          IPC channel constants
    constants.ts    physics/UI constants
```

## License

MIT
