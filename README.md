# 🎴 UNO Neon Arena — Senior-level Front-end

Premium online UNO experience built with **React 18 + Vite + TailwindCSS + Framer Motion**.
Buttery-smooth 60 fps animations, fan-spread hand with drag-and-drop, dynamic
neon evolution that morphs UI + soundtrack with the player's score, and a
clean engine fully decoupled from the renderer (ready for socket.io multiplayer).

---

## ✨ Features

- 🔐 **Auth** — Google + Google Play Games sign-in (mock provider included).
- 🆔 **Unique nickname** — debounced uniqueness check, regex validation,
  required before entering the arena.
- 🏠 **Lobby** — profile card with live XP bar, **Friends** (search by nick,
  add, invite), **Game Rooms** (1v1, 3p, 4p, 5p, 6p) with live seat bars.
- 🌐 **i18n** — EN / RU / UZ (persisted in `localStorage`).
- 🎨 **Dynamic UI Evolution**
  | Tier    | Points | Mood                          |
  |---------|--------|-------------------------------|
  | Starter | 0–100  | Cool teal / clean             |
  | Premium | 101–200| Fuchsia + amber, glow         |
  | Neon    | 201+   | Full neon, scanlines, glow    |
- 🎵 **Audio Controller** — crossfades the background track per tier (Howler).
- 🃏 **Game table (Mao-Mao style)**
  - Fan-spread hand, hover-lift, neon glow.
  - **Drag-and-drop** with `framer-motion` — invalid drops snap back
    elastically.
  - Full rules: Skip, Reverse, **+2**, **+4**, Wild + color picker, draw pile,
    direction (CW/CCW), turn skip, victory flow.
- 🤖 **AI opponents** so single player is playable offline.
- 💾 State persisted via **zustand persist**.

---

## 🏗 Project structure

```
uno-neon-arena/
├─ index.html
├─ vite.config.js
├─ tailwind.config.js
├─ postcss.config.js
├─ public/
│  ├─ favicon.svg
│  └─ audio/                  # drop starter.mp3 / premium.mp3 / neon.mp3
└─ src/
   ├─ main.jsx
   ├─ App.jsx
   ├─ styles/index.css
   ├─ locales/
   │  ├─ i18n.js
   │  ├─ en.json
   │  ├─ ru.json
   │  └─ uz.json
   ├─ context/
   │  ├─ AuthStore.js          # zustand: user, nickname, points, level
   │  └─ ThemeContext.jsx      # tier → theme + audio crossfade
   ├─ game/
   │  └─ unoEngine.js          # pure rules: buildDeck, applyAction, AI
   ├─ components/
   │  ├─ BackgroundFX.jsx
   │  ├─ LanguageSwitch.jsx
   │  ├─ ProfileCard.jsx
   │  ├─ FriendsPanel.jsx
   │  ├─ RoomsPanel.jsx
   │  ├─ UnoCard.jsx
   │  ├─ PlayerHand.jsx
   │  └─ ColorPicker.jsx
   └─ screens/
      ├─ AuthScreen.jsx
      ├─ NicknameScreen.jsx
      ├─ LobbyScreen.jsx
      └─ GameScreen.jsx
```

---

## 🚀 Getting started

```bash
# 1. install deps
npm install

# 2. run dev server (http://localhost:5173)
npm run dev

# 3. production build
npm run build
npm run preview
```

> Node 18+ recommended.

---

## 🎮 How to test the design evolution

In the lobby there are **+25 / +100 / −50** dev buttons. Each press updates
your points and your tier (`starter → premium → neon`). You'll see:

- background gradient + blobs morph,
- profile glow and accent colors change,
- room buttons re-tint,
- background music crossfades (if `*.mp3` files are present in
  `public/audio/`).

---

## 🔌 Wiring to a real backend

The front-end is intentionally **renderer-agnostic** for multiplayer:

1. Replace `signInGoogle` / `signInPlayGames` in
   `src/context/AuthStore.js` with **Firebase Auth** or **GIS**.
2. Replace `checkNickname` with a `fetch('/api/nick/check?...')` call.
3. In `GameScreen.jsx` swap the AI loop for a **socket.io** subscription
   to server-broadcast state. The engine in `src/game/unoEngine.js` is
   pure & deterministic so it can run on the server (Node) untouched —
   the client just renders whatever state arrives.

```js
// example:
import { io } from 'socket.io-client';
const socket = io('/uno');
socket.on('state', setState);
function playCard(card) {
  socket.emit('play', { roomId, cardId: card.id });
}
```

---

## 🎵 Audio

Drop three loop-friendly MP3s into `public/audio/`:

- `starter.mp3` — chill lofi (~90 BPM)
- `premium.mp3` — warm synthwave (~110 BPM)
- `neon.mp3` — high-energy neon synthwave

Missing files are silently ignored — the app keeps working.

---

## 🧪 Code quality

- Strict React 18 + StrictMode.
- All animations use **transform / opacity** only → GPU compositor → 60 fps.
- Hand re-layouts use `layout` + spring; cards return elastically on bad drop.
- No console errors, no PropTypes warnings (eslint clean).

Enjoy the arena. 🎴⚡
