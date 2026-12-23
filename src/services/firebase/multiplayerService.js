import {
  ref,
  set,
  get,
  update,
  onValue,
  off,
  onDisconnect,
} from 'firebase/database';
import { signInAnonymously } from 'firebase/auth';
import { auth, database, isConfigured } from './firebaseApp';
import { normalizeGameState } from './gameDefaults';
import { MqttRoomClient } from './mqttClient';

const MQTT_TOPIC_PREFIX = 'novinna/app/v2/rooms/';
const ROOM_MAX_AGE_MS = 12 * 60 * 60 * 1000;

const mqttClient = new MqttRoomClient();

const getRoomTopic = (code) => `${MQTT_TOPIC_PREFIX}${code}`;

// Generate a random 6-character alphanumeric room code (unambiguous characters)
export const generateRoomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Unique per-tab / per-device client ID so two devices with the same default profile never collide
export const getDeviceClientId = () => {
  if (typeof window === 'undefined') return 'server-client';
  let id = sessionStorage.getItem('novinna_tab_client_id');
  if (!id) {
    id = `cli_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
    sessionStorage.setItem('novinna_tab_client_id', id);
  }
  return id;
};

const normalizeRoom = (room) => {
  if (!room) return null;
  return {
    ...room,
    gameState: normalizeGameState(room.gameId, room.gameState),
  };
};

// Session role & active room cache (survives route transitions from Dashboard -> GameScreen)
const roomSessions = new Map(); // code -> { role, transport, roomData }

const saveRoleToSession = (code, role) => {
  if (typeof window !== 'undefined' && code && role) {
    sessionStorage.setItem(`novinna_room_role_${code}`, role);
  }
};

const readRoleFromSession = (code) => {
  if (typeof window === 'undefined' || !code) return null;
  return sessionStorage.getItem(`novinna_room_role_${code}`);
};

const clearRoleFromSession = (code) => {
  if (typeof window !== 'undefined' && code) {
    sessionStorage.removeItem(`novinna_room_role_${code}`);
  }
  roomSessions.delete(code);
};

export const determineMyRole = (roomData, code) => {
  const clientId = getDeviceClientId();
  if (roomData?.host?.clientId === clientId) return 'host';
  if (roomData?.guest?.clientId === clientId) return 'guest';
  const session = roomSessions.get(code);
  if (session?.role) return session.role;
  const saved = readRoleFromSession(code);
  if (saved) return saved;
  return 'guest';
};

/* ─── 1. LOCAL SAME-BROWSER SYNC BRIDGE (Multi-Tab Fallback) ─── */
class LocalRoomSyncBridge {
  constructor() {
    this.channel =
      typeof window !== 'undefined' && window.BroadcastChannel
        ? new BroadcastChannel('novinna_multiplayer_sync')
        : null;
    this.listeners = new Map();

    if (this.channel) {
      this.channel.onmessage = (event) => {
        const { roomCode, data } = event.data || {};
        if (roomCode && this.listeners.has(roomCode)) {
          const normalized = normalizeRoom(data);
          this.listeners.get(roomCode).forEach((cb) => cb(normalized));
        }
      };
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key && e.key.startsWith('novinna_room_')) {
          const roomCode = e.key.replace('novinna_room_', '');
          if (this.listeners.has(roomCode)) {
            const data = e.newValue ? normalizeRoom(JSON.parse(e.newValue)) : null;
            this.listeners.get(roomCode).forEach((cb) => cb(data));
          }
        }
      });
    }
  }

  saveRoom(roomCode, data) {
    if (typeof window === 'undefined') return;
    const normalized = normalizeRoom(data);
    localStorage.setItem(`novinna_room_${roomCode}`, JSON.stringify(normalized));
    if (this.channel) {
      this.channel.postMessage({ roomCode, data: normalized });
    }
    if (this.listeners.has(roomCode)) {
      this.listeners.get(roomCode).forEach((cb) => cb(normalized));
    }
  }

  getRoom(roomCode) {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(`novinna_room_${roomCode}`);
    if (!raw) return null;
    try {
      return normalizeRoom(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  subscribe(roomCode, callback) {
    if (!this.listeners.has(roomCode)) {
      this.listeners.set(roomCode, new Set());
    }
    this.listeners.get(roomCode).add(callback);

    const current = this.getRoom(roomCode);
    if (current) callback(current);

    return () => {
      this.listeners.get(roomCode)?.delete(callback);
    };
  }
}

const localBridge = new LocalRoomSyncBridge();

/* ─── 2. VITE LAN RELAY DETECTOR & CLIENT (Dev / Preview Cross-Device Wi-Fi) ─── */
let viteRelayCheckPromise = null;

const hasViteRelay = () => {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (!viteRelayCheckPromise) {
    viteRelayCheckPromise = fetch('/__novinna_rooms?ping=1', { cache: 'no-store' })
      .then(async (res) => {
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) return false;
        const json = await res.json();
        return Boolean(json && json.ok && json.mode === 'vite-relay');
      })
      .catch(() => false);
  }
  return viteRelayCheckPromise;
};

const viteRelayPost = async (body) => {
  const res = await fetch('/__novinna_rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Relay request failed');
  }
  return normalizeRoom(data.room);
};

/* ─── FIREBASE AUTH HELPER ─── */
const ensureFirebaseAuthIfConfigured = async () => {
  if (isConfigured && auth && !auth.currentUser) {
    try {
      await signInAnonymously(auth);
    } catch {
      // Anonymous auth might be disabled
    }
  }
};

const isRoomActiveAndValid = (room) => {
  if (!room || !room.roomCode || !room.gameId) return false;
  if (room.status === 'abandoned') return false;
  if (room.createdAt && Date.now() - room.createdAt > ROOM_MAX_AGE_MS) return false;
  return true;
};

const mergeGuestIntoRoom = (room, guestProfile, clientId) => {
  if (room.host?.clientId === clientId) {
    return {
      role: 'host',
      roomData: normalizeRoom({
        ...room,
        host: { ...room.host, connected: true },
        lastActivity: Date.now(),
      }),
    };
  }

  if (room.guest && room.guest.clientId !== clientId && room.guest.connected) {
    throw new Error(`Room "${room.roomCode}" already has 2 active players.`);
  }

  const updatedGuest = {
    profileId: guestProfile?.id || 'guest',
    clientId,
    nickname: guestProfile?.nickname || 'Player 2',
    avatar: guestProfile?.avatar || 'Sparkles',
    color: guestProfile?.color || '#F7C5D9',
    isReady: true,
    connected: true,
    symbol: 'O',
  };

  return {
    role: 'guest',
    roomData: normalizeRoom({
      ...room,
      guest: updatedGuest,
      status: 'playing',
      lastActivity: Date.now(),
    }),
  };
};

/* ─── PUBLIC MULTIPLAYER API ─── */

// Create a new room
export const createRoom = async (gameId, hostProfile, initialGameState = {}) => {
  const clientId = getDeviceClientId();
  const roomCode = generateRoomCode();

  const roomData = normalizeRoom({
    gameId,
    roomCode,
    createdAt: Date.now(),
    lastActivity: Date.now(),
    status: 'waiting',
    host: {
      profileId: hostProfile?.id || 'host',
      clientId,
      nickname: hostProfile?.nickname || 'Host',
      avatar: hostProfile?.avatar || 'Crown',
      color: hostProfile?.color || '#398BFF',
      isReady: true,
      connected: true,
      symbol: 'X',
    },
    guest: null,
    gameState: normalizeGameState(gameId, initialGameState),
    rematchRequests: {
      host: false,
      guest: false,
    },
  });

  // Path A: Firebase RTDB
  if (isConfigured && database) {
    try {
      await ensureFirebaseAuthIfConfigured();
      const roomRef = ref(database, `rooms/${roomCode}`);
      await set(roomRef, roomData);
      const hostConnectedRef = ref(database, `rooms/${roomCode}/host/connected`);
      onDisconnect(hostConnectedRef).set(false);
      saveRoleToSession(roomCode, 'host');
      roomSessions.set(roomCode, { role: 'host', transport: 'firebase', roomData });
      return roomData;
    } catch (err) {
      console.warn('Firebase createRoom failed, falling back to cloud MQTT/Relay:', err.message);
    }
  }

  // Path B: Vite LAN Relay (localhost / same-WiFi dev & preview)
  if (await hasViteRelay()) {
    try {
      const created = await viteRelayPost({ action: 'create', roomData });
      localBridge.saveRoom(roomCode, created);
      saveRoleToSession(roomCode, 'host');
      roomSessions.set(roomCode, { role: 'host', transport: 'vite', roomData: created });
      return created;
    } catch (err) {
      console.warn('Vite relay createRoom failed, falling back to Cloud MQTT:', err.message);
    }
  }

  // Path C: Global Cloud MQTT over Secure WebSockets (works across any device/network on Netlify)
  await mqttClient.publish(getRoomTopic(roomCode), roomData, true);
  localBridge.saveRoom(roomCode, roomData);
  saveRoleToSession(roomCode, 'host');
  roomSessions.set(roomCode, { role: 'host', transport: 'mqtt', roomData });
  return roomData;
};

// Join an existing room across any device
export const joinRoom = async (roomCode, guestProfile) => {
  const code = (roomCode || '').trim().toUpperCase();
  if (!code || code.length < 4) {
    throw new Error('Please enter a valid 6-character room code.');
  }

  const clientId = getDeviceClientId();

  // Reuse active live session in this tab if already attached
  const existingSession = roomSessions.get(code);
  if (existingSession?.roomData && isRoomActiveAndValid(existingSession.roomData)) {
    return existingSession.roomData;
  }

  // Path A: Firebase RTDB
  if (isConfigured && database) {
    try {
      await ensureFirebaseAuthIfConfigured();
      const roomRef = ref(database, `rooms/${code}`);
      const snapshot = await get(roomRef);
      if (snapshot.exists()) {
        const room = normalizeRoom(snapshot.val());
        if (!isRoomActiveAndValid(room)) {
          throw new Error(`Room "${code}" has ended or expired.`);
        }

        const { role, roomData: nextRoom } = mergeGuestIntoRoom(room, guestProfile, clientId);
        if (role === 'host') {
          await update(roomRef, { 'host/connected': true, lastActivity: Date.now() });
        } else {
          await update(roomRef, {
            guest: nextRoom.guest,
            status: 'playing',
            lastActivity: Date.now(),
          });
          const guestConnectedRef = ref(database, `rooms/${code}/guest/connected`);
          onDisconnect(guestConnectedRef).set(false);
        }

        saveRoleToSession(code, role);
        roomSessions.set(code, { role, transport: 'firebase', roomData: nextRoom });
        return nextRoom;
      }
    } catch (err) {
      if (err.message.includes('already has 2 active') || err.message.includes('ended')) {
        throw err;
      }
      console.warn('Firebase joinRoom error, checking Cloud MQTT/Relay:', err.message);
    }
  }

  // Path B: Vite LAN Relay (local dev / Wi-Fi preview)
  if (await hasViteRelay()) {
    const joined = await viteRelayPost({
      action: 'join',
      code,
      guestProfile,
      clientId,
    });
    const role = joined.host?.clientId === clientId ? 'host' : 'guest';
    saveRoleToSession(code, role);
    roomSessions.set(code, { role, transport: 'vite', roomData: joined });
    return joined;
  }

  // Path C: Global Cloud MQTT over Secure WebSockets (works across devices on Netlify!)
  const topic = getRoomTopic(code);
  let cloudRoom = await mqttClient.fetchRetained(topic, 2600);

  // If primary broker didn't have it, double-check local storage (same-browser multi-tab)
  if (!cloudRoom) {
    cloudRoom = localBridge.getRoom(code);
  }

  if (!cloudRoom) {
    throw new Error(
      `Room "${code}" not found. Double-check the 6-character code and make sure the Host created the room.`
    );
  }

  cloudRoom = normalizeRoom(cloudRoom);
  if (!isRoomActiveAndValid(cloudRoom)) {
    throw new Error(`Room "${code}" has already ended. Please host a new room.`);
  }

  const { role, roomData: joinedRoom } = mergeGuestIntoRoom(cloudRoom, guestProfile, clientId);

  // Publish updated room state back to cloud & local tabs
  await mqttClient.publish(topic, joinedRoom, true);
  localBridge.saveRoom(code, joinedRoom);
  saveRoleToSession(code, role);
  roomSessions.set(code, { role, transport: 'mqtt', roomData: joinedRoom });
  return joinedRoom;
};

// Subscribe to real-time room updates
export const subscribeToRoom = (roomCode, callback) => {
  const code = (roomCode || '').trim().toUpperCase();
  if (!code) return () => {};

  const session = roomSessions.get(code);

  // Firebase listener
  if (session?.transport === 'firebase' && isConfigured && database) {
    const roomRef = ref(database, `rooms/${code}`);
    const unsubscribe = onValue(roomRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        const normalized = normalizeRoom(val);
        roomSessions.set(code, { ...roomSessions.get(code), roomData: normalized });
        callback(normalized);
      }
    });
    return () => off(roomRef, 'value', unsubscribe);
  }

  // Vite LAN Relay SSE + backup poll
  if (session?.transport === 'vite') {
    let closed = false;
    let eventSource = null;

    if (typeof EventSource !== 'undefined') {
      eventSource = new EventSource(`/__novinna_rooms/stream?code=${encodeURIComponent(code)}`);
      eventSource.onmessage = (evt) => {
        if (closed) return;
        try {
          const parsed = normalizeRoom(JSON.parse(evt.data));
          if (parsed) {
            roomSessions.set(code, { ...roomSessions.get(code), roomData: parsed });
            callback(parsed);
          }
        } catch {}
      };
    }

    fetch(`/__novinna_rooms?code=${encodeURIComponent(code)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!closed && json?.room) callback(normalizeRoom(json.room));
      })
      .catch(() => {});

    const pollInterval = setInterval(async () => {
      if (closed) return;
      try {
        const res = await fetch(`/__novinna_rooms?code=${encodeURIComponent(code)}`, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json?.room) callback(normalizeRoom(json.room));
        }
      } catch {}
    }, 2000);

    return () => {
      closed = true;
      clearInterval(pollInterval);
      eventSource?.close();
    };
  }

  // Cloud MQTT subscription + Local Bridge
  let disposed = false;
  let unsubMqtt = null;

  const topic = getRoomTopic(code);
  mqttClient
    .subscribe(topic, (payload) => {
      if (disposed || !payload) return;
      try {
        const parsed = normalizeRoom(JSON.parse(payload));
        if (parsed) {
          const prev = roomSessions.get(code) || {};
          // Ignore stale snapshots older than our local update
          if (!prev.roomData || (parsed.lastActivity || 0) >= (prev.roomData.lastActivity || 0)) {
            roomSessions.set(code, { ...prev, roomData: parsed });
            localBridge.saveRoom(code, parsed);
            callback(parsed);
          }
        }
      } catch {}
    })
    .then((unsub) => {
      if (disposed) unsub?.();
      else unsubMqtt = unsub;
    })
    .catch(() => {});

  const unsubLocal = localBridge.subscribe(code, (localData) => {
    if (!disposed && localData) {
      callback(localData);
    }
  });

  return () => {
    disposed = true;
    unsubMqtt?.();
    unsubLocal();
  };
};

// Update game state (turns, moves, board, win/loss)
export const updateGameState = async (roomCode, newGameState, newStatus) => {
  const code = (roomCode || '').trim().toUpperCase();
  const updates = {
    gameState: newGameState,
    lastActivity: Date.now(),
  };
  if (newStatus) {
    updates.status = newStatus;
  }

  const session = roomSessions.get(code);

  if (session?.transport === 'firebase' && isConfigured && database) {
    try {
      const roomRef = ref(database, `rooms/${code}`);
      await update(roomRef, updates);
      return;
    } catch {}
  }

  if (session?.transport === 'vite' || (await hasViteRelay())) {
    try {
      await viteRelayPost({ action: 'update', code, updates });
      return;
    } catch {}
  }

  const baseRoom = session?.roomData || localBridge.getRoom(code);
  if (!baseRoom) return;

  // Safeguard simultaneous RPS picks so neither player erases the other's pending choice
  let mergedGameState = newGameState;
  if (
    baseRoom.gameId === 'rock-paper-scissors' &&
    newGameState?.choices &&
    baseRoom.gameState?.choices &&
    !baseRoom.gameState.revealed
  ) {
    const myRole = determineMyRole(baseRoom, code);
    const otherRole = myRole === 'host' ? 'guest' : 'host';
    if (
      newGameState.choices[myRole] &&
      !newGameState.choices[otherRole] &&
      baseRoom.gameState.choices[otherRole]
    ) {
      mergedGameState = {
        ...newGameState,
        choices: {
          ...newGameState.choices,
          [otherRole]: baseRoom.gameState.choices[otherRole],
        },
      };
    }
  }

  const nextRoom = normalizeRoom({
    ...baseRoom,
    ...updates,
    gameState: mergedGameState,
  });

  roomSessions.set(code, { ...session, roomData: nextRoom });
  localBridge.saveRoom(code, nextRoom);
  await mqttClient.publish(getRoomTopic(code), nextRoom, true);
};

// Request rematch
export const requestRematch = async (roomCode, role, resetGameState) => {
  const code = (roomCode || '').trim().toUpperCase();
  const session = roomSessions.get(code);

  if (session?.transport === 'firebase' && isConfigured && database) {
    try {
      const roomRef = ref(database, `rooms/${code}`);
      const snapshot = await get(roomRef);
      if (!snapshot.exists()) return;
      const room = snapshot.val();
      const otherRole = role === 'host' ? 'guest' : 'host';

      if (room.rematchRequests && room.rematchRequests[otherRole]) {
        await update(roomRef, {
          status: 'playing',
          gameState: resetGameState,
          rematchRequests: { host: false, guest: false },
          lastActivity: Date.now(),
        });
      } else {
        await update(roomRef, {
          [`rematchRequests/${role}`]: true,
          lastActivity: Date.now(),
        });
      }
      return;
    } catch {}
  }

  if (session?.transport === 'vite' || (await hasViteRelay())) {
    try {
      await viteRelayPost({ action: 'rematch', code, role, resetGameState });
      return;
    } catch {}
  }

  const room = session?.roomData || localBridge.getRoom(code);
  if (!room) return;
  const otherRole = role === 'host' ? 'guest' : 'host';
  const rematchRequests = { ...(room.rematchRequests || { host: false, guest: false }) };

  let nextRoom;
  if (rematchRequests[otherRole]) {
    nextRoom = normalizeRoom({
      ...room,
      status: 'playing',
      gameState: resetGameState,
      rematchRequests: { host: false, guest: false },
      lastActivity: Date.now(),
    });
  } else {
    rematchRequests[role] = true;
    nextRoom = normalizeRoom({
      ...room,
      rematchRequests,
      lastActivity: Date.now(),
    });
  }

  roomSessions.set(code, { ...session, roomData: nextRoom });
  localBridge.saveRoom(code, nextRoom);
  await mqttClient.publish(getRoomTopic(code), nextRoom, true);
};

// Leave / Abandon room
export const leaveRoom = async (roomCode, role) => {
  const code = (roomCode || '').trim().toUpperCase();
  if (!code) return;
  const session = roomSessions.get(code);

  try {
    if (session?.transport === 'firebase' && isConfigured && database) {
      const roomRef = ref(database, `rooms/${code}`);
      await update(roomRef, {
        [`${role}/connected`]: false,
        status: 'abandoned',
        lastActivity: Date.now(),
      });
    } else if (session?.transport === 'vite' || (await hasViteRelay())) {
      await viteRelayPost({ action: 'leave', code, role });
    } else {
      const room = session?.roomData || localBridge.getRoom(code);
      if (room) {
        const closedRoom = {
          ...room,
          [role]: room[role] ? { ...room[role], connected: false } : room[role],
          status: 'abandoned',
          lastActivity: Date.now(),
        };
        localBridge.saveRoom(code, closedRoom);
        await mqttClient.publish(getRoomTopic(code), closedRoom, true).catch(() => {});
      }
    }
  } finally {
    clearRoleFromSession(code);
  }
};
