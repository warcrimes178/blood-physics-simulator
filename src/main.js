import * as THREE from 'three';
import { SoundEngine } from './audio.js';
import { BloodSystem } from './blood.js';
import { RagdollCharacter } from './ragdoll.js';
import { ArenaWorld } from './world.js';
import { MAP_DEFS } from './maps.js';
import { WeaponSystem, WEAPON_DEFS, WEAPON_BY_ID } from './weapons.js';
import { PlayerController } from './player.js';
import { GraphicsSystem } from './graphics.js';
import { NetworkManager } from './network.js';

const SPAWN_POINTS = [
  new THREE.Vector3(0, 0, 14),
  new THREE.Vector3(-12, 0, 12),
  new THREE.Vector3(12, 0, 12),
  new THREE.Vector3(0, 2.6, -15),
  new THREE.Vector3(-13, 0, -4),
  new THREE.Vector3(13, 0, -8),
];

const PLAYER_COLORS = [0x2563eb, 0x059669, 0xd97706, 0x9333ea, 0x0891b2, 0xe11d48];

function createNameTagSprite(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(10, 12, 16, 0.72)';
  ctx.roundRect(16, 12, 224, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 14), 128, 32);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.2, 0.3, 1);
  return sprite;
}

class BloodPhysicsGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');

    // Three.js Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.04, 130);
    this.scene.add(this.camera);

    // Core systems
    this.audio = new SoundEngine();
    this.world = new ArenaWorld(this.scene);
    this.blood = new BloodSystem(this.scene, this.world);
    this.weapons = new WeaponSystem(this.camera, this.scene, this.world, this.blood, this.audio);
    this.player = new PlayerController(this.camera, this.world, this.audio);
    this.graphics = new GraphicsSystem(
      this.renderer,
      this.scene,
      this.camera,
      this.world,
      this.blood,
      this.weapons
    );

    // Entity registries
    this.ragdolls = [];
    this.ragdollMap = new Map();
    this.remotePlayers = new Map(); // playerId -> { ragdoll, nameTag, name }
    this.nextDummyNum = 1;

    // Game state
    this.inGame = false;
    this.currentMapId = 'arena';
    this.spawnMenuOpen = false;
    this.inventoryOpen = false;
    this.graphicsMenuOpen = false;
    this._gfxReturnTo = null;
    this.invCategory = 'all';
    this.invTargetSlot = 0;
    this.paused = false;
    this.pvpEnabled = true;
    this.slowMo = false;
    this.timeScale = 1.0;
    this.lobbyCamAngle = 0;
    this.netSyncTimer = 0;
    this.fpsFrames = 0;
    this.fpsTimer = 0;
    this.currentFps = 60;
    this.hitmarkerTimer = 0;
    this.anatomyCalloutTimer = 0;
    this.playerBleedDripTimer = 0;
    this._showingRollHint = false;

    // Network manager
    this.net = new NetworkManager({
      onRoster: (list) => this._renderRoster(list),
      onPeerJoined: (id, name, conn) => this._onPeerJoined(id, name, conn),
      onPeerLeft: (id, name) => this._onPeerLeft(id, name),
      onMessage: (msg) => this._onNetworkMessage(msg),
      onDisconnect: (reason) => {
        this._toast(reason || 'Disconnected from room.');
        this._returnToLobby();
      },
    });

    this._cacheUI();
    this._bindEvents();
    this._seedInitialDummies();

    // Pre-fill room code from ?room=XXXX invite link
    const urlParams = new URLSearchParams(window.location.search);
    const inviteCode = urlParams.get('room');
    if (inviteCode) {
      this.ui.roomCodeInput.value = inviteCode.toUpperCase();
      this.ui.lobbyStatus.textContent = `Invite detected for room ${inviteCode.toUpperCase()} — click JOIN ROOM!`;
    }
    this.ui.playerNameInput.value = `Operative${Math.floor(10 + Math.random() * 89)}`;

    this.lastTime = performance.now();
    this._loop(this.lastTime);
  }

  _cacheUI() {
    const $ = (id) => document.getElementById(id);
    this.ui = {
      lobby: $('lobby-screen'),
      hud: $('hud'),
      spawnMenu: $('spawn-menu'),
      inventoryMenu: $('inventory-menu'),
      invTabs: $('inv-tabs'),
      invGrid: $('inv-grid'),
      invHotbar: $('inv-hotbar-strip'),
      invBackpackCount: $('inv-backpack-count'),
      invCloseBtn: $('inv-close-btn'),
      graphicsMenu: $('graphics-menu'),
      gfxCloseBtn: $('gfx-close-btn'),
      gfxResetBtn: $('gfx-reset-btn'),
      pauseOverlay: $('pause-overlay'),
      deathOverlay: $('death-overlay'),
      deathTitle: $('death-title'),
      deathDetail: $('death-detail'),
      damageVignette: $('damage-vignette'),
      slomoOverlay: $('slomo-overlay'),
      playerNameInput: $('player-name-input'),
      roomCodeInput: $('room-code-input'),
      lobbyStatus: $('lobby-status'),
      roomBadge: $('room-badge'),
      roomStatusText: $('room-status-text'),
      copyLinkBtn: $('copy-link-btn'),
      pauseCopyBtn: $('pause-copy-btn'),
      pauseRoomInfo: $('pause-room-info'),
      playerList: $('player-list'),
      perfStats: $('perf-stats'),
      killfeed: $('killfeed'),
      sniperScope: $('sniper-scope'),
      crosshair: $('crosshair'),
      hitmarker: $('hitmarker'),
      anatomyCallout: $('anatomy-callout'),
      interactionHint: $('interaction-hint'),
      hpValue: $('hp-value'),
      hpBar: $('hp-bar'),
      bleedIndicator: $('bleed-indicator'),
      weaponName: $('weapon-name'),
      ammoCurrent: $('ammo-current'),
      ammoMax: $('ammo-max'),
      ammoDisplay: $('ammo-display'),
      toast: $('toast'),
      pvpBtn: $('btn-pvp-toggle'),
      sensBtn: $('sensitivity-btn'),
    };
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.graphics.applyResScale();
    });

    // Lobby buttons
    document.getElementById('btn-solo').addEventListener('click', () => {
      this.audio.init();
      const name = this.ui.playerNameInput.value.trim() || 'Player';
      this.net.startSolo(name);
      this._enterGame();
    });

    document.getElementById('btn-host').addEventListener('click', async () => {
      this.audio.init();
      const name = this.ui.playerNameInput.value.trim() || 'Host';
      this.ui.lobbyStatus.textContent = 'Creating online room...';
      try {
        const { roomCode } = await this.net.hostRoom(name);
        this.ui.lobbyStatus.textContent = '';
        this._enterGame();
        this._toast(`Room ${roomCode} created! Click COPY LINK to invite friends.`);
      } catch (err) {
        this.ui.lobbyStatus.textContent = err.message;
      }
    });

    document.getElementById('btn-join').addEventListener('click', async () => {
      this.audio.init();
      const name = this.ui.playerNameInput.value.trim() || 'Friend';
      const code = this.ui.roomCodeInput.value.trim();
      this.ui.lobbyStatus.textContent = `Connecting to room ${code.toUpperCase()}...`;
      try {
        await this.net.joinRoom(code, name);
        this.ui.lobbyStatus.textContent = '';
        // Clear locally seeded dummies so host's synced world takes over cleanly
        this._clearAllDummies();
        this._enterGame();
        this._toast(`Joined room ${this.net.roomCode}!`);
      } catch (err) {
        this.ui.lobbyStatus.textContent = err.message;
      }
    });

    // Copy invite link buttons
    const copyInvite = () => {
      if (!this.net.inviteUrl) return;
      navigator.clipboard?.writeText(this.net.inviteUrl).then(
        () => this._toast(`Invite link copied! Room code: ${this.net.roomCode}`),
        () => this._toast(`Share room code: ${this.net.roomCode}`)
      );
    };
    this.ui.copyLinkBtn.addEventListener('click', copyInvite);
    this.ui.pauseCopyBtn.addEventListener('click', copyInvite);

    // Pause / Death buttons
    document.getElementById('resume-btn').addEventListener('click', () => {
      this.paused = false;
      this.ui.pauseOverlay.classList.add('hidden');
      this._requestLock();
    });

    document.getElementById('leave-room-btn').addEventListener('click', () => {
      this._returnToLobby();
    });

    this.ui.sensBtn.addEventListener('click', () => {
      const levels = [0.6, 1.0, 1.4, 1.8];
      const next = levels[(levels.indexOf(this.player.sensitivityMult) + 1) % levels.length];
      this.player.sensitivityMult = next;
      this.ui.sensBtn.textContent = `Mouse Sensitivity: ${next.toFixed(1)}x`;
    });

    document.getElementById('respawn-btn').addEventListener('click', () => this._respawnLocalPlayer());

    // Spawn menu buttons
    document.querySelectorAll('.spawn-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.spawn;
        this._spawnInFront(type);
        this._toggleSpawnMenu(false);
        this._requestLock();
      });
    });

    document.getElementById('btn-spawn-wave').addEventListener('click', () => {
      const behaviors = ['idle', 'wander', 'cower', 'hostile'];
      behaviors.forEach((beh, i) => {
        const angle = (i / behaviors.length) * Math.PI * 2 + Math.random() * 0.4;
        const pos = new THREE.Vector3(Math.cos(angle) * 6.5, 0, Math.sin(angle) * 6.5 - 2);
        this._spawnEntityAndBroadcast(`dummy_${beh}`, pos);
      });
      this._toggleSpawnMenu(false);
      this._requestLock();
    });

    document.getElementById('btn-spawn-cower').addEventListener('click', () => {
      this._spawnInFront('dummy_cower');
      this._toggleSpawnMenu(false);
      this._requestLock();
    });

    this.ui.pvpBtn.addEventListener('click', () => {
      this.pvpEnabled = !this.pvpEnabled;
      this.ui.pvpBtn.textContent = `PvP Friendly Fire: ${this.pvpEnabled ? 'ON' : 'OFF'}`;
      this.net.broadcast({ type: 'pvp_setting', enabled: this.pvpEnabled });
      this._toast(`PvP Friendly Fire: ${this.pvpEnabled ? 'ON' : 'OFF'}`);
    });

    document.getElementById('btn-clear-blood').addEventListener('click', () => {
      this.blood.clearAll();
      if (!this.graphics.settings.clientSideOnly) {
        this.net.broadcast({ type: 'clear', target: 'blood' });
      }
      this._toast(this.graphics.settings.clientSideOnly ? 'Blood cleaned (Client-Side).' : 'Arena blood cleaned.');
    });

    document.getElementById('btn-clear-ragdolls').addEventListener('click', () => {
      this._clearDeadCorpses();
      if (!this.graphics.settings.clientSideOnly) {
        this.net.broadcast({ type: 'clear', target: 'corpses' });
      }
      this._toast(this.graphics.settings.clientSideOnly ? 'Cleared corpses (Client-Side).' : 'Cleared corpses.');
    });

    // Map selection buttons (Lobby & In-Game Q Spawn Menu)
    document.querySelectorAll('.map-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mapId = btn.dataset.map;
        if (!mapId || mapId === this.currentMapId) return;
        this._loadMap(mapId, this.inGame && this.net.mode !== 'solo');
        if (this.inGame) {
          this._toggleSpawnMenu(false);
          this._requestLock();
        }
        const label = MAP_DEFS[this.currentMapId]?.name || this.currentMapId;
        this._toast(`Map loaded: ${label}`);
      });
    });

    // Inventory menu tabs & close button
    this.ui.invCloseBtn?.addEventListener('click', () => {
      this._toggleInventory(false);
      this._requestLock();
    });

    this.ui.invTabs?.querySelectorAll('.inv-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.invCategory = tab.dataset.cat || 'all';
        this._renderInventory();
      });
    });

    // Clientside & Raytracing Settings UI
    document.getElementById('lobby-graphics-btn')?.addEventListener('click', () => {
      this._toggleGraphicsMenu(true, 'lobby');
    });
    document.getElementById('pause-graphics-btn')?.addEventListener('click', () => {
      this._toggleGraphicsMenu(true, 'pause');
    });
    this.ui.gfxCloseBtn?.addEventListener('click', () => {
      this._toggleGraphicsMenu(false);
    });
    this.ui.gfxResetBtn?.addEventListener('click', () => {
      this.graphics.resetDefaults();
      this._renderGraphicsUI();
      this._toast('Graphics & Client-Side settings reset.');
    });
    document.querySelectorAll('[data-rt-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.graphics.setPreset(btn.dataset.rtPreset || 'hybrid');
        this._renderGraphicsUI();
        this._toast(`Raytracing Preset: ${this.graphics.settings.rtMode.toUpperCase()}`);
      });
    });
    document.querySelectorAll('[data-gfx-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.gfxKey;
        if (!key) return;
        this.graphics.cycleSetting(key);
        this._renderGraphicsUI();
      });
    });
    this._renderGraphicsUI();

    // Pointer lock management
    this.canvas.addEventListener('click', () => {
      if (
        this.inGame &&
        !this.spawnMenuOpen &&
        !this.inventoryOpen &&
        !this.graphicsMenuOpen &&
        !this.paused &&
        this.player.alive
      ) {
        this._requestLock();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      const locked = document.pointerLockElement === this.canvas;
      this.player.pointerLocked = locked;
      if (!locked) {
        this.weapons.setAiming(false);
        this.player.mouseDown = false;
      }
      if (
        !locked &&
        this.inGame &&
        !this.spawnMenuOpen &&
        !this.inventoryOpen &&
        !this.graphicsMenuOpen &&
        this.player.alive
      ) {
        this.paused = true;
        this.ui.pauseOverlay.classList.remove('hidden');
      }
    });

    // Mouse look & attacks
    document.addEventListener('mousemove', (e) => {
      if (this.player.pointerLocked) {
        this.player.onMouseMove(e.movementX, e.movementY);
      }
    });

    window.addEventListener('mousedown', (e) => {
      if (!this.inGame || !this.player.pointerLocked || !this.player.alive) return;
      if (e.button === 0) {
        this.player.mouseDown = true;
        this._performAttack(false);
      } else if (e.button === 2) {
        if (this.weapons.canAim()) {
          this.weapons.setAiming(true);
        } else {
          this._performAttack(true);
        }
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.player.mouseDown = false;
      if (e.button === 2) this.weapons.setAiming(false);
    });

    window.addEventListener('contextmenu', (e) => {
      if (this.inGame) e.preventDefault();
    });

    window.addEventListener(
      'wheel',
      (e) => {
        if (!this.inGame || !this.player.pointerLocked || !this.player.alive) return;
        const dir = e.deltaY > 0 ? 1 : -1;
        if (this.weapons.grab) {
          this.weapons.adjustGrabDistance(-dir);
        } else {
          const count = this.weapons.hotbar.length;
          const next = (this.weapons.slot + dir + count) % count;
          this.weapons.selectSlot(next);
          this._updateWeaponHUD();
        }
      },
      { passive: true }
    );

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      this.player.keys[e.code] = true;
      if (!this.inGame) return;

      if (e.code === 'Tab') e.preventDefault();

      if ((e.code === 'KeyI' || e.code === 'Tab') && this.player.alive && !this.paused) {
        this._toggleInventory(!this.inventoryOpen);
        return;
      }

      if (e.code === 'KeyO' && this.player.alive) {
        if (this.graphicsMenuOpen) {
          this._toggleGraphicsMenu(false);
        } else {
          this._toggleGraphicsMenu(true, this.paused ? 'pause' : 'game');
        }
        return;
      }

      if (e.code === 'KeyQ' && this.player.alive && !this.paused) {
        this._toggleSpawnMenu(!this.spawnMenuOpen);
        return;
      }

      if (e.code === 'Escape' && this.graphicsMenuOpen) {
        this._toggleGraphicsMenu(false);
        return;
      }

      if (e.code === 'Escape' && this.inventoryOpen) {
        this._toggleInventory(false);
        this._requestLock();
        return;
      }

      if (e.code === 'Escape' && this.spawnMenuOpen) {
        this._toggleSpawnMenu(false);
        this._requestLock();
        return;
      }

      if (e.code === 'KeyR') {
        if (!this.player.alive) {
          this._respawnLocalPlayer();
        } else if (this.player.pointerLocked) {
          this.weapons.startReload();
        }
      }

      if (
        e.code === 'KeyE' &&
        this.inGame &&
        this.player.alive &&
        !this.spawnMenuOpen &&
        !this.inventoryOpen &&
        !this.graphicsMenuOpen &&
        !this.paused
      ) {
        this.weapons.tryToggleCarryProp(this.ragdolls);
        this._updateWeaponHUD();
        return;
      }

      if (
        e.code === 'KeyF' &&
        this.inGame &&
        this.player.alive &&
        !this.spawnMenuOpen &&
        !this.inventoryOpen &&
        !this.graphicsMenuOpen &&
        !this.paused
      ) {
        const res = this.weapons.tryStashProp();
        if (res.ok) {
          this._toast(`Stashed ${res.entry.label} in Backpack [I]`);
          if (this.inventoryOpen) this._renderInventory();
        } else {
          this._toast(res.reason);
        }
        return;
      }

      if (e.code === 'KeyT' && !this.paused && !this.spawnMenuOpen && !this.inventoryOpen && !this.graphicsMenuOpen) {
        this.slowMo = !this.slowMo;
        this.ui.slomoOverlay.classList.toggle('active', this.slowMo);
      }

      if (
        e.code === 'KeyG' &&
        this.inGame &&
        this.player.alive &&
        this.player.pointerLocked &&
        !this.spawnMenuOpen &&
        !this.inventoryOpen &&
        !this.graphicsMenuOpen &&
        !this.paused
      ) {
        this.weapons.triggerInspect();
      }

      if (this.player.pointerLocked && this.player.alive) {
        if (e.code >= 'Digit1' && e.code <= 'Digit9') {
          const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
          if (idx < this.weapons.hotbar.length) {
            this.weapons.selectSlot(idx);
            this._updateWeaponHUD();
          }
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.player.keys[e.code] = false;
    });
  }

  _seedInitialDummies() {
    const fallback = [
      { behavior: 'idle', pos: new THREE.Vector3(-2.5, 0, -5.5), yaw: 0.2 },
      { behavior: 'cower', pos: new THREE.Vector3(3.2, 0, -5.5), yaw: -0.25 },
      { behavior: 'wander', pos: new THREE.Vector3(0, 0, -9.0), yaw: 0 },
      { behavior: 'wander', pos: new THREE.Vector3(-8.5, 0, -1.0), yaw: 1.1 },
      { behavior: 'wander', pos: new THREE.Vector3(6.5, 0, -3.5), yaw: -1.4 },
    ];
    const initial = this.world.dummySpawns?.length ? this.world.dummySpawns : fallback;
    for (const d of initial) {
      this._createDummy(`dummy_init_${this.nextDummyNum++}`, d.behavior, d.pos.clone(), d.yaw ?? 0);
    }
  }

  _loadMap(mapId, broadcast = true) {
    this.currentMapId = MAP_DEFS[mapId] ? mapId : 'arena';
    this.blood.clearAll();
    this.weapons.clearCasings();
    this.weapons.clearProjectiles();
    this.weapons.clearStashedProps();
    this.weapons.releaseCarriedProp();
    this._clearAllDummies();
    this.world.loadMap(this.currentMapId);
    this.graphics.onMapLoaded();

    document.querySelectorAll('.map-btn').forEach((el) => {
      el.classList.toggle('active', el.dataset.map === this.currentMapId);
    });

    this._seedInitialDummies();

    if (this.inGame) {
      this._respawnLocalPlayer();
    }

    if (broadcast && this.net.mode !== 'solo') {
      this.net.broadcast({ type: 'map', mapId: this.currentMapId });
    }
  }

  _createDummy(id, behavior, pos, yaw = 0) {
    if (this.ragdollMap.has(id)) return this.ragdollMap.get(id);
    const label =
      behavior === 'hostile'
        ? 'Hostile Brawler'
        : behavior === 'cower'
        ? 'Cowering Civilian'
        : behavior === 'wander'
        ? 'Civilian'
        : 'Test Dummy';
    const r = new RagdollCharacter(id, this.scene, this.world, this.blood, this.audio, {
      name: label,
      behavior,
      position: pos,
      yaw,
    });
    this.ragdolls.push(r);
    this.ragdollMap.set(id, r);
    return r;
  }

  _alertNearbyDummies(origin, radius = 16) {
    for (let i = 0; i < this.ragdolls.length; i++) {
      this.ragdolls[i].notifyDanger(origin, radius);
    }
  }

  _enterGame() {
    this.inGame = true;
    this.paused = false;
    this.spawnMenuOpen = false;
    this.ui.lobby.classList.add('hidden');
    this.ui.hud.classList.remove('hidden');
    this.ui.pauseOverlay.classList.add('hidden');
    this.ui.deathOverlay.classList.add('hidden');

    if (this.net.mode === 'solo') {
      this.ui.roomBadge.classList.add('offline');
      this.ui.roomStatusText.textContent = 'SOLO SANDBOX';
      this.ui.copyLinkBtn.classList.add('hidden');
      this.ui.pauseCopyBtn.classList.add('hidden');
      this.ui.pauseRoomInfo.textContent = 'Solo Offline Sandbox';
    } else {
      this.ui.roomBadge.classList.remove('offline');
      this.ui.roomStatusText.textContent = `ROOM: ${this.net.roomCode}`;
      this.ui.copyLinkBtn.classList.remove('hidden');
      this.ui.pauseCopyBtn.classList.remove('hidden');
      this.ui.pauseRoomInfo.textContent = `Online Room Code: ${this.net.roomCode}`;
    }

    this._respawnLocalPlayer();
    this._renderHotbar();
    this._updateWeaponHUD();
    this._requestLock();
  }

  _returnToLobby() {
    document.exitPointerLock?.();
    this.net.disconnect();
    this.inGame = false;
    this.paused = false;
    this.spawnMenuOpen = false;
    this.inventoryOpen = false;
    this.graphicsMenuOpen = false;
    this.slowMo = false;
    this.weapons.setAiming(false);
    this.weapons.clearProjectiles();
    this.weapons.clearStashedProps();
    this.ui.sniperScope?.classList.add('hidden');
    this.ui.slomoOverlay.classList.remove('active');
    this.ui.hud.classList.add('hidden');
    this.ui.pauseOverlay.classList.add('hidden');
    this.ui.spawnMenu.classList.add('hidden');
    this.ui.inventoryMenu?.classList.add('hidden');
    this.ui.graphicsMenu?.classList.add('hidden');
    this.ui.deathOverlay.classList.add('hidden');
    this.ui.lobby.classList.remove('hidden');

    // Clean up remote avatars
    for (const rp of this.remotePlayers.values()) {
      this._removeRagdoll(rp.ragdoll);
      this.scene.remove(rp.nameTag);
    }
    this.remotePlayers.clear();
  }

  _requestLock() {
    try {
      this.canvas.requestPointerLock();
    } catch {}
  }

  _toggleSpawnMenu(open) {
    if (open && this.inventoryOpen) this._toggleInventory(false);
    if (open && this.graphicsMenuOpen) this._toggleGraphicsMenu(false);
    this.spawnMenuOpen = open;
    this.ui.spawnMenu.classList.toggle('hidden', !open);
    if (open) {
      document.exitPointerLock?.();
    }
  }

  _toggleInventory(open) {
    if (open && this.spawnMenuOpen) this._toggleSpawnMenu(false);
    if (open && this.graphicsMenuOpen) this._toggleGraphicsMenu(false);
    this.inventoryOpen = open;
    this.ui.inventoryMenu?.classList.toggle('hidden', !open);
    if (open) {
      this.invTargetSlot = this.weapons.slot;
      this.weapons.setAiming(false);
      this.player.mouseDown = false;
      this._renderInventory();
      document.exitPointerLock?.();
    } else {
      this._requestLock();
    }
  }

  _toggleGraphicsMenu(open, returnTo = null) {
    if (open) {
      if (this.spawnMenuOpen) this._toggleSpawnMenu(false);
      if (this.inventoryOpen) {
        this.inventoryOpen = false;
        this.ui.inventoryMenu?.classList.add('hidden');
      }
      this._gfxReturnTo = returnTo;
      if (returnTo === 'pause') this.ui.pauseOverlay.classList.add('hidden');
      this.graphicsMenuOpen = true;
      this.ui.graphicsMenu?.classList.remove('hidden');
      this.weapons.setAiming(false);
      this.player.mouseDown = false;
      this._renderGraphicsUI();
      document.exitPointerLock?.();
    } else {
      this.graphicsMenuOpen = false;
      this.ui.graphicsMenu?.classList.add('hidden');
      const target = this._gfxReturnTo;
      this._gfxReturnTo = null;
      if (target === 'pause' && this.inGame) {
        this.paused = true;
        this.ui.pauseOverlay.classList.remove('hidden');
      } else if (target !== 'lobby' && this.inGame) {
        this.paused = false;
        this._requestLock();
      }
    }
  }

  _renderGraphicsUI() {
    const s = this.graphics.settings;
    document.querySelectorAll('[data-rt-preset]').forEach((el) => {
      el.classList.toggle('active', el.dataset.rtPreset === s.rtMode);
    });
    const setPill = (id, text, isOn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = text;
      el.classList.toggle('on', Boolean(isOn));
    };
    const rtOn = s.rtMode !== 'off';
    setPill('gfx-val-rtReflections', rtOn && s.rtReflections ? 'ON' : 'OFF', rtOn && s.rtReflections);
    setPill('gfx-val-rtGI', rtOn && s.rtGI ? 'ON' : 'OFF', rtOn && s.rtGI);
    setPill('gfx-val-rtShadows', rtOn && s.rtShadows ? (s.rtMode === 'ultra' ? '4K ULTRA' : 'ON') : 'OFF', rtOn && s.rtShadows);
    setPill('gfx-val-rtVolumetrics', rtOn && s.rtVolumetrics ? 'ON' : 'OFF', rtOn && s.rtVolumetrics);
    setPill('gfx-val-clientSideOnly', s.clientSideOnly ? 'ON' : 'OFF', s.clientSideOnly);
    setPill('gfx-val-bloodScale', s.bloodScale <= 0 ? 'OFF' : `${s.bloodScale.toFixed(1)}x`, s.bloodScale > 0);
    setPill('gfx-val-casingLimit', s.casingLimit <= 0 ? 'OFF' : String(s.casingLimit), s.casingLimit > 0);
    setPill('gfx-val-fov', `${s.fov}°`, true);
    setPill('gfx-val-resScale', s.resScale > 1.05 ? 'HiDPI' : `${Math.round(s.resScale * 100)}%`, true);
  }

  _renderHotbar() {
    const container = document.getElementById('weapon-slots');
    if (!container) return;
    container.innerHTML = '';
    const defs = this.weapons.getHotbarDefs();
    defs.forEach((def, idx) => {
      const slotEl = document.createElement('div');
      slotEl.className = 'slot' + (idx === this.weapons.slot ? ' active' : '');
      slotEl.dataset.slot = String(idx);
      const numSpan = document.createElement('span');
      numSpan.textContent = String(idx + 1);
      slotEl.appendChild(numSpan);
      slotEl.appendChild(document.createTextNode(def.shortName || def.name));
      container.appendChild(slotEl);
    });
  }

  _renderInventory() {
    const grid = this.ui.invGrid;
    const strip = this.ui.invHotbar;
    if (!grid || !strip) return;

    if (this.ui.invBackpackCount) {
      this.ui.invBackpackCount.textContent = String(this.weapons.stashedProps.length);
    }

    this.ui.invTabs?.querySelectorAll('.inv-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.cat === this.invCategory);
    });

    grid.innerHTML = '';

    if (this.invCategory === 'backpack') {
      // Stashed world props + quick spawn world prop helpers
      const bar = document.createElement('div');
      bar.className = 'inv-backpack-bar';
      const carriedName = this.weapons.carriedProp
        ? (this.weapons.carriedProp.label || this.weapons.carriedProp.type).toUpperCase()
        : null;
      bar.innerHTML = `<div><strong>BACKPACK (${this.weapons.stashedProps.length}/${this.weapons.maxStashedProps})</strong><div style="font-size:11px;color:var(--text-dim);margin-top:2px;">Press [F] in-game while looking at or carrying any furniture, barrel, or crate to stash it.</div></div>`;
      if (carriedName) {
        const stashBtn = document.createElement('button');
        stashBtn.type = 'button';
        stashBtn.className = 'action-btn';
        stashBtn.textContent = `STASH HELD: ${carriedName}`;
        stashBtn.addEventListener('click', () => {
          const res = this.weapons.tryStashProp();
          this._toast(res.ok ? `Stashed ${res.entry.label}` : res.reason);
          this._renderInventory();
        });
        bar.appendChild(stashBtn);
      }
      grid.appendChild(bar);

      if (this.weapons.stashedProps.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'inv-backpack-bar';
        empty.innerHTML = `<span style="font-size:12px;color:var(--text-dim);">Backpack is empty — look at any prop/furniture and press <strong>[F]</strong> to store it here, or spawn props below.</span>`;
        grid.appendChild(empty);
      } else {
        this.weapons.stashedProps.forEach((entry, idx) => {
          const card = document.createElement('div');
          card.className = 'inv-item';
          card.innerHTML = `
            <div class="inv-item-top">
              <span class="inv-icon">${entry.type === 'barrel' ? '🛢️' : entry.type === 'crate' ? '📦' : '🪑'}</span>
              <span class="inv-stat">${entry.mass.toFixed(1)}kg</span>
            </div>
            <div class="inv-name">${entry.label.toUpperCase()}</div>
            <div class="inv-desc">Stored world prop (${entry.kind})</div>
          `;
          const acts = document.createElement('div');
          acts.className = 'inv-backpack-actions';
          const holdBtn = document.createElement('button');
          holdBtn.type = 'button';
          holdBtn.className = 'action-btn';
          holdBtn.textContent = 'Hold [E]';
          holdBtn.style.padding = '5px 8px';
          holdBtn.style.fontSize = '11px';
          holdBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            this.weapons.deployStashedProp(idx, true);
            this._toggleInventory(false);
          });
          const dropBtn = document.createElement('button');
          dropBtn.type = 'button';
          dropBtn.className = 'action-btn secondary';
          dropBtn.textContent = 'Drop';
          dropBtn.style.padding = '5px 8px';
          dropBtn.style.fontSize = '11px';
          dropBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            this.weapons.deployStashedProp(idx, false);
            this._renderInventory();
          });
          acts.append(holdBtn, dropBtn);
          card.appendChild(acts);
          grid.appendChild(card);
        });
      }

      const quickHdr = document.createElement('div');
      quickHdr.className = 'inv-backpack-section-title';
      quickHdr.textContent = 'QUICK-SPAWN WORLD PROPS IN FRONT OF YOU';
      grid.appendChild(quickHdr);

      const quickList = [
        { spawn: 'barrel', icon: '🛢️', label: 'Explosive Barrel' },
        { spawn: 'crate', icon: '📦', label: 'Physics Crate' },
        { spawn: 'prop_chair', icon: '🪑', label: 'Wooden Chair' },
        { spawn: 'prop_tv', icon: '📺', label: 'CRT TV' },
        { spawn: 'prop_cooler', icon: '🧊', label: 'Ice Cooler' },
        { spawn: 'prop_trashcan', icon: '🗑️', label: 'Metal Trashcan' },
      ];
      for (const q of quickList) {
        const qCard = document.createElement('button');
        qCard.type = 'button';
        qCard.className = 'inv-item';
        qCard.innerHTML = `<div class="inv-item-top"><span class="inv-icon">${q.icon}</span><span class="inv-stat">SPAWN</span></div><div class="inv-name">${q.label.toUpperCase()}</div>`;
        qCard.addEventListener('click', () => {
          this._spawnInFront(q.spawn);
          this._toast(`Spawned ${q.label}`);
          this._toggleInventory(false);
        });
        grid.appendChild(qCard);
      }
    } else {
      const filtered = WEAPON_DEFS.filter(
        (w) => this.invCategory === 'all' || w.category === this.invCategory
      );
      for (const w of filtered) {
        const boundIdx = this.weapons.hotbar.indexOf(w.id);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'inv-item' + (w.id === this.weapons.current.id ? ' equipped' : '');

        const tags = [];
        if (w.damage > 0) tags.push(`<span class="inv-stat">DMG ${w.damage}</span>`);
        if (w.force > 0) tags.push(`<span class="inv-stat">FRC ${w.force}</span>`);
        if (w.auto) tags.push(`<span class="inv-stat hot">AUTO</span>`);
        if (w.canSever) tags.push(`<span class="inv-stat hot">SEVER</span>`);
        if (w.type === 'launcher' || w.throwKind === 'grenade') tags.push(`<span class="inv-stat hot">EXPLOSIVE</span>`);
        if (w.type === 'throwable') tags.push(`<span class="inv-stat">THROW</span>`);

        card.innerHTML = `
          <div class="inv-item-top">
            <span class="inv-icon">${w.icon || '🔫'}</span>
            ${boundIdx >= 0 ? `<span class="bound-badge">SLOT ${boundIdx + 1}</span>` : ''}
          </div>
          <div class="inv-name">${w.name}</div>
          <div class="inv-desc">${w.desc || ''}</div>
          <div class="inv-stats">${tags.join('')}</div>
        `;
        card.addEventListener('click', () => {
          this.weapons.equipWeaponToSlot(w.id, this.invTargetSlot);
          this._renderHotbar();
          this._updateWeaponHUD();
          this._renderInventory();
          this._toast(`Bound ${w.shortName || w.name} to Slot ${this.invTargetSlot + 1}`);
        });
        grid.appendChild(card);
      }
    }

    // Footer 9-slot assignment bar
    strip.innerHTML = '';
    this.weapons.getHotbarDefs().forEach((def, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inv-hotbar-slot' + (idx === this.invTargetSlot ? ' selected' : '');
      btn.innerHTML = `<span class="slot-num">${idx + 1}</span><span>${def.icon || '🔫'}</span><span>${def.shortName || def.name}</span>`;
      btn.addEventListener('click', () => {
        this.invTargetSlot = idx;
        this.weapons.selectSlot(idx);
        this._renderHotbar();
        this._updateWeaponHUD();
        this._renderInventory();
      });
      strip.appendChild(btn);
    });
  }

  _respawnLocalPlayer() {
    const pool = this.world.spawnPoints?.length ? this.world.spawnPoints : SPAWN_POINTS;
    const sp = pool[Math.floor(Math.random() * pool.length)];
    const jitter = new THREE.Vector3((Math.random() - 0.5) * 1.4, 0, (Math.random() - 0.5) * 1.4);
    const spawnPos = sp.clone().add(jitter);
    const yaw = Math.atan2(spawnPos.x, spawnPos.z);

    this.player.spawnAt(spawnPos, yaw);
    this.weapons.setAiming(false);
    this.weapons.vmRoot.visible = true;
    this.weapons.releaseGrab();
    this.ui.sniperScope?.classList.add('hidden');
    this.ui.deathOverlay.classList.add('hidden');
    this._updateVitalsHUD();
    this._requestLock();

    this.net.broadcast({
      type: 'respawn',
      playerId: this.net.localId,
      pos: [spawnPos.x, spawnPos.y, spawnPos.z],
      yaw,
    });
  }

  _spawnInFront(spawnType) {
    const origin = new THREE.Vector3();
    const forward = new THREE.Vector3();
    this.camera.getWorldPosition(origin);
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
    forward.normalize();

    const pos = origin.clone().addScaledVector(forward, 4.2);
    const lim = this.world.halfSize - 1.5;
    pos.x = THREE.MathUtils.clamp(pos.x, -lim, lim);
    pos.z = THREE.MathUtils.clamp(pos.z, -lim, lim);
    pos.y = this.world.getFloorHeightAt(pos.x, pos.z, origin.y + 1);

    this._spawnEntityAndBroadcast(spawnType, pos);
  }

  _spawnEntityAndBroadcast(spawnType, pos) {
    const id = `${spawnType}_${this.net.localId.slice(-4)}_${this.nextDummyNum++}`;
    this._spawnEntityLocal(spawnType, id, pos);
    if (!this.graphics.settings.clientSideOnly) {
      this.net.broadcast({
        type: 'spawn',
        spawnType,
        id,
        pos: [pos.x, pos.y, pos.z],
      });
    }
  }

  _spawnEntityLocal(spawnType, id, pos) {
    if (spawnType.startsWith('dummy_')) {
      const behavior = spawnType.replace('dummy_', '');
      // Cap total ragdolls to 18 for buttery 60 FPS
      if (this.ragdolls.length >= 18) {
        const oldestDead = this.ragdolls.find((r) => !r.isPlayerAvatar && r.state === 'dead');
        if (oldestDead) this._removeRagdoll(oldestDead);
      }
      this._createDummy(id, behavior, pos, Math.random() * Math.PI * 2);
    } else if (spawnType === 'barrel') {
      this.world.spawnBarrel(pos, id);
    } else if (spawnType === 'sawblade') {
      this.world.spawnSawblade(pos, id);
    } else if (spawnType === 'crate') {
      this.world.spawnCrate(pos, id);
    } else if (spawnType.startsWith('prop_')) {
      const kind = spawnType.replace('prop_', '');
      this.world.spawnProp(kind, pos, Math.random() * Math.PI * 2, id);
    }
  }

  _removeRagdoll(r) {
    if (!r) return;
    r.dispose();
    const idx = this.ragdolls.indexOf(r);
    if (idx >= 0) this.ragdolls.splice(idx, 1);
    this.ragdollMap.delete(r.id);
  }

  _clearDeadCorpses() {
    for (let i = this.ragdolls.length - 1; i >= 0; i--) {
      const r = this.ragdolls[i];
      if (!r.isPlayerAvatar && (r.state === 'dead' || r.state === 'dying')) {
        this._removeRagdoll(r);
      }
    }
  }

  _clearAllDummies() {
    for (let i = this.ragdolls.length - 1; i >= 0; i--) {
      const r = this.ragdolls[i];
      if (!r.isPlayerAvatar) this._removeRagdoll(r);
    }
  }

  _performAttack(isSecondary) {
    const out = this.weapons.triggerAttack(isSecondary, {
      ragdolls: this.ragdolls,
      localRagdollId: null,
      pvpEnabled: this.pvpEnabled,
      playerName: this.net.localName,
    });

    this._updateWeaponHUD();
    if (!out) return;

    if (out.cameraRecoil) {
      this.player.applyWeaponRecoil(out.cameraRecoil);
    }

    // Crosshair kick feedback
    this.ui.crosshair.classList.add('spread');
    setTimeout(() => this.ui.crosshair.classList.remove('spread'), 95);

    const wDef = this.weapons.current;

    // Broadcast firearm flash/sound to friends & startle nearby civilians
    const isFirearmSound =
      wDef.type === 'bullet' || wDef.type === 'shotgun' || wDef.type === 'sniper' || wDef.type === 'launcher';
    if (isFirearmSound) {
      this._alertNearbyDummies(out.origin, 18);
      this.net.broadcast({
        type: 'shot_fx',
        weaponId: out.weaponId,
        origin: [out.origin.x, out.origin.y, out.origin.z],
        dir: [out.forward.x, out.forward.y, out.forward.z],
      });
    }

    let anyHit = false;
    let anyKill = false;

    for (const h of out.hits) {
      if (h.kind === 'barrel_explode') {
        this._triggerExplosion(h.barrel, true);
      } else if (h.kind === 'ragdoll') {
        anyHit = true;
        const res = h.result;
        this.audio.playFleshHit(
          res.severed ? 1.4 : 1.0,
          res.severed,
          res.headshot,
          0
        );

        // Broadcast hit to friends (syncs gore, dismemberment, and PvP damage!)
        this.net.broadcast({
          type: 'hit',
          targetId: h.ragdoll.id,
          isPlayerTarget: h.ragdoll.isPlayerAvatar,
          zone: h.zone,
          boneIndex: h.boneIndex,
          point: [h.point.x, h.point.y, h.point.z],
          dir: [h.dir.x, h.dir.y, h.dir.z],
          damage: wDef.damage * (isSecondary ? 1.55 : 1),
          force: wDef.force,
          weaponType: wDef.type,
          weaponName: wDef.name,
          canSever: wDef.canSever,
          isHeavy: isSecondary,
          attackerId: this.net.localId,
          attackerName: this.net.localName,
        });

        if (res.goreTag) {
          this._showAnatomyCallout(res.goreTag);
        }

        if (res.killed) {
          anyKill = true;
          this.net.recordLocalKill();
          const goreTag = res.goreTag || '';
          this._pushKillfeed(this.net.localName, wDef.name, h.ragdoll.name, goreTag);
          this.net.broadcast({
            type: 'kill',
            killerId: this.net.localId,
            killer: this.net.localName,
            weapon: wDef.name,
            victim: h.ragdoll.name,
            goreTag,
          });
        }
      }
    }

    if (anyHit) {
      this._showHitmarker(anyKill);
      this.audio.playHitmarker(anyKill);
    }
  }

  _applyLocalBlast(blastPos, radius, weaponName = 'Explosion') {
    const d = this.player.pos.distanceTo(blastPos);
    if (d < radius) {
      const falloff = 1 - d / radius;
      this.player.addShake(0.9 * falloff);
      const dir = this.player.pos.clone().sub(blastPos).normalize();
      this.player.vel.addScaledVector(dir, 14 * falloff);
      this.player.vel.y += 6 * falloff;
      this._damageLocalPlayer(105 * falloff, 'Explosion', weaponName, 'torso', dir, true);
    }
  }

  _triggerExplosion(barrel, broadcast = true) {
    const id = barrel.id;
    const origin = barrel.pos.clone();
    this._alertNearbyDummies(origin, 22);
    this.world.detonateBarrel(barrel, this.blood, this.audio, this.ragdolls, (blastPos, radius) =>
      this._applyLocalBlast(blastPos, radius, 'Explosive Barrel')
    );

    if (broadcast) {
      this.net.broadcast({
        type: 'explode',
        barrelId: id,
        pos: [origin.x, origin.y, origin.z],
      });
    }
  }

  _triggerExplosionAt(origin, radius = 7.4, weaponName = 'Frag Grenade', attackerName = 'Explosion', broadcast = true) {
    this._alertNearbyDummies(origin, 24);
    this.world.detonateAt(
      origin,
      this.blood,
      this.audio,
      this.ragdolls,
      (blastPos, r) => this._applyLocalBlast(blastPos, r, weaponName),
      radius,
      weaponName,
      attackerName
    );
    if (broadcast) {
      this.net.broadcast({
        type: 'explode_at',
        pos: [origin.x, origin.y, origin.z],
        radius,
        weaponName,
        attackerName,
      });
    }
  }

  _spawnPlayerBloodEffect(origin, hitDir, amount = 20, zone = 'torso', canSever = false) {
    const dir = hitDir ? hitDir.clone() : new THREE.Vector3(Math.random() - 0.5, 0.25, Math.random() - 0.5);
    if (dir.lengthSq() < 0.001) {
      dir.set(0, 0.3, 1);
    } else {
      dir.normalize();
    }

    const isHeavy = amount >= 35 || zone === 'head' || zone === 'neck' || canSever;
    const arterial = isHeavy || amount >= 20;

    this.blood.spawnBurst(origin, dir, {
      count: Math.round(THREE.MathUtils.clamp(16 + amount * 0.65, 16, 56)),
      speed: isHeavy ? 8.5 : 5.5,
      spread: 0.72,
      arterial,
      mist: isHeavy ? 14 : 6,
      feedsPool: true,
      poolAmount: 0.036,
    });

    this.blood.spawnBurst(origin, dir.clone().add(new THREE.Vector3(0, 0.25, 0)).normalize(), {
      count: Math.round(THREE.MathUtils.clamp(8 + amount * 0.3, 8, 24)),
      speed: 3.4,
      spread: 0.85,
      arterial,
      mist: 5,
      sizeScale: 0.9,
      feedsPool: true,
      poolAmount: 0.024,
    });

    this.blood.projectExitSplatter(origin, dir, 6.5, THREE.MathUtils.clamp(0.75 + amount * 0.015, 0.8, 1.55));

    const fY = this.world.getFloorHeightAt(origin.x, origin.z, origin.y);
    this.blood.feedPool(origin.x, fY, origin.z, 0.04 + amount * 0.0012, 1.35, { arterial });

    if (amount >= 32 || canSever || zone === 'head') {
      this.blood.spawnGore(origin, dir, {
        type: zone === 'head' ? 'headshot' : 'chest',
        count: Math.min(12, 4 + Math.floor(amount / 12)),
        speed: 5.8,
        spread: 0.9,
      });
    }
  }

  _damageLocalPlayer(
    amount,
    attackerName = 'Hazard',
    weaponName = 'Trauma',
    zone = 'torso',
    hitDir = null,
    canSever = false
  ) {
    if (!this.player.alive) return;

    const feet = this.player.getFeetPosition();
    const yOff = zone === 'head' || zone === 'neck' ? 1.50 : zone === 'lLeg' || zone === 'rLeg' ? 0.56 : 1.16;
    const fwd = new THREE.Vector3();
    this.camera.getWorldDirection(fwd);
    const woundOrigin = new THREE.Vector3(feet.x + fwd.x * 0.26, feet.y + yOff, feet.z + fwd.z * 0.26);

    const sprayDir =
      !hitDir || hitDir.lengthSq() < 0.001
        ? fwd
            .clone()
            .multiplyScalar(0.55)
            .add(new THREE.Vector3((Math.random() - 0.5) * 0.9, 0.25, (Math.random() - 0.5) * 0.9))
            .normalize()
        : hitDir.clone().normalize();

    this._spawnPlayerBloodEffect(woundOrigin, sprayDir, amount, zone, canSever);

    if (this.net.mode !== 'solo') {
      this.net.broadcast({
        type: 'player_blood',
        pos: [woundOrigin.x, woundOrigin.y, woundOrigin.z],
        dir: [sprayDir.x, sprayDir.y, sprayDir.z],
        amount,
        zone,
        canSever,
      });
    }

    const died = this.player.takeDamage(amount, zone, true);
    this.audio.playFleshHit(0.95, false, zone === 'head', 0);
    this._updateVitalsHUD();

    if (died) {
      const killDir = hitDir || sprayDir;
      this._killLocalPlayer(attackerName, weaponName, zone, killDir, canSever);
    }
  }

  _killLocalPlayer(attackerName, weaponName, zone, hitDir, canSever) {
    if (!this.player.alive) return;
    this.weapons.releaseCarriedProp();

    // Spawn our own articulated ragdoll corpse right where we stand so we watch ourselves die!
    const feet = this.player.getFeetPosition();
    const deathVel = this.player.vel.clone();
    const deathFlags = {
      crouching: this.player.isCrouching(),
      sliding: this.player.sliding,
      wallRunning: this.player.wallRunning,
      airborne: !this.player.grounded,
      climbing: this.player.isClimbing(),
    };

    const corpseId = `corpse_${this.net.localId}_${Date.now()}`;
    const corpse = new RagdollCharacter(corpseId, this.scene, this.world, this.blood, this.audio, {
      name: this.net.localName,
      behavior: 'idle',
      position: feet,
      yaw: this.player.yaw + Math.PI,
      shirtColor: 0x2563eb,
    });
    this.ragdolls.push(corpse);
    this.ragdollMap.set(corpseId, corpse);

    corpse.inheritPlayerState(deathVel, deathFlags);

    // Apply killing blow to trigger realistic agony / dying animation!
    const boneIdx = zone === 'head' || zone === 'neck' ? 2 : zone === 'lLeg' ? 9 : 1;
    let weaponType = canSever ? 'slash' : 'bullet';
    let force = 13;
    let hitPoint = undefined;
    let severAllowed = canSever;

    if (attackerName === 'Traffic' || attackerName === 'Explosion') {
      weaponType = 'explosion';
      force = 24;
      hitPoint = new THREE.Vector3(feet.x, feet.y + 0.9, feet.z);
    } else if (attackerName === 'Gravity') {
      weaponType = 'blunt';
      force = Math.min(22, Math.max(8, Math.abs(deathVel.y) * 1.1));
      hitPoint = new THREE.Vector3(feet.x, feet.y + 0.25, feet.z);
    } else if (attackerName === 'Sawblade') {
      weaponType = 'saw';
      force = 16;
      severAllowed = true;
    }

    corpse.applyHit({
      zone,
      boneIndex: boneIdx,
      point: hitPoint,
      dir: hitDir,
      damage: 140,
      force,
      weaponType,
      canSever: severAllowed,
      attackerName,
      weaponName,
    });

    // Switch to cinematic 3rd-person orbit death cam!
    this.weapons.setAiming(false);
    this.weapons.vmRoot.visible = false;
    this.weapons.releaseGrab();
    this.ui.sniperScope?.classList.add('hidden');
    this.player.enterDeathCam(corpse);
    document.exitPointerLock?.();

    this.ui.deathTitle.textContent = zone === 'head' ? 'HEADSHOT' : 'ELIMINATED';
    this.ui.deathDetail.textContent = `Killed by ${attackerName} (${weaponName}) — watching death ragdoll`;
    this.ui.deathOverlay.classList.remove('hidden');

    this._pushKillfeed(attackerName, weaponName, this.net.localName, zone === 'head' ? 'HEADSHOT' : '');
  }

  // --- Multiplayer Handlers ---
  _onPeerJoined(playerId, name, conn) {
    this._toast(`${name} joined the room!`);
    this._ensureRemotePlayer(playerId, name);

    // Send current map, PvP setting, and existing alive dummies to new friend
    this.net.sendToConn(conn, { type: 'map', mapId: this.currentMapId });
    this.net.sendToConn(conn, { type: 'pvp_setting', enabled: this.pvpEnabled });
    for (const r of this.ragdolls) {
      if (!r.isPlayerAvatar && r.state === 'alive') {
        const p = r.getPelvisPosition();
        this.net.sendToConn(conn, {
          type: 'spawn',
          spawnType: `dummy_${r.behavior}`,
          id: r.id,
          pos: [p.x, Math.max(0, p.y - 0.96), p.z],
        });
      }
    }
  }

  _onPeerLeft(playerId, name) {
    if (name) this._toast(`${name} left the room.`);
    const rp = this.remotePlayers.get(playerId);
    if (rp) {
      this._removeRagdoll(rp.ragdoll);
      this.scene.remove(rp.nameTag);
      this.remotePlayers.delete(playerId);
    }
  }

  _ensureRemotePlayer(playerId, name) {
    if (this.remotePlayers.has(playerId)) return this.remotePlayers.get(playerId);
    const colorIdx = Math.abs(playerId.charCodeAt(playerId.length - 1)) % PLAYER_COLORS.length;
    const ragdoll = new RagdollCharacter(playerId, this.scene, this.world, this.blood, this.audio, {
      name: name || 'Friend',
      isPlayerAvatar: true,
      position: new THREE.Vector3(0, 0, 12),
      shirtColor: PLAYER_COLORS[colorIdx],
    });
    this.ragdolls.push(ragdoll);
    this.ragdollMap.set(playerId, ragdoll);

    const nameTag = createNameTagSprite(name || 'Friend');
    this.scene.add(nameTag);

    const entry = { ragdoll, nameTag, name: name || 'Friend' };
    this.remotePlayers.set(playerId, entry);
    return entry;
  }

  _onNetworkMessage(msg) {
    if (msg.senderId === this.net.localId) return;

    if (msg.type === 'state') {
      const pInfo = this.net.players.get(msg.senderId);
      const rp = this._ensureRemotePlayer(msg.senderId, pInfo?.name || msg.name);
      const pos = new THREE.Vector3(msg.pos[0], msg.pos[1], msg.pos[2]);
      if (msg.alive) {
        rp.ragdoll.setNetworkAlivePose(pos, msg.yaw + Math.PI, msg.moving, msg.pitch, {
          sprinting: Boolean(msg.sprinting),
          crouching: Boolean(msg.crouching),
          airborne: Boolean(msg.airborne),
          velY: msg.velY || 0,
          climbing: Boolean(msg.climbing),
          climbPhase: msg.climbPhase || 0,
          wallRunning: Boolean(msg.wallRunning),
          wallRunSide: msg.wallRunSide || 0,
          wallRunPhase: msg.wallRunPhase || 0,
          sliding: Boolean(msg.sliding),
          vaulting: Boolean(msg.vaulting),
          vaultProgress: msg.vaultProgress || 0,
          rolling: Boolean(msg.rolling),
          rollProgress: msg.rollProgress || 0,
        });
        rp.nameTag.visible = true;
        rp.nameTag.position.set(pos.x, pos.y + 2.15, pos.z);
      } else {
        rp.nameTag.visible = false;
      }
    } else if (msg.type === 'respawn') {
      const rp = this.remotePlayers.get(msg.playerId);
      if (rp) {
        // Leave old corpse behind, spawn fresh live avatar for the remote player!
        const old = rp.ragdoll;
        old.isPlayerAvatar = false;
        old.id = `old_corpse_${msg.playerId}_${Date.now()}`;
        this.ragdollMap.set(old.id, old);

        const colorIdx = Math.abs(msg.playerId.charCodeAt(msg.playerId.length - 1)) % PLAYER_COLORS.length;
        const fresh = new RagdollCharacter(msg.playerId, this.scene, this.world, this.blood, this.audio, {
          name: rp.name,
          isPlayerAvatar: true,
          position: new THREE.Vector3(msg.pos[0], msg.pos[1], msg.pos[2]),
          yaw: msg.yaw + Math.PI,
          shirtColor: PLAYER_COLORS[colorIdx],
        });
        this.ragdolls.push(fresh);
        this.ragdollMap.set(msg.playerId, fresh);
        rp.ragdoll = fresh;
      }
    } else if (msg.type === 'spawn') {
      this._spawnEntityLocal(msg.spawnType, msg.id, new THREE.Vector3(msg.pos[0], msg.pos[1], msg.pos[2]));
    } else if (msg.type === 'hit') {
      const hitPt = new THREE.Vector3(...msg.point);
      const hitDir = new THREE.Vector3(...msg.dir);

      // Did a friend shoot US?
      if (msg.targetId === this.net.localId) {
        if (this.pvpEnabled) {
          this._damageLocalPlayer(
            msg.damage,
            msg.attackerName,
            msg.weaponName,
            msg.zone,
            hitDir,
            msg.canSever
          );
        }
        return;
      }

      const target = this.ragdollMap.get(msg.targetId);
      if (target) {
        const res = target.applyHit({
          zone: msg.zone,
          boneIndex: msg.boneIndex,
          point: hitPt,
          dir: hitDir,
          damage: msg.damage,
          force: msg.force,
          weaponType: msg.weaponType,
          canSever: msg.canSever,
          isHeavy: Boolean(msg.isHeavy),
          attackerName: msg.attackerName,
          weaponName: msg.weaponName,
        });
        const dist = this.camera.position.distanceTo(hitPt);
        this.audio.playFleshHit(0.95, res.severed, res.headshot, dist);
      }
    } else if (msg.type === 'shot_fx') {
      const origin = new THREE.Vector3(...msg.origin);
      const dist = this.camera.position.distanceTo(origin);
      this.audio.playGunshot(msg.weaponId || 'pistol', dist);
    } else if (msg.type === 'explode') {
      const barrel = this.world.getPropById(msg.barrelId);
      if (barrel) this._triggerExplosion(barrel, false);
    } else if (msg.type === 'explode_at') {
      const expPos = new THREE.Vector3(...msg.pos);
      this._triggerExplosionAt(expPos, msg.radius || 7.4, msg.weaponName || 'Explosion', msg.attackerName || 'Explosion', false);
    } else if (msg.type === 'player_blood') {
      this._spawnPlayerBloodEffect(
        new THREE.Vector3(...msg.pos),
        new THREE.Vector3(...msg.dir),
        msg.amount,
        msg.zone,
        msg.canSever
      );
    } else if (msg.type === 'kill') {
      this._pushKillfeed(msg.killer, msg.weapon, msg.victim, msg.goreTag);
    } else if (msg.type === 'pvp_setting') {
      this.pvpEnabled = Boolean(msg.enabled);
      this.ui.pvpBtn.textContent = `PvP Friendly Fire: ${this.pvpEnabled ? 'ON' : 'OFF'}`;
    } else if (msg.type === 'map') {
      if (msg.mapId && msg.mapId !== this.currentMapId) {
        this._loadMap(msg.mapId, false);
        const label = MAP_DEFS[this.currentMapId]?.name || this.currentMapId;
        this._toast(`Host changed map to ${label}`);
      }
    } else if (msg.type === 'clear') {
      if (msg.target === 'blood') this.blood.clearAll();
      else if (msg.target === 'corpses') this._clearDeadCorpses();
    }
  }

  // --- HUD Helpers ---
  _renderRoster(list) {
    this.ui.playerList.innerHTML = '';
    for (const p of list) {
      const div = document.createElement('div');
      div.className = 'player-chip';
      const isMe = p.id === this.net.localId;
      div.innerHTML = `<span>${p.name}${isMe ? ' (YOU)' : ''}</span><span class="p-kills">${p.kills} KILLS</span>`;
      this.ui.playerList.appendChild(div);
    }
  }

  _pushKillfeed(killer, weapon, victim, goreTag = '') {
    const entry = document.createElement('div');
    entry.className = 'kill-entry';
    entry.innerHTML = `
      <span class="killer">${killer}</span>
      <span class="weapon">[${weapon}]</span>
      <span class="victim">${victim}</span>
      ${goreTag ? `<span class="gore-tag">${goreTag}</span>` : ''}
    `;
    this.ui.killfeed.prepend(entry);
    while (this.ui.killfeed.children.length > 5) {
      this.ui.killfeed.lastChild.remove();
    }
    setTimeout(() => entry.remove(), 6500);
  }

  _showHitmarker(isKill) {
    this.hitmarkerTimer = isKill ? 0.22 : 0.12;
    this.ui.hitmarker.classList.remove('hidden');
    this.ui.hitmarker.classList.toggle('kill', isKill);
  }

  _showAnatomyCallout(tag) {
    if (!tag || !this.ui.anatomyCallout) return;
    this.anatomyCalloutTimer = 1.35;
    this.ui.anatomyCallout.textContent = tag;
    this.ui.anatomyCallout.classList.remove('hidden');
  }

  _updateWeaponHUD() {
    const w = this.weapons.current;
    this.ui.weaponName.textContent = this.weapons.reloading ? `${w.name} — RELOADING` : w.name;
    if (w.magSize > 0) {
      this.ui.ammoCurrent.textContent = this.weapons.getCurrentAmmo();
      this.ui.ammoMax.textContent = w.magSize;
      this.ui.ammoDisplay.style.opacity = '1';
    } else {
      this.ui.ammoCurrent.textContent = w.type === 'grabber' ? 'GRAB' : '∞';
      this.ui.ammoMax.textContent = w.type === 'grabber' ? 'LMB FLING' : w.type === 'blunt' ? 'BLUNT' : 'MELEE';
    }

    document.querySelectorAll('#weapon-slots .slot').forEach((el, idx) => {
      el.classList.toggle('active', idx === this.weapons.slot);
    });

    if (this.player.shouldShowRollHint()) {
      this.ui.interactionHint.classList.remove('hidden');
      this.ui.interactionHint.textContent = 'PRESS [C / CTRL] BEFORE LANDING TO ROLL';
    } else if (this.weapons.carriedRagdoll) {
      this.ui.interactionHint.classList.remove('hidden');
      this.ui.interactionHint.textContent = `HOLDING ${(this.weapons.carriedRagdoll.label || 'DUMMY').toUpperCase()} — [LMB] THROW · [E / RMB] DROP`;
    } else if (this.weapons.carriedProp) {
      this.ui.interactionHint.classList.remove('hidden');
      this.ui.interactionHint.textContent = `HOLDING ${(this.weapons.carriedProp.label || this.weapons.carriedProp.type).toUpperCase()} — [LMB] THROW · [E] DROP · [F] STASH`;
    } else if (w.type === 'grabber') {
      this.ui.interactionHint.classList.remove('hidden');
      this.ui.interactionHint.textContent = this.weapons.grab
        ? '[LMB] Violent Launch · [RMB] Drop · [Scroll] Push/Pull'
        : '[LMB] Grab Ragdoll/Prop · [F] Stash Prop · [I] Inventory';
    } else {
      const propHit = {};
      const lookProp =
        this.inGame && this.player.alive && this.player.pointerLocked
          ? this.weapons.getLookedAtProp(3.3, propHit)
          : null;
      const lookRag =
        this.inGame && this.player.alive && this.player.pointerLocked
          ? this.weapons.getLookedAtRagdoll(this.ragdolls, 3.4)
          : null;
      if (lookRag && (!lookProp || lookRag.distance <= propHit.distance)) {
        this.ui.interactionHint.classList.remove('hidden');
        this.ui.interactionHint.textContent = `[E] PICK UP ${(lookRag.ragdoll.name || 'DUMMY').toUpperCase()}`;
      } else if (lookProp) {
        this.ui.interactionHint.classList.remove('hidden');
        this.ui.interactionHint.textContent = `[E] PICK UP · [F] STASH ${(lookProp.label || lookProp.type).toUpperCase()}`;
      } else {
        this.ui.interactionHint.classList.add('hidden');
      }
    }
  }

  _updateVitalsHUD() {
    const hp = Math.ceil(this.player.hp);
    this.ui.hpValue.textContent = hp;
    this.ui.hpBar.style.width = `${hp}%`;
    this.ui.bleedIndicator.classList.toggle('hidden', this.player.bleeding <= 0.1);

    const updateLimb = (elId, val) => {
      const el = document.getElementById(elId);
      if (!el) return;
      el.setAttribute('class', val <= 0 ? 'limb-gone' : val < 40 ? 'limb-crit' : val < 75 ? 'limb-hurt' : 'limb-ok');
    };
    updateLimb('limb-head', this.player.limbs.head);
    updateLimb('limb-torso', this.player.limbs.torso);
    updateLimb('limb-larm', this.player.limbs.larm);
    updateLimb('limb-rarm', this.player.limbs.rarm);
    updateLimb('limb-lleg', this.player.limbs.lleg);
    updateLimb('limb-rleg', this.player.limbs.rleg);
  }

  _toast(text) {
    this.ui.toast.textContent = text;
    this.ui.toast.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.ui.toast.classList.add('hidden'), 3400);
  }

  // --- Main Loop ---
  _loop(now) {
    requestAnimationFrame((t) => this._loop(t));

    const realDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    // Smooth cinematic slow-motion time scaling (active on T toggle or briefly on death cam!)
    const deathSlow = this.inGame && !this.player.alive && this.player.deathCamTime < 2.2;
    const targetScale = this.slowMo ? 0.24 : deathSlow ? 0.35 : 1.0;
    this.timeScale = THREE.MathUtils.lerp(this.timeScale, targetScale, Math.min(1, realDt * 8));
    this.audio.setTimeScale(this.timeScale);

    const simDt = this.paused && this.net.mode === 'solo' ? 0 : realDt * this.timeScale;

    if (!this.inGame) {
      // Orbiting camera preview behind lobby screen
      this.lobbyCamAngle += realDt * 0.22;
      this.camera.position.set(
        Math.sin(this.lobbyCamAngle) * 14,
        6.2,
        Math.cos(this.lobbyCamAngle) * 14
      );
      this.camera.lookAt(0, 1.5, -2);
    } else {
      // Full-auto fire while holding LMB
      if (
        this.player.mouseDown &&
        this.player.pointerLocked &&
        this.player.alive &&
        this.weapons.current.auto
      ) {
        this._performAttack(false);
      }

      const pRes = this.player.update(simDt, realDt);
      if (pRes.rolled) {
        this._showAnatomyCallout(pRes.fallDamage > 0 ? 'PARKOUR ROLL (-80% DMG)' : 'PERFECT PARKOUR ROLL!');
        if (pRes.fallDamage > 0) {
          this._damageLocalPlayer(pRes.fallDamage, 'Gravity', 'Hard Roll', 'lLeg', new THREE.Vector3(0, -1, 0), false);
        }
      } else if (pRes.fallDamage > 0) {
        this._damageLocalPlayer(
          pRes.fallDamage,
          'Gravity',
          'Fall Impact',
          Math.random() < 0.5 ? 'lLeg' : 'rLeg',
          new THREE.Vector3(0, -1, 0),
          pRes.fallDamage >= 85
        );
      }
      if (pRes.bledOut) {
        this._killLocalPlayer('Blood Loss', 'Exsanguination', 'torso', new THREE.Vector3(0, 0, 1), false);
      }

      const parkourState = this.player.getParkourState();
      this.weapons.update(simDt, this.player.isMoving(), this.player.alive, parkourState, {
        ragdolls: this.ragdolls,
        pvpEnabled: this.pvpEnabled,
        onBarrelExplode: (barrel) => this._triggerExplosion(barrel, true),
        onExplosion: (expPos, radius, weaponName, attackerName) =>
          this._triggerExplosionAt(expPos, radius, weaponName, attackerName, true),
        onProjectileHit: (h) => {
          const res = h.result;
          if (h.weaponType === 'slash') {
            this.blood.spawnBurst(h.point, h.dir, {
              count: res.severed ? 22 : 12,
              speed: 7.5,
              spread: 0.45,
              arterial: true,
              mist: 6,
            });
            this.audio.playFleshHit(res.severed ? 1.4 : 1.0, res.severed, res.headshot, 0);
          } else {
            this.audio.playBluntHit(false, 0);
            this.audio.playFleshHit(0.85, false, res.headshot, 0);
          }
          this._showHitmarker(res.killed);
          this.audio.playHitmarker(res.killed);
          if (res.goreTag) this._showAnatomyCallout(res.goreTag);
          this.net.broadcast({
            type: 'hit',
            targetId: h.ragdoll.id,
            isPlayerTarget: h.ragdoll.isPlayerAvatar,
            zone: h.zone,
            boneIndex: h.boneIndex,
            point: [h.point.x, h.point.y, h.point.z],
            dir: [h.dir.x, h.dir.y, h.dir.z],
            damage: h.damage,
            force: h.force,
            weaponType: h.weaponType,
            weaponName: h.weaponName,
            canSever: h.canSever,
            isHeavy: false,
            attackerId: this.net.localId,
            attackerName: this.net.localName,
          });
          if (res.killed) {
            this.net.recordLocalKill();
            const goreTag = res.goreTag || '';
            this._pushKillfeed(this.net.localName, h.weaponName, h.ragdoll.name, goreTag);
            this.net.broadcast({
              type: 'kill',
              killerId: this.net.localId,
              killer: this.net.localName,
              weapon: h.weaponName,
              victim: h.ragdoll.name,
              goreTag,
            });
          }
        },
      });

      if (this.player.alive && this.player.bleeding > 0.1) {
        this.playerBleedDripTimer -= simDt;
        if (this.playerBleedDripTimer <= 0) {
          this.playerBleedDripTimer = THREE.MathUtils.clamp(0.44 - this.player.bleeding * 0.032, 0.12, 0.42);
          const feet = this.player.getFeetPosition();
          const fwd = new THREE.Vector3();
          this.camera.getWorldDirection(fwd);
          this.blood.spawnBurst(
            new THREE.Vector3(feet.x + fwd.x * 0.2, feet.y + 0.95, feet.z + fwd.z * 0.2),
            new THREE.Vector3((Math.random() - 0.5) * 0.3, -1, (Math.random() - 0.5) * 0.3),
            {
              count: 2,
              speed: 1.4,
              spread: 0.35,
              arterial: this.player.bleeding > 3,
              mist: 0,
              feedsPool: true,
              poolAmount: 0.03,
            }
          );
        }
      }
      this.player.isAiming = this.weapons.adsAlpha > 0.15;
      this.player.aimSensScale = THREE.MathUtils.clamp(this.camera.fov / 75, 0.28, 1.0);

      this.ui.crosshair.style.setProperty('--ch-opacity', (1 - this.weapons.adsAlpha).toFixed(2));
      if (this.ui.sniperScope) {
        const sa = this.weapons.scopeAlpha;
        this.ui.sniperScope.classList.toggle('hidden', sa <= 0.01);
        this.ui.sniperScope.style.opacity = sa.toFixed(2);
      }

      this._updateWeaponHUD();
      this._updateVitalsHUD();

      // Blood damage vignette
      const lowHpPulse = this.player.hp < 35 ? (1 - this.player.hp / 35) * 0.55 : 0;
      const vigOpacity = Math.min(0.92, Math.max(this.player.damageFlash, lowHpPulse));
      this.ui.damageVignette.style.opacity = vigOpacity.toFixed(2);

      // Hitmarker & Anatomy Callout fade
      if (this.hitmarkerTimer > 0) {
        this.hitmarkerTimer -= realDt;
        if (this.hitmarkerTimer <= 0) this.ui.hitmarker.classList.add('hidden');
      }
      if (this.anatomyCalloutTimer > 0) {
        this.anatomyCalloutTimer -= realDt;
        if (this.anatomyCalloutTimer <= 0) this.ui.anatomyCallout.classList.add('hidden');
      }

      // 20Hz Network Player State Sync
      if (this.net.mode !== 'solo') {
        this.netSyncTimer -= realDt;
        if (this.netSyncTimer <= 0) {
          this.netSyncTimer = 0.05;
          const feet = this.player.getFeetPosition();
          this.net.broadcast({
            type: 'state',
            name: this.net.localName,
            pos: [feet.x, feet.y, feet.z],
            yaw: this.player.yaw,
            pitch: this.player.pitch,
            alive: this.player.alive,
            moving: this.player.isMoving(),
            sprinting: this.player.isSprinting(),
            crouching: this.player.isCrouching(),
            airborne: this.player.isAirborne(),
            velY: this.player.vel.y,
            climbing: this.player.isClimbing(),
            climbPhase: this.player.climbPhase,
            wallRunning: parkourState.wallRunning,
            wallRunSide: parkourState.wallRunSide,
            wallRunPhase: parkourState.wallRunPhase,
            sliding: parkourState.sliding,
            vaulting: parkourState.vaulting,
            vaultProgress: parkourState.vaultProgress,
            rolling: parkourState.rolling,
            rollProgress: parkourState.rollProgress,
          });
        }
      }
    }

    // Update World Hazards, Ragdolls, and Blood Fluid Physics
    const playerPos = this.inGame && this.player.alive ? this.player.pos : null;
    const onPlayerDmg = (dmg, src, wep, hitDir) => this._damageLocalPlayer(dmg, src, wep, 'chest', hitDir);

    this.world.update(simDt, this.ragdolls, this.blood, this.audio, playerPos, onPlayerDmg);

    for (let i = 0; i < this.ragdolls.length; i++) {
      this.ragdolls[i].update(simDt, playerPos, onPlayerDmg);
    }
    RagdollCharacter.resolveRagdollCollisions(this.ragdolls);

    this.blood.update(simDt);
    this.graphics.update(realDt, playerPos, this.inGame);

    // FPS, Droplet & RT Status Counter
    this.fpsFrames++;
    this.fpsTimer += realDt;
    if (this.fpsTimer >= 0.5) {
      this.currentFps = Math.round(this.fpsFrames / this.fpsTimer);
      this.fpsFrames = 0;
      this.fpsTimer = 0;
      if (this.inGame) {
        this.ui.perfStats.textContent = `${this.currentFps} FPS | ${this.blood.activeDropletCount} DROPLETS | ${this.graphics.getHudBadge()}`;
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new BloodPhysicsGame();
});
