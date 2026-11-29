import { 
  ref, 
  set, 
  get, 
  update, 
  onValue, 
  off, 
  onDisconnect 
} from 'firebase/database';
import { database, isConfigured } from './firebaseApp';

// Generate a random 6-character alphanumeric room code (unambiguous characters)
export const generateRoomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Local in-memory / storage sync fallback for testing when Firebase credentials are not yet configured
class LocalRoomSyncBridge {
  constructor() {
    this.channel = typeof window !== 'undefined' && window.BroadcastChannel 
      ? new BroadcastChannel('novinna_multiplayer_sync') 
      : null;
    this.listeners = new Map();

    if (this.channel) {
      this.channel.onmessage = (event) => {
        const { roomCode, data } = event.data || {};
        if (roomCode && this.listeners.has(roomCode)) {
          this.listeners.get(roomCode).forEach((cb) => cb(data));
        }
      };
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key && e.key.startsWith('novinna_room_')) {
          const roomCode = e.key.replace('novinna_room_', '');
          if (this.listeners.has(roomCode)) {
            const data = e.newValue ? JSON.parse(e.newValue) : null;
            this.listeners.get(roomCode).forEach((cb) => cb(data));
          }
        }
      });
    }
  }

  saveRoom(roomCode, data) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`novinna_room_${roomCode}`, JSON.stringify(data));
    if (this.channel) {
      this.channel.postMessage({ roomCode, data });
    }
    if (this.listeners.has(roomCode)) {
      this.listeners.get(roomCode).forEach((cb) => cb(data));
    }
  }

  getRoom(roomCode) {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(`novinna_room_${roomCode}`);
    return raw ? JSON.parse(raw) : null;
  }

  subscribe(roomCode, callback) {
    if (!this.listeners.has(roomCode)) {
      this.listeners.set(roomCode, new Set());
    }
    this.listeners.get(roomCode).add(callback);

    // Initial value dispatch
    const current = this.getRoom(roomCode);
    if (current) callback(current);

    return () => {
      if (this.listeners.has(roomCode)) {
        this.listeners.get(roomCode).delete(callback);
      }
    };
  }
}

const localBridge = new LocalRoomSyncBridge();

// Create a new room
export const createRoom = async (gameId, hostProfile, initialGameState = {}) => {
  const roomCode = generateRoomCode();
  const roomData = {
    gameId,
    roomCode,
    createdAt: Date.now(),
    lastActivity: Date.now(),
    status: 'waiting', // 'waiting' | 'playing' | 'finished' | 'abandoned'
    host: {
      profileId: hostProfile.id,
      nickname: hostProfile.nickname,
      avatar: hostProfile.avatar,
      color: hostProfile.color || '#398BFF',
      isReady: true,
      connected: true,
      symbol: 'X',
    },
    guest: null,
    gameState: initialGameState,
    rematchRequests: {
      host: false,
      guest: false,
    },
  };

  if (isConfigured && database) {
    const roomRef = ref(database, `rooms/${roomCode}`);
    await set(roomRef, roomData);
    // Setup presence cleanup on disconnect
    const hostConnectedRef = ref(database, `rooms/${roomCode}/host/connected`);
    onDisconnect(hostConnectedRef).set(false);
  } else {
    localBridge.saveRoom(roomCode, roomData);
  }

  return roomData;
};

// Join an existing room
export const joinRoom = async (roomCode, guestProfile) => {
  const code = roomCode.trim().toUpperCase();

  if (isConfigured && database) {
    const roomRef = ref(database, `rooms/${code}`);
    const snapshot = await get(roomRef);
    if (!snapshot.exists()) {
      throw new Error(`Room "${code}" not found. Please verify the 6-character code.`);
    }

    const room = snapshot.val();
    if (room.host && room.host.profileId === guestProfile.id) {
      // Rejoining as host
      await update(roomRef, {
        'host/connected': true,
        lastActivity: Date.now(),
      });
      return room;
    }

    if (room.guest && room.guest.profileId !== guestProfile.id && room.guest.connected) {
      throw new Error(`Room "${code}" already has 2 active players.`);
    }

    const updatedGuest = {
      profileId: guestProfile.id,
      nickname: guestProfile.nickname,
      avatar: guestProfile.avatar,
      color: guestProfile.color || '#F7C5D9',
      isReady: true,
      connected: true,
      symbol: 'O',
    };

    await update(roomRef, {
      guest: updatedGuest,
      status: 'playing',
      lastActivity: Date.now(),
    });

    const guestConnectedRef = ref(database, `rooms/${code}/guest/connected`);
    onDisconnect(guestConnectedRef).set(false);

    return { ...room, guest: updatedGuest, status: 'playing' };
  } else {
    // Local bridge mode
    const room = localBridge.getRoom(code);
    if (!room) {
      throw new Error(`Room "${code}" not found in local session.`);
    }

    if (room.host && room.host.profileId === guestProfile.id) {
      room.host.connected = true;
      localBridge.saveRoom(code, room);
      return room;
    }

    if (room.guest && room.guest.profileId !== guestProfile.id && room.guest.connected) {
      throw new Error(`Room "${code}" already has 2 active players.`);
    }

    room.guest = {
      profileId: guestProfile.id,
      nickname: guestProfile.nickname,
      avatar: guestProfile.avatar,
      color: guestProfile.color || '#F7C5D9',
      isReady: true,
      connected: true,
      symbol: 'O',
    };
    room.status = 'playing';
    room.lastActivity = Date.now();
    localBridge.saveRoom(code, room);
    return room;
  }
};

// Subscribe to real-time room updates
export const subscribeToRoom = (roomCode, callback) => {
  const code = roomCode.trim().toUpperCase();

  if (isConfigured && database) {
    const roomRef = ref(database, `rooms/${code}`);
    const unsubscribe = onValue(roomRef, (snapshot) => {
      const data = snapshot.val();
      callback(data);
    });

    return () => off(roomRef, 'value', unsubscribe);
  } else {
    return localBridge.subscribe(code, callback);
  }
};

// Update game state (turns, moves, board, win/loss)
export const updateGameState = async (roomCode, newGameState, newStatus) => {
  const code = roomCode.trim().toUpperCase();
  const updates = {
    gameState: newGameState,
    lastActivity: Date.now(),
  };
  if (newStatus) {
    updates.status = newStatus;
  }

  if (isConfigured && database) {
    const roomRef = ref(database, `rooms/${code}`);
    await update(roomRef, updates);
  } else {
    const room = localBridge.getRoom(code);
    if (room) {
      Object.assign(room, updates);
      localBridge.saveRoom(code, room);
    }
  }
};

// Request rematch
export const requestRematch = async (roomCode, role, resetGameState) => {
  const code = roomCode.trim().toUpperCase();

  if (isConfigured && database) {
    const roomRef = ref(database, `rooms/${code}`);
    const snapshot = await get(roomRef);
    if (!snapshot.exists()) return;
    const room = snapshot.val();
    const otherRole = role === 'host' ? 'guest' : 'host';

    if (room.rematchRequests && room.rematchRequests[otherRole]) {
      // Both agreed -> Reset game
      await update(roomRef, {
        status: 'playing',
        gameState: resetGameState,
        rematchRequests: { host: false, guest: false },
        lastActivity: Date.now(),
      });
    } else {
      // Single party requested
      await update(roomRef, {
        [`rematchRequests/${role}`]: true,
        lastActivity: Date.now(),
      });
    }
  } else {
    const room = localBridge.getRoom(code);
    if (!room) return;
    const otherRole = role === 'host' ? 'guest' : 'host';
    room.rematchRequests = room.rematchRequests || { host: false, guest: false };

    if (room.rematchRequests[otherRole]) {
      room.status = 'playing';
      room.gameState = resetGameState;
      room.rematchRequests = { host: false, guest: false };
      room.lastActivity = Date.now();
      localBridge.saveRoom(code, room);
    } else {
      room.rematchRequests[role] = true;
      room.lastActivity = Date.now();
      localBridge.saveRoom(code, room);
    }
  }
};

// Leave / Abandon room
export const leaveRoom = async (roomCode, role) => {
  const code = roomCode.trim().toUpperCase();
  if (isConfigured && database) {
    const roomRef = ref(database, `rooms/${code}`);
    await update(roomRef, {
      [`${role}/connected`]: false,
      status: 'abandoned',
      lastActivity: Date.now(),
    });
  } else {
    const room = localBridge.getRoom(code);
    if (room) {
      if (room[role]) room[role].connected = false;
      room.status = 'abandoned';
      localBridge.saveRoom(code, room);
    }
  }
};
