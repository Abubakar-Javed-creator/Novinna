# PROJECT REQUIREMENTS SPECIFICATION (SRS) — NOVINNA

## 1. System Vision & Purpose
Novinna is a private, family-exclusive web gaming platform developed as a semester project in modern web engineering. It departs fundamentally from public gaming portals by enforcing strict privacy boundaries: no public registration, no ads, no public chat, no tracking, and no stranger matchmaking.

---

## 2. Stakeholders & User Roles

| Role | Target Users | Description & Privileges |
| :--- | :--- | :--- |
| **Household Administrator** | Parent / Primary User | Configures household credentials, sets adult PIN, manages player profiles. |
| **Adult Player** | 2 Household Adults | Full access to The Midnight Lounge (multiplayer & single-player games) and The Little Playground. |
| **Child Player** | 2–4 Children (Mixed ages) | Restricted to The Little Playground; friendly, accessible, educational games without external links or purchases. |

---

## 3. Functional Requirements (FR)

### FR1: Household Access & Profiles
- **FR1.1:** Shared single household login prevents anonymous public browsing.
- **FR1.2:** Multi-profile selector allows individual players to save avatar, nickname, favorite games, and high scores.
- **FR1.3:** Adult PIN security gate protects The Midnight Lounge from unauthorized child entry.

### FR2: The Midnight Lounge Experience
- **FR2.1:** Dark navy aesthetic with electric blue accents and subtle glassmorphic UI.
- **FR2.2:** Real-time online multiplayer game lobby with room creation and unique 6-character room codes.
- **FR2.3:** Cross-device synchronization via Firebase Realtime Database with turn indicators and rematch capabilities.
- **FR2.4:** Single-player relaxation game library (Sudoku, Snake, Minesweeper, Solitaire) with persistent scoreboards.

### FR3: The Little Playground Experience
- **FR3.1:** Soft pink and lavender child-friendly interface with large buttons and rounded typography.
- **FR3.2:** Category segregation: Puzzle Games, Learning Games, and Arcade Games.
- **FR3.3:** Adjustable difficulty levels catering to toddlers up to 7+ years old.
- **FR3.4:** Safe sandbox design: no public chat, no external links, no in-app purchases, zero personal data harvesting.

### FR4: Global Capabilities
- **FR4.1:** Client-side theme isolation via scoped CSS classes (`theme-midnight` vs `theme-playground`).
- **FR4.2:** Responsive web design supporting smartphones (iOS/Android), tablets, laptops, and desktops.
- **FR4.3:** Sound toggle and audio effects for gameplay and interaction.
- **FR4.4:** Offline and connection loss visual indicator.

---

## 4. Non-Functional Requirements (NFR)

- **NFR1: Performance & Pacing:** First Contentful Paint (FCP) under 1.2s; 60 FPS animations on mobile devices.
- **NFR2: Security:** Adult PIN and room secrets validated on server/security rules; no hardcoded API secrets in frontend bundles.
- **NFR3: Reliability & Reconnection:** Multiplayer state recovers gracefully from intermittent mobile disconnection without breaking active matches.
- **NFR4: Usability & Accessibility:** WCAG 2.1 AA compliant color contrast in both sections; minimum 48px touch targets for children's interface.
- **NFR5: Maintainability:** Modular React components, separation between UI and Firebase services, reusable custom hooks.
