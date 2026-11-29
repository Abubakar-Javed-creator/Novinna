# CHANGELOG — NOVINNA PRIVATE GAMING WORLD

All notable changes, architectural decisions, and release notes for this project will be documented in this file.

## [Phase 4: NEON RUSH — The Last Light] — 2026-11-24

### Added
- **NEON RUSH: The Last Light (`src/games/adult/neon-rush/NeonRushGame.jsx`):**
  - Brand new single-player 2D futuristic endless runner set in a cyberpunk city, fully integrated into The Midnight Lounge.
  - **HTML5 Canvas Engine (`NeonRunnerCanvas.jsx`):**
    - High-performance 60 FPS requestAnimationFrame rendering loop.
    - Pseudo-3D forward running perspective along a 3-lane neon highway.
    - Fluid horizontal lane switching with smooth lerping interpolation.
    - Physics-based jumping mechanics (upward impulse with gravity fall) and ducking/sliding mechanics (reduced hitbox with trail sparks).
    - Multi-layer cyberpunk skyline parallax background featuring neon skyscrapers, glowing windows, flying hovercars, distant grid horizon, and dynamic weather particle effects.
    - Collision detection engine accurately testing lane positioning, elevation, and slide states against obstacles.
    - Dynamic screen shake on impacts and obstacle demolitions.
  - **Obstacles & Hazards:**
    - Low road hurdles (jump over).
    - Overhead industrial conduit pipes (slide under).
    - High-voltage laser gates (timed or lane dodge).
    - Moving cyber drones / shifting barriers (lateral evasion).
  - **Collectibles & Power-Ups:**
    - Energy Orbs (+25 pts) and Rare Neon Crystals (+150 pts & currency).
    - Energy Shield (absorbs 1 collision).
    - Magnetic Field (draws nearby orbs & crystals toward the runner).
    - Overdrive Speed Burst (hyper speed + obstacle smash invulnerability).
    - 2× Score Multiplier (doubles distance & pickup scores).
  - **Dynamic Audio Engine (`engine/audio.js`):**
    - Built-in Web Audio API sound synthesizer for jump, slide, orb pickup, crystal chime, shield break, explosion, and mission fanfare.
    - Procedural 16-step synthwave music generator featuring a D-minor bassline arpeggio and atmospheric hi-hat beats.
  - **Progression & Unlock System:**
    - 4 Cyber Runners: Volt Strider (unlocked by default), Neon Blaze (unlock at 1,500m run), Cyber Phantom (unlock with 15 collected crystals), and Chrono Vanguard (unlock with 3,000 score).
    - 3 Cyberpunk Environments: Neon City Central, Cyber Underground, and Skyline Overdrive.
    - 10 Playable Mission Challenges with crystal rewards (e.g., Novice Dasher, Slide Master, Shielded Soul, Crystal Hunter, Neon Overlord).
  - **Input & Accessibility:**
    - Dual control schemes: Keyboard (Arrow keys, WASD, Spacebar) and Mobile Touch (Swipe gestures + on-screen virtual HUD controls).
  - **Persistence & Dashboard Integration:**
    - Safe `localStorage` persistence for high score, max distance, total meters run, crystal wallet, unlocked runners, completed missions, and audio/control preferences.
    - Registered as `neon-rush` in `AdultDashboard.jsx` and `AdultGameScreen.jsx`.

## [Phase 3: Midnight Lounge Glow, Instant Playability, Kids Puzzle & ECHOES Suite] — 2026-11-24

### Added
- **ECHOES: The Memory Heist (`src/games/adult/echoes/EchoesGame.jsx`):**
  - Brand new single-player mystery investigation game integrated into The Midnight Lounge.
  - 5 complete original mystery investigations with rich storylines, evidence items, connections, timelines, contradictions, and solutions:
    1. **Case 01: The Forgotten Room:** Breached archive study, stopped clock, hidden ledger cavity, and rooftop ventilation entry.
    2. **Case 02: The Missing Artifact:** Disappearance of the Opal of Cyrene, dual-key bypass via sub-zero liquid nitrogen thermal shock.
    3. **Case 03: The False Memory:** Staged sighting of the CTO, out-of-order ice machine contradiction, and webcam alibi.
    4. **Case 04: The Final Timeline:** Chronological reconstruction of an observatory EMP attack, mirror chilling cycles, and failsafe data purge.
    5. **Case 05: The Silent Visitor:** Stealth infiltration bypassing 5kg floor pressure sensors via overhead catwalks, jumper wire laser bypass, and 16th-century cipher manuscript page swap.
  - Interactive multi-stage investigation workflow:
    - **Stage A: Case Briefing** (Story narrative, objectives, difficulty mode selector).
    - **Stage B: Evidence Collection** (Interactive evidence cards with forensic magnification, notes, and pinning).
    - **Stage C: Evidence Board** (Interactive correlation board linking clues together to unlock deductions).
    - **Stage D: Timeline Reconstruction** (Drag-and-drop & accessible up/down event reordering with instant validation).
    - **Stage E: Contradiction Detection** (Side-by-side evidence comparison matrix exposing false alibis).
    - **Stage F: Final Deduction** (Structured question-by-question verdict submission with 3-tier intelligent hint system).
    - **Stage G: Case Reveal & Debrief** (Complete solution narrative, performance score breakdown, Trust in Your Memory rating, and letter grade S/A/B/C).
  - **Memory Fragments (Signature Mechanic):** Unlocked through deduction links; plays full cinematic chronological sequence visualizer when all fragments are assembled.
  - **Trust in Your Memory:** Performance score dynamically calculated based on correct deductions, contradictions, and timeline accuracy.
  - **Full Persistence & Profile Integration:** Stores active in-progress investigations, case history records, achievements, and user preferences in `localStorage` without requiring Firebase.
  - Registered as `echoes` in `AdultDashboard.jsx` and `AdultGameScreen.jsx`.
- **Magic Picture Puzzle (`JigsawPuzzleGame.jsx`):**
  - Brand new interactive jigsaw puzzle game added to The Little Playground.
  - Sliced high-resolution SVG artwork supporting multiple themes:
    1. 🦁 **Sunny Safari Lion** (Friendly lion with crown, cheerful sun, flower hill).
    2. 🐬 **Ocean Dolphin Friends** (Jumping dolphin, water splash, starfish, coral bubbles).
    3. 🚀 **Cosmic Bear Explorer** (Bear astronaut, ringed Saturn, galaxy rocket, stars).
    4. 🦄 **Magic Rainbow Pony** (Magical unicorn, arching rainbow, fluffy clouds, sparkles).
  - 3 Difficulty settings tailored for children:
    - **Tiny Tot (2×2, 4 pieces):** Big pieces for toddlers (ages 3–4).
    - **Explorer (3×3, 9 pieces):** Balanced fun for ages 5–6.
    - **Super Star (4×4, 16 pieces):** Challenge for ages 7+.
  - Interactive tap-to-swap mechanics with piece bounce animation.
  - Optional visual helpers: Numbered piece guide (1–16) for counting recognition and a "Peek at Picture" goal reference preview.
  - Star rewards, move counter, cheerful sound effects, and celebration victory overlay.
  - Added "Puzzle" category filter button to `KidsDashboard.jsx` and registered route in `KidsGameScreen.jsx`.

- **Midnight Lounge Additions & Instant Playability:**
  - **Dots & Boxes Online (`DotsAndBoxesGame.jsx`):** 4×4 grid (16 boxes, 40 lines), responsive hover feedback, line placement, box claiming with bonus turn award, single-player vs AI heuristic engine, local pass & play, and online room synchronization.
  - **Rock Paper Scissors Online (`RockPaperScissorsGame.jsx`):** Instant vs AI duel mode, best of 3 or 5 rounds, animated showdown arena, streak tracker, and simultaneous hidden-choice room sync.
  - Both games made playable right away on initial load without requiring an online lobby wait.
  - **Luminescent Blue Glow:** Added ambient pulsing blue orbs (`@keyframes glowPulse`) and deep navy background lighting to `adult.css`.

- **Magic Coloring Book Canvas Painting (`ColoringBookGame.jsx`):**
  - Replaced tap-to-fill with canvas-based manual painting with mouse and touch support.
  - 22 color shades, 5 creative tools (Crayon, Marker, Pencil, Spray, Eraser), and brush size adjustments (S/M/L).
  - Per-picture image data preservation across Dino, Rocket, and Castle outlines.

- **Enhanced Magic Coloring Book:**
  - Added picture selector toolbar allowing children to choose between 3 cheerful illustrations:
    1. 🦕 **Friendly Dino** (dino body, belly, back spikes, friendly legs, cute eye/smile, and sky star).
    2. 🚀 **Space Rocket** (rocket nosecone, body, stabilizer fins, dual-layer cockpit window, thruster flame, and ringed planet).
    3. 🏰 **Magic Castle** (three towers, pointed roofs, waving flags, archway wooden door, smiling sun, and castle window).
  - Implemented per-picture color state isolation so children can switch between pictures without losing their colored progress.
  - Expanded crayon palette to 12 bright and pastel child-friendly colors.

---

## [Phase 2: Post-Recovery Audit & Game Suite Implementation] — 2026-11-18

### Completed
- **Comprehensive Audit:**
  - Audited all 12 Midnight Lounge multiplayer games, 9 single-player games, and 12 Little Playground games.
  - Documented findings in [DEVELOPMENT_STATUS.md](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/DEVELOPMENT_STATUS.md).
  - Created [TESTING_REPORT.md](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/TESTING_REPORT.md) detailing automated build logs, test matrix, and multi-session verification instructions.

- **Game Engine & Screens:**
  - Created [AdultGameScreen.jsx](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/src/pages/adult/AdultGameScreen.jsx) wired to `/adult/game/:gameId` with support for room code URL parameters.
  - Created [KidsGameScreen.jsx](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/src/pages/kids/KidsGameScreen.jsx) wired to `/kids/game/:gameId`.
  - Connected all game cards on `AdultDashboard` and `KidsDashboard` so clicking "Play Now" directly launches functional games.

- **New Implemented Games:**
  - **Checkers Online** (`CheckersGame.jsx`): Diagonal moves, jump captures, king promotion, and room synchronization.
  - **Battleship Online** (`BattleshipGame.jsx`): 10x10 radar grid, salvo strike feedback, fleet destruction tracking, room synchronization.
  - **Fruit Catcher** (`FruitCatcherGame.jsx`): Basket collection of falling fruits with touch/arrow keys and stars.
  - **Alphabet Adventure** (`AlphabetAdventureGame.jsx`): Phonics discovery cards with friendly illustrations and stars.

- **Production Build:**
  - Verified with `vite build` (2,192 modules transformed, 0 errors).

---

## [Phase 1: Project Initialization & Dual-Theme Prototype] — 2026-11-18

### Added
- **Project Scaffold:**
  - Modern Vite + React 18 configuration with Bootstrap 5 and Lucide React icons.
  - Standardized `.gitignore`, `.env.example`, `index.html` with Google Fonts (`Outfit` and `Fredoka`).
  - Production build pipeline verified via Vite (`vite build`).

- **Academic Documentation Suite:**
  - [README.md](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/README.md): High-level system overview, vision, stack, and local installation instructions.
  - [DEVELOPMENT_PLAN.md](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/DEVELOPMENT_PLAN.md): Multi-stage development roadmap across 7 incremental phases.
  - [PROJECT_REQUIREMENTS.md](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/PROJECT_REQUIREMENTS.md): Formal Functional and Non-Functional Requirements Specification (SRS).
  - [FIREBASE_SCHEMA.md](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/FIREBASE_SCHEMA.md): Realtime Database tree schema, presence model, and security rules specification.

- **Dual Design Systems (CSS Architecture):**
  - [global.css](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/src/styles/global.css): Global typography reset, layout constraints, and common utilities.
  - [adult.css](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/src/styles/adult.css): Scoped under `.theme-midnight` with deep navy `#07152F`, electric blue `#398BFF`, and glassmorphic card styling.
  - [kids.css](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/src/styles/kids.css): Scoped under `.theme-playground` with soft pink `#FFF2F7`, lavender accents `#E8D9FF`, and friendly rounded cards.
  - [animations.css](file:///c:/Users/NEXUS/OneDrive/Desktop/projects/Novinna/src/styles/animations.css): Subtle glow, floating keyframes, and page transition effects.

- **State Management & Context API:**
  - `AuthContext`: Manages household authentication state and adult access gate elevation (PIN: 1234).
  - `PlayerContext`: Manages household player profiles, active player selection, and favorite game toggles.
  - Custom hooks: `useAuth` and `usePlayer`.

- **Component Hierarchy & Navigation:**
  - `PlayerAvatar`: Dynamic SVG avatar renderer supporting multi-color icons and size variants.
  - `PinModal`: Adult security keypad modal with backspace and immediate validation.
  - `ProfileSelectorModal`: Household member switcher with role badges and stats preview.
  - `GameCard` & `GameGrid`: Reusable game display units with dual-theme rendering and mode badges.
  - `AdultNavbar`: Midnight Lounge navigation with quick lock and portal return.
  - `KidsNavbar`: Cheerful pastel navigation with star counters and rounded pills.

- **Layouts & Pages:**
  - `MainLayout`: Shared root wrapper with footer.
  - `AdultLayout`: Protected wrapper enforcing adult PIN verification.
  - `KidsLayout`: Playful container ensuring child-friendly UI.
  - `LandingPage`: Dual-door visual entry portal to Midnight Lounge and Little Playground.
  - `AdultDashboard`: Prototype dashboard with game filters, quick room creator, and code join input.
  - `KidsDashboard`: Prototype dashboard with category pills and difficulty selector (Gentle / Fun / Super Star).
