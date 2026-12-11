import * as THREE from 'three';

// Node indices for the 14-node anatomical humanoid skeleton
export const N = {
  PELVIS: 0,
  ABDOMEN: 1,
  CHEST: 2,
  HEAD: 3,
  L_SHOULDER: 4,
  L_ELBOW: 5,
  L_HAND: 6,
  R_SHOULDER: 7,
  R_ELBOW: 8,
  R_HAND: 9,
  L_KNEE: 10,
  L_FOOT: 11,
  R_KNEE: 12,
  R_FOOT: 13,
};

// Rest offsets relative to pelvis (pelvis at y = 0.96 when standing)
const REST_OFFSETS = [
  [0, 0.0, 0],          // 0 pelvis
  [0, 0.22, 0],         // 1 abdomen
  [0, 0.48, 0],         // 2 chest
  [0, 0.74, 0.01],      // 3 head
  [-0.22, 0.45, 0],     // 4 lShoulder
  [-0.26, 0.16, 0.04],  // 5 lElbow
  [-0.28, -0.1, 0.08],  // 6 lHand
  [0.22, 0.45, 0],      // 7 rShoulder
  [0.26, 0.16, 0.04],   // 8 rElbow
  [0.28, -0.1, 0.08],   // 9 rHand
  [-0.115, -0.44, 0.03],// 10 lKnee
  [-0.115, -0.88, 0.0], // 11 lFoot
  [0.115, -0.44, 0.03], // 12 rKnee
  [0.115, -0.88, 0.0],  // 13 rFoot
];

const NODE_RADIUS = [
  0.14, 0.13, 0.15, 0.125,
  0.075, 0.06, 0.055,
  0.075, 0.06, 0.055,
  0.08, 0.075,
  0.08, 0.075,
];

const NODE_INV_MASS = [
  0.42, // 0 pelvis (heavy core)
  0.50, // 1 abdomen
  0.46, // 2 chest (heavy ribcage)
  0.85, // 3 head
  0.78, 1.15, 1.45, // 4-6 L shoulder, elbow, hand
  0.78, 1.15, 1.45, // 7-9 R shoulder, elbow, hand
  0.78, 1.05,       // 10-11 L knee, foot
  0.78, 1.05,       // 12-13 R knee, foot
];

function segLen(a, b) {
  const pa = REST_OFFSETS[a];
  const pb = REST_OFFSETS[b];
  return Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]);
}

const ANAT = {
  SPINE_LOW: segLen(N.PELVIS, N.ABDOMEN),
  SPINE_HIGH: segLen(N.ABDOMEN, N.CHEST),
  NECK: segLen(N.CHEST, N.HEAD),
  SHOULDER_W: Math.abs(REST_OFFSETS[N.L_SHOULDER][0]),
  SHOULDER_DROP: REST_OFFSETS[N.CHEST][1] - REST_OFFSETS[N.L_SHOULDER][1],
  HIP_W: Math.abs(REST_OFFSETS[N.L_KNEE][0]),
  UPPER_ARM: segLen(N.L_SHOULDER, N.L_ELBOW),
  FOREARM: segLen(N.L_ELBOW, N.L_HAND),
  THIGH: segLen(N.PELVIS, N.L_KNEE),
  SHIN: segLen(N.L_KNEE, N.L_FOOT),
};

// Anatomical bone segments (visual + hitboxes + severability + sculpted geometry key)
const BONE_DEFS = [
  { id: 'lowerSpine', a: N.PELVIS, b: N.ABDOMEN, r: 0.145, zone: 'torso', severable: true, severChild: [N.PELVIS, N.L_KNEE, N.L_FOOT, N.R_KNEE, N.R_FOOT], part: 'pants', geoKey: 'torsoLower' },
  { id: 'upperSpine', a: N.ABDOMEN, b: N.CHEST, r: 0.165, zone: 'chest', severable: true, severChild: [N.CHEST, N.HEAD, N.L_SHOULDER, N.L_ELBOW, N.L_HAND, N.R_SHOULDER, N.R_ELBOW, N.R_HAND], part: 'shirt', geoKey: 'torsoUpper' },
  { id: 'neck', a: N.CHEST, b: N.HEAD, r: 0.062, zone: 'neck', severable: true, severChild: [N.HEAD], part: 'skin', geoKey: 'neck' },
  { id: 'lClavicle', a: N.CHEST, b: N.L_SHOULDER, r: 0.076, zone: 'chest', severable: true, severChild: [N.L_SHOULDER, N.L_ELBOW, N.L_HAND], part: 'shirt', geoKey: 'clavicle' },
  { id: 'rClavicle', a: N.CHEST, b: N.R_SHOULDER, r: 0.076, zone: 'chest', severable: true, severChild: [N.R_SHOULDER, N.R_ELBOW, N.R_HAND], part: 'shirt', geoKey: 'clavicle' },
  { id: 'lUpperArm', a: N.L_SHOULDER, b: N.L_ELBOW, r: 0.064, zone: 'lArm', severable: true, severChild: [N.L_ELBOW, N.L_HAND], part: 'shirt', geoKey: 'upperArm' },
  { id: 'lForearm', a: N.L_ELBOW, b: N.L_HAND, r: 0.052, zone: 'lArm', severable: true, severChild: [N.L_HAND], part: 'skin', geoKey: 'forearm' },
  { id: 'rUpperArm', a: N.R_SHOULDER, b: N.R_ELBOW, r: 0.064, zone: 'rArm', severable: true, severChild: [N.R_ELBOW, N.R_HAND], part: 'shirt', geoKey: 'upperArm' },
  { id: 'rForearm', a: N.R_ELBOW, b: N.R_HAND, r: 0.052, zone: 'rArm', severable: true, severChild: [N.R_HAND], part: 'skin', geoKey: 'forearm' },
  { id: 'lThigh', a: N.PELVIS, b: N.L_KNEE, r: 0.092, zone: 'lLeg', severable: true, severChild: [N.L_KNEE, N.L_FOOT], part: 'pants', geoKey: 'thigh' },
  { id: 'lShin', a: N.L_KNEE, b: N.L_FOOT, r: 0.07, zone: 'lLeg', severable: true, severChild: [N.L_FOOT], part: 'pants', geoKey: 'shin' },
  { id: 'rThigh', a: N.PELVIS, b: N.R_KNEE, r: 0.092, zone: 'rLeg', severable: true, severChild: [N.R_KNEE, N.R_FOOT], part: 'pants', geoKey: 'thigh' },
  { id: 'rShin', a: N.R_KNEE, b: N.R_FOOT, r: 0.07, zone: 'rLeg', severable: true, severChild: [N.R_FOOT], part: 'pants', geoKey: 'shin' },
];

// Structural cross-braces keep the torso & shoulders rigid without collapsing flat
const BRACE_LINKS = [
  [N.PELVIS, N.CHEST, 0.85],
  [N.L_SHOULDER, N.R_SHOULDER, 0.9],
  [N.L_SHOULDER, N.ABDOMEN, 0.65],
  [N.R_SHOULDER, N.ABDOMEN, 0.65],
  [N.PELVIS, N.L_SHOULDER, 0.35],
  [N.PELVIS, N.R_SHOULDER, 0.35],
];

const SKIN_TONES = [0xf1c7a5, 0xe0ac86, 0xc98e67, 0xa86e4c, 0x7d4c32, 0x563222];
const HAIR_COLORS = [0x181512, 0x3b2618, 0x6b4423, 0xb88c4a, 0x525252];
const SHIRT_COLORS = [0x2c4257, 0x3b4d3b, 0x434852, 0x613239, 0x57534e, 0x334155, 0x715b43];
const PANTS_COLORS = [0x1e2430, 0x282b33, 0x36342f, 0x1b2b3a, 0x2b2626];

const UP = new THREE.Vector3(0, 1, 0);
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _orthoRight = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _q1 = new THREE.Quaternion();

function makeTaperedLimb(profilePoints, radialSegs = 12) {
  const pts = [new THREE.Vector2(0, profilePoints[0][1])];
  for (const [r, y] of profilePoints) {
    pts.push(new THREE.Vector2(r, y));
  }
  pts.push(new THREE.Vector2(0, profilePoints[profilePoints.length - 1][1]));
  const geo = new THREE.LatheGeometry(pts, radialSegs);
  geo.computeVertexNormals();
  return geo;
}

const LIMB_PROFILES = {
  torsoUpper: [
    [0.72, -0.5],
    [0.84, -0.22],
    [1.06, 0.18],
    [1.02, 0.4],
    [0.74, 0.5],
  ],
  torsoLower: [
    [0.98, -0.5],
    [0.94, -0.15],
    [0.84, 0.25],
    [0.82, 0.5],
  ],
  neck: [
    [1.08, -0.5],
    [0.88, 0.0],
    [0.92, 0.5],
  ],
  clavicle: [
    [0.85, -0.5],
    [0.95, 0.0],
    [0.8, 0.5],
  ],
  upperArm: [
    [0.95, -0.5],
    [0.88, -0.1],
    [0.78, 0.25],
    [0.72, 0.5],
  ],
  forearm: [
    [0.92, -0.5],
    [0.98, -0.22],
    [0.72, 0.25],
    [0.58, 0.5],
  ],
  thigh: [
    [1.06, -0.5],
    [1.02, -0.15],
    [0.82, 0.25],
    [0.72, 0.5],
  ],
  shin: [
    [0.85, -0.5],
    [0.96, -0.2],
    [0.76, 0.18],
    [0.54, 0.5],
  ],
};

function getLimbProfileRadius(geoKey, y) {
  const pts = LIMB_PROFILES[geoKey];
  if (!pts) return 0.9;
  const cy = THREE.MathUtils.clamp(y, pts[0][1], pts[pts.length - 1][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const [r0, y0] = pts[i];
    const [r1, y1] = pts[i + 1];
    if (cy <= y1 || i === pts.length - 2) {
      const span = y1 - y0;
      const t = span > 0.0001 ? THREE.MathUtils.clamp((cy - y0) / span, 0, 1) : 0;
      return r0 + (r1 - r0) * t;
    }
  }
  return pts[pts.length - 1][0];
}

// Shared sculpted anatomical geometries (unit-height y ∈ [-0.5, 0.5], unit-radius)
const SHARED_GEO = {
  torsoUpper: makeTaperedLimb(LIMB_PROFILES.torsoUpper, 14),
  torsoLower: makeTaperedLimb(LIMB_PROFILES.torsoLower, 14),
  neck: makeTaperedLimb(LIMB_PROFILES.neck, 10),
  clavicle: makeTaperedLimb(LIMB_PROFILES.clavicle, 10),
  upperArm: makeTaperedLimb(LIMB_PROFILES.upperArm, 10),
  forearm: makeTaperedLimb(LIMB_PROFILES.forearm, 10),
  thigh: makeTaperedLimb(LIMB_PROFILES.thigh, 12),
  shin: makeTaperedLimb(LIMB_PROFILES.shin, 12),
  joint: new THREE.SphereGeometry(1, 10, 8),

  // Sculpted head & facial anatomy
  headSkull: new THREE.SphereGeometry(0.115, 16, 14),
  jaw: new THREE.CylinderGeometry(0.072, 0.044, 0.09, 10),
  nose: new THREE.ConeGeometry(0.017, 0.042, 6),
  ear: new THREE.SphereGeometry(0.024, 8, 6),
  hairCap: new THREE.SphereGeometry(0.121, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
  hairTop: new THREE.BoxGeometry(0.155, 0.048, 0.175),
  sclera: new THREE.SphereGeometry(0.019, 8, 8),
  iris: new THREE.SphereGeometry(0.011, 7, 7),
  pupil: new THREE.SphereGeometry(0.006, 6, 6),
  brow: new THREE.BoxGeometry(0.036, 0.009, 0.012),
  mouth: new THREE.BoxGeometry(0.042, 0.011, 0.012),

  // Sculpted hands & shoes
  palm: new THREE.BoxGeometry(0.064, 0.082, 0.028),
  fingers: new THREE.BoxGeometry(0.06, 0.066, 0.022),
  thumb: new THREE.CapsuleGeometry(0.01, 0.032, 4, 6),
  shoeUpper: new THREE.BoxGeometry(0.102, 0.075, 0.19),
  shoeSole: new THREE.BoxGeometry(0.108, 0.024, 0.218),
  shoeToe: new THREE.SphereGeometry(0.052, 8, 6),

  // Clothing details
  belt: new THREE.CylinderGeometry(0.128, 0.132, 0.04, 12),
  collar: new THREE.TorusGeometry(0.078, 0.016, 6, 12),

  // Gore stumps, exposed internal anatomy & surface wounds
  stumpFlesh: new THREE.CylinderGeometry(0.062, 0.072, 0.06, 8),
  stumpBone: new THREE.CylinderGeometry(0.022, 0.026, 0.085, 7),
  arteryTip: new THREE.CylinderGeometry(0.011, 0.014, 0.045, 6),
  organLobe: new THREE.SphereGeometry(0.052, 8, 7),
  intestine: new THREE.TorusGeometry(0.046, 0.017, 6, 12),
  ribArc: new THREE.TorusGeometry(0.085, 0.011, 5, 10, Math.PI * 0.9),
  gashCore: new THREE.BoxGeometry(0.022, 0.022, 0.022),
  wound: new THREE.SphereGeometry(0.038, 6, 6),
  vertebra: new THREE.CylinderGeometry(0.028, 0.03, 0.032, 7),
  trachea: new THREE.CylinderGeometry(0.015, 0.016, 0.06, 7),
  heartMesh: new THREE.SphereGeometry(0.044, 8, 7),
  lungLobe: new THREE.SphereGeometry(0.056, 8, 7),
  liverLobe: new THREE.BoxGeometry(0.088, 0.046, 0.062),
  skullPlate: new THREE.SphereGeometry(0.118, 8, 6, 0, Math.PI * 0.55, Math.PI * 0.18, Math.PI * 0.42).center(),
  muscleStrip: new THREE.BoxGeometry(0.026, 0.075, 0.014),
  subcutRim: new THREE.TorusGeometry(0.058, 0.0085, 5, 10),
  tendonCord: new THREE.CylinderGeometry(0.005, 0.006, 0.075, 5),

  // Curved body & head wrap blood decal/drip geometries (centered on +Z)
  bodySplatWrap: new THREE.CylinderGeometry(1.05, 1.05, 0.44, 10, 1, true, -0.62, 1.24),
  bodyCutWrap: new THREE.CylinderGeometry(1.058, 1.058, 0.34, 12, 1, true, -0.78, 1.56),
  bodyDripStrip: new THREE.CylinderGeometry(1.06, 1.06, 1.0, 6, 1, true, -0.14, 0.28).translate(0, -0.5, 0),
  headSplatPatch: new THREE.SphereGeometry(0.118, 10, 8, Math.PI / 2 - 0.45, 0.9, Math.PI * 0.34, Math.PI * 0.32),
  headCutPatch: new THREE.SphereGeometry(0.1195, 10, 8, Math.PI / 2 - 0.52, 1.04, Math.PI * 0.36, Math.PI * 0.28),
  headDripStrip: new THREE.SphereGeometry(0.120, 6, 8, Math.PI / 2 - 0.1, 0.2, Math.PI * 0.5, Math.PI * 0.42),
};

function makeBodyRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createBodySplatTexture(style, seed) {
  const rng = makeBodyRng(seed);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const paintBlob = (bx, by, br, wobble, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    const steps = 40;
    const p1 = rng() * 6.28;
    const p2 = rng() * 6.28;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * 6.283;
      const r = br * (1 + Math.sin(a * 3 + p1) * wobble * 0.6 + Math.cos(a * 5 + p2) * wobble * 0.4);
      const x = bx + Math.cos(a) * r;
      const y = by + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  };

  if (style === 0) {
    // Entry wound soak + dark cavity + satellite specks
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 92);
    g.addColorStop(0, 'rgba(34, 1, 4, 0.98)');
    g.addColorStop(0.35, 'rgba(105, 4, 10, 0.94)');
    g.addColorStop(0.8, 'rgba(85, 2, 7, 0.42)');
    g.addColorStop(1, 'rgba(70, 2, 6, 0)');
    paintBlob(cx, cy, 76, 0.25, g);
    paintBlob(cx, cy, 24, 0.22, 'rgba(26, 0, 3, 0.96)');
    for (let i = 0; i < 24; i++) {
      const a = rng() * 6.283;
      const d = 52 + rng() * 62;
      paintBlob(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3 + rng() * 7, 0.2, `rgba(${78 + Math.floor(rng() * 55)}, 3, 9, 0.8)`);
    }
  } else if (style === 1) {
    // Exit blowout soak with heavy radiating fingers
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 114);
    g.addColorStop(0, 'rgba(32, 1, 4, 0.98)');
    g.addColorStop(0.5, 'rgba(116, 4, 11, 0.92)');
    g.addColorStop(1, 'rgba(82, 2, 7, 0)');
    paintBlob(cx, cy, 98, 0.34, g);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283 + (rng() - 0.5) * 0.3;
      const dist = 62 + rng() * 54;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillStyle = 'rgba(104, 4, 10, 0.82)';
      ctx.beginPath();
      ctx.ellipse(dist * 0.55, 0, dist * 0.44, 5 + rng() * 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (style === 2) {
    // Deep diagonal slash wound soaked around cut
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rng() - 0.5) * 0.65);
    const g = ctx.createLinearGradient(0, -68, 0, 68);
    g.addColorStop(0, 'rgba(80, 2, 7, 0)');
    g.addColorStop(0.32, 'rgba(118, 5, 11, 0.85)');
    g.addColorStop(0.5, 'rgba(28, 0, 3, 0.98)');
    g.addColorStop(0.68, 'rgba(118, 5, 11, 0.85)');
    g.addColorStop(1, 'rgba(80, 2, 7, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, 108, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(24, 0, 2, 0.96)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 92, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Arterial splatter coat across clothing/skin
    for (let i = 0; i < 28; i++) {
      const x = 24 + rng() * 208;
      const y = 24 + rng() * 208;
      const r = 6 + rng() * 22;
      paintBlob(x, y, r, 0.3, `rgba(${72 + Math.floor(rng() * 58)}, 3, 8, ${0.45 + rng() * 0.45})`);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createBodyDripTexture(seed) {
  const rng = makeBodyRng(seed);
  const w = 64;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const cx = w / 2;
  const p1 = rng() * 6.28;

  ctx.fillStyle = 'rgba(92, 3, 9, 0.92)';
  ctx.beginPath();
  for (let y = 0; y <= 228; y += 6) {
    const t = y / 228;
    const x = cx + Math.sin(t * 7 + p1) * 4.5;
    const hw = 4.5 + (1 - t) * 4.5 + Math.sin(t * 14) * 1.4;
    if (y === 0) ctx.moveTo(x - hw, y);
    else ctx.lineTo(x - hw, y);
  }
  for (let y = 228; y >= 0; y -= 6) {
    const t = y / 228;
    const x = cx + Math.sin(t * 7 + p1) * 4.5;
    const hw = 4.5 + (1 - t) * 4.5 + Math.sin(t * 14) * 1.4;
    ctx.lineTo(x + hw, y);
  }
  ctx.closePath();
  ctx.fill();

  // Swollen wet crimson bead at drip tip
  const endX = cx + Math.sin(7 + p1) * 4.5;
  ctx.fillStyle = 'rgba(130, 5, 12, 0.98)';
  ctx.beginPath();
  ctx.ellipse(endX, 236, 9, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 200, 200, 0.35)';
  ctx.beginPath();
  ctx.ellipse(endX - 3, 233, 2, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const BODY_SPLAT_MATS = [0, 1, 2, 3].map(
  (style, idx) =>
    new THREE.MeshStandardMaterial({
      map: createBodySplatTexture(style, 4100 + idx * 137),
      transparent: true,
      opacity: 0.94,
      roughness: 0.14,
      metalness: 0.12,
      emissive: 0x100002,
      emissiveIntensity: 0.22,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      side: THREE.DoubleSide,
    })
);

function createBodyCutTexture(style, seed) {
  const rng = makeBodyRng(seed);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const paintSlash = (angle, halfLen, maxW, jaggedness) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const steps = 34;
    const topPts = [];
    const botPts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = t * 2 - 1; // -1..1
      const taper = Math.pow(Math.max(0, 1 - u * u), 0.72);
      const x = u * halfLen;
      const jag = jaggedness > 0 && i > 0 && i < steps ? (rng() - 0.5) * jaggedness : 0;
      const hw = maxW * taper + Math.abs(jag) * 0.5;
      topPts.push([x, -hw + jag]);
      botPts.push([x, hw + jag * 0.7]);
    }

    // Outer raw parted pinkish-red dermal/muscle lips
    const lipGrad = ctx.createLinearGradient(0, -maxW * 1.4, 0, maxW * 1.4);
    lipGrad.addColorStop(0, 'rgba(130, 18, 26, 0)');
    lipGrad.addColorStop(0.24, 'rgba(192, 68, 76, 0.88)');
    lipGrad.addColorStop(0.5, 'rgba(128, 12, 20, 0.96)');
    lipGrad.addColorStop(0.76, 'rgba(186, 58, 66, 0.88)');
    lipGrad.addColorStop(1, 'rgba(120, 14, 22, 0)');
    ctx.fillStyle = lipGrad;
    ctx.beginPath();
    topPts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y * 1.35) : ctx.lineTo(x, y * 1.35)));
    for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1] * 1.35);
    ctx.closePath();
    ctx.fill();

    // Deep crimson muscle interior
    ctx.fillStyle = 'rgba(74, 4, 10, 0.97)';
    ctx.beginPath();
    topPts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y * 0.82) : ctx.lineTo(x, y * 0.82)));
    for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1] * 0.82);
    ctx.closePath();
    ctx.fill();

    // Darkest central incision trough
    ctx.fillStyle = 'rgba(16, 0, 2, 0.98)';
    ctx.beginPath();
    topPts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y * 0.36) : ctx.lineTo(x, y * 0.36)));
    for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1] * 0.36);
    ctx.closePath();
    ctx.fill();

    // Pale fascia sheen deep inside central trough
    ctx.strokeStyle = 'rgba(232, 204, 196, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-halfLen * 0.62, 0);
    ctx.quadraticCurveTo(0, (rng() - 0.5) * 3, halfLen * 0.62, 0);
    ctx.stroke();

    ctx.restore();
  };

  if (style === 0) {
    // Clean Deep Razor Slice
    paintSlash(0, 108, 17, 1.2);
    // Fine arterial blood beading along margins
    for (let i = 0; i < 22; i++) {
      const bx = 28 + rng() * 200;
      const u = (bx - cx) / 108;
      const lipY = (1 - u * u) * 16;
      const side = rng() < 0.5 ? -1 : 1;
      const by = cy + side * (lipY + 2 + rng() * 6);
      const r = 1.6 + rng() * 3.2;
      ctx.fillStyle = `rgba(${135 + Math.floor(rng() * 45)}, 5, 14, ${0.78 + rng() * 0.2})`;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 1) {
    // Wide Cleave / Axe Gash
    paintSlash(0, 114, 28, 7.5);
    // Torn cloth/skin fringe & muscle striations
    for (let i = 0; i < 16; i++) {
      const fx = 24 + rng() * 208;
      const fy = cy + (rng() < 0.5 ? -1 : 1) * (12 + rng() * 20);
      ctx.fillStyle = 'rgba(188, 74, 80, 0.42)';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 4 + rng() * 9, 2 + rng() * 4, (rng() - 0.5) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Blood pooling on lower lip
    for (let i = 0; i < 14; i++) {
      const px = 38 + rng() * 180;
      const py = cy + 16 + rng() * 22;
      ctx.fillStyle = `rgba(${98 + Math.floor(rng() * 40)}, 3, 9, ${0.7 + rng() * 0.25})`;
      ctx.beginPath();
      ctx.ellipse(px, py, 5 + rng() * 10, 4 + rng() * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Diagonal Cross-Slash / Saw Gouge
    paintSlash(-0.24, 104, 14, 4.8);
    paintSlash(0.28, 98, 13, 4.8);
    // Smeared crimson droplets cast perpendicular to incisions
    for (let i = 0; i < 28; i++) {
      const dx = 22 + rng() * 212;
      const dy = cy + (rng() < 0.5 ? -1 : 1) * (14 + rng() * 44);
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(Math.PI / 2 + (rng() - 0.5) * 0.45);
      ctx.fillStyle = `rgba(${105 + Math.floor(rng() * 55)}, 4, 10, ${0.55 + rng() * 0.35})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 4 + rng() * 9, 1.5 + rng() * 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const BODY_CUT_MATS = [0, 1, 2].map(
  (style, idx) =>
    new THREE.MeshStandardMaterial({
      map: createBodyCutTexture(style, 6100 + idx * 211),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      roughness: 0.16,
      metalness: 0.12,
      emissive: 0x160003,
      emissiveIntensity: 0.2,
      side: THREE.DoubleSide,
    })
);

const BODY_DRIP_MATS = [0, 1, 2].map(
  (idx) =>
    new THREE.MeshStandardMaterial({
      map: createBodyDripTexture(5200 + idx * 179),
      transparent: true,
      opacity: 0.95,
      roughness: 0.08,
      metalness: 0.18,
      emissive: 0x140003,
      emissiveIntensity: 0.24,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      side: THREE.DoubleSide,
    })
);

const SHARED_MAT = {
  flesh: new THREE.MeshStandardMaterial({ color: 0x7b0812, roughness: 0.25, metalness: 0.05 }),
  bone: new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.55 }),
  wound: new THREE.MeshStandardMaterial({ color: 0x5c030a, roughness: 0.18, emissive: 0x1a0002 }),
  artery: new THREE.MeshStandardMaterial({ color: 0xd90b18, roughness: 0.12, emissive: 0x260104 }),
  organDark: new THREE.MeshStandardMaterial({ color: 0x5c0810, roughness: 0.16, emissive: 0x120002 }),
  intestine: new THREE.MeshStandardMaterial({ color: 0x9e3840, roughness: 0.2 }),
  muscleDeep: new THREE.MeshStandardMaterial({ color: 0x5c0910, roughness: 0.24, metalness: 0.05 }),
  subcutFat: new THREE.MeshStandardMaterial({ color: 0x9c4a3e, roughness: 0.28 }),
  lungMat: new THREE.MeshStandardMaterial({ color: 0x7d2934, roughness: 0.25 }),
  heartMat: new THREE.MeshStandardMaterial({ color: 0x6b0b14, roughness: 0.14, emissive: 0x160002 }),
  liverMat: new THREE.MeshStandardMaterial({ color: 0x450b0e, roughness: 0.18 }),
  brainMat: new THREE.MeshStandardMaterial({ color: 0xb8767d, roughness: 0.28 }),
  cartilage: new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.45 }),
  sclera: new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.25 }),
  pupil: new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.1 }),
  mouth: new THREE.MeshStandardMaterial({ color: 0x6b282b, roughness: 0.55 }),
  sole: new THREE.MeshStandardMaterial({ color: 0xdedede, roughness: 0.72 }),
  belt: new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.5, metalness: 0.25 }),
};

const ANIM_KEYS = ['idle', 'walk', 'run', 'jump', 'cower', 'climb', 'wallrun', 'slide', 'vault', 'roll'];

function makeZeroPoseArray() {
  return Array.from({ length: 14 }, () => [0, 0, 0]);
}

function lerpAngle(a, b, t) {
  return a + (b - a) * t;
}

export class RagdollCharacter {
  constructor(id, scene, world, blood, audio, options = {}) {
    this.id = id;
    this.scene = scene;
    this.world = world;
    this.blood = blood;
    this.audio = audio;

    this.name = options.name || 'Test Dummy';
    this.isPlayerAvatar = Boolean(options.isPlayerAvatar);
    this.behavior = options.behavior || 'idle'; // 'idle' | 'wander' | 'hostile' | 'cower'
    this.facingYaw = options.yaw ?? 0;

    // Health & anatomical integrity
    this.maxHp = options.maxHp ?? 100;
    this.hp = this.maxHp;
    this.state = 'alive'; // 'alive' | 'stagger' | 'falling' | 'getup' | 'dying' | 'dead'
    this.dyingStyle = null;
    this.dyingTimer = 0;
    this.dyingDuration = 0;
    this.staggerTimer = 0;
    this.getupTimer = 0;
    this.getupDuration = 0.85;
    this.staggerHitDir = new THREE.Vector3(0, 0, 1);
    this.staggerHitNode = N.CHEST;
    this.twitchTimer = 0;
    this.fallTime = 0;
    this.fallGroundedTime = 0;
    this.flailPhase = Math.random() * Math.PI * 2;
    this.fallStartY = options.position?.y ?? 0;

    // Locomotion & realistic animation state
    this.animMode = this.behavior === 'cower' ? 'cower' : 'idle';
    this.animWeights = {
      idle: this.behavior === 'cower' ? 0 : 1,
      walk: 0,
      run: 0,
      jump: 0,
      cower: this.behavior === 'cower' ? 1 : 0,
      climb: 0,
      wallrun: 0,
      slide: 0,
      vault: 0,
      roll: 0,
    };
    this.idleTime = Math.random() * 10;
    this.walkPhase = Math.random() * Math.PI * 2;
    this.stridePhase = this.walkPhase;
    this.jumpVelY = 0;
    this.airborne = false;
    this.jumpCooldown = 1.8 + Math.random() * 3.0;
    this.landingTimer = 0;
    this.panicTimer = 0;
    this.cowerTimer = this.behavior === 'cower' ? 9999 : 0;
    this.threatPos = null;
    this.wanderPauseTimer = Math.random() < 0.2 ? 1.2 : 0;
    this.aiTimer = 1.0 + Math.random() * 2.2;
    this.aiTargetAngle = this.facingYaw;
    this.attackCooldown = 0;
    this.currentMoveSpeed = 0;
    this.cowerStepPhase = Math.random() * Math.PI * 2;
    this.cowerMoveFactor = 0;

    // Reusable FK pose buffers
    this._poseBuffers = {
      idle: makeZeroPoseArray(),
      walk: makeZeroPoseArray(),
      run: makeZeroPoseArray(),
      jump: makeZeroPoseArray(),
      cower: makeZeroPoseArray(),
      climb: makeZeroPoseArray(),
      wallrun: makeZeroPoseArray(),
      slide: makeZeroPoseArray(),
      vault: makeZeroPoseArray(),
      roll: makeZeroPoseArray(),
    };
    this._blendedPose = makeZeroPoseArray();
    this._netAirbornePrev = false;

    // Blood & bleeding state (finite realistic ~5L blood volume per dummy)
    this.maxBlood = options.maxBlood ?? 100;
    this.bloodLevel = this.maxBlood;
    this.headBloodLevel = 14;
    this.bleedRate = 0;
    this.bleeders = [];
    this.woundSites = [];
    this.bodyDecals = [];
    this.bodyDrips = [];
    this.moveVel = new THREE.Vector3();
    this.deathRunSpeed = 0;
    this.poolTimer = 0;
    this.smearTimer = 0;
    this.lastThudTime = 0;
    this.bloodSoak = 0;

    // Limb health & sever flags
    this.limbHp = {
      head: 55,
      neck: 45,
      chest: 100,
      torso: 100,
      lArm: 55,
      rArm: 55,
      lLeg: 65,
      rLeg: 65,
    };
    this.severedNodes = new Set();
    this.damagedOrgans = new Set();
    this.severedExtremities = { lHand: false, rHand: false, lFoot: false, rFoot: false };
    this.extremityIntegrity = { lHand: 75, rHand: 75, lFoot: 85, rFoot: 85 };
    this.detachedParts = [];
    this.carried = false;
    this._headGoreCount = 0;
    this.sleeping = false;
    this.sleepTimer = 0;
    this.staggerStyle = 'default';
    this.chokeCoughTimer = 0;
    this.injuredZone = null;
    this.deathDir = new THREE.Vector3(0, 0, 1);
    this._wasInWater = false;
    this._waterSplashTimer = 0;

    // Create 14 physics nodes
    const spawnPos = options.position || new THREE.Vector3(0, 0, 0);
    const pelvisY = spawnPos.y + 0.96;
    const cos = Math.cos(this.facingYaw);
    const sin = Math.sin(this.facingYaw);

    this.nodes = REST_OFFSETS.map((off, idx) => {
      const rx = off[0] * cos + off[2] * sin;
      const rz = -off[0] * sin + off[2] * cos;
      const x = spawnPos.x + rx;
      const y = pelvisY + off[1];
      const z = spawnPos.z + rz;
      return {
        idx,
        x, y, z,
        ox: x, oy: y, oz: z,
        r: NODE_RADIUS[idx],
        invMass: NODE_INV_MASS[idx] ?? 1.0,
        grounded: false,
      };
    });

    // Build distance constraints with anatomical bone structural integrity
    const BONE_INTEGRITY = {
      lowerSpine: 260,
      upperSpine: 260,
      lThigh: 165,
      rThigh: 165,
      lClavicle: 145,
      rClavicle: 145,
      lShin: 125,
      rShin: 125,
      lUpperArm: 120,
      rUpperArm: 120,
      neck: 105,
      lForearm: 95,
      rForearm: 95,
    };
    this.bones = BONE_DEFS.map((def) => {
      const na = this.nodes[def.a];
      const nb = this.nodes[def.b];
      const dist = Math.hypot(nb.x - na.x, nb.y - na.y, nb.z - na.z);
      const maxIntegrity = BONE_INTEGRITY[def.id] ?? 120;
      return {
        ...def,
        length: dist,
        maxIntegrity,
        integrity: maxIntegrity,
        broken: false,
        mesh: null,
        wounds: [],
        deepGoreCount: 0,
      };
    });

    this.braces = BRACE_LINKS.map(([a, b, stiffness]) => {
      const na = this.nodes[a];
      const nb = this.nodes[b];
      return {
        a,
        b,
        length: Math.hypot(nb.x - na.x, nb.y - na.y, nb.z - na.z),
        stiffness,
        active: true,
      };
    });

    // Build 3D lifelike visual meshes & randomized realistic appearance
    this.rootGroup = new THREE.Group();
    this.rootGroup.userData.ragdollId = this.id;
    this.scene.add(this.rootGroup);

    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const defaultShirt = this.behavior === 'hostile' ? 0x6b1d24 : pick(SHIRT_COLORS);
    const defaultPants = this.behavior === 'hostile' ? 0x1a1c22 : pick(PANTS_COLORS);

    this.materials = {
      skin: new THREE.MeshStandardMaterial({
        color: options.skinColor ?? pick(SKIN_TONES),
        roughness: 0.56,
        metalness: 0.02,
      }),
      shirt: new THREE.MeshStandardMaterial({
        color: options.shirtColor ?? defaultShirt,
        roughness: 0.78,
      }),
      pants: new THREE.MeshStandardMaterial({
        color: options.pantsColor ?? defaultPants,
        roughness: 0.86,
      }),
      hair: new THREE.MeshStandardMaterial({
        color: options.hairColor ?? pick(HAIR_COLORS),
        roughness: 0.85,
      }),
      shoe: new THREE.MeshStandardMaterial({
        color: this.behavior === 'hostile' ? 0x111216 : 0x262930,
        roughness: 0.65,
      }),
      iris: new THREE.MeshStandardMaterial({
        color: pick([0x2d4a66, 0x3f2a1d, 0x2e4c36, 0x1e293b]),
        roughness: 0.25,
      }),
    };
    this.baseShirtColor = this.materials.shirt.color.clone();
    this.baseSkinColor = this.materials.skin.color.clone();

    this.hairStyle = Math.floor(Math.random() * 4);
    this.hitMeshes = [];
    this.stumpMeshes = [];
    this.jointMeshes = [];
    this._buildMeshes();
    this._syncMeshes();
  }

  _buildMeshes() {
    // 1. Sculpted anatomical limb segments
    for (let i = 0; i < this.bones.length; i++) {
      const b = this.bones[i];
      const mat = this.materials[b.part] || this.materials.shirt;
      const geo = SHARED_GEO[b.geoKey] || SHARED_GEO.upperArm;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = {
        ragdoll: this,
        ragdollId: this.id,
        boneIndex: i,
        zone: b.zone,
        nodeA: b.a,
        nodeB: b.b,
      };
      this.rootGroup.add(mesh);
      this.hitMeshes.push(mesh);
      b.mesh = mesh;
    }

    // Clothing accents (belt on pelvis/lowerSpine, collar on neck base)
    this.beltMesh = new THREE.Mesh(SHARED_GEO.belt, SHARED_MAT.belt);
    this.beltMesh.castShadow = true;
    this.rootGroup.add(this.beltMesh);

    this.collarMesh = new THREE.Mesh(SHARED_GEO.collar, this.materials.shirt);
    this.collarMesh.rotation.x = Math.PI / 2;
    this.rootGroup.add(this.collarMesh);

    // 2. Smooth joint spheres at shoulders, elbows, knees & hips so deep bends have zero gaps
    const jointDefs = [
      { nodeIdx: N.PELVIS, r: 0.132, mat: this.materials.pants },
      { nodeIdx: N.L_SHOULDER, r: 0.068, mat: this.materials.shirt },
      { nodeIdx: N.R_SHOULDER, r: 0.068, mat: this.materials.shirt },
      { nodeIdx: N.L_ELBOW, r: 0.052, mat: this.materials.skin },
      { nodeIdx: N.R_ELBOW, r: 0.052, mat: this.materials.skin },
      { nodeIdx: N.L_KNEE, r: 0.072, mat: this.materials.pants },
      { nodeIdx: N.R_KNEE, r: 0.072, mat: this.materials.pants },
    ];
    for (const jd of jointDefs) {
      const jm = new THREE.Mesh(SHARED_GEO.joint, jd.mat);
      jm.scale.setScalar(jd.r);
      jm.castShadow = true;
      this.rootGroup.add(jm);
      this.jointMeshes.push({ mesh: jm, nodeIdx: jd.nodeIdx });
    }

    // 3. Sculpted Lifelike Head Group (oval cranium, chin/jaw, nose, ears, hair, expressive eyes & mouth)
    this.headGroup = new THREE.Group();
    const hitData = {
      ragdoll: this,
      ragdollId: this.id,
      boneIndex: 2,
      zone: 'head',
      nodeA: N.HEAD,
      nodeB: N.CHEST,
    };

    const skull = new THREE.Mesh(SHARED_GEO.headSkull, this.materials.skin);
    skull.scale.set(0.88, 1.08, 0.96);
    skull.castShadow = true;
    skull.userData = hitData;
    this.headGroup.add(skull);
    this.hitMeshes.push(skull);

    this.headOverlayGroup = new THREE.Group();
    this.headOverlayGroup.scale.set(0.88, 1.08, 0.96);
    this.headGroup.add(this.headOverlayGroup);

    const jaw = new THREE.Mesh(SHARED_GEO.jaw, this.materials.skin);
    jaw.position.set(0, -0.075, 0.025);
    jaw.scale.set(0.95, 1.0, 1.1);
    jaw.castShadow = true;
    jaw.userData = hitData;
    this.headGroup.add(jaw);

    const nose = new THREE.Mesh(SHARED_GEO.nose, this.materials.skin);
    nose.position.set(0, -0.012, 0.112);
    nose.rotation.x = Math.PI * 0.38;
    this.headGroup.add(nose);

    const lEar = new THREE.Mesh(SHARED_GEO.ear, this.materials.skin);
    lEar.position.set(-0.098, -0.005, 0.0);
    lEar.scale.set(0.45, 1.15, 0.72);
    const rEar = new THREE.Mesh(SHARED_GEO.ear, this.materials.skin);
    rEar.position.set(0.098, -0.005, 0.0);
    rEar.scale.set(0.45, 1.15, 0.72);
    this.headGroup.add(lEar, rEar);

    // Hair style variations
    if (this.hairStyle !== 3) {
      const hairCap = new THREE.Mesh(SHARED_GEO.hairCap, this.materials.hair);
      hairCap.scale.set(0.89, 1.06, 0.98);
      hairCap.position.set(0, 0.015, -0.006);
      hairCap.rotation.x = -0.18;
      hairCap.castShadow = true;
      this.headGroup.add(hairCap);

      if (this.hairStyle === 1) {
        const tuft = new THREE.Mesh(SHARED_GEO.hairTop, this.materials.hair);
        tuft.position.set(0, 0.115, 0.005);
        tuft.rotation.x = -0.1;
        this.headGroup.add(tuft);
      } else if (this.hairStyle === 2) {
        const tuft = new THREE.Mesh(SHARED_GEO.hairTop, this.materials.hair);
        tuft.scale.set(0.85, 0.7, 0.95);
        tuft.position.set(0.015, 0.108, 0.015);
        tuft.rotation.z = -0.14;
        this.headGroup.add(tuft);
      }
    }

    // Expressive Eyes (sclera + iris + pupil)
    const makeEye = (x) => {
      const eg = new THREE.Group();
      eg.position.set(x, 0.014, 0.095);
      const scl = new THREE.Mesh(SHARED_GEO.sclera, SHARED_MAT.sclera);
      scl.scale.set(1.05, 0.82, 0.65);
      const ir = new THREE.Mesh(SHARED_GEO.iris, this.materials.iris);
      ir.position.z = 0.008;
      const pup = new THREE.Mesh(SHARED_GEO.pupil, SHARED_MAT.pupil);
      pup.position.z = 0.015;
      eg.add(scl, ir, pup);
      this.headGroup.add(eg);
      return eg;
    };
    this.lEye = makeEye(-0.038);
    this.rEye = makeEye(0.038);

    // Eyebrows & Mouth (animated for fear/cower, sprint intensity, shock)
    this.lBrow = new THREE.Mesh(SHARED_GEO.brow, this.materials.hair);
    this.lBrow.position.set(-0.038, 0.038, 0.104);
    this.rBrow = new THREE.Mesh(SHARED_GEO.brow, this.materials.hair);
    this.rBrow.position.set(0.038, 0.038, 0.104);
    this.mouthMesh = new THREE.Mesh(SHARED_GEO.mouth, SHARED_MAT.mouth);
    this.mouthMesh.position.set(0, -0.058, 0.094);
    this.headGroup.add(this.lBrow, this.rBrow, this.mouthMesh);

    this.rootGroup.add(this.headGroup);

    // 4. Sculpted Hands (palm + fingers + thumb)
    const buildHand = (side) => {
      const hg = new THREE.Group();
      const palm = new THREE.Mesh(SHARED_GEO.palm, this.materials.skin);
      palm.position.set(0, -0.02, 0);
      palm.castShadow = true;
      const fingers = new THREE.Mesh(SHARED_GEO.fingers, this.materials.skin);
      fingers.position.set(0, -0.085, 0.006);
      fingers.rotation.x = 0.25;
      fingers.castShadow = true;
      const thumb = new THREE.Mesh(SHARED_GEO.thumb, this.materials.skin);
      thumb.position.set(-side * 0.036, -0.02, 0.016);
      thumb.rotation.z = side * 0.55;
      hg.add(palm, fingers, thumb);
      this.rootGroup.add(hg);
      return hg;
    };
    this.lHandMesh = buildHand(-1);
    this.rHandMesh = buildHand(1);

    // 5. Sculpted Sneakers / Boots (upper + white rubber sole + rounded toe)
    const buildShoe = () => {
      const sg = new THREE.Group();
      const upper = new THREE.Mesh(SHARED_GEO.shoeUpper, this.materials.shoe);
      upper.position.set(0, 0.012, 0.042);
      upper.castShadow = true;
      const sole = new THREE.Mesh(SHARED_GEO.shoeSole, SHARED_MAT.sole);
      sole.position.set(0, -0.028, 0.05);
      sole.castShadow = true;
      const toe = new THREE.Mesh(SHARED_GEO.shoeToe, this.materials.shoe);
      toe.scale.set(0.95, 0.65, 1.15);
      toe.position.set(0, 0.002, 0.135);
      sg.add(upper, sole, toe);
      this.rootGroup.add(sg);
      return sg;
    };
    this.lBootMesh = buildShoe();
    this.rBootMesh = buildShoe();
  }

  getPelvisPosition(out = new THREE.Vector3()) {
    const p = this.nodes[N.PELVIS];
    return out.set(p.x, p.y, p.z);
  }

  getHeadPosition(out = new THREE.Vector3()) {
    const h = this.nodes[N.HEAD];
    return out.set(h.x, h.y, h.z);
  }

  getCameraTarget(out = new THREE.Vector3()) {
    const p = this.nodes[N.PELVIS];
    if (this.bones[1]?.broken || this.bones[0]?.broken || this.severedNodes.has(N.CHEST)) {
      return out.set(p.x, p.y, p.z);
    }
    const c = this.nodes[N.CHEST];
    return out.set(c.x * 0.55 + p.x * 0.45, c.y * 0.55 + p.y * 0.45, c.z * 0.55 + p.z * 0.45);
  }

  /**
   * Alert non-hostile dummies to nearby gunfire or explosions so they cower or flee realistically
   */
  notifyDanger(origin, radius = 16) {
    if (this.state !== 'alive' || this.isPlayerAvatar || this.behavior === 'hostile') return;
    const p = this.nodes[N.PELVIS];
    const d = Math.hypot(p.x - origin.x, p.y - origin.y, p.z - origin.z);
    if (d > radius) return;

    this.threatPos = origin.clone();
    this.panicTimer = Math.max(this.panicTimer, 4.8 + Math.random() * 4.2);

    if (
      this.behavior === 'cower' ||
      (this.behavior === 'idle' && Math.random() < 0.72) ||
      (this.behavior === 'wander' && Math.random() < 0.42)
    ) {
      this.cowerTimer = Math.max(this.cowerTimer, 2.8 + Math.random() * 3.4);
    }
  }

  /**
   * Penetrate internal human anatomy (vital organs & major arteries) along the impact ray
   */
  _checkInternalAnatomy(hitPos, hitDir, weaponType, isHeavy) {
    const res = {
      instantKill: false,
      bonusDamage: 0,
      organHit: null,
      arteryHit: null,
      tag: '',
      dying: null,
      bleedMode: null,
      pressure: 1.0,
      bleedRateAdd: 0,
      nodeIdx: null,
      extraGibs: 0,
    };

    const pelvis = this.nodes[N.PELVIS];
    const abdomen = this.nodes[N.ABDOMEN];
    const chest = this.nodes[N.CHEST];
    const head = this.nodes[N.HEAD];
    const lSh = this.nodes[N.L_SHOULDER];
    const rSh = this.nodes[N.R_SHOULDER];

    const torsoUp = new THREE.Vector3(
      chest.x - abdomen.x,
      chest.y - abdomen.y,
      chest.z - abdomen.z
    );
    if (torsoUp.lengthSq() < 0.0001) torsoUp.set(0, 1, 0);
    else torsoUp.normalize();

    const torsoRight = new THREE.Vector3(rSh.x - lSh.x, rSh.y - lSh.y, rSh.z - lSh.z);
    if (torsoRight.lengthSq() < 0.0001) torsoRight.set(1, 0, 0);
    else torsoRight.normalize();

    const torsoFwd = new THREE.Vector3().crossVectors(torsoRight, torsoUp);
    if (torsoFwd.lengthSq() < 0.0001) torsoFwd.set(0, 0, 1);
    else torsoFwd.normalize();

    const penDepth = weaponType === 'slash' ? (isHeavy ? 0.28 : 0.22) : 0.38;

    const minDistToPoint = (cx, cy, cz) => {
      let bestSq = Infinity;
      for (let s = 0; s <= 4; s++) {
        const d = (s / 4) * penDepth;
        const px = hitPos.x + hitDir.x * d;
        const py = hitPos.y + hitDir.y * d;
        const pz = hitPos.z + hitDir.z * d;
        const dSq = (px - cx) ** 2 + (py - cy) ** 2 + (pz - cz) ** 2;
        if (dSq < bestSq) bestSq = dSq;
      }
      return Math.sqrt(bestSq);
    };

    const minDistToSegment = (ax, ay, az, bx, by, bz) => {
      const abx = bx - ax;
      const aby = by - ay;
      const abz = bz - az;
      const abLenSq = abx * abx + aby * aby + abz * abz || 0.0001;
      let bestSq = Infinity;
      for (let s = 0; s <= 4; s++) {
        const d = (s / 4) * penDepth;
        const px = hitPos.x + hitDir.x * d;
        const py = hitPos.y + hitDir.y * d;
        const pz = hitPos.z + hitDir.z * d;
        const t = THREE.MathUtils.clamp(
          ((px - ax) * abx + (py - ay) * aby + (pz - az) * abz) / abLenSq,
          0,
          1
        );
        const qx = ax + abx * t;
        const qy = ay + aby * t;
        const qz = az + abz * t;
        const dSq = (px - qx) ** 2 + (py - qy) ** 2 + (pz - qz) ** 2;
        if (dSq < bestSq) bestSq = dSq;
      }
      return Math.sqrt(bestSq);
    };

    // 1. Vital Organs
    // Brain
    if (!this.bones[2].broken && minDistToPoint(head.x, head.y + 0.02, head.z) <= 0.095) {
      res.instantKill = true;
      res.bonusDamage = 120;
      res.organHit = 'brain';
      res.tag = 'BRAIN SHOT';
      res.dying = 'headshot_snap';
      res.extraGibs = 12;
      this.damagedOrgans.add('brain');
      return res;
    }

    // Heart (slightly left of upper chest midline)
    const heartX = THREE.MathUtils.lerp(abdomen.x, chest.x, 0.62) - torsoRight.x * 0.045 + torsoFwd.x * 0.025;
    const heartY = THREE.MathUtils.lerp(abdomen.y, chest.y, 0.62) - torsoRight.y * 0.045 + torsoFwd.y * 0.025;
    const heartZ = THREE.MathUtils.lerp(abdomen.z, chest.z, 0.62) - torsoRight.z * 0.045 + torsoFwd.z * 0.025;
    if (minDistToPoint(heartX, heartY, heartZ) <= 0.072) {
      res.instantKill = true;
      res.bonusDamage = 95;
      res.organHit = 'heart';
      res.tag = 'HEART SHOT';
      res.dying = 'throat_clutch';
      res.bleedMode = 'gush';
      res.pressure = 2.3;
      res.bleedRateAdd = 22;
      res.nodeIdx = N.CHEST;
      this.damagedOrgans.add('heart');
      return res;
    }

    // Spine (posterior torso cord)
    if (!this.bones[0].broken) {
      const spDist = minDistToSegment(
        pelvis.x - torsoFwd.x * 0.075,
        pelvis.y - torsoFwd.y * 0.075,
        pelvis.z - torsoFwd.z * 0.075,
        chest.x - torsoFwd.x * 0.075,
        chest.y - torsoFwd.y * 0.075,
        chest.z - torsoFwd.z * 0.075
      );
      if (spDist <= 0.055) {
        res.instantKill = true;
        res.bonusDamage = 90;
        res.organHit = 'spine';
        res.tag = 'SPINE SEVERED';
        res.dying = 'headshot_snap';
        res.nodeIdx = N.ABDOMEN;
        this.damagedOrgans.add('spine');
        return res;
      }
    }

    // 2. Major Arteries (Carotid, Aorta, Femoral, Brachial)
    // Carotid Artery (neck)
    if (!this.bones[2].broken && minDistToSegment(chest.x, chest.y, chest.z, head.x, head.y, head.z) <= 0.058) {
      res.instantKill = true;
      res.bonusDamage = 85;
      res.arteryHit = 'carotid';
      res.tag = 'CAROTID ARTERY';
      res.dying = 'throat_clutch';
      res.bleedMode = 'gush';
      res.pressure = 2.45;
      res.bleedRateAdd = 24;
      res.nodeIdx = N.CHEST;
      this.damagedOrgans.add('carotid');
      return res;
    }

    // Descending Aorta (midline spine/torso)
    if (
      !this.bones[0].broken &&
      minDistToSegment(abdomen.x, abdomen.y - 0.08, abdomen.z, chest.x, chest.y, chest.z) <= 0.052
    ) {
      res.instantKill = true;
      res.bonusDamage = 88;
      res.arteryHit = 'aorta';
      res.tag = 'AORTA RUPTURED';
      res.dying = 'gut_collapse';
      res.bleedMode = 'gush';
      res.pressure = 2.35;
      res.bleedRateAdd = 23;
      res.nodeIdx = N.ABDOMEN;
      this.damagedOrgans.add('aorta');
      return res;
    }

    // Lungs (left & right chest)
    for (const side of [-1, 1]) {
      const lx = THREE.MathUtils.lerp(abdomen.x, chest.x, 0.68) + torsoRight.x * 0.085 * side;
      const ly = THREE.MathUtils.lerp(abdomen.y, chest.y, 0.68) + torsoRight.y * 0.085 * side;
      const lz = THREE.MathUtils.lerp(abdomen.z, chest.z, 0.68) + torsoRight.z * 0.085 * side;
      if (minDistToPoint(lx, ly, lz) <= 0.082) {
        res.bonusDamage = 68;
        res.organHit = 'lungs';
        res.tag = 'LUNG SHOT';
        res.dying = 'throat_clutch';
        res.bleedMode = 'arterial';
        res.pressure = 1.55;
        res.bleedRateAdd = 15;
        res.nodeIdx = N.CHEST;
        this.damagedOrgans.add('lungs');
        return res;
      }
    }

    // Liver (upper right abdomen)
    const livX = abdomen.x + torsoRight.x * 0.065 + torsoUp.x * 0.04 + torsoFwd.x * 0.02;
    const livY = abdomen.y + torsoRight.y * 0.065 + torsoUp.y * 0.04 + torsoFwd.y * 0.02;
    const livZ = abdomen.z + torsoRight.z * 0.065 + torsoUp.z * 0.04 + torsoFwd.z * 0.02;
    if (minDistToPoint(livX, livY, livZ) <= 0.068) {
      res.bonusDamage = 52;
      res.organHit = 'liver';
      res.tag = 'LIVER SHOT';
      res.dying = 'gut_collapse';
      res.bleedMode = 'arterial';
      res.pressure = 1.45;
      res.bleedRateAdd = 14;
      res.nodeIdx = N.ABDOMEN;
      this.damagedOrgans.add('liver');
      return res;
    }

    // Femoral Arteries (upper 65% of inner thighs)
    const lKnee = this.nodes[N.L_KNEE];
    const rKnee = this.nodes[N.R_KNEE];
    if (
      !this.bones[9].broken &&
      minDistToSegment(
        pelvis.x, pelvis.y, pelvis.z,
        THREE.MathUtils.lerp(pelvis.x, lKnee.x, 0.68),
        THREE.MathUtils.lerp(pelvis.y, lKnee.y, 0.68),
        THREE.MathUtils.lerp(pelvis.z, lKnee.z, 0.68)
      ) <= 0.056
    ) {
      res.bonusDamage = 38;
      res.arteryHit = 'femoral_l';
      res.tag = 'FEMORAL ARTERY';
      res.dying = 'crippled_crawl';
      res.bleedMode = 'gush';
      res.pressure = 2.05;
      res.bleedRateAdd = 19;
      res.nodeIdx = N.PELVIS;
      this.damagedOrgans.add('femoral_l');
      return res;
    }
    if (
      !this.bones[11].broken &&
      minDistToSegment(
        pelvis.x, pelvis.y, pelvis.z,
        THREE.MathUtils.lerp(pelvis.x, rKnee.x, 0.68),
        THREE.MathUtils.lerp(pelvis.y, rKnee.y, 0.68),
        THREE.MathUtils.lerp(pelvis.z, rKnee.z, 0.68)
      ) <= 0.056
    ) {
      res.bonusDamage = 38;
      res.arteryHit = 'femoral_r';
      res.tag = 'FEMORAL ARTERY';
      res.dying = 'crippled_crawl';
      res.bleedMode = 'gush';
      res.pressure = 2.05;
      res.bleedRateAdd = 19;
      res.nodeIdx = N.PELVIS;
      this.damagedOrgans.add('femoral_r');
      return res;
    }

    // Brachial Arteries (upper arms)
    const lElb = this.nodes[N.L_ELBOW];
    const rElb = this.nodes[N.R_ELBOW];
    if (!this.bones[5].broken && minDistToSegment(lSh.x, lSh.y, lSh.z, lElb.x, lElb.y, lElb.z) <= 0.048) {
      res.bonusDamage = 24;
      res.arteryHit = 'brachial_l';
      res.tag = 'BRACHIAL ARTERY';
      res.bleedMode = 'gush';
      res.pressure = 1.65;
      res.bleedRateAdd = 14;
      res.nodeIdx = N.L_SHOULDER;
      this.damagedOrgans.add('brachial_l');
      return res;
    }
    if (!this.bones[7].broken && minDistToSegment(rSh.x, rSh.y, rSh.z, rElb.x, rElb.y, rElb.z) <= 0.048) {
      res.bonusDamage = 24;
      res.arteryHit = 'brachial_r';
      res.tag = 'BRACHIAL ARTERY';
      res.bleedMode = 'gush';
      res.pressure = 1.65;
      res.bleedRateAdd = 14;
      res.nodeIdx = N.R_SHOULDER;
      this.damagedOrgans.add('brachial_r');
      return res;
    }

    // Abdominal Guts
    if (
      minDistToPoint(
        abdomen.x + torsoFwd.x * 0.03,
        abdomen.y - torsoUp.y * 0.02,
        abdomen.z + torsoFwd.z * 0.03
      ) <= 0.088
    ) {
      res.bonusDamage = 32;
      res.organHit = 'guts';
      res.tag = 'GUT SHOT';
      res.dying = 'gut_collapse';
      res.bleedRateAdd = 8;
      res.nodeIdx = N.ABDOMEN;
      this.damagedOrgans.add('guts');
    }

    return res;
  }

  /**
   * Inherit player velocity and parkour posture (crouch, slide, airborne, climbing) before fatal hit
   */
  inheritPlayerState(vel, flags = {}) {
    const {
      crouching = false,
      sliding = false,
      wallRunning = false,
      airborne = false,
      climbing = false,
    } = flags;

    const fwdX = Math.sin(this.facingYaw);
    const fwdZ = Math.cos(this.facingYaw);
    const rightX = Math.cos(this.facingYaw);
    const rightZ = -Math.sin(this.facingYaw);

    if (sliding || crouching) {
      const lowered = [N.HEAD, N.CHEST, N.ABDOMEN, N.L_SHOULDER, N.R_SHOULDER];
      for (const idx of lowered) {
        this.nodes[idx].y -= 0.28;
      }
      this.nodes[N.PELVIS].y -= 0.14;
      this.nodes[N.L_ELBOW].y -= 0.22;
      this.nodes[N.R_ELBOW].y -= 0.22;
      this.nodes[N.L_HAND].y -= 0.18;
      this.nodes[N.R_HAND].y -= 0.18;
      this.nodes[N.L_KNEE].y -= 0.08;
      this.nodes[N.R_KNEE].y -= 0.08;
      this.nodes[N.L_KNEE].x += fwdX * 0.14;
      this.nodes[N.L_KNEE].z += fwdZ * 0.14;
      this.nodes[N.R_KNEE].x += fwdX * 0.14;
      this.nodes[N.R_KNEE].z += fwdZ * 0.14;

      // Pitch upper torso back when sliding or tuck forward when crouching
      const pitchSign = sliding ? -1 : 1;
      const upperPitch = pitchSign * (sliding ? 0.16 : 0.13);
      for (const idx of [N.HEAD, N.CHEST, N.L_SHOULDER, N.R_SHOULDER]) {
        this.nodes[idx].x += fwdX * upperPitch;
        this.nodes[idx].z += fwdZ * upperPitch;
      }
      this.nodes[N.ABDOMEN].x += fwdX * (upperPitch * 0.45);
      this.nodes[N.ABDOMEN].z += fwdZ * (upperPitch * 0.45);
      if (sliding) {
        this.nodes[N.L_FOOT].x += fwdX * 0.16;
        this.nodes[N.L_FOOT].z += fwdZ * 0.16;
        this.nodes[N.R_FOOT].x += fwdX * 0.16;
        this.nodes[N.R_FOOT].z += fwdZ * 0.16;
      }
    } else if (airborne || climbing) {
      this.nodes[N.L_ELBOW].x -= rightX * 0.16;
      this.nodes[N.L_ELBOW].y += 0.14;
      this.nodes[N.L_ELBOW].z -= rightZ * 0.16;
      this.nodes[N.R_ELBOW].x += rightX * 0.16;
      this.nodes[N.R_ELBOW].y += 0.14;
      this.nodes[N.R_ELBOW].z += rightZ * 0.16;

      this.nodes[N.L_HAND].x -= rightX * 0.28;
      this.nodes[N.L_HAND].y += 0.24;
      this.nodes[N.L_HAND].z -= rightZ * 0.28;
      this.nodes[N.R_HAND].x += rightX * 0.28;
      this.nodes[N.R_HAND].y += 0.24;
      this.nodes[N.R_HAND].z += rightZ * 0.28;

      this.nodes[N.L_KNEE].x += -rightX * 0.08 + fwdX * 0.10;
      this.nodes[N.L_KNEE].y += 0.08;
      this.nodes[N.L_KNEE].z += -rightZ * 0.08 + fwdZ * 0.10;
      this.nodes[N.R_KNEE].x += rightX * 0.08 + fwdX * 0.10;
      this.nodes[N.R_KNEE].y += 0.08;
      this.nodes[N.R_KNEE].z += rightZ * 0.08 + fwdZ * 0.10;
    }

    const v = vel || new THREE.Vector3();
    const stepScale = 1 / 180; // exact 3-substep 60Hz integration
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      let mult = 1.0;
      if (i === N.HEAD || i === N.CHEST || (i >= N.L_SHOULDER && i <= N.R_HAND)) {
        mult = 1.18;
      } else if ((i === N.L_FOOT || i === N.R_FOOT) && !airborne) {
        mult = 0.72;
      }
      n.ox = n.x - v.x * stepScale * mult;
      n.oy = n.y - v.y * stepScale;
      n.oz = n.z - v.z * stepScale * mult;
    }

    const horizSpd = Math.hypot(v.x, v.z);
    this.currentMoveSpeed = horizSpd;
    this.deathRunSpeed = Math.max(horizSpd, Math.hypot(v.x, v.y, v.z));
    this._inheritedPlayerVel = true;
    if (wallRunning) {
      this.airborne = true;
    }
  }

  /**
   * Apply bullet, blade, blunt, trap, or explosion trauma to a specific bone/zone
   */
  applyHit(info) {
    const {
      zone = 'chest',
      boneIndex = 1,
      point,
      dir,
      damage = 25,
      force = 8,
      weaponType = 'bullet',
      canSever = false,
      isHeavy = false,
      attackerName = 'Unknown',
      weaponName = 'Weapon',
    } = info;

    const hitDir = dir ? dir.clone().normalize() : new THREE.Vector3(0, 0, 1);
    this.wake();
    this.injuredZone = zone;
    const bone = this.bones[boneIndex] || this.bones[1];
    const hitNodeIdx = zone === 'head' ? N.HEAD : bone.b;
    const hitNode = this.nodes[hitNodeIdx];
    const hitPos = point
      ? point.clone()
      : new THREE.Vector3(hitNode.x, hitNode.y, hitNode.z);

    // Internal organs & major arteries penetration check
    const anat = this._checkInternalAnatomy(hitPos, hitDir, weaponType, isHeavy);

    // Anatomical damage multipliers
    let mult = 1.0;
    if (zone === 'head') mult = 3.2;
    else if (zone === 'neck') mult = 2.6;
    else if (zone === 'chest') mult = 1.25;
    else if (zone === 'torso') mult = 1.0;
    else mult = 0.68;

    const actualDamage = damage * mult + (anat.bonusDamage || 0);
    const wasAliveOrDying = this.state !== 'dead';

    if (this.limbHp[zone] !== undefined) {
      this.limbHp[zone] = Math.max(0, this.limbHp[zone] - actualDamage);
    }

    const isSlash = weaponType === 'slash' || weaponType === 'saw';
    const isHeadshot = zone === 'head';
    const isArterial =
      zone === 'neck' ||
      zone === 'chest' ||
      canSever ||
      anat.bleedMode === 'gush' ||
      anat.bleedMode === 'arterial';

    // Check for dismemberment / decapitation / torso bisection / extremity severing
    // Requires sustained bone/tissue structural breakdown (2 ordinary gunshots won't bisect a body!)
    let severed = false;
    let extremitySevered = null;
    const targetBone = zone === 'head' ? this.bones[2] : bone;
    const isTorsoBone = targetBone.id === 'lowerSpine' || targetBone.id === 'upperSpine';

    let structDmg = 0;
    if (weaponType === 'slash' || weaponType === 'saw') {
      structDmg = damage * (isHeavy ? 1.75 : 1.15);
    } else if (weaponType === 'explosion') {
      structDmg = damage * 1.35;
    } else if (weaponType === 'shotgun') {
      structDmg = damage * (isTorsoBone ? 0.35 : 0.62);
    } else if (weaponType === 'sniper') {
      structDmg = damage * (isTorsoBone ? 0.34 : 0.65);
    } else if (weaponType === 'bullet') {
      const isMagnum = Boolean(canSever);
      const bulletMult = isTorsoBone ? (isMagnum ? 0.14 : 0.06) : isMagnum ? 0.38 : 0.22;
      structDmg = damage * bulletMult;
    } else {
      structDmg = damage * 0.25;
    }

    targetBone.integrity = Math.max(0, (targetBone.integrity ?? 120) - structDmg);

    const extChecks = {
      lForearm: { key: 'lHand', nodeIdx: N.L_HAND, maxDist: 0.16, tag: 'HAND' },
      rForearm: { key: 'rHand', nodeIdx: N.R_HAND, maxDist: 0.16, tag: 'HAND' },
      lShin: { key: 'lFoot', nodeIdx: N.L_FOOT, maxDist: 0.18, tag: 'FOOT' },
      rShin: { key: 'rFoot', nodeIdx: N.R_FOOT, maxDist: 0.18, tag: 'FOOT' },
    };
    const ext = extChecks[targetBone.id];
    let hitExtremity = false;
    if (ext && !this.severedExtremities[ext.key]) {
      const en = this.nodes[ext.nodeIdx];
      if (Math.hypot(hitPos.x - en.x, hitPos.y - en.y, hitPos.z - en.z) < ext.maxDist) {
        hitExtremity = true;
        this.extremityIntegrity[ext.key] = Math.max(0, (this.extremityIntegrity[ext.key] ?? 75) - structDmg);
        if (this.extremityIntegrity[ext.key] <= 0 && (canSever || weaponType === 'bullet' || weaponType === 'explosion')) {
          severed = this._severExtremity(ext.key, hitPos, hitDir, force);
          if (severed) extremitySevered = ext.tag;
        }
      }
    }

    const canSeverBody = !isTorsoBone || canSever || weaponType !== 'bullet';
    if (!severed && !hitExtremity && !targetBone.broken && targetBone.severable && canSeverBody && targetBone.integrity <= 0) {
      severed = this.severBone(targetBone, hitDir, force);
    }

    const arterialHit = isArterial || severed;
    const bloodCost = severed
      ? 16.0
      : arterialHit
      ? 9.5
      : weaponType === 'shotgun' || weaponType === 'sniper'
      ? 8.5
      : 4.5;
    const bloodUsed = this.consumeBlood(bloodCost);
    const bloodRatio = bloodUsed / bloodCost;

    this._attachWoundVisual(bone, hitPos, isSlash, {
      zone,
      hitDir,
      damage: actualDamage,
      weaponType,
      hasBlood: bloodRatio > 0.08,
    });
    const severeTrauma =
      isHeavy ||
      weaponType === 'shotgun' ||
      weaponType === 'sniper' ||
      weaponType === 'explosion' ||
      (isSlash && actualDamage >= 55) ||
      targetBone.integrity < 55;
    if (
      severeTrauma &&
      ((zone === 'chest' || zone === 'torso') ||
        zone === 'lArm' || zone === 'rArm' || zone === 'lLeg' || zone === 'rLeg')
    ) {
      this._attachDeepGashOrOrganVisual(bone, hitPos, isSlash, zone);
    }
    if (isHeadshot && (actualDamage >= 55 || anat.organHit === 'brain')) {
      this._attachHeadGoreVisual(hitPos, weaponType === 'shotgun' || weaponType === 'sniper' || weaponType === 'explosion');
      if (weaponType === 'shotgun' || weaponType === 'sniper' || weaponType === 'explosion') {
        this._spawnDetachedGorePart('skull_frag', hitPos, hitDir, force);
        this._spawnDetachedGorePart('meat_chunk', hitPos, hitDir, force * 0.85);
      }
    }

    // Blood soaking on clothes/skin scales with actual blood remaining
    this.bloodSoak = Math.min(1, this.bloodSoak + actualDamage * 0.008 * bloodRatio);
    this._updateBloodSoakVisual();

    const burstCount =
      weaponType === 'sniper'
        ? 56
        : weaponType === 'shotgun'
        ? 48
        : severed
        ? 68
        : anat.bleedMode === 'gush'
        ? 52
        : isHeadshot
        ? 50
        : weaponType === 'slash'
        ? 38
        : 22;

    const gibsCount =
      (severed ? 16 : isHeadshot && (weaponType === 'shotgun' || weaponType === 'sniper') ? 14 : 0) + (anat.extraGibs || 0);

    // Entry/Exit blood sprays & wall splatters only fire if dummy still has blood!
    if (bloodRatio > 0.04) {
      const entryCount = Math.max(1, Math.ceil(burstCount * 0.42 * bloodRatio));
      const exitCount = Math.max(1, Math.ceil(burstCount * 0.75 * bloodRatio));
      const spdScale = 0.45 + 0.55 * bloodRatio;

      this.blood.spawnBurst(hitPos, hitDir.clone().negate().add(new THREE.Vector3(0, 0.3, 0)), {
        count: entryCount,
        speed: 4.5 * spdScale,
        spread: 0.72,
        arterial: arterialHit,
        mist: Math.round((isHeadshot || severed || weaponType === 'sniper' ? 14 : 5) * bloodRatio),
        feedsPool: true,
        poolAmount: 0.028 * bloodRatio,
      });

      this.blood.spawnBurst(hitPos, hitDir, {
        count: exitCount,
        speed:
          (weaponType === 'sniper'
            ? 13.0
            : weaponType === 'shotgun'
            ? 12.0
            : anat.bleedMode === 'gush'
            ? 10.5
            : 8.5) * spdScale,
        spread: weaponType === 'shotgun' ? 0.65 : weaponType === 'sniper' ? 0.34 : 0.42,
        arterial: arterialHit,
        mist: Math.round(
          (isHeadshot || weaponType === 'shotgun' || weaponType === 'sniper' || severed ? 16 : 5) * bloodRatio
        ),
        feedsPool: true,
        poolAmount: 0.035 * bloodRatio,
      });

      this.blood.projectExitSplatter(
        hitPos,
        hitDir,
        weaponType === 'sniper' ? 9.5 : weaponType === 'shotgun' ? 8.5 : 6.2,
        (severed || weaponType === 'shotgun' || weaponType === 'sniper' ? 1.6 : 0.95) * bloodRatio
      );
    }

    // Rich 3D anatomical gore chunks (brain/skull on headshots, heart/ribs on chest, intestines/organs on gut/bisect)
    if (severed) {
      const goreType = extremitySevered
        ? 'sever'
        : targetBone.id === 'lowerSpine'
        ? 'gut'
        : targetBone.id === 'upperSpine'
        ? 'chest'
        : targetBone.id === 'neck'
        ? 'headshot'
        : 'sever';
      this.blood.spawnGore(hitPos, hitDir, {
        type: goreType,
        count: targetBone.id === 'lowerSpine' || targetBone.id === 'upperSpine' ? 22 : extremitySevered ? 10 : 14,
        speed: 6.5,
        spread: 0.95,
      });
    } else if (isHeadshot && (weaponType === 'shotgun' || weaponType === 'sniper' || actualDamage >= 65 || anat.tag === 'BRAIN SHOT')) {
      this.blood.spawnGore(hitPos, hitDir, {
        type: 'headshot',
        count: weaponType === 'shotgun' || weaponType === 'sniper' ? 16 : 9,
        speed: 7.2,
        spread: 0.85,
      });
    } else if (
      anat.tag &&
      (anat.tag.includes('HEART') || anat.tag.includes('LUNG') || anat.tag.includes('SPINE'))
    ) {
      this.blood.spawnGore(hitPos, hitDir, {
        type: 'chest',
        count: 10 + (anat.extraGibs || 0),
        speed: 6.2,
        spread: 0.85,
      });
    } else if (
      (anat.tag && (anat.tag.includes('LIVER') || anat.tag.includes('GUT'))) ||
      (zone === 'torso' && actualDamage >= 50)
    ) {
      this.blood.spawnGore(hitPos, hitDir, {
        type: 'gut',
        count: 12 + (anat.extraGibs || 0),
        speed: 5.6,
        spread: 0.9,
      });
    } else if (
      weaponType === 'shotgun' ||
      weaponType === 'sniper' ||
      weaponType === 'explosion' ||
      (weaponType === 'slash' && isHeavy) ||
      gibsCount > 0
    ) {
      this.blood.spawnGore(hitPos, hitDir, {
        type: zone === 'chest' ? 'chest' : zone === 'torso' ? 'gut' : 'general',
        count: Math.max(9, gibsCount),
        speed: 6.4,
        spread: 0.9,
      });
    }

    // Track exact physical wound location on node for gravity-driven pool formation
    if (this.woundSites.length < 10) {
      const wn = this.nodes[hitNodeIdx];
      const off = new THREE.Vector3(hitPos.x - wn.x, hitPos.y - wn.y, hitPos.z - wn.z);
      const maxOff = wn.r * 1.1;
      if (off.length() > maxOff) off.setLength(maxOff);
      this.woundSites.push({
        nodeIdx: hitNodeIdx,
        offset: off,
        severity: Math.min(2.2, Math.max(0.6, actualDamage / 42)),
        timer: 0.04 + Math.random() * 0.1,
      });
    }

    // Persistent high-pressure gushing or arterial bleeder (only if blood remains!)
    const bleedAdd = (anat.bleedRateAdd || 0) + (severed ? 18 : arterialHit ? 10 : 3.2);
    this.bleedRate = Math.min(36, this.bleedRate + bleedAdd);

    if (this.bloodLevel > 0.5) {
      if (severed && !extremitySevered) {
        const isLowerBisect = targetBone.id === 'lowerSpine';
        const isUpperBisect = targetBone.id === 'upperSpine';
        const isBisect = isLowerBisect || isUpperBisect;
        const primaryNode = isLowerBisect ? N.ABDOMEN : isUpperBisect ? N.CHEST : targetBone.a;
        const primaryDirB = isLowerBisect
          ? N.CHEST
          : isUpperBisect
          ? N.HEAD
          : targetBone.a === N.CHEST
          ? N.ABDOMEN
          : N.PELVIS;
        this.bleeders.push({
          mode: 'gush',
          nodeIdx: primaryNode,
          dirNodeA: primaryNode,
          dirNodeB: primaryDirB,
          dirOffset: hitDir.clone().multiplyScalar(0.4).add(new THREE.Vector3(0, 0.65, 0)).normalize(),
          intensity: isBisect || targetBone.id === 'neck' ? 2.35 : 1.85,
          pulseRate: 2.3,
          phase: Math.random() * Math.PI * 2,
          age: 0,
          maxAge: 20,
        });
        if (isBisect) {
          this.bleeders.push({
            mode: 'gush',
            nodeIdx: isLowerBisect ? N.PELVIS : N.ABDOMEN,
            dirOffset: new THREE.Vector3(0, 0.85, 0),
            intensity: 1.7,
            pulseRate: 2.0,
            phase: Math.random() * Math.PI * 2,
            age: 0,
            maxAge: 16,
          });
        }
      } else if (!severed) {
        this.bleeders.push({
          mode: anat.bleedMode || (arterialHit ? 'arterial' : 'ooze'),
          nodeIdx: anat.nodeIdx ?? hitNodeIdx,
          dirOffset: hitDir.clone().multiplyScalar(0.55).add(new THREE.Vector3(0, 0.5, 0)).normalize(),
          intensity: anat.pressure || (arterialHit ? 1.25 : 0.45),
          pulseRate: anat.bleedMode === 'gush' || zone === 'neck' ? 2.2 : 1.25,
          phase: Math.random() * Math.PI * 2,
          age: 0,
          maxAge: anat.bleedMode === 'gush' ? 18 : arterialHit ? 11 : 4.5,
        });
      }
    }

    if (anat.instantKill) {
      this.hp = 0;
    } else {
      this.hp = Math.max(0, this.hp - actualDamage);
    }

    // Non-fatal shot startles civilians into panicking / cowering
    if (this.hp > 0 && !this.isPlayerAvatar && this.behavior !== 'hostile') {
      this.panicTimer = 7.5;
      this.threatPos = hitPos.clone().sub(hitDir.clone().multiplyScalar(4));
      if (Math.random() < 0.45) this.cowerTimer = 2.5 + Math.random() * 2.5;
    }

    const prevStateBeforeHit = this.state;
    let killedNow = false;
    if (this.state === 'alive' || this.state === 'stagger' || this.state === 'falling' || this.state === 'getup') {
      if (severed && !extremitySevered && targetBone.id === 'neck') {
        this.hp = 0;
        this._enterDying('decapitated', 0.85, hitDir);
        killedNow = true;
      } else if (severed && !extremitySevered && (targetBone.id === 'lowerSpine' || targetBone.id === 'upperSpine')) {
        this.hp = 0;
        this._enterDying('blast_ragdoll', 0.2, hitDir);
        killedNow = true;
      } else if ((zone === 'neck' || anat.organHit === 'carotid') && (weaponType === 'slash' || this.hp <= 0 || anat.organHit === 'carotid')) {
        this.hp = 0;
        killedNow = true;
        this.bleedRate = Math.max(this.bleedRate, 28);
        if (this.bloodLevel > 0.5) {
          this.bleeders.push({
            mode: 'gush',
            nodeIdx: N.CHEST,
            dirOffset: hitDir.clone().multiplyScalar(0.4).add(new THREE.Vector3(0, 0.75, 0)).normalize(),
            intensity: 2.1,
            pulseRate: 2.6,
            phase: Math.random() * Math.PI * 2,
            age: 0,
            maxAge: 16,
          });
        }
        this._enterDying('throat_choke', 2.4 + Math.random() * 0.85, hitDir);
      } else if (this.hp <= 0) {
        killedNow = true;
        const wasRunning = this.currentMoveSpeed > 1.15;
        if (weaponType === 'explosion' || force >= 18) {
          this._enterDying('blast_ragdoll', 0.15, hitDir);
        } else if (zone === 'head' || anat.dying === 'headshot_snap') {
          this._enterDying('headshot_snap', 0.35, hitDir);
        } else if (wasRunning && zone !== 'lLeg' && zone !== 'rLeg') {
          this._enterDying('running_fall', 0.42, hitDir);
        } else if (anat.dying) {
          const style = anat.dying === 'throat_clutch' ? 'throat_choke' : anat.dying;
          const dur =
            style === 'throat_choke'
              ? 2.4 + Math.random() * 0.8
              : 1.65 + Math.random() * 0.8;
          this._enterDying(style, dur, hitDir);
        } else if (zone === 'neck') {
          this._enterDying('throat_choke', 2.35 + Math.random() * 0.8, hitDir);
        } else if (zone === 'torso' || anat.organHit === 'liver') {
          this._enterDying('gut_clutch', 1.9 + Math.random() * 0.7, hitDir);
        } else if (zone === 'chest' || anat.organHit === 'heart' || anat.organHit === 'lungs') {
          this._enterDying('chest_stagger', 1.7 + Math.random() * 0.7, hitDir);
        } else if (zone === 'lLeg' || zone === 'rLeg') {
          this._enterDying('leg_buckle', 1.8 + Math.random() * 0.7, hitDir);
        } else {
          this._enterDying('gut_clutch', 1.6 + Math.random() * 0.7, hitDir);
        }
      } else {
        this.staggerHitDir.copy(hitDir);
        this.staggerHitNode = hitNodeIdx;
        this.staggerStyle =
          zone === 'neck'
            ? 'throat'
            : zone === 'torso'
            ? 'gut'
            : zone === 'chest'
            ? 'chest'
            : zone === 'lLeg' || zone === 'rLeg'
            ? 'leg'
            : zone === 'lArm' || zone === 'rArm'
            ? 'arm'
            : zone === 'head'
            ? 'head'
            : 'default';
        const knockDown =
          (weaponType === 'blunt' && force >= 14) ||
          force >= 18 ||
          ((zone === 'lLeg' || zone === 'rLeg') && this.limbHp[zone] <= 15);
        if (knockDown) {
          this._enterFalling(true);
        } else if (this.state !== 'falling') {
          if (prevStateBeforeHit === 'alive') {
            for (let i = 0; i < this.nodes.length; i++) {
              const n = this.nodes[i];
              n.ox = n.x - (n.x - n.ox) * (1 / 3);
              n.oy = n.y - (n.y - n.oy) * (1 / 3);
              n.oz = n.z - (n.z - n.oz) * (1 / 3);
            }
          }
          const baseDur =
            this.staggerStyle === 'throat'
              ? 0.95
              : this.staggerStyle === 'gut'
              ? 0.78
              : this.staggerStyle === 'leg'
              ? 0.75
              : this.staggerStyle === 'head'
              ? 0.72
              : 0.48;
          this.state = 'stagger';
          this.staggerTimer = THREE.MathUtils.clamp(Math.max(baseDur, 0.32 + force * 0.015), 0.32, 0.98);
        }
        if (severed && (zone === 'lLeg' || zone === 'rLeg')) {
          this.hp = 0;
          killedNow = true;
          this._enterDying('leg_buckle', 2.2, hitDir);
        }
      }
    }

    // Apply physical hit impulse & realistic rotational torque AFTER any substep rescaling!
    this._applyNodeImpulse(hitNodeIdx, hitDir, force * 1.15);
    if (bone.a !== hitNodeIdx && !bone.broken) {
      this._applyNodeImpulse(bone.a, hitDir, force * 0.5);
    }
    if (zone === 'head' || zone === 'neck' || zone === 'chest') {
      const revDir = hitDir.clone().negate();
      this._applyNodeImpulse(N.CHEST, hitDir, force * 0.32);
      if (zone === 'head') this._applyNodeImpulse(N.HEAD, hitDir, force * 0.45);
      this._applyNodeImpulse(N.L_FOOT, revDir, force * 0.16);
      this._applyNodeImpulse(N.R_FOOT, revDir, force * 0.16);
    } else if (zone === 'lArm' || zone === 'rArm') {
      const hitSh = zone === 'lArm' ? N.L_SHOULDER : N.R_SHOULDER;
      const oppSh = zone === 'lArm' ? N.R_SHOULDER : N.L_SHOULDER;
      const revDir = hitDir.clone().negate();
      this._applyNodeImpulse(hitSh, hitDir, force * 0.6);
      this._applyNodeImpulse(oppSh, revDir, force * 0.35);
    } else if (zone === 'lLeg' || zone === 'rLeg') {
      const kneeIdx = zone === 'lLeg' ? N.L_KNEE : N.R_KNEE;
      const footIdx = zone === 'lLeg' ? N.L_FOOT : N.R_FOOT;
      const revDir = hitDir.clone().negate();
      this._applyNodeImpulse(kneeIdx, hitDir, force * 0.65);
      this._applyNodeImpulse(footIdx, hitDir, force * 0.55);
      this._applyNodeImpulse(N.CHEST, revDir, force * 0.35);
    }
    if (weaponType === 'blunt' || weaponType === 'explosion' || force >= 16) {
      const liftDir = hitDir.clone().add(new THREE.Vector3(0, 0.18, 0)).normalize();
      this._applyNodeImpulse(N.PELVIS, liftDir, force * 0.52);
      this._applyNodeImpulse(N.ABDOMEN, liftDir, force * 0.48);
      this._applyNodeImpulse(N.CHEST, liftDir, force * 0.42);
    }

    const goreTag = severed
      ? extremitySevered === 'HAND'
        ? 'HAND SEVERED'
        : extremitySevered === 'FOOT'
        ? 'FOOT SEVERED'
        : targetBone.id === 'neck'
        ? 'DECAPITATED'
        : targetBone.id === 'upperSpine'
        ? 'CHEST BISECTED'
        : targetBone.id === 'lowerSpine'
        ? 'WAIST BISECTED'
        : targetBone.id === 'lClavicle' || targetBone.id === 'rClavicle'
        ? 'SHOULDER SEVERED'
        : 'DISMEMBERED'
      : anat.tag
      ? anat.tag
      : isHeadshot
      ? 'HEADSHOT'
      : '';

    return {
      damage: actualDamage,
      severed,
      headshot: isHeadshot,
      killed: killedNow && wasAliveOrDying,
      zone,
      goreTag,
      attackerName,
      weaponName,
      dyingStyle: this.dyingStyle,
    };
  }

  /**
   * Cleanly sever a bone joint, spawning exposed flesh, bone, arteries & organs on cut ends
   */
  severBone(bone, impulseDir, force = 8) {
    if (bone.broken) return false;
    bone.broken = true;
    if (bone.mesh) bone.mesh.visible = false;

    const isLowerBisect = bone.id === 'lowerSpine';
    const isUpperBisect = bone.id === 'upperSpine';
    const isBisect = isLowerBisect || isUpperBisect;
    const isClavicle = bone.id === 'lClavicle' || bone.id === 'rClavicle';

    if (isLowerBisect && this.beltMesh) {
      this.beltMesh.visible = false;
    }

    if (bone.severChild) {
      for (const idx of bone.severChild) {
        this.severedNodes.add(idx);
        const sepDir = isLowerBisect
          ? impulseDir.clone().negate().add(new THREE.Vector3(0, 0.3, 0))
          : isUpperBisect
          ? impulseDir.clone().add(new THREE.Vector3(0, 0.65, 0)).normalize()
          : impulseDir.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.5, 0.55, (Math.random() - 0.5) * 0.5));
        this._applyNodeImpulse(idx, sepDir, Math.max(8.5, force * 1.2));
      }
    }

    if (isLowerBisect) {
      // Launch upper torso forward/upward in opposite direction for dramatic waist cleavage
      const upperDir = impulseDir.clone().add(new THREE.Vector3(0, 0.65, 0)).normalize();
      this._applyNodeImpulse(N.ABDOMEN, upperDir, Math.max(9.5, force * 1.15));
      this._applyNodeImpulse(N.CHEST, upperDir, Math.max(9.5, force * 1.15));
    } else if (isUpperBisect) {
      const lowerDir = impulseDir.clone().negate().add(new THREE.Vector3(0, 0.2, 0)).normalize();
      this._applyNodeImpulse(N.ABDOMEN, lowerDir, Math.max(6.5, force * 0.8));
      this._applyNodeImpulse(N.PELVIS, lowerDir, Math.max(6.5, force * 0.8));
    }

    for (const br of this.braces) {
      const aSev = this.severedNodes.has(br.a);
      const bSev = this.severedNodes.has(br.b);
      if (aSev !== bSev || (isClavicle && (br.a === bone.b || br.b === bone.b))) {
        br.active = false;
      }
    }

    const buildStumpGroup = (scale, stumpKind = 'limb') => {
      const grp = new THREE.Group();
      const flesh = new THREE.Mesh(SHARED_GEO.stumpFlesh, SHARED_MAT.muscleDeep);
      const fatRim = new THREE.Mesh(SHARED_GEO.subcutRim, SHARED_MAT.subcutFat);
      fatRim.rotation.x = Math.PI / 2;
      fatRim.position.y = 0.02;
      const boneMesh = new THREE.Mesh(SHARED_GEO.stumpBone, SHARED_MAT.bone);
      boneMesh.position.y = 0.032;
      grp.add(flesh, fatRim, boneMesh);

      // Glossy bright-red severed artery nubs protruding from the stump
      const artCount = stumpKind === 'chest' || stumpKind === 'abdomen' ? 3 : 2;
      for (let i = 0; i < artCount; i++) {
        const ang = (i / artCount) * Math.PI * 2 + 0.4;
        const art = new THREE.Mesh(SHARED_GEO.arteryTip, SHARED_MAT.artery);
        art.position.set(Math.cos(ang) * 0.028, 0.036, Math.sin(ang) * 0.028);
        grp.add(art);
      }

      // Exposed pale tendons around limb/torso perimeter
      for (let i = 0; i < 2; i++) {
        const ang = i * Math.PI + 0.9;
        const tend = new THREE.Mesh(SHARED_GEO.tendonCord, SHARED_MAT.cartilage);
        tend.position.set(Math.cos(ang) * 0.036, 0.025, Math.sin(ang) * 0.036);
        tend.rotation.z = (i === 0 ? 1 : -1) * 0.25;
        grp.add(tend);
      }

      if (stumpKind === 'neck') {
        const vert = new THREE.Mesh(SHARED_GEO.vertebra, SHARED_MAT.bone);
        vert.position.set(0, 0.036, -0.015);
        const windpipe = new THREE.Mesh(SHARED_GEO.trachea, SHARED_MAT.cartilage);
        windpipe.position.set(0, 0.04, 0.02);
        grp.add(vert, windpipe);
      } else if (stumpKind === 'chest') {
        const vert = new THREE.Mesh(SHARED_GEO.vertebra, SHARED_MAT.bone);
        vert.position.set(0, 0.034, -0.025);
        const ribL = new THREE.Mesh(SHARED_GEO.ribArc, SHARED_MAT.bone);
        ribL.position.set(-0.02, 0.022, 0);
        ribL.rotation.set(Math.PI / 2, 0, -0.35);
        const ribR = new THREE.Mesh(SHARED_GEO.ribArc, SHARED_MAT.bone);
        ribR.position.set(0.02, 0.022, 0);
        ribR.rotation.set(Math.PI / 2, 0, 2.75);
        const lung = new THREE.Mesh(SHARED_GEO.lungLobe, SHARED_MAT.lungMat);
        lung.position.set(0.035, 0.03, 0.015);
        lung.scale.set(0.8, 1.1, 0.72);
        const heart = new THREE.Mesh(SHARED_GEO.heartMesh, SHARED_MAT.heartMat);
        heart.position.set(-0.015, 0.036, 0.025);
        heart.scale.set(0.85, 1.15, 0.8);
        grp.add(vert, ribL, ribR, lung, heart);
      } else if (stumpKind === 'abdomen') {
        // Coiled viscera, dark liver & lower rib arcs exposed at bisected torso!
        const vert = new THREE.Mesh(SHARED_GEO.vertebra, SHARED_MAT.bone);
        vert.position.set(0, 0.034, -0.025);
        const gut1 = new THREE.Mesh(SHARED_GEO.intestine, SHARED_MAT.intestine);
        gut1.position.set(0.015, 0.038, 0.012);
        gut1.rotation.set(Math.PI / 2 - 0.25, 0.3, 0.2);

        const gut2 = new THREE.Mesh(SHARED_GEO.intestine, SHARED_MAT.intestine);
        gut2.position.set(-0.022, 0.032, -0.015);
        gut2.rotation.set(Math.PI / 2 + 0.2, -0.4, 0.15);
        gut2.scale.setScalar(0.82);

        const gut3 = new THREE.Mesh(SHARED_GEO.intestine, SHARED_MAT.intestine);
        gut3.position.set(0.004, 0.026, -0.024);
        gut3.rotation.set(Math.PI / 2 + 0.35, 0.5, -0.2);
        gut3.scale.setScalar(0.75);

        const lobe = new THREE.Mesh(SHARED_GEO.liverLobe, SHARED_MAT.liverMat);
        lobe.position.set(0.042, 0.03, 0.022);
        lobe.rotation.set(0.2, 0.4, -0.15);

        for (let ms = 0; ms < 2; ms++) {
          const strip = new THREE.Mesh(SHARED_GEO.muscleStrip, SHARED_MAT.muscleDeep);
          strip.position.set((ms === 0 ? -1 : 1) * 0.045, 0.015, 0.02);
          strip.rotation.set(0.35, 0, (ms === 0 ? 1 : -1) * 0.4);
          grp.add(strip);
        }

        grp.add(vert, gut1, gut2, gut3, lobe);
      }

      grp.scale.setScalar(scale);
      return grp;
    };

    const attachNodeStump = (nodeIdx, scale, dirFromIdx, stumpKind = 'limb', extra = {}) => {
      const grp = buildStumpGroup(scale, stumpKind);
      this.rootGroup.add(grp);
      this.stumpMeshes.push({ grp, nodeIdx, dirFromIdx, ...extra });
    };

    const hitPt = new THREE.Vector3(this.nodes[bone.a].x, this.nodes[bone.a].y, this.nodes[bone.a].z);
    if (isLowerBisect) {
      attachNodeStump(N.ABDOMEN, 1.65, N.CHEST, 'abdomen');
      attachNodeStump(N.PELVIS, 1.55, [N.L_KNEE, N.R_KNEE], 'abdomen');
      this._spawnDetachedGorePart('intestine_coil', hitPt, impulseDir, force);
      this._spawnDetachedGorePart('organ_liver', hitPt, impulseDir, force * 0.9);
      this._spawnDetachedGorePart('rib_chunk', hitPt, impulseDir, force);
      this.woundSites.push(
        { nodeIdx: N.ABDOMEN, offset: new THREE.Vector3(0, -0.04, 0), severity: 2.5, timer: 0.03 },
        { nodeIdx: N.PELVIS, offset: new THREE.Vector3(0, 0.04, 0), severity: 2.2, timer: 0.06 }
      );
    } else if (isUpperBisect) {
      attachNodeStump(N.CHEST, 1.65, N.HEAD, 'chest');
      attachNodeStump(N.ABDOMEN, 1.6, N.PELVIS, 'abdomen');
      this._spawnDetachedGorePart('organ_heart', hitPt, impulseDir, force);
      this._spawnDetachedGorePart('rib_chunk', hitPt, impulseDir, force);
      this._spawnDetachedGorePart('intestine_coil', hitPt, impulseDir, force * 0.85);
      this.woundSites.push(
        { nodeIdx: N.CHEST, offset: new THREE.Vector3(0, -0.04, 0), severity: 2.5, timer: 0.03 },
        { nodeIdx: N.ABDOMEN, offset: new THREE.Vector3(0, 0.04, 0), severity: 2.3, timer: 0.06 }
      );
    } else if (isClavicle) {
      const side = bone.b === N.L_SHOULDER ? -1 : 1;
      attachNodeStump(N.CHEST, 0.96, null, 'limb', { sideOffset: side * 0.145, aimSide: side });
      attachNodeStump(bone.b, 0.88, bone.b === N.L_SHOULDER ? N.L_ELBOW : N.R_ELBOW, 'limb');
      this._spawnDetachedGorePart('rib_chunk', hitPt, impulseDir, force);
      this._spawnDetachedGorePart('meat_chunk', hitPt, impulseDir, force * 0.9);
      this.woundSites.push({
        nodeIdx: N.CHEST,
        offset: new THREE.Vector3(0, 0, 0),
        severity: 2.1,
        timer: 0.04,
      });
    } else {
      const parentMap = {
        [N.CHEST]: N.ABDOMEN,
        [N.PELVIS]: N.ABDOMEN,
        [N.L_SHOULDER]: N.CHEST,
        [N.R_SHOULDER]: N.CHEST,
        [N.L_ELBOW]: N.L_SHOULDER,
        [N.R_ELBOW]: N.R_SHOULDER,
        [N.L_KNEE]: N.PELVIS,
        [N.R_KNEE]: N.PELVIS,
      };
      const parentAnchor = parentMap[bone.a] ?? N.PELVIS;

      if (bone.id === 'neck') {
        attachNodeStump(N.CHEST, 0.92, N.ABDOMEN, 'neck');
        if (this.headGroup) {
          const headStump = buildStumpGroup(0.84, 'neck');
          headStump.position.set(0, -0.106, -0.006);
          headStump.rotation.x = Math.PI;
          this.headGroup.add(headStump);
        }
        this._spawnDetachedGorePart('skull_frag', hitPt, impulseDir, force);
      } else if (bone.id === 'lThigh' || bone.id === 'rThigh') {
        const side = bone.id === 'lThigh' ? -1 : 1;
        const s = THREE.MathUtils.clamp(bone.r / 0.072, 0.72, 1.25);
        attachNodeStump(N.PELVIS, s, N.ABDOMEN, 'limb', { sideOffset: side * 0.085, upOffset: -0.04 });
        attachNodeStump(bone.b, s * 0.88, bone.severChild?.[1] ?? null, 'limb');
      } else if (bone.id === 'lForearm' || bone.id === 'rForearm') {
        const s = THREE.MathUtils.clamp(bone.r / 0.072, 0.65, 1.05);
        attachNodeStump(bone.a, s, parentAnchor, 'limb');
        const handMesh = bone.id === 'lForearm' ? this.lHandMesh : this.rHandMesh;
        if (handMesh) {
          const handStump = buildStumpGroup(s * 0.82, 'limb');
          handStump.position.set(0, 0.032, 0);
          handMesh.add(handStump);
        }
      } else if (bone.id === 'lShin' || bone.id === 'rShin') {
        const s = THREE.MathUtils.clamp(bone.r / 0.072, 0.65, 1.05);
        attachNodeStump(bone.a, s, parentAnchor, 'limb');
        const bootMesh = bone.id === 'lShin' ? this.lBootMesh : this.rBootMesh;
        if (bootMesh) {
          const footStump = buildStumpGroup(s * 0.85, 'limb');
          footStump.position.set(0, 0.055, -0.01);
          bootMesh.add(footStump);
        }
      } else {
        const s = THREE.MathUtils.clamp(bone.r / 0.072, 0.72, 1.15);
        attachNodeStump(bone.a, s, parentAnchor, 'limb');
        attachNodeStump(bone.b, s * 0.86, bone.severChild?.[1] ?? null, 'limb');
      }

      this._spawnDetachedGorePart('meat_chunk', hitPt, impulseDir, force);
      this.woundSites.push({
        nodeIdx: bone.a,
        offset: new THREE.Vector3(0, 0, 0),
        severity: 1.9,
        timer: 0.04,
      });
    }

    // Stream heavy blood decals & drips down remaining chest/torso/limb below severed stump
    if (this.bloodLevel > 2.0) {
      const stumpHost = isUpperBisect
        ? this.bones[0]
        : isLowerBisect
        ? this.bones[1]
        : bone.a === N.CHEST
        ? this.bones[1]
        : this.bones[0];
      if (stumpHost?.mesh && !stumpHost.broken) {
        const startY = bone.a === N.CHEST || isBisect ? 0.36 : -0.05;
        for (let d = 0; d < 3; d++) {
          this._spawnBodyDrip(stumpHost, (Math.random() - 0.5) * Math.PI * 2, startY, true);
        }
      }
    }

    return true;
  }

  /**
   * Sever a distal hand or foot independently as a bouncing physics part
   */
  _severExtremity(key, hitPos, impulseDir, force = 8) {
    if (this.severedExtremities[key]) return false;
    const extDefs = {
      lHand: { mesh: this.lHandMesh, nodeIdx: N.L_HAND, parentIdx: N.L_ELBOW, radius: 0.055, scale: 0.64, isHand: true },
      rHand: { mesh: this.rHandMesh, nodeIdx: N.R_HAND, parentIdx: N.R_ELBOW, radius: 0.055, scale: 0.64, isHand: true },
      lFoot: { mesh: this.lBootMesh, nodeIdx: N.L_FOOT, parentIdx: N.L_KNEE, radius: 0.075, scale: 0.78, isHand: false },
      rFoot: { mesh: this.rBootMesh, nodeIdx: N.R_FOOT, parentIdx: N.R_KNEE, radius: 0.075, scale: 0.78, isHand: false },
    };
    const cfg = extDefs[key];
    if (!cfg || !cfg.mesh) return false;

    this.severedExtremities[key] = true;
    const n = this.nodes[cfg.nodeIdx];
    cfg.mesh.visible = true;
    cfg.mesh.position.set(n.x, cfg.isHand ? n.y : n.y - 0.02, n.z);

    const launchSpeed = Math.max(6.5, force * 0.9);
    const vel = impulseDir.clone().normalize().multiplyScalar(launchSpeed);
    vel.y += 2.2;

    this.detachedParts.push({
      mesh: cfg.mesh,
      pos: cfg.mesh.position.clone(),
      vel,
      rotVel: new THREE.Vector3(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14
      ),
      radius: cfg.radius,
    });

    // Wrist/ankle bone + tendon + artery stump on the remaining distal node
    const grp = new THREE.Group();
    const flesh = new THREE.Mesh(SHARED_GEO.stumpFlesh, SHARED_MAT.muscleDeep);
    const fatRim = new THREE.Mesh(SHARED_GEO.subcutRim, SHARED_MAT.subcutFat);
    fatRim.rotation.x = Math.PI / 2;
    fatRim.position.y = 0.022;
    const boneMesh = new THREE.Mesh(SHARED_GEO.stumpBone, SHARED_MAT.bone);
    boneMesh.position.y = 0.032;
    grp.add(flesh, fatRim, boneMesh);
    for (let i = 0; i < 2; i++) {
      const ang = i * Math.PI + 0.4;
      const art = new THREE.Mesh(SHARED_GEO.arteryTip, SHARED_MAT.artery);
      art.position.set(Math.cos(ang) * 0.024, 0.036, Math.sin(ang) * 0.024);
      const tend = new THREE.Mesh(SHARED_GEO.tendonCord, SHARED_MAT.cartilage);
      tend.position.set(Math.sin(ang) * 0.028, 0.026, Math.cos(ang) * 0.028);
      grp.add(art, tend);
    }
    grp.scale.setScalar(cfg.scale);
    this.rootGroup.add(grp);
    this.stumpMeshes.push({ grp, nodeIdx: cfg.nodeIdx, dirFromIdx: cfg.parentIdx });

    if (this.bloodLevel > 0.5) {
      this.woundSites.push({
        nodeIdx: cfg.nodeIdx,
        offset: new THREE.Vector3(0, 0, 0),
        severity: 1.7,
        timer: 0.03,
      });
      this.bleeders.push({
        mode: 'arterial',
        nodeIdx: cfg.nodeIdx,
        dirNodeA: cfg.nodeIdx,
        dirNodeB: cfg.parentIdx,
        dirOffset: impulseDir.clone().multiplyScalar(0.4).add(new THREE.Vector3(0, 0.5, 0)).normalize(),
        intensity: 1.55,
        pulseRate: 2.3,
        phase: Math.random() * Math.PI * 2,
        age: 0,
        maxAge: 14,
      });
    }

    return true;
  }

  _spawnDetachedGorePart(kind, origin, impulseDir, force = 8) {
    if (!this.detachedParts || this.detachedParts.length >= 18) return;
    const grp = new THREE.Group();
    let radius = 0.055;

    if (kind === 'rib_chunk') {
      const meat = new THREE.Mesh(SHARED_GEO.muscleStrip, SHARED_MAT.muscleDeep);
      meat.scale.set(1.8, 0.85, 1.4);
      grp.add(meat);
      for (let i = 0; i < 2; i++) {
        const rib = new THREE.Mesh(SHARED_GEO.ribArc, SHARED_MAT.bone);
        rib.scale.setScalar(0.58);
        rib.position.y = (i - 0.5) * 0.032;
        rib.rotation.x = Math.PI / 2;
        grp.add(rib);
      }
      radius = 0.062;
    } else if (kind === 'organ_heart') {
      const heart = new THREE.Mesh(SHARED_GEO.heartMesh, SHARED_MAT.heartMat);
      heart.scale.set(0.85, 1.18, 0.8);
      const art = new THREE.Mesh(SHARED_GEO.arteryTip, SHARED_MAT.artery);
      art.position.set(0, 0.045, 0);
      grp.add(heart, art);
      radius = 0.052;
    } else if (kind === 'organ_liver') {
      const liver = new THREE.Mesh(SHARED_GEO.liverLobe, SHARED_MAT.liverMat);
      const lobe2 = new THREE.Mesh(SHARED_GEO.organLobe, SHARED_MAT.liverMat);
      lobe2.scale.set(0.8, 0.55, 0.7);
      lobe2.position.set(0.035, 0.01, 0.012);
      grp.add(liver, lobe2);
      radius = 0.06;
    } else if (kind === 'intestine_coil') {
      for (let i = 0; i < 3; i++) {
        const coil = new THREE.Mesh(SHARED_GEO.intestine, SHARED_MAT.intestine);
        coil.position.set((i - 1) * 0.022, (i % 2) * 0.018, ((i * 7) % 3 - 1) * 0.014);
        coil.rotation.set(Math.PI / 2 + i * 0.35, i * 0.7, i * 0.4);
        coil.scale.setScalar(0.75);
        grp.add(coil);
      }
      radius = 0.065;
    } else if (kind === 'skull_frag') {
      const plate = new THREE.Mesh(SHARED_GEO.skullPlate, SHARED_MAT.bone);
      plate.scale.setScalar(0.55);
      const brain = new THREE.Mesh(SHARED_GEO.organLobe, SHARED_MAT.brainMat);
      brain.scale.set(0.75, 0.55, 0.7);
      brain.position.set(0.01, -0.01, 0);
      grp.add(plate, brain);
      radius = 0.055;
    } else {
      const meat = new THREE.Mesh(SHARED_GEO.organLobe, SHARED_MAT.muscleDeep);
      meat.scale.set(1.15, 0.68, 0.9);
      const strip = new THREE.Mesh(SHARED_GEO.muscleStrip, SHARED_MAT.flesh);
      strip.rotation.z = 0.65;
      const bone = new THREE.Mesh(SHARED_GEO.stumpBone, SHARED_MAT.bone);
      bone.scale.set(0.65, 0.65, 0.65);
      bone.rotation.z = -0.5;
      grp.add(meat, strip, bone);
      radius = 0.052;
    }

    grp.position.copy(origin).add(
      new THREE.Vector3((Math.random() - 0.5) * 0.14, 0.04 + Math.random() * 0.08, (Math.random() - 0.5) * 0.14)
    );
    this.rootGroup.add(grp);

    const spd = Math.max(4.5, Math.min(13, force * 0.72));
    const dir = impulseDir ? impulseDir.clone().normalize() : new THREE.Vector3(0, 1, 0);
    const vel = dir.multiplyScalar(spd).add(
      new THREE.Vector3((Math.random() - 0.5) * 4.2, 2.2 + Math.random() * 2.6, (Math.random() - 0.5) * 4.2)
    );

    this.detachedParts.push({
      mesh: grp,
      pos: grp.position.clone(),
      vel,
      rotVel: new THREE.Vector3((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16),
      radius,
    });
  }

  _attachHeadGoreVisual(worldPoint, isHeavy = false) {
    if (!this.headGroup || !this.headOverlayGroup || this._headGoreCount >= 2) return;
    this._headGoreCount++;
    const grp = new THREE.Group();
    const u = this.headOverlayGroup.worldToLocal(worldPoint.clone());
    if (u.lengthSq() > 0.0001) u.normalize();
    else u.set(0, 0, 1);

    const surfPt = new THREE.Vector3(u.x * 0.115 * 0.88, u.y * 0.115 * 1.08, u.z * 0.115 * 0.96);
    const norm = new THREE.Vector3(u.x / 0.88, u.y / 1.08, u.z / 0.96).normalize();
    grp.position.copy(surfPt).addScaledVector(norm, -0.003);
    grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), norm);

    const cavity = new THREE.Mesh(SHARED_GEO.wound, SHARED_MAT.wound);
    cavity.scale.set(isHeavy ? 1.15 : 0.78, isHeavy ? 0.95 : 0.65, 0.22);
    grp.add(cavity);

    const rim = new THREE.Mesh(SHARED_GEO.subcutRim, SHARED_MAT.subcutFat);
    rim.scale.set(isHeavy ? 0.74 : 0.5, isHeavy ? 0.6 : 0.42, 0.28);
    rim.position.z = 0.002;
    grp.add(rim);

    const brain = new THREE.Mesh(SHARED_GEO.organLobe, SHARED_MAT.brainMat);
    brain.scale.set(isHeavy ? 0.62 : 0.42, isHeavy ? 0.5 : 0.36, 0.22);
    brain.position.z = 0.003;
    grp.add(brain);

    for (let i = 0; i < 2; i++) {
      const skullChip = new THREE.Mesh(SHARED_GEO.skullPlate, SHARED_MAT.bone);
      skullChip.scale.setScalar(isHeavy ? 0.26 : 0.18);
      const xOff = (i === 0 ? -1 : 1) * (isHeavy ? 0.026 : 0.018);
      const yOff = i === 0 ? 0.012 : -0.012;
      skullChip.position.set(xOff, yOff, 0.004);
      skullChip.rotation.set((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.8);
      grp.add(skullChip);
    }

    if (isHeavy) {
      const art = new THREE.Mesh(SHARED_GEO.arteryTip, SHARED_MAT.artery);
      art.scale.setScalar(0.65);
      art.rotation.x = Math.PI / 2;
      art.position.set(0.01, -0.012, 0.006);
      grp.add(art);
    }

    this.headGroup.add(grp);
  }

  _attachDeepGashOrOrganVisual(bone, worldPoint, isSlash = false, zone = null) {
    const z = zone || bone.zone;
    const isTorsoZone = z === 'chest' || z === 'torso' || bone.id === 'upperSpine' || bone.id === 'lowerSpine';
    const maxDeep = isTorsoZone ? 2 : 1;
    if (!bone.mesh || bone.broken || (bone.deepGoreCount || 0) >= maxDeep || bone.wounds.length >= 10) return;
    bone.deepGoreCount = (bone.deepGoreCount || 0) + 1;

    const localPt = bone.mesh.worldToLocal(worldPoint.clone());
    const localY = THREE.MathUtils.clamp(localPt.y, -0.34, 0.34);
    const theta = Math.atan2(localPt.x, localPt.z);
    const surfR = getLimbProfileRadius(bone.geoKey, localY);

    const anchor = new THREE.Group();
    const invR = 1 / Math.max(0.03, bone.r);
    const invL = 1 / Math.max(0.06, bone.length);
    anchor.position.set(Math.sin(theta) * surfR, localY, Math.cos(theta) * surfR);
    anchor.scale.set(invR, invL, invR);

    const grp = new THREE.Group();
    grp.rotation.y = theta;
    anchor.add(grp);

    let cavW;
    let cavH;
    const limScale = THREE.MathUtils.clamp(bone.r / 0.085, 0.52, 1.0);
    if (isTorsoZone) {
      cavW = isSlash ? 0.062 : 0.052;
      cavH = isSlash ? 0.032 : 0.044;
    } else {
      cavW = (isSlash ? 0.034 : 0.028) * limScale;
      cavH = (isSlash ? 0.022 : 0.03) * limScale;
    }

    const gash = new THREE.Mesh(SHARED_GEO.wound, SHARED_MAT.wound);
    gash.scale.set(cavW / 0.038, cavH / 0.038, 0.22);
    gash.position.z = -0.003;
    if (isSlash) gash.rotation.z = (Math.random() - 0.5) * 0.45;
    grp.add(gash);

    const rim = new THREE.Mesh(SHARED_GEO.subcutRim, SHARED_MAT.subcutFat);
    rim.scale.set((cavW / 0.058) * 0.96, (cavH / 0.058) * 0.96, 0.3);
    rim.position.z = 0.001;
    grp.add(rim);

    if (z === 'chest' || bone.id === 'upperSpine') {
      for (let r = 0; r < 2; r++) {
        const rib = new THREE.Mesh(SHARED_GEO.ribArc, SHARED_MAT.bone);
        rib.scale.setScalar(0.54);
        rib.position.set(0, (r - 0.5) * 0.026, -0.041);
        rib.rotation.x = Math.PI / 2;
        grp.add(rib);
      }
      const lung = new THREE.Mesh(SHARED_GEO.lungLobe, SHARED_MAT.lungMat);
      lung.scale.set(0.42, 0.58, 0.22);
      lung.position.set(0.014, -0.004, -0.002);
      grp.add(lung);

      if (bone.deepGoreCount === 1) {
        const heart = new THREE.Mesh(SHARED_GEO.heartMesh, SHARED_MAT.heartMat);
        heart.scale.set(0.42, 0.52, 0.24);
        heart.position.set(-0.012, 0.004, 0.0);
        grp.add(heart);
      }

      const mStrip = new THREE.Mesh(SHARED_GEO.muscleStrip, SHARED_MAT.muscleDeep);
      mStrip.scale.set(0.55, 0.55, 0.35);
      mStrip.position.set(0.028, -0.014, 0.003);
      mStrip.rotation.z = 0.45;
      grp.add(mStrip);
    } else if (z === 'torso' || bone.id === 'lowerSpine') {
      for (let g = 0; g < 2; g++) {
        const coil = new THREE.Mesh(SHARED_GEO.intestine, SHARED_MAT.intestine);
        coil.position.set((g - 0.5) * 0.024, (g - 0.5) * 0.016, 0.002);
        coil.rotation.set(Math.PI / 2 - 0.2, g * 0.6, 0.25);
        coil.scale.setScalar(0.52);
        grp.add(coil);
      }
      const liver = new THREE.Mesh(SHARED_GEO.liverLobe, SHARED_MAT.liverMat);
      liver.scale.set(0.48, 0.48, 0.32);
      liver.position.set(0.014, 0.01, -0.002);
      grp.add(liver);

      const mStrip = new THREE.Mesh(SHARED_GEO.muscleStrip, SHARED_MAT.muscleDeep);
      mStrip.scale.set(0.55, 0.55, 0.35);
      mStrip.position.set(-0.024, -0.014, 0.003);
      mStrip.rotation.z = -0.35;
      grp.add(mStrip);
    } else {
      // Deep limb muscle tear revealing marrow bone & tendons
      const fracBone = new THREE.Mesh(SHARED_GEO.stumpBone, SHARED_MAT.bone);
      fracBone.scale.set(0.52 * limScale, 0.65 * limScale, 0.45 * limScale);
      fracBone.position.z = -0.002;
      grp.add(fracBone);
      for (let m = 0; m < 2; m++) {
        const mStrip = new THREE.Mesh(SHARED_GEO.muscleStrip, SHARED_MAT.muscleDeep);
        mStrip.scale.setScalar(limScale * 0.55);
        mStrip.position.set((m === 0 ? -1 : 1) * 0.014 * limScale, 0, 0.002);
        mStrip.rotation.z = (m === 0 ? 1 : -1) * 0.35;
        const tend = new THREE.Mesh(SHARED_GEO.tendonCord, SHARED_MAT.cartilage);
        tend.scale.setScalar(limScale * 0.55);
        tend.position.set((m === 0 ? 1 : -1) * 0.01 * limScale, 0.006 * limScale, 0.002);
        grp.add(mStrip, tend);
      }
    }

    bone.mesh.add(anchor);
    bone.wounds.push(anchor);
  }

  _attachWoundVisual(bone, worldPoint, isSlash = false, options = {}) {
    const zone = options.zone || bone.zone;
    const damage = options.damage ?? 25;
    const hasBlood = options.hasBlood !== false;
    const weaponType = options.weaponType || 'bullet';
    const computeSlashTilt = (quat, tangentAngle) => {
      if (!options.hitDir) return (Math.random() - 0.5) * 0.55;
      _q1.copy(quat).invert();
      _v1.copy(options.hitDir).applyQuaternion(_q1);
      const tDot = _v1.x * Math.cos(tangentAngle) - _v1.z * Math.sin(tangentAngle);
      const vDot = _v1.y;
      if (Math.abs(tDot) < 0.001 && Math.abs(vDot) < 0.001) return (Math.random() - 0.5) * 0.4;
      let ang = Math.atan2(vDot, tDot);
      if (ang > Math.PI / 2) ang -= Math.PI;
      if (ang < -Math.PI / 2) ang += Math.PI;
      return ang;
    };

    // 1. Headshot splatters, slash lacerations & facial blood drips curved onto head skull
    if (zone === 'head' && this.headGroup && this.headOverlayGroup) {
      if (this.bodyDecals.length < 44) {
        const hl = this.headOverlayGroup.worldToLocal(worldPoint.clone());
        const yaw = Math.atan2(hl.x, hl.z);
        const hLen = hl.length() || 0.12;
        const pitch = -Math.asin(THREE.MathUtils.clamp(hl.y / hLen, -0.78, 0.78));

        if (isSlash) {
          const cutStyle = weaponType === 'saw' ? 2 : Math.floor(Math.random() * BODY_CUT_MATS.length);
          const cutPatch = new THREE.Mesh(SHARED_GEO.headCutPatch, BODY_CUT_MATS[cutStyle]);
          cutPatch.rotation.order = 'YXZ';
          cutPatch.rotation.y = yaw;
          cutPatch.rotation.x = pitch;
          cutPatch.rotation.z = THREE.MathUtils.clamp(
            computeSlashTilt(this.headGroup.quaternion, yaw),
            -0.95,
            0.95
          );
          this.headOverlayGroup.add(cutPatch);
          this.bodyDecals.push(cutPatch);
        } else if (hasBlood) {
          const mat = BODY_SPLAT_MATS[Math.random() < 0.65 ? 0 : 3];
          const patch = new THREE.Mesh(SHARED_GEO.headSplatPatch, mat);
          patch.rotation.order = 'YXZ';
          patch.rotation.y = yaw;
          patch.rotation.x = pitch;
          patch.rotation.z = (Math.random() - 0.5) * 0.6;
          this.headOverlayGroup.add(patch);
          this.bodyDecals.push(patch);
        }

        if (hasBlood) {
          this._spawnHeadDrip(yaw + (Math.random() - 0.5) * 0.25, pitch);
          if (damage >= 45 || isSlash) {
            this._spawnHeadDrip(yaw + (Math.random() - 0.5) * 0.65, pitch + 0.08);
          }
        }
      }
      return;
    }

    if (!bone.mesh || bone.broken) return;
    const localPt = bone.mesh.worldToLocal(worldPoint.clone());
    localPt.x = THREE.MathUtils.clamp(localPt.x, -0.95, 0.95);
    localPt.y = THREE.MathUtils.clamp(localPt.y, -0.44, 0.44);
    localPt.z = THREE.MathUtils.clamp(localPt.z, -0.95, 0.95);
    const theta = Math.atan2(localPt.x, localPt.z);
    const slashTilt = isSlash
      ? THREE.MathUtils.clamp(computeSlashTilt(bone.mesh.quaternion, theta), -0.72, 0.72)
      : 0;
    const coreY = THREE.MathUtils.clamp(localPt.y, -0.38, 0.38);
    const coreSurfR = getLimbProfileRadius(bone.geoKey, coreY);

    if (bone.wounds.length < 10) {
      const anchor = new THREE.Group();
      const invR = 1 / Math.max(0.03, bone.r);
      const invL = 1 / Math.max(0.06, bone.length);
      anchor.position.set(Math.sin(theta) * coreSurfR, coreY, Math.cos(theta) * coreSurfR);
      anchor.scale.set(invR, invL, invR);

      const woundGrp = new THREE.Group();
      woundGrp.rotation.y = theta;
      anchor.add(woundGrp);

      if (isSlash) {
        const cutCore = new THREE.Mesh(SHARED_GEO.wound, SHARED_MAT.wound);
        cutCore.rotation.z = slashTilt;
        cutCore.scale.set(Math.min(1.45, 0.72 + damage / 140), 0.16, 0.14);
        woundGrp.add(cutCore);
      } else {
        const wound = new THREE.Mesh(SHARED_GEO.wound, SHARED_MAT.wound);
        const sz = (0.28 + Math.random() * 0.18) * Math.min(1.3, 0.75 + damage / 90);
        wound.scale.set(sz, sz, 0.16);
        woundGrp.add(wound);
      }
      bone.mesh.add(anchor);
      bone.wounds.push(anchor);
    }

    // 2. Curved procedural cut/blood decal wrapped tightly onto shirt, skin, or pants
    if (isSlash && this.bodyDecals.length < 44) {
      const cutStyle =
        weaponType === 'saw'
          ? 2
          : damage >= 80
          ? 1
          : Math.floor(Math.random() * BODY_CUT_MATS.length);
      const clampedY = THREE.MathUtils.clamp(localPt.y, -0.32, 0.32);
      const surfR = getLimbProfileRadius(bone.geoKey, clampedY);
      const cutRScale = (surfR + 0.034) / 1.058;
      const pivot = new THREE.Group();
      pivot.position.set(0, clampedY, 0);
      pivot.rotation.y = theta;

      const cutMesh = new THREE.Mesh(SHARED_GEO.bodyCutWrap, BODY_CUT_MATS[cutStyle]);
      cutMesh.rotation.z = slashTilt;
      const vScale = THREE.MathUtils.clamp(0.75 + damage / 110, 0.65, 1.25);
      cutMesh.scale.set(cutRScale, vScale, cutRScale);
      pivot.add(cutMesh);

      bone.mesh.add(pivot);
      this.bodyDecals.push(pivot);
    } else if (hasBlood && this.bodyDecals.length < 44) {
      const styleIdx = Math.random() < 0.7 ? 0 : 3;
      const clampedY = THREE.MathUtils.clamp(localPt.y, -0.34, 0.34);
      const surfR = getLimbProfileRadius(bone.geoKey, clampedY);
      const splatRScale = (surfR + 0.03) / 1.05;
      const decal = new THREE.Mesh(SHARED_GEO.bodySplatWrap, BODY_SPLAT_MATS[styleIdx]);
      decal.position.set(0, clampedY, 0);
      decal.rotation.y = theta + (Math.random() - 0.5) * 0.2;
      const hScale = (0.45 + Math.random() * 0.45) * Math.min(1.4, 0.75 + damage / 70);
      decal.scale.set(splatRScale, THREE.MathUtils.clamp(hScale, 0.4, 1.15), splatRScale);
      bone.mesh.add(decal);
      this.bodyDecals.push(decal);

      // Exit-wound blowout blood stain on opposite side of body for penetrating rounds
      if (damage >= 24 && (zone === 'chest' || zone === 'torso' || zone === 'neck')) {
        const exitY = THREE.MathUtils.clamp(localPt.y + (Math.random() - 0.5) * 0.1, -0.32, 0.32);
        const exitSurfR = getLimbProfileRadius(bone.geoKey, exitY);
        const exitRScale = (exitSurfR + 0.03) / 1.05;
        const exitDecal = new THREE.Mesh(SHARED_GEO.bodySplatWrap, BODY_SPLAT_MATS[1]);
        exitDecal.position.set(0, exitY, 0);
        exitDecal.rotation.y = theta + Math.PI + (Math.random() - 0.5) * 0.35;
        exitDecal.scale.set(exitRScale, THREE.MathUtils.clamp(0.75 + damage / 95, 0.6, 1.35), exitRScale);
        bone.mesh.add(exitDecal);
        this.bodyDecals.push(exitDecal);
      }
    }

    // 3. Animated gravity-driven blood drips running down the dummy's body from the wound/cut seam!
    if (hasBlood) {
      const dripCount = isSlash || damage >= 50 ? 2 : 1;
      for (let i = 0; i < dripCount; i++) {
        this._spawnBodyDrip(bone, theta + (Math.random() - 0.5) * 0.35, localPt.y, isSlash || damage >= 50);
      }
    }
  }

  _spawnHeadDrip(yaw, pitch) {
    if (this.bodyDrips.length >= 26 || !this.headOverlayGroup) return;
    const mat = BODY_DRIP_MATS[Math.floor(Math.random() * BODY_DRIP_MATS.length)];
    const mesh = new THREE.Mesh(SHARED_GEO.headDripStrip, mat);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.y = yaw;
    mesh.rotation.x = THREE.MathUtils.clamp(pitch, -0.45, 0.45);
    mesh.scale.set(0.65 + Math.random() * 0.5, 0.05, 1.0);
    this.headOverlayGroup.add(mesh);

    this.bodyDrips.push({
      mesh,
      isHead: true,
      currentLen: 0.05,
      targetLen: 0.55 + Math.random() * 0.45,
      maxLen: 1.0,
      vel: 0,
      delay: 0.04 + Math.random() * 0.25,
      dropTimer: 0.9 + Math.random() * 1.2,
      active: true,
    });
  }

  _spawnBodyDrip(bone, theta, startY, heavy = false) {
    if (this.bodyDrips.length >= 26 || !bone?.mesh || bone.broken) return;
    const clampedY = THREE.MathUtils.clamp(startY, -0.35, 0.42);
    const dripSurfR = getLimbProfileRadius(bone.geoKey, clampedY);
    const dripRScale = (dripSurfR + 0.036) / 1.06;
    const mat = BODY_DRIP_MATS[Math.floor(Math.random() * BODY_DRIP_MATS.length)];
    const mesh = new THREE.Mesh(SHARED_GEO.bodyDripStrip, mat);
    mesh.position.set(0, clampedY, 0);
    mesh.rotation.y = theta;
    mesh.scale.set(dripRScale, 0.02, dripRScale);
    bone.mesh.add(mesh);

    const maxAvail = Math.max(0.18, clampedY + 0.48);
    this.bodyDrips.push({
      mesh,
      bone,
      isHead: false,
      startY: clampedY,
      wrapRadius: dripSurfR + 0.036,
      currentLen: 0.02,
      targetLen: Math.min(maxAvail, (heavy ? 0.35 : 0.24) + Math.random() * 0.45),
      maxLen: maxAvail,
      vel: 0,
      delay: 0.04 + Math.random() * 0.32,
      dropTimer: 0.75 + Math.random() * 1.15,
      active: true,
    });
  }

  _updateBodyDrips(dt) {
    if (this.bodyDrips.length === 0) return;
    for (let i = 0; i < this.bodyDrips.length; i++) {
      const d = this.bodyDrips[i];
      if (!d.active) continue;
      if (d.delay > 0) {
        d.delay -= dt;
        continue;
      }

      if (d.isHead) {
        const headSupply = this.bones[2].broken ? this.headBloodLevel : this.bloodLevel;
        if (headSupply <= 0.15) {
          d.active = false;
          continue;
        }
        if (this.bones[2].broken) {
          _v1.set(0, 1, 0).applyQuaternion(this.headGroup.quaternion);
        } else {
          const h = this.nodes[N.HEAD];
          const c = this.nodes[N.CHEST];
          _v1.set(h.x - c.x, h.y - c.y, h.z - c.z).normalize();
        }
        const gAlign = Math.max(0.1, _v1.y);
        const vol = Math.max(0, 1 - d.currentLen / d.targetLen);
        d.vel = Math.max(0.02, d.vel + (gAlign * 0.28 * (0.25 + 0.75 * vol) - 2.6 * d.vel) * dt);
        d.currentLen = Math.min(d.targetLen, d.currentLen + d.vel * dt);
        d.mesh.scale.y = d.currentLen;

        if (d.currentLen > 0.35 && headSupply > 0.4) {
          d.dropTimer -= dt;
          if (d.dropTimer <= 0) {
            d.dropTimer = 1.1 + Math.random() * 1.4;
            let dropOk = false;
            if (this.bones[2].broken) {
              const take = Math.min(this.headBloodLevel, 0.35);
              this.headBloodLevel -= take;
              dropOk = take > 0.05;
            } else {
              dropOk = this.consumeBlood(0.35) > 0.05;
            }
            if (dropOk) {
              const head = this.nodes[N.HEAD];
              this.blood.spawnBurst(new THREE.Vector3(head.x, head.y - 0.1, head.z), new THREE.Vector3(0, -1, 0), {
                count: 1,
                speed: 0.2,
                spread: 0.05,
                arterial: false,
                mist: 0,
                sizeScale: 0.55,
                isSecondary: true,
                feedsPool: true,
                poolAmount: 0.03,
              });
            }
          }
        }
        if (d.currentLen >= d.targetLen - 0.004) d.active = false;
        continue;
      }

      if (this.bloodLevel <= 0.15) {
        d.active = false;
        continue;
      }

      const b = d.bone;
      if (!b || b.broken || !b.mesh.visible) {
        d.active = false;
        continue;
      }
      const na = this.nodes[b.a];
      const nb = this.nodes[b.b];
      _v1.set(nb.x - na.x, nb.y - na.y, nb.z - na.z).normalize();

      // Only flow along gravity when limb isn't completely flat on the ground
      const absG = Math.abs(_v1.y);
      if (absG < 0.18) continue;

      const dirSign = _v1.y >= 0 ? 1 : -1;
      const effMax = dirSign > 0 ? d.maxLen : Math.max(0.15, 0.48 - d.startY);
      const effTarget = Math.min(effMax, d.targetLen);
      const vol = Math.max(0, 1 - d.currentLen / Math.max(0.05, effTarget));

      d.vel = Math.max(0.015, d.vel + (absG * 0.22 * (0.25 + 0.75 * vol) - 3.0 * d.vel) * dt);
      d.currentLen = Math.min(effTarget, d.currentLen + d.vel * dt);
      d.mesh.scale.y = dirSign * d.currentLen;

      // Shed real gravity-falling blood drops from the bottom tip of body drips (deducting real blood!)
      if (d.currentLen > 0.24 && this.bloodLevel > 0.4) {
        d.dropTimer -= dt;
        if (d.dropTimer <= 0) {
          d.dropTimer = 0.9 + Math.random() * 1.4;
          const used = this.consumeBlood(0.35);
          if (used > 0.05) {
            const tipLocalY = d.startY - dirSign * d.currentLen;
            const dr = d.wrapRadius || 1.06;
            const tipWorld = new THREE.Vector3(
              Math.sin(d.mesh.rotation.y) * dr,
              tipLocalY,
              Math.cos(d.mesh.rotation.y) * dr
            );
            b.mesh.localToWorld(tipWorld);
            this.blood.spawnBurst(tipWorld, new THREE.Vector3(0, -1, 0), {
              count: 1,
              speed: 0.22,
              spread: 0.05,
              arterial: false,
              mist: 0,
              sizeScale: 0.55,
              isSecondary: true,
              feedsPool: true,
              poolAmount: 0.032 * (used / 0.35),
            });
          }
        }
      }

      if (d.currentLen >= effTarget - 0.004) {
        d.active = false;
      }
    }
  }

  getBloodFraction() {
    return THREE.MathUtils.clamp(this.bloodLevel / Math.max(1, this.maxBlood), 0, 1);
  }

  consumeBlood(requested) {
    if (requested <= 0 || this.bloodLevel <= 0) return 0;
    const actual = Math.min(this.bloodLevel, requested);
    this.bloodLevel = Math.max(0, this.bloodLevel - actual);
    this._updateBloodSoakVisual();
    return actual;
  }

  _updateBloodSoakVisual() {
    const s = this.bloodSoak;
    const pallor = Math.pow(1 - this.getBloodFraction(), 1.35);
    this.materials.shirt.color.copy(this.baseShirtColor).lerp(new THREE.Color(0x4a050a), s * 0.78);
    // Draining blood causes realistic skin pallor before any surface blood soak
    this.materials.skin.color
      .copy(this.baseSkinColor)
      .lerp(new THREE.Color(0xd6cfc8), pallor * 0.62)
      .lerp(new THREE.Color(0x7c141a), s * 0.42);
  }

  _enterDying(style, duration, hitDir) {
    this.wake();
    const wasAlive = this.state === 'alive';
    this.state = 'dying';
    this.dyingStyle = style;
    this.dyingTimer = 0;
    this.dyingDuration = duration;
    this.twitchTimer = 2.6;
    this.chokeCoughTimer = 0.14;
    if (hitDir) {
      this.deathDir.copy(hitDir).normalize();
    } else {
      this.deathDir.set(Math.sin(this.facingYaw), 0, Math.cos(this.facingYaw));
    }

    // Rescale alive 1-substep Verlet delta into 3-substep ragdoll dt cleanly
    if (wasAlive && !this._inheritedPlayerVel) {
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        n.ox = n.x - (n.x - n.ox) * (1 / 3);
        n.oy = n.y - (n.y - n.oy) * (1 / 3);
        n.oz = n.z - (n.z - n.oz) * (1 / 3);
      }
    }

    // Preserve running/walking forward momentum & induce realistic forward trip over caught feet!
    const runSpd = Math.hypot(this.moveVel.x, this.moveVel.z);
    if (!this._inheritedPlayerVel) {
      this.deathRunSpeed = runSpd;
    }
    this._inheritedPlayerVel = false;
    if (runSpd > 0.35) {
      const stepFactor = 0.0055; // velocity -> 60Hz 3-substep displacement
      for (let i = 0; i < this.nodes.length; i++) {
        if (this.severedNodes.has(i)) continue;
        const n = this.nodes[i];
        let mult = 1.0;
        let dy = 0;
        if (i === N.HEAD || i === N.CHEST || (i >= N.L_SHOULDER && i <= N.R_HAND)) {
          mult = 1.48;
          dy = -0.004 * runSpd;
        } else if (i === N.PELVIS || i === N.ABDOMEN) {
          mult = 1.18;
          dy = 0.003 * runSpd;
        } else {
          mult = 0.4; // feet drag/catch on the ground -> natural forward faceplant torque
        }
        n.ox -= this.moveVel.x * stepFactor * mult;
        n.oy -= dy;
        n.oz -= this.moveVel.z * stepFactor * mult;
      }
    }

    if (style === 'headshot_snap') {
      this._applyNodeImpulse(N.HEAD, hitDir, 15.5);
      this._applyNodeImpulse(N.CHEST, hitDir, 4.5);
      const twist = new THREE.Vector3(-hitDir.z, 0, hitDir.x).normalize();
      this._applyNodeImpulse(N.L_SHOULDER, twist, 3.2);
      this._applyNodeImpulse(N.R_SHOULDER, twist.clone().negate(), 3.2);
    } else if (style === 'blast_ragdoll') {
      for (let i = 0; i < this.nodes.length; i++) {
        this._applyNodeImpulse(i, hitDir, 12.0 + Math.random() * 5);
      }
    } else if (style === 'gut_collapse' && runSpd <= 0.85) {
      const fwd = new THREE.Vector3(Math.sin(this.facingYaw), 0, Math.cos(this.facingYaw));
      this._applyNodeImpulse(N.ABDOMEN, fwd.clone().negate(), 5.5);
      this._applyNodeImpulse(N.CHEST, fwd, 4.5);
    }
  }

  _enterFalling(fromImpulse = false) {
    if (this.state === 'dying' || this.state === 'dead') return;
    const wasAlive = this.state === 'alive';
    this.state = 'falling';
    this.airborne = false;
    this.jumpVelY = 0;
    this.fallTime = 0;
    this.fallGroundedTime = 0;
    this.fallStartY = this.nodes[N.PELVIS].y;
    this.panicTimer = Math.max(this.panicTimer, 4.5);

    if (wasAlive) {
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        n.ox = n.x - (n.x - n.ox) * (1 / 3);
        n.oy = n.y - (n.y - n.oy) * (1 / 3);
        n.oz = n.z - (n.z - n.oz) * (1 / 3);
      }

      if (!fromImpulse) {
        const moveSpd = Math.hypot(this.moveVel.x, this.moveVel.z);
        const stepFactor = 0.0055;
        for (let i = 0; i < this.nodes.length; i++) {
          if (this.severedNodes.has(i)) continue;
          const n = this.nodes[i];
          let mult = 1.0;
          if (i === N.HEAD || i === N.CHEST || (i >= N.L_SHOULDER && i <= N.R_HAND)) {
            mult = 1.25;
          } else if (i >= N.L_KNEE) {
            mult = 0.55;
          }
          if (moveSpd > 0.15) {
            n.ox = n.x - this.moveVel.x * stepFactor * mult;
            n.oz = n.z - this.moveVel.z * stepFactor * mult;
          }
          n.oy += 0.008;
        }
      }
    }
  }

  _applyNodeImpulse(idx, dir, strength) {
    const n = this.nodes[idx];
    if (!n) return;
    const stepScale = this.state === 'alive' ? 0.011 : 0.0052;
    const scale = strength * stepScale * n.invMass;
    n.ox -= dir.x * scale;
    n.oy -= dir.y * scale;
    n.oz -= dir.z * scale;
  }

  wake() {
    this.sleeping = false;
    this.sleepTimer = 0;
  }

  pullNodeToward(nodeIdx, targetPos, stiffness = 0.32) {
    this.wake();
    const n = this.nodes[nodeIdx];
    if (!n) return;
    if (this.state === 'falling') {
      this.fallGroundedTime = 0;
    } else if (this.state === 'alive' || this.state === 'stagger' || this.state === 'getup') {
      const pelvis = this.nodes[N.PELVIS];
      const floorY = this.world.getFloorHeightAt(pelvis.x, pelvis.z, pelvis.y);
      if (pelvis.y - floorY > 1.35) {
        this._enterFalling(true);
      } else {
        if (this.state === 'alive') {
          for (let i = 0; i < this.nodes.length; i++) {
            const nd = this.nodes[i];
            nd.ox = nd.x - (nd.x - nd.ox) * (1 / 3);
            nd.oy = nd.y - (nd.y - nd.oy) * (1 / 3);
            nd.oz = nd.z - (nd.z - nd.oz) * (1 / 3);
          }
        }
        this.state = 'stagger';
        this.staggerTimer = 0.35;
      }
    }
    const dx = targetPos.x - n.x;
    const dy = targetPos.y - n.y;
    const dz = targetPos.z - n.z;
    n.x += dx * stiffness;
    n.y += dy * stiffness;
    n.z += dz * stiffness;
    n.ox = THREE.MathUtils.lerp(n.ox, n.x, 0.35);
    n.oy = THREE.MathUtils.lerp(n.oy, n.y, 0.35);
    n.oz = THREE.MathUtils.lerp(n.oz, n.z, 0.35);
  }

  launchFromGrab(nodeIdx, dir, speed = 22) {
    this.wake();
    for (let i = 0; i < this.nodes.length; i++) {
      const mult = i === nodeIdx ? 1.35 : 0.78;
      this._applyNodeImpulse(i, dir, speed * mult);
    }
    if (this.state === 'alive' || this.state === 'stagger' || this.state === 'falling' || this.state === 'getup') {
      if (speed >= 7) {
        this._enterFalling(true);
      } else {
        this.state = 'stagger';
        this.staggerTimer = 0.85;
      }
    }
  }

  // =========================================================================
  // ANALYTIC BIOMECHANICAL POSE GENERATOR (Idle, Walk, Run, Jump, Cower)
  // =========================================================================

  _computeAnimParams(mode, phase, idleTime, landingDip, extra = {}) {
    const p = {
      pelvisYOffset: 0,
      pelvisSwayX: 0,
      pelvisTwist: 0,
      torsoLeanX: 0.03,
      torsoTwist: 0,
      headPitch: 0,
      headYaw: 0,
      lHipPitch: 0.03,
      lKneeBend: 0.06,
      rHipPitch: 0.03,
      rKneeBend: 0.06,
      lShoulderPitch: 0.05,
      lShoulderRoll: 0.09,
      lElbowBend: 0.22,
      rShoulderPitch: 0.05,
      rShoulderRoll: 0.09,
      rElbowBend: 0.22,
    };

    if (mode === 'idle') {
      const breath = Math.sin(idleTime * 2.1);
      const shift = Math.sin(idleTime * 0.85);
      p.pelvisYOffset = breath * 0.008;
      p.pelvisSwayX = shift * 0.018;
      p.torsoLeanX = 0.02 + breath * 0.015;
      p.headPitch = -0.02 + breath * 0.02;
      p.headYaw = Math.sin(idleTime * 0.62) * 0.16;
      p.lHipPitch = 0.03 + shift * 0.03;
      p.rHipPitch = 0.03 - shift * 0.03;
      p.lKneeBend = 0.07;
      p.rKneeBend = 0.07;
      p.lShoulderPitch = 0.04 + breath * 0.02;
      p.rShoulderPitch = 0.04 + breath * 0.02;
      p.lShoulderRoll = 0.09;
      p.rShoulderRoll = 0.09;
      p.lElbowBend = 0.24;
      p.rElbowBend = 0.24;
    } else if (mode === 'walk') {
      const s = Math.sin(phase);
      const c2 = Math.cos(phase * 2);
      const legFactor = extra.legFactor ?? 1.0;
      const walkAmp = THREE.MathUtils.clamp((extra.moveSpeed ?? 1.2) / 0.9, 0.35, 1.05);

      p.pelvisYOffset = -c2 * 0.036 * walkAmp - 0.018;
      p.pelvisSwayX = s * 0.028 * walkAmp;
      p.pelvisTwist = s * 0.12 * walkAmp;
      p.torsoLeanX = 0.07 * walkAmp;
      p.torsoTwist = -s * 0.16 * walkAmp;
      p.headPitch = -0.02;
      p.headYaw = -s * 0.06 * walkAmp;

      // Left leg: positive s = forward swing, negative s = push-off
      p.lHipPitch = s * 0.56 * legFactor * walkAmp;
      p.lKneeBend = Math.max(0.05, (Math.cos(phase - 0.35) * 0.5 + 0.5) * 0.72 * walkAmp + 0.06);
      // Right leg: opposite phase
      p.rHipPitch = -s * 0.56 * legFactor * walkAmp;
      p.rKneeBend = Math.max(0.05, (Math.cos(phase + Math.PI - 0.35) * 0.5 + 0.5) * 0.72 * walkAmp + 0.06);

      // Counter-swinging relaxed arms
      p.lShoulderPitch = -s * 0.48 * walkAmp;
      p.rShoulderPitch = s * 0.48 * walkAmp;
      p.lShoulderRoll = 0.1;
      p.rShoulderRoll = 0.1;
      p.lElbowBend = 0.34 + Math.max(0, -s) * 0.28 * walkAmp;
      p.rElbowBend = 0.34 + Math.max(0, s) * 0.28 * walkAmp;
    } else if (mode === 'run') {
      const s = Math.sin(phase);
      const c2 = Math.cos(phase * 2);
      const legFactor = extra.legFactor ?? 1.0;
      const panicked = Boolean(extra.panicked);

      p.pelvisYOffset = -c2 * 0.036 - 0.018;
      p.pelvisSwayX = s * 0.025;
      p.pelvisTwist = s * 0.14;
      p.torsoLeanX = panicked ? 0.15 : 0.18;
      p.torsoTwist = -s * 0.2;
      p.headPitch = -0.12;
      p.headYaw = panicked ? Math.sin(idleTime * 3.1) * 0.35 : -s * 0.08;

      // Grounded athletic knee drive & heel kickback
      p.lHipPitch = (s * 0.58 + 0.08) * legFactor;
      p.lKneeBend = Math.max(0.1, (Math.cos(phase - 0.35) * 0.5 + 0.5) * 0.85 + 0.08);
      p.rHipPitch = (-s * 0.58 + 0.08) * legFactor;
      p.rKneeBend = Math.max(0.1, (Math.cos(phase + Math.PI - 0.35) * 0.5 + 0.5) * 0.85 + 0.08);

      // Pumping bent arms
      p.lShoulderPitch = -s * 0.78 + 0.16;
      p.rShoulderPitch = s * 0.78 + 0.16;
      p.lShoulderRoll = panicked ? 0.2 : 0.14;
      p.rShoulderRoll = panicked ? 0.2 : 0.14;
      p.lElbowBend = 1.08 + Math.max(0, -s) * 0.24;
      p.rElbowBend = 1.08 + Math.max(0, s) * 0.24;
    } else if (mode === 'jump') {
      const vy = extra.jumpVelY ?? 0;
      const rise = THREE.MathUtils.clamp((vy + 1.5) / 6.5, 0, 1);

      p.pelvisYOffset = -0.04;
      p.torsoLeanX = lerpAngle(0.18, 0.08, rise);
      p.headPitch = -0.06;

      // Lead knee up, trail leg extended during rise; both tuck slightly at apex/descent
      p.lHipPitch = lerpAngle(0.55, 0.72, rise);
      p.lKneeBend = lerpAngle(0.88, 1.05, rise);
      p.rHipPitch = lerpAngle(0.32, -0.22, rise);
      p.rKneeBend = lerpAngle(0.75, 0.38, rise);

      // Arms drive upward on takeoff, flare outward for mid-air balance
      p.lShoulderPitch = lerpAngle(0.45, 1.08, rise);
      p.rShoulderPitch = lerpAngle(0.45, 0.96, rise);
      p.lShoulderRoll = lerpAngle(0.52, 0.22, rise);
      p.rShoulderRoll = lerpAngle(0.52, 0.22, rise);
      p.lElbowBend = lerpAngle(0.82, 0.55, rise);
      p.rElbowBend = lerpAngle(0.82, 0.55, rise);
    } else if (mode === 'cower') {
      const shiver = Math.sin(idleTime * 24) * 0.015;
      const peek = Math.sin(idleTime * 2.1);
      const cm = extra.cowerMove ?? 0;
      const cp = extra.cowerPhase ?? 0;

      p.pelvisYOffset = -0.34 + shiver * 0.4;
      p.pelvisSwayX = shiver;
      p.torsoLeanX = 0.52;
      p.torsoTwist = peek * 0.12;
      p.headPitch = 0.34;
      p.headYaw = peek * 0.24;

      // Deep defensive crouch with crouched backpedal leg stepping when moving back
      if (cm > 0.02) {
        const cs = Math.sin(cp);
        const cc = Math.cos(cp);
        p.pelvisSwayX += cs * 0.048 * cm;
        p.pelvisYOffset += Math.abs(cs) * 0.032 * cm;
        p.pelvisTwist = cs * 0.16 * cm;
        p.lHipPitch = 1.15 - cs * 0.36 * cm;
        p.lKneeBend = 1.50 + Math.max(0, cc) * 0.36 * cm - Math.max(0, -cc) * 0.18 * cm;
        p.rHipPitch = 1.15 + cs * 0.36 * cm;
        p.rKneeBend = 1.50 + Math.max(0, -cc) * 0.36 * cm - Math.max(0, cc) * 0.18 * cm;
      } else {
        p.lHipPitch = 1.18;
        p.lKneeBend = 1.54;
        p.rHipPitch = 1.12;
        p.rKneeBend = 1.48;
      }

      // Both arms raised & tucked inward crossing protectively over head & face!
      p.lShoulderPitch = 1.52 + shiver * 2;
      p.rShoulderPitch = 1.58 - shiver * 2;
      p.lShoulderRoll = -0.44;
      p.rShoulderRoll = -0.44;
      p.lElbowBend = 1.72;
      p.rElbowBend = 1.78;
    } else if (mode === 'climb') {
      const s = Math.sin(phase);
      p.pelvisYOffset = Math.sin(phase * 2) * 0.03;
      p.torsoLeanX = 0.12;
      p.torsoTwist = s * 0.18;
      p.headPitch = -0.22;
      p.lShoulderPitch = 2.05 + s * 0.65;
      p.rShoulderPitch = 2.05 - s * 0.65;
      p.lShoulderRoll = 0.22;
      p.rShoulderRoll = 0.22;
      p.lElbowBend = 0.95 - s * 0.55;
      p.rElbowBend = 0.95 + s * 0.55;
      p.lHipPitch = 0.68 - s * 0.52;
      p.lKneeBend = 1.05 - s * 0.45;
      p.rHipPitch = 0.68 + s * 0.52;
      p.rKneeBend = 1.05 + s * 0.45;
    } else if (mode === 'wallrun') {
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      const side = extra.wallRunSide || 1;
      p.pelvisYOffset = -Math.cos(phase * 2) * 0.035;
      p.torsoLeanX = 0.22;
      p.torsoTwist = -s * 0.18;
      p.lHipPitch = s * 0.62 + 0.14;
      p.lKneeBend = Math.max(0.15, (c * 0.5 + 0.5) * 0.92 + 0.12);
      p.rHipPitch = -s * 0.62 + 0.14;
      p.rKneeBend = Math.max(0.15, (-c * 0.5 + 0.5) * 0.92 + 0.12);
      p.lShoulderPitch = side < 0 ? 1.15 : -s * 0.65;
      p.rShoulderPitch = side > 0 ? 1.15 : s * 0.65;
      p.lShoulderRoll = side < 0 ? 0.72 : 0.14;
      p.rShoulderRoll = side > 0 ? 0.72 : 0.14;
      p.lElbowBend = side < 0 ? 0.45 : 1.05;
      p.rElbowBend = side > 0 ? 0.45 : 1.05;
    } else if (mode === 'slide') {
      p.pelvisYOffset = -0.52;
      p.torsoLeanX = -0.45;
      p.headPitch = 0.35;
      p.lHipPitch = 1.32;
      p.lKneeBend = 0.14;
      p.rHipPitch = 0.42;
      p.rKneeBend = 1.92;
      p.lShoulderPitch = -0.42;
      p.rShoulderPitch = 0.25;
      p.lShoulderRoll = 0.32;
      p.rShoulderRoll = 0.22;
      p.lElbowBend = 0.55;
      p.rElbowBend = 0.85;
    } else if (mode === 'vault') {
      p.pelvisYOffset = 0.08;
      p.torsoLeanX = 0.45;
      p.torsoTwist = -0.22;
      p.lShoulderPitch = 1.15;
      p.lShoulderRoll = 0.18;
      p.lElbowBend = 0.12;
      p.rShoulderPitch = -0.35;
      p.rShoulderRoll = 0.35;
      p.rElbowBend = 0.85;
      p.lHipPitch = 1.22;
      p.lKneeBend = 1.48;
      p.rHipPitch = 0.92;
      p.rKneeBend = 1.38;
    } else if (mode === 'roll') {
      p.pelvisYOffset = -0.42;
      p.torsoLeanX = 0.95;
      p.headPitch = 0.55;
      p.lHipPitch = 1.62;
      p.lKneeBend = 1.85;
      p.rHipPitch = 1.62;
      p.rKneeBend = 1.85;
      p.lShoulderPitch = 1.05;
      p.rShoulderPitch = 1.05;
      p.lShoulderRoll = -0.18;
      p.rShoulderRoll = -0.18;
      p.lElbowBend = 1.45;
      p.rElbowBend = 1.45;
    }

    // Apply smooth knee & hip compression on jump landing
    if (landingDip > 0.01) {
      const dip = landingDip * landingDip;
      p.pelvisYOffset -= dip * 0.18;
      p.torsoLeanX += dip * 0.18;
      p.lHipPitch += dip * 0.42;
      p.rHipPitch += dip * 0.42;
      p.lKneeBend += dip * 0.65;
      p.rKneeBend += dip * 0.65;
      p.lShoulderPitch -= dip * 0.15;
      p.rShoulderPitch -= dip * 0.15;
    }

    return p;
  }

  /**
   * Build exact 14-node local FK positions from biomechanical joint angles
   */
  _buildFKPose(p, outArr) {
    // 0: Pelvis
    outArr[N.PELVIS][0] = p.pelvisSwayX;
    outArr[N.PELVIS][1] = p.pelvisYOffset;
    outArr[N.PELVIS][2] = 0;

    // Spine chain (pelvis -> abdomen -> chest -> head)
    const leanSin = Math.sin(p.torsoLeanX);
    const leanCos = Math.cos(p.torsoLeanX);

    const abY = p.pelvisYOffset + ANAT.SPINE_LOW * leanCos * 0.98;
    const abZ = ANAT.SPINE_LOW * leanSin * 0.72;
    outArr[N.ABDOMEN][0] = p.pelvisSwayX;
    outArr[N.ABDOMEN][1] = abY;
    outArr[N.ABDOMEN][2] = abZ;

    const chY = abY + ANAT.SPINE_HIGH * leanCos;
    const chZ = abZ + ANAT.SPINE_HIGH * leanSin;
    outArr[N.CHEST][0] = p.pelvisSwayX;
    outArr[N.CHEST][1] = chY;
    outArr[N.CHEST][2] = chZ;

    const headPitchTot = p.torsoLeanX * 0.55 + p.headPitch;
    const hdYawSin = Math.sin(p.headYaw);
    outArr[N.HEAD][0] = p.pelvisSwayX + hdYawSin * 0.03;
    outArr[N.HEAD][1] = chY + ANAT.NECK * Math.cos(headPitchTot);
    outArr[N.HEAD][2] = chZ + ANAT.NECK * Math.sin(headPitchTot);

    // Shoulders twisted around spine axis
    const tCos = Math.cos(p.torsoTwist);
    const tSin = Math.sin(p.torsoTwist);
    const shY = chY - ANAT.SHOULDER_DROP;

    const lShX = p.pelvisSwayX - ANAT.SHOULDER_W * tCos;
    const lShZ = chZ + ANAT.SHOULDER_W * tSin;
    const rShX = p.pelvisSwayX + ANAT.SHOULDER_W * tCos;
    const rShZ = chZ - ANAT.SHOULDER_W * tSin;

    outArr[N.L_SHOULDER][0] = lShX;
    outArr[N.L_SHOULDER][1] = shY;
    outArr[N.L_SHOULDER][2] = lShZ;
    outArr[N.R_SHOULDER][0] = rShX;
    outArr[N.R_SHOULDER][1] = shY;
    outArr[N.R_SHOULDER][2] = rShZ;

    // Arms (side = -1 for Left, +1 for Right)
    const solveArm = (side, shX, shYVal, shZ, shPitch, shRoll, elBend, elIdx, hdIdx) => {
      const totalPitch = shPitch + p.torsoLeanX * 0.35;
      const cr = Math.cos(shRoll);
      const sr = Math.sin(shRoll);
      const cp = Math.cos(totalPitch);
      const sp = Math.sin(totalPitch);

      const ux = side * sr;
      const uy = -cp * cr;
      const uz = sp * cr;
      const uLen = Math.hypot(ux, uy, uz) || 1;

      const ex = shX + (ux / uLen) * ANAT.UPPER_ARM;
      const ey = shYVal + (uy / uLen) * ANAT.UPPER_ARM;
      const ez = shZ + (uz / uLen) * ANAT.UPPER_ARM;
      outArr[elIdx][0] = ex;
      outArr[elIdx][1] = ey;
      outArr[elIdx][2] = ez;

      const fPitch = totalPitch + elBend;
      const fRoll = shRoll * 0.65;
      const fcr = Math.cos(fRoll);
      const fsr = Math.sin(fRoll);
      const fcp = Math.cos(fPitch);
      const fsp = Math.sin(fPitch);

      const fx = side * fsr;
      const fy = -fcp * fcr;
      const fz = fsp * fcr;
      const fLen = Math.hypot(fx, fy, fz) || 1;

      outArr[hdIdx][0] = ex + (fx / fLen) * ANAT.FOREARM;
      outArr[hdIdx][1] = ey + (fy / fLen) * ANAT.FOREARM;
      outArr[hdIdx][2] = ez + (fz / fLen) * ANAT.FOREARM;
    };

    solveArm(-1, lShX, shY, lShZ, p.lShoulderPitch, p.lShoulderRoll, p.lElbowBend, N.L_ELBOW, N.L_HAND);
    solveArm(1, rShX, shY, rShZ, p.rShoulderPitch, p.rShoulderRoll, p.rElbowBend, N.R_ELBOW, N.R_HAND);

    // Legs (twisted slightly by pelvisTwist)
    const pCos = Math.cos(p.pelvisTwist);
    const pSin = Math.sin(p.pelvisTwist);

    const solveLeg = (side, hipPitch, kneeBend, knIdx, ftIdx) => {
      const hipX = p.pelvisSwayX + side * ANAT.HIP_W * pCos;
      const hipZ = -side * ANAT.HIP_W * pSin;

      const kx = hipX;
      const ky = p.pelvisYOffset - Math.cos(hipPitch) * ANAT.THIGH;
      const kz = hipZ + Math.sin(hipPitch) * ANAT.THIGH;
      outArr[knIdx][0] = kx;
      outArr[knIdx][1] = ky;
      outArr[knIdx][2] = kz;

      const shinPitch = hipPitch - kneeBend;
      outArr[ftIdx][0] = kx;
      outArr[ftIdx][1] = ky - Math.cos(shinPitch) * ANAT.SHIN;
      outArr[ftIdx][2] = kz + Math.sin(shinPitch) * ANAT.SHIN;
    };

    solveLeg(-1, p.lHipPitch, p.lKneeBend, N.L_KNEE, N.L_FOOT);
    solveLeg(1, p.rHipPitch, p.rKneeBend, N.R_KNEE, N.R_FOOT);
  }

  _blendPoseOutputs(dt, targetMode, phase, idleTime, landingDip, extra) {
    // Smooth exponential crossfade of animation weights
    const blendRate = 1 - Math.exp(-9.5 * dt);
    for (const k of ANIM_KEYS) {
      const target = k === targetMode ? 1 : 0;
      this.animWeights[k] += (target - this.animWeights[k]) * blendRate;
    }

    // Accumulate weighted sum of the 17 scalar biomechanical joint parameters
    let blendedParams = null;
    let totalW = 0;
    for (const k of ANIM_KEYS) {
      const w = this.animWeights[k];
      if (w < 0.015) continue;
      totalW += w;
      const params = this._computeAnimParams(k, phase, idleTime, landingDip, extra);
      if (!blendedParams) {
        blendedParams = {};
        for (const key in params) {
          blendedParams[key] = params[key] * w;
        }
      } else {
        for (const key in params) {
          blendedParams[key] += params[key] * w;
        }
      }
    }

    if (blendedParams && totalW > 0.001) {
      const inv = 1 / totalW;
      for (const key in blendedParams) {
        blendedParams[key] *= inv;
      }
    } else {
      blendedParams = this._computeAnimParams(targetMode, phase, idleTime, landingDip, extra);
    }

    this._buildFKPose(blendedParams, this._blendedPose);
    return this._blendedPose;
  }

  _updateFaceExpression() {
    if (!this.lBrow || !this.rBrow || !this.mouthMesh) return;

    if (
      (this.state === 'dying' &&
        (this.dyingStyle === 'throat_choke' ||
          this.dyingStyle === 'throat_clutch' ||
          this.dyingStyle === 'gut_clutch')) ||
      (this.state === 'stagger' && this.staggerStyle === 'throat')
    ) {
      this.lBrow.position.y = 0.046;
      this.rBrow.position.y = 0.046;
      this.lBrow.rotation.z = 0.34;
      this.rBrow.rotation.z = -0.34;
      this.mouthMesh.scale.set(1.1, 3.0, 1.0);
    } else if (this.state === 'dying' || this.state === 'dead') {
      // Shocked / gasping mouth & slack brows
      this.lBrow.rotation.z = 0.16;
      this.rBrow.rotation.z = -0.16;
      this.mouthMesh.scale.set(0.85, 2.4, 1.0);
    } else if (this.state === 'falling') {
      // Wide-open panicked scream & raised brows while falling through mid-air
      this.lBrow.position.y = 0.045;
      this.rBrow.position.y = 0.045;
      this.lBrow.rotation.z = 0.32;
      this.rBrow.rotation.z = -0.32;
      this.mouthMesh.scale.set(1.05, 2.75, 1.0);
    } else if (this.animMode === 'cower' || this.panicTimer > 0) {
      // Terrified raised inner brows & open fearful mouth
      this.lBrow.position.y = 0.043;
      this.rBrow.position.y = 0.043;
      this.lBrow.rotation.z = 0.28;
      this.rBrow.rotation.z = -0.28;
      this.mouthMesh.scale.set(0.95, 1.9, 1.0);
    } else if (this.behavior === 'hostile' || this.animMode === 'run') {
      // Furrowed determined brow
      this.lBrow.position.y = 0.036;
      this.rBrow.position.y = 0.036;
      this.lBrow.rotation.z = -0.22;
      this.rBrow.rotation.z = 0.22;
      this.mouthMesh.scale.set(1.05, 1.25, 1.0);
    } else {
      // Calm neutral expression
      this.lBrow.position.y = 0.038;
      this.rBrow.position.y = 0.038;
      this.lBrow.rotation.z = 0;
      this.rBrow.rotation.z = 0;
      this.mouthMesh.scale.set(1.0, 1.0, 1.0);
    }
  }

  /**
   * Sync a remote player's alive avatar pose directly from network state
   */
  setNetworkAlivePose(pos, yaw, moving, pitch = 0, flags = {}) {
    if (this.state === 'dying' || this.state === 'dead') return;
    this.facingYaw = yaw;
    const dt = 0.05;
    this.idleTime += dt;

    const {
      sprinting = false,
      crouching = false,
      airborne = false,
      velY = 0,
      climbing = false,
      climbPhase = 0,
      wallRunning = false,
      wallRunSide = 1,
      wallRunPhase = 0,
      sliding = false,
      vaulting = false,
      vaultProgress = 0,
      rolling = false,
      rollProgress = 0,
    } = flags;

    if (this._netAirbornePrev && !airborne) {
      this.landingTimer = 0.22;
    }
    this._netAirbornePrev = airborne;
    if (this.landingTimer > 0) this.landingTimer = Math.max(0, this.landingTimer - dt);

    let mode = 'idle';
    if (rolling) {
      mode = 'roll';
    } else if (vaulting) {
      mode = 'vault';
    } else if (climbing) {
      mode = 'climb';
    } else if (wallRunning) {
      mode = 'wallrun';
    } else if (sliding) {
      mode = 'slide';
    } else if (airborne) {
      mode = 'jump';
    } else if (crouching) {
      mode = 'cower';
    } else if (moving) {
      mode = sprinting ? 'run' : 'walk';
      this.stridePhase += dt * (sprinting ? 12.2 : 6.4);
    }
    this.animMode = mode;

    const landingDip = this.landingTimer > 0 ? Math.sin((this.landingTimer / 0.22) * Math.PI) : 0;
    const pose = this._blendPoseOutputs(
      dt * 1.4,
      mode,
      climbing ? climbPhase : wallRunning ? wallRunPhase : this.stridePhase,
      this.idleTime,
      landingDip,
      {
        jumpVelY: velY,
        legFactor: 1.0,
        wallRunSide,
      }
    );

    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const basePelvisY = pos.y + 0.96;
    const rollAng = rolling ? rollProgress * Math.PI * 2 : 0;
    const rollCos = rolling ? Math.cos(rollAng) : 1;
    const rollSin = rolling ? Math.sin(rollAng) : 0;
    const bankAng = wallRunning ? -wallRunSide * 0.28 : 0;
    const bankCos = wallRunning ? Math.cos(bankAng) : 1;
    const bankSin = wallRunning ? Math.sin(bankAng) : 0;

    for (let i = 0; i < this.nodes.length; i++) {
      if (this.severedNodes.has(i)) continue;
      let lx = pose[i][0];
      let ly = pose[i][1];
      let lz = pose[i][2];

      // Aiming right arm slightly forward with weapon
      if (!climbing && !vaulting && !rolling) {
        if (i === N.R_HAND) {
          lx = 0.22;
          ly = 0.3 + Math.sin(pitch) * 0.24;
          lz = 0.42;
        } else if (i === N.R_ELBOW) {
          lx = 0.24;
          ly = 0.2;
          lz = 0.2;
        }
      }

      if (rolling) {
        const nly = ly * rollCos - lz * rollSin;
        const nlz = ly * rollSin + lz * rollCos;
        ly = nly;
        lz = nlz;
      }
      if (wallRunning) {
        const nlx = lx * bankCos - ly * bankSin;
        const nly = lx * bankSin + ly * bankCos;
        lx = nlx;
        ly = nly;
      }

      const wx = pos.x + lx * cos + lz * sin;
      const wy = basePelvisY + ly;
      const wz = pos.z - lx * sin + lz * cos;
      const n = this.nodes[i];
      n.ox = n.x;
      n.oy = n.y;
      n.oz = n.z;
      n.x = THREE.MathUtils.lerp(n.x, wx, 0.5);
      n.y = THREE.MathUtils.lerp(n.y, wy, 0.5);
      n.z = THREE.MathUtils.lerp(n.z, wz, 0.5);
    }
    this._updateFaceExpression();
    this._syncMeshes();
  }

  update(dt, playerPos, onPlayerDamage) {
    if (dt <= 0) return;
    const clampedDt = Math.min(dt, 0.033);

    this._updateBleeding(clampedDt, playerPos);
    this._updateBodyDrips(clampedDt);
    this._updateDetachedParts(clampedDt);

    if (this.isPlayerAvatar && this.state === 'alive') {
      return;
    }

    // Water entry & movement splashes
    const pelNode = this.nodes[N.PELVIS];
    const inWater = this.world.getWaterAt?.(pelNode.x, pelNode.y, pelNode.z);
    if (this._waterSplashTimer > 0) this._waterSplashTimer -= clampedDt;
    if (inWater) {
      const pelSpd = Math.hypot(pelNode.x - pelNode.ox, pelNode.y - pelNode.oy, pelNode.z - pelNode.oz) / Math.max(clampedDt, 0.005);
      if (!this._wasInWater) {
        const plungeMag = Math.max(0.8, Math.min(2.6, Math.abs(pelNode.y - pelNode.oy) / Math.max(clampedDt, 0.005) * 0.25 + 0.6));
        this.world.spawnWaterSplash?.(pelNode, plungeMag, null, this.audio, playerPos);
        this._waterSplashTimer = 0.32;
      } else if (pelSpd > 1.5 && this._waterSplashTimer <= 0) {
        this.world.spawnWaterSplash?.(pelNode, Math.min(1.4, 0.45 + pelSpd * 0.14), null, this.audio, playerPos);
        this._waterSplashTimer = 0.35;
      }
      this._wasInWater = true;
    } else {
      this._wasInWater = false;
    }

    if (this.sleeping && !this.carried) {
      return;
    }

    const isRagdoll = this.state !== 'alive';
    const substeps = isRagdoll ? 3 : 1;
    const subDt = clampedDt / substeps;
    const gravity = 9.81;
    const subDtSq = subDt * subDt;
    const maxStepDisp = 0.32;

    for (let step = 0; step < substeps; step++) {
      if (this.state === 'alive') {
        for (let i = 0; i < this.nodes.length; i++) {
          const n = this.nodes[i];
          n.ox = n.x;
          n.oy = n.y;
          n.oz = n.z;
          const water = this.world.getWaterAt?.(n.x, n.y, n.z);
          if (water) {
            n.x += water.flowX * subDt * 0.25;
            n.z += water.flowZ * subDt * 0.25;
          }
        }
      } else {
        const damping = 0.992;
        const restingSleep = !this.carried && this.state === 'dead' && this.twitchTimer <= 0;

        for (let i = 0; i < this.nodes.length; i++) {
          const n = this.nodes[i];
          let vx = (n.x - n.ox) * damping;
          let vy = (n.y - n.oy) * damping;
          let vz = (n.z - n.oz) * damping;

          // Sleep stabilization for grounded dead corpses so they rest still without micro-jitter
          if (restingSleep && n.grounded) {
            const speed = Math.hypot(vx, vy, vz) / Math.max(subDt, 0.004);
            if (speed < 0.018) {
              vx = 0;
              vy = 0;
              vz = 0;
            } else if (speed < 0.055) {
              vx *= 0.35;
              vy *= 0.35;
              vz *= 0.35;
            }
          }

          // Clamp step velocity so heavy blasts or corners never explode the ragdoll
          const stepDist = Math.hypot(vx, vy, vz);
          if (stepDist > maxStepDisp) {
            const s = maxStepDisp / stepDist;
            vx *= s;
            vy *= s;
            vz *= s;
          }

          n.ox = n.x;
          n.oy = n.y;
          n.oz = n.z;

          const water = this.world.getWaterAt?.(n.x, n.y, n.z);
          if (water) {
            const subDepth = Math.min(1.0, water.surfaceY - n.y);
            vx *= 0.92;
            vy *= 0.88;
            vz *= 0.92;
            const buoy = isRagdoll ? gravity * 1.18 * subDepth * subDtSq : 0;
            n.x += vx + water.flowX * subDt * (isRagdoll ? 0.55 : 0.3);
            n.y += vy - gravity * subDtSq + buoy;
            n.z += vz + water.flowZ * subDt * (isRagdoll ? 0.55 : 0.3);
          } else {
            n.x += vx;
            n.y += vy - gravity * subDtSq;
            n.z += vz;
          }
        }
      }

      if (this.state === 'alive') {
        this._applyAliveMotor(subDt, playerPos, onPlayerDamage);
      } else if (this.state === 'stagger') {
        this._applyActiveStagger(subDt);
      } else if (this.state === 'getup') {
        this._applyGetUp(subDt);
      } else if (this.state === 'falling') {
        this._applyFallingFlail(subDt);
      } else if (this.state === 'dying') {
        this._applyDyingAnimation(subDt);
      } else if (this.state === 'dead') {
        this._applyPostDeathTwitch(subDt);
      }

      const solverIters = isRagdoll ? 7 : 6;
      for (let iter = 0; iter < solverIters; iter++) {
        for (let i = 0; i < this.bones.length; i++) {
          const b = this.bones[i];
          if (b.broken) continue;
          this._solveConstraint(b.a, b.b, b.length, 0.96);
        }
        for (let i = 0; i < this.braces.length; i++) {
          const br = this.braces[i];
          if (!br.active) continue;
          this._solveConstraint(br.a, br.b, br.length, br.stiffness);
        }

        // Soft anatomical limits & knee hinge enforcement prevent unnatural joint collapse
        if (isRagdoll) {
          this._solveRagdollAnatomy();
        }

        this._solveCollisions(step === 0 && iter === 0, iter === 0 || iter === solverIters - 1, subDt, playerPos);
      }
    }

    if (this.state === 'dead' && !this.carried && this.twitchTimer <= 0 && !inWater) {
      let maxSpdSq = 0;
      const invDtSq = 1 / Math.max(subDt * subDt, 0.00002);
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        const dx = n.x - n.ox;
        const dy = n.y - n.oy;
        const dz = n.z - n.oz;
        const sq = (dx * dx + dy * dy + dz * dz) * invDtSq;
        if (sq > maxSpdSq) maxSpdSq = sq;
      }
      if (maxSpdSq < 0.004) {
        this.sleepTimer += clampedDt;
        if (this.sleepTimer >= 0.7) {
          this.sleeping = true;
        }
      } else {
        this.sleepTimer = 0;
      }
    }

    this._updateFaceExpression();
    this._syncMeshes();
  }

  _updateDetachedParts(dt) {
    if (this.detachedParts.length === 0) return;
    const gravity = 9.81;
    for (let i = 0; i < this.detachedParts.length; i++) {
      const p = this.detachedParts[i];
      const water = this.world.getWaterAt?.(p.pos.x, p.pos.y, p.pos.z);
      if (water) {
        const subDepth = Math.min(1.0, water.surfaceY - p.pos.y);
        const damp = Math.pow(0.22, dt);
        p.vel.multiplyScalar(damp);
        p.rotVel.multiplyScalar(damp);
        p.vel.y += gravity * 1.15 * subDepth * dt;
        p.vel.x += water.flowX * 0.55 * dt;
        p.vel.z += water.flowZ * 0.55 * dt;
      }

      p.vel.y -= gravity * dt;
      p.pos.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.rotVel.x * dt;
      p.mesh.rotation.y += p.rotVel.y * dt;
      p.mesh.rotation.z += p.rotVel.z * dt;

      const res = this.world.resolveSphereCollision(p.pos.x, p.pos.y, p.pos.z, p.radius, true);
      if (res.collided) {
        p.pos.set(res.x, res.y, res.z);
        const nx = res.normal.x;
        const ny = res.normal.y;
        const nz = res.normal.z;
        const vn = p.vel.x * nx + p.vel.y * ny + p.vel.z * nz;
        if (vn < 0) {
          const bounce = 0.25;
          p.vel.x -= (1 + bounce) * vn * nx;
          p.vel.y -= (1 + bounce) * vn * ny;
          p.vel.z -= (1 + bounce) * vn * nz;
        }
        const fric = res.grounded ? 0.72 : 0.85;
        p.vel.x *= fric;
        p.vel.z *= fric;
        p.rotVel.multiplyScalar(0.68);
        if (res.grounded && p.vel.lengthSq() < 0.03) {
          p.vel.set(0, 0, 0);
          p.rotVel.set(0, 0, 0);
        }
      }
      p.mesh.position.copy(p.pos);
    }
  }

  _solveRagdollAnatomy() {
    this._solveMinDistance(N.HEAD, N.CHEST, 0.22, 0.55);
    this._solveMinDistance(N.PELVIS, N.HEAD, 0.50, 0.48);
    this._solveMinDistance(N.L_SHOULDER, N.R_SHOULDER, 0.34, 0.52);
    this._solveMinDistance(N.L_ELBOW, N.ABDOMEN, 0.22, 0.4);
    this._solveMinDistance(N.R_ELBOW, N.ABDOMEN, 0.22, 0.4);
    this._solveMinDistance(N.L_ELBOW, N.CHEST, 0.21, 0.38);
    this._solveMinDistance(N.R_ELBOW, N.CHEST, 0.21, 0.38);
    this._solveMinDistance(N.L_HAND, N.CHEST, 0.20, 0.35);
    this._solveMinDistance(N.R_HAND, N.CHEST, 0.20, 0.35);
    this._solveMinDistance(N.L_FOOT, N.PELVIS, 0.28, 0.45);
    this._solveMinDistance(N.R_FOOT, N.PELVIS, 0.28, 0.45);
    this._solveMinDistance(N.L_KNEE, N.R_KNEE, 0.17, 0.42);
    this._solveMinDistance(N.L_FOOT, N.R_FOOT, 0.16, 0.35);

    // Spine & neck angular cone limits (prevent 180-deg folding through torso)
    if (!this.bones[0].broken && !this.bones[1].broken) {
      const pelvis = this.nodes[N.PELVIS];
      const abd = this.nodes[N.ABDOMEN];
      const ch = this.nodes[N.CHEST];
      let d1x = abd.x - pelvis.x;
      let d1y = abd.y - pelvis.y;
      let d1z = abd.z - pelvis.z;
      const l1 = Math.hypot(d1x, d1y, d1z) || 0.001;
      d1x /= l1; d1y /= l1; d1z /= l1;
      let d2x = ch.x - abd.x;
      let d2y = ch.y - abd.y;
      let d2z = ch.z - abd.z;
      const l2 = Math.hypot(d2x, d2y, d2z) || 0.001;
      d2x /= l2; d2y /= l2; d2z /= l2;
      const spineDot = d1x * d2x + d1y * d2y + d1z * d2z;
      if (spineDot < 0.42) {
        const k = Math.min(0.24, (0.42 - spineDot) * 0.35);
        ch.x += (d1x - d2x) * k * l2;
        ch.y += (d1y - d2y) * k * l2;
        ch.z += (d1z - d2z) * k * l2;
      }
    }
    if (!this.bones[1].broken && !this.bones[2].broken && !this.severedNodes.has(N.HEAD)) {
      const abd = this.nodes[N.ABDOMEN];
      const ch = this.nodes[N.CHEST];
      const hd = this.nodes[N.HEAD];
      let d1x = ch.x - abd.x;
      let d1y = ch.y - abd.y;
      let d1z = ch.z - abd.z;
      const l1 = Math.hypot(d1x, d1y, d1z) || 0.001;
      d1x /= l1; d1y /= l1; d1z /= l1;
      let d2x = hd.x - ch.x;
      let d2y = hd.y - ch.y;
      let d2z = hd.z - ch.z;
      const l2 = Math.hypot(d2x, d2y, d2z) || 0.001;
      d2x /= l2; d2y /= l2; d2z /= l2;
      const neckDot = d1x * d2x + d1y * d2y + d1z * d2z;
      if (neckDot < 0.35) {
        const k = Math.min(0.22, (0.35 - neckDot) * 0.32);
        hd.x += (d1x - d2x) * k * l2;
        hd.y += (d1y - d2y) * k * l2;
        hd.z += (d1z - d2z) * k * l2;
      }
    }

    // Anatomical knee & elbow hinge enforcement
    if (this.bones[0].broken || this.bones[1].broken) return;
    const pelvis = this.nodes[N.PELVIS];
    const chest = this.nodes[N.CHEST];
    const lSh = this.nodes[N.L_SHOULDER];
    const rSh = this.nodes[N.R_SHOULDER];
    const ux = chest.x - pelvis.x;
    const uy = chest.y - pelvis.y;
    const uz = chest.z - pelvis.z;
    const rx = rSh.x - lSh.x;
    const ry = rSh.y - lSh.y;
    const rz = rSh.z - lSh.z;
    let fx = ry * uz - rz * uy;
    let fy = rz * ux - rx * uz;
    let fz = rx * uy - ry * ux;
    const fLenSq = fx * fx + fy * fy + fz * fz;
    if (fLenSq <= 0.001) return;

    const invLen = 1 / Math.sqrt(fLenSq);
    fx *= invLen;
    fy *= invLen;
    fz *= invLen;

    const legs = [
      [N.L_KNEE, N.L_FOOT, 9, 10],
      [N.R_KNEE, N.R_FOOT, 11, 12],
    ];
    for (let i = 0; i < legs.length; i++) {
      const [kneeIdx, footIdx, thighIdx, shinIdx] = legs[i];
      if (this.bones[thighIdx].broken || this.bones[shinIdx].broken) continue;
      if (this.severedNodes.has(kneeIdx) || this.severedNodes.has(footIdx)) continue;
      const knee = this.nodes[kneeIdx];
      const foot = this.nodes[footIdx];
      const midFwdDot = 0.5 * ((foot.x - pelvis.x) * fx + (foot.y - pelvis.y) * fy + (foot.z - pelvis.z) * fz);
      const kneeFwdDot = (knee.x - pelvis.x) * fx + (knee.y - pelvis.y) * fy + (knee.z - pelvis.z) * fz;
      if (kneeFwdDot < midFwdDot - 0.02) {
        const corr = Math.min(0.06, (midFwdDot - kneeFwdDot) * 0.22);
        knee.x += fx * corr;
        knee.y += fy * corr;
        knee.z += fz * corr;
        foot.x -= fx * corr * 0.5;
        foot.y -= fy * corr * 0.5;
        foot.z -= fz * corr * 0.5;
      }
    }

    const arms = [
      [N.L_SHOULDER, N.L_ELBOW, N.L_HAND, 5, 6],
      [N.R_SHOULDER, N.R_ELBOW, N.R_HAND, 7, 8],
    ];
    for (let i = 0; i < arms.length; i++) {
      const [shIdx, elbIdx, handIdx, upIdx, foreIdx] = arms[i];
      if (this.bones[upIdx].broken || this.bones[foreIdx].broken) continue;
      if (this.severedNodes.has(elbIdx) || this.severedNodes.has(handIdx)) continue;
      const sh = this.nodes[shIdx];
      const elb = this.nodes[elbIdx];
      const hand = this.nodes[handIdx];
      const midFwdDot = 0.5 * ((hand.x - sh.x) * fx + (hand.y - sh.y) * fy + (hand.z - sh.z) * fz);
      const elbFwdDot = (elb.x - sh.x) * fx + (elb.y - sh.y) * fy + (elb.z - sh.z) * fz;
      if (elbFwdDot > midFwdDot + 0.025) {
        const corr = Math.min(0.05, (elbFwdDot - midFwdDot) * 0.2);
        elb.x -= fx * corr;
        elb.y -= fy * corr;
        elb.z -= fz * corr;
        hand.x += fx * corr * 0.45;
        hand.y += fy * corr * 0.45;
        hand.z += fz * corr * 0.45;
      }
    }
  }

  _solveMinDistance(idxA, idxB, minDist, stiffness = 0.5) {
    if (this.severedNodes.has(idxA) || this.severedNodes.has(idxB)) return;
    const a = this.nodes[idxA];
    const b = this.nodes[idxB];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const dist = Math.hypot(dx, dy, dz) || 0.0001;
    if (dist >= minDist) return;

    const diff = ((dist - minDist) / dist) * stiffness;
    const totalInv = a.invMass + b.invMass;
    const wA = a.invMass / totalInv;
    const wB = b.invMass / totalInv;

    a.x += dx * diff * wA;
    a.y += dy * diff * wA;
    a.z += dz * diff * wA;
    b.x -= dx * diff * wB;
    b.y -= dy * diff * wB;
    b.z -= dz * diff * wB;
  }

  _solveConstraint(idxA, idxB, restLen, stiffness) {
    const a = this.nodes[idxA];
    const b = this.nodes[idxB];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const dist = Math.hypot(dx, dy, dz) || 0.0001;
    const diff = ((dist - restLen) / dist) * stiffness;
    const totalInv = a.invMass + b.invMass;
    const wA = a.invMass / totalInv;
    const wB = b.invMass / totalInv;

    a.x += dx * diff * wA;
    a.y += dy * diff * wA;
    a.z += dz * diff * wA;
    b.x -= dx * diff * wB;
    b.y -= dy * diff * wB;
    b.z -= dz * diff * wB;
  }

  _solveCollisions(checkImpact, checkMidpoints, dt, playerPos) {
    const now = performance.now();
    const includeProps = this.state !== 'alive';

    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      const vx = n.x - n.ox;
      const vy = n.y - n.oy;
      const vz = n.z - n.oz;

      const res = this.world.resolveSphereCollision(n.x, n.y, n.z, n.r, includeProps);
      n.grounded = res.grounded;

      if (res.collided) {
        n.x = res.x;
        n.y = res.y;
        n.z = res.z;

        if (this.state === 'alive') {
          n.ox = n.x;
          n.oy = n.y;
          n.oz = n.z;
        } else {
          // Decompose velocity into surface normal + tangent for realistic flesh thud & kinetic friction
          const vn = vx * res.normal.x + vy * res.normal.y + vz * res.normal.z;
          const tx = vx - vn * res.normal.x;
          const ty = vy - vn * res.normal.y;
          const tz = vz - vn * res.normal.z;

          const horizSpd = Math.hypot(tx, tz) / Math.max(dt, 0.004);
          const kineticFric = horizSpd > 1.0 ? 0.24 : THREE.MathUtils.lerp(0.62, 0.26, horizSpd);
          const fric = res.grounded ? kineticFric : 0.32;
          const keepT = 1 - fric;
          const bounceN = vn < 0 ? -vn * 0.05 : vn;

          n.ox = n.x - (tx * keepT + bounceN * res.normal.x);
          n.oy = n.y - (ty * keepT + bounceN * res.normal.y);
          n.oz = n.z - (tz * keepT + bounceN * res.normal.z);

          // Gentle downhill slide gravity on stairs, ramps, and pitched roofs
          if (res.grounded && res.normal.y < 0.96) {
            const downX = res.normal.x * res.normal.y;
            const downZ = res.normal.z * res.normal.y;
            const slideF = 9.81 * 0.55 * dt * dt;
            n.ox -= downX * slideF;
            n.oz -= downZ * slideF;
          }
        }

        if (checkImpact) {
          const invDt = 1 / Math.max(dt, 0.005);
          const impactSpeed = Math.hypot(vx * invDt, vy * invDt, vz * invDt);

          if (impactSpeed > 4.2 && now - this.lastThudTime > 160) {
            this.lastThudTime = now;
            const distToCam = playerPos
              ? Math.hypot(n.x - playerPos.x, n.y - playerPos.y, n.z - playerPos.z)
              : 5;
            this.audio.playBodyThud(impactSpeed, distToCam);

            const traumaSpeedThresh = this.state === 'falling' ? 8.8 : 10.5;
            if (impactSpeed > traumaSpeedThresh) {
              const trauma = (impactSpeed - (this.state === 'falling' ? 7.2 : 8.5)) * 4.2;
              const impactPos = new THREE.Vector3(n.x, n.y, n.z);
              const slamUsed = this.consumeBlood(5.0);
              const slamRatio = slamUsed / 5.0;
              if (slamRatio > 0.05) {
                this.blood.spawnBurst(impactPos, res.normal, {
                  count: Math.max(1, Math.round(16 * slamRatio)),
                  speed: 4.5 * (0.5 + 0.5 * slamRatio),
                  spread: 0.9,
                  mist: Math.round(3 * slamRatio),
                  feedsPool: true,
                  poolAmount: 0.03 * slamRatio,
                });
                this.blood.addDecal(
                  impactPos,
                  res.normal,
                  (0.55 + Math.min(0.6, impactSpeed * 0.03)) * (0.5 + 0.5 * slamRatio),
                  1
                );
              }
              if (impactSpeed > 15.0) {
                this.blood.spawnGore(impactPos, res.normal, {
                  type: i === N.HEAD ? 'headshot' : 'general',
                  count: 5,
                  speed: 4.2,
                  spread: 0.85,
                });
              }
              if (this.state !== 'dead') {
                this.hp = Math.max(0, this.hp - trauma);
                this.audio.playFleshHit(0.9, impactSpeed > 18, i === N.HEAD, distToCam);
                if (this.hp <= 0) {
                  this._enterDying('blast_ragdoll', 0.15, res.normal);
                }
              }
            }
          }

          if (
            res.grounded &&
            (this.bloodLevel > 0.5 || this.bloodSoak > 0.22) &&
            Math.hypot(vx * invDt, vz * invDt) > 1.35 &&
            (i === N.PELVIS || i === N.CHEST || i === N.HEAD)
          ) {
            this.smearTimer -= dt;
            if (this.smearTimer <= 0) {
              this.smearTimer = 0.09;
              if (this.bloodLevel > 0.5) {
                this.consumeBlood(0.25);
              } else {
                this.bloodSoak = Math.max(0.12, this.bloodSoak - 0.025);
                this._updateBloodSoakVisual();
              }
              this.blood.addSmear(
                { x: n.x, y: n.y - n.r + 0.01, z: n.z },
                new THREE.Vector3(vx * invDt, 0, vz * invDt)
              );
            }
          }
        }
      }
    }

    // Bone-midpoint collision draping over crate corners, barricades, railings & platform ledges
    if (includeProps && checkMidpoints) {
      const drapeBones = [0, 1, 5, 6, 7, 8, 9, 10, 11, 12];
      for (let k = 0; k < drapeBones.length; k++) {
        const b = this.bones[drapeBones[k]];
        if (!b || b.broken) continue;
        const a = this.nodes[b.a];
        const c = this.nodes[b.b];
        const mx = (a.x + c.x) * 0.5;
        const my = (a.y + c.y) * 0.5;
        const mz = (a.z + c.z) * 0.5;
        const res = this.world.resolveSphereCollision(mx, my, mz, b.r * 0.72, true);
        if (res.collided) {
          const px = res.x - mx;
          const py = res.y - my;
          const pz = res.z - mz;
          a.x += px * 0.55;
          a.y += py * 0.55;
          a.z += pz * 0.55;
          c.x += px * 0.55;
          c.y += py * 0.55;
          c.z += pz * 0.55;
        }
      }
    }
  }

  _applyAliveMotor(dt, playerPos, onPlayerDamage) {
    const pelvis = this.nodes[N.PELVIS];
    const floorY = this.world.getFloorHeightAt(pelvis.x, pelvis.z, pelvis.y);

    this.idleTime += dt;
    if (this.panicTimer > 0) this.panicTimer = Math.max(0, this.panicTimer - dt);
    if (this.cowerTimer > 0 && this.behavior !== 'cower') {
      this.cowerTimer = Math.max(0, this.cowerTimer - dt);
    }
    if (this.landingTimer > 0) this.landingTimer = Math.max(0, this.landingTimer - dt);
    if (this.jumpCooldown > 0) this.jumpCooldown = Math.max(0, this.jumpCooldown - dt);

    const legFactor = Math.min(this.limbHp.lLeg, this.limbHp.rLeg) < 35 ? 0.45 : 1.0;

    // 1. Decide desired movement speed, facing, cowering, or jumping
    let targetSpeed = 0;
    let wantsCower = false;
    let cowerRetreatSpeed = 0;

    if (this.behavior === 'cower' || this.cowerTimer > 0) {
      wantsCower = true;
      targetSpeed = 0;
      const threat = this.threatPos || playerPos;
      if (threat) {
        const dx = threat.x - pelvis.x;
        const dz = threat.z - pelvis.z;
        const dThreat = Math.hypot(dx, dz);
        this.aiTargetAngle = Math.atan2(dx, dz);

        const wallLim = this.world.halfSize - 2.2;
        if (
          dThreat < 5.8 &&
          dThreat > 0.55 &&
          Math.abs(pelvis.x) < wallLim &&
          Math.abs(pelvis.z) < wallLim
        ) {
          cowerRetreatSpeed = 0.85 * legFactor;
        }
      }
    } else if (this.behavior === 'idle') {
      if (this.panicTimer > 0 || this.hp < this.maxHp) {
        const awayFrom = this.threatPos || playerPos;
        if (awayFrom) {
          this.aiTargetAngle = Math.atan2(pelvis.x - awayFrom.x, pelvis.z - awayFrom.z);
        }
        targetSpeed = 1.35;
      }
    } else if (this.behavior === 'wander') {
      const hurt = this.hp < this.maxHp;
      if ((hurt || this.panicTimer > 0) && (this.threatPos || playerPos)) {
        const awayFrom = this.threatPos || playerPos;
        this.aiTargetAngle = Math.atan2(pelvis.x - awayFrom.x, pelvis.z - awayFrom.z);
        targetSpeed = 1.45;
        // Occasional panic jump while running away!
        if (!this.airborne && this.jumpCooldown <= 0 && legFactor > 0.7 && Math.random() < dt * 0.22) {
          this.airborne = true;
          this.jumpVelY = 5.3;
          this.jumpCooldown = 2.8 + Math.random() * 2.5;
        }
      } else if (this.wanderPauseTimer > 0) {
        this.wanderPauseTimer -= dt;
        targetSpeed = 0;
      } else {
        this.aiTimer -= dt;
        if (this.aiTimer <= 0) {
          if (Math.random() < 0.25) {
            this.wanderPauseTimer = 1.2 + Math.random() * 1.8;
            this.aiTimer = 2.5 + Math.random() * 2.5;
          } else {
            this.aiTimer = 2.2 + Math.random() * 2.8;
            this.aiTargetAngle = Math.random() * Math.PI * 2;
          }
        }
        targetSpeed = 0.92;
        // Occasional agile hop while moving around the arena
        if (!this.airborne && this.jumpCooldown <= 0 && legFactor > 0.7 && Math.random() < dt * 0.09) {
          this.airborne = true;
          this.jumpVelY = 5.0;
          this.jumpCooldown = 4.0 + Math.random() * 4.0;
        }
      }
    } else if (this.behavior === 'hostile' && playerPos) {
      const dx = playerPos.x - pelvis.x;
      const dz = playerPos.z - pelvis.z;
      const dist = Math.hypot(dx, dz);
      this.aiTargetAngle = Math.atan2(dx, dz);

      if (dist > 1.48) {
        targetSpeed = dist > 4.0 ? 1.42 : 1.05;
        if (!this.airborne && this.jumpCooldown <= 0 && dist > 3.5 && dist < 11 && legFactor > 0.7 && Math.random() < dt * 0.15) {
          this.airborne = true;
          this.jumpVelY = 5.5;
          this.jumpCooldown = 3.2 + Math.random() * 2.5;
        }
      } else {
        targetSpeed = 0;
        this.attackCooldown -= dt;
        if (this.attackCooldown <= 0 && onPlayerDamage) {
          this.attackCooldown = 1.05;
          const fwd = new THREE.Vector3(Math.sin(this.facingYaw), 0.1, Math.cos(this.facingYaw));
          this._applyNodeImpulse(N.R_HAND, fwd, 12);
          onPlayerDamage(14, this.name, 'Melee Strike', fwd);
        }
      }
    }

    const bloodMoveMult = THREE.MathUtils.clamp((this.getBloodFraction() - 0.15) / 0.55, 0.35, 1.0);
    targetSpeed *= legFactor * bloodMoveMult;

    // 2. Smooth arena-wall avoidance steering so dummies don't faceplant into walls
    if (targetSpeed > 0.2) {
      const lim = this.world.halfSize - 2.6;
      if (Math.abs(pelvis.x) > lim || Math.abs(pelvis.z) > lim) {
        this.aiTargetAngle = Math.atan2(-pelvis.x, -pelvis.z) + (Math.random() - 0.5) * 0.6;
      }
    }

    const angleDiff = Math.atan2(
      Math.sin(this.aiTargetAngle - this.facingYaw),
      Math.cos(this.aiTargetAngle - this.facingYaw)
    );
    this.facingYaw += angleDiff * (1 - Math.exp(-6.0 * dt));

    this.currentMoveSpeed = THREE.MathUtils.lerp(this.currentMoveSpeed, targetSpeed, 1 - Math.exp(-6.5 * dt));

    // Horizontal motion & cower backpedal stepping
    if (wantsCower) {
      if (cowerRetreatSpeed > 0.01) {
        const vx = -Math.sin(this.facingYaw) * cowerRetreatSpeed;
        const vz = -Math.cos(this.facingYaw) * cowerRetreatSpeed;
        this.moveVel.set(vx, 0, vz);
        pelvis.x += vx * dt;
        pelvis.z += vz * dt;
      } else {
        this.moveVel.set(0, 0, 0);
        pelvis.ox = THREE.MathUtils.lerp(pelvis.ox, pelvis.x, 0.55);
        pelvis.oz = THREE.MathUtils.lerp(pelvis.oz, pelvis.z, 0.55);
      }
      const actualHoriz = Math.hypot(pelvis.x - pelvis.ox, pelvis.z - pelvis.oz) / Math.max(dt, 0.008);
      const moveMag = Math.max(cowerRetreatSpeed, actualHoriz);
      this.cowerMoveFactor = THREE.MathUtils.lerp(
        this.cowerMoveFactor,
        THREE.MathUtils.clamp(moveMag / 0.75, 0, 1),
        Math.min(1, dt * 10)
      );
      if (this.cowerMoveFactor > 0.04) {
        this.cowerStepPhase += dt * (4.6 + moveMag * 4.4);
      }
    } else {
      this.cowerMoveFactor = THREE.MathUtils.lerp(this.cowerMoveFactor, 0, Math.min(1, dt * 10));
      if (this.currentMoveSpeed > 0.05) {
        const vx = Math.sin(this.facingYaw) * this.currentMoveSpeed;
        const vz = Math.cos(this.facingYaw) * this.currentMoveSpeed;
        this.moveVel.set(vx, 0, vz);
        pelvis.x += vx * dt;
        pelvis.z += vz * dt;

        const freq = this.currentMoveSpeed > 1.18 ? 4.6 : 5.15;
        this.stridePhase += dt * this.currentMoveSpeed * freq;
        this.walkPhase = this.stridePhase;
      } else {
        this.moveVel.set(0, 0, 0);
      }
    }

    // 3. Vertical jump / landing & ledge-fall detection physics
    const restPelvisH = 0.94 - (1 - legFactor) * 0.12;
    const dropBelow = pelvis.y - (floorY + restPelvisH);
    if ((!this.airborne && dropBelow > 0.52) || (this.airborne && this.jumpVelY < -2.0 && dropBelow > 0.95)) {
      this._enterFalling(false);
      return;
    }
    if (this.airborne) {
      this.jumpVelY -= 15.8 * dt;
      pelvis.y += this.jumpVelY * dt;
      if (pelvis.y <= floorY + restPelvisH && this.jumpVelY < 0) {
        pelvis.y = floorY + restPelvisH;
        this.airborne = false;
        this.jumpVelY = 0;
        this.landingTimer = 0.24;
      }
    } else {
      pelvis.y += (floorY + restPelvisH - pelvis.y) * (1 - Math.exp(-16 * dt));
    }

    // 4. Determine active animation mode & blend FK pose cleanly
    let mode = 'idle';
    if (this.airborne) mode = 'jump';
    else if (wantsCower) mode = 'cower';
    else if (this.currentMoveSpeed > 1.18) mode = 'run';
    else if (this.currentMoveSpeed > 0.06) mode = 'walk';
    this.animMode = mode;

    const landingDip = this.landingTimer > 0 ? Math.sin((this.landingTimer / 0.24) * Math.PI) : 0;
    const pose = this._blendPoseOutputs(dt, mode, this.stridePhase, this.idleTime, landingDip, {
      jumpVelY: this.jumpVelY,
      legFactor,
      moveSpeed: this.currentMoveSpeed,
      panicked: this.panicTimer > 0 || this.hp < this.maxHp,
      cowerMove: this.cowerMoveFactor,
      cowerPhase: this.cowerStepPhase,
    });

    const cos = Math.cos(this.facingYaw);
    const sin = Math.sin(this.facingYaw);

    // Apply blended pelvis vertical bobbing & sway smoothly without drifting horizontally
    const targetPelvisWithBob = floorY + restPelvisH + pose[N.PELVIS][1];
    if (!this.airborne) {
      pelvis.y += (targetPelvisWithBob - pelvis.y) * (1 - Math.exp(-14 * dt));
    }

    for (let i = 1; i < this.nodes.length; i++) {
      if (this.severedNodes.has(i)) continue;
      let lx = pose[i][0];
      let ly = pose[i][1] - pose[N.PELVIS][1];
      let lz = pose[i][2];

      // Hostile brawler guard stance when closing in
      if (this.behavior === 'hostile' && !this.airborne && (i === N.L_HAND || i === N.R_HAND)) {
        ly += 0.22;
        lz += 0.26;
      }

      // Clutch wound if badly injured while still alive
      if (this.hp < 45 && !wantsCower && i === N.L_HAND) {
        lx = 0.04;
        ly = 0.24;
        lz = 0.16;
      }

      const tx = pelvis.x + lx * cos + lz * sin;
      const ty = pelvis.y + ly;
      const tz = pelvis.z - lx * sin + lz * cos;

      const n = this.nodes[i];
      const spring = 1 - Math.exp(-(i <= 3 ? 26 : 22) * dt);
      n.x += (tx - n.x) * spring;
      n.y += (ty - n.y) * spring;
      n.z += (tz - n.z) * spring;
    }
  }

  _applyFallingFlail(dt) {
    this.fallTime += dt;
    const pelvis = this.nodes[N.PELVIS];
    const chest = this.nodes[N.CHEST];
    const floorY = this.world.getFloorHeightAt(pelvis.x, pelvis.z, pelvis.y);
    const airHeight = pelvis.y - floorY;
    const water = this.world.getWaterAt?.(pelvis.x, pelvis.y, pelvis.z);
    const inDeepWater = Boolean(water && water.surfaceY - floorY > 0.42);
    const coreGrounded =
      pelvis.grounded ||
      chest.grounded ||
      this.nodes[N.ABDOMEN].grounded ||
      this.nodes[N.L_FOOT].grounded ||
      this.nodes[N.R_FOOT].grounded;
    const pelvisSpd =
      Math.hypot(pelvis.x - pelvis.ox, pelvis.y - pelvis.oy, pelvis.z - pelvis.oz) /
      Math.max(dt, 0.004);

    // Local torso orthonormal basis for asymmetric mid-air flailing forces
    const up = _v1.set(chest.x - pelvis.x, chest.y - pelvis.y, chest.z - pelvis.z);
    if (up.lengthSq() < 0.001) up.set(0, 1, 0);
    else up.normalize();

    const lSh = this.nodes[N.L_SHOULDER];
    const rSh = this.nodes[N.R_SHOULDER];
    const right = _v2.set(rSh.x - lSh.x, rSh.y - lSh.y, rSh.z - lSh.z);
    right.addScaledVector(up, -right.dot(up));
    if (right.lengthSq() < 0.001) {
      right.set(Math.cos(this.facingYaw), 0, -Math.sin(this.facingYaw));
      right.addScaledVector(up, -right.dot(up));
    }
    right.normalize();
    const fwd = _fwd.crossVectors(right, up).normalize();

    const dtSq = dt * dt;
    const nudgeLimb = (idx, rx, uy, fz) => {
      if (this.severedNodes.has(idx)) return;
      const n = this.nodes[idx];
      n.ox -= (right.x * rx + up.x * uy + fwd.x * fz) * dtSq;
      n.oy -= (right.y * rx + up.y * uy + fwd.y * fz) * dtSq;
      n.oz -= (right.z * rx + up.z * uy + fwd.z * fz) * dtSq;
    };

    const isMidAirOrSwimming = (!coreGrounded && airHeight > 0.45) || airHeight > 0.85 || inDeepWater;
    if (isMidAirOrSwimming) {
      this.fallGroundedTime = 0;
      const freq = inDeepWater ? 8.5 : 12.5 + Math.min(6.5, this.fallTime * 4.5);
      this.flailPhase += dt * freq;
      const ph = this.flailPhase;
      const effort = THREE.MathUtils.clamp((this.getBloodFraction() - 0.1) / 0.6, 0.25, 1.0) * (inDeepWater ? 0.55 : 1.0);
      const amp = 32 * effort;

      // Panicked windmilling arms (asymmetric overhead & outward wave)
      const lWave = Math.sin(ph) + 0.35 * Math.sin(ph * 1.65);
      const rWave = Math.cos(ph + 0.9) + 0.35 * Math.cos(ph * 1.65);
      nudgeLimb(N.L_HAND, (-0.8 - 0.5 * Math.cos(ph)) * amp, (0.9 + 0.75 * lWave) * amp, (0.65 * Math.cos(ph * 1.1)) * amp);
      nudgeLimb(N.R_HAND, (0.8 + 0.5 * Math.sin(ph + 0.5)) * amp, (0.9 + 0.75 * rWave) * amp, (0.65 * Math.sin(ph * 1.1)) * amp);
      nudgeLimb(N.L_ELBOW, -0.45 * amp, 0.55 * lWave * amp, 0.3 * Math.cos(ph) * amp);
      nudgeLimb(N.R_ELBOW, 0.45 * amp, 0.55 * rWave * amp, 0.3 * Math.sin(ph) * amp);

      // Bicycle-kicking legs frantically searching for footing
      const kickL = Math.sin(ph * 1.15);
      const kickR = Math.sin(ph * 1.15 + Math.PI);
      nudgeLimb(N.L_KNEE, -0.25 * amp, 0.65 * Math.max(-0.3, kickL) * amp, 0.85 * kickL * amp);
      nudgeLimb(N.R_KNEE, 0.25 * amp, 0.65 * Math.max(-0.3, kickR) * amp, 0.85 * kickR * amp);
      nudgeLimb(N.L_FOOT, -0.22 * amp, 0.4 * Math.cos(ph * 1.15) * amp, 0.75 * kickL * amp);
      nudgeLimb(N.R_FOOT, 0.22 * amp, 0.4 * Math.cos(ph * 1.15 + Math.PI) * amp, 0.75 * kickR * amp);

      // Head & abdomen panic squirm
      if (!this.bones[2].broken) {
        nudgeLimb(N.HEAD, 0.42 * Math.sin(ph * 0.85) * amp, 0.25 * amp, -0.3 * Math.cos(ph) * amp);
      }
      nudgeLimb(N.ABDOMEN, 0.2 * Math.cos(ph * 0.9) * amp, 0, 0.25 * Math.sin(ph * 0.9) * amp);
      return;
    }

    if (coreGrounded && pelvisSpd < 1.8 && !this.carried) {
      this.fallGroundedTime += dt;
      if (this.hp <= 0 || this.bloodLevel <= 22) {
        this._enterDying('gut_collapse', 0.8, new THREE.Vector3(0, 1, 0));
        return;
      }
      if (this.bones[0].broken || this.bones[1].broken || (this.bones[9].broken && this.bones[11].broken)) {
        this._enterDying('crippled_crawl', 1.4, new THREE.Vector3(0, 1, 0));
        return;
      }

      if (this.fallGroundedTime >= 0.65 && this.fallGroundedTime < 0.85) {
        this._applySoftBalance(0.04);
      } else if (this.fallGroundedTime >= 0.85) {
        this.state = 'getup';
        this.getupTimer = 0;
        this.getupDuration = 0.85;
        this.facingYaw = Math.atan2(chest.x - pelvis.x, chest.z - pelvis.z);
      }
    } else {
      // Rolling/tumbling on impact -> residual brief arm flail before settling
      this.flailPhase += dt * 9.5;
      const amp = 10;
      nudgeLimb(N.L_HAND, -0.6 * amp, Math.sin(this.flailPhase) * amp, Math.cos(this.flailPhase) * amp);
      nudgeLimb(N.R_HAND, 0.6 * amp, Math.cos(this.flailPhase) * amp, Math.sin(this.flailPhase) * amp);
    }
  }

  _applySpringForce(node, tx, ty, tz, k, damp, dt) {
    if (!node || this.severedNodes.has(node.idx)) return;
    const invDt = 1 / Math.max(dt, 0.002);
    const vx = (node.x - node.ox) * invDt;
    const vy = (node.y - node.oy) * invDt;
    const vz = (node.z - node.oz) * invDt;
    const ax = THREE.MathUtils.clamp((tx - node.x) * k - vx * damp, -140, 140);
    const ay = THREE.MathUtils.clamp((ty - node.y) * k - vy * damp, -140, 140);
    const az = THREE.MathUtils.clamp((tz - node.z) * k - vz * damp, -140, 140);
    const dtSq = dt * dt;
    node.ox -= ax * dtSq;
    node.oy -= ay * dtSq;
    node.oz -= az * dtSq;
  }

  _applyActiveStagger(dt) {
    if (this.carried) {
      this.staggerTimer = Math.max(this.staggerTimer, 0.25);
      return;
    }
    this.staggerTimer -= dt;
    const pelvis = this.nodes[N.PELVIS];
    const chest = this.nodes[N.CHEST];
    const head = this.nodes[N.HEAD];
    const lFoot = this.nodes[N.L_FOOT];
    const rFoot = this.nodes[N.R_FOOT];
    const floorY = this.world.getFloorHeightAt(pelvis.x, pelvis.z, pelvis.y);

    if (
      pelvis.y < floorY + 0.54 ||
      (pelvis.y > floorY + 1.55 && !lFoot.grounded && !rFoot.grounded)
    ) {
      this._enterFalling(true);
      return;
    }

    const legFactor =
      this.staggerStyle === 'leg'
        ? 0.62
        : Math.min(this.limbHp.lLeg, this.limbHp.rLeg) < 35
        ? 0.55
        : 1.0;
    const targetPelvisY = floorY + (this.staggerStyle === 'gut' ? 0.8 : 0.92) * legFactor;
    this._applySpringForce(pelvis, pelvis.x, targetPelvisY, pelvis.z, 55 * legFactor, 9, dt);

    const leanScale = Math.max(0.2, Math.min(1, this.staggerTimer / 0.55));
    const leanX = this.staggerHitDir.x * (this.staggerStyle === 'gut' ? 0.14 : 0.28) * leanScale;
    const leanZ = this.staggerHitDir.z * (this.staggerStyle === 'gut' ? 0.14 : 0.28) * leanScale;
    this._applySpringForce(chest, pelvis.x + leanX, pelvis.y + 0.45, pelvis.z + leanZ, 76 * legFactor, 11, dt);
    if (!this.bones[2].broken) {
      const headPitch = this.staggerStyle === 'throat' ? -this.staggerHitDir.x * 0.08 : 0;
      const headPitchZ = this.staggerStyle === 'throat' ? -this.staggerHitDir.z * 0.08 : 0;
      this._applySpringForce(head, chest.x + leanX * 0.4 + headPitch, chest.y + 0.26, chest.z + leanZ * 0.4 + headPitchZ, 70, 10, dt);
    }

    const fwdX = Math.sin(this.facingYaw);
    const fwdZ = Math.cos(this.facingYaw);
    const rightX = Math.cos(this.facingYaw);
    const rightZ = -Math.sin(this.facingYaw);
    const stepSide = this.staggerHitDir.x * rightX + this.staggerHitDir.z * rightZ >= 0 ? 1 : -1;
    const catchFoot = stepSide > 0 ? rFoot : lFoot;
    if (!this.severedNodes.has(catchFoot.idx)) {
      this._applySpringForce(
        catchFoot,
        pelvis.x + this.staggerHitDir.x * 0.34 + rightX * stepSide * 0.15,
        floorY + 0.08,
        pelvis.z + this.staggerHitDir.z * 0.34 + rightZ * stepSide * 0.15,
        46,
        8,
        dt
      );
    }

    if (this.staggerStyle === 'throat') {
      const thrX = chest.x + fwdX * 0.1;
      const thrY = chest.y + 0.17;
      const thrZ = chest.z + fwdZ * 0.1;
      if (!this.severedNodes.has(N.L_HAND)) {
        this._applySpringForce(this.nodes[N.L_HAND], thrX - rightX * 0.04, thrY, thrZ - rightZ * 0.04, 60, 10, dt);
      }
      if (!this.severedNodes.has(N.R_HAND)) {
        this._applySpringForce(this.nodes[N.R_HAND], thrX + rightX * 0.04, thrY, thrZ + rightZ * 0.04, 60, 10, dt);
      }
      this.chokeCoughTimer -= dt;
      if (this.chokeCoughTimer <= 0 && this.bloodLevel > 1) {
        this.chokeCoughTimer = 0.34 + Math.random() * 0.14;
        const mouthPos = new THREE.Vector3(head.x + fwdX * 0.1, head.y - 0.04, head.z + fwdZ * 0.1);
        this.blood.spawnBurst(mouthPos, new THREE.Vector3(fwdX, 0.08, fwdZ).normalize(), {
          count: 5,
          speed: 3.4,
          spread: 0.42,
          arterial: true,
          mist: 2,
          sizeScale: 0.58,
          feedsPool: true,
          poolAmount: 0.02,
        });
        this.consumeBlood(0.6);
        this.audio?.playChokeGasp?.(mouthPos.distanceTo(pelvis));
      }
    } else if (this.staggerStyle === 'gut') {
      const ab = this.nodes[N.ABDOMEN];
      if (!this.severedNodes.has(N.L_HAND)) {
        this._applySpringForce(this.nodes[N.L_HAND], ab.x + fwdX * 0.14 - rightX * 0.06, ab.y, ab.z + fwdZ * 0.14 - rightZ * 0.06, 52, 9, dt);
      }
      if (!this.severedNodes.has(N.R_HAND)) {
        this._applySpringForce(this.nodes[N.R_HAND], ab.x + fwdX * 0.14 + rightX * 0.06, ab.y, ab.z + fwdZ * 0.14 + rightZ * 0.06, 52, 9, dt);
      }
    } else if (this.staggerStyle === 'arm') {
      const clutchLeft = this.injuredZone === 'lArm';
      const grabNode = clutchLeft ? this.nodes[N.L_SHOULDER] : this.nodes[N.R_SHOULDER];
      const freeHand = clutchLeft ? this.nodes[N.R_HAND] : this.nodes[N.L_HAND];
      if (!this.severedNodes.has(freeHand.idx)) {
        this._applySpringForce(freeHand, grabNode.x + fwdX * 0.08, grabNode.y - 0.06, grabNode.z + fwdZ * 0.08, 48, 9, dt);
      }
    } else if (this.staggerStyle === 'head') {
      if (!this.severedNodes.has(N.L_HAND)) {
        this._applySpringForce(this.nodes[N.L_HAND], head.x - rightX * 0.14, head.y, head.z - rightZ * 0.14, 46, 9, dt);
      }
      if (!this.severedNodes.has(N.R_HAND)) {
        this._applySpringForce(this.nodes[N.R_HAND], head.x + rightX * 0.14, head.y, head.z + rightZ * 0.14, 46, 9, dt);
      }
    } else if (this.staggerStyle === 'chest') {
      if (!this.severedNodes.has(N.R_HAND)) {
        this._applySpringForce(this.nodes[N.R_HAND], chest.x + fwdX * 0.12, chest.y, chest.z + fwdZ * 0.12, 46, 9, dt);
      }
      if (!this.severedNodes.has(N.L_HAND)) {
        this._applySpringForce(this.nodes[N.L_HAND], chest.x - rightX * 0.28, chest.y + 0.12, chest.z - rightZ * 0.28, 34, 8, dt);
      }
    } else {
      if (!this.severedNodes.has(N.L_HAND)) {
        this._applySpringForce(this.nodes[N.L_HAND], chest.x - rightX * 0.24, chest.y + 0.12, chest.z - rightZ * 0.24, 34, 8, dt);
      }
      if (!this.severedNodes.has(N.R_HAND)) {
        this._applySpringForce(this.nodes[N.R_HAND], chest.x + rightX * 0.24, chest.y + 0.12, chest.z + rightZ * 0.24, 34, 8, dt);
      }
    }

    if (this.staggerTimer <= 0) {
      if (this.hp <= 0) {
        this._enterDying('gut_collapse', 1.2, this.staggerHitDir);
      } else if (pelvis.y >= floorY + 0.68) {
        this.state = 'alive';
        this.landingTimer = 0.18;
        for (let i = 0; i < this.nodes.length; i++) {
          const n = this.nodes[i];
          n.ox = n.x;
          n.oy = n.y;
          n.oz = n.z;
        }
      } else {
        this.state = 'getup';
        this.getupTimer = 0;
        this.getupDuration = 0.85;
      }
    }
  }

  _applyGetUp(dt) {
    if (this.carried) return;
    this.getupTimer += dt;
    const u = Math.min(1, this.getupTimer / Math.max(0.1, this.getupDuration));
    const pelvis = this.nodes[N.PELVIS];
    const chest = this.nodes[N.CHEST];
    const head = this.nodes[N.HEAD];
    const floorY = this.world.getFloorHeightAt(pelvis.x, pelvis.z, pelvis.y);

    const rightX = Math.cos(this.facingYaw);
    const rightZ = -Math.sin(this.facingYaw);

    if (u < 0.45) {
      const k = u / 0.45;
      this._applySpringForce(this.nodes[N.L_FOOT], pelvis.x - rightX * 0.12, floorY + 0.05, pelvis.z - rightZ * 0.12, 48, 10, dt);
      this._applySpringForce(this.nodes[N.R_FOOT], pelvis.x + rightX * 0.12, floorY + 0.05, pelvis.z + rightZ * 0.12, 48, 10, dt);
      this._applySpringForce(chest, pelvis.x, floorY + THREE.MathUtils.lerp(0.45, 0.85, k), pelvis.z, 68, 12, dt);
      this._applySpringForce(this.nodes[N.L_HAND], chest.x - rightX * 0.25, floorY + 0.06, chest.z - rightZ * 0.25, 36, 9, dt);
      this._applySpringForce(this.nodes[N.R_HAND], chest.x + rightX * 0.25, floorY + 0.06, chest.z + rightZ * 0.25, 36, 9, dt);
    } else {
      const k = (u - 0.45) / 0.55;
      this._applySpringForce(pelvis, pelvis.x, floorY + THREE.MathUtils.lerp(0.55, 0.95, k), pelvis.z, 92, 14, dt);
      this._applySpringForce(chest, pelvis.x, pelvis.y + 0.48, pelvis.z, 96, 14, dt);
      if (!this.bones[2].broken) {
        this._applySpringForce(head, chest.x, chest.y + 0.26, chest.z, 86, 13, dt);
      }
      this._applySpringForce(this.nodes[N.L_FOOT], pelvis.x - rightX * 0.115, floorY + 0.04, pelvis.z - rightZ * 0.115, 65, 11, dt);
      this._applySpringForce(this.nodes[N.R_FOOT], pelvis.x + rightX * 0.115, floorY + 0.04, pelvis.z + rightZ * 0.115, 65, 11, dt);
    }

    if (u >= 1) {
      this.state = 'alive';
      this.landingTimer = 0.2;
      this.panicTimer = Math.max(this.panicTimer, 4.5);
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        n.ox = n.x;
        n.oy = n.y;
        n.oz = n.z;
      }
    }
  }

  _applySoftBalance(strength) {
    const pelvis = this.nodes[N.PELVIS];
    const chest = this.nodes[N.CHEST];
    const head = this.nodes[N.HEAD];
    if (!this.severedNodes.has(N.CHEST)) {
      chest.y += (pelvis.y + 0.48 - chest.y) * strength;
    }
    if (!this.severedNodes.has(N.HEAD)) {
      head.y += (chest.y + 0.26 - head.y) * strength;
    }
  }

  /**
   * Anatomically staged, Verlet-force-driven dying animations!
   */
  _applyDyingAnimation(dt) {
    this.dyingTimer += dt;
    const t = Math.min(1, this.dyingTimer / Math.max(0.05, this.dyingDuration));
    const fade = 1 - t;

    const pelvis = this.nodes[N.PELVIS];
    const abdomen = this.nodes[N.ABDOMEN];
    const chest = this.nodes[N.CHEST];
    const head = this.nodes[N.HEAD];
    const lHand = this.nodes[N.L_HAND];
    const rHand = this.nodes[N.R_HAND];
    const lKnee = this.nodes[N.L_KNEE];
    const rKnee = this.nodes[N.R_KNEE];
    const floorY = this.world.getFloorHeightAt(pelvis.x, pelvis.z, pelvis.y);

    const fwdX = Math.sin(this.facingYaw);
    const fwdZ = Math.cos(this.facingYaw);
    const rightX = Math.cos(this.facingYaw);
    const rightZ = -Math.sin(this.facingYaw);
    const statFactor = this.deathRunSpeed > 0.85 ? 0.2 : 1.0;

    if (this.dyingStyle === 'running_fall') {
      if (t < 0.65) {
        const k = 1 - t / 0.65;
        this._applySpringForce(lKnee, lKnee.x - rightX * 0.08, floorY + 0.14, lKnee.z - rightZ * 0.08, 32 * k, 6, dt);
        this._applySpringForce(rKnee, rKnee.x + rightX * 0.08, floorY + 0.14, rKnee.z + rightZ * 0.08, 32 * k, 6, dt);
        this._applySpringForce(chest, chest.x + fwdX * 0.35, chest.y - 0.18, chest.z + fwdZ * 0.35, 36 * k, 6, dt);
        this._applySpringForce(lHand, chest.x - rightX * 0.34 + fwdX * 0.38, chest.y - 0.14, chest.z - rightZ * 0.34 + fwdZ * 0.38, 38 * k, 7, dt);
        this._applySpringForce(rHand, chest.x + rightX * 0.34 + fwdX * 0.38, chest.y - 0.14, chest.z + rightZ * 0.34 + fwdZ * 0.38, 38 * k, 7, dt);
      }
    } else if (this.dyingStyle === 'headshot_snap') {
      // Instant neurological loss of muscle tone: knees buckle outward slightly, arms drop completely limp!
      if (t < 0.45) {
        const k = (1 - t / 0.45) * 0.65;
        this._applySpringForce(lKnee, lKnee.x - rightX * 0.14, lKnee.y - 0.08, lKnee.z - rightZ * 0.14, 18 * k, 4, dt);
        this._applySpringForce(rKnee, rKnee.x + rightX * 0.14, rKnee.y - 0.08, rKnee.z + rightZ * 0.14, 18 * k, 4, dt);
      }
    } else if (this.dyingStyle === 'throat_choke' || this.dyingStyle === 'throat_clutch') {
      const hLen = Math.hypot(this.deathDir.x, this.deathDir.z);
      const backX = hLen > 0.1 ? this.deathDir.x / hLen : -fwdX;
      const backZ = hLen > 0.1 ? this.deathDir.z / hLen : -fwdZ;

      if (t < 0.72) {
        const u = t / 0.72;
        const stepOsc = Math.sin(this.dyingTimer * 8.2);
        const sway = Math.sin(this.dyingTimer * 5.6) * 0.16 * (1 - u * 0.4);
        const chokeSpasm = Math.sin(this.dyingTimer * 18) * 0.04;
        const standH = THREE.MathUtils.lerp(0.88, 0.52, u * u);
        const tone = 56 * (1 - u * 0.35);

        // Stumble backward while trying to stay upright
        this._applySpringForce(
          pelvis,
          pelvis.x + backX * 0.26 * (1 - u * 0.5) + rightX * sway * 0.4,
          floorY + standH,
          pelvis.z + backZ * 0.26 * (1 - u * 0.5) + rightZ * sway * 0.4,
          tone,
          8,
          dt
        );
        this._applySpringForce(
          chest,
          pelvis.x + backX * 0.12 + rightX * sway,
          pelvis.y + 0.45 + chokeSpasm,
          pelvis.z + backZ * 0.12 + rightZ * sway,
          tone * 1.15,
          8,
          dt
        );
        if (!this.bones[2].broken) {
          this._applySpringForce(
            head,
            chest.x - fwdX * 0.09,
            chest.y + 0.25 + chokeSpasm * 1.4,
            chest.z - fwdZ * 0.09,
            tone,
            8,
            dt
          );
        }

        // Back-pedaling clumsy footsteps as dummy loses balance
        const lFoot = this.nodes[N.L_FOOT];
        const rFoot = this.nodes[N.R_FOOT];
        if (!this.severedNodes.has(N.L_FOOT)) {
          this._applySpringForce(
            lFoot,
            pelvis.x - rightX * 0.14 + backX * (0.28 + Math.max(0, stepOsc) * 0.22),
            floorY + 0.05 + Math.max(0, stepOsc) * 0.12,
            pelvis.z - rightZ * 0.14 + backZ * (0.28 + Math.max(0, stepOsc) * 0.22),
            44 * (1 - u * 0.4),
            8,
            dt
          );
        }
        if (!this.severedNodes.has(N.R_FOOT)) {
          this._applySpringForce(
            rFoot,
            pelvis.x + rightX * 0.14 + backX * (0.28 + Math.max(0, -stepOsc) * 0.22),
            floorY + 0.05 + Math.max(0, -stepOsc) * 0.12,
            pelvis.z + rightZ * 0.14 + backZ * (0.28 + Math.max(0, -stepOsc) * 0.22),
            44 * (1 - u * 0.4),
            8,
            dt
          );
        }

        // Both hands tightly clutch the throat wound
        const thrX = chest.x + fwdX * 0.11;
        const thrY = chest.y + 0.17 + chokeSpasm;
        const thrZ = chest.z + fwdZ * 0.11;
        if (!this.severedNodes.has(N.L_HAND)) {
          this._applySpringForce(lHand, thrX - rightX * 0.045, thrY, thrZ - rightZ * 0.045, 68 * (1 - u * 0.3), 10, dt);
        }
        if (!this.severedNodes.has(N.R_HAND)) {
          this._applySpringForce(rHand, thrX + rightX * 0.045, thrY, thrZ + rightZ * 0.045, 68 * (1 - u * 0.3), 10, dt);
        }

        // Rhythmic wet coughing of arterial blood from mouth/throat
        this.chokeCoughTimer -= dt;
        if (this.chokeCoughTimer <= 0 && this.bloodLevel > 1) {
          this.chokeCoughTimer = 0.26 + Math.random() * 0.14;
          const mouthPos = new THREE.Vector3(head.x + fwdX * 0.11, head.y - 0.04, head.z + fwdZ * 0.11);
          const coughDir = new THREE.Vector3(fwdX + (Math.random() - 0.5) * 0.28, -0.08 + chokeSpasm * 4, fwdZ + (Math.random() - 0.5) * 0.28).normalize();
          this.blood.spawnBurst(mouthPos, coughDir, {
            count: 7,
            speed: 3.8,
            spread: 0.42,
            arterial: true,
            mist: 3,
            sizeScale: 0.65,
            feedsPool: true,
            poolAmount: 0.025,
          });
          this.consumeBlood(0.75);
          this.audio?.playChokeGasp?.(mouthPos.distanceTo(pelvis));
        }
      }
    } else if (this.dyingStyle === 'chest_stagger') {
      const hLen = Math.hypot(this.deathDir.x, this.deathDir.z);
      const backX = hLen > 0.1 ? this.deathDir.x / hLen : -fwdX;
      const backZ = hLen > 0.1 ? this.deathDir.z / hLen : -fwdZ;
      if (t < 0.68) {
        const u = t / 0.68;
        const tone = 50 * (1 - u * 0.55) * statFactor;
        this._applySpringForce(pelvis, pelvis.x + backX * 0.22 * (1 - u), floorY + THREE.MathUtils.lerp(0.86, 0.38, u * u), pelvis.z + backZ * 0.22 * (1 - u), tone, 8, dt);
        this._applySpringForce(chest, pelvis.x + backX * 0.14, pelvis.y + 0.44, pelvis.z + backZ * 0.14, tone, 8, dt);
        if (!this.severedNodes.has(N.R_HAND)) {
          this._applySpringForce(rHand, chest.x + fwdX * 0.12, chest.y + 0.02, chest.z + fwdZ * 0.12, 52 * fade, 9, dt);
        }
        if (!this.severedNodes.has(N.L_HAND)) {
          this._applySpringForce(lHand, chest.x - rightX * 0.36, chest.y + 0.12, chest.z - rightZ * 0.36, 30 * fade, 7, dt);
        }
      }
    } else if (this.dyingStyle === 'leg_buckle') {
      const isLeft = this.injuredZone === 'lLeg';
      const badKnee = isLeft ? lKnee : rKnee;
      const goodFoot = isLeft ? this.nodes[N.R_FOOT] : this.nodes[N.L_FOOT];
      if (t < 0.7) {
        const u = t / 0.7;
        const tone = 44 * (1 - u * 0.5);
        this._applySpringForce(badKnee, badKnee.x, floorY + 0.12, badKnee.z, 54 * (1 - u), 8, dt);
        this._applySpringForce(goodFoot, pelvis.x + (isLeft ? 0.18 : -0.18), floorY + 0.05, pelvis.z, 40 * (1 - u), 8, dt);
        this._applySpringForce(pelvis, pelvis.x, floorY + THREE.MathUtils.lerp(0.76, 0.28, u * u), pelvis.z, tone, 8, dt);
        this._applySpringForce(chest, pelvis.x + (isLeft ? -rightX : rightX) * 0.2, pelvis.y + 0.36, pelvis.z + (isLeft ? -rightZ : rightZ) * 0.2, tone, 7, dt);
      }
    } else if (this.dyingStyle === 'gut_clutch' || this.dyingStyle === 'gut_collapse') {
      if (t < 0.68) {
        const k = t / 0.68;
        const tone = 48 * fade * statFactor;
        this._applySpringForce(pelvis, pelvis.x - fwdX * 0.14 * (1 - k), floorY + THREE.MathUtils.lerp(0.84, 0.34, k), pelvis.z - fwdZ * 0.14 * (1 - k), tone, 8, dt);
        this._applySpringForce(lKnee, lKnee.x - rightX * 0.08, floorY + 0.12, lKnee.z - rightZ * 0.08, 30 * fade * statFactor, 7, dt);
        this._applySpringForce(rKnee, rKnee.x + rightX * 0.08, floorY + 0.12, rKnee.z + rightZ * 0.08, 30 * fade * statFactor, 7, dt);
        this._applySpringForce(chest, pelvis.x + fwdX * 0.3, pelvis.y + 0.32, pelvis.z + fwdZ * 0.3, tone, 8, dt);
      }
      const gutX = abdomen.x + fwdX * 0.14;
      const gutY = abdomen.y;
      const gutZ = abdomen.z + fwdZ * 0.14;
      this._applySpringForce(lHand, gutX - rightX * 0.06, gutY, gutZ - rightZ * 0.06, 48 * fade, 8, dt);
      this._applySpringForce(rHand, gutX + rightX * 0.06, gutY, gutZ + rightZ * 0.06, 48 * fade, 8, dt);
    } else if (this.dyingStyle === 'decapitated') {
      const arch = Math.sin(t * Math.PI) * 0.22;
      const tone = 38 * fade * statFactor;
      this._applySpringForce(pelvis, pelvis.x, floorY + THREE.MathUtils.lerp(0.86, 0.32, t * t), pelvis.z, tone, 7, dt);
      this._applySpringForce(chest, pelvis.x - fwdX * arch, pelvis.y + 0.46, pelvis.z - fwdZ * arch, tone, 7, dt);
      this._applySpringForce(lHand, lHand.x, chest.y + 0.24, lHand.z, 26 * fade, 6, dt);
      this._applySpringForce(rHand, rHand.x, chest.y + 0.2, rHand.z, 26 * fade, 6, dt);
    } else if (this.dyingStyle === 'crippled_crawl') {
      const kick = Math.sin(this.dyingTimer * 9.5) * 0.22 * fade;
      this._applySpringForce(this.nodes[N.L_FOOT], this.nodes[N.L_FOOT].x, this.nodes[N.L_FOOT].y + Math.max(0, kick), this.nodes[N.L_FOOT].z, 28 * fade, 6, dt);
      this._applySpringForce(this.nodes[N.R_FOOT], this.nodes[N.R_FOOT].x, this.nodes[N.R_FOOT].y + Math.max(0, -kick), this.nodes[N.R_FOOT].z, 28 * fade, 6, dt);
      this._applySpringForce(lHand, pelvis.x - rightX * 0.1, pelvis.y - 0.06, pelvis.z - rightZ * 0.1, 32 * fade, 7, dt);
    }

    if (this.dyingTimer >= this.dyingDuration) {
      this.state = 'dead';
    }
  }

  _applyPostDeathTwitch(dt) {
    if (this.twitchTimer <= 0) return;
    this.twitchTimer -= dt;
    if (Math.random() < dt * 4.5) {
      const candidates = [N.L_HAND, N.R_HAND, N.L_FOOT, N.R_FOOT, N.HEAD];
      const idx = candidates[Math.floor(Math.random() * candidates.length)];
      if (!this.severedNodes.has(idx)) {
        const power = 1.8 * (this.twitchTimer / 2.6);
        this._applyNodeImpulse(
          idx,
          new THREE.Vector3(Math.random() - 0.5, 0.4, Math.random() - 0.5).normalize(),
          power
        );
      }
    }
  }

  _updateBleeding(dt, playerPos) {
    if (this.bloodLevel <= 0 && this.headBloodLevel <= 0 && this.bleeders.length === 0) return;

    if (this.bleedRate > 0 && this.bloodLevel > 0) {
      this.consumeBlood(this.bleedRate * dt * 0.22);
      if ((this.state === 'alive' || this.state === 'falling' || this.state === 'getup') && (this.bloodLevel <= 22 || this.bleedRate > 6)) {
        if (this.bloodLevel <= 22) {
          // Critical hypovolemic shock — lost too much blood to stay standing
          this.hp = 0;
          this._enterDying('gut_collapse', 1.6, new THREE.Vector3(0, 0, 1));
        } else {
          this.hp = Math.max(0, this.hp - this.bleedRate * dt * 0.25);
          if (this.hp <= 0) {
            this._enterDying('gut_collapse', 1.8, new THREE.Vector3(0, 0, 1));
          }
        }
      }
    }

    for (let i = this.bleeders.length - 1; i >= 0; i--) {
      const b = this.bleeders[i];
      b.age += dt;
      if (b.age >= b.maxAge || this.bloodLevel <= 0.1) {
        this.bleeders.splice(i, 1);
        continue;
      }

      const lifeFrac = 1 - b.age / b.maxAge;
      const pressureScale = Math.pow(this.getBloodFraction(), 0.72);
      const heartRate = b.pulseRate * (0.42 + 0.58 * lifeFrac) * Math.max(0.25, pressureScale);
      const prevPhase = b.phase;
      b.phase += dt * heartRate * Math.PI * 2;

      const node = this.nodes[b.nodeIdx];

      if (b.mode === 'gush') {
        const systolic = Math.pow(Math.max(0, Math.sin(b.phase)), 4);
        const flow = (0.35 + 0.65 * systolic) * lifeFrac * pressureScale;

        let jetDir;
        if (b.dirNodeA !== undefined && b.dirNodeB !== undefined) {
          const na = this.nodes[b.dirNodeA];
          const nb = this.nodes[b.dirNodeB];
          jetDir = new THREE.Vector3(na.x - nb.x, na.y - nb.y, na.z - nb.z);
          if (jetDir.lengthSq() < 0.0001) jetDir.copy(b.dirOffset);
          else jetDir.normalize();
          jetDir.y += 0.35;
          jetDir.normalize();
        } else {
          jetDir = b.dirOffset.clone();
        }
        jetDir.x += (Math.random() - 0.5) * 0.22;
        jetDir.y += (Math.random() - 0.3) * 0.22;
        jetDir.z += (Math.random() - 0.5) * 0.22;
        jetDir.normalize();

        if (Math.random() < dt * (26 + 34 * systolic)) {
          const spurtCount = Math.max(
            1,
            Math.ceil((2 + 4.5 * systolic) * b.intensity * lifeFrac * (0.3 + 0.7 * pressureScale))
          );
          const used = this.consumeBlood(spurtCount * 0.24);
          if (used > 0.01) {
            this.blood.spawnBurst(new THREE.Vector3(node.x, node.y, node.z), jetDir, {
              count: spurtCount,
              speed: (2.8 + 6.4 * b.intensity) * flow,
              spread: 0.16,
              arterial: true,
              mist: systolic > 0.72 && pressureScale > 0.35 ? 1 : 0,
              sizeScale: 0.75 + 0.22 * pressureScale,
              feedsPool: true,
              poolAmount: 0.048 * pressureScale,
            });
          }
        }

        if (Math.floor(prevPhase / (Math.PI * 2)) !== Math.floor(b.phase / (Math.PI * 2))) {
          const dist = playerPos
            ? Math.hypot(node.x - playerPos.x, node.y - playerPos.y, node.z - playerPos.z)
            : 6;
          if (pressureScale > 0.25) this.audio.playBloodSpurt(dist);
        }
      } else {
        const pulse = Math.pow(Math.max(0, Math.sin(b.phase)), 5);
        if (pulse > 0.65 && Math.random() < dt * 28 * b.intensity) {
          const jetDir = b.dirOffset
            .clone()
            .add(new THREE.Vector3((Math.random() - 0.5) * 0.35, 0.35, (Math.random() - 0.5) * 0.35))
            .normalize();
          const spurtCount = Math.max(
            1,
            Math.ceil((3 + 5 * b.intensity * lifeFrac) * (0.3 + 0.7 * pressureScale))
          );
          const used = this.consumeBlood(spurtCount * 0.24);
          if (used > 0.01) {
            this.blood.spawnBurst(new THREE.Vector3(node.x, node.y, node.z), jetDir, {
              count: spurtCount,
              speed: (3.2 + 4.8 * b.intensity) * (0.3 + 0.7 * pressureScale) * (0.5 + 0.5 * lifeFrac),
              spread: 0.22,
              arterial: true,
              mist: 0,
              sizeScale: 0.7 + 0.2 * pressureScale,
              feedsPool: true,
              poolAmount: 0.036 * pressureScale,
            });
          }

          if (Math.floor(prevPhase / (Math.PI * 2)) !== Math.floor(b.phase / (Math.PI * 2))) {
            const dist = playerPos
              ? Math.hypot(node.x - playerPos.x, node.y - playerPos.y, node.z - playerPos.z)
              : 6;
            if (b.intensity > 0.9 && pressureScale > 0.25) this.audio.playBloodSpurt(dist);
          }
        }
      }
    }

    // Physical wound-driven body bleeding: strictly stops once dummy blood supply runs dry!
    if ((this.state === 'dying' || this.state === 'dead' || this.bleedRate > 5) && this.bloodLevel > 0.15) {
      const chestNode = this.nodes[N.CHEST];
      const chestWater = this.world.getWaterAt?.(chestNode.x, chestNode.y, chestNode.z);
      if (chestWater && Math.random() < dt * 4.5 && this.consumeBlood(0.18) > 0.02) {
        this.blood.spawnBurst(
          new THREE.Vector3(chestNode.x, Math.min(chestWater.surfaceY - 0.03, chestNode.y), chestNode.z),
          new THREE.Vector3(chestWater.flowX, 0.05, chestWater.flowZ).normalize(),
          { count: 0, speed: 0.9, spread: 0.4, mist: 1 }
        );
      }
      if (this.woundSites.length === 0 && (this.state === 'dying' || this.state === 'dead')) {
        this.woundSites.push({
          nodeIdx: N.CHEST,
          offset: new THREE.Vector3(0, 0, 0),
          severity: 1.0,
          timer: 0.1,
        });
      }

      const pressure = Math.pow(this.getBloodFraction(), 0.65);
      const baseInterval = Math.max(0.08, 0.32 - this.bleedRate * 0.006);

      for (let i = 0; i < this.woundSites.length; i++) {
        if (this.bloodLevel <= 0.15) break;
        const w = this.woundSites[i];
        w.timer -= dt;
        if (w.timer > 0) continue;
        w.timer = (baseInterval / Math.max(0.5, w.severity * 0.7)) * (0.75 + Math.random() * 0.5);

        const req = 0.45 * Math.min(1.8, w.severity) * (0.35 + 0.65 * pressure);
        const used = this.consumeBlood(req);
        if (used <= 0.01) break;
        const usedFactor = used / 0.45;

        const node = this.nodes[w.nodeIdx];
        const wx = node.x + w.offset.x;
        const wy = node.y + w.offset.y;
        const wz = node.z + w.offset.z;
        const surf = this.world.getSurfaceInfoAt(wx, wz, wy + 0.25);
        const heightAbove = wy - surf.y;

        if (heightAbove > node.r + 0.07) {
          this.blood.spawnBurst(
            new THREE.Vector3(wx, wy - 0.02, wz),
            new THREE.Vector3((Math.random() - 0.5) * 0.18, -1, (Math.random() - 0.5) * 0.18).normalize(),
            {
              count: w.severity > 1.3 && used > 0.3 ? 2 : 1,
              speed: 0.35 + Math.random() * 0.55,
              spread: 0.14,
              arterial: w.severity > 1.3,
              mist: 0,
              sizeScale: 0.8 + w.severity * 0.18 * pressure,
              feedsPool: true,
              poolAmount: 0.042 * usedFactor,
            }
          );
        } else if (heightAbove >= -0.25) {
          this.blood.feedPool(
            wx,
            surf.y,
            wz,
            (0.042 + this.bleedRate * 0.0022) * usedFactor,
            1.9,
            { arterial: w.severity > 1.3 }
          );
          if (Math.random() < 0.38 * pressure) {
            this.blood.spawnBurst(
              new THREE.Vector3(wx, Math.max(surf.y + 0.04, wy), wz),
              new THREE.Vector3(Math.random() - 0.5, 0.12, Math.random() - 0.5).normalize(),
              {
                count: 1,
                speed: 0.45 + Math.random() * 0.35,
                spread: 0.25,
                arterial: w.severity > 1.3,
                mist: 0,
                sizeScale: 0.72,
                feedsPool: true,
                poolAmount: 0.028 * usedFactor,
              }
            );
          }
        }
      }
    }

    // Decapitated head drains its own finite head blood supply independently and stops cleanly
    if (this.bones[2].broken && this.headBloodLevel > 0.15) {
      this.poolTimer -= dt;
      if (this.poolTimer <= 0) {
        this.poolTimer = 0.22;
        const hFrac = this.headBloodLevel / 14;
        const take = Math.min(this.headBloodLevel, 0.55 * (0.35 + 0.65 * hFrac));
        this.headBloodLevel = Math.max(0, this.headBloodLevel - take);
        if (take > 0.02) {
          const head = this.nodes[N.HEAD];
          const hSurf = this.world.getSurfaceInfoAt(head.x, head.z, head.y + 0.2);
          if (head.y - hSurf.y > 0.2) {
            this.blood.spawnBurst(new THREE.Vector3(head.x, head.y - 0.04, head.z), new THREE.Vector3(0, -1, 0), {
              count: 1,
              speed: 0.45,
              spread: 0.12,
              arterial: true,
              mist: 0,
              sizeScale: 0.9,
              feedsPool: true,
              poolAmount: 0.045 * hFrac,
            });
          } else {
            this.blood.feedPool(head.x, hSurf.y, head.z, 0.045 * hFrac, 1.05, { arterial: true });
          }
        }
      }
    }
  }

  _syncMeshes() {
    // 1. Orient each sculpted anatomical limb mesh between node A and node B (exact unit height 1.0)
    for (let i = 0; i < this.bones.length; i++) {
      const b = this.bones[i];
      if (b.broken || !b.mesh) continue;
      const na = this.nodes[b.a];
      const nb = this.nodes[b.b];
      _v1.set(na.x, na.y, na.z);
      _v2.set(nb.x, nb.y, nb.z);
      _mid.addVectors(_v1, _v2).multiplyScalar(0.5);
      _dir.subVectors(_v2, _v1);
      const len = _dir.length() || 0.001;

      b.mesh.position.copy(_mid);
      b.mesh.quaternion.setFromUnitVectors(UP, _dir.divideScalar(len));
      b.mesh.scale.set(b.r, Math.max(0.04, len), b.r);
    }

    // 2. Smooth joint spheres (keep pelvis & chest-bisected joints visible; hide only when direct limb segment broke off)
    for (let i = 0; i < this.jointMeshes.length; i++) {
      const jm = this.jointMeshes[i];
      const hideJoint =
        (jm.nodeIdx === N.L_SHOULDER && (this.bones[3].broken || this.bones[5].broken)) ||
        (jm.nodeIdx === N.R_SHOULDER && (this.bones[4].broken || this.bones[7].broken)) ||
        (jm.nodeIdx === N.L_ELBOW && (this.bones[5].broken || this.bones[6].broken)) ||
        (jm.nodeIdx === N.R_ELBOW && (this.bones[7].broken || this.bones[8].broken)) ||
        (jm.nodeIdx === N.L_KNEE && (this.bones[9].broken || this.bones[10].broken)) ||
        (jm.nodeIdx === N.R_KNEE && (this.bones[11].broken || this.bones[12].broken));
      if (hideJoint) {
        jm.mesh.visible = false;
        continue;
      }
      jm.mesh.visible = true;
      const n = this.nodes[jm.nodeIdx];
      jm.mesh.position.set(n.x, n.y, n.z);
    }

    // Belt & collar accents oriented cleanly with torso spine segments
    const pelvis = this.nodes[N.PELVIS];
    const abdomen = this.nodes[N.ABDOMEN];
    const chest = this.nodes[N.CHEST];
    this.beltMesh.visible = !this.bones[0].broken;
    if (this.beltMesh.visible) {
      this.beltMesh.position.set(
        THREE.MathUtils.lerp(pelvis.x, abdomen.x, 0.55),
        THREE.MathUtils.lerp(pelvis.y, abdomen.y, 0.55),
        THREE.MathUtils.lerp(pelvis.z, abdomen.z, 0.55)
      );
      _dir.set(abdomen.x - pelvis.x, abdomen.y - pelvis.y, abdomen.z - pelvis.z);
      if (_dir.lengthSq() > 0.0001) {
        this.beltMesh.quaternion.setFromUnitVectors(UP, _dir.normalize());
      }
    }
    this.collarMesh.visible = !this.bones[1].broken;
    if (this.collarMesh.visible) {
      this.collarMesh.position.set(chest.x, chest.y + 0.015, chest.z);
      _dir.set(chest.x - abdomen.x, chest.y - abdomen.y, chest.z - abdomen.z);
      if (_dir.lengthSq() > 0.0001) {
        this.collarMesh.quaternion.setFromUnitVectors(UP, _dir.normalize());
      }
    }

    // 3. Position & orient Head (proper orthonormal det=+1 basis so +Z faces forward!)
    const head = this.nodes[N.HEAD];
    this.headGroup.position.set(head.x, head.y, head.z);
    if (!this.bones[2].broken) {
      _dir.set(head.x - chest.x, head.y - chest.y, head.z - chest.z);
      if (_dir.lengthSq() > 0.0001) {
        _dir.normalize();
        const lSh = this.nodes[N.L_SHOULDER];
        const rSh = this.nodes[N.R_SHOULDER];
        _v1.set(rSh.x - lSh.x, rSh.y - lSh.y, rSh.z - lSh.z);
        if (_v1.lengthSq() > 0.0001) {
          _v1.normalize();
          _fwd.crossVectors(_v1, _dir);
          if (_fwd.lengthSq() > 0.0001) {
            _fwd.normalize();
            _orthoRight.crossVectors(_dir, _fwd).normalize();
            _mat4.makeBasis(_orthoRight, _dir, _fwd);
            _q1.setFromRotationMatrix(_mat4);
            this.headGroup.quaternion.slerp(_q1, this.state === 'alive' ? 0.38 : 0.65);
          }
        }
      }
    } else {
      const vx = head.x - head.ox;
      const vz = head.z - head.oz;
      this.headGroup.rotation.x += vz * 5;
      this.headGroup.rotation.z -= vx * 5;
    }

    // 4. Sculpted Hands oriented along forearm direction (stay visible & tumble on severed limbs!)
    const syncHand = (handMesh, elbowIdx, handIdx, forearmBroken) => {
      handMesh.visible = true;
      const el = this.nodes[elbowIdx];
      const hd = this.nodes[handIdx];
      handMesh.position.set(hd.x, hd.y, hd.z);
      if (forearmBroken) {
        handMesh.rotation.x += (hd.z - hd.oz) * 5.5;
        handMesh.rotation.z -= (hd.x - hd.ox) * 5.5;
      } else {
        _dir.set(el.x - hd.x, el.y - hd.y, el.z - hd.z);
        if (_dir.lengthSq() > 0.0001) {
          handMesh.quaternion.setFromUnitVectors(UP, _dir.normalize());
        }
      }
    };
    if (!this.severedExtremities.lHand) syncHand(this.lHandMesh, N.L_ELBOW, N.L_HAND, this.bones[6].broken);
    if (!this.severedExtremities.rHand) syncHand(this.rHandMesh, N.R_ELBOW, N.R_HAND, this.bones[8].broken);

    // 5. Sculpted Shoes oriented to facing & stride tilt (stay visible & tumble on severed legs!)
    const syncShoe = (shoeMesh, kneeIdx, footIdx, side, shinBroken) => {
      shoeMesh.visible = true;
      const ft = this.nodes[footIdx];
      shoeMesh.position.set(ft.x, ft.y - 0.02, ft.z);
      if (shinBroken) {
        shoeMesh.rotation.x += (ft.z - ft.oz) * 4.5;
        shoeMesh.rotation.z -= (ft.x - ft.ox) * 4.5;
      } else if (this.state === 'alive' && !this.isPlayerAvatar) {
        const strideW = Math.max(this.animWeights.walk || 0, this.animWeights.run || 0);
        const footPitch = this.airborne ? 0.25 : Math.cos(this.stridePhase + (side > 0 ? Math.PI : 0)) * 0.34 * strideW;
        shoeMesh.rotation.order = 'YXZ';
        shoeMesh.rotation.set(footPitch, this.facingYaw, 0);
      } else if (this.state === 'alive') {
        shoeMesh.rotation.set(0, this.facingYaw, 0);
      } else {
        const kn = this.nodes[kneeIdx];
        _dir.set(kn.x - ft.x, kn.y - ft.y, kn.z - ft.z);
        if (_dir.lengthSq() > 0.0001) {
          _dir.normalize();
          const lSh = this.nodes[N.L_SHOULDER];
          const rSh = this.nodes[N.R_SHOULDER];
          _v1.set(rSh.x - lSh.x, rSh.y - lSh.y, rSh.z - lSh.z);
          _v2.set(chest.x - pelvis.x, chest.y - pelvis.y, chest.z - pelvis.z);
          if (_v1.lengthSq() > 0.0001 && _v2.lengthSq() > 0.0001) {
            _fwd.crossVectors(_v1.normalize(), _v2.normalize());
          } else {
            _fwd.set(Math.sin(this.facingYaw), 0, Math.cos(this.facingYaw));
          }
          _fwd.addScaledVector(_dir, -_fwd.dot(_dir));
          if (_fwd.lengthSq() < 0.001) {
            _fwd.set(Math.sin(this.facingYaw), 0, Math.cos(this.facingYaw));
            _fwd.addScaledVector(_dir, -_fwd.dot(_dir));
          }
          if (_fwd.lengthSq() > 0.0001) {
            _fwd.normalize();
            _orthoRight.crossVectors(_dir, _fwd).normalize();
            _mat4.makeBasis(_orthoRight, _dir, _fwd);
            shoeMesh.quaternion.setFromRotationMatrix(_mat4);
          } else {
            shoeMesh.quaternion.setFromUnitVectors(UP, _dir);
          }
        }
      }
    };
    if (!this.severedExtremities.lFoot) syncShoe(this.lBootMesh, N.L_KNEE, N.L_FOOT, -1, this.bones[10].broken);
    if (!this.severedExtremities.rFoot) syncShoe(this.rBootMesh, N.R_KNEE, N.R_FOOT, 1, this.bones[12].broken);

    // 6. Gore stumps follow & orient outward along their parent limb/torso direction
    if (this.stumpMeshes.length > 0) {
      const torsoUp = _v2.set(chest.x - abdomen.x, chest.y - abdomen.y, chest.z - abdomen.z);
      if (this.bones[1].broken || torsoUp.lengthSq() < 0.0001) {
        torsoUp.set(abdomen.x - pelvis.x, abdomen.y - pelvis.y, abdomen.z - pelvis.z);
      }
      if (torsoUp.lengthSq() < 0.0001) torsoUp.copy(UP);
      else torsoUp.normalize();

      const lSh = this.nodes[N.L_SHOULDER];
      const rSh = this.nodes[N.R_SHOULDER];
      const lKn = this.nodes[N.L_KNEE];
      const rKn = this.nodes[N.R_KNEE];
      if (!this.bones[3].broken && !this.bones[4].broken) {
        _v1.set(rSh.x - lSh.x, rSh.y - lSh.y, rSh.z - lSh.z);
      } else if (!this.bones[4].broken) {
        _v1.set(rSh.x - chest.x, rSh.y - chest.y, rSh.z - chest.z);
      } else if (!this.bones[3].broken) {
        _v1.set(chest.x - lSh.x, chest.y - lSh.y, chest.z - lSh.z);
      } else if (!this.bones[9].broken && !this.bones[11].broken && !this.bones[0].broken) {
        _v1.set(rKn.x - lKn.x, rKn.y - lKn.y, rKn.z - lKn.z);
      } else {
        _v1.set(Math.cos(this.facingYaw), 0, -Math.sin(this.facingYaw));
      }
      _orthoRight.copy(_v1).addScaledVector(torsoUp, -_v1.dot(torsoUp));
      if (_orthoRight.lengthSq() < 0.0001) {
        _fwd.set(Math.sin(this.facingYaw), 0, Math.cos(this.facingYaw));
        _orthoRight.crossVectors(torsoUp, _fwd);
      }
      if (_orthoRight.lengthSq() < 0.0001) _orthoRight.set(1, 0, 0);
      else _orthoRight.normalize();

      for (let i = 0; i < this.stumpMeshes.length; i++) {
        const s = this.stumpMeshes[i];
        const n = this.nodes[s.nodeIdx];
        s.grp.position.set(n.x, n.y, n.z);
        if (s.sideOffset) s.grp.position.addScaledVector(_orthoRight, s.sideOffset);
        if (s.upOffset) s.grp.position.addScaledVector(torsoUp, s.upOffset);

        if (s.aimSide) {
          _dir.copy(_orthoRight).multiplyScalar(s.aimSide);
          if (_dir.lengthSq() > 0.0001) {
            s.grp.quaternion.setFromUnitVectors(UP, _dir.normalize());
          }
        } else if (Array.isArray(s.dirFromIdx)) {
          const a0 = this.nodes[s.dirFromIdx[0]];
          const a1 = this.nodes[s.dirFromIdx[1]];
          _dir.set(n.x - (a0.x + a1.x) * 0.5, n.y - (a0.y + a1.y) * 0.5, n.z - (a0.z + a1.z) * 0.5);
          if (_dir.lengthSq() > 0.0001) {
            s.grp.quaternion.setFromUnitVectors(UP, _dir.normalize());
          }
        } else if (s.dirFromIdx !== null && s.dirFromIdx !== undefined) {
          const anchor = this.nodes[s.dirFromIdx];
          _dir.set(n.x - anchor.x, n.y - anchor.y, n.z - anchor.z);
          if (_dir.lengthSq() > 0.0001) {
            s.grp.quaternion.setFromUnitVectors(UP, _dir.normalize());
          }
        }
      }
    }
  }

  dispose() {
    this.detachedParts.length = 0;
    this.scene.remove(this.rootGroup);
    this.materials.skin.dispose();
    this.materials.shirt.dispose();
    this.materials.pants.dispose();
    this.materials.hair.dispose();
    this.materials.shoe.dispose();
    this.materials.iris.dispose();
  }

  static resolveRagdollCollisions(ragdolls) {
    const coreNodes = [N.PELVIS, N.ABDOMEN, N.CHEST, N.HEAD, N.L_KNEE, N.R_KNEE];
    for (let i = 0; i < ragdolls.length; i++) {
      const a = ragdolls[i];
      if (!a || a.isPlayerAvatar) continue;
      const pa = a.nodes[N.PELVIS];
      for (let j = i + 1; j < ragdolls.length; j++) {
        const b = ragdolls[j];
        if (!b || b.isPlayerAvatar) continue;
        if (a.state === 'alive' && b.state === 'alive') continue;
        const pb = b.nodes[N.PELVIS];
        const bdx = pb.x - pa.x;
        const bdy = pb.y - pa.y;
        const bdz = pb.z - pa.z;
        if (bdx * bdx + bdy * bdy + bdz * bdz > 4.8) continue;

        let bowled = false;
        for (let k = 0; k < coreNodes.length; k++) {
          const idxA = coreNodes[k];
          if (a.severedNodes.has(idxA)) continue;
          const na = a.nodes[idxA];
          for (let m = 0; m < coreNodes.length; m++) {
            const idxB = coreNodes[m];
            if (b.severedNodes.has(idxB)) continue;
            const nb = b.nodes[idxB];
            const dx = nb.x - na.x;
            const dy = nb.y - na.y;
            const dz = nb.z - na.z;
            const minD = na.r + nb.r;
            const distSq = dx * dx + dy * dy + dz * dz;
            if (distSq >= minD * minD || distSq < 1e-6) continue;

            const dist = Math.sqrt(distSq);
            const overlap = minD - dist;
            const nx = dx / dist;
            const ny = dy / dist;
            const nz = dz / dist;

            const wA = a.state === 'alive' ? 0.25 : na.invMass;
            const wB = b.state === 'alive' ? 0.25 : nb.invMass;
            const wSum = wA + wB;
            const sA = wA / wSum;
            const sB = wB / wSum;

            na.x -= nx * overlap * sA;
            na.y -= ny * overlap * sA;
            na.z -= nz * overlap * sA;
            nb.x += nx * overlap * sB;
            nb.y += ny * overlap * sB;
            nb.z += nz * overlap * sB;

            const vax = na.x - na.ox;
            const vay = na.y - na.oy;
            const vaz = na.z - na.oz;
            const vbx = nb.x - nb.ox;
            const vby = nb.y - nb.oy;
            const vbz = nb.z - nb.oz;
            const relX = vbx - vax;
            const relY = vby - vay;
            const relZ = vbz - vaz;
            const vn = relX * nx + relY * ny + relZ * nz;
            if (vn < 0) {
              const transfer = 0.22;
              na.ox -= relX * transfer * sA;
              na.oy -= relY * transfer * sA;
              na.oz -= relZ * transfer * sA;
              nb.ox += relX * transfer * sB;
              nb.oy += relY * transfer * sB;
              nb.oz += relZ * transfer * sB;

              // Ragdoll bowling: fast flying body knocks over alive dummies
              if (!bowled) {
                const spdA = Math.hypot(vax, vay, vaz) * 180;
                const spdB = Math.hypot(vbx, vby, vbz) * 180;
                if (spdA > 4.2 && b.state === 'alive' && idxB <= N.HEAD) {
                  bowled = true;
                  b._enterFalling(true);
                } else if (spdB > 4.2 && a.state === 'alive' && idxA <= N.HEAD) {
                  bowled = true;
                  a._enterFalling(true);
                }
              }
            }
          }
        }
      }
    }
  }
}
