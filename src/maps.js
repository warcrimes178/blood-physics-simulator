import * as THREE from 'three';
import { createConcreteTexture, createHazardTexture } from './world.js';

export const MAP_DEFS = {
  arena: { id: 'arena', name: 'Industrial Lab', subtitle: 'Testing chamber with sawblades & spike pit' },
  city: { id: 'city', name: 'Downtown City', subtitle: 'Urban street, alleys, parked cars & rooftop vantage' },
  bridge: { id: 'bridge', name: 'River Bridge', subtitle: 'High suspension bridge over a rushing river canyon' },
  house: { id: 'house', name: 'Suburban House', subtitle: 'Enterable 2-story house, stairs, balcony & yard' },
  river: { id: 'river', name: 'River Gorge', subtitle: 'Flowing mountain river, footbridge, watchtower & pines' },
};

// ---------------------------------------------------------------------------
// Procedural CanvasTexture Helpers
// ---------------------------------------------------------------------------

function makeCanvasTexture(size, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (repeatX !== 1 || repeatY !== 1) tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createAsphaltTexture(withLines = true) {
  return makeCanvasTexture(512, (ctx, size) => {
    ctx.fillStyle = '#23262c';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 8000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const v = Math.random() < 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${v},${v},${v},${0.02 + Math.random() * 0.055})`;
      ctx.fillRect(x, y, 2, 2);
    }

    if (withLines) {
      // Subtle tire wear tracks
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(size * 0.22, 0, size * 0.14, size);
      ctx.fillRect(size * 0.64, 0, size * 0.14, size);

      // Double yellow center lines
      ctx.fillStyle = '#eab308';
      ctx.fillRect(size * 0.472, 0, 7, size);
      ctx.fillRect(size * 0.514, 0, 7, size);

      // White road edge lines
      ctx.fillStyle = 'rgba(226,232,240,0.72)';
      ctx.fillRect(10, 0, 7, size);
      ctx.fillRect(size - 17, 0, 7, size);
    }
  });
}

export function createBuildingTexture(wallHex = '#524943', litColor = '#fde68a') {
  return makeCanvasTexture(512, (ctx, size) => {
    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, size, size);

    // Subtle brick / masonry courses
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    for (let y = 0; y < size; y += 16) {
      ctx.fillRect(0, y, size, 2);
      const offset = (y / 16) % 2 === 0 ? 0 : 16;
      for (let x = offset; x < size; x += 32) {
        ctx.fillRect(x, y, 2, 16);
      }
    }

    // Window grid (4 columns x 4 rows)
    const cols = 4;
    const rows = 4;
    const cellW = size / cols;
    const cellH = size / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = c * cellW + 24;
        const wy = r * cellH + 22;
        const ww = cellW - 48;
        const wh = cellH - 44;

        // Window frame
        ctx.fillStyle = '#181b22';
        ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);

        // Lit or dark apartment glass
        const isLit = ((r * 7 + c * 13) % 5) < 2;
        if (isLit) {
          const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          grad.addColorStop(0, litColor);
          grad.addColorStop(1, '#f59e0b');
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = '#1e293b';
        }
        ctx.fillRect(wx, wy, ww, wh);

        // Mullion crossbars
        ctx.fillStyle = '#181b22';
        ctx.fillRect(wx + ww * 0.5 - 2, wy, 4, wh);
        ctx.fillRect(wx, wy + wh * 0.48 - 2, ww, 4);
      }
    }
  });
}

export function createWoodTexture(hex = '#7c5534') {
  return makeCanvasTexture(256, (ctx, size) => {
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, size, size);

    const planks = 6;
    const plankH = size / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * plankH;
      const shade = ((i * 37) % 18) - 9;
      ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade * 0.008})` : `rgba(0,0,0,${-shade * 0.01})`;
      ctx.fillRect(0, y, size, plankH);

      // Wood grain lines
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let g = 0; g < 10; g++) {
        const gy = y + 4 + Math.random() * (plankH - 8);
        ctx.fillRect(0, gy, size, 1 + Math.random() * 1.5);
      }

      // Plank seam
      ctx.fillStyle = 'rgba(18,10,4,0.48)';
      ctx.fillRect(0, y, size, 2.5);
    }
  });
}

export function createGrassTexture() {
  return makeCanvasTexture(512, (ctx, size) => {
    ctx.fillStyle = '#3f6a34';
    ctx.fillRect(0, 0, size, size);

    // Organic mottled patches
    for (let i = 0; i < 450; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 8 + Math.random() * 24;
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(84,132,58,0.2)' : 'rgba(38,72,30,0.22)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp grass blade speckles
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(130,178,80,0.3)' : 'rgba(28,54,22,0.32)';
      ctx.fillRect(x, y, 2, 4 + Math.random() * 4);
    }
  });
}

export function createRockTexture() {
  return makeCanvasTexture(512, (ctx, size) => {
    ctx.fillStyle = '#5c5852';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 600; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const w = 10 + Math.random() * 34;
      const h = 8 + Math.random() * 24;
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(138,132,122,0.18)' : 'rgba(42,38,34,0.22)';
      ctx.fillRect(x, y, w, h);
    }

    // Strata cracks
    ctx.strokeStyle = 'rgba(24,22,20,0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      let x = Math.random() * size;
      let y = Math.random() * size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (Math.random() - 0.5) * 48;
        y += (Math.random() - 0.2) * 26;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });
}

export function createWaterTexture() {
  return makeCanvasTexture(512, (ctx, size) => {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#145873');
    grad.addColorStop(0.5, '#196f8c');
    grad.addColorStop(1, '#124e68');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Translucent caustic bands
    for (let i = 0; i < 180; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const w = 18 + Math.random() * 54;
      const h = 4 + Math.random() * 10;
      ctx.fillStyle = Math.random() < 0.65
        ? 'rgba(125,211,252,0.14)'
        : 'rgba(186,230,253,0.10)';
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // White current foam streaks
    for (let i = 0; i < 95; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 24 + Math.random() * 72;
      ctx.fillStyle = `rgba(240,249,255,${0.18 + Math.random() * 0.24})`;
      ctx.fillRect(x, y, len, 1.5 + Math.random() * 2.5);
    }
  });
}

export function createRoofShingleTexture() {
  return makeCanvasTexture(256, (ctx, size) => {
    ctx.fillStyle = '#262930';
    ctx.fillRect(0, 0, size, size);

    const rows = 8;
    const cols = 6;
    const rowH = size / rows;
    const colW = size / cols;
    const shades = ['#2c303a', '#323743', '#272b34', '#383e4b', '#242830'];

    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * colW + offset;
        ctx.fillStyle = shades[(r * 3 + c + cols) % shades.length];
        ctx.fillRect(x + 1, y + 1, colW - 2, rowH - 2);

        // Subtle granule highlights
        for (let g = 0; g < 18; g++) {
          const gx = x + 2 + Math.random() * (colW - 4);
          const gy = y + 2 + Math.random() * (rowH - 4);
          ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.14)';
          ctx.fillRect(gx, gy, 2, 2);
        }
      }
      // Overlap shadow line at bottom edge of shingle course
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(0, y + rowH - 3, size, 3);
    }
  });
}

// ---------------------------------------------------------------------------
// Shared World-Building Helpers
// ---------------------------------------------------------------------------

function setupAtmosphere(world, {
  bgHex,
  fogHex = bgHex,
  fogDensity = 0.012,
  hemiSky = 0xcbd5e1,
  hemiGround = 0x262932,
  hemiIntensity = 0.72,
  sunColor = 0xfff1dc,
  sunIntensity = 1.35,
  sunPos = [16, 26, 12],
  shadowExtent = 28,
}) {
  world.scene.background = new THREE.Color(bgHex);
  world.scene.fog = new THREE.FogExp2(fogHex, fogDensity);

  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiIntensity);
  hemi.userData = { baseIntensity: hemiIntensity };
  world._addLight(hemi);
  world.hemiLight = hemi;

  const dirLight = new THREE.DirectionalLight(sunColor, sunIntensity);
  dirLight.position.set(sunPos[0], sunPos[1], sunPos[2]);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 85;
  dirLight.shadow.camera.left = -shadowExtent;
  dirLight.shadow.camera.right = shadowExtent;
  dirLight.shadow.camera.top = shadowExtent;
  dirLight.shadow.camera.bottom = -shadowExtent;
  dirLight.shadow.bias = -0.0005;
  dirLight.shadow.normalBias = 0.02;
  dirLight.userData = { baseIntensity: sunIntensity, baseExtent: shadowExtent };
  world._addLight(dirLight);
  world._addLight(dirLight.target);
  world.sunLight = dirLight;
  world.sunBaseDir.set(sunPos[0], sunPos[1], sunPos[2]);
}

function buildBoundaryWalls(world, halfSize, height, mat, opts = { noShadow: true }) {
  const span = halfSize * 2 + 1;
  world._addStaticBox(0, height / 2, -halfSize - 0.5, span, height, 1, mat, opts);
  world._addStaticBox(0, height / 2, halfSize + 0.5, span, height, 1, mat, opts);
  world._addStaticBox(-halfSize - 0.5, height / 2, 0, 1, height, span, mat, opts);
  world._addStaticBox(halfSize + 0.5, height / 2, 0, 1, height, span, mat, opts);
}

function addPineTree(world, x, y, z, scale = 1) {
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3423, roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x234f2c, roughness: 0.85 });

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 1.8 * scale, 7),
    trunkMat
  );
  trunk.position.set(x, y + 0.9 * scale, z);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  world._addDeco(trunk);

  const tiers = [
    { r: 1.55, h: 2.1, dy: 2.3 },
    { r: 1.2, h: 1.9, dy: 3.45 },
    { r: 0.82, h: 1.5, dy: 4.45 },
  ];
  for (const t of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r * scale, t.h * scale, 8), leafMat);
    cone.position.set(x, y + t.dy * scale, z);
    cone.castShadow = true;
    cone.receiveShadow = true;
    world._addDeco(cone);
  }
}

function addOakTree(world, x, y, z, scale = 1) {
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x523a28, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b6e32, roughness: 0.85 });

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.34 * scale, 2.2 * scale, 8),
    trunkMat
  );
  trunk.position.set(x, y + 1.1 * scale, z);
  trunk.castShadow = true;
  world._addDeco(trunk);

  const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.65 * scale, 1), leafMat);
  canopy.position.set(x, y + 3.0 * scale, z);
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  world._addDeco(canopy);
}

function addParkedCar(world, cx, floorY, cz, bodyHex) {
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.35, metalness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.7 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.85 });
  const bumperMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.6, metalness: 0.3 });

  // Solid chassis & cabin colliders
  world._addStaticBox(cx, floorY + 0.56, cz, 2.0, 0.72, 4.2, bodyMat);
  world._addStaticBox(cx, floorY + 1.16, cz - 0.1, 1.72, 0.52, 2.15, glassMat);

  // Decorative bumpers, wheels & headlights
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.22, 0.24), bumperMat);
  frontBumper.position.set(cx, floorY + 0.34, cz + 2.08);
  world._addDeco(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.22, 0.24), bumperMat);
  rearBumper.position.set(cx, floorY + 0.34, cz - 2.08);
  world._addDeco(rearBumper);

  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14);
  const wheelOffsets = [
    [-0.95, 0.34, 1.32],
    [0.95, 0.34, 1.32],
    [-0.95, 0.34, -1.32],
    [0.95, 0.34, -1.32],
  ];
  for (const [wx, wy, wz] of wheelOffsets) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(cx + wx, floorY + wy, cz + wz);
    w.castShadow = true;
    world._addDeco(w);
  }
}

function addWallWithOpenings(world, {
  axis = 'x',
  fixedCoord,
  start,
  end,
  yBottom,
  yTop,
  thickness,
  mat,
  openings = [], // [{ from, to, sill = 0, lintel = 0 }] offsets relative to world coords along free axis
}) {
  const sorted = [...openings].sort((a, b) => a.from - b.from);
  const fullHeight = yTop - yBottom;
  const midY = (yBottom + yTop) * 0.5;

  const emitBox = (centerFree, spanFree, cy, sy) => {
    if (spanFree <= 0.02 || sy <= 0.02) return;
    if (axis === 'x') {
      world._addStaticBox(centerFree, cy, fixedCoord, spanFree, sy, thickness, mat);
    } else {
      world._addStaticBox(fixedCoord, cy, centerFree, thickness, sy, spanFree, mat);
    }
  };

  let cursor = start;
  for (const op of sorted) {
    if (op.from > cursor) {
      emitBox((cursor + op.from) * 0.5, op.from - cursor, midY, fullHeight);
    }
    const span = op.to - op.from;
    const center = (op.from + op.to) * 0.5;
    if (op.sill && op.sill > 0) {
      emitBox(center, span, yBottom + op.sill * 0.5, op.sill);
    }
    if (op.lintel && op.lintel > 0) {
      emitBox(center, span, yTop - op.lintel * 0.5, op.lintel);
    }
    cursor = Math.max(cursor, op.to);
  }
  if (cursor < end) {
    emitBox((cursor + end) * 0.5, end - cursor, midY, fullHeight);
  }
}

// ---------------------------------------------------------------------------
// Map 1: Industrial Lab ('arena')
// ---------------------------------------------------------------------------

function buildArenaMap(world) {
  const S = 20;
  world.halfSize = S;

  setupAtmosphere(world, {
    bgHex: 0x111419,
    fogDensity: 0.017,
    hemiSky: 0xcbd5e1,
    hemiGround: 0x262932,
    hemiIntensity: 0.72,
    sunColor: 0xfff1dc,
    sunIntensity: 1.35,
    sunPos: [14, 24, 10],
    shadowExtent: 24,
  });

  const redLight1 = new THREE.PointLight(0xff2a36, 10, 14);
  redLight1.position.set(-11, 4.5, -10);
  world._addLight(redLight1);

  const coolLight2 = new THREE.PointLight(0x60a5fa, 12, 18);
  coolLight2.position.set(11, 5.5, 10);
  world._addLight(coolLight2);

  const floorTex = createConcreteTexture('#484d56', 'rgba(0,0,0,0.28)', 4);
  floorTex.repeat.set(8, 8);
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.08 });

  const wallTex = createConcreteTexture('#353941', 'rgba(0,0,0,0.32)', 2);
  wallTex.repeat.set(6, 2);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.84, metalness: 0.06 });

  const pillarTex = createConcreteTexture('#505560', 'rgba(0,0,0,0.25)', 2);
  const pillarMat = new THREE.MeshStandardMaterial({ map: pillarTex, roughness: 0.72, metalness: 0.12 });

  const hazardTex = createHazardTexture();
  hazardTex.repeat.set(4, 1);
  const hazardMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.65 });

  world._addFloor(S * 2, S * 2, 0, floorMat);
  const wallHeight = 11;
  buildBoundaryWalls(world, S, wallHeight, wallMat, { noShadow: true });

  // Overhead ceiling beams & light fixtures
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x22252b, roughness: 0.6, metalness: 0.5 });
  const fixtureMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  for (let z = -12; z <= 12; z += 8) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(S * 2, 0.5, 0.5), beamMat);
    beam.position.set(0, wallHeight - 0.4, z);
    world._addDeco(beam);

    const lamp = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.12, 0.35), fixtureMat);
    lamp.position.set(0, wallHeight - 0.72, z);
    world._addDeco(lamp);
  }

  // 4 cover pillars + hazard collars
  const pillarCoords = [
    [-7.5, -5.5], [7.5, -5.5],
    [-7.5, 6.5], [7.5, 6.5],
  ];
  for (const [px, pz] of pillarCoords) {
    world._addStaticBox(px, 2.2, pz, 2.0, 4.4, 2.0, pillarMat);
    const collar = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.35, 2.06), hazardMat);
    collar.position.set(px, 0.18, pz);
    world._addDeco(collar);
  }

  // 2 low concrete barricades
  world._addStaticBox(0, 0.65, -2.5, 4.6, 1.3, 0.7, pillarMat);
  world._addStaticBox(0, 0.65, 9.5, 5.2, 1.3, 0.7, pillarMat);

  // North elevated testing platform (y = 2.6) + flush walkable ramp
  world._addStaticBox(0, 1.3, -15.5, 16, 2.6, 5.5, pillarMat);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(16.05, 0.25, 0.15), hazardMat);
  trim.position.set(0, 2.5, -12.7);
  world._addDeco(trim);

  world._addRamp(6.5, -10.05, 3.0, 5.4, 0, 2.6, pillarMat, '-z');

  // Hazards & props
  world.spawnSawblade(new THREE.Vector3(-12.5, 0, -10.5));
  world.spawnSawblade(new THREE.Vector3(12.5, 0, 1.5));
  world._addSpikePit(-13.5, 2.5, 3.6, 3.6);

  world.spawnBarrel(new THREE.Vector3(-4.2, 0.56, -7.0));
  world.spawnBarrel(new THREE.Vector3(4.2, 0.56, -7.0));
  world.spawnBarrel(new THREE.Vector3(0, 0.56, 3.2));
  world.spawnBarrel(new THREE.Vector3(10.5, 0.56, -5.0));

  world.spawnCrate(new THREE.Vector3(-3.5, 0.45, 5.5));
  world.spawnCrate(new THREE.Vector3(3.8, 0.45, 5.2));

  // Interactive props
  world.spawnProp('chair', new THREE.Vector3(-1.8, 0.45, 5.8), 0.35);
  world.spawnProp('cardboard_box', new THREE.Vector3(2.4, 0.24, 6.1), -0.4);
  world.spawnProp('cardboard_box', new THREE.Vector3(-5.8, 0.24, -1.2), 0.2);
  world.spawnProp('trashcan', new THREE.Vector3(6.2, 0.32, 8.8), 0);
  world.spawnProp('trashcan', new THREE.Vector3(-6.2, 0.32, 8.8), 0);

  world.spawnPoints = [
    new THREE.Vector3(0, 0, 14.0),
    new THREE.Vector3(-12.5, 0, 13.5),
    new THREE.Vector3(12.5, 0, 13.5),
    new THREE.Vector3(-15.0, 0, -4.5),
    new THREE.Vector3(14.5, 0, -9.5),
    new THREE.Vector3(0, 2.6, -15.5),
  ];

  world.dummySpawns = [
    { behavior: 'idle', pos: new THREE.Vector3(-2.5, 0, -5.5), yaw: 0.2 },
    { behavior: 'cower', pos: new THREE.Vector3(3.2, 0, -5.5), yaw: -0.25 },
    { behavior: 'wander', pos: new THREE.Vector3(0, 0, -9.0), yaw: 0 },
    { behavior: 'wander', pos: new THREE.Vector3(-8.5, 0, -1.0), yaw: 1.1 },
    { behavior: 'wander', pos: new THREE.Vector3(6.5, 0, -3.5), yaw: -1.4 },
  ];
}

// ---------------------------------------------------------------------------
// Map 2: Downtown City ('city')
// ---------------------------------------------------------------------------

function buildCityMap(world) {
  const S = 28;
  world.halfSize = S;

  setupAtmosphere(world, {
    bgHex: 0x182030,
    fogDensity: 0.012,
    hemiSky: 0x8fa8cc,
    hemiGround: 0x1e2430,
    hemiIntensity: 0.65,
    sunColor: 0xffb88c,
    sunIntensity: 1.15,
    sunPos: [-18, 28, 16],
    shadowExtent: 32,
  });

  const roadTex = createAsphaltTexture(true);
  roadTex.repeat.set(1, 5);
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.82, metalness: 0.05 });

  const sidewalkTex = createConcreteTexture('#5b616b', 'rgba(0,0,0,0.2)', 3);
  sidewalkTex.repeat.set(5, 14);
  const sidewalkMat = new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.85, metalness: 0.04 });

  const concreteTex = createConcreteTexture('#474c56', 'rgba(0,0,0,0.26)', 2);
  const concreteMat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.78, metalness: 0.08 });

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x3b424d, roughness: 0.55, metalness: 0.45 });
  const dumpsterMat = new THREE.MeshStandardMaterial({ color: 0x26543d, roughness: 0.65, metalness: 0.3 });

  const brickTex1 = createBuildingTexture('#5e443b', '#fde68a');
  brickTex1.repeat.set(2, 2);
  const bldgMat1 = new THREE.MeshStandardMaterial({ map: brickTex1, roughness: 0.85 });

  const brickTex2 = createBuildingTexture('#424b57', '#bae6fd');
  brickTex2.repeat.set(2, 2);
  const bldgMat2 = new THREE.MeshStandardMaterial({ map: brickTex2, roughness: 0.82 });

  const brickTex3 = createBuildingTexture('#544c44', '#fed7aa');
  brickTex3.repeat.set(2, 2);
  const bldgMat3 = new THREE.MeshStandardMaterial({ map: brickTex3, roughness: 0.84 });

  // Center asphalt avenue (x: -7..7)
  world._addFloor(14, S * 2, 0, roadMat, 0, 0);

  // Crosswalk stripes at z = -14 and z = 14
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 });
  for (const cz of [-14, 14]) {
    for (let x = -5.5; x <= 5.5; x += 1.8) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.02, 2.4), stripeMat);
      stripe.position.set(x, 0.015, cz);
      stripe.receiveShadow = true;
      world._addDeco(stripe);
    }
  }

  // Raised sidewalks (y = 0.12) on West (x: -28..-7) and East (x: 7..28)
  world._addStaticBox(-17.5, 0.06, 0, 21, 0.12, S * 2, sidewalkMat, { noShadow: true });
  world._addStaticBox(17.5, 0.06, 0, 21, 0.12, S * 2, sidewalkMat, { noShadow: true });

  // Perimeter boundary walls framing street ends & alleys
  buildBoundaryWalls(world, S, 14, concreteMat, { noShadow: true });

  // 6 multi-story perimeter buildings framing the avenue & alleys
  world._addStaticBox(-22.5, 6.0, -17.5, 11, 12, 15, bldgMat1); // NW corner
  world._addStaticBox(-23.0, 5.0, 0, 10, 10, 10, bldgMat2);     // West mid (alleys north & south)
  world._addStaticBox(-22.5, 6.5, 18.5, 11, 13, 15, bldgMat3);  // SW corner
  world._addStaticBox(22.5, 6.5, -19.5, 11, 13, 15, bldgMat2);  // NE corner
  world._addStaticBox(22.5, 5.5, 19.0, 11, 11, 16, bldgMat1);   // SE corner
  world._addStaticBox(25.0, 7.0, -0.5, 6, 14, 23, bldgMat3);    // East backdrop behind terrace

  // East-side 2-story terrace platform (y = 3.2) + steel ramp (dir: '-z')
  world._addStaticBox(15.5, 1.6, -4.5, 11, 3.2, 11, concreteMat);
  world._addStaticBox(10.2, 3.7, -5.65, 0.4, 1.0, 8.3, concreteMat); // West parapet with south ramp gap
  world._addStaticBox(17.25, 3.7, 0.8, 7.5, 1.0, 0.4, concreteMat);  // South parapet
  world._addRamp(11.75, 4.5, 3.2, 7.0, 0.12, 3.2, steelMat, '-z');

  // Streetlamps with crisp point lights
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.45, metalness: 0.7 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffedd5 });
  const lampCoords = [
    [-7.6, -16, 1],
    [7.6, -16, -1],
    [-7.6, 12, 1],
    [7.6, 12, -1],
  ];
  for (const [lx, lz, inward] of lampCoords) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 5.4, 8), poleMat);
    pole.position.set(lx, 2.82, lz);
    pole.castShadow = true;
    world._addDeco(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), poleMat);
    arm.position.set(lx + inward * 0.7, 5.45, lz);
    world._addDeco(arm);

    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.25), bulbMat);
    bulb.position.set(lx + inward * 1.3, 5.36, lz);
    world._addDeco(bulb);

    const light = new THREE.PointLight(0xffcf96, 14, 20);
    light.position.set(lx + inward * 1.3, 5.1, lz);
    world._addLight(light);
  }

  // 3 stylized parked cars (curbside / alley parking, clear of active road lanes)
  addParkedCar(world, -12.6, 0.12, -8.5, 0x991b1b);
  addParkedCar(world, 9.2, 0.12, 13.5, 0x2b4c7e);
  addParkedCar(world, -12.6, 0.12, 10.5, 0xd97706);

  // Concrete Jersey barriers (on sidewalk edges) & alley dumpsters
  world._addStaticBox(-8.2, 0.67, -11.5, 0.7, 1.1, 3.6, concreteMat);
  world._addStaticBox(8.2, 0.67, 10.5, 0.7, 1.1, 3.4, concreteMat);
  world._addStaticBox(-14.5, 0.72, -7.5, 2.4, 1.2, 1.6, dumpsterMat);
  world._addStaticBox(13.5, 0.72, -14.5, 2.4, 1.2, 1.6, dumpsterMat);

  // Barrels & crates
  world.spawnBarrel(new THREE.Vector3(-9.5, 0.68, -2.0));
  world.spawnBarrel(new THREE.Vector3(9.2, 0.68, -11.5));
  world.spawnBarrel(new THREE.Vector3(15.5, 3.76, -4.5));
  world.spawnBarrel(new THREE.Vector3(8.6, 0.68, -18.5));
  world.spawnBarrel(new THREE.Vector3(-13.5, 0.68, 8.0));

  world.spawnCrate(new THREE.Vector3(-11.5, 0.57, -7.5));
  world.spawnCrate(new THREE.Vector3(17.5, 3.65, -7.5));
  world.spawnCrate(new THREE.Vector3(8.8, 0.57, 14.5));
  world.spawnCrate(new THREE.Vector3(-8.8, 0.57, 1.5));

  // Interactive street & rooftop props
  world.spawnProp('trashcan', new THREE.Vector3(-8.6, 0.12 + 0.32, 7.5), 0);
  world.spawnProp('trashcan', new THREE.Vector3(8.6, 0.12 + 0.32, -5.5), 0);
  world.spawnProp('cardboard_box', new THREE.Vector3(-12.2, 0.12 + 0.24, -5.8), 0.25);
  world.spawnProp('cardboard_box', new THREE.Vector3(11.4, 0.12 + 0.24, 10.2), -0.35);
  world.spawnProp('cooler', new THREE.Vector3(16.2, 3.2 + 0.22, -6.0), 0.4);

  // Street tunnel portals at North & South avenue ends
  const tunnelMat = new THREE.MeshBasicMaterial({ color: 0x05070b });
  for (const tz of [-27.4, 27.4]) {
    const backdrop = new THREE.Mesh(new THREE.BoxGeometry(13.4, 4.6, 0.35), tunnelMat);
    backdrop.position.set(0, 2.3, tz);
    world._addDeco(backdrop, false, false);

    const header = new THREE.Mesh(new THREE.BoxGeometry(14.8, 1.2, 1.4), concreteMat);
    header.position.set(0, 5.1, tz);
    world._addDeco(header);

    for (const px of [-6.9, 6.9]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.0, 1.2), concreteMat);
      pier.position.set(px, 2.5, tz);
      world._addDeco(pier);
    }
  }

  world.spawnPoints = [
    new THREE.Vector3(-9.5, 0.12, 20.0),
    new THREE.Vector3(9.5, 0.12, -20.0),
    new THREE.Vector3(-11.5, 0.12, 0),
    new THREE.Vector3(11.5, 0.12, 16.5),
    new THREE.Vector3(-12.5, 0.12, -13.0),
    new THREE.Vector3(16.0, 3.2, -3.5),
  ];

  world.dummySpawns = [
    { behavior: 'wander', pos: new THREE.Vector3(1.5, 0, -4.0), yaw: 0.4 },
    { behavior: 'idle', pos: new THREE.Vector3(-9.5, 0.12, 6.0), yaw: -1.2 },
    { behavior: 'cower', pos: new THREE.Vector3(-10.2, 0.12, -8.5), yaw: 1.5 },
    { behavior: 'wander', pos: new THREE.Vector3(15.5, 3.2, -6.5), yaw: -2.2 },
    { behavior: 'wander', pos: new THREE.Vector3(-1.5, 0, 14.5), yaw: 3.1 },
  ];

  // Active 2-way avenue traffic lanes
  world._addTrafficLane({
    x: -3.3,
    startZ: -27.2,
    endZ: 27.2,
    dirZ: 1,
    speedMin: 11.0,
    speedMax: 16.0,
    spawnMin: 2.3,
    spawnMax: 4.4,
  });
  world._addTrafficLane({
    x: 3.3,
    startZ: 27.2,
    endZ: -27.2,
    dirZ: -1,
    speedMin: 11.0,
    speedMax: 16.0,
    spawnMin: 2.5,
    spawnMax: 4.8,
  });
}

// ---------------------------------------------------------------------------
// Map 3: River Bridge ('bridge')
// ---------------------------------------------------------------------------

function buildBridgeMap(world) {
  const S = 28;
  world.halfSize = S;

  setupAtmosphere(world, {
    bgHex: 0x7aa2c4,
    fogDensity: 0.0085,
    hemiSky: 0xbfd9f2,
    hemiGround: 0x4a5568,
    hemiIntensity: 0.78,
    sunColor: 0xffe8c2,
    sunIntensity: 1.55,
    sunPos: [20, 34, 14],
    shadowExtent: 34,
  });

  const rockTex = createRockTexture();
  rockTex.repeat.set(4, 2);
  const rockMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.92, metalness: 0.03 });

  const riverbedTex = createRockTexture();
  riverbedTex.repeat.set(8, 8);
  const riverbedMat = new THREE.MeshStandardMaterial({ map: riverbedTex, color: 0xa89f8d, roughness: 0.94 });

  const bridgeRoadTex = createAsphaltTexture(true);
  bridgeRoadTex.repeat.set(1, 5);
  const bridgeRoadMat = new THREE.MeshStandardMaterial({ map: bridgeRoadTex, roughness: 0.8, metalness: 0.06 });

  const concreteTex = createConcreteTexture('#5c636e', 'rgba(0,0,0,0.24)', 3);
  const concreteMat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.78, metalness: 0.08 });

  const steelRedMat = new THREE.MeshStandardMaterial({ color: 0xb93829, roughness: 0.45, metalness: 0.55 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.4, metalness: 0.7 });

  const waterTex = createWaterTexture();
  waterTex.repeat.set(6, 6);

  // Canyon riverbed & rushing river (flowing +X)
  world._addFloor(S * 2, S * 2, 0, riverbedMat);
  world._addWaterZone(0, 0, S * 2, S * 2, 0.65, 2.5, 0, waterTex);

  // Rocky canyon perimeter walls
  buildBoundaryWalls(world, S, 12, rockMat, { noShadow: true });

  // Raised North & South riverbanks (y = 0.85) with gravel shore ramps outside bridge span
  world._addStaticBox(0, 0.425, -25.5, S * 2, 0.85, 5.0, riverbedMat, { noShadow: true });
  world._addStaticBox(0, 0.425, 25.5, S * 2, 0.85, 5.0, riverbedMat, { noShadow: true });
  // Paved highway pads on North & South bridge landings
  world._addFloor(13, 5.0, 0.86, bridgeRoadMat, 0, -25.5);
  world._addFloor(13, 5.0, 0.86, bridgeRoadMat, 0, 25.5);

  // Sloped gravel banks flanking bridge so ragdolls/players in river can climb ashore
  world._addRamp(-17.5, -21.0, 21.0, 4.0, 0, 0.85, riverbedMat, '-z');
  world._addRamp(17.5, -21.0, 21.0, 4.0, 0, 0.85, riverbedMat, '-z');
  world._addRamp(-17.5, 21.0, 21.0, 4.0, 0, 0.85, riverbedMat, '+z');
  world._addRamp(17.5, 21.0, 21.0, 4.0, 0, 0.85, riverbedMat, '+z');

  // Main N-S suspension bridge deck (x: -6.5..6.5, z: -18..18, y = 4.6)
  world._addStaticBox(0, 4.325, 0, 13, 0.55, 36, bridgeRoadMat);

  // North & South sloped highway approach ramps climbing from y = 0.85 to y = 4.6
  world._addRamp(0, -20.5, 13, 5.0, 0.85, 4.6, bridgeRoadMat, '+z');
  world._addRamp(0, 20.5, 13, 5.0, 0.85, 4.6, bridgeRoadMat, '-z');

  // Bridge concrete support piers under towers
  for (const tz of [-8, 8]) {
    world._addStaticBox(-5.8, 2.02, tz, 1.4, 4.05, 1.6, concreteMat);
    world._addStaticBox(5.8, 2.02, tz, 1.4, 4.05, 1.6, concreteMat);

    // Twin red steel suspension towers (rising to y = 16)
    world._addStaticBox(-6.4, 10.0, tz, 0.9, 12.0, 1.1, steelRedMat);
    world._addStaticBox(6.4, 10.0, tz, 0.9, 12.0, 1.1, steelRedMat);

    // Cross-girders
    const girderLow = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.9, 0.8), steelRedMat);
    girderLow.position.set(0, 11.4, tz);
    girderLow.castShadow = true;
    world._addDeco(girderLow);

    const girderTop = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.0, 0.95), steelRedMat);
    girderTop.position.set(0, 15.3, tz);
    girderTop.castShadow = true;
    world._addDeco(girderTop);

    // Sloped suspension cables down to deck edges
    for (const sx of [-6.4, 6.4]) {
      const targetZs = tz < 0 ? [-17.5, 0] : [17.5, 0];
      for (const endZ of targetZs) {
        const p1 = new THREE.Vector3(sx, 15.5, tz);
        const p2 = new THREE.Vector3(sx, 4.8, endZ);
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        const len = p1.distanceTo(p2);
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, len, 6), cableMat);
        cable.position.copy(mid);
        cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
        world._addDeco(cable);
      }
    }
  }

  // Segmented bridge guardrails with wide broken gaps for river knockoffs
  const westRailSegs = [[-17.5, -14.2], [-9.2, -3.5], [2.5, 9.2], [14.2, 17.5]];
  const eastRailSegs = [[-17.5, -11.5], [-6.5, 1.5], [6.5, 12.0], [15.5, 17.5]];
  for (const [z0, z1] of westRailSegs) {
    world._addStaticBox(-6.3, 5.05, (z0 + z1) * 0.5, 0.35, 0.9, z1 - z0, steelRedMat);
  }
  for (const [z0, z1] of eastRailSegs) {
    world._addStaticBox(6.3, 5.05, (z0 + z1) * 0.5, 0.35, 0.9, z1 - z0, steelRedMat);
  }

  // Bridge deck cover & props
  addParkedCar(world, 2.6, 4.6, -2.5, 0x4b5563);
  world._addStaticBox(-2.8, 5.15, 5.5, 3.2, 1.1, 0.7, concreteMat);
  world._addStaticBox(2.2, 5.15, -11.5, 3.0, 1.1, 0.7, concreteMat);

  world.spawnBarrel(new THREE.Vector3(-4.2, 5.16, -6.5));
  world.spawnBarrel(new THREE.Vector3(4.2, 5.16, 4.5));
  world.spawnBarrel(new THREE.Vector3(0, 5.16, 12.5));
  world.spawnBarrel(new THREE.Vector3(-12.0, 1.41, -25.0));

  world.spawnCrate(new THREE.Vector3(3.5, 5.05, 8.5));
  world.spawnCrate(new THREE.Vector3(-3.8, 5.05, 1.5));
  world.spawnCrate(new THREE.Vector3(11.5, 1.30, 25.0));

  world.spawnPoints = [
    new THREE.Vector3(0, 4.6, -15.0),
    new THREE.Vector3(0, 4.6, 15.0),
    new THREE.Vector3(-3.5, 4.6, 0),
    new THREE.Vector3(0, 0.85, -25.5),
    new THREE.Vector3(0, 0.85, 25.5),
    new THREE.Vector3(-14.0, 0.85, -25.0),
  ];

  world.dummySpawns = [
    { behavior: 'wander', pos: new THREE.Vector3(-2.2, 4.6, -6.0), yaw: 0.3 },
    { behavior: 'idle', pos: new THREE.Vector3(3.0, 4.6, 2.0), yaw: -1.1 },
    { behavior: 'cower', pos: new THREE.Vector3(-3.2, 4.6, 10.5), yaw: 0.6 },
    { behavior: 'wander', pos: new THREE.Vector3(2.5, 4.6, -12.5), yaw: 2.8 },
    { behavior: 'wander', pos: new THREE.Vector3(-12.0, 0.85, 25.0), yaw: 0.0 },
  ];
}

// ---------------------------------------------------------------------------
// Map 4: Suburban House ('house')
// ---------------------------------------------------------------------------

function buildHouseMap(world) {
  const S = 24;
  world.halfSize = S;

  setupAtmosphere(world, {
    bgHex: 0x87a9c6,
    fogDensity: 0.009,
    hemiSky: 0xdceeff,
    hemiGround: 0x4b5c43,
    hemiIntensity: 0.8,
    sunColor: 0xfff4d6,
    sunIntensity: 1.5,
    sunPos: [18, 28, 16],
    shadowExtent: 28,
  });

  const grassTex = createGrassTexture();
  grassTex.repeat.set(8, 8);
  const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.02 });

  const concreteTex = createConcreteTexture('#70757e', 'rgba(0,0,0,0.2)', 4);
  const drivewayMat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.84 });

  const fenceTex = createWoodTexture('#785233');
  fenceTex.repeat.set(6, 1);
  const fenceMat = new THREE.MeshStandardMaterial({ map: fenceTex, roughness: 0.88 });

  const woodFloorTex = createWoodTexture('#96683f');
  woodFloorTex.repeat.set(3, 3);
  const woodFloorMat = new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.72 });

  const sidingMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
  const roofTex = createRoofShingleTexture();
  roofTex.repeat.set(3, 3);
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.88 });
  const chimneyMat = new THREE.MeshStandardMaterial({ color: 0x7c3f34, roughness: 0.88 });
  const counterMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.5 });

  // Lawn + paved driveway & front walkway
  world._addFloor(S * 2, S * 2, 0, grassMat);
  world._addFloor(5.0, 20.0, 0.025, drivewayMat, 3.5, 14.0);
  world._addFloor(3.0, 20.0, 0.025, drivewayMat, 0, 14.0);

  // Wooden perimeter privacy fence (height 2.6m)
  buildBoundaryWalls(world, S - 0.1, 2.6, fenceMat);

  // House interior ground wood floor (x: -7..7, z: -8..4)
  world._addFloor(13.8, 11.8, 0.04, woodFloorMat, 0, -2.0);

  // Ground floor walls (y: 0..3.1) with wide 2.4m doorways & windows
  addWallWithOpenings(world, {
    axis: 'x',
    fixedCoord: 4.0,
    start: -7.0,
    end: 7.0,
    yBottom: 0,
    yTop: 3.1,
    thickness: 0.32,
    mat: sidingMat,
    openings: [
      { from: -5.4, to: -2.8, sill: 0.95, lintel: 0.85 }, // Front left window
      { from: -1.2, to: 1.2, sill: 0, lintel: 0.6 },       // Front doorway (2.4m)
      { from: 2.8, to: 5.4, sill: 0.95, lintel: 0.85 },   // Front right window
    ],
  });

  addWallWithOpenings(world, {
    axis: 'x',
    fixedCoord: -8.0,
    start: -7.0,
    end: 7.0,
    yBottom: 0,
    yTop: 3.1,
    thickness: 0.32,
    mat: sidingMat,
    openings: [
      { from: -4.8, to: -2.0, sill: 0.95, lintel: 0.85 }, // Back window
      { from: 0.6, to: 3.2, sill: 0, lintel: 0.6 },       // Back patio door (2.6m)
    ],
  });

  addWallWithOpenings(world, {
    axis: 'z',
    fixedCoord: -7.0,
    start: -7.84,
    end: 3.84,
    yBottom: 0,
    yTop: 3.1,
    thickness: 0.32,
    mat: sidingMat,
    openings: [{ from: -3.2, to: -0.4, sill: 0.95, lintel: 0.85 }],
  });

  addWallWithOpenings(world, {
    axis: 'z',
    fixedCoord: 7.0,
    start: -7.84,
    end: 3.84,
    yBottom: 0,
    yTop: 3.1,
    thickness: 0.32,
    mat: sidingMat,
    openings: [
      { from: -4.5, to: -1.5, sill: 0.95, lintel: 0.85 },
      { from: 0.5, to: 2.8, sill: 0.95, lintel: 0.85 },
    ],
  });

  // Interior wooden staircase (x: -6.6..-4.2, z: -4.0..1.5, climbs to y = 3.1 toward -Z)
  world._addRamp(-5.4, -1.25, 2.4, 5.5, 0.04, 3.1, woodFloorMat, '-z');

  // Second-floor deck (y = 3.1) split cleanly around stairwell (x: -6.85..-4.0, z: -4.0..1.6)
  world._addStaticBox(0, 2.98, -5.925, 13.7, 0.24, 3.85, woodFloorMat);      // North stair landing
  world._addStaticBox(1.425, 2.98, -0.075, 10.85, 0.24, 7.85, woodFloorMat); // East main 2nd floor
  world._addStaticBox(-5.425, 2.98, 2.725, 2.85, 0.24, 2.25, woodFloorMat);  // SW corner strip

  // Stairwell safety rail on East edge
  world._addStaticBox(-4.0, 3.55, -1.2, 0.18, 0.9, 5.4, trimMat);

  // Second-floor exterior walls (y: 3.1..6.2)
  addWallWithOpenings(world, {
    axis: 'x',
    fixedCoord: 4.0,
    start: -7.0,
    end: 7.0,
    yBottom: 3.1,
    yTop: 6.2,
    thickness: 0.32,
    mat: sidingMat,
    openings: [
      { from: -5.2, to: -2.4, sill: 0.95, lintel: 0.85 }, // 2nd floor front window
      { from: -0.2, to: 2.2, sill: 0, lintel: 0.6 },       // Balcony doorway (2.4m)
    ],
  });

  addWallWithOpenings(world, {
    axis: 'x',
    fixedCoord: -8.0,
    start: -7.0,
    end: 7.0,
    yBottom: 3.1,
    yTop: 6.2,
    thickness: 0.32,
    mat: sidingMat,
    openings: [
      { from: -4.8, to: -2.0, sill: 0.95, lintel: 0.85 },
      { from: 2.0, to: 4.8, sill: 0.95, lintel: 0.85 },
    ],
  });

  addWallWithOpenings(world, {
    axis: 'z',
    fixedCoord: -7.0,
    start: -7.84,
    end: 3.84,
    yBottom: 3.1,
    yTop: 6.2,
    thickness: 0.32,
    mat: sidingMat,
    openings: [{ from: -3.2, to: -0.4, sill: 0.95, lintel: 0.85 }],
  });

  addWallWithOpenings(world, {
    axis: 'z',
    fixedCoord: 7.0,
    start: -7.84,
    end: 3.84,
    yBottom: 3.1,
    yTop: 6.2,
    thickness: 0.32,
    mat: sidingMat,
    openings: [{ from: -4.5, to: -1.5, sill: 0.95, lintel: 0.85 }],
  });

  // Open front 2nd-story balcony (x: -3..5, z: 4.0..6.6, y = 3.1) + railings
  world._addStaticBox(1.0, 2.98, 5.3, 8.0, 0.24, 2.6, woodFloorMat);
  world._addStaticBox(1.0, 3.58, 6.5, 8.0, 0.95, 0.2, trimMat);
  world._addStaticBox(-2.9, 3.58, 5.3, 0.2, 0.95, 2.4, trimMat);
  world._addStaticBox(4.9, 3.58, 5.3, 0.2, 0.95, 2.4, trimMat);

  // Solid 2nd-story ceiling slab
  world._addStaticBox(0, 6.14, -2.0, 14.0, 0.14, 12.0, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 }));

  // Walkable shingled pitched roof (two meeting slopes)
  world._addRamp(-3.825, -2.0, 7.65, 13.4, 6.20, 8.95, roofMat, '+x');
  world._addRamp(3.825, -2.0, 7.65, 13.4, 6.20, 8.95, roofMat, '-x');

  // Center ridge cap & eaves fascia trim strips
  world._addStaticBox(0, 8.96, -2.0, 0.44, 0.22, 13.45, trimMat);
  world._addStaticBox(-7.65, 6.16, -2.0, 0.14, 0.24, 13.45, trimMat);
  world._addStaticBox(7.65, 6.16, -2.0, 0.14, 0.24, 13.45, trimMat);

  // Flush triangular gable end walls & solid attic barriers
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-7.16, 0);
  gableShape.lineTo(7.16, 0);
  gableShape.lineTo(0, 2.72);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.32, bevelEnabled: false });
  for (const gz of [-8.16, 3.84]) {
    const gable = new THREE.Mesh(gableGeo, sidingMat);
    gable.position.set(0, 6.20, gz);
    gable.castShadow = true;
    gable.receiveShadow = true;
    world._addDeco(gable);
  }
  world._addStaticBox(0, 6.9, -8.0, 9.0, 1.4, 0.34, sidingMat, { invisible: true });
  world._addStaticBox(0, 6.9, 4.0, 9.0, 1.4, 0.34, sidingMat, { invisible: true });

  // Solid brick chimney on East roof
  world._addStaticBox(3.4, 8.3, -5.2, 1.15, 2.8, 1.15, chimneyMat);
  world._addStaticBox(3.4, 9.76, -5.2, 1.28, 0.14, 1.28, trimMat);

  // Ground-floor kitchen island counter
  world._addStaticBox(3.2, 0.475, -4.8, 2.8, 0.95, 1.1, counterMat);

  // Interactive 1st-floor living room furniture
  world.spawnProp('couch', new THREE.Vector3(5.5, 0.04 + 0.42, 0.5), -Math.PI / 2);
  world.spawnProp('coffee_table', new THREE.Vector3(3.6, 0.04 + 0.24, 0.5), Math.PI / 2);
  world.spawnProp('armchair', new THREE.Vector3(3.6, 0.04 + 0.42, 2.4), Math.PI);
  world.spawnProp('tv_stand', new THREE.Vector3(1.6, 0.04 + 0.28, 0.5), Math.PI / 2);
  world.spawnProp('tv', new THREE.Vector3(1.6, 0.04 + 0.56 + 0.42, 0.5), Math.PI / 2);
  world.spawnProp('lamp', new THREE.Vector3(5.8, 0.04 + 0.78, 2.6), 0);
  world.spawnProp('potted_plant', new THREE.Vector3(5.9, 0.04 + 0.44, -1.6), 0.3);
  world.spawnProp('bookshelf', new THREE.Vector3(6.4, 0.04 + 0.85, -2.5), -Math.PI / 2);

  // Interactive 1st-floor kitchen & dining furniture
  world.spawnProp('fridge', new THREE.Vector3(6.1, 0.04 + 0.88, -7.2), 0);
  world.spawnProp('microwave', new THREE.Vector3(2.5, 0.95 + 0.16, -4.8), 0);
  world.spawnProp('stool', new THREE.Vector3(2.5, 0.04 + 0.36, -3.7), 0);
  world.spawnProp('stool', new THREE.Vector3(3.8, 0.04 + 0.36, -3.7), 0.2);
  world.spawnProp('trashcan', new THREE.Vector3(5.2, 0.04 + 0.32, -5.2), 0);
  world.spawnProp('dining_table', new THREE.Vector3(-1.6, 0.04 + 0.38, -5.8), 0);
  world.spawnProp('chair', new THREE.Vector3(-1.6, 0.04 + 0.45, -6.7), 0);
  world.spawnProp('chair', new THREE.Vector3(-1.6, 0.04 + 0.45, -4.9), Math.PI);

  // Interactive 2nd-floor bedroom & study furniture (y = 3.1)
  world.spawnProp('bed', new THREE.Vector3(4.8, 3.1 + 0.42, -6.4), 0);
  world.spawnProp('nightstand', new THREE.Vector3(3.4, 3.1 + 0.28, -7.1), 0);
  world.spawnProp('lamp', new THREE.Vector3(6.1, 3.1 + 0.78, -7.1), 0);
  world.spawnProp('desk', new THREE.Vector3(6.0, 3.1 + 0.38, 1.2), -Math.PI / 2);
  world.spawnProp('monitor', new THREE.Vector3(6.0, 3.1 + 0.76 + 0.24, 1.2), -Math.PI / 2);
  world.spawnProp('chair', new THREE.Vector3(5.0, 3.1 + 0.45, 1.2), Math.PI / 2);
  world.spawnProp('bookshelf', new THREE.Vector3(-2.8, 3.1 + 0.85, -7.2), 0);
  world.spawnProp('potted_plant', new THREE.Vector3(-1.5, 3.1 + 0.44, 2.8), -0.4);
  world.spawnProp('cardboard_box', new THREE.Vector3(-5.4, 3.1 + 0.24, 2.6), 0.25);

  // Interactive 2nd-floor balcony furniture (y = 3.1)
  world.spawnProp('lawn_chair', new THREE.Vector3(-1.2, 3.1 + 0.42, 5.2), 0.25);
  world.spawnProp('lawn_chair', new THREE.Vector3(3.2, 3.1 + 0.42, 5.2), -0.35);
  world.spawnProp('cooler', new THREE.Vector3(3.9, 3.1 + 0.22, 4.7), 0.2);

  // Interactive backyard & driveway props
  world.spawnProp('grill', new THREE.Vector3(2.2, 0.54, -10.5), 0);
  world.spawnProp('lawn_chair', new THREE.Vector3(-0.8, 0.42, -11.2), 0.4);
  world.spawnProp('cooler', new THREE.Vector3(0.6, 0.22, -10.8), -0.3);
  world.spawnProp('trashcan', new THREE.Vector3(6.2, 0.32, 6.2), 0);
  world.spawnProp('cardboard_box', new THREE.Vector3(5.4, 0.24, 10.2), 0.1);
  world.spawnProp('cardboard_box', new THREE.Vector3(5.8, 0.24, 10.9), 0.35);

  // Yard trees
  addPineTree(world, -16.5, 0, -15.5, 1.15);
  addPineTree(world, 17.0, 0, -14.5, 1.2);
  addOakTree(world, -17.5, 0, 12.5, 1.1);
  addOakTree(world, 16.0, 0, 15.0, 1.05);

  // Barrels & crates around yard, driveway & interior
  world.spawnBarrel(new THREE.Vector3(5.4, 0.56, 8.5));
  world.spawnBarrel(new THREE.Vector3(-10.5, 0.56, -12.0));
  world.spawnBarrel(new THREE.Vector3(10.5, 0.56, -5.0));
  world.spawnBarrel(new THREE.Vector3(-1.5, 0.60, -5.0));

  world.spawnCrate(new THREE.Vector3(4.2, 0.45, 11.2));
  world.spawnCrate(new THREE.Vector3(-9.8, 0.45, 6.0));
  world.spawnCrate(new THREE.Vector3(4.8, 3.55, -2.5));
  world.spawnCrate(new THREE.Vector3(-12.5, 0.45, -10.5));

  world.spawnPoints = [
    new THREE.Vector3(0, 0, 16.5),
    new THREE.Vector3(3.5, 0, 13.5),
    new THREE.Vector3(-15.0, 0, 2.0),
    new THREE.Vector3(15.0, 0, -4.0),
    new THREE.Vector3(0, 0.04, -1.5),
    new THREE.Vector3(1.0, 3.1, 5.2),
  ];

  world.dummySpawns = [
    { behavior: 'idle', pos: new THREE.Vector3(1.2, 0.04, -2.0), yaw: 0.4 },
    { behavior: 'wander', pos: new THREE.Vector3(-2.5, 0.04, 1.5), yaw: -0.8 },
    { behavior: 'cower', pos: new THREE.Vector3(2.2, 3.1, -5.5), yaw: 1.9 },
    { behavior: 'wander', pos: new THREE.Vector3(1.0, 3.1, 5.2), yaw: 0.0 },
    { behavior: 'wander', pos: new THREE.Vector3(-12.5, 0, 11.5), yaw: 0.9 },
  ];
}

// ---------------------------------------------------------------------------
// Map 5: River Gorge ('river')
// ---------------------------------------------------------------------------

function buildRiverMap(world) {
  const S = 28;
  world.halfSize = S;

  setupAtmosphere(world, {
    bgHex: 0x7fb0d6,
    fogDensity: 0.008,
    hemiSky: 0xd0e8ff,
    hemiGround: 0x3e523a,
    hemiIntensity: 0.8,
    sunColor: 0xfff6e5,
    sunIntensity: 1.5,
    sunPos: [22, 32, 16],
    shadowExtent: 34,
  });

  const grassTex = createGrassTexture();
  grassTex.repeat.set(6, 12);
  const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.02 });

  const rockTex = createRockTexture();
  rockTex.repeat.set(4, 2);
  const rockMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.9, metalness: 0.04 });

  const bedTex = createRockTexture();
  bedTex.repeat.set(4, 10);
  const riverbedMat = new THREE.MeshStandardMaterial({ map: bedTex, color: 0x8a8275, roughness: 0.95 });

  const woodTex = createWoodTexture('#7c5534');
  woodTex.repeat.set(3, 2);
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.84 });

  const waterTex = createWaterTexture();
  waterTex.repeat.set(2, 8);

  // Riverbed & central rushing mountain river (x: -6.5..6.5, flowing +Z)
  world._addFloor(S * 2, S * 2, 0, riverbedMat);
  world._addWaterZone(0, 0, 13, S * 2, 0.72, 0, 2.6, waterTex);

  // Alpine rock canyon perimeter walls
  buildBoundaryWalls(world, S, 9, rockMat, { noShadow: true });

  // Raised grassy banks (y = 0.9) on West (x: -28..-9) & East (x: 9..28)
  world._addStaticBox(-18.5, 0.45, 0, 19, 0.9, S * 2, grassMat, { noShadow: true });
  world._addStaticBox(18.5, 0.45, 0, 19, 0.9, S * 2, grassMat, { noShadow: true });

  // Walkable sloped shorelines connecting riverbed (y = 0) to banks (y = 0.9)
  world._addRamp(-7.75, 0, 2.5, S * 2, 0, 0.9, grassMat, '-x');
  world._addRamp(7.75, 0, 2.5, S * 2, 0, 0.9, grassMat, '+x');

  // Wooden footbridge spanning river (x: -8.5..8.5, z: -2..2, y = 1.85)
  world._addStaticBox(0, 1.72, 0, 17, 0.26, 4.0, woodMat);
  world._addRamp(-10.25, 0, 3.5, 4.0, 0.9, 1.85, woodMat, '+x');
  world._addRamp(10.25, 0, 3.5, 4.0, 0.9, 1.85, woodMat, '-x');

  // Bridge pilings in riverbed + segmented side railings
  for (const px of [-4.5, 4.5]) {
    for (const pz of [-1.7, 1.7]) {
      world._addStaticBox(px, 0.8, pz, 0.42, 1.6, 0.42, woodMat);
    }
  }
  for (const rz of [-1.85, 1.85]) {
    world._addStaticBox(-5.2, 2.25, rz, 5.2, 0.8, 0.22, woodMat);
    world._addStaticBox(5.2, 2.25, rz, 5.2, 0.8, 0.22, woodMat);
  }

  // West-bank wooden watchtower (y = 3.4, x: -20..-14, z: -15..-9)
  for (const tx of [-19.6, -14.4]) {
    for (const tz of [-14.6, -9.4]) {
      world._addStaticBox(tx, 2.15, tz, 0.45, 2.5, 0.45, woodMat);
    }
  }
  world._addStaticBox(-17.0, 3.25, -12.0, 6.0, 0.3, 6.0, woodMat);
  world._addStaticBox(-17.0, 3.85, -14.85, 6.0, 0.9, 0.24, woodMat); // North rail
  world._addStaticBox(-19.85, 3.85, -12.0, 0.24, 0.9, 5.6, woodMat); // West rail
  world._addStaticBox(-14.15, 3.85, -12.0, 0.24, 0.9, 5.6, woodMat); // East rail
  world._addRamp(-17.0, -6.25, 2.4, 5.5, 0.9, 3.4, woodMat, '-z');    // Tower stairs

  // Decorative watchtower timber posts & peaked roof
  for (const tx of [-19.7, -14.3]) {
    for (const tz of [-14.7, -9.3]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.4, 0.24), woodMat);
      post.position.set(tx, 4.6, tz);
      post.castShadow = true;
      world._addDeco(post);
    }
  }
  const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.8, 4), woodMat);
  towerRoof.rotation.y = Math.PI / 4;
  towerRoof.position.set(-17.0, 6.5, -12.0);
  towerRoof.castShadow = true;
  world._addDeco(towerRoof);

  // East-bank riverside wooden dock (x: 6..10.5, z: 9..13, y = 1.05)
  world._addStaticBox(8.25, 0.92, 11.0, 4.5, 0.26, 4.0, woodMat);
  world._addStaticBox(6.3, 0.45, 9.3, 0.32, 0.9, 0.32, woodMat);
  world._addStaticBox(6.3, 0.45, 12.7, 0.32, 0.9, 0.32, woodMat);

  // River boulders & bank rocks
  world._addStaticBox(-2.2, 0.65, -12.5, 2.2, 1.3, 2.0, rockMat);
  world._addStaticBox(2.4, 0.55, 16.5, 2.0, 1.1, 1.8, rockMat);
  world._addStaticBox(14.5, 1.65, -13.5, 3.0, 1.5, 2.6, rockMat);
  world._addStaticBox(-13.5, 1.55, 15.0, 2.6, 1.3, 2.2, rockMat);

  // Alpine pine trees along both banks
  const pineCoords = [
    [-23, 0.9, -22, 1.2], [-24, 0.9, -4, 1.05], [-21, 0.9, 9, 1.3], [-23, 0.9, 22, 1.1],
    [22, 0.9, -21, 1.25], [23, 0.9, -8, 1.1], [21, 0.9, 6, 1.2], [23, 0.9, 21, 1.15],
  ];
  for (const [px, py, pz, sc] of pineCoords) {
    addPineTree(world, px, py, pz, sc);
  }

  // Barrels & crates
  world.spawnBarrel(new THREE.Vector3(-12.5, 1.46, -2.5));
  world.spawnBarrel(new THREE.Vector3(12.5, 1.46, 2.5));
  world.spawnBarrel(new THREE.Vector3(-18.2, 3.96, -13.2));
  world.spawnBarrel(new THREE.Vector3(9.4, 1.61, 10.2));

  world.spawnCrate(new THREE.Vector3(2.8, 2.30, 0.8));
  world.spawnCrate(new THREE.Vector3(-15.5, 1.35, 10.5));
  world.spawnCrate(new THREE.Vector3(16.0, 1.35, -7.5));
  world.spawnCrate(new THREE.Vector3(7.2, 1.50, 12.0));

  world.spawnPoints = [
    new THREE.Vector3(-15.5, 0.9, 6.0),
    new THREE.Vector3(15.5, 0.9, -6.0),
    new THREE.Vector3(0, 1.85, 0),
    new THREE.Vector3(-17.0, 3.4, -12.0),
    new THREE.Vector3(15.0, 0.9, 14.0),
    new THREE.Vector3(-16.0, 0.9, -20.0),
  ];

  world.dummySpawns = [
    { behavior: 'wander', pos: new THREE.Vector3(-2.5, 1.85, 0.4), yaw: 1.5 },
    { behavior: 'idle', pos: new THREE.Vector3(-16.2, 3.4, -11.5), yaw: 0.4 },
    { behavior: 'cower', pos: new THREE.Vector3(8.4, 1.05, 11.2), yaw: -1.6 },
    { behavior: 'wander', pos: new THREE.Vector3(14.5, 0.9, -2.5), yaw: -1.4 },
    { behavior: 'wander', pos: new THREE.Vector3(-13.0, 0.9, 11.5), yaw: 0.8 },
  ];
}

// ---------------------------------------------------------------------------
// Public Map Builder Dispatcher
// ---------------------------------------------------------------------------

const MAP_BUILDERS = {
  arena: buildArenaMap,
  city: buildCityMap,
  bridge: buildBridgeMap,
  house: buildHouseMap,
  river: buildRiverMap,
};

export function buildMap(world, mapId = 'arena') {
  const builder = MAP_BUILDERS[mapId] || MAP_BUILDERS.arena;
  builder(world);
}
