# DEVELOPMENT PLAN — NOVINNA PRIVATE GAMING WORLD

This document governs the incremental multi-stage development methodology for the Novinna semester project. Each stage is self-contained, rigorously verified, and preserves working functionality from previous iterations.

---

## Stage Breakdown

### Stage 1: Architecture, Theme Foundations & Interactive Prototype (CURRENT)
- **Objective:** Establish the foundation, repository layout, routing system, CSS design tokens, and functional visual prototypes for the Landing Portal, The Midnight Lounge, and The Little Playground.
- **Key Deliverables:**
  - Modern Vite + React 18 configuration with Bootstrap 5 and Lucide icons.
  - Comprehensive documentation: `README.md`, `DEVELOPMENT_PLAN.md`, `PROJECT_REQUIREMENTS.md`, `FIREBASE_SCHEMA.md`.
  - CSS design systems: scoped themes for Midnight Lounge (`#07152F`, `#398BFF`) and Little Playground (`#FFF2F7`, `#F7C5D9`, `#E8D9FF`).
  - React Router DOM v6 route topology with custom layout wrappers (`MainLayout`, `AdultLayout`, `KidsLayout`).
  - Interactive Landing Portal with two visually distinct entry gateways.
  - Interactive prototype dashboards with game category filters, sample data cards, and responsive headers.
- **Verification Criteria:** Clean console without warnings, smooth transitions between themes, responsive mobile layout.

---

### Stage 2: Household Access Control, Adult PIN Security & Player Profiles
- **Objective:** Implement single-household authentication, client profile management, and adult-gate protection for The Midnight Lounge.
- **Key Deliverables:**
  - `AuthContext`: Manages household authentication state and adult access elevation.
  - `PlayerContext`: Manages profile selection (nickname, avatar, color preferences, favorite games).
  - Secure Adult Access Gate Modal with interactive PIN keypad.
  - Profile Switcher dialog accessible from both sections.
- **Verification Criteria:** Unauthorized users cannot enter without household login; children cannot access Adult section without valid PIN.

---

### Stage 3: The Midnight Lounge — Single-Player Games Suite
- **Objective:** Develop responsive, engaging single-player games tailored for adult relaxation.
- **Key Deliverables:**
  - Game 1: **Sudoku** (interactive board, difficulty selector, note-taking, error highlighting).
  - Game 2: **Snake** (smooth canvas/grid movement, score tracking, responsive arrow/touch controls).
  - Game 3: **Minesweeper** (classic mechanics, flag placement, timer, custom difficulty).
  - Reusable Game Shell component (`GameHeader`, `ScoreBoard`, `PauseModal`, `RestartButton`).
- **Verification Criteria:** Complete game state management, win/loss detection, local best-score persistence.

---

### Stage 4: The Little Playground — Children's Games Suite
- **Objective:** Implement educational, creative, and puzzle games tailored for young children (ages 3–7+).
- **Key Deliverables:**
  - Game 1: **Animal Matching** (cute card flipping, audio encouragement, visual pairs).
  - Game 2: **Shape Sorter** (drag/drop touch matching, geometric shapes, encouraging sound feedback).
  - Game 3: **Fruit Catcher / Bubble Pop** (touch-friendly reflex game, calm visual pacing).
  - Large touch-first navigation, gentle animations, zero stressful timers.
- **Verification Criteria:** Child-tested accessibility, high-contrast readable buttons, error-tolerant mechanics.

---

### Stage 5: Firebase Integration & Cloud Database Infrastructure
- **Objective:** Connect Firebase Authentication and Realtime Database with strict security rules.
- **Key Deliverables:**
  - Firebase SDK initialization (`src/services/firebase/firebaseConfig.js`).
  - Realtime Database service layer for room signaling and player presence (`useRealtimeDatabase` hook).
  - Server-enforced Firebase Security Rules (`database.rules.json`).
  - Stale room garbage collection logic.
- **Verification Criteria:** Two distinct browser sessions establish real-time heartbeat without leaking room identifiers.

---

### Stage 6: The Midnight Lounge — Real-Time Multiplayer Infrastructure
- **Objective:** Deliver functional cross-device online multiplayer over Firebase RTDB.
- **Key Deliverables:**
  - Multiplayer Room System: Create Room, 6-character room codes, Join Room modal, Ready check.
  - Multiplayer Game 1: **Tic Tac Toe / Connect Four**.
  - Turn indicators, move validation, win/loss/draw calculation, rematch handshake, disconnection/reconnection handling.
- **Verification Criteria:** Tested on two distinct devices/browsers across different networks with zero state desynchronization.

---

### Stage 7: Advanced Multiplayer Games & Final Academic Submission
- **Objective:** Implement advanced multiplayer games (Chess, Battleship, or Ludo) and compile comprehensive academic report.
- **Key Deliverables:**
  - Advanced turn-based game engine.
  - Complete Semester Project Report, System Architecture diagrams, and Testing Audit (`TESTING_REPORT.md`).
  - Presentation slides and viva preparation notes.
