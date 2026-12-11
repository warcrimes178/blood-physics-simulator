import * as THREE from 'three';

export const WEAPON_DEFS = [
  // ---- GUNS ----
  {
    id: 'pistol',
    name: '9MM PISTOL',
    shortName: 'Pistol',
    icon: '🔫',
    category: 'guns',
    desc: 'Reliable semi-auto sidearm with crisp slide action.',
    type: 'bullet',
    auto: false,
    fireRate: 0.17,
    damage: 30,
    force: 8.5,
    pellets: 1,
    spread: 0.014,
    adsSpread: 0.0025,
    range: 75,
    magSize: 15,
    reloadTime: 1.35,
    canSever: false,
    recoil: 0.075,
    hipPos: [0.24, -0.22, -0.45],
    adsPos: [0, -0.074, -0.34],
    adsFov: 58,
  },
  {
    id: 'deagle',
    name: '.50 DESERT EAGLE',
    shortName: 'Deagle',
    icon: '🔫',
    category: 'guns',
    desc: 'Heavy-caliber chrome hand cannon with severe stopping power.',
    type: 'bullet',
    auto: false,
    fireRate: 0.34,
    damage: 82,
    force: 17.5,
    pellets: 1,
    spread: 0.015,
    adsSpread: 0.002,
    range: 92,
    magSize: 7,
    reloadTime: 1.55,
    canSever: true,
    recoil: 0.17,
    hipPos: [0.24, -0.22, -0.46],
    adsPos: [0, -0.078, -0.36],
    adsFov: 55,
  },
  {
    id: 'revolver',
    name: '.44 MAGNUM',
    shortName: 'Magnum',
    icon: '🔫',
    category: 'guns',
    desc: '6-shot heavy wheelgun capable of limb-breaking hits.',
    type: 'bullet',
    auto: false,
    fireRate: 0.44,
    damage: 74,
    force: 16.5,
    pellets: 1,
    spread: 0.016,
    adsSpread: 0.002,
    range: 90,
    magSize: 6,
    reloadTime: 1.95,
    canSever: true,
    recoil: 0.16,
    hipPos: [0.24, -0.22, -0.46],
    adsPos: [0, -0.076, -0.36],
    adsFov: 54,
  },
  {
    id: 'smg',
    name: 'TACTICAL SMG',
    shortName: 'SMG',
    icon: '⚡',
    category: 'guns',
    desc: 'High-RPM compact submachine gun for close-quarters bursts.',
    type: 'bullet',
    auto: true,
    fireRate: 0.068,
    damage: 19,
    force: 5.5,
    pellets: 1,
    spread: 0.032,
    adsSpread: 0.008,
    range: 65,
    magSize: 32,
    reloadTime: 1.45,
    canSever: false,
    recoil: 0.042,
    hipPos: [0.24, -0.23, -0.48],
    adsPos: [0, -0.088, -0.35],
    adsFov: 55,
  },
  {
    id: 'shotgun',
    name: '12G SHOTGUN',
    shortName: 'Shotgun',
    icon: '💥',
    category: 'guns',
    desc: 'Pump-action 12-gauge; shreds and severs at close range.',
    type: 'shotgun',
    auto: false,
    fireRate: 0.72,
    damage: 24,
    force: 18.5,
    pellets: 9,
    spread: 0.088,
    adsSpread: 0.066,
    range: 34,
    magSize: 6,
    reloadTime: 1.75,
    canSever: true,
    recoil: 0.22,
    hipPos: [0.26, -0.24, -0.52],
    adsPos: [0, -0.064, -0.42],
    adsFov: 60,
  },
  {
    id: 'double_barrel',
    name: 'SAWED-OFF SHOTGUN',
    shortName: 'Sawed-Off',
    icon: '💥',
    category: 'guns',
    desc: 'Twin-barrel scattergun firing a brutal 14-pellet blast.',
    type: 'shotgun',
    auto: false,
    fireRate: 0.24,
    damage: 22,
    force: 25.0,
    pellets: 14,
    spread: 0.125,
    adsSpread: 0.095,
    range: 26,
    magSize: 2,
    reloadTime: 1.45,
    canSever: true,
    recoil: 0.28,
    hipPos: [0.25, -0.24, -0.48],
    adsPos: [0, -0.068, -0.38],
    adsFov: 60,
    reloadStyle: 'break',
  },
  {
    id: 'spas12',
    name: 'SPAS-12 SHOTGUN',
    shortName: 'SPAS-12',
    icon: '💥',
    category: 'guns',
    desc: 'Rapid semi-auto combat shotgun with folding hook stock & heatshield.',
    type: 'shotgun',
    auto: false,
    fireRate: 0.32,
    damage: 21,
    force: 18.0,
    pellets: 8,
    spread: 0.082,
    adsSpread: 0.058,
    range: 36,
    magSize: 8,
    reloadTime: 1.85,
    canSever: true,
    recoil: 0.21,
    hipPos: [0.255, -0.24, -0.52],
    adsPos: [0, -0.072, -0.4],
    adsFov: 58,
    reloadStyle: 'spas12',
  },
  {
    id: 'rifle',
    name: 'ASSAULT RIFLE',
    shortName: 'Rifle',
    icon: '🔫',
    category: 'guns',
    desc: 'Full-auto carbine balanced for range, control, and recoil.',
    type: 'bullet',
    auto: true,
    fireRate: 0.092,
    damage: 25,
    force: 7.5,
    pellets: 1,
    spread: 0.025,
    adsSpread: 0.004,
    range: 85,
    magSize: 30,
    reloadTime: 1.65,
    canSever: false,
    recoil: 0.06,
    hipPos: [0.25, -0.24, -0.52],
    adsPos: [0, -0.095, -0.36],
    adsFov: 50,
  },
  {
    id: 'ak47',
    name: 'AK-47 RIFLE',
    shortName: 'AK-47',
    icon: '🔫',
    category: 'guns',
    desc: 'Hard-hitting 7.62mm wood-furniture assault rifle with heavy kick.',
    type: 'bullet',
    auto: true,
    fireRate: 0.105,
    damage: 34,
    force: 10.8,
    pellets: 1,
    spread: 0.028,
    adsSpread: 0.0045,
    range: 90,
    magSize: 30,
    reloadTime: 1.8,
    canSever: true,
    recoil: 0.092,
    hipPos: [0.255, -0.245, -0.53],
    adsPos: [0, -0.082, -0.38],
    adsFov: 52,
    reloadStyle: 'ak47',
  },
  {
    id: 'bolt_rifle',
    name: '.308 BOLT RIFLE',
    shortName: 'Bolt',
    icon: '🎯',
    category: 'guns',
    desc: 'Scoped bolt-action sniper rifle for surgical long-range kills.',
    type: 'sniper',
    auto: false,
    fireRate: 1.25,
    damage: 118,
    force: 22.0,
    pellets: 1,
    spread: 0.018,
    adsSpread: 0.0005,
    range: 130,
    magSize: 5,
    reloadTime: 2.35,
    canSever: true,
    recoil: 0.24,
    hipPos: [0.26, -0.25, -0.54],
    adsPos: [0, -0.095, -0.36],
    adsFov: 24,
    scoped: true,
  },
  {
    id: 'minigun',
    name: 'M134 MINIGUN',
    shortName: 'Minigun',
    icon: '🔥',
    category: 'guns',
    desc: 'Six-barrel rotary cannon shredding anything in its path.',
    type: 'bullet',
    auto: true,
    fireRate: 0.044,
    damage: 21,
    force: 8.5,
    pellets: 1,
    spread: 0.052,
    adsSpread: 0.028,
    range: 85,
    magSize: 100,
    reloadTime: 2.6,
    canSever: true,
    recoil: 0.045,
    hipPos: [0.28, -0.3, -0.56],
    adsPos: [0.16, -0.22, -0.48],
    adsFov: 64,
    reloadStyle: 'heavy',
  },
  {
    id: 'grenade_launcher',
    name: 'M79 LAUNCHER',
    shortName: 'M79 GL',
    icon: '🚀',
    category: 'guns',
    desc: 'Break-action 40mm launcher firing impact high-explosives.',
    type: 'launcher',
    auto: false,
    fireRate: 0.75,
    damage: 140,
    force: 26.0,
    pellets: 1,
    spread: 0.008,
    adsSpread: 0.002,
    range: 95,
    magSize: 1,
    reloadTime: 1.55,
    canSever: true,
    recoil: 0.22,
    hipPos: [0.25, -0.24, -0.5],
    adsPos: [0, -0.088, -0.38],
    adsFov: 56,
    reloadStyle: 'break',
  },

  // ---- BLADES ----
  {
    id: 'combat_knife',
    name: 'COMBAT KNIFE',
    shortName: 'Knife',
    icon: '🔪',
    category: 'blades',
    desc: 'Lightning-fast tactical tanto for close-range slashes & thrusts.',
    type: 'slash',
    swingStyle: 'knife',
    auto: false,
    fireRate: 0.2,
    damage: 42,
    force: 6.5,
    range: 2.15,
    magSize: 0,
    canSever: true,
    recoil: 0,
  },
  {
    id: 'balisong',
    name: 'BUTTERFLY KNIFE',
    shortName: 'Balisong',
    icon: '🔪',
    category: 'blades',
    desc: 'Flippable twin-handle balisong with flashy equip & inspect tricks.',
    type: 'slash',
    swingStyle: 'knife',
    auto: false,
    fireRate: 0.19,
    damage: 46,
    force: 7.2,
    range: 2.15,
    magSize: 0,
    canSever: true,
    recoil: 0,
  },
  {
    id: 'cleaver',
    name: 'MEAT CLEAVER',
    shortName: 'Cleaver',
    icon: '🥩',
    category: 'blades',
    desc: 'Broad butcher cleaver with vicious chopping dismemberment.',
    type: 'slash',
    swingStyle: 'chop',
    auto: false,
    fireRate: 0.32,
    damage: 68,
    force: 12.0,
    range: 2.35,
    magSize: 0,
    canSever: true,
    recoil: 0,
  },
  {
    id: 'machete',
    name: 'HEAVY MACHETE',
    shortName: 'Machete',
    icon: '🗡️',
    category: 'blades',
    desc: 'Long rugged blade built for sweeping limb-splitting strikes.',
    type: 'slash',
    swingStyle: 'katana',
    auto: false,
    fireRate: 0.38,
    damage: 76,
    force: 13.5,
    range: 2.65,
    magSize: 0,
    canSever: true,
    recoil: 0,
  },
  {
    id: 'katana',
    name: 'RAZOR KATANA',
    shortName: 'Katana',
    icon: '⚔️',
    category: 'blades',
    desc: 'Curved razor steel with lethal sweeping combo & heavy cleave.',
    type: 'slash',
    swingStyle: 'katana',
    auto: false,
    fireRate: 0.36,
    damage: 64,
    force: 11.0,
    range: 2.9,
    magSize: 0,
    canSever: true,
    recoil: 0,
  },
  {
    id: 'tomahawk',
    name: 'TACTICAL TOMAHAWK',
    shortName: 'Tomahawk',
    icon: '🪓',
    category: 'blades',
    desc: 'Agile spiked tactical tomahawk for rapid lethal chops.',
    type: 'slash',
    swingStyle: 'chop',
    auto: false,
    fireRate: 0.42,
    damage: 78,
    force: 16.0,
    range: 2.5,
    magSize: 0,
    canSever: true,
    recoil: 0,
  },
  {
    id: 'axe',
    name: 'FIRE AXE',
    shortName: 'Axe',
    icon: '🪓',
    category: 'blades',
    desc: 'Two-handed fire axe delivering crushing bone-splitting blows.',
    type: 'slash',
    swingStyle: 'chop',
    auto: false,
    fireRate: 0.62,
    damage: 92,
    force: 19.0,
    range: 2.75,
    magSize: 0,
    canSever: true,
    recoil: 0,
  },
  {
    id: 'chainsaw',
    name: 'CHAINSAW',
    shortName: 'Chainsaw',
    icon: '⛓️',
    category: 'blades',
    desc: 'Hold LMB to rip continuously through limbs and props.',
    type: 'slash',
    swingStyle: 'chainsaw',
    auto: true,
    fireRate: 0.085,
    damage: 34,
    force: 8.0,
    range: 2.35,
    magSize: 0,
    canSever: true,
    recoil: 0.025,
  },

  // ---- PROPS, THROWABLES & TOOLS ----
  {
    id: 'baseball_bat',
    name: 'ALUMINUM BAT',
    shortName: 'Bat',
    icon: '🏏',
    category: 'props',
    desc: 'High-knockback metal bat that launches bodies with a ping.',
    type: 'blunt',
    metallic: true,
    swingStyle: 'blunt',
    auto: false,
    fireRate: 0.42,
    damage: 52,
    force: 28.0,
    range: 2.6,
    magSize: 0,
    canSever: false,
    recoil: 0,
  },
  {
    id: 'crowbar',
    name: 'STEEL CROWBAR',
    shortName: 'Crowbar',
    icon: '🔧',
    category: 'props',
    desc: 'Fast steel prybar with crisp metallic skull-rattling swings.',
    type: 'blunt',
    metallic: true,
    swingStyle: 'blunt',
    auto: false,
    fireRate: 0.34,
    damage: 48,
    force: 19.0,
    range: 2.45,
    magSize: 0,
    canSever: false,
    recoil: 0,
  },
  {
    id: 'sledgehammer',
    name: 'SLEDGEHAMMER',
    shortName: 'Sledge',
    icon: '🔨',
    category: 'props',
    desc: 'Massive steel maul that sends ragdolls and furniture flying.',
    type: 'blunt',
    metallic: false,
    swingStyle: 'heavy_blunt',
    auto: false,
    fireRate: 0.72,
    damage: 105,
    force: 36.0,
    range: 2.85,
    magSize: 0,
    canSever: false,
    recoil: 0,
  },
  {
    id: 'frying_pan',
    name: 'CAST IRON PAN',
    shortName: 'Pan',
    icon: '🍳',
    category: 'props',
    desc: 'Heavy cast-iron skillet delivering ringing head-concussing clangs.',
    type: 'blunt',
    metallic: true,
    panClang: true,
    swingStyle: 'blunt',
    auto: false,
    fireRate: 0.44,
    damage: 58,
    force: 32.0,
    range: 2.45,
    magSize: 0,
    canSever: false,
    recoil: 0,
  },
  {
    id: 'brass_knuckles',
    name: 'BRASS KNUCKLES',
    shortName: 'Knuckles',
    icon: '🥊',
    category: 'props',
    desc: 'Fast close-range brass knucks with rapid jabs & heavy uppercut.',
    type: 'blunt',
    metallic: true,
    swingStyle: 'punch',
    auto: false,
    fireRate: 0.24,
    damage: 38,
    force: 22.0,
    range: 2.0,
    magSize: 0,
    canSever: false,
    recoil: 0,
  },
  {
    id: 'frag_grenade',
    name: 'FRAG GRENADE',
    shortName: 'Grenade',
    icon: '💣',
    category: 'props',
    desc: 'Bouncing timed explosive (LMB throw far, RMB short toss).',
    type: 'throwable',
    throwKind: 'grenade',
    auto: false,
    fireRate: 0.65,
    damage: 150,
    force: 26.0,
    range: 45,
    magSize: 5,
    reloadTime: 1.0,
    canSever: true,
    recoil: 0,
  },
  {
    id: 'throwing_knife',
    name: 'THROWING KNIVES',
    shortName: 'T-Knife',
    icon: '🗡️',
    category: 'props',
    desc: 'Balanced spinning steel knives that pin surfaces and sever.',
    type: 'throwable',
    throwKind: 'knife',
    auto: false,
    fireRate: 0.26,
    damage: 78,
    force: 10.5,
    range: 60,
    magSize: 8,
    reloadTime: 0.9,
    canSever: true,
    recoil: 0,
  },
  {
    id: 'brick',
    name: 'HEAVY BRICK',
    shortName: 'Brick',
    icon: '🧱',
    category: 'props',
    desc: 'Throwable clay brick for heavy blunt ragdoll knockdowns.',
    type: 'throwable',
    throwKind: 'brick',
    auto: false,
    fireRate: 0.48,
    damage: 55,
    force: 24.0,
    range: 40,
    magSize: 6,
    reloadTime: 0.95,
    canSever: false,
    recoil: 0,
  },
  {
    id: 'grabber',
    name: 'GRAVITY GRABBER',
    shortName: 'Grabber',
    icon: '🧲',
    category: 'props',
    desc: 'Physics tether beam to lift, pull, and hurl ragdolls or props.',
    type: 'grabber',
    auto: false,
    fireRate: 0.2,
    range: 14,
    magSize: 0,
    canSever: false,
    recoil: 0,
  },
];

export const WEAPON_BY_ID = new Map(WEAPON_DEFS.map((w) => [w.id, w]));

const NON_ADS_BASE_POSES = {
  combat_knife: { pos: [0.27, -0.26, -0.45], rot: [-0.25, -0.18, 0.22] },
  balisong: { pos: [0.26, -0.25, -0.44], rot: [-0.24, -0.2, 0.2] },
  cleaver: { pos: [0.3, -0.28, -0.48], rot: [-0.22, -0.14, 0.16] },
  machete: { pos: [0.31, -0.31, -0.5], rot: [-0.32, -0.2, 0.18] },
  katana: { pos: [0.32, -0.32, -0.5], rot: [-0.35, -0.22, 0.2] },
  tomahawk: { pos: [0.3, -0.3, -0.48], rot: [-0.28, -0.16, 0.18] },
  axe: { pos: [0.32, -0.34, -0.52], rot: [-0.28, -0.15, 0.15] },
  chainsaw: { pos: [0.28, -0.3, -0.54], rot: [0.06, -0.08, 0.04] },
  baseball_bat: { pos: [0.31, -0.3, -0.5], rot: [-0.34, -0.16, 0.24] },
  crowbar: { pos: [0.3, -0.28, -0.48], rot: [-0.28, -0.16, 0.18] },
  sledgehammer: { pos: [0.33, -0.35, -0.54], rot: [-0.3, -0.14, 0.16] },
  frying_pan: { pos: [0.3, -0.28, -0.48], rot: [-0.28, -0.18, 0.2] },
  brass_knuckles: { pos: [0.23, -0.27, -0.41], rot: [-0.12, -0.1, 0.08] },
  frag_grenade: { pos: [0.24, -0.24, -0.44], rot: [0.1, -0.2, 0.08] },
  throwing_knife: { pos: [0.24, -0.23, -0.44], rot: [-0.45, -0.25, 0.35] },
  brick: { pos: [0.24, -0.25, -0.44], rot: [0.12, -0.3, 0.1] },
  grabber: { pos: [0.27, -0.24, -0.48], rot: [0, 0, 0] },
};

function createSlashArcTexture() {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Outer sweeping steel wind crescent
  const grad = ctx.createRadialGradient(128, 128, 60, 128, 128, 124);
  grad.addColorStop(0, 'rgba(200, 230, 255, 0)');
  grad.addColorStop(0.55, 'rgba(225, 240, 255, 0.35)');
  grad.addColorStop(0.84, 'rgba(255, 255, 255, 0.96)');
  grad.addColorStop(0.95, 'rgba(255, 220, 220, 0.6)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 122, -Math.PI * 0.42, Math.PI * 0.42);
  ctx.arc(110, 128, 92, Math.PI * 0.38, -Math.PI * 0.38, true);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const SLASH_ARC_TEX = createSlashArcTexture();

function createBrushedMetalTexture(baseHex = '#2a303a', streakAlpha = 0.08) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 160; i++) {
    const y = Math.random() * 128;
    const h = 0.6 + Math.random() * 1.4;
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${streakAlpha})` : `rgba(0,0,0,${streakAlpha * 1.15})`;
    ctx.fillRect(0, y, 128, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createWoodGrainTexture(baseHex = '#6b3d22', grainHex = '#422210') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = grainHex;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 36; i++) {
    const y = (i / 36) * 128;
    ctx.globalAlpha = 0.16 + Math.random() * 0.22;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(42, y + (Math.random() - 0.5) * 6, 86, y + (Math.random() - 0.5) * 6, 128, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createKnurledGripTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#14171c';
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 1;
  for (let i = -64; i < 128; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 64, 64);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 64);
    ctx.lineTo(i + 64, 0);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export class WeaponSystem {
  constructor(camera, scene, world, blood, audio) {
    this.camera = camera;
    this.scene = scene;
    this.world = world;
    this.blood = blood;
    this.audio = audio;

    this.slot = 0;
    this.hotbar = [
      'pistol',
      'shotgun',
      'rifle',
      'bolt_rifle',
      'katana',
      'chainsaw',
      'sledgehammer',
      'frag_grenade',
      'grabber',
    ];
    this.ammoById = Object.fromEntries(WEAPON_DEFS.map((w) => [w.id, w.magSize]));
    this.cooldown = 0;
    this.reloading = false;
    this.reloadTimer = 0;
    this.reloadStage = 0;
    this.reloadStartAmmo = 0;

    // ADS (Aim Down Sights) & optical scope state
    this.aiming = false;
    this.adsAlpha = 0;
    this.baseFov = 75;
    this.currentFov = 75;
    this.scopeAlpha = 0;

    this.recoilOffset = 0;
    this.recoilPitch = 0;
    this.recoilZ = 0;
    this.recoilZVel = 0;
    this.recoilPitchVel = 0;
    this.recoilRoll = 0;
    this.recoilRollVel = 0;
    this.recoilBloom = 0;
    this.swayX = 0;
    this.swayY = 0;
    this.swayRoll = 0;
    this.lastCamYaw = this.camera.rotation.y || 0;
    this.lastCamPitch = this.camera.rotation.x || 0;
    this.inspectTimer = 0;
    this.inspectDuration = 1.75;
    this.slideKick = 0;
    this.pumpTimer = 0;
    this.pumpSoundPlayed = false;
    this.boltCycleTimer = 0;
    this.boltCycleStage = 0;
    this.revolverCylAngle = 0;
    this.revolverHammerKick = 0;

    this.swingAnim = 0;
    this.swingDuration = 0.34;
    this.swingHeavy = false;
    this.comboStep = 0;
    this.bobTime = 0;
    this.bladeBlood = 0;
    this.bladeBloodMats = [];
    this.minigunSpin = 0;
    this.chainsawRev = 0;
    this.projectiles = [];
    this.stashedProps = [];
    this.maxStashedProps = 12;
    this.climbAlpha = 0;
    this._wasClimbing = false;
    this._parkourLock = false;
    this._wasParkour = false;
    this._wasCarrying = false;
    this.equipAnim = 0;
    this.moveBobBlend = 0;

    // Active tracers, casings, slash trails & muzzle flash light
    this.tracers = [];
    this.casings = [];
    this.maxCasings = 450;
    this._tmpCasingVec = new THREE.Vector3();
    this.casingAssets = {
      brassMat: new THREE.MeshStandardMaterial({ color: 0xe4b54c, roughness: 0.22, metalness: 0.92 }),
      copperMat: new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.28, metalness: 0.85 }),
      shellRedMat: new THREE.MeshStandardMaterial({ color: 0xc41e22, roughness: 0.42, metalness: 0.12 }),
      geoPistol: new THREE.CylinderGeometry(0.0072, 0.0072, 0.026, 8),
      geoRevolver: new THREE.CylinderGeometry(0.0085, 0.0085, 0.038, 8),
      geoRevolverBullet: new THREE.CylinderGeometry(0.0052, 0.0082, 0.019, 8),
      geoRifle: new THREE.CylinderGeometry(0.0076, 0.0076, 0.044, 8),
      geoBolt: new THREE.CylinderGeometry(0.0092, 0.0092, 0.056, 8),
      geoShellPlastic: new THREE.CylinderGeometry(0.013, 0.013, 0.042, 8),
      geoShellBrass: new THREE.CylinderGeometry(0.0136, 0.0136, 0.016, 8),
    };
    this.slashArcs = [];
    this.raycaster = new THREE.Raycaster();

    // Gravity Grabber state
    this.grab = null;
    this.grabBeam = null;

    // Physical Prop & Ragdoll Carry state
    this.carriedProp = null;
    this.carriedRagdoll = null;
    this.carryDist = 2.0;

    // First-person viewmodel container mounted directly to camera
    this.vmRoot = new THREE.Group();
    this.camera.add(this.vmRoot);

    this.muzzleLight = new THREE.PointLight(0xffb84d, 0, 8);
    this.muzzleLight.position.set(0.24, -0.14, -0.9);
    this.camera.add(this.muzzleLight);
    this.muzzleTimer = 0;

    // Subtle rim fill light mounted to camera so gunmetal, wood & steel blades gleam cleanly indoors
    this.vmFillLight = new THREE.PointLight(0xfff4e8, 0.48, 2.4);
    this.vmFillLight.position.set(-0.22, 0.25, -0.15);
    this.camera.add(this.vmFillLight);

    this.models = {};
    this.parts = {};
    this._buildViewmodels();
    this._buildFirstPersonHands();
    this._buildGrabBeam();
    this.selectSlot(0);
  }

  get current() {
    return WEAPON_BY_ID.get(this.hotbar[this.slot]) || WEAPON_DEFS[0];
  }

  getCurrentAmmo() {
    return this.ammoById[this.current.id] ?? 0;
  }

  getHotbarDefs() {
    return this.hotbar.map((id) => WEAPON_BY_ID.get(id) || WEAPON_DEFS[0]);
  }

  equipWeaponToSlot(weaponId, slotIdx = this.slot) {
    if (!WEAPON_BY_ID.has(weaponId)) return false;
    if (slotIdx < 0 || slotIdx >= this.hotbar.length) return false;
    const existing = this.hotbar.indexOf(weaponId);
    if (existing >= 0 && existing !== slotIdx) {
      this.hotbar[existing] = this.hotbar[slotIdx];
    }
    this.hotbar[slotIdx] = weaponId;
    this.selectSlot(slotIdx);
    return true;
  }

  tryStashProp() {
    if (this.stashedProps.length >= this.maxStashedProps) {
      return { ok: false, reason: `Backpack full (${this.maxStashedProps}/${this.maxStashedProps})` };
    }
    const target = this.carriedProp || this.getLookedAtProp(3.4);
    if (!target || !this.world?.stashPropFromWorld) {
      return { ok: false, reason: 'Look at or hold a prop to stash' };
    }
    if (this.carriedProp === target) this.carriedProp = null;
    if (this.grab && this.grab.target === target) this.releaseGrab();
    const entry = this.world.stashPropFromWorld(target);
    if (!entry) return { ok: false, reason: 'Cannot stash this prop' };
    this.stashedProps.push(entry);
    this.audio?.playMechClick?.('mag_in');
    return { ok: true, entry };
  }

  deployStashedProp(index, holdInHands = true) {
    if (index < 0 || index >= this.stashedProps.length || !this.world?.restoreStashedProp) return null;
    const [entry] = this.stashedProps.splice(index, 1);
    const o = new THREE.Vector3();
    const fwd = new THREE.Vector3();
    this.camera.getWorldPosition(o);
    this.camera.getWorldDirection(fwd);
    const spawnPos = o.clone().addScaledVector(fwd, 1.85);
    spawnPos.y = Math.max(0.5, spawnPos.y - 0.15);
    const yaw = Math.atan2(-fwd.x, -fwd.z);
    const prop = this.world.restoreStashedProp(entry, spawnPos, yaw);
    if (prop && holdInHands) {
      this.releaseCarriedProp();
      if (this.grab) this.releaseGrab();
      this.aiming = false;
      this.reloading = false;
      this.carriedProp = prop;
      prop.carried = true;
      this.carryDist = THREE.MathUtils.clamp(1.45 + (prop.radius || 0.5) * 1.1, 1.7, 2.9);
      this.audio?.playParkourWhoosh?.('vault');
    }
    return prop;
  }

  clearStashedProps() {
    this.stashedProps = [];
  }

  clearProjectiles() {
    for (let i = 0; i < this.projectiles.length; i++) {
      this.scene.remove(this.projectiles[i].mesh);
    }
    this.projectiles.length = 0;
  }

  canAim() {
    return Boolean(this.current.adsPos) && !this.carriedProp && !this.carriedRagdoll;
  }

  setAiming(active) {
    this.aiming = Boolean(active);
    if (this.aiming) this.inspectTimer = 0;
  }

  triggerInspect() {
    if (
      this.reloading ||
      this.boltCycleTimer > 0 ||
      this.swingAnim > 0 ||
      this.carriedProp ||
      this.carriedRagdoll ||
      this.aiming ||
      this.climbAlpha > 0.2
    ) {
      return false;
    }
    this.inspectTimer = this.inspectDuration;
    this.audio?.playMechClick?.('mag_in');
    return true;
  }

  _getWeaponWeight(w) {
    if (!w) return 1.0;
    if (w.id === 'minigun' || w.id === 'sledgehammer' || w.id === 'chainsaw' || w.id === 'bolt_rifle') return 1.45;
    if (w.id === 'combat_knife' || w.id === 'balisong' || w.id === 'brass_knuckles' || w.type === 'throwable') return 0.55;
    if (w.id === 'pistol' || w.id === 'smg' || w.id === 'deagle' || w.id === 'revolver' || w.id === 'crowbar') return 0.85;
    return 1.05;
  }

  _getRecoilProfile(w) {
    const map = {
      pistol: { pitch: 0.022, yaw: 0.008, roll: 0.011, climb: 0.005, fovKick: 0.45, bloom: 0.006 },
      deagle: { pitch: 0.058, yaw: 0.018, roll: 0.028, climb: 0.018, fovKick: 1.5, bloom: 0.014 },
      revolver: { pitch: 0.054, yaw: 0.016, roll: 0.026, climb: 0.016, fovKick: 1.4, bloom: 0.013 },
      smg: { pitch: 0.013, yaw: 0.009, roll: 0.008, climb: 0.0035, fovKick: 0.35, bloom: 0.005 },
      shotgun: { pitch: 0.072, yaw: 0.022, roll: 0.036, climb: 0.022, fovKick: 2.1, bloom: 0.018 },
      double_barrel: { pitch: 0.095, yaw: 0.028, roll: 0.045, climb: 0.028, fovKick: 2.8, bloom: 0.022 },
      spas12: { pitch: 0.062, yaw: 0.02, roll: 0.03, climb: 0.018, fovKick: 1.85, bloom: 0.016 },
      rifle: { pitch: 0.018, yaw: 0.01, roll: 0.01, climb: 0.0055, fovKick: 0.55, bloom: 0.0055 },
      ak47: { pitch: 0.028, yaw: 0.015, roll: 0.015, climb: 0.009, fovKick: 0.85, bloom: 0.008 },
      bolt_rifle: { pitch: 0.076, yaw: 0.018, roll: 0.032, climb: 0.02, fovKick: 2.3, bloom: 0.015 },
      minigun: { pitch: 0.011, yaw: 0.011, roll: 0.009, climb: 0.0028, fovKick: 0.38, bloom: 0.0035 },
      grenade_launcher: { pitch: 0.078, yaw: 0.02, roll: 0.034, climb: 0.024, fovKick: 2.4, bloom: 0.01 },
    };
    return map[w.id] || { pitch: 0.024, yaw: 0.01, roll: 0.012, climb: 0.006, fovKick: 0.6, bloom: 0.006 };
  }

  _kickRecoilSpring(w, adsMult = 1.0) {
    const r = (w.recoil || 0.08) * adsMult;
    this.recoilZVel += r * 8.8;
    this.recoilPitchVel += r * 4.4;
    this.recoilRollVel += (Math.random() - 0.5) * r * 6.5;
    this.recoilOffset = Math.min(0.24, this.recoilOffset + r);
    this.recoilPitch += r * 0.25;
  }

  _createMuzzleFlash() {
    const grp = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffc857,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const planeGeo = new THREE.PlaneGeometry(0.14, 0.055);
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(planeGeo, mat);
      m.rotation.z = (i * Math.PI) / 3;
      grp.add(m);
    }
    grp.visible = false;
    return grp;
  }

  _buildViewmodels() {
    const metalTex = createBrushedMetalTexture('#2b313c', 0.09);
    const chromeTex = createBrushedMetalTexture('#c2cedb', 0.07);
    const woodTex = createWoodGrainTexture('#6e3f24', '#3b1f0f');
    const gripTex = createKnurledGripTexture();

    const gunMetal = new THREE.MeshStandardMaterial({ color: 0x38404d, map: metalTex, roughness: 0.32, metalness: 0.86 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: 0x20252e, map: metalTex, roughness: 0.4, metalness: 0.8 });
    const chromeSteel = new THREE.MeshStandardMaterial({ color: 0xd0dbe6, map: chromeTex, roughness: 0.2, metalness: 0.94 });
    const darkGrip = new THREE.MeshStandardMaterial({ color: 0x1a1d24, map: gripTex, roughness: 0.88 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x875232, map: woodTex, roughness: 0.68 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xeaf1f8, map: chromeTex, roughness: 0.14, metalness: 0.95 });
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x5c6775, map: metalTex, roughness: 0.34, metalness: 0.88 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.44, metalness: 0.36 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9ab48, roughness: 0.26, metalness: 0.9 });
    const tritiumMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    const darkBore = new THREE.MeshStandardMaterial({ color: 0x090b0f, roughness: 0.95 });

    // ---------------------------------------------------------------------
    // 1. 9mm Tactical Pistol (Frame, Barrel, Reciprocating Slide, Removable Mag)
    // ---------------------------------------------------------------------
    const pistol = new THREE.Group();

    // Polymer lower frame + rail
    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.036, 0.28), darkGrip);
    pFrame.position.set(0, 0.005, -0.05);
    const pRail = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.012, 0.11), darkGrip);
    pRail.position.set(0, -0.015, -0.13);

    // Trigger guard + trigger
    const pGuard = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.035, 0.068), darkGrip);
    pGuard.position.set(0, -0.03, -0.01);
    const pTrigger = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.022, 0.014), gunMetal);
    pTrigger.position.set(0, -0.024, -0.012);
    pTrigger.rotation.x = 0.25;

    // Angled grip pivot (holds removable magazine along exact grip angle!)
    const pGripPivot = new THREE.Group();
    pGripPivot.position.set(0, -0.055, 0.062);
    pGripPivot.rotation.x = 0.23;

    const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.13, 0.072), darkGrip);
    pGripPivot.add(pGrip);

    const pistolMag = new THREE.Group();
    const pmBody = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.125, 0.052), darkSteel);
    const pmBase = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.016, 0.074), darkGrip);
    pmBase.position.y = -0.068;
    const pmRound = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.035, 8), brassMat);
    pmRound.rotation.x = Math.PI / 2;
    pmRound.position.set(0, 0.066, -0.004);
    pistolMag.add(pmBody, pmBase, pmRound);
    pistolMag.position.set(0, -0.008, 0);
    pGripPivot.add(pistolMag);

    // Exposed inner steel barrel (revealed when slide locks/kicks back!)
    const pInnerBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 10), chromeSteel);
    pInnerBarrel.rotation.x = Math.PI / 2;
    pInnerBarrel.position.set(0, 0.042, -0.09);

    // Reciprocating Slide Group
    const pistolSlide = new THREE.Group();
    pistolSlide.position.set(0, 0.044, -0.055);
    const psBody = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.048, 0.305), gunMetal);
    const psPort = new THREE.Mesh(new THREE.BoxGeometry(0.051, 0.022, 0.056), darkGrip);
    psPort.position.set(0.003, 0.01, 0.005);
    // Rear serration grooves
    for (let s = 0; s < 5; s++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.034, 0.005), darkSteel);
      rib.position.set(0, 0, 0.088 + s * 0.012);
      pistolSlide.add(rib);
    }
    // Tritium 3-dot iron sights
    const psFront = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.014), darkSteel);
    psFront.position.set(0, 0.029, -0.136);
    const psFrontDot = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.005, 0.004), tritiumMat);
    psFrontDot.position.set(0, 0.03, -0.128);
    const psRearL = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.012, 0.014), darkSteel);
    psRearL.position.set(-0.012, 0.029, 0.136);
    const psRearR = psRearL.clone();
    psRearR.position.x = 0.012;
    const psRearDotL = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.004), tritiumMat);
    psRearDotL.position.set(-0.012, 0.03, 0.144);
    const psRearDotR = psRearDotL.clone();
    psRearDotR.position.x = 0.012;

    pistolSlide.add(psBody, psPort, psFront, psFrontDot, psRearL, psRearR, psRearDotL, psRearDotR);

    const pistolFlash = this._createMuzzleFlash();
    pistolFlash.position.set(0, 0.044, -0.25);

    pistol.add(pFrame, pRail, pGuard, pTrigger, pGripPivot, pInnerBarrel, pistolSlide, pistolFlash);
    pistol.position.set(0.24, -0.22, -0.45);
    this.models.pistol = pistol;

    // ---------------------------------------------------------------------
    // 2. 12G Pump-Action Shotgun (Receiver, Port, Barrel, Bead, Moving Pump, Loading Shell)
    // ---------------------------------------------------------------------
    const shotgun = new THREE.Group();
    const sRec = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.088, 0.27), gunMetal);
    sRec.position.set(0, 0.012, 0.09);
    const sPort = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.03, 0.085), chromeSteel);
    sPort.position.set(0.03, 0.024, 0.06);
    const sStock = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.086, 0.24), woodMat);
    sStock.position.set(0, -0.025, 0.31);
    sStock.rotation.x = 0.16;
    const sGrip = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.11, 0.065), woodMat);
    sGrip.position.set(0, -0.055, 0.18);
    sGrip.rotation.x = 0.38;

    const sBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.66, 12), darkSteel);
    sBarrel.rotation.x = Math.PI / 2;
    sBarrel.position.set(0, 0.042, -0.26);
    const sBead = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), brassMat);
    sBead.position.set(0, 0.064, -0.57);
    const sRearL = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.012), darkSteel);
    sRearL.position.set(-0.012, 0.060, 0.19);
    const sRearR = sRearL.clone();
    sRearR.position.x = 0.012;

    const sTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 10), gunMetal);
    sTube.rotation.x = Math.PI / 2;
    sTube.position.set(0, 0.0, -0.21);
    const sClamp = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.072, 0.028), darkSteel);
    sClamp.position.set(0, 0.02, -0.45);

    // Sliding Pump Forend
    const shotgunPump = new THREE.Group();
    shotgunPump.position.set(0, -0.002, -0.23);
    const spMain = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.21, 10), woodMat);
    spMain.rotation.x = Math.PI / 2;
    shotgunPump.add(spMain);
    for (let r = -3; r <= 3; r++) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 10), darkGrip);
      ring.rotation.x = Math.PI / 2;
      ring.position.z = r * 0.026;
      shotgunPump.add(ring);
    }

    // Animated 12G Shell for Reloading
    const shotgunLoadShell = new THREE.Group();
    const slBody = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.055, 8), redMat);
    slBody.rotation.x = Math.PI / 2;
    const slBrass = new THREE.Mesh(new THREE.CylinderGeometry(0.0138, 0.0138, 0.018, 8), brassMat);
    slBrass.rotation.x = Math.PI / 2;
    slBrass.position.z = 0.024;
    shotgunLoadShell.add(slBody, slBrass);
    shotgunLoadShell.visible = false;

    const shotgunFlash = this._createMuzzleFlash();
    shotgunFlash.scale.setScalar(1.65);
    shotgunFlash.position.set(0, 0.042, -0.63);

    shotgun.add(
      sRec, sPort, sStock, sGrip, sBarrel, sBead, sRearL, sRearR, sTube, sClamp,
      shotgunPump, shotgunLoadShell, shotgunFlash
    );
    shotgun.position.set(0.26, -0.24, -0.52);
    this.models.shotgun = shotgun;

    // ---------------------------------------------------------------------
    // 2b. .44 Magnum Revolver (Swing-Out 6-Shot Cylinder, Hammer, Speedloader)
    // ---------------------------------------------------------------------
    const revolver = new THREE.Group();
    const fiberOrange = new THREE.MeshBasicMaterial({ color: 0xff5a1f });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xc86438, roughness: 0.3, metalness: 0.85 });

    const rvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.056, 0.175), chromeSteel);
    rvFrame.position.set(0, 0.012, 0.015);
    const rvTopStrap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.016, 0.115), chromeSteel);
    rvTopStrap.position.set(0, 0.056, -0.02);
    const rvTriggerGuard = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.032, 0.064), gunMetal);
    rvTriggerGuard.position.set(0, -0.028, 0.012);
    const rvTrigger = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.022, 0.012), darkSteel);
    rvTrigger.position.set(0, -0.022, 0.01);
    rvTrigger.rotation.x = 0.25;

    const rvGrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.128, 0.058), woodMat);
    rvGrip.position.set(0, -0.065, 0.095);
    rvGrip.rotation.x = 0.34;

    const rvBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.23, 12), chromeSteel);
    rvBarrel.rotation.x = Math.PI / 2;
    rvBarrel.position.set(0, 0.038, -0.17);
    const rvRib = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.022, 0.23), gunMetal);
    rvRib.position.set(0, 0.056, -0.17);
    const rvUnderlug = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.024, 0.21), chromeSteel);
    rvUnderlug.position.set(0, 0.016, -0.16);

    // Fiber-optic front blade & notched rear sight at y = 0.076 for razor-clean ADS!
    const rvFrontSight = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.014, 0.016), darkSteel);
    rvFrontSight.position.set(0, 0.073, -0.265);
    const rvFrontDot = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.006, 0.005), fiberOrange);
    rvFrontDot.position.set(0, 0.076, -0.256);
    const rvRearL = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.012, 0.014), darkSteel);
    rvRearL.position.set(-0.011, 0.074, 0.045);
    const rvRearR = rvRearL.clone();
    rvRearR.position.x = 0.011;

    // Articulated Hammer
    const revolverHammer = new THREE.Group();
    revolverHammer.position.set(0, 0.028, 0.088);
    const rhSpur = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.034, 0.026), gunMetal);
    rhSpur.position.set(0, 0.014, 0.01);
    rhSpur.rotation.x = -0.35;
    revolverHammer.add(rhSpur);

    // Swing-out Crane + Rotating 6-Chamber Cylinder
    const revolverCrane = new THREE.Group();
    revolverCrane.position.set(-0.022, 0.006, -0.025);
    const revolverCylinder = new THREE.Group();
    revolverCylinder.position.set(0.022, 0.018, 0);
    const cylCore = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.068, 12), chromeSteel);
    cylCore.rotation.x = Math.PI / 2;
    revolverCylinder.add(cylCore);
    const revolverChambers = [];
    for (let ch = 0; ch < 6; ch++) {
      const ang = (ch / 6) * Math.PI * 2;
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.056), gunMetal);
      flute.position.set(Math.cos(ang) * 0.027, Math.sin(ang) * 0.027, 0);
      revolverCylinder.add(flute);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.07, 8), darkBore);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(Math.cos(ang) * 0.017, Math.sin(ang) * 0.017, 0);
      revolverCylinder.add(hole);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.008, 8), brassMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(Math.cos(ang) * 0.017, Math.sin(ang) * 0.017, 0.033);
      revolverCylinder.add(rim);
      revolverChambers.push(rim);
    }
    revolverCrane.add(revolverCylinder);

    // 6-Round Speedloader (shown during reload)
    const revolverSpeedloader = new THREE.Group();
    const slKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.024, 10), darkGrip);
    slKnob.rotation.x = Math.PI / 2;
    slKnob.position.z = 0.028;
    revolverSpeedloader.add(slKnob);
    for (let ch = 0; ch < 6; ch++) {
      const ang = (ch / 6) * Math.PI * 2;
      const rCase = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.044, 6), brassMat);
      rCase.rotation.x = Math.PI / 2;
      rCase.position.set(Math.cos(ang) * 0.017, Math.sin(ang) * 0.017, 0);
      revolverSpeedloader.add(rCase);
    }
    revolverSpeedloader.visible = false;

    const revolverFlash = this._createMuzzleFlash();
    revolverFlash.scale.setScalar(1.35);
    revolverFlash.position.set(0, 0.038, -0.32);

    revolver.add(
      rvFrame, rvTopStrap, rvTriggerGuard, rvTrigger, rvGrip, rvBarrel, rvRib, rvUnderlug,
      rvFrontSight, rvFrontDot, rvRearL, rvRearR, revolverHammer, revolverCrane, revolverSpeedloader, revolverFlash
    );
    revolver.position.set(0.24, -0.22, -0.46);
    this.models.revolver = revolver;

    // ---------------------------------------------------------------------
    // 2c. Tactical SMG (Compact Polymer Receiver, Reflex Dot Sight, Curved Mag)
    // ---------------------------------------------------------------------
    const smg = new THREE.Group();
    const smgUpper = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.052, 0.34), darkSteel);
    smgUpper.position.set(0, 0.022, -0.04);
    const smgLower = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.042, 0.24), darkGrip);
    smgLower.position.set(0, -0.02, 0.01);
    const smgGrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.115, 0.056), darkGrip);
    smgGrip.position.set(0, -0.082, 0.085);
    smgGrip.rotation.x = 0.25;
    const smgStock = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.08, 0.19), darkGrip);
    smgStock.position.set(0, 0.004, 0.21);
    const smgSupp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 12), gunMetal);
    smgSupp.rotation.x = Math.PI / 2;
    smgSupp.position.set(0, 0.024, -0.29);

    // Open Micro Reflex Sight aligned at y = 0.088
    const sOptBase = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.056), darkSteel);
    sOptBase.position.set(0, 0.056, 0.01);
    const sOptL = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.038, 0.04), darkGrip);
    sOptL.position.set(-0.018, 0.082, 0.01);
    const sOptR = sOptL.clone();
    sOptR.position.x = 0.018;
    const sOptTop = new THREE.Mesh(new THREE.BoxGeometry(0.041, 0.006, 0.04), darkGrip);
    sOptTop.position.set(0, 0.102, 0.01);
    const sOptLens = new THREE.Mesh(
      new THREE.PlaneGeometry(0.032, 0.032),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
    );
    sOptLens.position.set(0, 0.086, 0.01);
    const sOptDot = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 6, 6), tritiumMat);
    sOptDot.position.set(0, 0.088, 0.01);

    // Forward left charging handle (for HK slap!)
    const smgBolt = new THREE.Group();
    smgBolt.position.set(-0.028, 0.036, -0.17);
    const sbBar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.01, 0.016), chromeSteel);
    smgBolt.add(sbBar);

    // Curved 32-round stick mag angled forward
    const smgMag = new THREE.Group();
    smgMag.position.set(0, -0.115, -0.075);
    const smBody = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.042), darkSteel);
    smBody.rotation.x = 0.12;
    smgMag.add(smBody);

    const smgFlash = this._createMuzzleFlash();
    smgFlash.scale.setScalar(0.9);
    smgFlash.position.set(0, 0.024, -0.39);

    smg.add(
      smgUpper, smgLower, smgGrip, smgStock, smgSupp,
      sOptBase, sOptL, sOptR, sOptTop, sOptLens, sOptDot,
      smgBolt, smgMag, smgFlash
    );
    smg.position.set(0.24, -0.23, -0.48);
    this.models.smg = smg;

    // ---------------------------------------------------------------------
    // 3. Tactical Assault Rifle (Optic Red-Dot, Handguard, Reciprocating Bolt, Mag)
    // ---------------------------------------------------------------------
    const rifle = new THREE.Group();
    const rUpper = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.054, 0.34), gunMetal);
    rUpper.position.set(0, 0.022, 0.02);
    const rLower = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.042, 0.28), darkSteel);
    rLower.position.set(0, -0.02, 0.04);
    const rGuard = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.062, 0.32), darkGrip);
    rGuard.position.set(0, 0.016, -0.29);
    const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.012, 0.56), darkSteel);
    rRail.position.set(0, 0.054, -0.14);

    const rGrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.125, 0.062), darkGrip);
    rGrip.position.set(0, -0.085, 0.11);
    rGrip.rotation.x = 0.28;
    const rStock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.105, 0.24), darkGrip);
    rStock.position.set(0, -0.008, 0.28);

    const rBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 10), darkSteel);
    rBarrel.rotation.x = Math.PI / 2;
    rBarrel.position.set(0, 0.022, -0.51);
    const rMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.017, 0.055, 8), gunMetal);
    rMuzzle.rotation.x = Math.PI / 2;
    rMuzzle.position.set(0, 0.022, -0.62);

    // Holographic Red-Dot Sight
    const rOpticBase = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.02, 0.085), darkSteel);
    rOpticBase.position.set(0, 0.068, 0.02);
    const rOpticHoodL = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.044, 0.075), darkGrip);
    rOpticHoodL.position.set(-0.021, 0.095, 0.02);
    const rOpticHoodR = rOpticHoodL.clone();
    rOpticHoodR.position.x = 0.021;
    const rOpticTop = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.008, 0.075), darkGrip);
    rOpticTop.position.set(0, 0.116, 0.02);
    const rLens = new THREE.Mesh(
      new THREE.PlaneGeometry(0.036, 0.036),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    rLens.position.set(0, 0.095, 0.02);
    const rReticle = new THREE.Mesh(
      new THREE.SphereGeometry(0.0032, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xff2a36 })
    );
    rReticle.position.set(0, 0.095, 0.02);

    // Reciprocating Bolt Carrier + Charging Handle
    const rifleBolt = new THREE.Group();
    rifleBolt.position.set(0, 0.024, -0.01);
    const rbPlate = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.022, 0.075), chromeSteel);
    rbPlate.position.set(0.026, 0, 0);
    const rbHandle = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.01, 0.016), darkSteel);
    rbHandle.position.set(0.036, 0.004, -0.022);
    rifleBolt.add(rbPlate, rbHandle);

    // Curved Removable Tactical Magazine
    const rifleMag = new THREE.Group();
    rifleMag.position.set(0, -0.115, -0.055);
    const rmTop = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.11, 0.068), darkSteel);
    const rmBot = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.1, 0.066), darkGrip);
    rmBot.position.set(0, -0.095, -0.016);
    rmBot.rotation.x = -0.22;
    rifleMag.add(rmTop, rmBot);

    const rifleFlash = this._createMuzzleFlash();
    rifleFlash.position.set(0, 0.022, -0.66);

    rifle.add(
      rUpper, rLower, rGuard, rRail, rGrip, rStock, rBarrel, rMuzzle,
      rOpticBase, rOpticHoodL, rOpticHoodR, rOpticTop, rLens, rReticle,
      rifleBolt, rifleMag, rifleFlash
    );
    rifle.position.set(0.25, -0.24, -0.52);
    this.models.rifle = rifle;

    // ---------------------------------------------------------------------
    // 3b. .308 Bolt-Action Rifle (Walnut Stock, Optical Scope, Articulated Bolt & Rounds)
    // ---------------------------------------------------------------------
    const bolt_rifle = new THREE.Group();
    const bStockBody = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.072, 0.56), woodMat);
    bStockBody.position.set(0, -0.008, -0.02);
    const bButt = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.115, 0.25), woodMat);
    bButt.position.set(0, -0.022, 0.34);
    const bCheek = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.036, 0.14), woodMat);
    bCheek.position.set(-0.004, 0.032, 0.32);
    const bGrip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.11, 0.062), woodMat);
    bGrip.position.set(0, -0.062, 0.18);
    bGrip.rotation.x = 0.42;

    const bReceiver = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.23, 12), gunMetal);
    bReceiver.rotation.x = Math.PI / 2;
    bReceiver.position.set(0, 0.03, 0.02);
    const bBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.68, 12), darkSteel);
    bBarrel.rotation.x = Math.PI / 2;
    bBarrel.position.set(0, 0.032, -0.43);
    const bBrake = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.032, 0.065), gunMetal);
    bBrake.position.set(0, 0.032, -0.78);

    // Magnifying Optical Scope aligned at y = 0.095
    const bRing1 = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.042, 0.026), darkSteel);
    bRing1.position.set(0, 0.068, -0.05);
    const bRing2 = bRing1.clone();
    bRing2.position.z = 0.06;
    const bScopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 14), darkGrip);
    bScopeTube.rotation.x = Math.PI / 2;
    bScopeTube.position.set(0, 0.095, -0.02);
    const bScopeObj = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.021, 0.1, 14), darkGrip);
    bScopeObj.rotation.x = Math.PI / 2;
    bScopeObj.position.set(0, 0.095, -0.19);
    const bScopeEye = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.021, 0.08, 14), darkGrip);
    bScopeEye.rotation.x = Math.PI / 2;
    bScopeEye.position.set(0, 0.095, 0.14);
    const bTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.024, 10), gunMetal);
    bTurret.position.set(0, 0.118, -0.01);
    const bEyeGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.022, 14),
      new THREE.MeshBasicMaterial({ color: 0x172538, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    bEyeGlass.position.set(0, 0.095, 0.181);

    // Articulated Bolt Assembly (lifts around Z and pulls straight back along +Z!)
    const boltGroup = new THREE.Group();
    boltGroup.position.set(0, 0.032, 0.06);
    const bBoltBody = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.14, 10), chromeSteel);
    bBoltBody.rotation.x = Math.PI / 2;
    bBoltBody.position.z = -0.02;
    const bBoltStem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.055, 8), chromeSteel);
    bBoltStem.rotation.z = Math.PI / 2;
    bBoltStem.position.set(0.028, -0.008, 0.03);
    bBoltStem.rotation.y = -0.2;
    const bBoltKnob = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), darkSteel);
    bBoltKnob.position.set(0.054, -0.012, 0.036);
    boltGroup.add(bBoltBody, bBoltStem, bBoltKnob);

    // Single .308 Brass Cartridge fed during reload
    const boltLoadRound = new THREE.Group();
    const brCase = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.0075, 0.048, 8), brassMat);
    brCase.rotation.x = Math.PI / 2;
    const brTip = new THREE.Mesh(new THREE.ConeGeometry(0.0068, 0.024, 8), copperMat);
    brTip.rotation.x = -Math.PI / 2;
    brTip.position.z = -0.035;
    boltLoadRound.add(brCase, brTip);
    boltLoadRound.visible = false;

    const boltFlash = this._createMuzzleFlash();
    boltFlash.scale.setScalar(1.5);
    boltFlash.position.set(0, 0.032, -0.84);

    bolt_rifle.add(
      bStockBody, bButt, bCheek, bGrip, bReceiver, bBarrel, bBrake,
      bRing1, bRing2, bScopeTube, bScopeObj, bScopeEye, bTurret, bEyeGlass,
      boltGroup, boltLoadRound, boltFlash
    );
    bolt_rifle.position.set(0.26, -0.25, -0.54);
    this.models.bolt_rifle = bolt_rifle;

    // ---------------------------------------------------------------------
    // 3c. AK-47 Rifle (Wood Stock/Handguard, Curved Banana Mag, Side Charging Bolt)
    // ---------------------------------------------------------------------
    const ak47 = new THREE.Group();
    const akRec = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.068, 0.34), darkSteel);
    akRec.position.set(0, 0.008, -0.02);
    const akDust = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.3, 10), gunMetal);
    akDust.rotation.x = Math.PI / 2;
    akDust.position.set(0, 0.04, 0);
    const akStock = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.088, 0.3), woodMat);
    akStock.position.set(0, -0.028, 0.29);
    akStock.rotation.x = 0.14;
    const akGrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.115, 0.055), woodMat);
    akGrip.position.set(0, -0.065, 0.095);
    akGrip.rotation.x = 0.28;
    const akHandLower = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.046, 0.24), woodMat);
    akHandLower.position.set(0, 0.0, -0.3);
    const akHandUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), woodMat);
    akHandUpper.rotation.x = Math.PI / 2;
    akHandUpper.position.set(0, 0.042, -0.3);
    const akBrl = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.014, 0.44, 10), darkSteel);
    akBrl.rotation.x = Math.PI / 2;
    akBrl.position.set(0, 0.016, -0.45);
    const akGas = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 8), gunMetal);
    akGas.rotation.x = Math.PI / 2;
    akGas.position.set(0, 0.042, -0.44);
    const akBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.015, 0.05, 8), chromeSteel);
    akBrake.rotation.x = Math.PI / 2;
    akBrake.position.set(0, 0.016, -0.68);
    const akFs = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.036, 0.022), darkSteel);
    akFs.position.set(0, 0.048, -0.62);
    const akRs = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.016, 0.032), gunMetal);
    akRs.position.set(0, 0.064, -0.14);

    const ak47Bolt = new THREE.Group();
    const akBoltBar = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.016, 0.09), chromeSteel);
    const akBoltKnob = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.012, 0.014), chromeSteel);
    akBoltKnob.position.set(0.016, 0.002, 0.03);
    ak47Bolt.add(akBoltBar, akBoltKnob);
    ak47Bolt.position.set(0.032, 0.026, -0.02);

    const ak47Mag = new THREE.Group();
    const akMagTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.068), darkSteel);
    akMagTop.position.set(0, -0.045, 0);
    const akMagBot = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.125, 0.064), gunMetal);
    akMagBot.position.set(0, -0.145, -0.028);
    akMagBot.rotation.x = -0.32;
    ak47Mag.add(akMagTop, akMagBot);
    ak47Mag.position.set(0, -0.028, -0.11);

    const ak47Flash = this._createMuzzleFlash();
    ak47Flash.scale.setScalar(1.25);
    ak47Flash.position.set(0, 0.016, -0.74);

    ak47.add(
      akRec, akDust, akStock, akGrip, akHandLower, akHandUpper, akBrl, akGas,
      akBrake, akFs, akRs, ak47Bolt, ak47Mag, ak47Flash
    );
    ak47.position.set(0.255, -0.245, -0.53);
    this.models.ak47 = ak47;

    // ---------------------------------------------------------------------
    // 3d. SPAS-12 Combat Shotgun (Perforated Heatshield, Hook Stock, Tube Mag)
    // ---------------------------------------------------------------------
    const spas12 = new THREE.Group();
    const spRec = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.072, 0.34), gunMetal);
    spRec.position.set(0, 0.012, -0.02);
    const spGrip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.12, 0.058), darkGrip);
    spGrip.position.set(0, -0.065, 0.11);
    spGrip.rotation.x = 0.25;
    const spHeat = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.046, 0.36), darkSteel);
    spHeat.position.set(0, 0.024, -0.36);
    const spBrl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 10), darkSteel);
    spBrl.rotation.x = Math.PI / 2;
    spBrl.position.set(0, 0.026, -0.44);
    const spTube = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 10), gunMetal);
    spTube.rotation.x = Math.PI / 2;
    spTube.position.set(0, -0.008, -0.4);
    const spPump = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.048, 0.2), darkGrip);
    spPump.position.set(0, -0.014, -0.32);
    const spFoldTop = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.014, 0.3), chromeSteel);
    spFoldTop.position.set(0, 0.056, 0.02);
    const spHook = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.044, 0.018), darkSteel);
    spHook.position.set(0, 0.074, 0.16);
    const spFs = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.018, 0.02), tritiumMat);
    spFs.position.set(0, 0.052, -0.66);

    const spasBolt = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.018, 0.08), chromeSteel);
    spasBolt.position.set(0.028, 0.022, -0.04);

    const spasFlash = this._createMuzzleFlash();
    spasFlash.scale.setScalar(1.45);
    spasFlash.position.set(0, 0.026, -0.73);

    spas12.add(spRec, spGrip, spHeat, spBrl, spTube, spPump, spFoldTop, spHook, spFs, spasBolt, spasFlash);
    spas12.position.set(0.255, -0.24, -0.52);
    this.models.spas12 = spas12;

    // ---------------------------------------------------------------------
    // 4. Curved Razor Katana (Tsuka wrap, Tsuba guard, Curved Steel Blade + Spine + Kissaki Tip)
    // ---------------------------------------------------------------------
    this.katanaBladeMat = steelMat.clone();
    const katana = new THREE.Group();

    const kHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.27, 10), darkGrip);
    kHandle.position.set(0, -0.155, 0);
    katana.add(kHandle);
    for (let w = 0; w < 6; w++) {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 5, 10), redMat);
      wrap.rotation.x = Math.PI / 2;
      wrap.position.set(0, -0.25 + w * 0.038, 0);
      katana.add(wrap);
    }
    const kPommel = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.018, 0.022, 10), brassMat);
    kPommel.position.set(0, -0.29, 0);
    const kTsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.014, 16), brassMat);
    kTsuba.position.set(0, -0.018, 0);
    const kHabaki = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.036, 0.044), brassMat);
    kHabaki.position.set(0, 0.008, -0.006);
    katana.add(kPommel, kTsuba, kHabaki);

    // 3-segment gently curved katana blade
    const segs = [
      { y: 0.16, z: -0.012, h: 0.30, rx: 0.02, w: 0.04 },
      { y: 0.45, z: -0.002, h: 0.30, rx: 0.055, w: 0.037 },
      { y: 0.73, z: 0.022, h: 0.28, rx: 0.095, w: 0.032 },
    ];
    for (const seg of segs) {
      const g = new THREE.Group();
      g.position.set(0, seg.y, seg.z);
      g.rotation.x = seg.rx;
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.009, seg.h, seg.w), this.katanaBladeMat);
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.012, seg.h, 0.011), spineMat);
      spine.position.z = seg.w * 0.38;
      g.add(edge, spine);
      katana.add(g);
    }
    // Sharp kissaki tip
    const kTip = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.09, 4), this.katanaBladeMat);
    kTip.position.set(0, 0.905, 0.042);
    kTip.rotation.x = 0.14;
    kTip.scale.set(0.42, 1, 1.15);
    katana.add(kTip);

    katana.position.set(0.32, -0.32, -0.5);
    katana.rotation.set(-0.35, -0.22, 0.2);
    this.models.katana = katana;

    // ---------------------------------------------------------------------
    // 5. Fire Axe (Curved Hickory Haft + Overstrike Collar + Pick Poll + Honed Blade)
    // ---------------------------------------------------------------------
    this.axeHeadMat = redMat.clone();
    const axe = new THREE.Group();
    const aHaftLower = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.46, 10), woodMat);
    aHaftLower.position.set(0, -0.06, 0.01);
    aHaftLower.rotation.x = 0.04;
    const aHaftUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.02, 0.36, 10), woodMat);
    aHaftUpper.position.set(0, 0.3, -0.006);
    aHaftUpper.rotation.x = -0.05;
    const aRubberGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.026, 0.22, 10), darkGrip);
    aRubberGrip.position.set(0, -0.18, 0.015);
    aRubberGrip.rotation.x = 0.04;
    const aCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.025, 0.07, 10), darkSteel);
    aCollar.position.set(0, 0.24, -0.004);
    const aHead = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.165, 0.22), this.axeHeadMat);
    aHead.position.set(0, 0.38, -0.045);
    const aEdge = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.185, 0.065), steelMat);
    aEdge.position.set(0, 0.38, -0.17);
    const aSpike = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.13, 4), darkSteel);
    aSpike.rotation.x = Math.PI / 2;
    aSpike.position.set(0, 0.39, 0.1);
    axe.add(aHaftLower, aHaftUpper, aRubberGrip, aCollar, aHead, aEdge, aSpike);
    axe.position.set(0.32, -0.34, -0.52);
    axe.rotation.set(-0.28, -0.15, 0.15);
    this.models.axe = axe;

    // ---------------------------------------------------------------------
    // 6. Gravity Grabber Emitter (3 Angled Prongs + Rotating Plasma Core Ring)
    // ---------------------------------------------------------------------
    const grabber = new THREE.Group();
    const gBody = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.115, 0.38), gunMetal);
    const gTopRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.022, 0.3), darkSteel);
    gTopRail.position.set(0, 0.066, -0.02);
    const gHandle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.13, 0.065), darkGrip);
    gHandle.position.set(0, -0.08, 0.11);
    gHandle.rotation.x = 0.22;
    const gCoreMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const gCore = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 12), gCoreMat);
    gCore.position.set(0, 0.01, -0.22);
    const grabberRing = new THREE.Group();
    grabberRing.position.set(0, 0.01, -0.22);
    const gRingTorus = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.009, 8, 20), gCoreMat);
    grabberRing.add(gRingTorus);
    for (let p = 0; p < 3; p++) {
      const ang = (p / 3) * Math.PI * 2 + Math.PI / 6;
      const prong = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, 0.19), chromeSteel);
      prong.position.set(Math.cos(ang) * 0.072, Math.sin(ang) * 0.072 + 0.01, -0.25);
      prong.rotation.z = ang;
      grabber.add(prong);
    }
    grabber.add(gBody, gTopRail, gHandle, gCore, grabberRing);
    grabber.position.set(0.27, -0.24, -0.48);
    this.models.grabber = grabber;

    // ---------------------------------------------------------------------
    // 7. .50 Desert Eagle (Triangular Barrel, Chrome Slide, Tritium Sights, Bore & Hammer)
    // ---------------------------------------------------------------------
    const deagle = new THREE.Group();
    const dFrame = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.042, 0.3), darkSteel);
    dFrame.position.set(0, 0.005, -0.055);
    const dRail = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.014, 0.12), darkGrip);
    dRail.position.set(0, -0.016, -0.14);
    const dGuard = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.036, 0.072), darkSteel);
    dGuard.position.set(0, -0.032, -0.005);
    const dGripPivot = new THREE.Group();
    dGripPivot.position.set(0, -0.064, 0.064);
    dGripPivot.rotation.x = 0.24;
    const dGrip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.142, 0.078), darkGrip);
    dGripPivot.add(dGrip);
    const deagleMag = new THREE.Group();
    const dmBody = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.132, 0.056), darkSteel);
    const dmBase = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.018, 0.082), darkGrip);
    dmBase.position.y = -0.07;
    const dmRound = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.04, 8), brassMat);
    dmRound.rotation.x = Math.PI / 2;
    dmRound.position.set(0, 0.068, -0.004);
    deagleMag.add(dmBody, dmBase, dmRound);
    deagleMag.position.set(0, -0.006, 0);
    dGripPivot.add(deagleMag);

    const dShroud = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.17, 3), chromeSteel);
    dShroud.rotation.x = Math.PI / 2;
    dShroud.position.set(0, 0.052, -0.155);
    const dBore = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 10), darkGrip);
    dBore.rotation.x = Math.PI / 2;
    dBore.position.set(0, 0.052, -0.236);
    const deagleSlide = new THREE.Group();
    deagleSlide.position.set(0, 0.052, -0.065);
    const dsBody = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.054, 0.34), chromeSteel);
    const dsRib = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.014, 0.28), darkSteel);
    dsRib.position.set(0, 0.032, -0.02);
    for (let s = 0; s < 5; s++) {
      const ser = new THREE.Mesh(new THREE.BoxGeometry(0.059, 0.038, 0.006), darkSteel);
      ser.position.set(0, 0, 0.092 + s * 0.012);
      deagleSlide.add(ser);
    }
    const dsFront = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.015, 0.014), darkSteel);
    dsFront.position.set(0, 0.042, -0.15);
    const dsDot = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.005, 0.004), tritiumMat);
    dsDot.position.set(0, 0.044, -0.142);
    const dsHammer = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.022, 0.018), darkSteel);
    dsHammer.position.set(0, -0.012, 0.172);
    deagleSlide.add(dsBody, dsRib, dsFront, dsDot, dsHammer);
    const deagleFlash = this._createMuzzleFlash();
    deagleFlash.position.set(0, 0.052, -0.29);
    deagle.add(dFrame, dRail, dGuard, dGripPivot, dShroud, dBore, deagleSlide, deagleFlash);
    deagle.position.set(0.24, -0.22, -0.46);
    this.models.deagle = deagle;

    // ---------------------------------------------------------------------
    // 8. Sawed-Off Double-Barrel Shotgun (Twin Bores + Chamber Shells + Hammers)
    // ---------------------------------------------------------------------
    const doubleBarrel = new THREE.Group();
    const dbRec = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.068, 0.16), darkSteel);
    dbRec.position.set(0, 0, 0.07);
    const dbLever = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.055), chromeSteel);
    dbLever.position.set(0, 0.038, 0.09);
    const dbHammerL = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.028, 0.022), darkSteel);
    dbHammerL.position.set(-0.02, 0.04, 0.11);
    dbHammerL.rotation.x = -0.35;
    const dbHammerR = dbHammerL.clone();
    dbHammerR.position.x = 0.02;
    const dbGuard = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.03, 0.068), darkSteel);
    dbGuard.position.set(0, -0.042, 0.09);
    const dbGrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.125, 0.074), woodMat);
    dbGrip.position.set(0, -0.064, 0.18);
    dbGrip.rotation.x = 0.48;

    const dbBarrels = new THREE.Group();
    dbBarrels.position.set(0, 0.02, -0.01);
    const dbBrlL = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.42, 12), gunMetal);
    dbBrlL.rotation.x = Math.PI / 2;
    dbBrlL.position.set(-0.021, 0, -0.2);
    const dbBrlR = dbBrlL.clone();
    dbBrlR.position.x = 0.021;
    const dbBoreL = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.03, 10), darkGrip);
    dbBoreL.rotation.x = Math.PI / 2;
    dbBoreL.position.set(-0.021, 0, -0.4);
    const dbBoreR = dbBoreL.clone();
    dbBoreR.position.x = 0.021;
    const dbRib = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.41), darkSteel);
    dbRib.position.set(0, 0.018, -0.2);
    const dbBead = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 6, 6), brassMat);
    dbBead.position.set(0, 0.026, -0.39);
    const dbFore = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.042, 0.21), woodMat);
    dbFore.position.set(0, -0.02, -0.12);

    const makeChamberShell = (xOff) => {
      const sh = new THREE.Group();
      const plastic = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.055, 8), redMat);
      plastic.rotation.x = Math.PI / 2;
      plastic.position.z = -0.02;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.014, 8), brassMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.z = 0.012;
      sh.add(plastic, rim);
      sh.position.set(xOff, 0, 0.005);
      return sh;
    };
    const dbShellL = makeChamberShell(-0.021);
    const dbShellR = makeChamberShell(0.021);
    dbBarrels.add(dbBrlL, dbBrlR, dbBoreL, dbBoreR, dbRib, dbBead, dbFore, dbShellL, dbShellR);

    const dbFlash = this._createMuzzleFlash();
    dbFlash.scale.setScalar(1.35);
    dbFlash.position.set(0, 0.02, -0.47);
    doubleBarrel.add(dbRec, dbLever, dbHammerL, dbHammerR, dbGuard, dbGrip, dbBarrels, dbFlash);
    doubleBarrel.position.set(0.25, -0.24, -0.48);
    this.models.double_barrel = doubleBarrel;

    // ---------------------------------------------------------------------
    // 9. M134 Minigun (6 Hollowed Barrels, Drive Motor, Ammo Chute, Chainsaw Handle)
    // ---------------------------------------------------------------------
    const minigun = new THREE.Group();
    const mgHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.34, 14), darkSteel);
    mgHousing.rotation.x = Math.PI / 2;
    mgHousing.position.set(0, 0.01, 0.04);
    const mgMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.22, 10), gunMetal);
    mgMotor.rotation.x = Math.PI / 2;
    mgMotor.position.set(0.055, 0.085, 0.01);
    const mgHandleTop = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.088, 0.16), darkGrip);
    mgHandleTop.position.set(-0.02, 0.125, -0.05);
    const mgRearGrip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.14, 0.072), darkGrip);
    mgRearGrip.position.set(0, 0.06, 0.24);
    mgRearGrip.rotation.x = -0.35;
    const minigunDrum = new THREE.Group();
    minigunDrum.position.set(-0.095, -0.11, 0.02);
    const mgDrumBody = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.2, 14), darkSteel);
    mgDrumBody.rotation.z = Math.PI / 2;
    const mgChute = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.11, 0.08), brassMat);
    mgChute.position.set(0.055, 0.08, 0);
    mgChute.rotation.z = -0.45;
    minigunDrum.add(mgDrumBody, mgChute);

    const minigunBarrels = new THREE.Group();
    minigunBarrels.position.set(0, 0.01, -0.13);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const bx = Math.cos(ang) * 0.052;
      const by = Math.sin(ang) * 0.052;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 8), chromeSteel);
      b.rotation.x = Math.PI / 2;
      b.position.set(bx, by, -0.31);
      const bHole = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.02, 6), darkGrip);
      bHole.rotation.x = Math.PI / 2;
      bHole.position.set(bx, by, -0.615);
      minigunBarrels.add(b, bHole);
    }
    const mgClamp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.028, 12), darkSteel);
    mgClamp1.rotation.x = Math.PI / 2;
    mgClamp1.position.set(0, 0, -0.34);
    const mgClamp2 = mgClamp1.clone();
    mgClamp2.position.z = -0.56;
    minigunBarrels.add(mgClamp1, mgClamp2);
    const minigunFlash = this._createMuzzleFlash();
    minigunFlash.scale.setScalar(1.35);
    minigunFlash.position.set(0, 0.01, -0.8);
    minigun.add(mgHousing, mgMotor, mgHandleTop, mgRearGrip, minigunDrum, minigunBarrels, minigunFlash);
    minigun.position.set(0.28, -0.3, -0.56);
    this.models.minigun = minigun;

    // ---------------------------------------------------------------------
    // 10. M79 40mm Break-Action Grenade Launcher (Hollow Bore + Leaf Sight + Round)
    // ---------------------------------------------------------------------
    const m79 = new THREE.Group();
    const m79Stock = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.095, 0.25), woodMat);
    m79Stock.position.set(0, -0.028, 0.26);
    m79Stock.rotation.x = 0.16;
    const m79Rec = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.084, 0.15), darkSteel);
    m79Rec.position.set(0, 0.01, 0.07);
    const m79Guard = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.032, 0.068), darkSteel);
    m79Guard.position.set(0, -0.042, 0.09);
    const m79Barrel = new THREE.Group();
    m79Barrel.position.set(0, 0.022, 0);
    const m79Tube = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.42, 14), gunMetal);
    m79Tube.rotation.x = Math.PI / 2;
    m79Tube.position.set(0, 0, -0.2);
    const m79Bore = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.04, 12), darkGrip);
    m79Bore.rotation.x = Math.PI / 2;
    m79Bore.position.set(0, 0, -0.395);
    const m79Fore = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.044, 0.19), woodMat);
    m79Fore.position.set(0, -0.026, -0.14);
    const m79Sight = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.048, 0.012), darkSteel);
    m79Sight.position.set(0, 0.056, -0.06);
    const m79Round = new THREE.Group();
    const m79Casing = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.055, 10), brassMat);
    m79Casing.rotation.x = Math.PI / 2;
    const m79Nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), new THREE.MeshStandardMaterial({ color: 0x45583a, roughness: 0.45 }));
    m79Nose.position.z = -0.03;
    m79Round.add(m79Casing, m79Nose);
    m79Round.position.set(0, 0, -0.02);
    m79Barrel.add(m79Tube, m79Bore, m79Fore, m79Sight, m79Round);
    const m79Flash = this._createMuzzleFlash();
    m79Flash.position.set(0, 0.022, -0.45);
    m79.add(m79Stock, m79Rec, m79Guard, m79Barrel, m79Flash);
    m79.position.set(0.25, -0.24, -0.5);
    this.models.grenade_launcher = m79;

    // ---------------------------------------------------------------------
    // 11. Combat Knife (Beveled Tanto + Fuller + Serrations + Pommel)
    // ---------------------------------------------------------------------
    const knifeBladeMat = steelMat.clone();
    const combatKnife = new THREE.Group();
    const ckHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.16, 10), darkGrip);
    ckHandle.position.set(0, -0.09, 0);
    const ckPommel = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.03, 6), darkSteel);
    ckPommel.rotation.x = Math.PI;
    ckPommel.position.set(0, -0.185, 0);
    const ckGuard = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.014, 0.068), darkSteel);
    const ckBlade = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.22, 0.036), knifeBladeMat);
    ckBlade.position.set(0, 0.12, -0.002);
    const ckFuller = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.16, 0.01), darkSteel);
    ckFuller.position.set(0, 0.11, 0.006);
    const ckTip = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.08, 4), knifeBladeMat);
    ckTip.position.set(0, 0.268, -0.004);
    ckTip.scale.set(0.32, 1, 1);
    combatKnife.add(ckHandle, ckPommel, ckGuard, ckBlade, ckFuller, ckTip);
    combatKnife.position.set(0.27, -0.26, -0.45);
    combatKnife.rotation.set(-0.25, -0.18, 0.22);
    this.models.combat_knife = combatKnife;

    // ---------------------------------------------------------------------
    // 12. Meat Cleaver (Broad Blade + Honed Edge Bevel + Brass Riveted Tang)
    // ---------------------------------------------------------------------
    const cleaverBladeMat = steelMat.clone();
    const cleaver = new THREE.Group();
    const clHandle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.165, 0.036), woodMat);
    clHandle.position.set(0, -0.082, 0.01);
    for (let r = 0; r < 3; r++) {
      const riv = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.034, 6), brassMat);
      riv.rotation.z = Math.PI / 2;
      riv.position.set(0, -0.13 + r * 0.045, 0.01);
      cleaver.add(riv);
    }
    const clBlade = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.26, 0.12), cleaverBladeMat);
    clBlade.position.set(0, 0.12, -0.036);
    const clSpine = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.26, 0.016), spineMat);
    clSpine.position.set(0, 0.12, 0.02);
    const clHole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 8), darkGrip);
    clHole.rotation.z = Math.PI / 2;
    clHole.position.set(0, 0.21, -0.072);
    cleaver.add(clHandle, clBlade, clSpine, clHole);
    cleaver.position.set(0.3, -0.28, -0.48);
    cleaver.rotation.set(-0.22, -0.14, 0.16);
    this.models.cleaver = cleaver;

    // ---------------------------------------------------------------------
    // 13. Heavy Machete (3-Segment Bolo Profile + Sawback + Bolted Grip)
    // ---------------------------------------------------------------------
    const macheteBladeMat = spineMat.clone();
    const machete = new THREE.Group();
    const mcHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.18, 8), darkGrip);
    mcHandle.position.set(0, -0.1, 0);
    const mcGuard = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.072), darkSteel);
    mcGuard.position.set(0, -0.006, -0.006);
    const mcSeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.26, 0.056), macheteBladeMat);
    mcSeg1.position.set(0, 0.13, -0.01);
    const mcSeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.28, 0.074), macheteBladeMat);
    mcSeg2.position.set(0, 0.39, -0.016);
    const mcTip = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.095, 4), macheteBladeMat);
    mcTip.position.set(0, 0.57, -0.02);
    mcTip.scale.set(0.24, 1, 1);
    machete.add(mcHandle, mcGuard, mcSeg1, mcSeg2, mcTip);
    machete.position.set(0.31, -0.31, -0.5);
    machete.rotation.set(-0.32, -0.2, 0.18);
    this.models.machete = machete;

    // ---------------------------------------------------------------------
    // 14. Chainsaw (Vented Cowl + Muffler + Handguard + Curved Nose + 16 Teeth)
    // ---------------------------------------------------------------------
    const chainsawBladeMat = steelMat.clone();
    const chainsaw = new THREE.Group();
    const csBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.165, 0.33), redMat);
    csBody.position.set(0, 0, 0.08);
    const csEngine = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.115, 0.18), darkSteel);
    csEngine.position.set(0, 0.042, 0.04);
    const csMuffler = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 8), gunMetal);
    csMuffler.rotation.z = Math.PI / 2;
    csMuffler.position.set(0.095, 0.03, 0.02);
    const csBrake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.022), darkGrip);
    csBrake.position.set(0.01, 0.1, -0.08);
    csBrake.rotation.x = -0.3;
    const csTopBar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 6, 12, Math.PI), darkGrip);
    csTopBar.position.set(-0.02, 0.08, -0.02);
    csTopBar.rotation.z = 0.25;
    const csBar = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.085, 0.52), spineMat);
    csBar.position.set(0.02, -0.01, -0.32);
    const csNose = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.018, 12), chromeSteel);
    csNose.rotation.z = Math.PI / 2;
    csNose.position.set(0.02, -0.01, -0.58);
    const chainsawTeeth = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const tTop = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.024), chainsawBladeMat);
      tTop.position.set(0.02, 0.038, -0.1 - i * 0.062);
      const tBot = tTop.clone();
      tBot.position.y = -0.058;
      chainsawTeeth.add(tTop, tBot);
    }
    chainsaw.add(csBody, csEngine, csMuffler, csBrake, csTopBar, csBar, csNose, chainsawTeeth);
    chainsaw.position.set(0.28, -0.3, -0.54);
    chainsaw.rotation.set(0.06, -0.08, 0.04);
    this.models.chainsaw = chainsaw;

    // ---------------------------------------------------------------------
    // 15. Aluminum Baseball Bat (Pommel Knob + Tape Grip + Tapered Alloy + Stripes)
    // ---------------------------------------------------------------------
    const bat = new THREE.Group();
    const batKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.018, 10), chromeSteel);
    batKnob.position.set(0, -0.265, 0);
    const batGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.24, 10), darkGrip);
    batGrip.position.set(0, -0.14, 0);
    const batShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.018, 0.58, 14), chromeSteel);
    batShaft.position.set(0, 0.27, 0);
    const batStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.0345, 0.032, 0.065, 14), redMat);
    batStripe.position.set(0, 0.44, 0);
    const batCap = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), darkGrip);
    batCap.position.set(0, 0.56, 0);
    bat.add(batKnob, batGrip, batShaft, batStripe, batCap);
    bat.position.set(0.31, -0.3, -0.5);
    bat.rotation.set(-0.34, -0.16, 0.24);
    this.models.baseball_bat = bat;

    // ---------------------------------------------------------------------
    // 16. Steel Crowbar (Gooseneck Hook + Claw + Rubber Grip)
    // ---------------------------------------------------------------------
    const crowbar = new THREE.Group();
    const cbShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.64, 6), redMat);
    cbShaft.position.set(0, 0.14, 0);
    const cbGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.18, 8), darkGrip);
    cbGrip.position.set(0, -0.02, 0);
    const cbBend = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.015, 6, 12, Math.PI * 0.9), spineMat);
    cbBend.rotation.y = Math.PI / 2;
    cbBend.position.set(0, 0.46, -0.048);
    const cbChisel = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.085, 0.018), spineMat);
    cbChisel.position.set(0, -0.2, 0.016);
    cbChisel.rotation.x = -0.35;
    crowbar.add(cbShaft, cbGrip, cbBend, cbChisel);
    crowbar.position.set(0.3, -0.28, -0.48);
    crowbar.rotation.set(-0.28, -0.16, 0.18);
    this.models.crowbar = crowbar;

    // ---------------------------------------------------------------------
    // 17. Heavy Sledgehammer (Overstrike Collar + Forged Octagonal Maul)
    // ---------------------------------------------------------------------
    const sledge = new THREE.Group();
    const shHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.84, 10), woodMat);
    shHandle.position.set(0, 0.12, 0);
    const shCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.026, 0.12, 10), darkGrip);
    shCollar.position.set(0, 0.4, 0);
    const shHead = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.115, 0.26), darkSteel);
    shHead.position.set(0, 0.52, -0.01);
    const shFaceF = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.035, 8), chromeSteel);
    shFaceF.rotation.x = Math.PI / 2;
    shFaceF.position.set(0, 0.52, -0.15);
    const shFaceB = shFaceF.clone();
    shFaceB.position.z = 0.13;
    sledge.add(shHandle, shCollar, shHead, shFaceF, shFaceB);
    sledge.position.set(0.33, -0.35, -0.54);
    sledge.rotation.set(-0.3, -0.14, 0.16);
    this.models.sledgehammer = sledge;

    // ---------------------------------------------------------------------
    // 18. Frag Grenade (Segmented Pineapple Body + Brass Collar + Removable Pin)
    // ---------------------------------------------------------------------
    const grenadeMat = new THREE.MeshStandardMaterial({ color: 0x3f4d36, roughness: 0.62, metalness: 0.28 });
    const frag = new THREE.Group();
    const frBody = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), grenadeMat);
    frBody.scale.set(1, 1.24, 1);
    for (let ry = -0.03; ry <= 0.031; ry += 0.03) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.007, 5, 12), grenadeMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = ry;
      frag.add(band);
    }
    const frCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.025, 10), brassMat);
    frCollar.position.set(0, 0.072, 0);
    const frSpoon = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.078, 0.042), darkSteel);
    frSpoon.position.set(0.022, 0.046, 0.024);
    const fragPin = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.004, 6, 14), chromeSteel);
    fragPin.position.set(-0.028, 0.08, 0);
    frag.add(frBody, frCollar, frSpoon, fragPin);
    frag.position.set(0.24, -0.24, -0.44);
    frag.rotation.set(0.1, -0.2, 0.08);
    this.models.frag_grenade = frag;

    // ---------------------------------------------------------------------
    // 19. Throwing Knife (Spear Blade + Paracord Handle + Pommel Ring)
    // ---------------------------------------------------------------------
    const tKnife = new THREE.Group();
    const tkGrip = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.11, 0.025), darkGrip);
    tkGrip.position.set(0, -0.07, 0);
    const tkRing = new THREE.Mesh(new THREE.TorusGeometry(0.015, 0.004, 6, 12), chromeSteel);
    tkRing.position.set(0, -0.14, 0);
    const tkBlade = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.18, 0.034), steelMat);
    tkBlade.position.set(0, 0.075, 0);
    const tkTip = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.072, 4), steelMat);
    tkTip.position.set(0, 0.195, 0);
    tkTip.scale.set(0.28, 1, 1);
    tKnife.add(tkGrip, tkRing, tkBlade, tkTip);
    tKnife.position.set(0.24, -0.23, -0.44);
    tKnife.rotation.set(-0.45, -0.25, 0.35);
    this.models.throwing_knife = tKnife;

    // ---------------------------------------------------------------------
    // 20. Heavy Brick (Molded Clay Brick + 3 Core Holes)
    // ---------------------------------------------------------------------
    const brickMat = new THREE.MeshStandardMaterial({ color: 0xa23d2d, map: woodTex, roughness: 0.94, metalness: 0.04 });
    const brick = new THREE.Group();
    const brMesh = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.068, 0.21), brickMat);
    brick.add(brMesh);
    for (let k = -1; k <= 1; k++) {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 8), darkGrip);
      hole.position.set(0, 0, k * 0.056);
      brick.add(hole);
    }
    brick.position.set(0.24, -0.25, -0.44);
    brick.rotation.set(0.12, -0.3, 0.1);
    this.models.brick = brick;

    // ---------------------------------------------------------------------
    // 14. Butterfly Knife / Balisong (Dual Pivoting Handles + Tanto Blade)
    // ---------------------------------------------------------------------
    const baliBladeMat = steelMat.clone();
    const balisong = new THREE.Group();
    const baliBlade = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.22, 0.028), baliBladeMat);
    baliBlade.position.set(0, 0.125, 0);
    const baliTip = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.05, 4), baliBladeMat);
    baliTip.scale.set(0.32, 1, 1);
    baliTip.position.set(0, 0.255, 0);
    const baliHandleA = new THREE.Group();
    baliHandleA.position.set(0, 0.012, -0.01);
    const bhA = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.22, 0.018), chromeSteel);
    bhA.position.set(0, -0.11, 0);
    baliHandleA.add(bhA);
    const baliHandleB = new THREE.Group();
    baliHandleB.position.set(0, 0.012, 0.01);
    const bhB = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.22, 0.018), gunMetal);
    bhB.position.set(0, -0.11, 0);
    baliHandleB.add(bhB);
    balisong.add(baliBlade, baliTip, baliHandleA, baliHandleB);
    balisong.position.set(0.26, -0.25, -0.44);
    balisong.rotation.set(-0.24, -0.2, 0.2);
    this.models.balisong = balisong;

    // ---------------------------------------------------------------------
    // 15. Tactical Tomahawk (Bearded Steel Head + Rear Spike + Grip Haft)
    // ---------------------------------------------------------------------
    const tomahawkBladeMat = darkSteel.clone();
    const tomahawk = new THREE.Group();
    const tmHaft = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.56, 0.044), darkGrip);
    tmHaft.position.set(0, -0.04, 0);
    const tmHead = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.092, 0.145), tomahawkBladeMat);
    tmHead.position.set(0, 0.22, -0.045);
    const tmEdge = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.115, 0.036), steelMat);
    tmEdge.position.set(0, 0.215, -0.12);
    const tmSpike = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.09, 4), tomahawkBladeMat);
    tmSpike.rotation.x = Math.PI / 2;
    tmSpike.position.set(0, 0.225, 0.068);
    tomahawk.add(tmHaft, tmHead, tmEdge, tmSpike);
    tomahawk.position.set(0.3, -0.3, -0.48);
    tomahawk.rotation.set(-0.28, -0.16, 0.18);
    this.models.tomahawk = tomahawk;

    // ---------------------------------------------------------------------
    // 16. Cast Iron Frying Pan (Skillet Dish, Rim & Riveted Handle)
    // ---------------------------------------------------------------------
    const panIronMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.52, metalness: 0.72 });
    const frying_pan = new THREE.Group();
    const fpHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.28, 8), panIronMat);
    fpHandle.position.set(0, -0.02, 0);
    const fpDish = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.135, 0.048, 18), panIronMat);
    fpDish.rotation.z = Math.PI / 2;
    fpDish.position.set(0, 0.24, -0.015);
    const fpInner = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.138, 0.016, 18), darkSteel);
    fpInner.rotation.z = Math.PI / 2;
    fpInner.position.set(0.02, 0.24, -0.015);
    frying_pan.add(fpHandle, fpDish, fpInner);
    frying_pan.position.set(0.3, -0.28, -0.48);
    frying_pan.rotation.set(-0.28, -0.18, 0.2);
    this.models.frying_pan = frying_pan;

    // ---------------------------------------------------------------------
    // 17. Solid Brass Knuckles (4-Ring Knuckle Duster + Palm Brace)
    // ---------------------------------------------------------------------
    const brass_knuckles = new THREE.Group();
    const bkPalm = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.024, 0.022), brassMat);
    bkPalm.position.set(0, -0.018, 0.012);
    brass_knuckles.add(bkPalm);
    for (let r = 0; r < 4; r++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0055, 6, 12), brassMat);
      ring.position.set(-0.036 + r * 0.024, 0.012, -0.012);
      brass_knuckles.add(ring);
    }
    brass_knuckles.position.set(0.23, -0.27, -0.41);
    brass_knuckles.rotation.set(-0.12, -0.1, 0.08);
    this.models.brass_knuckles = brass_knuckles;

    this.bladeBloodMats = [
      { mat: this.katanaBladeMat, baseHex: 0xeaf1f8, bloodHex: 0x7c060e, mult: 0.85 },
      { mat: this.axeHeadMat, baseHex: 0xb91c1c, bloodHex: 0x4a0207, mult: 0.75 },
      { mat: knifeBladeMat, baseHex: 0xeaf1f8, bloodHex: 0x7c060e, mult: 0.85 },
      { mat: baliBladeMat, baseHex: 0xeaf1f8, bloodHex: 0x7c060e, mult: 0.85 },
      { mat: cleaverBladeMat, baseHex: 0xeaf1f8, bloodHex: 0x7c060e, mult: 0.88 },
      { mat: macheteBladeMat, baseHex: 0x5c6775, bloodHex: 0x7c060e, mult: 0.82 },
      { mat: tomahawkBladeMat, baseHex: 0x20252e, bloodHex: 0x7c060e, mult: 0.86 },
      { mat: chainsawBladeMat, baseHex: 0xeaf1f8, bloodHex: 0x8b0610, mult: 0.92 },
    ];

    // Store animated sub-parts for gunplay & reload animations
    this.parts = {
      pistolSlide,
      pistolMag,
      pistolFlash,
      deagleSlide,
      deagleMag,
      deagleFlash,
      revolverCrane,
      revolverCylinder,
      revolverChambers,
      revolverHammer,
      revolverSpeedloader,
      revolverFlash,
      smgBolt,
      smgMag,
      smgFlash,
      shotgunPump,
      shotgunLoadShell,
      shotgunFlash,
      spasBolt,
      spasFlash,
      dbBarrels,
      dbShellL,
      dbShellR,
      dbFlash,
      rifleBolt,
      rifleMag,
      rifleFlash,
      ak47Bolt,
      ak47Mag,
      ak47Flash,
      boltGroup,
      boltLoadRound,
      boltFlash,
      minigunBarrels,
      minigunDrum,
      minigunFlash,
      m79Barrel,
      m79Round,
      m79Flash,
      chainsawTeeth,
      baliHandleA,
      baliHandleB,
      grabberRing,
      grabberCore: gCore,
      fragPin,
    };

    Object.values(this.models).forEach((m) => {
      m.visible = false;
      this.vmRoot.add(m);
    });
  }

  _createHandRig(side) {
    const root = new THREE.Group();
    const gloveMat = new THREE.MeshStandardMaterial({ color: 0x1c1f26, roughness: 0.75 });
    const knuckleMat = new THREE.MeshStandardMaterial({ color: 0x2c323d, roughness: 0.42, metalness: 0.4 });

    // Sleeved tactical forearm extending backward toward player's shoulder (+Z)
    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.054, 0.42, 10),
      this.fpSleeveMat
    );
    forearm.rotation.x = Math.PI / 2 - 0.14;
    forearm.rotation.z = -side * 0.16;
    forearm.position.set(side * 0.032, -0.032, 0.24);

    // Wrist strap + tactical watch on left wrist
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.039, 0.043, 0.052, 10),
      this.fpCuffMat
    );
    cuff.rotation.x = Math.PI / 2 - 0.1;
    cuff.position.set(side * 0.008, -0.006, 0.046);
    if (side < 0) {
      const watch = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.01, 0.026), knuckleMat);
      watch.position.set(-0.012, 0.038, 0.045);
      const face = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.004, 0.018), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      face.position.set(-0.012, 0.042, 0.045);
      root.add(watch, face);
    }

    // Fingerless tactical glove palm + armored knuckle guard + sculpted finger digits
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.04, 0.074), gloveMat);
    palm.position.set(0, 0, -0.01);

    const knuckles = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.016, 0.026), knuckleMat);
    knuckles.position.set(0, 0.018, -0.038);

    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.03, 0.048), this.fpSkinMat);
    fingers.position.set(-side * 0.016, -0.014, -0.062);
    fingers.rotation.x = -0.52;
    fingers.rotation.y = side * 0.35;

    const indexFinger = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.034, 4, 6), this.fpSkinMat);
    indexFinger.position.set(-side * 0.022, 0.004, -0.068);
    indexFinger.rotation.x = Math.PI / 2 - 0.25;

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.036, 4, 6), this.fpSkinMat);
    thumb.position.set(-side * 0.028, 0.016, -0.025);
    thumb.rotation.x = Math.PI / 2 - 0.25;
    thumb.rotation.z = side * 0.55;

    root.add(forearm, cuff, palm, knuckles, fingers, indexFinger, thumb);
    return root;
  }

  _buildFirstPersonHands() {
    this.fpSleeveMat = new THREE.MeshStandardMaterial({ color: 0x1e232b, roughness: 0.88 });
    this.fpCuffMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.78 });
    this.fpSkinMat = new THREE.MeshStandardMaterial({ color: 0xdca888, roughness: 0.56 });

    this.fpRightHand = this._createHandRig(1);
    this.fpLeftHand = this._createHandRig(-1);
    this.vmRoot.add(this.fpRightHand, this.fpLeftHand);

    this.handPoses = {
      pistol: {
        rPos: [0.244, -0.278, -0.37],
        rRot: [-0.22, 0.08, 0.06],
        lPos: [0.188, -0.294, -0.382],
        lRot: [-0.24, -0.52, -0.38],
      },
      revolver: {
        rPos: [0.244, -0.285, -0.35],
        rRot: [-0.25, 0.08, 0.06],
        lPos: [0.19, -0.305, -0.365],
        lRot: [-0.24, -0.5, -0.36],
      },
      smg: {
        rPos: [0.242, -0.304, -0.37],
        rRot: [-0.24, 0.06, 0.05],
        lPos: [0.2, -0.246, -0.635],
        lRot: [0.05, -0.36, -0.26],
      },
      shotgun: {
        rPos: [0.264, -0.296, -0.328],
        rRot: [-0.28, 0.05, 0.06],
        lPos: [0.22, -0.272, -0.73],
        lRot: [0.04, -0.36, -0.28],
      },
      rifle: {
        rPos: [0.254, -0.312, -0.395],
        rRot: [-0.24, 0.06, 0.05],
        lPos: [0.2, -0.254, -0.77],
        lRot: [0.05, -0.38, -0.26],
      },
      bolt_rifle: {
        rPos: [0.262, -0.312, -0.345],
        rRot: [-0.28, 0.05, 0.05],
        lPos: [0.215, -0.262, -0.75],
        lRot: [0.05, -0.38, -0.26],
      },
      katana: {
        rPos: [0.326, -0.36, -0.45],
        rRot: [-0.35, -0.22, 0.2],
        lPos: [0.265, -0.45, -0.405],
        lRot: [-0.32, -0.38, -0.15],
      },
      axe: {
        rPos: [0.322, -0.34, -0.495],
        rRot: [-0.28, -0.15, 0.15],
        lPos: [0.252, -0.455, -0.435],
        lRot: [-0.25, -0.35, -0.15],
      },
      grabber: {
        rPos: [0.274, -0.282, -0.35],
        rRot: [-0.2, 0.05, 0.05],
        lPos: [0.195, -0.275, -0.515],
        lRot: [0.04, -0.42, -0.25],
      },
      deagle: {
        rPos: [0.244, -0.28, -0.36],
        rRot: [-0.22, 0.08, 0.06],
        lPos: [0.188, -0.296, -0.375],
        lRot: [-0.24, -0.52, -0.38],
      },
      double_barrel: {
        rPos: [0.252, -0.298, -0.33],
        rRot: [-0.26, 0.05, 0.06],
        lPos: [0.215, -0.268, -0.62],
        lRot: [0.04, -0.36, -0.28],
      },
      minigun: {
        rPos: [0.28, -0.26, -0.33],
        rRot: [-0.15, 0.06, 0.05],
        lPos: [0.23, -0.18, -0.62],
        lRot: [0.2, -0.32, -0.3],
      },
      grenade_launcher: {
        rPos: [0.254, -0.295, -0.34],
        rRot: [-0.24, 0.05, 0.05],
        lPos: [0.21, -0.27, -0.64],
        lRot: [0.04, -0.36, -0.26],
      },
      combat_knife: {
        rPos: [0.274, -0.33, -0.43],
        rRot: [-0.25, -0.18, 0.22],
        lPos: [-0.26, -0.36, -0.46],
        lRot: [-0.18, 0.28, 0.16],
      },
      cleaver: {
        rPos: [0.304, -0.35, -0.45],
        rRot: [-0.22, -0.14, 0.16],
        lPos: [-0.26, -0.38, -0.46],
        lRot: [-0.16, 0.28, 0.16],
      },
      machete: {
        rPos: [0.314, -0.36, -0.46],
        rRot: [-0.32, -0.2, 0.18],
        lPos: [-0.26, -0.38, -0.46],
        lRot: [-0.18, 0.26, 0.15],
      },
      chainsaw: {
        rPos: [0.28, -0.32, -0.38],
        rRot: [-0.12, 0.05, 0.05],
        lPos: [0.22, -0.2, -0.58],
        lRot: [0.18, -0.32, -0.22],
      },
      baseball_bat: {
        rPos: [0.312, -0.35, -0.46],
        rRot: [-0.34, -0.16, 0.24],
        lPos: [0.26, -0.44, -0.42],
        lRot: [-0.28, -0.35, -0.15],
      },
      crowbar: {
        rPos: [0.304, -0.35, -0.45],
        rRot: [-0.28, -0.16, 0.18],
        lPos: [-0.25, -0.38, -0.46],
        lRot: [-0.18, 0.26, 0.16],
      },
      sledgehammer: {
        rPos: [0.332, -0.35, -0.49],
        rRot: [-0.3, -0.14, 0.16],
        lPos: [0.258, -0.46, -0.43],
        lRot: [-0.26, -0.35, -0.15],
      },
      frag_grenade: {
        rPos: [0.245, -0.275, -0.42],
        rRot: [-0.1, -0.15, 0.1],
        lPos: [-0.24, -0.34, -0.44],
        lRot: [-0.15, 0.22, 0.14],
      },
      throwing_knife: {
        rPos: [0.245, -0.27, -0.42],
        rRot: [-0.28, -0.22, 0.25],
        lPos: [-0.24, -0.34, -0.44],
        lRot: [-0.15, 0.22, 0.14],
      },
      brick: {
        rPos: [0.245, -0.28, -0.41],
        rRot: [-0.12, -0.22, 0.1],
        lPos: [-0.24, -0.35, -0.44],
        lRot: [-0.16, 0.22, 0.14],
      },
      ak47: {
        rPos: [0.256, -0.312, -0.39],
        rRot: [-0.24, 0.06, 0.05],
        lPos: [0.204, -0.252, -0.76],
        lRot: [0.05, -0.38, -0.26],
      },
      spas12: {
        rPos: [0.258, -0.298, -0.34],
        rRot: [-0.26, 0.05, 0.06],
        lPos: [0.214, -0.268, -0.72],
        lRot: [0.04, -0.36, -0.28],
      },
      balisong: {
        rPos: [0.264, -0.32, -0.42],
        rRot: [-0.24, -0.2, 0.2],
        lPos: [-0.25, -0.35, -0.45],
        lRot: [-0.18, 0.26, 0.16],
      },
      tomahawk: {
        rPos: [0.304, -0.34, -0.46],
        rRot: [-0.28, -0.16, 0.18],
        lPos: [-0.26, -0.38, -0.46],
        lRot: [-0.18, 0.26, 0.16],
      },
      frying_pan: {
        rPos: [0.304, -0.34, -0.45],
        rRot: [-0.28, -0.18, 0.2],
        lPos: [-0.25, -0.38, -0.46],
        lRot: [-0.18, 0.26, 0.16],
      },
      brass_knuckles: {
        rPos: [0.23, -0.28, -0.39],
        rRot: [-0.12, -0.1, 0.08],
        lPos: [-0.22, -0.28, -0.44],
        lRot: [-0.14, 0.22, -0.15],
      },
    };
  }

  _applyDefaultHandPose(weaponId) {
    const pose = this.handPoses?.[weaponId];
    if (!pose) return;
    this.fpRightHand.position.set(...pose.rPos);
    this.fpRightHand.rotation.set(...pose.rRot);
    this.fpLeftHand.position.set(...pose.lPos);
    this.fpLeftHand.rotation.set(...pose.lRot);
    this.fpLeftHand.visible = true;
    this.fpRightHand.visible = true;
  }

  _resetNonAdsWeaponPose(weaponId) {
    const base = NON_ADS_BASE_POSES[weaponId];
    const m = this.models[weaponId];
    if (base && m) {
      m.position.set(...base.pos);
      m.rotation.set(...base.rot);
    }
    this._applyDefaultHandPose(weaponId);
  }

  _buildGrabBeam() {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    const mat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });
    this.grabBeam = new THREE.Line(geo, mat);
    this.grabBeam.visible = false;
    this.grabBeam.frustumCulled = false;
    this.scene.add(this.grabBeam);
  }

  _resetWeaponPartTransforms() {
    const p = this.parts;
    if (!p.pistolSlide) return;

    p.pistolSlide.position.z = -0.055;
    p.pistolMag.position.set(0, -0.008, 0);
    p.pistolMag.visible = true;
    p.pistolFlash.visible = false;

    p.revolverCrane.rotation.set(0, 0, 0);
    p.revolverCylinder.rotation.z = this.revolverCylAngle;
    if (p.revolverChambers) {
      for (let i = 0; i < p.revolverChambers.length; i++) p.revolverChambers[i].visible = true;
    }
    p.revolverHammer.rotation.x = 0;
    p.revolverSpeedloader.visible = false;
    p.revolverFlash.visible = false;

    p.smgBolt.position.set(-0.028, 0.036, -0.17);
    p.smgMag.position.set(0, -0.115, -0.075);
    p.smgMag.rotation.set(0, 0, 0);
    p.smgMag.visible = true;
    p.smgFlash.visible = false;

    p.shotgunPump.position.z = -0.23;
    p.shotgunLoadShell.visible = false;
    p.shotgunFlash.visible = false;

    p.rifleBolt.position.z = -0.01;
    p.rifleMag.position.set(0, -0.115, -0.055);
    p.rifleMag.rotation.set(0, 0, 0);
    p.rifleMag.visible = true;
    p.rifleFlash.visible = false;

    p.boltGroup.position.set(0, 0.032, 0.06);
    p.boltGroup.rotation.set(0, 0, 0);
    p.boltLoadRound.visible = false;
    p.boltFlash.visible = false;

    if (p.deagleSlide) p.deagleSlide.position.z = -0.065;
    if (p.deagleMag) {
      p.deagleMag.position.set(0, -0.068, 0.064);
      p.deagleMag.visible = true;
    }
    if (p.deagleFlash) p.deagleFlash.visible = false;
    if (p.dbBarrels) p.dbBarrels.rotation.set(0, 0, 0);
    if (p.dbShellL) {
      p.dbShellL.position.set(-0.021, 0, 0.005);
      p.dbShellL.visible = true;
    }
    if (p.dbShellR) {
      p.dbShellR.position.set(0.021, 0, 0.005);
      p.dbShellR.visible = true;
    }
    if (p.dbFlash) p.dbFlash.visible = false;
    if (p.minigunFlash) p.minigunFlash.visible = false;
    if (p.m79Barrel) p.m79Barrel.rotation.set(0, 0, 0);
    if (p.m79Round) {
      p.m79Round.position.set(0, 0, -0.02);
      p.m79Round.visible = true;
    }
    if (p.m79Flash) p.m79Flash.visible = false;
    if (p.ak47Bolt) p.ak47Bolt.position.set(0.032, 0.026, -0.02);
    if (p.ak47Mag) {
      p.ak47Mag.position.set(0, -0.028, -0.11);
      p.ak47Mag.rotation.set(0, 0, 0);
      p.ak47Mag.visible = true;
    }
    if (p.ak47Flash) p.ak47Flash.visible = false;
    if (p.spasBolt) p.spasBolt.position.set(0.028, 0.022, -0.04);
    if (p.spasFlash) p.spasFlash.visible = false;
    if (p.baliHandleA) p.baliHandleA.rotation.set(0, 0, 0);
    if (p.baliHandleB) p.baliHandleB.rotation.set(0, 0, 0);
    if (p.chainsawTeeth) p.chainsawTeeth.position.set(0, 0, 0);
    if (p.fragPin) p.fragPin.position.set(-0.028, 0.08, 0);

    for (const def of WEAPON_DEFS) {
      const mod = this.models[def.id];
      if (!mod) continue;
      if (def.hipPos) {
        mod.position.set(...def.hipPos);
        mod.rotation.set(0, 0, 0);
      } else if (NON_ADS_BASE_POSES[def.id]) {
        mod.position.set(...NON_ADS_BASE_POSES[def.id].pos);
        mod.rotation.set(...NON_ADS_BASE_POSES[def.id].rot);
      }
    }
    this._applyDefaultHandPose(this.current.id);
  }

  selectSlot(index) {
    if (index < 0 || index >= this.hotbar.length) return;
    if (this.grab) this.releaseGrab();
    this.slot = index;
    this.reloading = false;
    this.reloadStage = 0;
    this.inspectTimer = 0;
    this.aiming = false;
    this.adsAlpha = 0;
    this.scopeAlpha = 0;
    this.pumpTimer = 0;
    this.boltCycleTimer = 0;
    this.boltCycleStage = 0;
    this.slideKick = 0;
    this.swingAnim = 0;
    this.equipAnim = 1.0;
    this.cooldown = 0.12;
    this._resetWeaponPartTransforms();
    Object.entries(this.models).forEach(([k, m]) => {
      m.visible = k === this.current.id;
    });
  }

  startReload() {
    const w = this.current;
    const curAmmo = this.getCurrentAmmo();
    if (this.carriedProp || this.carriedRagdoll || this.climbAlpha > 0.35 || this._parkourLock || w.magSize <= 0 || this.reloading || curAmmo >= w.magSize) return;
    this.inspectTimer = 0;
    this.reloading = true;
    this.reloadStartAmmo = curAmmo;
    this.reloadTimer = w.reloadTime;
    this.reloadStage = 0;
    this.pumpTimer = 0;
    this.boltCycleTimer = 0;
  }

  adjustGrabDistance(delta) {
    if (!this.grab) return;
    this.grab.distance = THREE.MathUtils.clamp(this.grab.distance + delta * 0.65, 1.8, 12);
  }

  releaseGrab() {
    this.grab = null;
    if (this.grabBeam) this.grabBeam.visible = false;
  }

  releaseCarriedProp() {
    if (this.carriedProp) {
      this.carriedProp.carried = false;
      this.carriedProp = null;
    }
    if (this.carriedRagdoll) {
      this.carriedRagdoll.ragdoll.carried = false;
      this.carriedRagdoll = null;
    }
  }

  getLookedAtProp(maxDist = 3.3, outHit = null) {
    if (!this.world?.getAllPropMeshes) return null;
    const o = new THREE.Vector3();
    const d = new THREE.Vector3();
    this.camera.getWorldPosition(o);
    this.camera.getWorldDirection(d);
    this.raycaster.set(o, d);
    this.raycaster.far = maxDist;
    const hits = this.raycaster.intersectObjects(this.world.getAllPropMeshes(), false);
    for (const hit of hits) {
      const prop = hit.object.userData?.prop;
      if (prop && !prop.exploded) {
        if (outHit) outHit.distance = hit.distance;
        return prop;
      }
    }
    return null;
  }

  getLookedAtRagdoll(ragdolls, maxDist = 3.4) {
    if (!ragdolls || ragdolls.length === 0) return null;
    const meshes = [];
    for (let i = 0; i < ragdolls.length; i++) {
      const r = ragdolls[i];
      if (!r || r.isPlayerAvatar || r.state === 'alive') continue;
      for (let j = 0; j < r.hitMeshes.length; j++) {
        if (r.hitMeshes[j].visible) meshes.push(r.hitMeshes[j]);
      }
    }
    if (meshes.length === 0) return null;

    const o = new THREE.Vector3();
    const d = new THREE.Vector3();
    this.camera.getWorldPosition(o);
    this.camera.getWorldDirection(d);
    this.raycaster.set(o, d);
    this.raycaster.far = maxDist;
    const hits = this.raycaster.intersectObjects(meshes, false);
    for (const hit of hits) {
      const ud = hit.object.userData;
      if (ud?.ragdoll && ud.ragdoll.state !== 'alive') {
        const ragdoll = ud.ragdoll;
        let nodeIdx = ud.nodeA ?? 2;
        if (!ragdoll.severedNodes?.has(2) && !ragdoll.bones?.[1]?.broken && !ragdoll.severedNodes?.has(nodeIdx)) {
          nodeIdx = 2;
        }
        return { ragdoll, nodeIdx, distance: hit.distance };
      }
    }
    return null;
  }

  tryToggleCarryProp(ragdolls = null) {
    if (this.carriedRagdoll) {
      this.carriedRagdoll.ragdoll.carried = false;
      this.carriedRagdoll = null;
      return { action: 'drop_ragdoll' };
    }
    if (this.carriedProp) {
      this.carriedProp.carried = false;
      this.carriedProp.vel.multiplyScalar(0.35);
      this.carriedProp = null;
      return { action: 'drop' };
    }
    const propHit = {};
    const prop = this.getLookedAtProp(3.4, propHit);
    const ragHit = ragdolls ? this.getLookedAtRagdoll(ragdolls, 3.4) : null;

    if (ragHit && (!prop || ragHit.distance <= propHit.distance)) {
      this.aiming = false;
      this.reloading = false;
      this.inspectTimer = 0;
      if (this.grab) this.releaseGrab();
      ragHit.ragdoll.carried = true;
      this.carriedRagdoll = {
        ragdoll: ragHit.ragdoll,
        nodeIdx: ragHit.nodeIdx,
        dist: 1.75,
        label: ragHit.ragdoll.name || 'Dummy',
      };
      this.audio?.playParkourWhoosh?.('vault');
      return { action: 'pickup_ragdoll', ragdoll: ragHit.ragdoll };
    }

    if (!prop) return null;
    this.aiming = false;
    this.reloading = false;
    this.inspectTimer = 0;
    if (this.grab) this.releaseGrab();
    this.carriedProp = prop;
    prop.carried = true;
    prop.vel.set(0, 0, 0);
    this.carryDist = THREE.MathUtils.clamp(1.45 + (prop.radius || 0.5) * 1.1, 1.7, 2.9);
    this.audio?.playParkourWhoosh?.('vault');
    return { action: 'pickup', prop };
  }

  throwCarriedProp() {
    if (this.carriedRagdoll) {
      const { ragdoll, nodeIdx } = this.carriedRagdoll;
      const fwd = new THREE.Vector3();
      this.camera.getWorldDirection(fwd);
      const throwDir = fwd.add(new THREE.Vector3(0, 0.22, 0)).normalize();
      ragdoll.carried = false;
      ragdoll.launchFromGrab(nodeIdx, throwDir, 19.0);
      this.carriedRagdoll = null;
      this.cooldown = 0.24;
      this.audio?.playParkourWhoosh?.('slide');
      return true;
    }
    if (!this.carriedProp) return false;
    const prop = this.carriedProp;
    const fwd = new THREE.Vector3();
    this.camera.getWorldDirection(fwd);
    const mass = prop.mass || 1.2;
    const spd = Math.max(11.5, 20.0 / Math.pow(mass, 0.35));
    prop.vel.copy(fwd).multiplyScalar(spd);
    prop.vel.y += 2.6;
    if (prop.rotVel) {
      prop.rotVel.set(
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 9
      );
    }
    prop.carried = false;
    this.carriedProp = null;
    this.cooldown = 0.22;
    this.audio?.playParkourWhoosh?.('slide');
    return true;
  }

  clearCasings() {
    for (let i = 0; i < this.casings.length; i++) {
      this.scene.remove(this.casings[i].mesh);
    }
    this.casings.length = 0;
  }

  setMaxCasings(limit) {
    this.maxCasings = Math.max(0, Math.round(limit));
    if (this.maxCasings === 0) {
      this.clearCasings();
      return;
    }
    while (this.casings.length > this.maxCasings) {
      const old = this.casings.shift();
      this.scene.remove(old.mesh);
    }
  }

  setRaytracing(enabled, intensity = 1.0) {
    const envMult = enabled ? 1.85 * intensity : 1.0;
    this.vmRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i];
        if (m && 'envMapIntensity' in m) {
          m.envMapIntensity = envMult;
          m.needsUpdate = true;
        }
      }
    });
    if (this.muzzleLight) {
      this.muzzleLight.castShadow = Boolean(enabled && intensity >= 1.35);
    }
  }

  _ejectCasing(weaponId, isLiveRound = false) {
    if (this.maxCasings <= 0) return;
    const portLocal =
      weaponId === 'pistol' || weaponId === 'deagle'
        ? new THREE.Vector3(0.27, -0.17, -0.48)
        : weaponId === 'smg'
        ? new THREE.Vector3(0.27, -0.19, -0.5)
        : weaponId === 'shotgun' || weaponId === 'double_barrel'
        ? new THREE.Vector3(0.29, -0.2, -0.46)
        : weaponId === 'revolver'
        ? new THREE.Vector3(0.14, -0.24, -0.46)
        : weaponId === 'bolt_rifle'
        ? new THREE.Vector3(0.29, -0.19, -0.48)
        : weaponId === 'minigun'
        ? new THREE.Vector3(0.35, -0.27, -0.55)
        : new THREE.Vector3(0.28, -0.2, -0.52);

    if (weaponId !== 'revolver' && this.adsAlpha > 0.01) {
      portLocal.x = THREE.MathUtils.lerp(portLocal.x, 0.035, this.adsAlpha);
      portLocal.y = THREE.MathUtils.lerp(portLocal.y, -0.055, this.adsAlpha);
      portLocal.z = THREE.MathUtils.lerp(portLocal.z, -0.38, this.adsAlpha);
    }

    const worldPos = this.camera.localToWorld(portLocal);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);
    const back = new THREE.Vector3(0, 0, 1).applyQuaternion(this.camera.quaternion);

    const isShell = weaponId === 'shotgun' || weaponId === 'double_barrel';
    const isBoltRound = weaponId === 'bolt_rifle' || weaponId === 'grenade_launcher';
    const isRifleRound = weaponId === 'rifle' || weaponId === 'minigun';
    const isRevolver = weaponId === 'revolver' || weaponId === 'deagle';

    let mesh;
    let radius = 0.0075;
    let halfLen = 0.013;
    if (isShell) {
      mesh = new THREE.Group();
      const plastic = new THREE.Mesh(this.casingAssets.geoShellPlastic, this.casingAssets.shellRedMat);
      plastic.position.y = 0.008;
      const brass = new THREE.Mesh(this.casingAssets.geoShellBrass, this.casingAssets.brassMat);
      brass.position.y = -0.021;
      mesh.add(plastic, brass);
      radius = 0.0135;
      halfLen = 0.029;
    } else if (weaponId === 'revolver' && isLiveRound) {
      mesh = new THREE.Group();
      const brass = new THREE.Mesh(this.casingAssets.geoRevolver, this.casingAssets.brassMat);
      const bullet = new THREE.Mesh(this.casingAssets.geoRevolverBullet, this.casingAssets.copperMat);
      bullet.position.y = 0.025;
      mesh.add(brass, bullet);
      radius = 0.0088;
      halfLen = 0.032;
    } else {
      const geo = isBoltRound
        ? this.casingAssets.geoBolt
        : isRifleRound
        ? this.casingAssets.geoRifle
        : isRevolver
        ? this.casingAssets.geoRevolver
        : this.casingAssets.geoPistol;
      mesh = new THREE.Mesh(geo, this.casingAssets.brassMat);
      radius = isBoltRound ? 0.0095 : isRevolver ? 0.0088 : 0.0078;
      halfLen = isBoltRound ? 0.028 : isRifleRound ? 0.022 : isRevolver ? 0.019 : 0.013;
    }

    mesh.position.copy(worldPos);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    this.scene.add(mesh);

    const vel = isRevolver
      ? new THREE.Vector3()
          .addScaledVector(right, -0.55 + (Math.random() - 0.5) * 0.7)
          .addScaledVector(up, 0.3 + Math.random() * 0.45)
          .addScaledVector(back, 0.75 + Math.random() * 0.45)
      : new THREE.Vector3()
          .addScaledVector(right, (isBoltRound ? 1.7 : 2.1) + Math.random() * 1.1)
          .addScaledVector(up, (isBoltRound ? 1.8 : 1.55) + Math.random() * 0.9)
          .addScaledVector(back, 0.32 + Math.random() * 0.55);

    if (this.casings.length >= this.maxCasings) {
      const old = this.casings.shift();
      this.scene.remove(old.mesh);
    }

    this.casings.push({
      mesh,
      vel,
      rotVel: new THREE.Vector3(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30
      ),
      radius,
      halfLen,
      isShell,
      age: 0,
      maxAge: 240 + Math.random() * 120,
      bounces: 0,
      resting: false,
      laidFlat: false,
      flatYaw: Math.random() * Math.PI * 2,
    });
  }

  _spawnSlashArc(comboStep, isHeavy) {
    const mat = new THREE.MeshBasicMaterial({
      map: SLASH_ARC_TEX,
      color: isHeavy ? 0xff9f9f : 0xfff4f4,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const geo = new THREE.PlaneGeometry(1.55, 1.55);
    const mesh = new THREE.Mesh(geo, mat);

    const origin = new THREE.Vector3();
    const forward = new THREE.Vector3();
    this.camera.getWorldPosition(origin);
    this.camera.getWorldDirection(forward);

    mesh.position.copy(origin).addScaledVector(forward, 1.15);
    mesh.quaternion.copy(this.camera.quaternion);
    mesh.rotateY(Math.PI / 2);

    if (isHeavy) {
      mesh.rotateX(0);
      mesh.scale.set(1.25, 1.25, 1);
    } else if (comboStep === 0) {
      mesh.rotateX(0.68);
    } else {
      mesh.rotateX(-0.68);
      mesh.scale.set(1, -1, 1);
    }

    this.scene.add(mesh);
    this.slashArcs.push({
      mesh,
      forward: forward.clone(),
      age: 0,
      maxAge: isHeavy ? 0.24 : 0.17,
    });
  }

  /**
   * Primary attack (LMB) or Secondary/Heavy attack (RMB)
   */
  triggerAttack(isSecondary, context) {
    const w = this.current;
    if (this.climbAlpha > 0.35 || this._parkourLock || this.cooldown > 0 || this.reloading || this.boltCycleTimer > 0) return null;
    this.inspectTimer = 0;
    if (this.carriedProp || this.carriedRagdoll) {
      if (isSecondary) {
        this.tryToggleCarryProp();
      } else {
        this.throwCarriedProp();
      }
      return null;
    }

    if (w.type === 'grabber') {
      return this._handleGrabber(isSecondary, context);
    }

    if (w.type === 'slash' || w.type === 'blunt') {
      return this._handleMelee(isSecondary, context);
    }

    if (w.type === 'launcher') {
      return this._handleLauncher(isSecondary, context);
    }

    if (w.type === 'throwable') {
      return this._handleThrowable(isSecondary, context);
    }

    // Firearm
    if (isSecondary) return null;
    if ((this.ammoById[w.id] ?? 0) <= 0) {
      this.startReload();
      return null;
    }

    this.ammoById[w.id]--;
    this.cooldown = w.fireRate;
    const adsRecoilMult = 1 - 0.35 * this.adsAlpha;
    this._kickRecoilSpring(w, adsRecoilMult);
    const camRec = this._getRecoilProfile(w);
    const camAdsMult = 1 - 0.38 * this.adsAlpha;
    this.recoilBloom = Math.min(0.055, this.recoilBloom + camRec.bloom * camAdsMult);
    this.slideKick = 1.0;

    this.muzzleLight.intensity =
      w.id === 'double_barrel'
        ? 18
        : w.id === 'bolt_rifle'
        ? 16
        : w.id === 'shotgun' || w.id === 'spas12'
        ? 14
        : w.id === 'deagle'
        ? 13
        : w.id === 'revolver'
        ? 11
        : w.id === 'minigun' || w.id === 'ak47'
        ? 10
        : 8;
    this.muzzleTimer = 0.055;

    const flashMap = {
      pistol: this.parts.pistolFlash,
      deagle: this.parts.deagleFlash,
      revolver: this.parts.revolverFlash,
      smg: this.parts.smgFlash,
      shotgun: this.parts.shotgunFlash,
      spas12: this.parts.spasFlash,
      double_barrel: this.parts.dbFlash,
      rifle: this.parts.rifleFlash,
      ak47: this.parts.ak47Flash,
      bolt_rifle: this.parts.boltFlash,
      minigun: this.parts.minigunFlash,
      grenade_launcher: this.parts.m79Flash,
    };
    const flash = flashMap[w.id];
    if (flash) {
      flash.visible = true;
      flash.rotation.z = Math.random() * Math.PI * 2;
    }

    if (w.id === 'shotgun') {
      this.pumpTimer = 0.52;
      this.pumpSoundPlayed = false;
    } else if (w.id === 'bolt_rifle') {
      if (this.ammoById[w.id] > 0) {
        this.boltCycleTimer = 0.95;
        this.boltCycleStage = 0;
      }
    } else if (w.id === 'revolver') {
      this.revolverCylAngle += Math.PI / 3;
      this.revolverHammerKick = 1.0;
    } else if (w.id === 'minigun') {
      this.minigunSpin = Math.min(42, this.minigunSpin + 24);
      this._ejectCasing(w.id);
    } else if (w.id !== 'double_barrel') {
      this._ejectCasing(w.id === 'spas12' ? 'shotgun' : w.id === 'ak47' ? 'rifle' : w.id);
    }

    this.audio.playGunshot(w.id, 0);

    const origin = new THREE.Vector3();
    const forward = new THREE.Vector3();
    this.camera.getWorldPosition(origin);
    this.camera.getWorldDirection(forward);

    const curSpread =
      (w.adsSpread !== undefined
        ? THREE.MathUtils.lerp(w.spread, w.adsSpread, this.adsAlpha)
        : w.spread) + this.recoilBloom;

    const hits = [];
    const hitTargets = this._collectTargetMeshes(context);
    let splashedPellet = false;

    for (let p = 0; p < w.pellets; p++) {
      const dir = forward.clone();
      dir.x += (Math.random() - 0.5) * curSpread * 2;
      dir.y += (Math.random() - 0.5) * curSpread * 2;
      dir.z += (Math.random() - 0.5) * curSpread * 2;
      dir.normalize();

      this.raycaster.set(origin, dir);
      this.raycaster.far = w.range;

      const staticHit = this.world.raycastStatic(origin, dir, w.range);
      const maxDist = staticHit ? staticHit.distance : w.range;

      const objHits = this.raycaster.intersectObjects(hitTargets, false);
      const validHit = objHits.find((h) => h.distance <= maxDist);

      const closestHitDist = validHit ? validHit.distance : maxDist;
      const waterHit = this.world.raycastWater?.(origin, dir, closestHitDist);
      if (waterHit && !splashedPellet) {
        splashedPellet = w.pellets > 1;
        this.world.spawnWaterSplash?.(
          waterHit.point,
          w.type === 'shotgun' ? 1.15 : w.type === 'sniper' ? 1.55 : 0.75,
          dir,
          this.audio,
          origin
        );
      }

      const endPoint = validHit
        ? validHit.point
        : staticHit
        ? staticHit.point
        : origin.clone().addScaledVector(dir, w.range);

      const startPt = origin
        .clone()
        .addScaledVector(forward, 0.55)
        .add(new THREE.Vector3(this.adsAlpha > 0.5 ? 0 : 0.08, this.adsAlpha > 0.5 ? -0.02 : -0.06, 0));
      this._spawnTracer(startPt, endPoint);

      if (validHit) {
        const ud = validHit.object.userData;
        if (ud.ragdoll) {
          const isShotgunType = w.id === 'shotgun' || w.id === 'double_barrel' || w.id === 'spas12';
          const closeShotgun = isShotgunType && validHit.distance < 6.5;
          const res = ud.ragdoll.applyHit({
            zone: ud.zone,
            boneIndex: ud.boneIndex,
            point: validHit.point,
            dir,
            damage: w.damage,
            force: w.force,
            weaponType: w.type,
            canSever: w.canSever && (isShotgunType ? closeShotgun : true),
            attackerName: context.playerName,
            weaponName: w.name,
          });
          hits.push({
            kind: 'ragdoll',
            ragdoll: ud.ragdoll,
            zone: ud.zone,
            boneIndex: ud.boneIndex,
            point: validHit.point.clone(),
            dir: dir.clone(),
            result: res,
          });
        } else if (ud.prop) {
          this._applyPropHit(ud.prop, validHit.point, dir, 0.65, validHit.distance, w, hits);
        }
      } else if (staticHit) {
        this._spawnSpark(staticHit.point, staticHit.normal);
      }
    }

    if ((this.ammoById[w.id] ?? 0) === 0) {
      this.startReload();
    }

    return {
      weaponId: w.id,
      weaponName: w.name,
      origin,
      forward,
      hits,
      cameraRecoil: { ...camRec, adsMult: camAdsMult },
    };
  }

  _handleLauncher(isSecondary, context) {
    if (isSecondary) return null;
    const w = this.current;
    if ((this.ammoById[w.id] ?? 0) <= 0) {
      this.startReload();
      return null;
    }

    this.ammoById[w.id]--;
    this.cooldown = w.fireRate;
    const adsRecoilMult = 1 - 0.35 * this.adsAlpha;
    this._kickRecoilSpring(w, adsRecoilMult);
    const camRec = this._getRecoilProfile(w);

    this.muzzleLight.intensity = 12;
    this.muzzleTimer = 0.06;
    if (this.parts.m79Flash) {
      this.parts.m79Flash.visible = true;
      this.parts.m79Flash.rotation.z = Math.random() * Math.PI * 2;
    }
    this.audio.playGunshot(w.id, 0);

    const origin = new THREE.Vector3();
    const forward = new THREE.Vector3();
    this.camera.getWorldPosition(origin);
    this.camera.getWorldDirection(forward);

    this._spawnProjectile('40mm', origin, forward, w, context, false);

    if ((this.ammoById[w.id] ?? 0) === 0) {
      this.startReload();
    }
    return {
      weaponId: w.id,
      weaponName: w.name,
      origin,
      forward,
      hits: [],
      cameraRecoil: { ...camRec, adsMult: 1 - 0.38 * adsRecoilMult + 0.38 },
    };
  }

  _handleThrowable(isSecondary, context) {
    const w = this.current;
    if ((this.ammoById[w.id] ?? 0) <= 0) {
      this.startReload();
      return null;
    }

    this.ammoById[w.id]--;
    this.cooldown = w.fireRate;
    this.swingAnim = 1.0;
    this.swingDuration = 0.34;
    this.swingHeavy = Boolean(isSecondary);

    this.audio.playMeleeSwing(false, false, 'throw');

    const origin = new THREE.Vector3();
    const forward = new THREE.Vector3();
    this.camera.getWorldPosition(origin);
    this.camera.getWorldDirection(forward);

    this._spawnProjectile(w.throwKind || 'grenade', origin, forward, w, context, isSecondary);

    if ((this.ammoById[w.id] ?? 0) === 0) {
      this.startReload();
    }
    return {
      weaponId: w.id,
      weaponName: w.name,
      origin,
      forward,
      hits: [],
      cameraRecoil: { ...camRec, adsMult: 1 - 0.38 * adsRecoilMult + 0.38 },
    };
  }

  _spawnProjectile(kind, origin, dir, w, context, isSecondary = false) {
    const startPos = origin.clone().addScaledVector(dir, 0.58);
    let mesh;
    let speed = 19;
    let upBoost = 2.6;
    let radius = 0.08;
    let gravity = 9.81;
    let fuse = -1;
    let ledMat = null;
    const rotVel = new THREE.Vector3();

    if (kind === 'grenade') {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x3f4d36, roughness: 0.65, metalness: 0.25 })
      );
      body.scale.set(1, 1.25, 1);
      ledMat = new THREE.MeshBasicMaterial({ color: 0xff2b3a });
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), ledMat);
      led.position.set(0, 0.082, 0);
      grp.add(body, led);
      mesh = grp;
      speed = isSecondary ? 10.5 : 19.5;
      upBoost = isSecondary ? 2.2 : 3.2;
      radius = 0.08;
      fuse = 2.2;
      rotVel.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
    } else if (kind === '40mm') {
      const grp = new THREE.Group();
      const shell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.11, 10),
        new THREE.MeshStandardMaterial({ color: 0xd4a644, roughness: 0.35, metalness: 0.75 })
      );
      shell.rotation.x = Math.PI / 2;
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0x3b4d3b, roughness: 0.5 })
      );
      tip.position.z = -0.055;
      grp.add(shell, tip);
      mesh = grp;
      speed = 31;
      upBoost = 2.2;
      radius = 0.075;
    } else if (kind === 'knife') {
      const grp = new THREE.Group();
      const kBlade = new THREE.Mesh(
        new THREE.BoxGeometry(0.01, 0.2, 0.036),
        new THREE.MeshStandardMaterial({ color: 0xe2eaf2, roughness: 0.2, metalness: 0.92 })
      );
      const kGrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.014, 0.1, 0.024),
        new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.88 })
      );
      kGrip.position.y = -0.14;
      grp.add(kBlade, kGrip);
      mesh = grp;
      mesh.quaternion.copy(this.camera.quaternion);
      speed = 34;
      upBoost = 1.2;
      gravity = 4.5;
      radius = 0.065;
      rotVel.set(-28, 0, 0);
    } else {
      // brick
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.07, 0.22),
        new THREE.MeshStandardMaterial({ color: 0x9e3b2d, roughness: 0.92, metalness: 0.05 })
      );
      mesh.rotation.set(Math.random(), Math.random(), Math.random());
      speed = isSecondary ? 13 : 23;
      upBoost = 2.5;
      radius = 0.11;
      rotVel.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16);
    }

    mesh.position.copy(startPos);
    this.scene.add(mesh);
    const vel = dir.clone().multiplyScalar(speed);
    vel.y += upBoost;

    this.projectiles.push({
      kind,
      weaponName: w.name,
      damage: w.damage,
      force: w.force,
      attackerName: context?.playerName || 'Player',
      mesh,
      vel,
      rotVel,
      radius,
      gravity,
      fuse,
      nextTickAt: 1.4,
      ledMat,
      age: 0,
      maxAge: 22,
      stuck: false,
      stuckTimer: 0,
      hasHitRagdoll: false,
    });
  }

  _handleMelee(isHeavy, context) {
    const w = this.current;
    const style = w.swingStyle || (w.id === 'katana' ? 'katana' : 'chop');
    const isKatanaLike = style === 'katana';
    const isChainsaw = style === 'chainsaw';
    const isBlunt = w.type === 'blunt';

    if (isChainsaw) {
      this.cooldown = w.fireRate;
      this.swingDuration = 0.11;
      this.chainsawRev = 1.0;
    } else if (style === 'knife' || style === 'punch') {
      this.cooldown = isHeavy ? w.fireRate * 1.45 : w.fireRate;
      this.swingDuration = isHeavy ? 0.32 : 0.22;
    } else if (style === 'heavy_blunt') {
      this.cooldown = isHeavy ? w.fireRate * 1.35 : w.fireRate;
      this.swingDuration = isHeavy ? 0.72 : 0.58;
    } else if (style === 'blunt') {
      this.cooldown = isHeavy ? w.fireRate * 1.38 : w.fireRate;
      this.swingDuration = isHeavy ? 0.5 : 0.36;
    } else {
      this.cooldown = isHeavy ? w.fireRate * 1.45 : w.fireRate;
      this.swingDuration = isHeavy ? 0.5 : isKatanaLike ? 0.34 : 0.38;
    }

    this.swingAnim = 1.0;
    this.swingHeavy = isHeavy;
    if ((isKatanaLike || style === 'knife' || style === 'punch' || w.id === 'crowbar') && !isHeavy) {
      this.comboStep = (this.comboStep + 1) % 2;
    }

    const audioStyle = isChainsaw
      ? 'chainsaw'
      : style === 'knife'
      ? 'knife'
      : isBlunt
      ? 'blunt'
      : 'blade';
    this.audio.playMeleeSwing(isHeavy || style === 'heavy_blunt' || w.id === 'axe', isKatanaLike, audioStyle);

    if (isKatanaLike || style === 'knife') {
      this._spawnSlashArc(this.comboStep, isHeavy);
    }

    const origin = new THREE.Vector3();
    const forward = new THREE.Vector3();
    this.camera.getWorldPosition(origin);
    this.camera.getWorldDirection(forward);

    const offsets = isHeavy
      ? [-0.08, -0.04, 0, 0.04, 0.08]
      : [-0.22, -0.11, 0, 0.11, 0.22];
    const hitTargets = this._collectTargetMeshes(context);
    const hitRagdolls = new Set();
    const hitProps = new Set();
    const hits = [];

    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();

    const slashTangent = isHeavy
      ? up.clone().negate().addScaledVector(forward, 0.35).normalize()
      : right
          .clone()
          .multiplyScalar(this.comboStep === 0 ? -1 : 1)
          .addScaledVector(up, this.comboStep === 0 ? -0.35 : 0.35)
          .addScaledVector(forward, 0.35)
          .normalize();

    for (const off of offsets) {
      const dir = forward
        .clone()
        .addScaledVector(isHeavy ? up : right, off)
        .normalize();
      this.raycaster.set(origin, dir);
      this.raycaster.far = w.range;

      const objHits = this.raycaster.intersectObjects(hitTargets, false);
      if (objHits.length === 0) continue;

      const first = objHits[0];
      const ud = first.object.userData;
      if (ud.ragdoll && !hitRagdolls.has(ud.ragdoll.id)) {
        hitRagdolls.add(ud.ragdoll.id);
        const dmg = w.damage * (isHeavy ? 1.55 : 1.0);
        const hitDir = isBlunt ? forward.clone().lerp(slashTangent, 0.45).normalize() : slashTangent;
        const res = ud.ragdoll.applyHit({
          zone: ud.zone,
          boneIndex: ud.boneIndex,
          point: first.point,
          dir: hitDir,
          damage: dmg,
          force: w.force * (isHeavy ? 1.45 : 1.0),
          weaponType: isBlunt ? 'blunt' : 'slash',
          canSever: w.canSever,
          isHeavy,
          attackerName: context.playerName,
          weaponName: w.name,
        });

        this.recoilOffset = Math.min(0.18, this.recoilOffset + (isChainsaw ? 0.022 : 0.045));

        if (isBlunt) {
          this.audio.playBluntHit(Boolean(w.metallic), 0, Boolean(w.panClang));
        }

        const slashCost = res.severed ? 8.0 : isBlunt ? 2.5 : 5.0;
        const slashUsed = ud.ragdoll.consumeBlood(slashCost);
        const bloodRatio = slashUsed / slashCost;

        if (bloodRatio > 0.05) {
          if (!isBlunt && (isKatanaLike || isChainsaw || res.severed || res.goreTag)) {
            this.blood.spawnBurst(first.point, hitDir, {
              count: Math.max(1, Math.round((res.severed ? 26 : 18) * bloodRatio)),
              speed: 8.2 * (0.45 + 0.55 * bloodRatio),
              spread: 0.48,
              arterial: true,
              mist: Math.round(7 * bloodRatio),
            });
            this.blood.projectExitSplatter(first.point, hitDir, 5.4, 1.15 * bloodRatio);
          }

          if (!isBlunt) {
            this.bladeBlood = Math.min(1, this.bladeBlood + 0.34 * bloodRatio);
            this._updateBladeBloodVisual();
          }
        }

        hits.push({
          kind: 'ragdoll',
          ragdoll: ud.ragdoll,
          zone: ud.zone,
          boneIndex: ud.boneIndex,
          point: first.point.clone(),
          dir: hitDir.clone(),
          result: res,
        });
      } else if (ud.prop && !hitProps.has(ud.prop)) {
        hitProps.add(ud.prop);
        const propScale = isBlunt ? (isHeavy ? 1.55 : 1.25) : isHeavy ? 1.15 : 0.9;
        this._applyPropHit(ud.prop, first.point, forward, propScale, first.distance, w, hits);
        if (isBlunt) {
          this.audio.playBluntHit(Boolean(w.metallic), first.distance, Boolean(w.panClang));
        }
      }
    }

    return {
      weaponId: w.id,
      weaponName: w.name,
      origin,
      forward,
      hits,
    };
  }

  _handleGrabber(isSecondary, context) {
    const origin = new THREE.Vector3();
    const forward = new THREE.Vector3();
    this.camera.getWorldPosition(origin);
    this.camera.getWorldDirection(forward);

    if (this.grab) {
      if (!isSecondary) {
        if (this.grab.kind === 'ragdoll') {
          this.grab.target.launchFromGrab(this.grab.nodeIdx, forward, 28);
          this.audio.playMeleeSwing(true);
        } else if (this.grab.kind === 'prop') {
          this.grab.target.vel.copy(forward).multiplyScalar(22);
          if (this.grab.target.rotVel) {
            this.grab.target.rotVel.set(
              (Math.random() - 0.5) * 10,
              (Math.random() - 0.5) * 10,
              (Math.random() - 0.5) * 10
            );
          }
          this.audio.playMeleeSwing(true);
        }
      }
      this.releaseGrab();
      this.cooldown = 0.2;
      return null;
    }

    const hitTargets = this._collectTargetMeshes(context);
    this.raycaster.set(origin, forward);
    this.raycaster.far = 14;
    const hits = this.raycaster.intersectObjects(hitTargets, false);
    if (hits.length === 0) return null;

    const first = hits[0];
    const ud = first.object.userData;
    if (ud.ragdoll) {
      this.grab = {
        kind: 'ragdoll',
        target: ud.ragdoll,
        nodeIdx: ud.nodeA ?? 2,
        distance: Math.max(2.2, Math.min(8, first.distance)),
      };
      this.cooldown = 0.15;
    } else if (ud.prop) {
      this.grab = {
        kind: 'prop',
        target: ud.prop,
        distance: Math.max(2.2, Math.min(8, first.distance)),
      };
      this.cooldown = 0.15;
    }
    return null;
  }

  _collectTargetMeshes(context) {
    const meshes = [...this.world.getAllPropMeshes()];
    for (const r of context.ragdolls) {
      if (r.id === context.localRagdollId) continue;
      if (r.isPlayerAvatar && !context.pvpEnabled) continue;
      for (const m of r.hitMeshes) {
        if (m.visible) meshes.push(m);
      }
    }
    return meshes;
  }

  _updateBladeBloodVisual() {
    for (const entry of this.bladeBloodMats) {
      entry.mat.color
        .setHex(entry.baseHex)
        .lerp(new THREE.Color(entry.bloodHex), this.bladeBlood * entry.mult);
    }
    if (this.fpSkinMat) {
      this.fpSkinMat.color
        .setHex(0xdca888)
        .lerp(new THREE.Color(0x8c1c22), this.bladeBlood * 0.38);
    }
  }

  _spawnTracer(start, end) {
    const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const mat = new THREE.LineBasicMaterial({ color: 0xffdf8e, transparent: true, opacity: 0.75 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.tracers.push({ line, age: 0, maxAge: 0.065 });
  }

  _applyPropHit(prop, hitPoint, dir, forceScale, distance, w, hits) {
    if (!prop.rotVel) prop.rotVel = new THREE.Vector3();
    const massScale = 1 / Math.pow(prop.mass || 1.2, 0.55);
    prop.vel.addScaledVector(dir, w.force * forceScale * massScale);
    const hitOffset = hitPoint.clone().sub(prop.pos);
    const torque = hitOffset.cross(dir).multiplyScalar(w.force * forceScale * 1.15 * massScale);
    prop.rotVel.add(torque);
    this._spawnSpark(hitPoint, dir.clone().negate());
    this.audio?.playBodyThud?.(Math.min(12, w.force * forceScale * 0.65), distance);
    if (prop.type === 'barrel') {
      prop.hp -= w.damage;
      if (prop.hp <= 0) {
        hits.push({ kind: 'barrel_explode', barrel: prop });
      }
    }
  }

  _spawnSpark(point, normal) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 5, 5),
      new THREE.MeshBasicMaterial({ color: 0xffd27d, transparent: true, opacity: 0.9 })
    );
    mesh.position.copy(point).addScaledVector(normal, 0.04);
    this.scene.add(mesh);
    this.tracers.push({ line: mesh, age: 0, maxAge: 0.09 });
  }

  _updateReloadAnimation(pNorm) {
    const wId = this.current.id;
    const p = this.parts;
    const basePose = this.handPoses[wId];

    if (wId === 'pistol') {
      // Tilt gun sideways-up to inspect grip & magwell (right hand follows grip!)
      const tilt = Math.sin(Math.min(1, pNorm / 0.82) * Math.PI);
      this.models.pistol.rotation.set(0.18 * tilt, 0.42 * tilt, 0.48 * tilt);
      this.models.pistol.position.set(0.24 - 0.04 * tilt, -0.22 + 0.03 * tilt, -0.45);
      this.fpRightHand.position.set(
        basePose.rPos[0] - 0.04 * tilt,
        basePose.rPos[1] + 0.03 * tilt,
        basePose.rPos[2]
      );
      this.fpRightHand.rotation.set(
        basePose.rRot[0] + 0.16 * tilt,
        basePose.rRot[1] + 0.38 * tilt,
        basePose.rRot[2] + 0.45 * tilt
      );

      if (pNorm < 0.14) {
        p.pistolMag.position.y = -0.008;
        p.pistolMag.visible = true;
        const reach = pNorm / 0.14;
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(basePose.lPos[0], 0.18, reach),
          THREE.MathUtils.lerp(basePose.lPos[1], -0.31, reach),
          THREE.MathUtils.lerp(basePose.lPos[2], -0.37, reach)
        );
      } else if (pNorm < 0.44) {
        if (this.reloadStage < 1) {
          this.reloadStage = 1;
          this.audio.playMechClick('mag_out');
        }
        const drop = (pNorm - 0.14) / 0.3;
        p.pistolMag.position.y = -0.008 - drop * 0.25;
        p.pistolMag.visible = true;
        this.fpLeftHand.position.set(0.18 - drop * 0.04, -0.31 - drop * 0.25, -0.37);
      } else if (pNorm < 0.52) {
        p.pistolMag.visible = false;
        this.fpLeftHand.position.set(0.14, -0.56, -0.37);
      } else if (pNorm < 0.75) {
        const ins = (pNorm - 0.52) / 0.23;
        p.pistolMag.visible = true;
        p.pistolMag.position.y = -0.25 + ins * 0.242;
        this.fpLeftHand.position.set(0.14 + ins * 0.04, -0.56 + ins * 0.25, -0.37);
      } else {
        p.pistolMag.position.y = -0.008;
        p.pistolMag.visible = true;
        if (this.reloadStage < 2) {
          this.reloadStage = 2;
          this.audio.playMechClick('mag_in');
        }
      }

      // Slide rack at end of reload — left hand reaches over slide & pulls it back!
      if (pNorm >= 0.78) {
        if (this.reloadStage < 3) {
          this.reloadStage = 3;
          this.audio.playMechClick('slide_rack');
        }
        const rack = Math.sin(((pNorm - 0.78) / 0.22) * Math.PI);
        p.pistolSlide.position.z = -0.055 + rack * 0.052;
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(0.17, basePose.lPos[0], 1 - rack),
          THREE.MathUtils.lerp(-0.18, basePose.lPos[1], 1 - rack),
          THREE.MathUtils.lerp(-0.44 + rack * 0.06, basePose.lPos[2], 1 - rack)
        );
        this.fpLeftHand.rotation.set(-0.08 * rack, -0.55, -0.45);
      } else {
        p.pistolSlide.position.z = -0.055;
      }
    } else if (wId === 'rifle') {
      const tilt = Math.sin(Math.min(1, pNorm / 0.85) * Math.PI);
      this.models.rifle.rotation.set(0.14 * tilt, 0.36 * tilt, 0.42 * tilt);
      this.fpRightHand.rotation.set(
        basePose.rRot[0] + 0.14 * tilt,
        basePose.rRot[1] + 0.34 * tilt,
        basePose.rRot[2] + 0.4 * tilt
      );

      if (pNorm < 0.15) {
        p.rifleMag.position.set(0, -0.115, -0.055);
        p.rifleMag.rotation.set(0, 0, 0);
        p.rifleMag.visible = true;
        const reach = pNorm / 0.15;
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(basePose.lPos[0], 0.19, reach),
          THREE.MathUtils.lerp(basePose.lPos[1], -0.35, reach),
          THREE.MathUtils.lerp(basePose.lPos[2], -0.55, reach)
        );
      } else if (pNorm < 0.46) {
        if (this.reloadStage < 1) {
          this.reloadStage = 1;
          this.audio.playMechClick('mag_out');
        }
        const drop = (pNorm - 0.15) / 0.31;
        p.rifleMag.position.set(0, -0.115 - drop * 0.28, -0.055 - drop * 0.04);
        p.rifleMag.rotation.x = -drop * 0.25;
        p.rifleMag.visible = true;
        this.fpLeftHand.position.set(0.19 - drop * 0.04, -0.35 - drop * 0.27, -0.55 - drop * 0.04);
      } else if (pNorm < 0.52) {
        p.rifleMag.visible = false;
        this.fpLeftHand.position.set(0.15, -0.62, -0.59);
      } else if (pNorm < 0.75) {
        const ins = (pNorm - 0.52) / 0.23;
        p.rifleMag.visible = true;
        p.rifleMag.position.set(0, -0.38 + ins * 0.265, -0.095 + ins * 0.04);
        p.rifleMag.rotation.x = -(1 - ins) * 0.25;
        this.fpLeftHand.position.set(0.15 + ins * 0.04, -0.62 + ins * 0.27, -0.59 + ins * 0.04);
      } else {
        p.rifleMag.position.set(0, -0.115, -0.055);
        p.rifleMag.rotation.set(0, 0, 0);
        p.rifleMag.visible = true;
        if (this.reloadStage < 2) {
          this.reloadStage = 2;
          this.audio.playMechClick('mag_in');
        }
      }

      // Charging handle / bolt pull & release
      if (pNorm >= 0.78) {
        if (this.reloadStage < 3) {
          this.reloadStage = 3;
          this.audio.playMechClick('slide_rack');
        }
        const rack = Math.sin(((pNorm - 0.78) / 0.22) * Math.PI);
        p.rifleBolt.position.z = -0.01 + rack * 0.068;
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(0.22, basePose.lPos[0], 1 - rack),
          THREE.MathUtils.lerp(-0.2, basePose.lPos[1], 1 - rack),
          THREE.MathUtils.lerp(-0.5 + rack * 0.075, basePose.lPos[2], 1 - rack)
        );
      } else {
        p.rifleBolt.position.z = -0.01;
      }
    } else if (wId === 'shotgun') {
      if (pNorm < 0.78) {
        // Tilt sideways to expose underside loading gate and feed 3 shells visibly with left hand
        const tilt = Math.sin(Math.min(1, pNorm / 0.78) * Math.PI);
        this.models.shotgun.rotation.set(0.28 * tilt, 0.32 * tilt, -0.68 * tilt);
        this.models.shotgun.position.set(0.26 - 0.05 * tilt, -0.24 + 0.04 * tilt, -0.52);
        this.fpRightHand.position.set(
          basePose.rPos[0] - 0.05 * tilt,
          basePose.rPos[1] + 0.04 * tilt,
          basePose.rPos[2]
        );
        this.fpRightHand.rotation.set(
          basePose.rRot[0] + 0.26 * tilt,
          basePose.rRot[1] + 0.3 * tilt,
          basePose.rRot[2] - 0.65 * tilt
        );

        const cycle = (pNorm / 0.78) * 3;
        const stepIdx = Math.floor(cycle) + 1;
        const localT = cycle - Math.floor(cycle);
        if (this.reloadStage < stepIdx) {
          this.reloadStage = stepIdx;
          this.audio.playMechClick('shell_insert');
        }
        const shY = THREE.MathUtils.lerp(-0.18, -0.032, localT);
        const shZ = THREE.MathUtils.lerp(0.11, 0.05, localT);
        p.shotgunLoadShell.visible = true;
        p.shotgunLoadShell.position.set(0, shY, shZ);
        p.shotgunLoadShell.rotation.x = 0.35 * (1 - localT);
        this.fpLeftHand.position.set(0.2, -0.22 + shY, -0.52 + shZ);
        this.fpLeftHand.rotation.set(0.15, -0.45, -0.55);
      } else {
        p.shotgunLoadShell.visible = false;
        this.models.shotgun.rotation.set(0, 0, 0);
        this.models.shotgun.position.set(0.26, -0.24, -0.52);
        this.fpRightHand.position.set(...basePose.rPos);
        this.fpRightHand.rotation.set(...basePose.rRot);
        if (this.reloadStage < 4) {
          this.reloadStage = 4;
          this.audio.playMechClick('pump');
        }
        const pumpT = Math.sin(((pNorm - 0.78) / 0.22) * Math.PI);
        p.shotgunPump.position.z = -0.23 + pumpT * 0.095;
        this.fpLeftHand.position.set(
          basePose.lPos[0],
          basePose.lPos[1],
          basePose.lPos[2] + pumpT * 0.095
        );
        this.fpLeftHand.rotation.set(...basePose.lRot);
      }
    } else if (wId === 'ak47') {
      const tilt = Math.sin(Math.min(1, pNorm / 0.85) * Math.PI);
      this.models.ak47.rotation.set(0.14 * tilt, 0.38 * tilt, 0.44 * tilt);
      this.fpRightHand.rotation.set(
        basePose.rRot[0] + 0.14 * tilt,
        basePose.rRot[1] + 0.34 * tilt,
        basePose.rRot[2] + 0.4 * tilt
      );

      if (pNorm < 0.15) {
        p.ak47Mag.position.set(0, -0.028, -0.11);
        p.ak47Mag.rotation.set(0, 0, 0);
        p.ak47Mag.visible = true;
        const reach = pNorm / 0.15;
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(basePose.lPos[0], 0.21, reach),
          THREE.MathUtils.lerp(basePose.lPos[1], -0.35, reach),
          THREE.MathUtils.lerp(basePose.lPos[2], -0.62, reach)
        );
      } else if (pNorm < 0.43) {
        if (this.reloadStage < 1) {
          this.reloadStage = 1;
          this.audio.playMechClick('mag_out');
        }
        const drop = (pNorm - 0.15) / 0.28;
        p.ak47Mag.position.set(0, -0.028 - drop * 0.26, -0.11 - drop * 0.05);
        p.ak47Mag.rotation.x = drop * 0.38;
        p.ak47Mag.visible = true;
        this.fpLeftHand.position.set(0.21 - drop * 0.04, -0.35 - drop * 0.25, -0.62);
      } else if (pNorm < 0.52) {
        p.ak47Mag.visible = false;
        this.fpLeftHand.position.set(0.17, -0.6, -0.62);
      } else if (pNorm < 0.76) {
        const ins = (pNorm - 0.52) / 0.24;
        p.ak47Mag.visible = true;
        p.ak47Mag.position.set(0, -0.288 + ins * 0.26, -0.16 + ins * 0.05);
        p.ak47Mag.rotation.x = (1 - ins) * 0.35;
        this.fpLeftHand.position.set(0.17 + ins * 0.04, -0.6 + ins * 0.25, -0.62);
      } else {
        p.ak47Mag.position.set(0, -0.028, -0.11);
        p.ak47Mag.rotation.set(0, 0, 0);
        p.ak47Mag.visible = true;
        if (this.reloadStage < 2) {
          this.reloadStage = 2;
          this.audio.playMechClick('mag_in');
        }
      }

      if (pNorm >= 0.78) {
        if (this.reloadStage < 3) {
          this.reloadStage = 3;
          this.audio.playMechClick('slide_rack');
        }
        const rack = Math.sin(((pNorm - 0.78) / 0.22) * Math.PI);
        p.ak47Bolt.position.z = -0.02 + rack * 0.075;
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(0.28, basePose.lPos[0], 1 - rack),
          THREE.MathUtils.lerp(-0.2, basePose.lPos[1], 1 - rack),
          THREE.MathUtils.lerp(-0.5 + rack * 0.075, basePose.lPos[2], 1 - rack)
        );
      } else {
        p.ak47Bolt.position.z = -0.02;
      }
    } else if (wId === 'spas12') {
      const tilt = Math.sin(Math.min(1, pNorm / 0.9) * Math.PI);
      this.models.spas12.rotation.set(0.28 * tilt, 0.25 * tilt, 0.65 * tilt);
      this.fpRightHand.rotation.set(
        basePose.rRot[0] + 0.22 * tilt,
        basePose.rRot[1] + 0.24 * tilt,
        basePose.rRot[2] + 0.55 * tilt
      );
      if (pNorm < 0.78) {
        const missing = Math.max(1, 8 - this.reloadStartAmmo);
        const cycle = (pNorm / 0.78) * missing;
        const stepIdx = 1 + Math.floor(cycle);
        const localT = cycle - Math.floor(cycle);
        if (this.reloadStage < stepIdx) {
          this.reloadStage = stepIdx;
          this.audio.playMechClick('shell_insert');
        }
        const thumbUp = Math.sin(localT * Math.PI);
        this.fpLeftHand.position.set(0.2, -0.34 + thumbUp * 0.1, -0.54 + (1 - thumbUp) * 0.06);
        this.fpLeftHand.rotation.set(0.15, -0.45, -0.4);
      } else {
        if (this.reloadStage < 10) {
          this.reloadStage = 10;
          this.audio.playMechClick('slide_rack');
        }
        const rackT = Math.sin(((pNorm - 0.78) / 0.22) * Math.PI);
        p.spasBolt.position.z = -0.04 + rackT * 0.07;
        this.fpLeftHand.position.set(basePose.lPos[0], basePose.lPos[1], basePose.lPos[2]);
        this.fpLeftHand.rotation.set(...basePose.lRot);
      }
    } else if (wId === 'smg') {
      const tilt = Math.sin(Math.min(1, pNorm / 0.85) * Math.PI);
      this.models.smg.rotation.set(0.14 * tilt, 0.34 * tilt, 0.4 * tilt);
      this.fpRightHand.rotation.set(
        basePose.rRot[0] + 0.14 * tilt,
        basePose.rRot[1] + 0.32 * tilt,
        basePose.rRot[2] + 0.38 * tilt
      );

      if (pNorm < 0.14) {
        p.smgMag.position.set(0, -0.115, -0.075);
        p.smgMag.rotation.set(0, 0, 0);
        p.smgMag.visible = true;
        const reach = pNorm / 0.14;
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(basePose.lPos[0], 0.19, reach),
          THREE.MathUtils.lerp(basePose.lPos[1], -0.34, reach),
          THREE.MathUtils.lerp(basePose.lPos[2], -0.54, reach)
        );
      } else if (pNorm < 0.44) {
        if (this.reloadStage < 1) {
          this.reloadStage = 1;
          this.audio.playMechClick('mag_out');
        }
        const drop = (pNorm - 0.14) / 0.3;
        p.smgMag.position.set(0, -0.115 - drop * 0.25, -0.075 - drop * 0.04);
        p.smgMag.rotation.x = -drop * 0.25;
        p.smgMag.visible = true;
        this.fpLeftHand.position.set(0.19 - drop * 0.04, -0.34 - drop * 0.24, -0.54 - drop * 0.04);
      } else if (pNorm < 0.52) {
        p.smgMag.visible = false;
        this.fpLeftHand.position.set(0.15, -0.58, -0.58);
      } else if (pNorm < 0.75) {
        const ins = (pNorm - 0.52) / 0.23;
        p.smgMag.visible = true;
        p.smgMag.position.set(0, -0.35 + ins * 0.235, -0.115 + ins * 0.04);
        p.smgMag.rotation.x = -(1 - ins) * 0.25;
        this.fpLeftHand.position.set(0.15 + ins * 0.04, -0.58 + ins * 0.24, -0.58 + ins * 0.04);
      } else {
        p.smgMag.position.set(0, -0.115, -0.075);
        p.smgMag.rotation.set(0, 0, 0);
        p.smgMag.visible = true;
        if (this.reloadStage < 2) {
          this.reloadStage = 2;
          this.audio.playMechClick('mag_in');
        }
      }

      if (pNorm >= 0.78) {
        if (this.reloadStage < 3) {
          this.reloadStage = 3;
          this.audio.playMechClick('slide_rack');
        }
        const slap = Math.sin(((pNorm - 0.78) / 0.22) * Math.PI);
        p.smgBolt.position.z = -0.17 + slap * 0.055;
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(0.17, basePose.lPos[0], 1 - slap),
          THREE.MathUtils.lerp(-0.18, basePose.lPos[1], 1 - slap),
          THREE.MathUtils.lerp(-0.62 + slap * 0.05, basePose.lPos[2], 1 - slap)
        );
      } else {
        p.smgBolt.position.z = -0.17;
      }
    } else if (wId === 'revolver') {
      // Swing out cylinder, dump spent brass casings, push 6-round speedloader, snap shut!
      const tilt = Math.sin(Math.min(1, pNorm / 0.88) * Math.PI);
      const dumpLift = pNorm > 0.14 && pNorm < 0.4 ? Math.sin(((pNorm - 0.14) / 0.26) * Math.PI) : 0;
      this.models.revolver.position.set(0.24 - 0.05 * tilt, -0.22 + 0.04 * tilt + 0.03 * dumpLift, -0.46);
      this.models.revolver.rotation.set(0.55 * dumpLift + 0.12 * tilt, 0.38 * tilt, -0.55 * tilt);
      this.fpRightHand.position.set(
        basePose.rPos[0] - 0.05 * tilt,
        basePose.rPos[1] + 0.04 * tilt + 0.03 * dumpLift,
        basePose.rPos[2]
      );
      this.fpRightHand.rotation.set(
        basePose.rRot[0] + 0.5 * dumpLift + 0.12 * tilt,
        basePose.rRot[1] + 0.35 * tilt,
        basePose.rRot[2] - 0.52 * tilt
      );

      if (pNorm < 0.12) {
        const openT = pNorm / 0.12;
        p.revolverCrane.rotation.z = openT * 1.15;
        if (openT > 0.35 && this.reloadStage < 1) {
          this.reloadStage = 1;
          this.audio.playMechClick('cylinder_open');
        }
      } else if (pNorm < 0.42) {
        p.revolverCrane.rotation.z = 1.15;
        if (this.reloadStage < 2) {
          this.reloadStage = 2;
          const unused = Math.max(0, Math.min(6, this.reloadStartAmmo));
          const spent = 6 - unused;
          for (let c = 0; c < spent; c++) this._ejectCasing('revolver', false);
          for (let c = 0; c < unused; c++) this._ejectCasing('revolver', true);
          if (p.revolverChambers) {
            for (let i = 0; i < p.revolverChambers.length; i++) p.revolverChambers[i].visible = false;
          }
        }
        this.fpLeftHand.position.set(0.14, -0.45, -0.42);
      } else if (pNorm < 0.78) {
        p.revolverCrane.rotation.z = 1.15;
        const loadT = (pNorm - 0.42) / 0.36;
        p.revolverSpeedloader.visible = loadT < 0.85;
        const pushZ = loadT < 0.55 ? THREE.MathUtils.lerp(0.14, 0.042, loadT / 0.55) : THREE.MathUtils.lerp(0.042, 0.18, (loadT - 0.55) / 0.45);
        p.revolverSpeedloader.position.set(-0.045, 0.015, pushZ);
        if (loadT > 0.42 && this.reloadStage < 3) {
          this.reloadStage = 3;
          this.audio.playMechClick('shell_insert');
          if (p.revolverChambers) {
            for (let i = 0; i < p.revolverChambers.length; i++) p.revolverChambers[i].visible = true;
          }
        }
        this.fpLeftHand.position.set(0.14, -0.22, -0.44 + pushZ);
        this.fpLeftHand.rotation.set(-0.15, -0.45, -0.38);
      } else {
        p.revolverSpeedloader.visible = false;
        const closeT = (pNorm - 0.78) / 0.22;
        p.revolverCrane.rotation.z = (1 - closeT) * 1.15;
        if (closeT > 0.35 && this.reloadStage < 4) {
          this.reloadStage = 4;
          this.audio.playMechClick('cylinder_close');
        }
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(0.15, basePose.lPos[0], closeT),
          THREE.MathUtils.lerp(-0.26, basePose.lPos[1], closeT),
          THREE.MathUtils.lerp(-0.44, basePose.lPos[2], closeT)
        );
        this.fpLeftHand.rotation.set(...basePose.lRot);
      }
    } else if (wId === 'bolt_rifle') {
      // Bolt-action reload: cant rifle -> lift & retract bolt -> feed individual .308 rounds -> slam bolt closed!
      const tilt = Math.sin(Math.min(1, pNorm / 0.92) * Math.PI);
      this.models.bolt_rifle.rotation.set(0.12 * tilt, 0.24 * tilt, 0.26 * tilt);
      this.fpLeftHand.position.set(...basePose.lPos);

      if (pNorm < 0.16) {
        const t = pNorm / 0.16;
        if (t < 0.45) {
          const lift = t / 0.45;
          p.boltGroup.rotation.z = lift * 1.05;
          p.boltGroup.position.z = 0.06;
        } else {
          if (this.reloadStage < 1) {
            this.reloadStage = 1;
            this.audio.playMechClick('bolt_open');
            if (this.reloadStartAmmo < 5) this._ejectCasing('bolt_rifle');
          }
          const pull = (t - 0.45) / 0.55;
          p.boltGroup.rotation.z = 1.05;
          p.boltGroup.position.z = 0.06 + pull * 0.095;
        }
        this.fpRightHand.position.set(
          THREE.MathUtils.lerp(basePose.rPos[0], 0.31, Math.min(1, t * 2)),
          THREE.MathUtils.lerp(basePose.rPos[1], -0.21, Math.min(1, t * 2)),
          THREE.MathUtils.lerp(basePose.rPos[2], -0.45 + (p.boltGroup.position.z - 0.06), t)
        );
      } else if (pNorm < 0.78) {
        p.boltGroup.rotation.z = 1.05;
        p.boltGroup.position.z = 0.155;
        this.fpRightHand.position.set(0.31, -0.21, -0.355);

        const toLoad = Math.max(1, 5 - this.reloadStartAmmo);
        const cycle = ((pNorm - 0.16) / 0.62) * toLoad;
        const stepIdx = 2 + Math.floor(cycle);
        const localT = cycle - Math.floor(cycle);
        if (this.reloadStage < stepIdx) {
          this.reloadStage = stepIdx;
          this.audio.playMechClick('shell_insert');
        }
        const rndY = THREE.MathUtils.lerp(0.11, 0.036, localT);
        const rndX = THREE.MathUtils.lerp(-0.04, 0, localT);
        p.boltLoadRound.visible = true;
        p.boltLoadRound.position.set(rndX, rndY, 0.01);
        this.fpLeftHand.position.set(0.2 + rndX, -0.2 + rndY, -0.5);
        this.fpLeftHand.rotation.set(-0.2, -0.5, -0.4);
      } else {
        p.boltLoadRound.visible = false;
        const t = (pNorm - 0.78) / 0.22;
        if (t < 0.6) {
          const push = t / 0.6;
          p.boltGroup.rotation.z = 1.05 * (1 - Math.max(0, (push - 0.55) / 0.45));
          p.boltGroup.position.z = THREE.MathUtils.lerp(0.155, 0.06, Math.min(1, push / 0.65));
          if (push > 0.25 && this.reloadStage < 10) {
            this.reloadStage = 10;
            this.audio.playMechClick('bolt_close');
          }
          this.fpRightHand.position.set(0.31, -0.21, -0.45 + (p.boltGroup.position.z - 0.06));
        } else {
          const ret = (t - 0.6) / 0.4;
          p.boltGroup.rotation.z = 0;
          p.boltGroup.position.z = 0.06;
          this.fpRightHand.position.set(
            THREE.MathUtils.lerp(0.31, basePose.rPos[0], ret),
            THREE.MathUtils.lerp(-0.21, basePose.rPos[1], ret),
            THREE.MathUtils.lerp(-0.45, basePose.rPos[2], ret)
          );
        }
        this.fpLeftHand.position.set(...basePose.lPos);
        this.fpLeftHand.rotation.set(...basePose.lRot);
      }
    } else if (wId === 'deagle') {
      const tilt = Math.sin(Math.min(1, pNorm / 0.84) * Math.PI);
      this.models.deagle.rotation.set(0.18 * tilt, 0.42 * tilt, 0.5 * tilt);
      this.models.deagle.position.set(0.24 - 0.04 * tilt, -0.22 + 0.03 * tilt, -0.46);
      this.fpRightHand.position.set(
        basePose.rPos[0] - 0.04 * tilt,
        basePose.rPos[1] + 0.03 * tilt,
        basePose.rPos[2]
      );
      this.fpRightHand.rotation.set(
        basePose.rRot[0] + 0.16 * tilt,
        basePose.rRot[1] + 0.38 * tilt,
        basePose.rRot[2] + 0.45 * tilt
      );

      if (pNorm < 0.15) {
        p.deagleMag.position.set(0, -0.068, 0.064);
        p.deagleMag.visible = true;
        const reach = pNorm / 0.15;
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(basePose.lPos[0], 0.18, reach),
          THREE.MathUtils.lerp(basePose.lPos[1], -0.32, reach),
          THREE.MathUtils.lerp(basePose.lPos[2], -0.38, reach)
        );
      } else if (pNorm < 0.45) {
        if (this.reloadStage < 1) {
          this.reloadStage = 1;
          this.audio.playMechClick('mag_out');
        }
        const drop = (pNorm - 0.15) / 0.3;
        p.deagleMag.position.set(0, -0.068 - drop * 0.25, 0.064 - drop * 0.05);
        p.deagleMag.visible = true;
        this.fpLeftHand.position.set(0.18 - drop * 0.04, -0.32 - drop * 0.24, -0.38);
      } else if (pNorm < 0.54) {
        p.deagleMag.visible = false;
        this.fpLeftHand.position.set(0.14, -0.56, -0.38);
      } else if (pNorm < 0.76) {
        const ins = (pNorm - 0.54) / 0.22;
        p.deagleMag.visible = true;
        p.deagleMag.position.set(0, -0.31 + ins * 0.242, 0.014 + ins * 0.05);
        this.fpLeftHand.position.set(0.14 + ins * 0.04, -0.56 + ins * 0.24, -0.38);
      } else {
        p.deagleMag.position.set(0, -0.068, 0.064);
        p.deagleMag.visible = true;
        if (this.reloadStage < 2) {
          this.reloadStage = 2;
          this.audio.playMechClick('mag_in');
        }
      }

      if (pNorm >= 0.78) {
        if (this.reloadStage < 3) {
          this.reloadStage = 3;
          this.audio.playMechClick('slide_rack');
        }
        const rack = Math.sin(((pNorm - 0.78) / 0.22) * Math.PI);
        p.deagleSlide.position.z = -0.065 + rack * 0.06;
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(0.17, basePose.lPos[0], 1 - rack),
          THREE.MathUtils.lerp(-0.18, basePose.lPos[1], 1 - rack),
          THREE.MathUtils.lerp(-0.45 + rack * 0.06, basePose.lPos[2], 1 - rack)
        );
        this.fpLeftHand.rotation.set(-0.08 * rack, -0.55, -0.45);
      } else {
        p.deagleSlide.position.z = -0.065;
      }
    } else if (this.current.reloadStyle === 'break') {
      const m = this.models[wId];
      const hingeGrp = wId === 'double_barrel' ? p.dbBarrels : p.m79Barrel;
      const tilt = Math.sin(Math.min(1, pNorm / 0.92) * Math.PI);
      m.rotation.set(-0.08 * tilt, 0.25 * tilt, 0.34 * tilt);
      this.fpRightHand.rotation.set(
        basePose.rRot[0] - 0.06 * tilt,
        basePose.rRot[1] + 0.22 * tilt,
        basePose.rRot[2] + 0.3 * tilt
      );

      if (pNorm < 0.22) {
        const k = pNorm / 0.22;
        if (hingeGrp) hingeGrp.rotation.x = -0.68 * k;
        if (wId === 'double_barrel') {
          if (k > 0.35) {
            const slideBack = Math.min(1, (k - 0.35) / 0.3) * 0.055;
            if (p.dbShellL) {
              p.dbShellL.position.z = 0.005 + slideBack;
              p.dbShellL.visible = k < 0.68 && this.reloadStartAmmo === 0;
            }
            if (p.dbShellR) {
              p.dbShellR.position.z = 0.005 + slideBack;
              p.dbShellR.visible = k < 0.68;
            }
          }
        } else if (p.m79Round && k > 0.35) {
          const slideBack = Math.min(1, (k - 0.35) / 0.3) * 0.075;
          p.m79Round.position.z = -0.02 + slideBack;
          p.m79Round.visible = k < 0.68;
        }
        if (k > 0.35 && this.reloadStage < 1) {
          this.reloadStage = 1;
          this.audio.playMechClick('bolt_open');
          if (wId === 'double_barrel') {
            this._ejectCasing('double_barrel');
            if (this.reloadStartAmmo === 0) this._ejectCasing('double_barrel');
          } else {
            this._ejectCasing('grenade_launcher');
          }
        }
      } else if (pNorm < 0.75) {
        if (hingeGrp) hingeGrp.rotation.x = -0.68;
        const loadCount = wId === 'double_barrel' ? Math.max(1, 2 - this.reloadStartAmmo) : 1;
        const cycle = ((pNorm - 0.22) / 0.53) * loadCount;
        const stepIdx = 2 + Math.floor(cycle);
        const localT = cycle - Math.floor(cycle);
        if (this.reloadStage < stepIdx) {
          this.reloadStage = stepIdx;
          this.audio.playMechClick('shell_insert');
        }
        if (wId === 'double_barrel') {
          if (p.dbShellL) {
            if (loadCount === 1) {
              p.dbShellL.visible = true;
              p.dbShellL.position.z = 0.005;
            } else if (stepIdx === 2) {
              p.dbShellL.visible = true;
              p.dbShellL.position.z = THREE.MathUtils.lerp(0.068, 0.005, localT);
            } else {
              p.dbShellL.visible = true;
              p.dbShellL.position.z = 0.005;
            }
          }
          if (p.dbShellR) {
            if (loadCount === 1 || stepIdx >= 3) {
              p.dbShellR.visible = true;
              p.dbShellR.position.z = THREE.MathUtils.lerp(0.068, 0.005, localT);
            } else {
              p.dbShellR.visible = false;
            }
          }
        } else if (p.m79Round) {
          p.m79Round.visible = true;
          p.m79Round.position.z = THREE.MathUtils.lerp(0.075, -0.02, localT);
        }
        const pushZ = THREE.MathUtils.lerp(-0.34, -0.49, localT);
        this.fpLeftHand.position.set(0.2 - (1 - localT) * 0.06, -0.28 + localT * 0.04, pushZ);
        this.fpLeftHand.rotation.set(0.1, -0.45, -0.35);
      } else {
        const closeT = (pNorm - 0.75) / 0.25;
        if (wId === 'double_barrel') {
          if (p.dbShellL) {
            p.dbShellL.visible = true;
            p.dbShellL.position.z = 0.005;
          }
          if (p.dbShellR) {
            p.dbShellR.visible = true;
            p.dbShellR.position.z = 0.005;
          }
        } else if (p.m79Round) {
          p.m79Round.visible = true;
          p.m79Round.position.z = -0.02;
        }
        if (hingeGrp) hingeGrp.rotation.x = -0.68 * (1 - closeT);
        if (closeT > 0.55 && this.reloadStage < 10) {
          this.reloadStage = 10;
          this.audio.playMechClick('bolt_close');
        }
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(0.2, basePose.lPos[0], closeT),
          THREE.MathUtils.lerp(-0.24, basePose.lPos[1], closeT),
          THREE.MathUtils.lerp(-0.5, basePose.lPos[2], closeT)
        );
        this.fpLeftHand.rotation.set(...basePose.lRot);
      }
    } else if (this.current.reloadStyle === 'heavy') {
      const tilt = Math.sin(pNorm * Math.PI);
      this.models.minigun.position.set(0.28, -0.3 - 0.08 * tilt, -0.56);
      this.models.minigun.rotation.set(-0.22 * tilt, 0.16 * tilt, 0.12 * tilt);
      if (pNorm > 0.18 && this.reloadStage < 1) {
        this.reloadStage = 1;
        this.audio.playMechClick('mag_out');
      }
      if (pNorm > 0.58 && this.reloadStage < 2) {
        this.reloadStage = 2;
        this.audio.playMechClick('mag_in');
      }
      if (pNorm > 0.82 && this.reloadStage < 3) {
        this.reloadStage = 3;
        this.audio.playMechClick('slide_rack');
      }
      const slap = pNorm > 0.5 ? Math.sin(((pNorm - 0.5) / 0.5) * Math.PI) : Math.sin((pNorm / 0.5) * Math.PI);
      this.fpLeftHand.position.set(basePose.lPos[0] - slap * 0.08, basePose.lPos[1] - slap * 0.24, basePose.lPos[2]);
    } else if (this.current.type === 'throwable') {
      const dip = Math.sin(pNorm * Math.PI);
      const m = this.models[wId];
      if (m) {
        m.position.y -= dip * 0.34;
        m.rotation.x -= dip * 0.45;
      }
      this.fpRightHand.position.set(basePose.rPos[0], basePose.rPos[1] - dip * 0.34, basePose.rPos[2]);
      if (pNorm > 0.52 && this.reloadStage < 1) {
        this.reloadStage = 1;
        this.audio.playMechClick('mag_in');
      }
      if (wId === 'frag_grenade' && pNorm > 0.65) {
        const k = Math.sin(((pNorm - 0.65) / 0.35) * Math.PI);
        this.fpLeftHand.position.set(
          THREE.MathUtils.lerp(basePose.lPos[0], 0.12, k),
          THREE.MathUtils.lerp(basePose.lPos[1], -0.22, k),
          THREE.MathUtils.lerp(basePose.lPos[2], -0.44, k)
        );
      }
    }
  }

  update(dt, isMoving, playerAlive = true, climbState = null, projContext = null) {
    if (this.cooldown > 0) this.cooldown -= dt;

    const isClimbing = Boolean(climbState && (climbState.climbing || climbState.mantling) && playerAlive);
    this._parkourLock = Boolean(climbState && (climbState.vaulting || climbState.rolling));
    this.climbAlpha = THREE.MathUtils.lerp(
      this.climbAlpha,
      isClimbing ? 1 : 0,
      Math.min(1, dt * (isClimbing ? 14 : 10))
    );
    if (isClimbing) this.aiming = false;

    // Reload timeline & mechanical part animation
    if (this.reloading) {
      this.reloadTimer -= dt;
      const pNorm = THREE.MathUtils.clamp(1 - this.reloadTimer / this.current.reloadTime, 0, 1);
      this._updateReloadAnimation(pNorm);

      if (this.reloadTimer <= 0) {
        this.reloading = false;
        this.reloadStage = 0;
        this.ammoById[this.current.id] = this.current.magSize;
        this._resetWeaponPartTransforms();
      }
    }

    // Muzzle flash decay
    if (this.muzzleTimer > 0) {
      this.muzzleTimer -= dt;
      if (this.muzzleTimer <= 0) {
        this.muzzleLight.intensity = 0;
        if (this.parts.pistolFlash) this.parts.pistolFlash.visible = false;
        if (this.parts.deagleFlash) this.parts.deagleFlash.visible = false;
        if (this.parts.revolverFlash) this.parts.revolverFlash.visible = false;
        if (this.parts.smgFlash) this.parts.smgFlash.visible = false;
        if (this.parts.shotgunFlash) this.parts.shotgunFlash.visible = false;
        if (this.parts.dbFlash) this.parts.dbFlash.visible = false;
        if (this.parts.rifleFlash) this.parts.rifleFlash.visible = false;
        if (this.parts.ak47Flash) this.parts.ak47Flash.visible = false;
        if (this.parts.spasFlash) this.parts.spasFlash.visible = false;
        if (this.parts.boltFlash) this.parts.boltFlash.visible = false;
        if (this.parts.minigunFlash) this.parts.minigunFlash.visible = false;
        if (this.parts.m79Flash) this.parts.m79Flash.visible = false;
      }
    }

    // Reciprocating pistol/deagle slides, revolver cylinder/hammer, SMG/rifle bolts, minigun & chainsaw motors
    if (this.slideKick > 0) {
      this.slideKick = Math.max(0, this.slideKick - dt * 15);
    }
    if (this.revolverHammerKick > 0) {
      this.revolverHammerKick = Math.max(0, this.revolverHammerKick - dt * 10);
    }
    if (this.minigunSpin > 0) {
      if (this.parts.minigunBarrels) {
        this.parts.minigunBarrels.rotation.z += this.minigunSpin * dt;
      }
      this.minigunSpin = Math.max(0, this.minigunSpin - dt * 26);
    }
    if (this.chainsawRev > 0) {
      this.chainsawRev = Math.max(0, this.chainsawRev - dt * 5);
    }
    if (this.current.id === 'chainsaw' && playerAlive) {
      const vibAmp = 0.002 + this.chainsawRev * 0.011;
      const tNow = performance.now() * 0.06;
      if (this.parts.chainsawTeeth) {
        this.parts.chainsawTeeth.position.z = ((tNow * (1 + this.chainsawRev * 4)) % 0.062) - 0.031;
      }
      this.models.chainsaw.position.set(
        0.28 + Math.sin(tNow) * vibAmp,
        -0.3 + Math.cos(tNow * 1.3) * vibAmp,
        -0.54
      );
    }
    if (!this.reloading) {
      if (this.current.id === 'pistol') {
        const slideLockedEmpty = (this.ammoById.pistol ?? 0) === 0;
        const kick = slideLockedEmpty ? 0.048 : this.slideKick * 0.055;
        this.parts.pistolSlide.position.z = -0.055 + kick;
      } else if (this.current.id === 'deagle' && this.parts.deagleSlide) {
        const slideLockedEmpty = (this.ammoById.deagle ?? 0) === 0;
        const kick = slideLockedEmpty ? 0.052 : this.slideKick * 0.062;
        this.parts.deagleSlide.position.z = -0.065 + kick;
      } else if (this.current.id === 'rifle') {
        this.parts.rifleBolt.position.z = -0.01 + this.slideKick * 0.068;
      } else if (this.current.id === 'ak47' && this.parts.ak47Bolt) {
        this.parts.ak47Bolt.position.z = -0.02 + this.slideKick * 0.075;
      } else if (this.current.id === 'spas12' && this.parts.spasBolt) {
        this.parts.spasBolt.position.z = -0.04 + this.slideKick * 0.072;
      } else if (this.current.id === 'smg') {
        this.parts.smgBolt.position.z = -0.17 + this.slideKick * 0.052;
      } else if (this.current.id === 'revolver') {
        this.parts.revolverCylinder.rotation.z = THREE.MathUtils.lerp(
          this.parts.revolverCylinder.rotation.z,
          this.revolverCylAngle,
          Math.min(1, dt * 22)
        );
        this.parts.revolverHammer.rotation.x = this.revolverHammerKick * 0.55;
      }
    }

    // Smooth ADS (Aim Down Sights) interpolation, Camera FOV zoom, & Optical Scope blend
    const w = this.current;
    const wantsAds =
      this.aiming &&
      this.canAim() &&
      !this.reloading &&
      this.boltCycleTimer <= 0 &&
      !isClimbing &&
      !this._parkourLock &&
      playerAlive;

    this.adsAlpha = THREE.MathUtils.lerp(
      this.adsAlpha,
      wantsAds ? 1 : 0,
      Math.min(1, dt * (wantsAds ? 11 : 13))
    );
    const adsEase = this.adsAlpha * this.adsAlpha * (3 - 2 * this.adsAlpha);

    const fovBoost = (!wantsAds ? (climbState?.fovBoost || 0) : 0) + (climbState?.recoilFov || 0);
    const targetFov = (w.adsFov ? THREE.MathUtils.lerp(this.baseFov, w.adsFov, adsEase) : this.baseFov) + fovBoost;
    this.currentFov = THREE.MathUtils.lerp(this.currentFov, targetFov, Math.min(1, dt * 12));
    if (Math.abs(this.camera.fov - this.currentFov) > 0.02) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    if (w.scoped && wantsAds && playerAlive) {
      this.scopeAlpha = THREE.MathUtils.clamp((this.adsAlpha - 0.65) / 0.28, 0, 1);
    } else {
      this.scopeAlpha = THREE.MathUtils.lerp(this.scopeAlpha, 0, Math.min(1, dt * 18));
      if (this.scopeAlpha < 0.01) this.scopeAlpha = 0;
    }

    if (playerAlive) {
      this.vmRoot.visible = this.scopeAlpha < 0.85;
    }

    // Apply ADS position & hand-tracking offset when not in reload or bolt-cycle takeover
    let pumpOffsetZ = 0;
    if (this.pumpTimer > 0) {
      this.pumpTimer = Math.max(0, this.pumpTimer - dt);
      const t = 1 - this.pumpTimer / 0.52;
      if (t > 0.25 && t < 0.85) {
        if (!this.pumpSoundPlayed) {
          this.pumpSoundPlayed = true;
          this.audio.playMechClick('pump');
          this._ejectCasing('shotgun');
        }
        const cycle = Math.sin(((t - 0.25) / 0.6) * Math.PI);
        pumpOffsetZ = cycle * 0.1;
        this.parts.shotgunPump.position.z = -0.23 + pumpOffsetZ;
        this.models.shotgun.rotation.z = -cycle * 0.12;
      } else if (!this.reloading) {
        this.parts.shotgunPump.position.z = -0.23;
        this.models.shotgun.rotation.z = 0;
      }
    }

    // Post-shot .308 Bolt-Action cycle animation (lift bolt -> retract + eject -> chamber -> lock)
    if (this.boltCycleTimer > 0) {
      this.boltCycleTimer = Math.max(0, this.boltCycleTimer - dt);
      if (this.current.id === 'bolt_rifle' && !this.reloading) {
        const u = 1 - this.boltCycleTimer / 0.95;
        const brPose = this.handPoses.bolt_rifle;
        const cant = Math.sin(u * Math.PI);
        this.models.bolt_rifle.position.set(0.26 - 0.03 * cant, -0.25, -0.54);
        this.models.bolt_rifle.rotation.set(0.08 * cant, 0.12 * cant, 0.22 * cant);

        if (u < 0.18) {
          const k = u / 0.18;
          this.parts.boltGroup.rotation.z = k * 1.05;
          this.parts.boltGroup.position.z = 0.06;
          this.fpRightHand.position.set(
            THREE.MathUtils.lerp(brPose.rPos[0], 0.30, k),
            THREE.MathUtils.lerp(brPose.rPos[1], -0.21, k),
            THREE.MathUtils.lerp(brPose.rPos[2], -0.45, k)
          );
        } else if (u < 0.5) {
          if (this.boltCycleStage < 1) {
            this.boltCycleStage = 1;
            this.audio.playMechClick('bolt_open');
            this._ejectCasing('bolt_rifle');
          }
          const k = (u - 0.18) / 0.32;
          this.parts.boltGroup.rotation.z = 1.05;
          this.parts.boltGroup.position.z = 0.06 + k * 0.095;
          this.fpRightHand.position.set(0.30 - 0.02 * cant, -0.21, -0.45 + k * 0.095);
        } else if (u < 0.84) {
          if (this.boltCycleStage < 2) {
            this.boltCycleStage = 2;
            this.audio.playMechClick('bolt_close');
          }
          const k = (u - 0.5) / 0.34;
          const push = Math.min(1, k / 0.65);
          const lock = k > 0.65 ? (k - 0.65) / 0.35 : 0;
          this.parts.boltGroup.rotation.z = 1.05 * (1 - lock);
          this.parts.boltGroup.position.z = 0.155 - push * 0.095;
          this.fpRightHand.position.set(0.30 - 0.02 * cant, -0.21, -0.355 - push * 0.095);
        } else {
          const k = (u - 0.84) / 0.16;
          this.parts.boltGroup.rotation.z = 0;
          this.parts.boltGroup.position.z = 0.06;
          this.fpRightHand.position.set(
            THREE.MathUtils.lerp(0.30, brPose.rPos[0], k),
            THREE.MathUtils.lerp(-0.21, brPose.rPos[1], k),
            THREE.MathUtils.lerp(-0.45, brPose.rPos[2], k)
          );
        }
        this.fpLeftHand.position.set(brPose.lPos[0] - 0.03 * cant, brPose.lPos[1], brPose.lPos[2]);
      }
      if (this.boltCycleTimer <= 0 && !this.reloading) {
        this._resetWeaponPartTransforms();
      }
    } else if (!this.reloading && w.hipPos && w.adsPos) {
      const m = this.models[w.id];
      const pose = this.handPoses[w.id];
      if (m && pose) {
        const px = THREE.MathUtils.lerp(w.hipPos[0], w.adsPos[0], adsEase);
        const py = THREE.MathUtils.lerp(w.hipPos[1], w.adsPos[1], adsEase);
        const pz = THREE.MathUtils.lerp(w.hipPos[2], w.adsPos[2], adsEase);
        m.position.set(px, py, pz);
        m.rotation.set(0, 0, 0);

        const dx = px - w.hipPos[0];
        const dy = py - w.hipPos[1];
        const dz = pz - w.hipPos[2];
        this.fpRightHand.position.set(pose.rPos[0] + dx, pose.rPos[1] + dy, pose.rPos[2] + dz);
        this.fpLeftHand.position.set(
          pose.lPos[0] + dx,
          pose.lPos[1] + dy,
          pose.lPos[2] + dz + (w.id === 'shotgun' ? pumpOffsetZ : 0)
        );
      }
    }

    if (this.climbAlpha > 0.01) {
      if (!this.reloading && this.boltCycleTimer <= 0 && !(w.hipPos && w.adsPos)) {
        this._resetNonAdsWeaponPose(w.id);
      }

      const cEase = this.climbAlpha * this.climbAlpha * (3 - 2 * this.climbAlpha);
      const m = this.models[this.current.id];
      if (m) {
        m.position.y -= cEase * 0.44;
        m.position.z += cEase * 0.16;
        m.rotation.x -= cEase * 0.9;
      }

      this.fpLeftHand.visible = true;
      this.fpRightHand.visible = true;

      let lPos;
      let lRot;
      let rPos;
      let rRot;
      if (climbState && climbState.mantling) {
        const mp = climbState.mantleProgress || 0;
        const push = Math.sin(mp * Math.PI);
        lPos = [-0.26, -0.14 - mp * 0.18, -0.48 + push * 0.08];
        lRot = [0.85 - mp * 0.45, -0.12, 0.18];
        rPos = [0.26, -0.14 - mp * 0.18, -0.48 + push * 0.08];
        rRot = [0.85 - mp * 0.45, 0.12, -0.18];
      } else {
        const phase = climbState ? climbState.phase || 0 : 0;
        const leftReach = Math.sin(phase);
        const rightReach = -leftReach;
        lPos = [-0.24, -0.06 + leftReach * 0.14, -0.44 - Math.max(0, leftReach) * 0.06];
        lRot = [0.65 + leftReach * 0.18, -0.18, 0.15];
        rPos = [0.24, -0.06 + rightReach * 0.14, -0.44 - Math.max(0, rightReach) * 0.06];
        rRot = [0.65 + rightReach * 0.18, 0.18, -0.15];
      }

      const ca = cEase;
      this.fpLeftHand.position.set(
        THREE.MathUtils.lerp(this.fpLeftHand.position.x, lPos[0], ca),
        THREE.MathUtils.lerp(this.fpLeftHand.position.y, lPos[1], ca),
        THREE.MathUtils.lerp(this.fpLeftHand.position.z, lPos[2], ca)
      );
      this.fpLeftHand.rotation.set(
        THREE.MathUtils.lerp(this.fpLeftHand.rotation.x, lRot[0], ca),
        THREE.MathUtils.lerp(this.fpLeftHand.rotation.y, lRot[1], ca),
        THREE.MathUtils.lerp(this.fpLeftHand.rotation.z, lRot[2], ca)
      );
      this.fpRightHand.position.set(
        THREE.MathUtils.lerp(this.fpRightHand.position.x, rPos[0], ca),
        THREE.MathUtils.lerp(this.fpRightHand.position.y, rPos[1], ca),
        THREE.MathUtils.lerp(this.fpRightHand.position.z, rPos[2], ca)
      );
      this.fpRightHand.rotation.set(
        THREE.MathUtils.lerp(this.fpRightHand.rotation.x, rRot[0], ca),
        THREE.MathUtils.lerp(this.fpRightHand.rotation.y, rRot[1], ca),
        THREE.MathUtils.lerp(this.fpRightHand.rotation.z, rRot[2], ca)
      );

      this._wasClimbing = true;
    } else if (this._wasClimbing) {
      this._wasClimbing = false;
      if (!this.reloading && this.boltCycleTimer <= 0) {
        this._resetWeaponPartTransforms();
      }
    }

    const isParkour =
      playerAlive &&
      Boolean(climbState && (climbState.vaulting || climbState.rolling || climbState.wallRunning || climbState.sliding));

    if (isParkour) {
      if (this.climbAlpha <= 0.01 && !this.reloading && this.boltCycleTimer <= 0) {
        if (!(w.hipPos && w.adsPos)) {
          this._resetNonAdsWeaponPose(w.id);
        } else if (this.handPoses?.[w.id]) {
          const pose = this.handPoses[w.id];
          this.fpRightHand.rotation.set(...pose.rRot);
          this.fpLeftHand.rotation.set(...pose.lRot);
        }
      }

      const m = this.models[this.current.id];
      if (m) {
        if (climbState.vaulting) {
          const vp = climbState.vaultProgress || 0;
          const va = Math.sin(vp * Math.PI);
          m.position.x += va * 0.08;
          m.position.y -= va * 0.14;
          m.rotation.z -= va * 0.38;
          this.fpLeftHand.visible = true;
          this.fpLeftHand.position.set(
            -0.22,
            THREE.MathUtils.lerp(0.02, -0.26, va),
            THREE.MathUtils.lerp(-0.48, -0.28, vp)
          );
          this.fpLeftHand.rotation.set(-0.95, 0.1, -0.2);
        } else if (climbState.rolling) {
          const rp = climbState.rollProgress || 0;
          const ra = Math.sin(rp * Math.PI);
          m.position.y -= ra * 0.42;
          m.rotation.x -= ra * 0.9;
          this.fpLeftHand.position.y -= ra * 0.38;
          this.fpRightHand.position.y -= ra * 0.38;
        } else {
          if (climbState.wallRunning) {
            const side = climbState.wallRunSide || 1;
            const wBob = Math.sin(climbState.wallRunPhase || 0);
            if (!wantsAds) {
              m.rotation.z += side * 0.16;
              m.position.x -= side * 0.032;
            }
            m.position.y += wBob * 0.014;
            if (side === -1 && !wantsAds && !this.reloading) {
              this.fpLeftHand.position.x = -0.34;
              this.fpLeftHand.position.y = -0.14 + wBob * 0.04;
              this.fpLeftHand.rotation.z = 0.55;
            }
          }
          if (climbState.sliding && !wantsAds) {
            m.rotation.z -= 0.24;
            m.position.y -= 0.03;
            this.fpLeftHand.rotation.z -= 0.2;
            this.fpRightHand.rotation.z -= 0.2;
          }
        }
      }
      this._wasParkour = true;
    } else if (this._wasParkour) {
      this._wasParkour = false;
      if (!this.reloading && this.boltCycleTimer <= 0) {
        this._resetWeaponPartTransforms();
      }
    }

    // Physical Prop & Ragdoll Carry physics + two-hand carry viewmodel stance
    if (this.carriedProp && (!playerAlive || this.carriedProp.exploded)) {
      this.releaseCarriedProp();
    }
    if (
      this.carriedRagdoll &&
      (!playerAlive || (context?.ragdolls && !context.ragdolls.includes(this.carriedRagdoll.ragdoll)))
    ) {
      this.releaseCarriedProp();
    }
    if (this.carriedProp || this.carriedRagdoll) {
      const origin = new THREE.Vector3();
      const forward = new THREE.Vector3();
      this.camera.getWorldPosition(origin);
      this.camera.getWorldDirection(forward);

      if (this.carriedProp) {
        const holdPoint = origin.clone().addScaledVector(forward, this.carryDist);
        holdPoint.y = Math.max((this.carriedProp.halfH || 0.45) + 0.08, holdPoint.y);

        const delta = holdPoint.sub(this.carriedProp.pos);
        this.carriedProp.vel.copy(delta.multiplyScalar(14));

        if (this.carriedProp.rotVel) {
          this.carriedProp.rotVel.multiplyScalar(Math.max(0, 1 - dt * 10));
        }
      } else if (this.carriedRagdoll) {
        const { ragdoll, nodeIdx, dist } = this.carriedRagdoll;
        const rawHold = origin.clone().addScaledVector(forward, dist);
        const floorY = this.world.getFloorHeightAt(rawHold.x, rawHold.z, rawHold.y);
        rawHold.y = Math.max(floorY + 0.52, rawHold.y);
        const wallSafe = this.world.resolveSphereCollision(rawHold.x, rawHold.y, rawHold.z, 0.34, false);
        const holdPoint = new THREE.Vector3(wallSafe.x, wallSafe.y, wallSafe.z);

        ragdoll.pullNodeToward(nodeIdx, holdPoint, 0.42);
        if (nodeIdx === 2 && !ragdoll.bones?.[1]?.broken && !ragdoll.severedNodes?.has(1)) {
          ragdoll.pullNodeToward(
            1,
            new THREE.Vector3(holdPoint.x, holdPoint.y - 0.24, holdPoint.z),
            0.12
          );
        }
      }

      if (this.climbAlpha <= 0.01 && !isParkour && !(w.hipPos && w.adsPos)) {
        this._resetNonAdsWeaponPose(w.id);
      }
      const m = this.models[this.current.id];
      if (m) {
        m.position.y -= 0.34;
        m.rotation.x -= 0.45;
      }
      this.fpLeftHand.visible = true;
      this.fpRightHand.visible = true;
      this.fpLeftHand.position.set(-0.24, -0.18, -0.48);
      this.fpRightHand.position.set(0.24, -0.18, -0.48);
      this._wasCarrying = true;
    } else if (this._wasCarrying) {
      this._wasCarrying = false;
      if (!this.reloading && this.boltCycleTimer <= 0) {
        this._resetWeaponPartTransforms();
      }
    }

    // Viewmodel sway, recoil springs, inspect, reload tilt, and melee swing choreography
    this.recoilBloom = Math.max(0, this.recoilBloom - dt * 0.14);
    if (this.equipAnim > 0) this.equipAnim = Math.max(0, this.equipAnim - dt / 0.26);
    const eq = this.equipAnim * this.equipAnim;
    if (this.current.id === 'balisong' && this.parts.baliHandleA && this.parts.baliHandleB) {
      if (this.equipAnim > 0) {
        const flip = Math.sin((1 - this.equipAnim) * Math.PI) * 3.14;
        this.parts.baliHandleA.rotation.x = flip;
        this.parts.baliHandleB.rotation.x = -flip;
      } else if (this.inspectTimer > 0) {
        const twirl = (1 - this.inspectTimer / this.inspectDuration) * Math.PI * 6;
        this.parts.baliHandleA.rotation.x = twirl;
        this.parts.baliHandleB.rotation.x = -twirl;
      } else {
        this.parts.baliHandleA.rotation.x = 0;
        this.parts.baliHandleB.rotation.x = 0;
      }
    }

    if (
      this.reloading ||
      this.boltCycleTimer > 0 ||
      this.swingAnim > 0 ||
      this.aiming ||
      this.climbAlpha > 0.2 ||
      this.carriedProp ||
      this.carriedRagdoll ||
      isParkour
    ) {
      this.inspectTimer = 0;
    } else if (this.inspectTimer > 0) {
      this.inspectTimer = Math.max(0, this.inspectTimer - dt);
    }

    let inspX = 0;
    let inspY = 0;
    let inspZ = 0;
    let inspRx = 0;
    let inspRy = 0;
    let inspRz = 0;
    if (this.inspectTimer > 0) {
      const ip = 1 - this.inspectTimer / this.inspectDuration;
      const env = Math.sin(ip * Math.PI);
      const rollWave = Math.sin(ip * Math.PI * 2);
      inspX = -0.07 * env;
      inspY = 0.032 * env;
      inspZ = -0.055 * env;
      inspRx = 0.18 * env;
      inspRy = 0.72 * env + rollWave * 0.14;
      inspRz = 0.24 * env - rollWave * 0.26;
    }

    const camFwd = new THREE.Vector3();
    this.camera.getWorldDirection(camFwd);
    const camYaw = Math.atan2(-camFwd.x, -camFwd.z);
    const camPitch = Math.asin(THREE.MathUtils.clamp(camFwd.y, -0.99, 0.99));
    if (this.lastCamYaw === 0 && this.lastCamPitch === 0) {
      this.lastCamYaw = camYaw;
      this.lastCamPitch = camPitch;
    }
    let dYaw = camYaw - this.lastCamYaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    const dPitch = THREE.MathUtils.clamp(camPitch - this.lastCamPitch, -0.18, 0.18);
    dYaw = THREE.MathUtils.clamp(dYaw, -0.18, 0.18);
    this.lastCamYaw = camYaw;
    this.lastCamPitch = camPitch;

    const wt = this._getWeaponWeight(w);
    const swayMult = (1 - 0.8 * adsEase) / Math.max(0.7, wt * 0.85);
    const swayGain = 1 - Math.exp(-13 * dt);
    this.swayX = THREE.MathUtils.lerp(
      this.swayX,
      THREE.MathUtils.clamp(-dYaw * 0.24 * swayMult, -0.028, 0.028),
      swayGain
    );
    this.swayY = THREE.MathUtils.lerp(
      this.swayY,
      THREE.MathUtils.clamp(-dPitch * 0.22 * swayMult, -0.024, 0.024),
      swayGain
    );
    this.swayRoll = THREE.MathUtils.lerp(
      this.swayRoll,
      THREE.MathUtils.clamp(dYaw * 0.85 * swayMult, -0.09, 0.09),
      swayGain
    );

    const sdt = Math.min(dt, 0.033);
    const springK = 215;
    const dampC = 21;
    this.recoilZVel += (-springK * this.recoilZ - dampC * this.recoilZVel) * sdt;
    this.recoilZ = THREE.MathUtils.clamp(this.recoilZ + this.recoilZVel * sdt, -0.035, 0.16);
    this.recoilPitchVel += (-springK * this.recoilPitch - dampC * this.recoilPitchVel) * sdt;
    this.recoilPitch = THREE.MathUtils.clamp(this.recoilPitch + this.recoilPitchVel * sdt, -0.06, 0.28);
    this.recoilRollVel += (-185 * this.recoilRoll - 18 * this.recoilRollVel) * sdt;
    this.recoilRoll = THREE.MathUtils.clamp(this.recoilRoll + this.recoilRollVel * sdt, -0.16, 0.16);

    this.moveBobBlend = THREE.MathUtils.lerp(
      this.moveBobBlend,
      isMoving && this.climbAlpha < 0.2 ? 1 : 0,
      1 - Math.exp(-10 * dt)
    );

    this.bobTime += dt * THREE.MathUtils.lerp(1.8, 9.5, this.moveBobBlend);
    const bobAmp = THREE.MathUtils.lerp(0.0022, 0.0115, this.moveBobBlend) * (1 - 0.85 * adsEase);
    this.recoilOffset = THREE.MathUtils.lerp(this.recoilOffset, 0, Math.min(1, dt * 16));

    if (this.swingAnim > 0) {
      this.swingAnim = Math.max(0, this.swingAnim - dt / this.swingDuration);
    } else if (this.parts.fragPin) {
      this.parts.fragPin.position.set(-0.028, 0.08, 0);
      this.parts.fragPin.rotation.z = 0;
    }

    this.vmRoot.position.set(
      Math.cos(this.bobTime * 0.5) * bobAmp + this.swayX + inspX,
      Math.sin(this.bobTime) * bobAmp - eq * 0.14 + this.swayY + inspY,
      this.recoilOffset * 0.45 + this.recoilZ + inspZ
    );

    if (this.swingAnim > 0) {
      const ss = (t) => {
        const c = THREE.MathUtils.clamp(t, 0, 1);
        return c * c * (3 - 2 * c);
      };
      const u = 1 - this.swingAnim; // 0 -> 1
      const style = this.current.swingStyle || (this.current.id === 'katana' ? 'katana' : 'chop');
      if (style === 'katana') {
        if (this.swingHeavy) {
          // Overhead vertical cleave: wind-up high -> vicious downward slam -> smooth recovery
          if (u < 0.24) {
            const k = ss(u / 0.24);
            this.vmRoot.position.x -= k * 0.18;
            this.vmRoot.position.y += k * 0.16;
            this.vmRoot.rotation.set(k * 0.55, k * 0.2, k * 0.35);
          } else if (u < 0.55) {
            const k = ss((u - 0.24) / 0.31);
            const s = Math.sin(k * Math.PI * 0.5);
            this.vmRoot.position.x -= 0.18;
            this.vmRoot.position.y += 0.16 - s * 0.38;
            this.vmRoot.position.z -= s * 0.12;
            this.vmRoot.rotation.set(0.55 - s * 1.95, 0.2 - s * 0.25, 0.35 - s * 0.35);
          } else {
            const k = ss((u - 0.55) / 0.45);
            this.vmRoot.position.x -= (1 - k) * 0.18;
            this.vmRoot.position.y -= (1 - k) * 0.22;
            this.vmRoot.rotation.set(-1.4 * (1 - k), 0, 0);
          }
        } else if (this.comboStep === 0) {
          // Forehand diagonal slash: high-right -> whip across to low-left
          if (u < 0.2) {
            const k = ss(u / 0.2);
            this.vmRoot.position.x += k * 0.1;
            this.vmRoot.position.y += k * 0.08;
            this.vmRoot.rotation.set(k * 0.28, -k * 0.48, -k * 0.5);
          } else if (u < 0.52) {
            const k = ss((u - 0.2) / 0.32);
            const s = Math.sin(k * Math.PI * 0.5);
            this.vmRoot.position.x += 0.1 - s * 0.42;
            this.vmRoot.position.y += 0.08 - s * 0.18;
            this.vmRoot.position.z -= s * 0.1;
            this.vmRoot.rotation.set(0.28 - s * 0.85, -0.48 + s * 1.85, -0.5 + s * 1.35);
          } else {
            const k = ss((u - 0.52) / 0.48);
            this.vmRoot.position.x -= 0.32 * (1 - k);
            this.vmRoot.position.y -= 0.1 * (1 - k);
            this.vmRoot.rotation.set(-0.57 * (1 - k), 1.37 * (1 - k), 0.85 * (1 - k));
          }
        } else {
          // Backhand diagonal slash: mid-left -> whip across to high-right
          if (u < 0.2) {
            const k = ss(u / 0.2);
            this.vmRoot.position.x -= k * 0.28;
            this.vmRoot.rotation.set(-k * 0.2, k * 0.95, k * 0.9);
          } else if (u < 0.52) {
            const k = ss((u - 0.2) / 0.32);
            const s = Math.sin(k * Math.PI * 0.5);
            this.vmRoot.position.x -= 0.28 - s * 0.44;
            this.vmRoot.position.y += s * 0.1;
            this.vmRoot.position.z -= s * 0.1;
            this.vmRoot.rotation.set(-0.2 - s * 0.3, 0.95 - s * 1.7, 0.9 - s * 1.55);
          } else {
            const k = ss((u - 0.52) / 0.48);
            this.vmRoot.position.x += 0.16 * (1 - k);
            this.vmRoot.rotation.set(-0.5 * (1 - k), -0.75 * (1 - k), -0.65 * (1 - k));
          }
        }
      } else if (style === 'knife') {
        const s = Math.sin(ss(u) * Math.PI);
        if (this.swingHeavy) {
          this.vmRoot.position.z -= s * 0.24;
          this.vmRoot.position.x -= s * 0.08;
          this.vmRoot.rotation.set(-s * 0.55, 0, s * 0.45);
        } else {
          const dirSign = this.comboStep === 0 ? 1 : -1;
          this.vmRoot.position.x -= s * 0.22 * dirSign;
          this.vmRoot.position.z -= s * 0.12;
          this.vmRoot.rotation.set(-s * 0.35, s * 1.15 * dirSign, s * 0.65 * dirSign);
        }
      } else if (style === 'punch') {
        const s = Math.sin(ss(u) * Math.PI);
        if (this.swingHeavy) {
          // Devastating uppercut lunge
          this.vmRoot.position.y += s * 0.16 - (1 - s) * 0.05;
          this.vmRoot.position.z -= s * 0.24;
          this.vmRoot.rotation.set(s * 0.65, -s * 0.2, s * 0.18);
        } else if (this.comboStep === 0) {
          // Right cross punch
          this.vmRoot.position.x -= s * 0.12;
          this.vmRoot.position.z -= s * 0.26;
          this.vmRoot.rotation.set(-s * 0.18, s * 0.25, s * 0.22);
        } else {
          // Left guard jab
          this.fpLeftHand.position.set(
            -0.22 + s * 0.14,
            -0.28 + s * 0.08,
            -0.44 - s * 0.28
          );
          this.vmRoot.rotation.set(-s * 0.1, -s * 0.18, -s * 0.15);
        }
      } else if (style === 'chainsaw') {
        const s = Math.sin(ss(u) * Math.PI);
        this.vmRoot.position.z -= s * 0.12;
        this.vmRoot.position.x -= s * 0.03;
        this.vmRoot.rotation.set(-s * 0.24, s * 0.12, (Math.random() - 0.5) * 0.08);
      } else if (style === 'blunt') {
        if (this.swingHeavy) {
          const s = Math.sin(ss(u) * Math.PI);
          this.vmRoot.position.y += (u < 0.35 ? u / 0.35 : 1 - (u - 0.35) / 0.65) * 0.12;
          this.vmRoot.position.z -= s * 0.12;
          this.vmRoot.rotation.set(-s * 1.35, 0, 0);
        } else if (u < 0.22) {
          const k = ss(u / 0.22);
          this.vmRoot.position.x += k * 0.16;
          this.vmRoot.rotation.set(k * 0.3, -k * 0.7, -k * 0.65);
        } else if (u < 0.55) {
          const s = Math.sin(ss((u - 0.22) / 0.33) * Math.PI * 0.5);
          this.vmRoot.position.x += 0.16 - s * 0.5;
          this.vmRoot.position.z -= s * 0.14;
          this.vmRoot.rotation.set(0.3 - s * 0.75, -0.7 + s * 2.1, -0.65 + s * 1.65);
        } else {
          const k = 1 - ss((u - 0.55) / 0.45);
          this.vmRoot.position.x -= 0.34 * k;
          this.vmRoot.rotation.set(-0.45 * k, 1.4 * k, k);
        }
      } else if (style === 'heavy_blunt') {
        if (u < 0.3) {
          const k = ss(u / 0.3);
          this.vmRoot.position.x -= k * 0.12;
          this.vmRoot.position.y += k * 0.22;
          this.vmRoot.rotation.set(k * 0.75, 0, k * 0.25);
        } else if (u < 0.6) {
          const s = Math.sin(ss((u - 0.3) / 0.3) * Math.PI * 0.5);
          this.vmRoot.position.x -= 0.12 * (1 - s);
          this.vmRoot.position.y += 0.22 - s * 0.48;
          this.vmRoot.position.z -= s * 0.18;
          this.vmRoot.rotation.set(0.75 - s * 2.25, 0, 0.25 * (1 - s));
        } else {
          const k = 1 - ss((u - 0.6) / 0.4);
          this.vmRoot.position.y -= 0.26 * k;
          this.vmRoot.rotation.set(-1.5 * k, 0, 0);
        }
      } else if (this.current.type === 'throwable') {
        if (u < 0.25) {
          const k = ss(u / 0.25);
          this.vmRoot.position.x += k * 0.08;
          this.vmRoot.position.y += k * 0.1;
          this.vmRoot.position.z += k * 0.12;
          this.vmRoot.rotation.set(k * 0.45, 0, -k * 0.2);
          if (this.current.id === 'frag_grenade' && this.parts.fragPin) {
            this.parts.fragPin.position.set(-0.028 - k * 0.055, 0.08 + k * 0.015, 0);
            this.parts.fragPin.rotation.z = k * 0.7;
          }
        } else if (u < 0.55) {
          const s = Math.sin(ss((u - 0.25) / 0.3) * Math.PI * 0.5);
          this.vmRoot.position.z += 0.12 - s * 0.36;
          this.vmRoot.position.y += 0.1 - s * 0.34;
          this.vmRoot.rotation.set(0.45 - s * 1.1, 0, 0);
        } else {
          const k = 1 - ss((u - 0.55) / 0.45);
          this.vmRoot.position.y -= k * 0.24;
          this.vmRoot.rotation.set(-0.65 * k, 0, 0);
        }
      } else {
        // Chopping weapons (Fire Axe / Meat Cleaver)
        const k = ss(this.swingAnim);
        const s = Math.sin(k * Math.PI);
        if (this.swingHeavy) {
          this.vmRoot.rotation.set(-s * 1.15, 0, 0);
        } else {
          this.vmRoot.rotation.set(-s * 0.45, s * 1.15, -s * 0.55);
        }
      }
    } else {
      const swayRoll = Math.cos(this.bobTime * 0.5) * 0.014 * this.moveBobBlend * (1 - adsEase);
      this.vmRoot.rotation.set(
        this.recoilPitch * 2.0 - eq * 0.35 + this.swayY * 1.9 + inspRx,
        -this.swayX * 2.1 + inspRy,
        swayRoll + this.swayRoll + this.recoilRoll + eq * 0.28 + inspRz
      );
    }

    // Rotate Gravity Grabber plasma containment ring
    if (this.parts.grabberRing && this.current.id === 'grabber') {
      this.parts.grabberRing.rotation.z += dt * (this.grab ? 9.5 : 1.6);
      this.parts.grabberRing.rotation.x = Math.sin(this.bobTime * 0.65) * (this.grab ? 0.36 : 0.12);
    }

    // Update active Gravity Grabber tether
    if (this.grab) {
      const origin = new THREE.Vector3();
      const forward = new THREE.Vector3();
      this.camera.getWorldPosition(origin);
      this.camera.getWorldDirection(forward);
      const holdPoint = origin.clone().addScaledVector(forward, this.grab.distance);
      holdPoint.y = Math.max(0.35, holdPoint.y);

      let targetPt = holdPoint;
      if (this.grab.kind === 'ragdoll') {
        this.grab.target.pullNodeToward(this.grab.nodeIdx, holdPoint, 0.36);
        const n = this.grab.target.nodes[this.grab.nodeIdx];
        targetPt = new THREE.Vector3(n.x, n.y, n.z);
      } else if (this.grab.kind === 'prop') {
        if (this.grab.target.exploded) {
          this.releaseGrab();
        } else {
          const delta = holdPoint.clone().sub(this.grab.target.pos);
          this.grab.target.vel.copy(delta.multiplyScalar(11));
          if (this.grab.target.rotVel) {
            this.grab.target.rotVel.multiplyScalar(Math.max(0, 1 - dt * 8));
          }
          targetPt = this.grab.target.pos.clone();
        }
      }

      if (this.grab && this.grabBeam) {
        const gunTip = origin
          .clone()
          .addScaledVector(forward, 0.7)
          .add(new THREE.Vector3(0, -0.15, 0));
        this.grabBeam.geometry.setFromPoints([gunTip, targetPt]);
        this.grabBeam.visible = true;
      }
    }

    // Update 3D spinning, bouncing, rolling & persistent shell casings
    for (let i = this.casings.length - 1; i >= 0; i--) {
      const c = this.casings[i];
      c.age += dt;
      if (c.age >= c.maxAge) {
        this.scene.remove(c.mesh);
        this.casings.splice(i, 1);
        continue;
      }
      if (!c.resting) {
        const pos = c.mesh.position;
        const stepDist = c.vel.length() * dt;
        const subSteps = Math.min(4, Math.max(1, Math.ceil(stepDist / 0.055)));
        const subDt = dt / subSteps;

        for (let st = 0; st < subSteps; st++) {
          const px = pos.x;
          const py = pos.y;
          const pz = pos.z;

          const water = this.world.getWaterAt?.(pos.x, pos.y, pos.z);
          if (water) {
            const drag = Math.pow(0.18, subDt);
            c.vel.multiplyScalar(drag);
            c.vel.x += water.flowX * 0.8 * subDt;
            c.vel.z += water.flowZ * 0.8 * subDt;
            c.vel.y -= 2.4 * subDt;
            c.rotVel.multiplyScalar(drag);
          } else {
            c.vel.y -= 9.81 * subDt;
          }

          pos.addScaledVector(c.vel, subDt);
          if (!c.laidFlat) {
            c.mesh.rotation.x += c.rotVel.x * subDt;
            c.mesh.rotation.y += c.rotVel.y * subDt;
            c.mesh.rotation.z += c.rotVel.z * subDt;
          }

          let vertClear = c.radius + 0.003;
          if (!c.laidFlat) {
            const upY = Math.abs(this._tmpCasingVec.set(0, 1, 0).applyEuler(c.mesh.rotation).y);
            const sinPart = Math.sqrt(Math.max(0, 1 - upY * upY));
            vertClear = upY * (c.halfLen || 0.02) + sinPart * c.radius + 0.003;
          }

          const hit = this.world.checkPointCollision(
            px, py, pz,
            pos.x, pos.y, pos.z,
            vertClear,
            true
          );
          if (hit) {
            const pushOut = hit.normal.y > 0.65 ? vertClear : Math.max(c.radius + 0.003, (c.halfLen || 0.02) * 0.65);
            pos.copy(hit.point).addScaledVector(hit.normal, pushOut);
            const vn = c.vel.dot(hit.normal);
            if (vn < 0) {
              if (c.bounces < 4 && -vn > 0.55) {
                const dist = pos.distanceTo(this.camera.position);
                this.audio.playCasingBounce(c.isShell, -vn, dist);
              }
              c.bounces++;

              if (hit.normal.y > 0.65 && -vn < 0.75) {
                c.vel.y = 0;
              } else {
                const rest = c.isShell ? 0.34 : 0.44;
                c.vel.addScaledVector(hit.normal, -(1 + rest) * vn);
                if (c.bounces <= 2) {
                  c.vel.x += (Math.random() - 0.5) * 0.45;
                  c.vel.z += (Math.random() - 0.5) * 0.45;
                }
              }

              // Surface friction + gentle rolling on concrete & slopes
              const fric = hit.normal.y > 0.65 ? (c.laidFlat ? 0.94 : 0.76) : 0.82;
              c.vel.x *= fric;
              c.vel.z *= fric;
              c.rotVel.multiplyScalar(0.62);
            }

            if (hit.normal.y > 0.65) {
              if (!c.laidFlat && (c.bounces >= 2 || Math.abs(c.vel.y) < 0.5)) {
                c.laidFlat = true;
                c.mesh.rotation.order = 'YXZ';
                c.mesh.rotation.x = Math.PI / 2;
                c.mesh.rotation.y = c.flatYaw;
                pos.y = Math.max(pos.y, hit.point.y + c.radius + 0.003);
              }
              if (hit.normal.y < 0.985) {
                const surf = this.world.getSurfaceInfoAt?.(pos.x, pos.z, pos.y + 0.15);
                if (surf?.downslopeDir && surf.slopeSin > 0.05) {
                  c.vel.addScaledVector(surf.downslopeDir, 9.81 * surf.slopeSin * subDt);
                }
              }
              const hSpd = Math.hypot(c.vel.x, c.vel.z);
              if (c.laidFlat) {
                c.mesh.rotation.z += (hSpd * subDt) / Math.max(0.004, c.radius);
              }
              if (hit.normal.y >= 0.98 && Math.abs(c.vel.y) < 0.08 && hSpd < 0.12) {
                c.resting = true;
                c.vel.set(0, 0, 0);
                pos.y = Math.max(pos.y, hit.point.y + c.radius + 0.003);
                break;
              }
            }
          }

          // Hard anti-clip floor clamp so tumbling brass never sinks below floor/deck surfaces
          const floorY = this.world.getFloorHeightAt(pos.x, pos.z, Math.max(py, pos.y) + 0.14, true, 0);
          const minY = floorY + (c.laidFlat ? c.radius + 0.003 : vertClear);
          if (pos.y < minY) {
            pos.y = minY;
            if (c.vel.y < 0) c.vel.y = 0;
          }
        }
      }
      if (c.age > c.maxAge - 1.5) {
        c.mesh.scale.setScalar(Math.max(0.01, (c.maxAge - c.age) / 1.5));
      }
    }

    // Update thrown / launched physical projectiles (Frag Grenade, 40mm Round, Throwing Knife, Brick)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.age += dt;
      if (p.age >= p.maxAge) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.kind === 'grenade') {
        p.fuse -= dt;
        if (p.ledMat) {
          const blinkRate = p.fuse < 0.7 ? 24 : 10;
          const on = Math.sin(p.age * blinkRate) > 0;
          p.ledMat.color.setHex(on ? 0xff2b3a : 0x3b0d12);
        }
        if (p.fuse <= p.nextTickAt && p.fuse > 0.05) {
          const dCam = p.mesh.position.distanceTo(this.camera.position);
          this.audio?.playGrenadeTick?.(dCam);
          p.nextTickAt = p.nextTickAt > 1.0 ? 0.8 : p.nextTickAt > 0.5 ? 0.35 : -1;
        }
        if (p.fuse <= 0) {
          const explodePos = p.mesh.position.clone();
          this.scene.remove(p.mesh);
          this.projectiles.splice(i, 1);
          projContext?.onExplosion?.(explodePos, 7.4, p.weaponName, p.attackerName);
          continue;
        }
      }

      if (p.stuck) {
        p.stuckTimer += dt;
        if (p.stuckTimer > 18) {
          this.scene.remove(p.mesh);
          this.projectiles.splice(i, 1);
        }
        continue;
      }

      const pos = p.mesh.position;
      const px = pos.x;
      const py = pos.y;
      const pz = pos.z;

      const water = this.world.getWaterAt?.(pos.x, pos.y, pos.z);
      if (water) {
        if (!p._wasInWater) {
          this.world.spawnWaterSplash?.(
            pos,
            p.kind === '40mm' || p.kind === 'brick' ? 1.45 : 0.85,
            p.vel.clone().normalize(),
            this.audio,
            this.camera.position
          );
          p._wasInWater = true;
        }
        p.vel.multiplyScalar(Math.pow(0.25, dt));
        p.vel.y -= p.gravity * 0.35 * dt;
      } else {
        p._wasInWater = false;
        p.vel.y -= p.gravity * dt;
      }
      pos.addScaledVector(p.vel, dt);

      if (p.kind === 'knife') {
        p.mesh.rotateX(p.rotVel.x * dt);
      } else {
        p.mesh.rotation.x += p.rotVel.x * dt;
        p.mesh.rotation.y += p.rotVel.y * dt;
        p.mesh.rotation.z += p.rotVel.z * dt;
      }

      // Check ragdoll hits
      let removed = false;
      if (p.age > 0.03 && !p.hasHitRagdoll && projContext?.ragdolls) {
        for (const r of projContext.ragdolls) {
          if (r.isPlayerAvatar && !projContext.pvpEnabled) continue;
          const checkNodes = [0, 1, 2, 3, 10, 12];
          let hitNodeIdx = -1;
          let hitPt = null;
          for (const ni of checkNodes) {
            const n = r.nodes[ni];
            if (!n || r.severedNodes?.has(ni)) continue;
            const d = Math.hypot(n.x - pos.x, n.y - pos.y, n.z - pos.z);
            if (d < p.radius + (ni === 3 ? 0.16 : 0.22)) {
              hitNodeIdx = ni;
              hitPt = new THREE.Vector3(n.x, n.y, n.z);
              break;
            }
          }
          if (hitNodeIdx >= 0 && hitPt) {
            if (p.kind === '40mm') {
              this.scene.remove(p.mesh);
              this.projectiles.splice(i, 1);
              projContext.onExplosion?.(hitPt, 6.8, p.weaponName, p.attackerName);
              removed = true;
              break;
            }
            const zone =
              hitNodeIdx === 3 ? 'head' : hitNodeIdx === 2 ? 'chest' : hitNodeIdx <= 1 ? 'torso' : 'lLeg';
            const dir = p.vel.lengthSq() > 0.01 ? p.vel.clone().normalize() : new THREE.Vector3(0, 0, -1);
            const isSlash = p.kind === 'knife';
            const res = r.applyHit({
              zone,
              boneIndex: hitNodeIdx,
              point: hitPt,
              dir,
              damage: p.damage,
              force: p.force,
              weaponType: isSlash ? 'slash' : 'blunt',
              canSever: isSlash,
              attackerName: p.attackerName,
              weaponName: p.weaponName,
            });
            projContext.onProjectileHit?.({
              ragdoll: r,
              zone,
              boneIndex: hitNodeIdx,
              point: hitPt,
              dir,
              damage: p.damage,
              force: p.force,
              weaponType: isSlash ? 'slash' : 'blunt',
              weaponName: p.weaponName,
              canSever: isSlash,
              result: res,
            });
            if (isSlash) {
              this.scene.remove(p.mesh);
              this.projectiles.splice(i, 1);
              removed = true;
            } else {
              p.hasHitRagdoll = true;
              p.vel.multiplyScalar(-0.32);
              p.vel.y += 1.2;
            }
            break;
          }
        }
      }
      if (removed) continue;

      // Dynamic props collision for 40mm / knife / brick
      if (p.age > 0.03 && p.kind !== 'grenade') {
        const dyn = [...this.world.barrels, ...this.world.crates, ...this.world.props];
        let propHit = false;
        for (const pr of dyn) {
          if (pr.exploded || pr.stashed || pr.carried) continue;
          if (pos.distanceTo(pr.pos) < (pr.halfH || 0.45) + p.radius + 0.12) {
            if (p.kind === '40mm') {
              const expPos = pos.clone();
              this.scene.remove(p.mesh);
              this.projectiles.splice(i, 1);
              projContext?.onExplosion?.(expPos, 6.8, p.weaponName, p.attackerName);
              removed = true;
            } else {
              const dir = p.vel.lengthSq() > 0.01 ? p.vel.clone().normalize() : new THREE.Vector3(0, 0, -1);
              const tmpHits = [];
              this._applyPropHit(pr, pos.clone(), dir, 0.75, pos.distanceTo(this.camera.position), {
                force: p.force,
                damage: p.damage,
              }, tmpHits);
              if (tmpHits.length > 0) {
                for (const h of tmpHits) {
                  if (h.kind === 'barrel_explode') projContext?.onBarrelExplode?.(h.barrel);
                }
              }
              p.vel.multiplyScalar(-0.35);
              propHit = true;
            }
            break;
          }
        }
        if (removed) continue;
        if (propHit && p.kind === 'knife') {
          this.scene.remove(p.mesh);
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      // World geometry collision
      const hit = this.world.checkPointCollision(px, py, pz, pos.x, pos.y, pos.z, p.radius);
      if (hit) {
        if (p.kind === '40mm') {
          const expPos = hit.point.clone().addScaledVector(hit.normal, 0.12);
          this.scene.remove(p.mesh);
          this.projectiles.splice(i, 1);
          projContext?.onExplosion?.(expPos, 6.8, p.weaponName, p.attackerName);
          continue;
        }
        pos.copy(hit.point).addScaledVector(hit.normal, p.radius);
        if (p.kind === 'knife') {
          p.stuck = true;
          p.vel.set(0, 0, 0);
          this._spawnSpark(hit.point, hit.normal);
          this.audio?.playCasingBounce?.(false, 2.2, pos.distanceTo(this.camera.position));
          continue;
        }
        const vn = p.vel.dot(hit.normal);
        if (vn < 0) {
          const dCam = pos.distanceTo(this.camera.position);
          if (-vn > 1.6) {
            if (p.kind === 'grenade') this.audio?.playCasingBounce?.(false, -vn * 0.5, dCam);
            else this.audio?.playBodyThud?.(-vn * 0.85, dCam);
          }
          const rest = p.kind === 'grenade' ? 0.46 : 0.32;
          p.vel.addScaledVector(hit.normal, -(1 + rest) * vn);
          p.vel.x *= 0.8;
          p.vel.z *= 0.8;
          p.rotVel.multiplyScalar(0.68);
        }
      }
    }

    // Update Katana / Machete / Knife slash arc trails
    for (let i = this.slashArcs.length - 1; i >= 0; i--) {
      const sa = this.slashArcs[i];
      sa.age += dt;
      const t = sa.age / sa.maxAge;
      if (t >= 1) {
        this.scene.remove(sa.mesh);
        sa.mesh.geometry.dispose();
        sa.mesh.material.dispose();
        this.slashArcs.splice(i, 1);
      } else {
        sa.mesh.position.addScaledVector(sa.forward, dt * 1.4);
        const s = 1 + t * 0.25;
        sa.mesh.scale.set(s, sa.mesh.scale.y < 0 ? -s : s, 1);
        sa.mesh.material.opacity = 0.9 * (1 - t) * (1 - t);
      }
    }

    // Update tracers & wall sparks
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const t = this.tracers[i];
      t.age += dt;
      if (t.age >= t.maxAge) {
        this.scene.remove(t.line);
        t.line.geometry.dispose();
        t.line.material.dispose();
        this.tracers.splice(i, 1);
      } else {
        t.line.material.opacity = 1 - t.age / t.maxAge;
      }
    }
  }
}
