# Novinna — Private Household Online Gaming World

> **Academic Full-Stack Semester Project**  
> **Technologies:** React.js, Vite, Bootstrap 5, Lucide Icons, Context API, CSS Variables (Planned: Firebase Auth & Realtime Database)

---

## 1. Project Overview

**Novinna** is a private, family-centric online gaming platform architected specifically for a single household. Rather than operating as an open commercial gaming portal, Novinna provides an intimate, safe, and controlled digital gaming space that completely eliminates strangers, public matchmaking, external advertisements, tracking, and microtransactions.

The platform provides two distinctly designed gaming environments:

1. **The Midnight Lounge (Adult Experience):**
   - Designed for two adults seeking to play real-time multiplayer games across different devices and geographic locations, or enjoy contemplative single-player games.
   - Characterized by a sophisticated, dark navy aesthetic (`#07152F`), electric blue neon accents (`#398BFF`), glassmorphism cards, and an adult-only PIN gate.
2. **The Little Playground (Children's Experience):**
   - Tailored for 2–4 children of mixed ages (younger toddlers through ages 6–7+), offering educational, puzzle, creative, and arcade games.
   - Defined by a soft pink (`#FFF2F7`) and lavender (`#E8D9FF`) palette, friendly typography (`Fredoka`), oversized touch controls, and high safety standards with zero external web links or public chat.

---

## 2. Architecture & Design Principles

- **Single Household Authentication:** Access is guarded by a shared household credential. Individual player identities are handled through lightweight player profiles rather than confusing separate account silos.
- **Strict Theme Segregation:** The application implements dual design systems using CSS custom properties (`var(--...)`) scoped under layout container wrappers (`theme-midnight` and `theme-playground`), guaranteeing zero style leakage between sections.
- **Academic React Mastery:** The project adheres to functional React patterns:
  - Custom Hooks (`usePlayer`, `useTheme`, `useGameRoom` in future stages)
  - React Context API for global state management (Player and Preferences)
  - Modular component composition with strict separation of concerns (Layouts, Navigation, Common UI, Game Logic, Services)
  - React Router DOM v6 for clean declarative client-side routing and protected routes

---

## 3. Directory Structure

```text
Novinna/
├── public/                 # Static public assets
├── src/
│   ├── assets/             # Brand logos, illustrations, sounds
│   ├── components/
│   │   ├── common/         # Button, Modal, Card, PinGate, Badge
│   │   ├── navigation/     # Section-specific Navbar & Sidebar
│   │   ├── profiles/       # Profile switcher & avatar selector
│   │   ├── games/          # Game cards, grid containers, status badges
│   │   └── multiplayer/    # Lobby, room codes, turn indicators (planned)
│   ├── contexts/           # PlayerContext, AuthContext, UIContext
│   ├── layouts/            # MainLayout, AdultLayout, KidsLayout
│   ├── pages/
│   │   ├── home/           # Landing Portal & Section Selector
│   │   ├── adult/          # Dashboard, Single-player, Multiplayer
│   │   ├── kids/           # Kids Dashboard, Puzzle, Learning, Arcade
│   │   └── auth/           # Household login & PIN verification
│   ├── styles/
│   │   ├── global.css      # Base typography, reset, variables
│   │   ├── adult.css       # Midnight Lounge theme & glassmorphic styling
│   │   ├── kids.css        # Little Playground playful pastel styling
│   │   └── animations.css  # Gentle keyframes and transitions
│   ├── App.jsx             # Main router configuration & providers
│   └── main.jsx            # React root mounting
├── index.html
├── vite.config.js
├── README.md               # Project guide and overview
├── DEVELOPMENT_PLAN.md     # Staged academic implementation roadmap
├── PROJECT_REQUIREMENTS.md # Functional & Non-functional specifications
└── FIREBASE_SCHEMA.md      # Data model & security rules for Firebase
```

---

## 4. Getting Started Locally

### Prerequisites
- Node.js (v18.0.0 or higher recommended, tested with v24.16.0)
- npm (v9.0.0 or higher, tested with v11.13.0)

### Installation & Launch

1. **Clone or navigate into the workspace:**
   ```bash
   cd Novinna
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Navigate to `http://localhost:3000` (or the port specified in terminal output).

---

## 5. Development Roadmap & Current Stage

- [x] **Stage 1 (Current):** Project architecture initialization, technical documentation, theme engineering, React Router configuration, responsive layout hierarchy, and interactive visual prototype of Portal, Midnight Lounge, and Little Playground.
- [ ] **Stage 2:** Household Authentication, Adult PIN verification gate, and local Profile Management Context.
- [ ] **Stage 3:** The Midnight Lounge — Single-Player Classic Games (Sudoku, Snake, Minesweeper).
- [ ] **Stage 4:** The Little Playground — Children's Educational & Puzzle Games (Animal Matching, Shape Sorter, Coloring Book).
- [ ] **Stage 5:** Firebase Realtime Database setup, schema provisioning, and room signaling architecture.
- [ ] **Stage 6:** First Real-Time Multiplayer Game (Tic Tac Toe / Connect Four) with room codes and state sync.
- [ ] **Stage 7:** Expanded multiplayer suite, connection handling, quality assurance, and semester project report.
