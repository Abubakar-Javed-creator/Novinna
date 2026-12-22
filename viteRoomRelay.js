// Lightweight in-memory Room Sync Relay for Vite dev & preview servers.
// Enables instant cross-device multiplayer over localhost or local Wi-Fi without external dependencies.

const rooms = new Map(); // code -> roomData
const sseClients = new Map(); // code -> Set<res>

const broadcastRoom = (code, roomData) => {
  const clients = sseClients.get(code);
  if (!clients) return;
  const payload = `data: ${JSON.stringify(roomData)}\n\n`;
  for (const res of clients) {
    try {
      res.write(payload);
    } catch {
      clients.delete(res);
    }
  }
};

const readJsonBody = (req) =>
  new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });

const sendJson = (res, statusCode, obj) => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
};

const attachRelayMiddleware = (middlewares) => {
  middlewares.use('/__novinna_rooms', async (req, res, next) => {
    const url = new URL(req.url || '/', 'http://localhost');
    const path = url.pathname;

    // Health / capability probe
    if (req.method === 'GET' && url.searchParams.get('ping') === '1') {
      return sendJson(res, 200, { ok: true, mode: 'vite-relay' });
    }

    // SSE stream for live room updates
    if (req.method === 'GET' && path === '/stream') {
      const code = (url.searchParams.get('code') || '').trim().toUpperCase();
      if (!code) {
        return sendJson(res, 400, { error: 'Missing room code' });
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      if (!sseClients.has(code)) {
        sseClients.set(code, new Set());
      }
      sseClients.get(code).add(res);

      // Push initial room snapshot if it exists
      const existing = rooms.get(code);
      if (existing) {
        res.write(`data: ${JSON.stringify(existing)}\n\n`);
      }

      const keepAlive = setInterval(() => {
        try {
          res.write(': ping\n\n');
        } catch {
          clearInterval(keepAlive);
        }
      }, 20000);

      req.on('close', () => {
        clearInterval(keepAlive);
        sseClients.get(code)?.delete(res);
      });
      return;
    }

    // Fetch current room snapshot
    if (req.method === 'GET') {
      const code = (url.searchParams.get('code') || '').trim().toUpperCase();
      if (!code) {
        return sendJson(res, 400, { error: 'Missing room code' });
      }
      const room = rooms.get(code);
      if (!room) {
        return sendJson(res, 404, { error: `Room "${code}" not found.` });
      }
      return sendJson(res, 200, { room });
    }

    // Mutate room (create / join / update / rematch / leave)
    if (req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const { action } = body;

        if (action === 'create') {
          const { roomData } = body;
          const code = roomData?.roomCode?.trim().toUpperCase();
          if (!code) return sendJson(res, 400, { error: 'Invalid room data' });
          rooms.set(code, roomData);
          broadcastRoom(code, roomData);
          return sendJson(res, 200, { room: roomData });
        }

        const code = (body.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          return sendJson(res, 404, { error: `Room "${code}" not found. Check the 6-character code.` });
        }

        if (action === 'join') {
          const { guestProfile, clientId } = body;
          const hostClientId = room.host?.clientId || room.host?.profileId;
          if (hostClientId && clientId && hostClientId === clientId) {
            room.host.connected = true;
            room.lastActivity = Date.now();
            rooms.set(code, room);
            broadcastRoom(code, room);
            return sendJson(res, 200, { room });
          }

          const existingGuestClient = room.guest?.clientId || room.guest?.profileId;
          if (room.guest && existingGuestClient !== clientId && room.guest.connected) {
            return sendJson(res, 409, { error: `Room "${code}" already has 2 active players.` });
          }

          room.guest = {
            profileId: guestProfile?.id || 'guest',
            clientId: clientId || guestProfile?.id || `guest-${Date.now()}`,
            nickname: guestProfile?.nickname || 'Player 2',
            avatar: guestProfile?.avatar || 'Sparkles',
            color: guestProfile?.color || '#F7C5D9',
            isReady: true,
            connected: true,
            symbol: 'O',
          };
          room.status = 'playing';
          room.lastActivity = Date.now();
          rooms.set(code, room);
          broadcastRoom(code, room);
          return sendJson(res, 200, { room });
        }

        if (action === 'update') {
          const { updates } = body;
          Object.assign(room, updates, { lastActivity: Date.now() });
          rooms.set(code, room);
          broadcastRoom(code, room);
          return sendJson(res, 200, { room });
        }

        if (action === 'rematch') {
          const { role, resetGameState } = body;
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
          rooms.set(code, room);
          broadcastRoom(code, room);
          return sendJson(res, 200, { room });
        }

        if (action === 'leave') {
          const { role } = body;
          if (room[role]) {
            room[role].connected = false;
          }
          room.status = 'abandoned';
          room.lastActivity = Date.now();
          rooms.set(code, room);
          broadcastRoom(code, room);
          return sendJson(res, 200, { room });
        }

        return sendJson(res, 400, { error: 'Unknown action' });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    return next();
  });
};

export const novinnaRoomRelayPlugin = () => ({
  name: 'novinna-room-relay',
  configureServer(server) {
    attachRelayMiddleware(server.middlewares);
  },
  configurePreviewServer(server) {
    attachRelayMiddleware(server.middlewares);
  },
});
