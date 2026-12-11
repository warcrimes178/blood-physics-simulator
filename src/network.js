// Serverless P2P Online Multiplayer via PeerJS WebRTC DataChannels
// Supports shareable 5-character room codes & direct ?room=CODE invite links!

const ROOM_PREFIX = 'bp3d-room-';

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export class NetworkManager {
  constructor(callbacks = {}) {
    this.cb = callbacks;
    this.peer = null;
    this.mode = 'solo'; // 'solo' | 'host' | 'client'
    this.roomCode = null;
    this.localId = `p_${Math.random().toString(36).slice(2, 9)}`;
    this.localName = 'Player';

    this.connections = new Map(); // peerId -> DataConnection (used by host)
    this.hostConn = null;         // DataConnection to host (used by client)
    this.players = new Map();     // playerId -> { id, name, kills, color }
  }

  get inviteUrl() {
    if (!this.roomCode) return '';
    const url = new URL(window.location.href);
    url.searchParams.set('room', this.roomCode);
    return url.toString();
  }

  startSolo(playerName) {
    this.disconnect();
    this.mode = 'solo';
    this.roomCode = null;
    this.localName = playerName || 'Player';
    this.players.clear();
    this.players.set(this.localId, { id: this.localId, name: this.localName, kills: 0 });
    this._emitRoster();
  }

  hostRoom(playerName) {
    this.disconnect();
    this.localName = playerName || 'Host';
    this.mode = 'host';
    this.roomCode = generateRoomCode();
    this.players.clear();
    this.players.set(this.localId, { id: this.localId, name: this.localName, kills: 0 });

    return new Promise((resolve, reject) => {
      if (typeof window.Peer === 'undefined') {
        reject(new Error('PeerJS library failed to load. Check internet connection.'));
        return;
      }

      const peerId = ROOM_PREFIX + this.roomCode;
      this.peer = new window.Peer(peerId, {
        debug: 0,
        config: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
          ],
        },
      });

      const timeout = setTimeout(() => {
        reject(new Error('Timed out connecting to signaling server.'));
      }, 10000);

      this.peer.on('open', () => {
        clearTimeout(timeout);
        this._emitRoster();
        resolve({ roomCode: this.roomCode, inviteUrl: this.inviteUrl });
      });

      this.peer.on('connection', (conn) => {
        this._setupHostConnection(conn);
      });

      this.peer.on('error', (err) => {
        clearTimeout(timeout);
        if (err.type === 'unavailable-id') {
          // Rare room-code collision: regenerate once
          this.roomCode = generateRoomCode();
        }
        reject(new Error(err.message || `Network error: ${err.type}`));
      });
    });
  }

  joinRoom(rawCode, playerName) {
    this.disconnect();
    const code = (rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4) {
      return Promise.reject(new Error('Enter a valid 5-character room code.'));
    }

    this.localName = playerName || 'Guest';
    this.mode = 'client';
    this.roomCode = code;
    this.players.clear();

    return new Promise((resolve, reject) => {
      if (typeof window.Peer === 'undefined') {
        reject(new Error('PeerJS library failed to load. Check internet connection.'));
        return;
      }

      this.peer = new window.Peer(undefined, {
        debug: 0,
        config: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
          ],
        },
      });

      let settled = false;
      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error('Could not reach room host. Verify the room code.'));
        }
      }, 11000);

      this.peer.on('open', () => {
        const hostPeerId = ROOM_PREFIX + code;
        const conn = this.peer.connect(hostPeerId, { reliable: true });
        this.hostConn = conn;

        conn.on('open', () => {
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            conn.send({
              type: 'hello',
              id: this.localId,
              name: this.localName,
            });
            resolve({ roomCode: this.roomCode, inviteUrl: this.inviteUrl });
          }
        });

        conn.on('data', (msg) => {
          this._handleMessage(msg, conn);
        });

        conn.on('close', () => {
          if (this.cb.onDisconnect) this.cb.onDisconnect('Host closed the room.');
        });

        conn.on('error', (err) => {
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            reject(new Error(err.message || 'Connection failed.'));
          }
        });
      });

      this.peer.on('error', (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          reject(new Error(err.type === 'peer-unavailable' ? 'Room not found!' : err.message));
        }
      });
    });
  }

  _setupHostConnection(conn) {
    conn.on('open', () => {
      this.connections.set(conn.peer, conn);
    });

    conn.on('data', (msg) => {
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'hello') {
        conn._playerId = msg.id;
        this.players.set(msg.id, { id: msg.id, name: msg.name || 'Friend', kills: 0 });
        this._broadcastRoster();
        if (this.cb.onPeerJoined) this.cb.onPeerJoined(msg.id, msg.name, conn);
        return;
      }

      // Relay event to all OTHER clients
      for (const [peerId, otherConn] of this.connections.entries()) {
        if (peerId !== conn.peer && otherConn.open) {
          otherConn.send(msg);
        }
      }

      this._handleMessage(msg, conn);
    });

    conn.on('close', () => {
      this.connections.delete(conn.peer);
      if (conn._playerId) {
        const gone = this.players.get(conn._playerId);
        this.players.delete(conn._playerId);
        this._broadcastRoster();
        if (this.cb.onPeerLeft) this.cb.onPeerLeft(conn._playerId, gone?.name);
      }
    });
  }

  _handleMessage(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'roster') {
      this.players.clear();
      for (const p of msg.players) {
        this.players.set(p.id, p);
      }
      this._emitRoster();
      return;
    }

    if (msg.type === 'kill' && msg.killerId && this.players.has(msg.killerId)) {
      this.players.get(msg.killerId).kills++;
      this._emitRoster();
    }

    if (this.cb.onMessage) {
      this.cb.onMessage(msg);
    }
  }

  _broadcastRoster() {
    const list = Array.from(this.players.values());
    this.broadcast({ type: 'roster', players: list });
    this._emitRoster();
  }

  _emitRoster() {
    if (this.cb.onRoster) {
      this.cb.onRoster(Array.from(this.players.values()));
    }
  }

  /**
   * Send a gameplay message to all connected players
   */
  broadcast(msg) {
    if (this.mode === 'solo') return;
    const payload = { ...msg, senderId: this.localId };

    if (this.mode === 'host') {
      for (const conn of this.connections.values()) {
        if (conn.open) conn.send(payload);
      }
    } else if (this.mode === 'client' && this.hostConn && this.hostConn.open) {
      this.hostConn.send(payload);
    }
  }

  sendToConn(conn, msg) {
    if (conn && conn.open) {
      conn.send({ ...msg, senderId: this.localId });
    }
  }

  recordLocalKill() {
    const me = this.players.get(this.localId);
    if (me) {
      me.kills++;
      if (this.mode === 'host') this._broadcastRoster();
      else this._emitRoster();
    }
  }

  disconnect() {
    for (const c of this.connections.values()) {
      try { c.close(); } catch {}
    }
    this.connections.clear();
    if (this.hostConn) {
      try { this.hostConn.close(); } catch {}
      this.hostConn = null;
    }
    if (this.peer) {
      try { this.peer.destroy(); } catch {}
      this.peer = null;
    }
    this.mode = 'solo';
    this.roomCode = null;
  }
}
