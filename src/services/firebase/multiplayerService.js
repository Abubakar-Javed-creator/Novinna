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

const PEERJS_WS_URL = 'wss://0.peerjs.com:443/peerjs';
const STUN_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
];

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

/* ─── 3. CROSS-DEVICE WEBRTC P2P + SIGNALING FALLBACK (Netlify / Internet) ─── */
const hostPeers = new Map(); // code -> HostPeerNode
const guestPeers = new Map(); // code -> GuestPeerNode

const createSignalSocket = (peerId) => {
  const token = Math.random().toString(36).slice(2, 12);
  const url = `${PEERJS_WS_URL}?key=peerjs&id=${encodeURIComponent(peerId)}&token=${encodeURIComponent(token)}&version=1.5.4`;
  return new WebSocket(url);
};

class HostPeerNode {
  constructor(code, initialRoom) {
    this.code = code;
    this.roomData = normalizeRoom(initialRoom);
    this.peerId = `novinna-rm-${code}`;
    this.listeners = new Set();
    this.guests = new Map(); // guestPeerId -> { pc, dc, dcOpen }
    this.ws = null;
    this.heartbeat = null;
    this.destroyed = false;
  }

  start() {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || typeof WebSocket === 'undefined') {
        resolve(false);
        return;
      }

      let settled = false;
      const done = (ok) => {
        if (!settled) {
          settled = true;
          resolve(ok);
        }
      };

      const timer = setTimeout(() => done(false), 3500);

      try {
        this.ws = createSignalSocket(this.peerId);
      } catch {
        clearTimeout(timer);
        done(false);
        return;
      }

      this.ws.onopen = () => {
        this.heartbeat = setInterval(() => {
          if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'HEARTBEAT' }));
          }
        }, 20000);
      };

      this.ws.onmessage = async (evt) => {
        let msg;
        try {
          msg = JSON.parse(evt.data);
        } catch {
          return;
        }

        if (msg.type === 'OPEN') {
          clearTimeout(timer);
          done(true);
        } else if (msg.type === 'ID-TAKEN' || msg.type === 'ERROR') {
          clearTimeout(timer);
          done(false);
        } else if (msg.type === 'OFFER' && msg.src && msg.payload?.sdp) {
          await this.handleOffer(msg.src, msg.payload);
        } else if (msg.type === 'CANDIDATE' && msg.src && msg.payload) {
          if (msg.payload.novinnaMsg) {
            this.handleAppMessage(msg.src, msg.payload.novinnaMsg);
          } else if (msg.payload.candidate) {
            const entry = this.guests.get(msg.src);
            if (entry?.pc) {
              entry.pc.addIceCandidate(msg.payload.candidate).catch(() => {});
            }
          }
        } else if (msg.type === 'LEAVE' && msg.src) {
          this.guests.delete(msg.src);
        }
      };

      this.ws.onerror = () => {
        clearTimeout(timer);
        done(false);
      };

      this.ws.onclose = () => {
        clearInterval(this.heartbeat);
        if (!this.destroyed && settled) {
          // Attempt silent reconnect on transient drop
          setTimeout(() => {
            if (!this.destroyed) this.start();
          }, 2500);
        }
      };
    });
  }

  async handleOffer(guestPeerId, payload) {
    if (typeof RTCPeerConnection === 'undefined') return;
    const prev = this.guests.get(guestPeerId);
    if (prev?.pc) {
      try {
        prev.pc.close();
      } catch {}
    }

    const pc = new RTCPeerConnection({ iceServers: STUN_SERVERS });
    const entry = { pc, dc: null, dcOpen: false };
    this.guests.set(guestPeerId, entry);

    pc.ondatachannel = (event) => {
      const dc = event.channel;
      entry.dc = dc;
      dc.onopen = () => {
        entry.dcOpen = true;
        this.sendToGuest(guestPeerId, { kind: 'ROOM_SYNC', roomData: this.roomData });
      };
      dc.onmessage = (e) => {
        try {
          const parsed = JSON.parse(e.data);
          this.handleAppMessage(guestPeerId, parsed);
        } catch {}
      };
      dc.onclose = () => {
        entry.dcOpen = false;
      };
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(
          JSON.stringify({
            type: 'CANDIDATE',
            dst: guestPeerId,
            payload: {
              candidate: event.candidate,
              connectionId: payload.connectionId,
              type: 'data',
            },
          })
        );
      }
    };

    try {
      await pc.setRemoteDescription(payload.sdp);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(
          JSON.stringify({
            type: 'ANSWER',
            dst: guestPeerId,
            payload: {
              sdp: answer,
              connectionId: payload.connectionId,
              type: 'data',
            },
          })
        );
      }
    } catch {
      // Relay fallback remains active over WebSocket
    }
  }

  sendToGuest(guestPeerId, msgObj) {
    const entry = this.guests.get(guestPeerId);
    if (entry?.dc && entry.dc.readyState === 'open') {
      try {
        entry.dc.send(JSON.stringify(msgObj));
        return;
      } catch {}
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'CANDIDATE',
          dst: guestPeerId,
          payload: { novinnaMsg: msgObj },
        })
      );
    }
  }

  broadcastRoom() {
    const normalized = normalizeRoom(this.roomData);
    this.roomData = normalized;
    localBridge.saveRoom(this.code, normalized);
    this.listeners.forEach((cb) => cb(normalized));
    for (const guestPeerId of this.guests.keys()) {
      this.sendToGuest(guestPeerId, { kind: 'ROOM_SYNC', roomData: normalized });
    }
  }

  handleAppMessage(guestPeerId, msg) {
    if (!msg || !msg.kind) return;

    if (msg.kind === 'JOIN_REQUEST') {
      const { guestProfile, clientId } = msg;
      const existingGuestClient = this.roomData.guest?.clientId;
      if (
        this.roomData.guest &&
        existingGuestClient &&
        existingGuestClient !== clientId &&
        this.roomData.guest.connected
      ) {
        this.sendToGuest(guestPeerId, {
          kind: 'JOIN_ERROR',
          error: `Room "${this.code}" already has 2 active players.`,
        });
        return;
      }

      this.roomData = normalizeRoom({
        ...this.roomData,
        guest: {
          profileId: guestProfile?.id || 'guest',
          clientId,
          nickname: guestProfile?.nickname || 'Player 2',
          avatar: guestProfile?.avatar || 'Sparkles',
          color: guestProfile?.color || '#F7C5D9',
          isReady: true,
          connected: true,
          symbol: 'O',
        },
        status: 'playing',
        lastActivity: Date.now(),
      });

      this.broadcastRoom();
      this.sendToGuest(guestPeerId, {
        kind: 'JOIN_ACCEPTED',
        roomData: this.roomData,
      });
    } else if (msg.kind === 'UPDATE_STATE') {
      this.roomData = normalizeRoom({
        ...this.roomData,
        ...msg.updates,
        lastActivity: Date.now(),
      });
      this.broadcastRoom();
    } else if (msg.kind === 'REQUEST_REMATCH') {
      const { role, resetGameState } = msg;
      const otherRole = role === 'host' ? 'guest' : 'host';
      const rematchRequests = { ...(this.roomData.rematchRequests || { host: false, guest: false }) };

      if (rematchRequests[otherRole]) {
        this.roomData = normalizeRoom({
          ...this.roomData,
          status: 'playing',
          gameState: resetGameState,
          rematchRequests: { host: false, guest: false },
          lastActivity: Date.now(),
        });
      } else {
        rematchRequests[role] = true;
        this.roomData = normalizeRoom({
          ...this.roomData,
          rematchRequests,
          lastActivity: Date.now(),
        });
      }
      this.broadcastRoom();
    } else if (msg.kind === 'LEAVE_ROOM') {
      const { role } = msg;
      if (this.roomData[role]) {
        this.roomData[role].connected = false;
      }
      this.roomData.status = 'abandoned';
      this.roomData.lastActivity = Date.now();
      this.broadcastRoom();
    }
  }

  subscribe(callback) {
    this.listeners.add(callback);
    callback(this.roomData);
    return () => {
      this.listeners.delete(callback);
    };
  }

  destroy() {
    this.destroyed = true;
    clearInterval(this.heartbeat);
    for (const { pc } of this.guests.values()) {
      try {
        pc.close();
      } catch {}
    }
    this.guests.clear();
    try {
      this.ws?.close();
    } catch {}
  }
}

class GuestPeerNode {
  constructor(code) {
    this.code = code;
    this.hostPeerId = `novinna-rm-${code}`;
    this.guestPeerId = `novinna-g-${getDeviceClientId()}-${Math.random().toString(36).slice(2, 6)}`;
    this.roomData = null;
    this.listeners = new Set();
    this.ws = null;
    this.pc = null;
    this.dc = null;
    this.dcOpen = false;
    this.heartbeat = null;
    this.destroyed = false;
    this.connectionId = `mc_${Math.random().toString(36).slice(2, 10)}`;
  }

  connectAndJoin(guestProfile) {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || typeof WebSocket === 'undefined') {
        reject(new Error('Real-time network connection is unavailable in this browser.'));
        return;
      }

      let settled = false;
      let joinSent = false;
      let fallbackTimer = null;
      let overallTimer = null;
      let retryCount = 0;

      const finishError = (message) => {
        if (settled) return;
        settled = true;
        clearTimeout(fallbackTimer);
        clearTimeout(overallTimer);
        this.destroy();
        reject(new Error(message));
      };

      const finishSuccess = (room) => {
        if (settled) return;
        settled = true;
        clearTimeout(fallbackTimer);
        clearTimeout(overallTimer);
        this.roomData = normalizeRoom(room);
        this.listeners.forEach((cb) => cb(this.roomData));
        resolve(this.roomData);
      };

      const sendJoinRequest = () => {
        if (joinSent || settled) return;
        joinSent = true;
        this.send({
          kind: 'JOIN_REQUEST',
          guestProfile,
          clientId: getDeviceClientId(),
        });
      };

      overallTimer = setTimeout(() => {
        finishError(
          `Room "${this.code}" not found or Host is offline. Make sure the Host's room screen is open.`
        );
      }, 8000);

      const startOffer = async () => {
        if (typeof RTCPeerConnection !== 'undefined') {
          try {
            if (this.pc) this.pc.close();
            this.pc = new RTCPeerConnection({ iceServers: STUN_SERVERS });
            this.dc = this.pc.createDataChannel('novinna-room', { ordered: true });

            this.dc.onopen = () => {
              this.dcOpen = true;
              sendJoinRequest();
            };

            this.dc.onmessage = (e) => {
              try {
                const parsed = JSON.parse(e.data);
                this.handleHostMessage(parsed, finishSuccess, finishError);
              } catch {}
            };

            this.dc.onclose = () => {
              this.dcOpen = false;
            };

            this.pc.onicecandidate = (event) => {
              if (event.candidate && this.ws?.readyState === WebSocket.OPEN) {
                this.ws.send(
                  JSON.stringify({
                    type: 'CANDIDATE',
                    dst: this.hostPeerId,
                    payload: {
                      candidate: event.candidate,
                      connectionId: this.connectionId,
                      type: 'data',
                    },
                  })
                );
              }
            };

            const offer = await this.pc.createOffer();
            await this.pc.setLocalDescription(offer);

            if (this.ws?.readyState === WebSocket.OPEN) {
              this.ws.send(
                JSON.stringify({
                  type: 'OFFER',
                  dst: this.hostPeerId,
                  payload: {
                    sdp: offer,
                    connectionId: this.connectionId,
                    type: 'data',
                    label: 'novinna-room',
                    reliable: true,
                  },
                })
              );
            }
          } catch {
            // Fall through to relay fallback
          }
        }

        // If DataChannel takes >1s (e.g. strict NAT), initiate join directly over signaling relay!
        clearTimeout(fallbackTimer);
        fallbackTimer = setTimeout(() => {
          sendJoinRequest();
        }, 1000);
      };

      try {
        this.ws = createSignalSocket(this.guestPeerId);
      } catch {
        finishError('Could not connect to multiplayer signaling server.');
        return;
      }

      this.ws.onopen = () => {
        this.heartbeat = setInterval(() => {
          if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'HEARTBEAT' }));
          }
        }, 20000);
      };

      this.ws.onmessage = async (evt) => {
        let msg;
        try {
          msg = JSON.parse(evt.data);
        } catch {
          return;
        }

        if (msg.type === 'OPEN') {
          await startOffer();
        } else if (msg.type === 'ANSWER' && msg.payload?.sdp && this.pc) {
          this.pc.setRemoteDescription(msg.payload.sdp).catch(() => {});
        } else if (msg.type === 'CANDIDATE' && msg.payload) {
          if (msg.payload.novinnaMsg) {
            this.handleHostMessage(msg.payload.novinnaMsg, finishSuccess, finishError);
          } else if (msg.payload.candidate && this.pc) {
            this.pc.addIceCandidate(msg.payload.candidate).catch(() => {});
          }
        } else if (msg.type === 'ERROR') {
          const payloadMsg = String(msg.payload?.msg || '');
          if (payloadMsg.includes('Could not connect to peer') && retryCount < 1) {
            retryCount += 1;
            joinSent = false;
            setTimeout(() => {
              if (!settled && this.ws?.readyState === WebSocket.OPEN) {
                startOffer();
              }
            }, 650);
          } else {
            finishError(`Room "${this.code}" was not found. Please check the 6-character code.`);
          }
        }
      };

      this.ws.onerror = () => {
        finishError('Network error while connecting to room.');
      };
    });
  }

  handleHostMessage(msg, finishSuccess, finishError) {
    if (!msg || !msg.kind) return;
    if (msg.kind === 'JOIN_ACCEPTED') {
      finishSuccess?.(msg.roomData);
    } else if (msg.kind === 'JOIN_ERROR') {
      finishError?.(msg.error || 'Could not join room.');
    } else if (msg.kind === 'ROOM_SYNC') {
      this.roomData = normalizeRoom(msg.roomData);
      this.listeners.forEach((cb) => cb(this.roomData));
    }
  }

  send(msgObj) {
    if (this.dc && this.dc.readyState === 'open') {
      try {
        this.dc.send(JSON.stringify(msgObj));
        return;
      } catch {}
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'CANDIDATE',
          dst: this.hostPeerId,
          payload: { novinnaMsg: msgObj },
        })
      );
    }
  }

  subscribe(callback) {
    this.listeners.add(callback);
    if (this.roomData) callback(this.roomData);
    return () => {
      this.listeners.delete(callback);
    };
  }

  destroy() {
    this.destroyed = true;
    clearInterval(this.heartbeat);
    try {
      this.dc?.close();
    } catch {}
    try {
      this.pc?.close();
    } catch {}
    try {
      this.ws?.close();
    } catch {}
  }
}

/* ─── FIREBASE AUTH HELPER ─── */
const ensureFirebaseAuthIfConfigured = async () => {
  if (isConfigured && auth && !auth.currentUser) {
    try {
      await signInAnonymously(auth);
    } catch {
      // Anonymous auth might be disabled; Firebase rules may still allow signed-in users
    }
  }
};

/* ─── PUBLIC MULTIPLAYER API ─── */

// Create a new room (returns roomData with guaranteed live transport)
export const createRoom = async (gameId, hostProfile, initialGameState = {}) => {
  const clientId = getDeviceClientId();
  let roomCode = generateRoomCode();

  const buildRoomData = (code) => ({
    gameId,
    roomCode: code,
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

  let roomData = buildRoomData(roomCode);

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
      console.warn('Firebase createRoom failed, falling back to P2P/Relay:', err.message);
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
      console.warn('Vite relay createRoom failed, falling back to WebRTC:', err.message);
    }
  }

  // Path C: Cross-device WebRTC P2P + Local multi-tab bridge simultaneously
  localBridge.saveRoom(roomCode, roomData);
  const hostNode = new HostPeerNode(roomCode, roomData);
  let ok = await hostNode.start();
  if (!ok) {
    // Retry once with a fresh room code in case of peer ID collision
    hostNode.destroy();
    roomCode = generateRoomCode();
    roomData = buildRoomData(roomCode);
    localBridge.saveRoom(roomCode, roomData);
    const retryNode = new HostPeerNode(roomCode, roomData);
    await retryNode.start();
    hostPeers.set(roomCode, retryNode);
  } else {
    hostPeers.set(roomCode, hostNode);
  }

  saveRoleToSession(roomCode, 'host');
  roomSessions.set(roomCode, { role: 'host', transport: 'webrtc', roomData });
  return roomData;
};

// Join an existing room (works across devices via Firebase, Vite LAN Relay, WebRTC P2P, or Same-Browser Tabs)
export const joinRoom = async (roomCode, guestProfile) => {
  const code = (roomCode || '').trim().toUpperCase();
  if (!code || code.length < 4) {
    throw new Error('Please enter a valid 6-character room code.');
  }

  const clientId = getDeviceClientId();

  // If this tab already hosts or already joined this exact room, reuse live session immediately!
  const existingSession = roomSessions.get(code);
  if (existingSession?.roomData) {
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
        if (room.host?.clientId === clientId) {
          await update(roomRef, {
            'host/connected': true,
            lastActivity: Date.now(),
          });
          saveRoleToSession(code, 'host');
          roomSessions.set(code, { role: 'host', transport: 'firebase', roomData: room });
          return room;
        }

        if (room.guest && room.guest.clientId !== clientId && room.guest.connected) {
          throw new Error(`Room "${code}" already has 2 active players.`);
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

        await update(roomRef, {
          guest: updatedGuest,
          status: 'playing',
          lastActivity: Date.now(),
        });

        const guestConnectedRef = ref(database, `rooms/${code}/guest/connected`);
        onDisconnect(guestConnectedRef).set(false);

        const merged = normalizeRoom({ ...room, guest: updatedGuest, status: 'playing' });
        saveRoleToSession(code, 'guest');
        roomSessions.set(code, { role: 'guest', transport: 'firebase', roomData: merged });
        return merged;
      }
    } catch (err) {
      if (err.message.includes('already has 2 active')) throw err;
      console.warn('Firebase joinRoom error, checking P2P/Relay:', err.message);
    }
  }

  // Path B: Vite LAN Relay (same-WiFi / localhost multi-device)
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

  // Path C: Same-browser multi-tab check first (instant 0ms)
  const localRoom = localBridge.getRoom(code);
  if (localRoom) {
    if (localRoom.host?.clientId === clientId) {
      localRoom.host.connected = true;
      localBridge.saveRoom(code, localRoom);
      saveRoleToSession(code, 'host');
      roomSessions.set(code, { role: 'host', transport: 'local', roomData: localRoom });
      return localRoom;
    }

    if (localRoom.guest && localRoom.guest.clientId !== clientId && localRoom.guest.connected) {
      throw new Error(`Room "${code}" already has 2 active players.`);
    }

    const updatedLocal = normalizeRoom({
      ...localRoom,
      guest: {
        profileId: guestProfile?.id || 'guest',
        clientId,
        nickname: guestProfile?.nickname || 'Player 2',
        avatar: guestProfile?.avatar || 'Sparkles',
        color: guestProfile?.color || '#F7C5D9',
        isReady: true,
        connected: true,
        symbol: 'O',
      },
      status: 'playing',
      lastActivity: Date.now(),
    });
    localBridge.saveRoom(code, updatedLocal);
    saveRoleToSession(code, 'guest');
    roomSessions.set(code, { role: 'guest', transport: 'local', roomData: updatedLocal });
    return updatedLocal;
  }

  // Path D: Cross-device WebRTC P2P + PeerJS signaling
  const existingGuestNode = guestPeers.get(code);
  if (existingGuestNode) {
    existingGuestNode.destroy();
    guestPeers.delete(code);
  }
  const guestNode = new GuestPeerNode(code);
  const joinedRoom = await guestNode.connectAndJoin(guestProfile);
  guestPeers.set(code, guestNode);
  saveRoleToSession(code, 'guest');
  roomSessions.set(code, { role: 'guest', transport: 'webrtc', roomData: joinedRoom });
  return joinedRoom;
};

// Subscribe to real-time room updates
export const subscribeToRoom = (roomCode, callback) => {
  const code = (roomCode || '').trim().toUpperCase();
  if (!code) return () => {};

  const session = roomSessions.get(code);

  // Firebase listener
  if (session?.transport === 'firebase' || (isConfigured && database && !hostPeers.has(code) && !guestPeers.has(code))) {
    if (isConfigured && database) {
      const roomRef = ref(database, `rooms/${code}`);
      const unsubscribe = onValue(roomRef, (snapshot) => {
        const val = snapshot.val();
        if (val) callback(normalizeRoom(val));
      });
      return () => off(roomRef, 'value', unsubscribe);
    }
  }

  // Vite LAN Relay SSE + fast fallback poll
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

    // Immediate snapshot fetch + resilient slow backup poll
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

  // WebRTC Host Node + Local Bridge
  if (hostPeers.has(code)) {
    const unsubHost = hostPeers.get(code).subscribe(callback);
    const unsubLocal = localBridge.subscribe(code, (localData) => {
      if (localData) {
        hostPeers.get(code).roomData = localData;
        callback(localData);
      }
    });
    return () => {
      unsubHost();
      unsubLocal();
    };
  }

  // WebRTC Guest Node
  if (guestPeers.has(code)) {
    return guestPeers.get(code).subscribe(callback);
  }

  // Default Local Bridge
  return localBridge.subscribe(code, callback);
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

  if (session?.transport === 'firebase' || (isConfigured && database && !hostPeers.has(code) && !guestPeers.has(code))) {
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

  if (hostPeers.has(code)) {
    const hostNode = hostPeers.get(code);
    hostNode.roomData = normalizeRoom({ ...hostNode.roomData, ...updates });
    hostNode.broadcastRoom();
    return;
  }

  if (guestPeers.has(code)) {
    guestPeers.get(code).send({ kind: 'UPDATE_STATE', updates });
    return;
  }

  const room = localBridge.getRoom(code);
  if (room) {
    Object.assign(room, updates);
    localBridge.saveRoom(code, room);
  }
};

// Request rematch
export const requestRematch = async (roomCode, role, resetGameState) => {
  const code = (roomCode || '').trim().toUpperCase();
  const session = roomSessions.get(code);

  if (session?.transport === 'firebase' || (isConfigured && database && !hostPeers.has(code) && !guestPeers.has(code))) {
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

  if (hostPeers.has(code)) {
    hostPeers.get(code).handleAppMessage('host-self', {
      kind: 'REQUEST_REMATCH',
      role,
      resetGameState,
    });
    return;
  }

  if (guestPeers.has(code)) {
    guestPeers.get(code).send({
      kind: 'REQUEST_REMATCH',
      role,
      resetGameState,
    });
    return;
  }

  const room = localBridge.getRoom(code);
  if (!room) return;
  const otherRole = role === 'host' ? 'guest' : 'host';
  room.rematchRequests = room.rematchRequests || { host: false, guest: false };

  if (room.rematchRequests[otherRole]) {
    room.status = 'playing';
    room.gameState = resetGameState;
    room.rematchRequests = { host: false, guest: false };
  } else {
    room.rematchRequests[role] = true;
  }
  room.lastActivity = Date.now();
  localBridge.saveRoom(code, room);
};

// Leave / Abandon room
export const leaveRoom = async (roomCode, role) => {
  const code = (roomCode || '').trim().toUpperCase();
  if (!code) return;
  const session = roomSessions.get(code);

  try {
    if (session?.transport === 'firebase' || (isConfigured && database && !hostPeers.has(code) && !guestPeers.has(code))) {
      const roomRef = ref(database, `rooms/${code}`);
      await update(roomRef, {
        [`${role}/connected`]: false,
        status: 'abandoned',
        lastActivity: Date.now(),
      });
    } else if (session?.transport === 'vite' || (await hasViteRelay())) {
      await viteRelayPost({ action: 'leave', code, role });
    } else if (hostPeers.has(code)) {
      const hostNode = hostPeers.get(code);
      hostNode.handleAppMessage('host-self', { kind: 'LEAVE_ROOM', role });
      hostNode.destroy();
      hostPeers.delete(code);
    } else if (guestPeers.has(code)) {
      const guestNode = guestPeers.get(code);
      guestNode.send({ kind: 'LEAVE_ROOM', role });
      setTimeout(() => guestNode.destroy(), 150);
      guestPeers.delete(code);
    } else {
      const room = localBridge.getRoom(code);
      if (room && room[role]) {
        room[role].connected = false;
        room.status = 'abandoned';
        room.lastActivity = Date.now();
        localBridge.saveRoom(code, room);
      }
    }
  } finally {
    clearRoleFromSession(code);
  }
};
