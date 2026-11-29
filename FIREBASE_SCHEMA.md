# FIREBASE ARCHITECTURE & SCHEMA SPECIFICATION

This document outlines the planned Firebase Realtime Database schema, authentication strategy, and security rules for Novinna.

---

## 1. Authentication Strategy

- **Household Credential:** A dedicated Firebase Auth email/password account represents the household unit (e.g., `household@novinna.family`).
- **Client Elevation (Adult PIN):** Adult operations (entering The Midnight Lounge) require an adult session token or PIN validation verified against a hashed secret stored in the private household node.
- **Player Profiles:** Handled within the household data node under Firebase RTDB rather than separate Firebase Auth users, keeping management simple and avoiding child email registration.

---

## 2. Realtime Database (RTDB) Schema

```json
{
  "households": {
    "HOUSEHOLD_ID": {
      "settings": {
        "householdName": "The Novinna Family",
        "adultPinHash": "sha256_or_firebase_secured_hash",
        "createdAt": 1700000000000
      },
      "profiles": {
        "profile_1": {
          "nickname": "Player 1",
          "avatar": "astronaut",
          "color": "#398BFF",
          "role": "adult",
          "favorites": ["chess", "sudoku"],
          "stats": {
            "gamesPlayed": 42,
            "wins": 25
          }
        },
        "profile_2": {
          "nickname": "Mia",
          "avatar": "bunny",
          "color": "#F7C5D9",
          "role": "child",
          "favorites": ["animal-match"],
          "stats": {
            "starsEarned": 50
          }
        }
      }
    }
  },
  "rooms": {
    "ROOM_CODE": {
      "gameId": "tic-tac-toe",
      "createdAt": 1700000000000,
      "lastActivity": 1700000050000,
      "status": "waiting | playing | finished",
      "host": {
        "profileId": "profile_1",
        "nickname": "Alex",
        "avatar": "astronaut",
        "isReady": true,
        "symbol": "X",
        "connected": true
      },
      "guest": {
        "profileId": "profile_adult2",
        "nickname": "Sam",
        "avatar": "cyber-cat",
        "isReady": true,
        "symbol": "O",
        "connected": true
      },
      "gameState": {
        "currentTurn": "host",
        "board": [null, null, null, null, null, null, null, null, null],
        "winner": null,
        "isDraw": false,
        "moveCount": 0
      },
      "rematchRequests": {
        "host": false,
        "guest": false
      }
    }
  },
  "scores": {
    "singlePlayer": {
      "sudoku": {
        "profile_1": {
          "easy_bestTime": 145,
          "medium_bestTime": 320
        }
      },
      "snake": {
        "profile_1": {
          "highScore": 480
        }
      }
    }
  }
}
```

---

## 3. Security Rules (Target Draft)

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null",
    "rooms": {
      "$roomCode": {
        ".read": "auth != null",
        ".write": "auth != null",
        ".validate": "newData.hasChildren(['gameId', 'status', 'host'])"
      }
    },
    "households": {
      "$householdId": {
        ".read": "auth != null && auth.uid == $householdId",
        ".write": "auth != null && auth.uid == $householdId"
      }
    }
  }
}
```

---

## 4. Lifecycle & Stale Room Cleanup
- Rooms without activity for > 2 hours are flagged as stale.
- Realtime Database client heartbeat via `onDisconnect()` sets `connected: false` and notifies the opponent immediately.
- Disconnected players have a 60-second grace window to reconnect to the active match.
