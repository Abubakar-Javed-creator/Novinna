// Zero-dependency MQTT 3.1.1 over Secure WebSockets (WSS) client for cross-device room sync.
// Works across browsers, mobile networks, and static hosts (Netlify) with zero CORS or WebRTC NAT issues.

const MQTT_BROKERS = [
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://broker.emqx.io:8084/mqtt',
];

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const encodeVarInt = (len) => {
  const out = [];
  let x = len;
  do {
    let digit = x % 128;
    x = Math.floor(x / 128);
    if (x > 0) digit |= 0x80;
    out.push(digit);
  } while (x > 0);
  return new Uint8Array(out);
};

const encodeUtf8String = (str) => {
  const bytes = encoder.encode(str);
  const out = new Uint8Array(2 + bytes.length);
  out[0] = (bytes.length >> 8) & 0xff;
  out[1] = bytes.length & 0xff;
  out.set(bytes, 2);
  return out;
};

const concatBytes = (...arrays) => {
  const total = arrays.reduce((sum, a) => sum + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
};

const buildPacket = (fixedHeaderByte, variableAndPayload) => {
  const remLen = encodeVarInt(variableAndPayload.length);
  return concatBytes(new Uint8Array([fixedHeaderByte]), remLen, variableAndPayload);
};

export const buildConnectPacket = (clientId, keepAliveSec = 30) => {
  const protoName = encodeUtf8String('MQTT');
  const protoLevel = new Uint8Array([4]); // MQTT 3.1.1
  const connectFlags = new Uint8Array([0x02]); // Clean Session
  const keepAlive = new Uint8Array([(keepAliveSec >> 8) & 0xff, keepAliveSec & 0xff]);
  const clientIdBytes = encodeUtf8String(clientId);
  return buildPacket(0x10, concatBytes(protoName, protoLevel, connectFlags, keepAlive, clientIdBytes));
};

export const buildSubscribePacket = (packetId, topic) => {
  const pid = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
  const topicBytes = encodeUtf8String(topic);
  const qos = new Uint8Array([0x00]); // QoS 0
  return buildPacket(0x82, concatBytes(pid, topicBytes, qos));
};

export const buildPublishPacket = (topic, payloadStr, retain = false) => {
  const topicBytes = encodeUtf8String(topic);
  const payloadBytes = payloadStr ? encoder.encode(payloadStr) : new Uint8Array(0);
  const fixedHeader = retain ? 0x31 : 0x30; // PUBLISH QoS 0, optional RETAIN
  return buildPacket(fixedHeader, concatBytes(topicBytes, payloadBytes));
};

export const buildPingPacket = () => new Uint8Array([0xc0, 0x00]);

export const parseIncomingPackets = (buffer) => {
  const packets = [];
  let offset = 0;

  while (offset < buffer.length) {
    if (offset + 2 > buffer.length) break;
    const header = buffer[offset];
    const type = (header & 0xf0) >> 4;

    let multiplier = 1;
    let remLen = 0;
    let pos = offset + 1;
    let incomplete = false;

    while (true) {
      if (pos >= buffer.length) {
        incomplete = true;
        break;
      }
      const encodedByte = buffer[pos++];
      remLen += (encodedByte & 127) * multiplier;
      if ((encodedByte & 128) === 0) break;
      multiplier *= 128;
      if (multiplier > 128 * 128 * 128) break;
    }

    if (incomplete || pos + remLen > buffer.length) break;

    const body = buffer.slice(pos, pos + remLen);

    if (type === 2) {
      // CONNACK
      packets.push({ type: 'CONNACK', returnCode: body[1] });
    } else if (type === 3) {
      // PUBLISH (QoS 0)
      const retain = Boolean(header & 0x01);
      const topicLen = (body[0] << 8) | body[1];
      const topic = decoder.decode(body.slice(2, 2 + topicLen));
      const payload = decoder.decode(body.slice(2 + topicLen));
      packets.push({ type: 'PUBLISH', topic, payload, retain });
    } else if (type === 9) {
      // SUBACK
      const packetId = (body[0] << 8) | body[1];
      packets.push({ type: 'SUBACK', packetId });
    } else if (type === 13) {
      // PINGRESP
      packets.push({ type: 'PINGRESP' });
    }

    offset = pos + remLen;
  }

  return { packets, remaining: buffer.slice(offset) };
};

export class MqttRoomClient {
  constructor(WebSocketImpl = typeof WebSocket !== 'undefined' ? WebSocket : null) {
    this.WebSocketImpl = WebSocketImpl;
    this.ws = null;
    this.connected = false;
    this.connectPromise = null;
    this.pingTimer = null;
    this.packetIdCounter = 1;
    this.subscriptions = new Map(); // topic -> Set<callback>
    this.pendingBuffer = new Uint8Array(0);
    this.brokerIndex = 0;
  }

  async ensureConnected() {
    if (this.connected && this.ws?.readyState === 1) return true;
    if (this.connectPromise) return this.connectPromise;

    this.connectPromise = (async () => {
      for (let i = 0; i < MQTT_BROKERS.length; i++) {
        const url = MQTT_BROKERS[(this.brokerIndex + i) % MQTT_BROKERS.length];
        const ok = await this._connectSingleBroker(url);
        if (ok) {
          this.brokerIndex = (this.brokerIndex + i) % MQTT_BROKERS.length;
          return true;
        }
      }
      throw new Error('Unable to reach cloud multiplayer relay. Please check your internet connection.');
    })();

    try {
      return await this.connectPromise;
    } finally {
      this.connectPromise = null;
    }
  }

  _connectSingleBroker(url) {
    return new Promise((resolve) => {
      if (!this.WebSocketImpl) {
        resolve(false);
        return;
      }

      let settled = false;
      const done = (ok) => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          resolve(ok);
        }
      };

      const timeout = setTimeout(() => {
        try {
          ws.close();
        } catch {}
        done(false);
      }, 6500);

      let ws;
      try {
        ws = new this.WebSocketImpl(url, ['mqtt']);
        ws.binaryType = 'arraybuffer';
      } catch {
        clearTimeout(timeout);
        done(false);
        return;
      }

      const clientId = `novinna_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;

      ws.onopen = () => {
        this.pendingBuffer = new Uint8Array(0);
        try {
          ws.send(buildConnectPacket(clientId, 30));
        } catch {
          done(false);
        }
      };

      ws.onmessage = async (evt) => {
        let bytes;
        if (evt.data instanceof ArrayBuffer) {
          bytes = new Uint8Array(evt.data);
        } else if (typeof Blob !== 'undefined' && evt.data instanceof Blob) {
          bytes = new Uint8Array(await evt.data.arrayBuffer());
        } else if (evt.data?.buffer) {
          bytes = new Uint8Array(evt.data);
        } else {
          return;
        }

        const merged = concatBytes(this.pendingBuffer, bytes);
        const { packets, remaining } = parseIncomingPackets(merged);
        this.pendingBuffer = remaining;

        for (const pkt of packets) {
          if (pkt.type === 'CONNACK') {
            if (pkt.returnCode === 0) {
              this.ws = ws;
              this.connected = true;
              clearInterval(this.pingTimer);
              this.pingTimer = setInterval(() => {
                if (this.ws?.readyState === 1) {
                  this.ws.send(buildPingPacket());
                }
              }, 20000);

              // Re-subscribe any active topics on reconnect
              for (const topic of this.subscriptions.keys()) {
                this.ws.send(buildSubscribePacket(this._nextPacketId(), topic));
              }
              done(true);
            } else {
              done(false);
            }
          } else if (pkt.type === 'PUBLISH') {
            const cbs = this.subscriptions.get(pkt.topic);
            if (cbs) {
              cbs.forEach((cb) => cb(pkt.payload, pkt.retain));
            }
          }
        }
      };

      ws.onerror = () => {
        done(false);
      };

      ws.onclose = () => {
        if (this.ws === ws) {
          this.connected = false;
          this.ws = null;
          clearInterval(this.pingTimer);
          if (this.subscriptions.size > 0) {
            setTimeout(() => {
              if (!this.connected && this.subscriptions.size > 0) {
                this.ensureConnected().catch(() => {});
              }
            }, 1500);
          }
        }
        done(false);
      };
    });
  }

  _nextPacketId() {
    this.packetIdCounter = (this.packetIdCounter % 65000) + 1;
    return this.packetIdCounter;
  }

  async publish(topic, dataObj, retain = true) {
    await this.ensureConnected();
    const payload = dataObj === null ? '' : JSON.stringify(dataObj);
    this.ws.send(buildPublishPacket(topic, payload, retain));
  }

  async subscribe(topic, callback) {
    await this.ensureConnected();
    if (!this.subscriptions.has(topic)) {
      this.subscriptions.set(topic, new Set());
      this.ws.send(buildSubscribePacket(this._nextPacketId(), topic));
    }
    this.subscriptions.get(topic).add(callback);

    return () => {
      this.subscriptions.get(topic)?.delete(callback);
      if (this.subscriptions.get(topic)?.size === 0) {
        this.subscriptions.delete(topic);
      }
    };
  }

  async _fetchRetainedOnCurrent(topic, waitMs = 1800) {
    return new Promise((resolve) => {
      let resolved = false;
      let timer;

      const cb = (payload) => {
        if (resolved) return;
        resolved = true;
        clearTimeout(timer);
        unsub();
        if (!payload) {
          resolve(null);
          return;
        }
        try {
          resolve(JSON.parse(payload));
        } catch {
          resolve(null);
        }
      };

      const pid = this._nextPacketId();
      if (!this.subscriptions.has(topic)) {
        this.subscriptions.set(topic, new Set());
      }
      this.subscriptions.get(topic).add(cb);
      this.ws.send(buildSubscribePacket(pid, topic));

      const unsub = () => {
        this.subscriptions.get(topic)?.delete(cb);
      };

      timer = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          unsub();
          resolve(null);
        }
      }, waitMs);
    });
  }

  async fetchRetained(topic, waitMs = 1800) {
    await this.ensureConnected();
    const first = await this._fetchRetainedOnCurrent(topic, waitMs);
    if (first) return first;

    // Fallback check on secondary broker in case Host fell back during an outage
    if (MQTT_BROKERS.length > 1) {
      const altIndex = (this.brokerIndex + 1) % MQTT_BROKERS.length;
      const prevWs = this.ws;
      const ok = await this._connectSingleBroker(MQTT_BROKERS[altIndex]);
      if (ok) {
        if (prevWs && prevWs !== this.ws) {
          try {
            prevWs.close();
          } catch {}
        }
        this.brokerIndex = altIndex;
        const second = await this._fetchRetainedOnCurrent(topic, 1400);
        if (second) return second;
      }
    }
    return null;
  }
}
