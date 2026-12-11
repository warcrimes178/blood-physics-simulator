import * as THREE from 'three';

const GRAVITY = 9.81;
const MAX_DROPLETS = 2600;
const MAX_MIST = 350;
const MAX_GIBS = 500;
const MAX_BONES = 260;
const MAX_ORGANS = 200;
const MAX_INTESTINES = 160;
const MAX_DECALS = 9000;
const MAX_POOLS = 95;
const MAX_DRIPS = 1600;
const POOL_CANVAS_SIZE = 192;
const POOL_WORLD_SIZE = 3.2;

function deformGoreGeometry(geo, seed, amp = 0.28, pinchY = 1.0, lobeFreq = 2.0) {
  const rng = makeRng(seed);
  const pos = geo.attributes.position;
  const p1 = rng() * 6.28;
  const p2 = rng() * 6.28;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i) * pinchY;
    const z = pos.getZ(i);
    const n =
      1 +
      Math.sin(x * 38 * lobeFreq + p1) * amp * 0.55 +
      Math.cos(y * 34 + z * 29 + p2) * amp * 0.45 +
      (rng() - 0.5) * amp * 0.45;
    pos.setXYZ(i, x * n, y * n, z * n);
  }
  geo.computeVertexNormals();
  return geo;
}

// Deterministic Mulberry32 PRNG so each procedural decal variant has a unique organic silhouette
function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function drawIrregularBlob(ctx, cx, cy, baseRadius, lobes, rng, fillStyle, wobble = 0.24) {
  const steps = Math.max(48, lobes * 10);
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const p3 = rng() * Math.PI * 2;
  const f1 = 2 + Math.floor(rng() * 3);
  const f2 = f1 + 2 + Math.floor(rng() * 3);
  const f3 = f2 + 3 + Math.floor(rng() * 4);

  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const n =
      Math.sin(a * f1 + p1) * (wobble * 0.52) +
      Math.cos(a * f2 + p2) * (wobble * 0.32) +
      Math.sin(a * f3 + p3) * (wobble * 0.16);
    const r = baseRadius * (1 + n);
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawSatelliteMist(ctx, cx, cy, minDist, maxDist, count, rng, angleCenter = null, angleSpread = Math.PI * 2) {
  for (let i = 0; i < count; i++) {
    const a =
      angleCenter !== null
        ? angleCenter + (rng() - 0.5) * angleSpread
        : rng() * Math.PI * 2;
    const dist = minDist + Math.pow(rng(), 0.78) * (maxDist - minDist);
    const rx = 1.6 + Math.pow(rng(), 1.6) * 11;
    const stretch = 1.15 + rng() * 1.9;
    const ry = rx * stretch;
    const red = 62 + Math.floor(rng() * 72);
    const alpha = 0.45 + rng() * 0.5;

    ctx.save();
    ctx.translate(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist);
    ctx.rotate(a + (rng() - 0.5) * 0.25);

    // Subtle dark center + translucent rim
    ctx.fillStyle = `rgba(${red}, 3, 9, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, ry, rx, 0, 0, Math.PI * 2);
    ctx.fill();

    if (rx > 4) {
      ctx.fillStyle = `rgba(${Math.max(36, red - 34)}, 1, 5, ${alpha * 0.65})`;
      ctx.beginPath();
      ctx.ellipse(-ry * 0.12, 0, ry * 0.52, rx * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function createPoolTexture(seed, style = 0) {
  const rng = makeRng(seed);
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  const makeGrad = (gx, gy, rInner, rOuter, coreAlpha = 0.98) => {
    const g = ctx.createRadialGradient(gx, gy, rInner, gx, gy, rOuter);
    g.addColorStop(0, `rgba(48, 2, 6, ${coreAlpha})`);
    g.addColorStop(0.55, 'rgba(116, 4, 11, 0.94)');
    g.addColorStop(0.86, 'rgba(92, 3, 9, 0.76)');
    g.addColorStop(1, 'rgba(54, 1, 5, 0)');
    return g;
  };

  if (style === 0) {
    // 0: Multi-lobed puddle with off-center dark clotted core
    drawIrregularBlob(ctx, cx, cy, 198, 12, rng, makeGrad(cx, cy, 35, 226), 0.23);
    drawIrregularBlob(ctx, cx + (rng() - 0.5) * 32, cy + (rng() - 0.5) * 32, 128, 9, rng, makeGrad(cx, cy, 8, 145), 0.25);
    drawSatelliteMist(ctx, cx, cy, 175, 232, 14, rng);
  } else if (style === 1) {
    // 1: Asymmetric elongated puddle with creeping liquid tendrils
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1.25, 0.8);
    drawIrregularBlob(ctx, 0, 0, 165, 10, rng, makeGrad(0, 0, 20, 188), 0.25);
    ctx.restore();
    const tendrils = 4;
    for (let i = 0; i < tendrils; i++) {
      const a = rng() * Math.PI * 2;
      const len = 85 + rng() * 95;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillStyle = 'rgba(98, 4, 10, 0.88)';
      ctx.beginPath();
      ctx.ellipse(len * 0.72, (rng() - 0.5) * 18, len * 0.45, 16 + rng() * 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawSatelliteMist(ctx, cx, cy, 160, 238, 18, rng);
  } else if (style === 2) {
    // 2: Dual-core coalescing figure-8 puddle
    const dx = 42 + rng() * 22;
    const dy = (rng() - 0.5) * 40;
    drawIrregularBlob(ctx, cx - dx, cy - dy, 138, 10, rng, makeGrad(cx - dx, cy - dy, 16, 155), 0.22);
    drawIrregularBlob(ctx, cx + dx, cy + dy, 125, 10, rng, makeGrad(cx + dx, cy + dy, 16, 145), 0.24);
    drawIrregularBlob(ctx, cx, cy, 92, 8, rng, 'rgba(62, 2, 7, 0.92)', 0.2);
  } else if (style === 3) {
    // 3: Wide glossy puddle with scattered micro-droplet satellite beads
    drawIrregularBlob(ctx, cx, cy, 162, 11, rng, makeGrad(cx, cy, 24, 182), 0.24);
    drawSatelliteMist(ctx, cx, cy, 138, 242, 42, rng);
  } else if (style === 4) {
    // 4: Jagged irregular concrete-seep puddle
    drawIrregularBlob(ctx, cx, cy, 185, 18, rng, makeGrad(cx, cy, 30, 212), 0.34);
    drawIrregularBlob(ctx, cx + 10, cy - 8, 118, 14, rng, 'rgba(42, 1, 5, 0.88)', 0.3);
    drawSatelliteMist(ctx, cx, cy, 168, 235, 20, rng);
  } else if (style === 5) {
    // 5: Sweeping teardrop/oval puddle with heavy head and thin wet tail
    ctx.save();
    ctx.translate(cx - 24, cy);
    ctx.scale(1.32, 0.86);
    drawIrregularBlob(ctx, 0, 0, 146, 10, rng, makeGrad(0, 0, 18, 165), 0.2);
    ctx.restore();
    drawIrregularBlob(ctx, cx + 82, cy + (rng() - 0.5) * 24, 72, 8, rng, 'rgba(105, 4, 10, 0.84)', 0.24);
    drawSatelliteMist(ctx, cx + 40, cy, 90, 225, 22, rng, 0, 1.4);
  } else if (style === 6) {
    // 6: Star-creeping branched puddle with 5 uneven slow-spreading arms
    drawIrregularBlob(ctx, cx, cy, 128, 9, rng, makeGrad(cx, cy, 18, 148), 0.22);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + (rng() - 0.5) * 0.45;
      const dist = 82 + rng() * 68;
      drawIrregularBlob(
        ctx,
        cx + Math.cos(a) * dist,
        cy + Math.sin(a) * dist,
        48 + rng() * 34,
        8,
        rng,
        'rgba(96, 4, 10, 0.86)',
        0.26
      );
    }
  } else {
    // 7: Compact dense oxblood core with wide translucent crimson meniscus
    const outer = ctx.createRadialGradient(cx, cy, 20, cx, cy, 235);
    outer.addColorStop(0, 'rgba(42, 1, 5, 0.99)');
    outer.addColorStop(0.42, 'rgba(98, 4, 10, 0.95)');
    outer.addColorStop(0.82, 'rgba(132, 6, 13, 0.62)');
    outer.addColorStop(1, 'rgba(90, 3, 8, 0)');
    drawIrregularBlob(ctx, cx, cy, 210, 13, rng, outer, 0.21);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createFloorSplatterTexture(style, seed) {
  const rng = makeRng(seed);
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  if (style === 0) {
    // Style 0: Heavy irregular drop with non-periodic scalloped spines + 50 radiating teardrops
    const outerGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 140);
    outerGrad.addColorStop(0, 'rgba(54, 2, 6, 0.98)');
    outerGrad.addColorStop(0.5, 'rgba(118, 5, 12, 0.94)');
    outerGrad.addColorStop(0.85, 'rgba(138, 8, 15, 0.76)');
    outerGrad.addColorStop(1, 'rgba(95, 3, 9, 0)');
    drawIrregularBlob(ctx, cx, cy, 98, 12, rng, outerGrad, 0.22);

    const spineCount = 18 + Math.floor(rng() * 9);
    for (let i = 0; i < spineCount; i++) {
      const a = (i / spineCount) * Math.PI * 2 + (rng() - 0.5) * 0.22;
      const len = 68 + rng() * 88;
      const w = 4 + rng() * 9;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      const sg = ctx.createLinearGradient(35, 0, len + 40, 0);
      sg.addColorStop(0, 'rgba(96, 4, 10, 0.92)');
      sg.addColorStop(0.75, 'rgba(132, 7, 14, 0.75)');
      sg.addColorStop(1, 'rgba(110, 4, 10, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(35, -w * 0.5);
      ctx.quadraticCurveTo(35 + len * 0.55, -w * 0.28, 35 + len, 0);
      ctx.quadraticCurveTo(35 + len * 0.55, w * 0.28, 35, w * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawIrregularBlob(ctx, cx, cy, 52, 8, rng, 'rgba(52, 2, 6, 0.88)', 0.18);
    drawSatelliteMist(ctx, cx, cy, 95, 240, 52, rng);
  } else if (style === 1) {
    // Style 1: Cluster of 6-9 overlapping uneven blood drops with dark cores
    const dropCount = 6 + Math.floor(rng() * 4);
    for (let i = 0; i < dropCount; i++) {
      const a = rng() * Math.PI * 2;
      const d = i === 0 ? rng() * 18 : 26 + rng() * 95;
      const dx = cx + Math.cos(a) * d;
      const dy = cy + Math.sin(a) * d;
      const r = (i === 0 ? 52 : 20 + rng() * 38);

      const g = ctx.createRadialGradient(dx, dy, 2, dx, dy, r * 1.25);
      g.addColorStop(0, 'rgba(52, 2, 6, 0.96)');
      g.addColorStop(0.65, 'rgba(126, 6, 13, 0.9)');
      g.addColorStop(1, 'rgba(115, 5, 11, 0)');
      drawIrregularBlob(ctx, dx, dy, r, 8, rng, g, 0.24);
    }
    drawSatelliteMist(ctx, cx, cy, 85, 232, 42, rng);
  } else if (style === 2) {
    // Style 2: Violent high-velocity torn burst with long fingers + dense micro-spray
    const coreGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 115);
    coreGrad.addColorStop(0, 'rgba(46, 2, 5, 0.98)');
    coreGrad.addColorStop(0.55, 'rgba(118, 5, 11, 0.92)');
    coreGrad.addColorStop(1, 'rgba(130, 7, 14, 0)');
    drawIrregularBlob(ctx, cx, cy, 84, 15, rng, coreGrad, 0.34);

    // Long asymmetric torn splatter fingers
    const fingers = 14 + Math.floor(rng() * 6);
    for (let i = 0; i < fingers; i++) {
      const a = (i / fingers) * Math.PI * 2 + (rng() - 0.5) * 0.28;
      const dist = 65 + rng() * 135;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillStyle = `rgba(${88 + Math.floor(rng() * 48)}, 4, 10, ${0.72 + rng() * 0.25})`;
      ctx.beginPath();
      ctx.ellipse(dist * 0.58, (rng() - 0.5) * 10, dist * 0.45, 3 + rng() * 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawSatelliteMist(ctx, cx, cy, 70, 244, 68, rng);
  } else if (style === 3) {
    // Style 3: Oblique glancing splash along +X with forward cast-off droplets
    const originX = cx - 80;
    const g = ctx.createRadialGradient(originX, cy, 6, originX + 35, cy, 110);
    g.addColorStop(0, 'rgba(52, 2, 6, 0.98)');
    g.addColorStop(0.6, 'rgba(128, 6, 13, 0.9)');
    g.addColorStop(1, 'rgba(110, 4, 10, 0)');
    ctx.save();
    ctx.translate(originX + 24, cy);
    ctx.scale(1.65, 0.85);
    drawIrregularBlob(ctx, 0, 0, 56, 10, rng, g, 0.25);
    ctx.restore();

    drawSatelliteMist(ctx, originX, cy, 55, 295, 54, rng, 0, 1.05);
  } else if (style === 4) {
    // Style 4: Fine arterial mist constellation (no single big blob)
    drawSatelliteMist(ctx, cx, cy, 10, 228, 64, rng);
    for (let i = 0; i < 18; i++) {
      const a = rng() * Math.PI * 2;
      const d = rng() * 145;
      const r = 6 + rng() * 16;
      drawIrregularBlob(
        ctx,
        cx + Math.cos(a) * d,
        cy + Math.sin(a) * d,
        r,
        7,
        rng,
        `rgba(${74 + Math.floor(rng() * 58)}, 3, 9, ${0.65 + rng() * 0.3})`,
        0.26
      );
    }
  } else {
    // Style 5: Thick multi-blob glossy splash with dark clotted core
    const blobs = 3 + Math.floor(rng() * 2);
    for (let i = 0; i < blobs; i++) {
      const ox = cx + (rng() - 0.5) * 90;
      const oy = cy + (rng() - 0.5) * 90;
      const r = 46 + rng() * 44;
      const grad = ctx.createRadialGradient(ox, oy, 4, ox, oy, r * 1.15);
      grad.addColorStop(0, 'rgba(48, 2, 5, 0.98)');
      grad.addColorStop(0.62, 'rgba(122, 6, 13, 0.92)');
      grad.addColorStop(0.9, 'rgba(145, 9, 16, 0.68)');
      grad.addColorStop(1, 'rgba(90, 3, 8, 0)');
      drawIrregularBlob(ctx, ox, oy, r, 10, rng, grad, 0.22);
    }
    drawSatelliteMist(ctx, cx, cy, 90, 234, 38, rng);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createStreakTexture(seed) {
  const rng = makeRng(seed);
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  const originX = 110;
  const cy = size / 2;

  // Dense directional impact smear head
  ctx.save();
  ctx.translate(originX + 20, cy);
  ctx.scale(1.4, 0.9);
  const headGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, 68);
  headGrad.addColorStop(0, 'rgba(54, 2, 6, 0.96)');
  headGrad.addColorStop(0.65, 'rgba(128, 6, 13, 0.88)');
  headGrad.addColorStop(1, 'rgba(110, 4, 10, 0)');
  drawIrregularBlob(ctx, 0, 0, 56, 9, rng, headGrad, 0.25);
  ctx.restore();

  // Fan of elongated cast-off streaks spraying along +X
  for (let i = 0; i < 36; i++) {
    const t = Math.pow(rng(), 0.72);
    const fanAngle = (rng() - 0.5) * 0.95;
    const dist = 25 + t * 345;
    const x = originX + Math.cos(fanAngle) * dist;
    const y = cy + Math.sin(fanAngle) * dist * (0.55 + t * 0.45);
    const len = (14 + rng() * 52) * (1 - t * 0.45);
    const wid = 2.5 + rng() * 11 * (1 - t * 0.55);
    const red = 68 + Math.floor(rng() * 68);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(fanAngle * 0.85);
    ctx.fillStyle = `rgba(${red}, 4, 10, ${0.58 + rng() * 0.36})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawSatelliteMist(ctx, originX, cy, 90, 385, 42, rng, 0, 0.95);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createSmearTexture(seed) {
  const rng = makeRng(seed);
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  const cy = size / 2;

  const bands = 9 + Math.floor(rng() * 5);
  for (let i = 0; i < bands; i++) {
    const yOff = (rng() - 0.5) * 185;
    const xStart = 28 + rng() * 65;
    const xEnd = size - 28 - rng() * 65;
    const thickness = 5 + rng() * 18;

    const grad = ctx.createLinearGradient(xStart, cy + yOff, xEnd, cy + yOff);
    grad.addColorStop(0, 'rgba(95, 4, 10, 0)');
    grad.addColorStop(0.18, `rgba(${72 + Math.floor(rng() * 48)}, 3, 9, ${0.65 + rng() * 0.28})`);
    grad.addColorStop(0.55, `rgba(${60 + Math.floor(rng() * 42)}, 2, 7, ${0.72 + rng() * 0.24})`);
    grad.addColorStop(0.84, 'rgba(110, 5, 11, 0.48)');
    grad.addColorStop(1, 'rgba(85, 3, 8, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(xStart, cy + yOff);
    const midX = (xStart + xEnd) * 0.5;
    const curve = (rng() - 0.5) * 26;
    ctx.quadraticCurveTo(midX, cy + yOff - thickness + curve, xEnd, cy + yOff);
    ctx.quadraticCurveTo(midX, cy + yOff + thickness + curve, xStart, cy + yOff);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createDripTexture(seed) {
  const rng = makeRng(seed);
  const w = 128;
  const h = 512;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w / 2;

  const phase1 = rng() * Math.PI * 2;
  const phase2 = rng() * Math.PI * 2;
  const amp1 = 4 + rng() * 6;
  const amp2 = 2 + rng() * 3.5;

  const centerAtY = (y) => {
    const t = y / h;
    return cx + Math.sin(t * 9.5 + phase1) * amp1 * Math.sin(t * Math.PI) + Math.cos(t * 19 + phase2) * amp2;
  };

  // Vertical sinuous rivulet body (thick near origin top, tapering thin, swelling into bulbous droplet at bottom)
  const samples = 64;
  const leftPts = [];
  const rightPts = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const y = t * 476;
    const x = centerAtY(y);
    let halfW;
    if (t < 0.12) {
      halfW = THREE.MathUtils.lerp(22, 8.5, t / 0.12);
    } else if (t < 0.88) {
      const midT = (t - 0.12) / 0.76;
      halfW = 7.5 - Math.sin(midT * Math.PI) * 2.8 + Math.sin(t * 28 + phase1) * 1.4;
    } else {
      const tipT = (t - 0.88) / 0.12;
      halfW = THREE.MathUtils.lerp(7.5, 16.5, tipT);
    }
    leftPts.push([x - halfW, y]);
    rightPts.push([x + halfW, y]);
  }

  const endX = centerAtY(476);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(105, 5, 11, 0.88)');
  grad.addColorStop(0.5, 'rgba(118, 5, 12, 0.94)');
  grad.addColorStop(0.9, 'rgba(72, 2, 7, 0.98)');
  grad.addColorStop(1, 'rgba(46, 1, 5, 0.98)');

  // Outer translucent wet trail
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(leftPts[0][0], 0);
  for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  ctx.quadraticCurveTo(endX, 510, rightPts[rightPts.length - 1][0], rightPts[rightPts.length - 1][1]);
  for (let i = rightPts.length - 2; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  ctx.closePath();
  ctx.fill();

  // Darker clotted inner core inside the vertical stream & bead
  ctx.strokeStyle = 'rgba(54, 2, 6, 0.72)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const y = (i / 40) * 475;
    const x = centerAtY(y);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Glossy bulbous gravity bead at bottom tip
  const beadGrad = ctx.createRadialGradient(endX - 3, 478, 2, endX, 482, 21);
  beadGrad.addColorStop(0, 'rgba(148, 10, 18, 0.98)');
  beadGrad.addColorStop(0.55, 'rgba(66, 2, 7, 0.98)');
  beadGrad.addColorStop(1, 'rgba(42, 1, 4, 0)');
  ctx.fillStyle = beadGrad;
  ctx.beginPath();
  ctx.ellipse(endX, 480, 17, 23, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny wet specular catchlight on the hanging bead
  ctx.fillStyle = 'rgba(255, 195, 195, 0.38)';
  ctx.beginPath();
  ctx.ellipse(endX - 5, 475, 2.5, 5, -0.25, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function clipPoly2D(verts, axis, limit, keepGreater) {
  if (verts.length < 3) return [];
  const out = [];
  const inside = (pt) => (keepGreater ? pt[axis] >= limit : pt[axis] <= limit);
  for (let i = 0; i < verts.length; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % verts.length];
    const aIn = inside(a);
    const bIn = inside(b);
    if (aIn && bIn) {
      out.push(b);
    } else if (aIn && !bIn) {
      const denom = b[axis] - a[axis];
      const t = Math.abs(denom) > 1e-8 ? (limit - a[axis]) / denom : 0;
      out.push({
        u: a.u + (b.u - a.u) * t,
        v: a.v + (b.v - a.v) * t,
        uvX: a.uvX + (b.uvX - a.uvX) * t,
        uvY: a.uvY + (b.uvY - a.uvY) * t,
      });
    } else if (!aIn && bIn) {
      const denom = b[axis] - a[axis];
      const t = Math.abs(denom) > 1e-8 ? (limit - a[axis]) / denom : 0;
      out.push({
        u: a.u + (b.u - a.u) * t,
        v: a.v + (b.v - a.v) * t,
        uvX: a.uvX + (b.uvX - a.uvX) * t,
        uvY: a.uvY + (b.uvY - a.uvY) * t,
      });
      out.push(b);
    }
  }
  return out;
}

export class BloodSystem {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;

    this._tmpObj = new THREE.Object3D();
    this._tmpVec = new THREE.Vector3();
    this._tmpUp = new THREE.Vector3(0, 1, 0);
    this._tmpQuat = new THREE.Quaternion();
    this._invQuat = new THREE.Quaternion();
    this._tmpLocal = new THREE.Vector3();
    this._tmpColor = new THREE.Color();
    this._tmpWallNormal = new THREE.Vector3();
    this._tmpWallUp = new THREE.Vector3();
    this._tmpRight = new THREE.Vector3();
    this._tmpMat4 = new THREE.Matrix4();
    this._tmpStart = new THREE.Vector3();
    this._zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

    // 1. 3D Liquid Blood Droplets (velocity-stretched glossy crimson spheres)
    const dropGeo = new THREE.SphereGeometry(0.036, 6, 5);
    const dropMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.1,
      metalness: 0.08,
      emissive: 0x1e0103,
      emissiveIntensity: 0.45,
    });
    this.dropletMat = dropMat;
    this.dropletMesh = new THREE.InstancedMesh(dropGeo, dropMat, MAX_DROPLETS);
    this.dropletMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.dropletMesh.frustumCulled = false;
    this.scene.add(this.dropletMesh);
    this.bloodScale = 1.0;

    this.droplets = [];
    for (let i = 0; i < MAX_DROPLETS; i++) {
      this.droplets.push({
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        size: 1,
        age: 0,
        maxAge: 2.2,
        arterial: false,
        isSecondary: false,
        feedsPool: false,
        poolAmount: 0.032,
        isRunoff: false,
      });
      this.dropletMesh.setMatrixAt(i, this._zeroMatrix);
      this.dropletMesh.setColorAt(i, new THREE.Color(0x9a0610));
    }
    this.dropletCursor = 0;
    this.activeDropletCount = 0;

    // 2. Aerosol Blood Mist Puffs
    const mistGeo = new THREE.IcosahedronGeometry(0.18, 1);
    const mistMat = new THREE.MeshBasicMaterial({
      color: 0x9e0812,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    this.mistMesh = new THREE.InstancedMesh(mistGeo, mistMat, MAX_MIST);
    this.mistMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mistMesh.frustumCulled = false;
    this.scene.add(this.mistMesh);

    this.mists = [];
    for (let i = 0; i < MAX_MIST; i++) {
      this.mists.push({
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        scale: 0.3,
        age: 0,
        maxAge: 0.65,
      });
      this.mistMesh.setMatrixAt(i, this._zeroMatrix);
    }
    this.mistCursor = 0;

    // 3. Multi-Part 3D Visceral Gore Pools (Flesh Chunks, Bone Shards, Organs, Intestine Coils)
    const createGorePool = (geo, mat, maxCount, defaultHex) => {
      const mesh = new THREE.InstancedMesh(geo, mat, maxCount);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      const items = [];
      for (let i = 0; i < maxCount; i++) {
        items.push({
          active: false,
          x: 0, y: 0, z: 0,
          vx: 0, vy: 0, vz: 0,
          rx: 0, ry: 0, rz: 0,
          vrx: 0, vry: 0, vrz: 0,
          sx: 1, sy: 1, sz: 1,
          age: 0,
          maxAge: 85,
          resting: false,
          smearTimer: 0,
          bleedTimer: 0,
          canSeep: false,
        });
        mesh.setMatrixAt(i, this._zeroMatrix);
        mesh.setColorAt(i, new THREE.Color(defaultHex));
      }
      return { mesh, items };
    };

    const fleshGeo = deformGoreGeometry(new THREE.IcosahedronGeometry(0.052, 1), 1337, 0.34, 0.88, 1.4);
    const fleshMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.08,
    });
    const fleshPool = createGorePool(fleshGeo, fleshMat, MAX_GIBS, 0x7c0a12);
    this.gibMesh = fleshPool.mesh;
    this.gibs = fleshPool.items;
    this.gibCursor = 0;

    const boneGeo = deformGoreGeometry(new THREE.CylinderGeometry(0.012, 0.022, 0.13, 6, 2), 2441, 0.28, 1.0, 1.8);
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.04,
    });
    const bonePool = createGorePool(boneGeo, boneMat, MAX_BONES, 0xd8ccb8);
    this.boneMesh = bonePool.mesh;
    this.bones = bonePool.items;
    this.boneCursor = 0;

    const organGeo = deformGoreGeometry(new THREE.SphereGeometry(0.068, 8, 7), 3559, 0.32, 0.72, 1.9);
    const organMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.16,
      metalness: 0.12,
      emissive: 0x0e0002,
      emissiveIntensity: 0.18,
    });
    const organPool = createGorePool(organGeo, organMat, MAX_ORGANS, 0x5c0810);
    this.organMesh = organPool.mesh;
    this.organs = organPool.items;
    this.organCursor = 0;

    const gutGeo = new THREE.TorusGeometry(0.068, 0.022, 6, 12, Math.PI * 1.45);
    const gutMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.12,
      emissive: 0x100204,
      emissiveIntensity: 0.15,
    });
    const gutPool = createGorePool(gutGeo, gutMat, MAX_INTESTINES, 0x9b3b44);
    this.intestineMesh = gutPool.mesh;
    this.intestines = gutPool.items;
    this.intestineCursor = 0;

    // 4. High-Resolution Forensic Surface Blood Decals & Expanding Glossy Pools
    this.poolTextures = [
      createPoolTexture(101, 0),
      createPoolTexture(202, 1),
      createPoolTexture(303, 2),
      createPoolTexture(404, 3),
      createPoolTexture(505, 4),
      createPoolTexture(606, 5),
      createPoolTexture(707, 6),
      createPoolTexture(808, 7),
    ];
    this.textures = this.poolTextures;

    this.floorTextures = [
      createFloorSplatterTexture(0, 1101),
      createFloorSplatterTexture(1, 2203),
      createFloorSplatterTexture(2, 3307),
      createFloorSplatterTexture(3, 4409),
      createFloorSplatterTexture(4, 5511),
      createFloorSplatterTexture(5, 6613),
    ];

    this.streakTextures = [
      createStreakTexture(7701),
      createStreakTexture(7702),
      createStreakTexture(7703),
    ];

    this.smearTextures = [
      createSmearTexture(8801),
      createSmearTexture(8802),
    ];

    this.dripTextures = [
      createDripTexture(9901),
      createDripTexture(9902),
      createDripTexture(9903),
    ];

    this.decalGroup = new THREE.Group();
    this.scene.add(this.decalGroup);

    this.decalGeo = new THREE.PlaneGeometry(1, 1);
    // Pivot at top edge (y = 0) so scaling Y extends strictly downward along the wall
    this.dripGeo = new THREE.PlaneGeometry(1, 1);
    this.dripGeo.translate(0, -0.5, 0);

    const makeDecalMat = (map, factor = -3, roughness = 0.08, metalness = 0.16) =>
      new THREE.MeshStandardMaterial({
        map,
        transparent: true,
        opacity: 0.96,
        roughness,
        metalness,
        emissive: 0x100002,
        emissiveIntensity: 0.3,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: factor,
        polygonOffsetUnits: factor,
      });

    this.poolMaterials = this.poolTextures.map((m) => makeDecalMat(m, -3, 0.07, 0.18));
    this.floorMaterials = this.floorTextures.map((m) => makeDecalMat(m, -3, 0.09, 0.16));
    this.streakMaterials = this.streakTextures.map((m) => makeDecalMat(m, -3, 0.1, 0.14));
    this.smearMaterials = this.smearTextures.map((m) => makeDecalMat(m, -3, 0.11, 0.12));
    this.dripMaterials = this.dripTextures.map((m) => makeDecalMat(m, -4, 0.07, 0.18));

    this.decals = [];
    this.decalCursor = 0;
    this.decalZLayer = 0;

    // 5. Wall Blood Drips
    this.drips = [];
    this.dripCursor = 0;

    // Expanding pools linked to bleeding ragdolls & dripping walls
    this.pools = [];
  }

  _spawnGoreItem(pool, cursorKey, mesh, origin, baseDir, cfg) {
    const idx = this[cursorKey];
    this[cursorKey] = (idx + 1) % pool.length;
    const g = pool[idx];

    const spread = cfg.spread ?? 0.9;
    const spd = (cfg.speed ?? 6.0) * (0.38 + Math.random() * 0.85);
    g.active = true;
    g.resting = false;
    g.x = origin.x + (Math.random() - 0.5) * 0.14;
    g.y = origin.y + (Math.random() - 0.5) * 0.14;
    g.z = origin.z + (Math.random() - 0.5) * 0.14;
    g.vx = (baseDir.x + (Math.random() - 0.5) * spread * 1.6) * spd;
    g.vy = (baseDir.y + 0.25 + Math.random() * 0.65) * spd;
    g.vz = (baseDir.z + (Math.random() - 0.5) * spread * 1.6) * spd;
    g.rx = Math.random() * 6.28;
    g.ry = Math.random() * 6.28;
    g.rz = Math.random() * 6.28;
    g.vrx = (Math.random() - 0.5) * 14;
    g.vry = (Math.random() - 0.5) * 14;
    g.vrz = (Math.random() - 0.5) * 14;
    g.sx = cfg.sx ?? (0.7 + Math.random() * 0.7);
    g.sy = cfg.sy ?? (0.7 + Math.random() * 0.7);
    g.sz = cfg.sz ?? (0.7 + Math.random() * 0.7);
    g.age = 0;
    g.maxAge = 360 + Math.random() * 180;
    g.smearTimer = 0.04;
    g.bleedTimer = cfg.canSeep ? 2.6 + Math.random() * 1.8 : 0;
    g.canSeep = Boolean(cfg.canSeep);
    g._matrixSettled = false;

    mesh.setColorAt(idx, cfg.color);
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  setRaytracing(enabled, intensity = 1.0) {
    const envMult = enabled ? 2.2 * intensity : 1.0;
    const applyGroup = (mats, baseRough) => {
      for (let i = 0; i < mats.length; i++) {
        mats[i].envMapIntensity = envMult;
        mats[i].roughness = enabled ? 0.04 : baseRough;
        mats[i].needsUpdate = true;
      }
    };
    applyGroup(this.poolMaterials, 0.07);
    applyGroup(this.floorMaterials, 0.09);
    applyGroup(this.streakMaterials, 0.1);
    applyGroup(this.smearMaterials, 0.11);
    applyGroup(this.dripMaterials, 0.07);
    if (this.dropletMat) {
      this.dropletMat.envMapIntensity = envMult;
      this.dropletMat.roughness = enabled ? 0.03 : 0.1;
      this.dropletMat.needsUpdate = true;
    }
    for (let i = 0; i < this.pools.length; i++) {
      const m = this.pools[i]?.mesh?.material;
      if (m) {
        m.envMapIntensity = envMult;
        m.roughness = enabled ? 0.03 : 0.06;
        m.needsUpdate = true;
      }
    }
  }

  /**
   * Spawn specialized anatomical 3D gore chunks (meat, skull/rib bones, brain/organs, intestines)
   */
  spawnGore(origin, dir, options = {}) {
    if (this.bloodScale <= 0) return;
    const type = options.type ?? 'general';
    const count = Math.max(1, Math.round((options.count ?? 10) * this.bloodScale));
    const speed = options.speed ?? 6.5;
    const spread = options.spread ?? 0.9;
    const baseDir = dir ? dir.clone().normalize() : new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < count; i++) {
      const r = Math.random();

      if (type === 'headshot') {
        if (r < 0.42) {
          this._tmpColor.setRGB(0.68 + Math.random() * 0.12, 0.32 + Math.random() * 0.12, 0.36 + Math.random() * 0.1);
          this._spawnGoreItem(this.organs, 'organCursor', this.organMesh, origin, baseDir, {
            speed,
            spread,
            sx: 0.7 + Math.random() * 0.55,
            sy: 0.55 + Math.random() * 0.4,
            sz: 0.7 + Math.random() * 0.55,
            color: this._tmpColor,
            canSeep: true,
          });
        } else if (r < 0.78) {
          this._tmpColor.setRGB(0.78 + Math.random() * 0.1, 0.66 + Math.random() * 0.12, 0.62 + Math.random() * 0.12);
          this._spawnGoreItem(this.bones, 'boneCursor', this.boneMesh, origin, baseDir, {
            speed: speed * 1.15,
            spread,
            sx: 1.1 + Math.random() * 0.5,
            sy: 0.55 + Math.random() * 0.45,
            sz: 0.4 + Math.random() * 0.3,
            color: this._tmpColor,
          });
        } else {
          this._tmpColor.setRGB(0.46 + Math.random() * 0.2, 0.03, 0.05);
          this._spawnGoreItem(this.gibs, 'gibCursor', this.gibMesh, origin, baseDir, {
            speed,
            spread,
            sx: 0.7 + Math.random() * 0.65,
            sy: 0.5 + Math.random() * 0.5,
            sz: 0.6 + Math.random() * 0.6,
            color: this._tmpColor,
            canSeep: true,
          });
        }
      } else if (type === 'chest') {
        if (r < 0.36) {
          this._tmpColor.setRGB(0.8 + Math.random() * 0.1, 0.72 + Math.random() * 0.1, 0.64 + Math.random() * 0.1);
          this._spawnGoreItem(this.bones, 'boneCursor', this.boneMesh, origin, baseDir, {
            speed: speed * 1.05,
            spread,
            sx: 0.8 + Math.random() * 0.4,
            sy: 1.0 + Math.random() * 0.6,
            sz: 0.5 + Math.random() * 0.3,
            color: this._tmpColor,
          });
        } else if (r < 0.72) {
          this._tmpColor.setRGB(0.38 + Math.random() * 0.16, 0.04 + Math.random() * 0.05, 0.07 + Math.random() * 0.05);
          this._spawnGoreItem(this.organs, 'organCursor', this.organMesh, origin, baseDir, {
            speed,
            spread,
            sx: 0.8 + Math.random() * 0.6,
            sy: 0.65 + Math.random() * 0.45,
            sz: 0.75 + Math.random() * 0.55,
            color: this._tmpColor,
            canSeep: true,
          });
        } else {
          this._tmpColor.setRGB(0.48 + Math.random() * 0.22, 0.03, 0.05);
          this._spawnGoreItem(this.gibs, 'gibCursor', this.gibMesh, origin, baseDir, {
            speed,
            spread,
            sx: 0.8 + Math.random() * 0.7,
            sy: 0.6 + Math.random() * 0.5,
            sz: 0.7 + Math.random() * 0.6,
            color: this._tmpColor,
            canSeep: true,
          });
        }
      } else if (type === 'gut') {
        if (r < 0.46) {
          this._tmpColor.setRGB(0.62 + Math.random() * 0.14, 0.22 + Math.random() * 0.09, 0.25 + Math.random() * 0.08);
          this._spawnGoreItem(this.intestines, 'intestineCursor', this.intestineMesh, origin, baseDir, {
            speed: speed * 0.9,
            spread,
            sx: 0.85 + Math.random() * 0.7,
            sy: 0.8 + Math.random() * 0.65,
            sz: 0.7 + Math.random() * 0.55,
            color: this._tmpColor,
            canSeep: true,
          });
        } else if (r < 0.76) {
          this._tmpColor.setRGB(0.34 + Math.random() * 0.12, 0.03 + Math.random() * 0.04, 0.06 + Math.random() * 0.04);
          this._spawnGoreItem(this.organs, 'organCursor', this.organMesh, origin, baseDir, {
            speed,
            spread,
            sx: 0.85 + Math.random() * 0.65,
            sy: 0.6 + Math.random() * 0.45,
            sz: 0.8 + Math.random() * 0.6,
            color: this._tmpColor,
            canSeep: true,
          });
        } else {
          this._tmpColor.setRGB(0.45 + Math.random() * 0.2, 0.03, 0.05);
          this._spawnGoreItem(this.gibs, 'gibCursor', this.gibMesh, origin, baseDir, {
            speed,
            spread,
            sx: 0.8 + Math.random() * 0.8,
            sy: 0.6 + Math.random() * 0.6,
            sz: 0.7 + Math.random() * 0.6,
            color: this._tmpColor,
            canSeep: true,
          });
        }
      } else if (type === 'sever') {
        if (r < 0.45) {
          this._tmpColor.setRGB(0.46 + Math.random() * 0.22, 0.03, 0.05);
          this._spawnGoreItem(this.gibs, 'gibCursor', this.gibMesh, origin, baseDir, {
            speed,
            spread,
            sx: 0.75 + Math.random() * 0.85,
            sy: 0.6 + Math.random() * 0.6,
            sz: 0.7 + Math.random() * 0.7,
            color: this._tmpColor,
            canSeep: true,
          });
        } else if (r < 0.84) {
          this._tmpColor.setRGB(0.82 + Math.random() * 0.08, 0.75 + Math.random() * 0.09, 0.68 + Math.random() * 0.09);
          this._spawnGoreItem(this.bones, 'boneCursor', this.boneMesh, origin, baseDir, {
            speed: speed * 1.1,
            spread,
            sx: 0.9 + Math.random() * 0.5,
            sy: 1.0 + Math.random() * 0.7,
            sz: 0.9 + Math.random() * 0.5,
            color: this._tmpColor,
          });
        } else {
          this._tmpColor.setRGB(0.58 + Math.random() * 0.14, 0.14 + Math.random() * 0.08, 0.18 + Math.random() * 0.08);
          this._spawnGoreItem(this.intestines, 'intestineCursor', this.intestineMesh, origin, baseDir, {
            speed: speed * 0.9,
            spread,
            sx: 0.75 + Math.random() * 0.5,
            sy: 0.75 + Math.random() * 0.5,
            sz: 0.65 + Math.random() * 0.45,
            color: this._tmpColor,
            canSeep: true,
          });
        }
      } else if (type === 'explosion') {
        if (r < 0.35) {
          this._tmpColor.setRGB(0.44 + Math.random() * 0.24, 0.03, 0.05);
          this._spawnGoreItem(this.gibs, 'gibCursor', this.gibMesh, origin, baseDir, {
            speed,
            spread,
            sx: 0.9 + Math.random() * 0.95,
            sy: 0.65 + Math.random() * 0.7,
            sz: 0.8 + Math.random() * 0.8,
            color: this._tmpColor,
            canSeep: true,
          });
        } else if (r < 0.6) {
          this._tmpColor.setRGB(0.82 + Math.random() * 0.08, 0.74 + Math.random() * 0.09, 0.66 + Math.random() * 0.09);
          this._spawnGoreItem(this.bones, 'boneCursor', this.boneMesh, origin, baseDir, {
            speed: speed * 1.15,
            spread,
            sx: 0.9 + Math.random() * 0.5,
            sy: 1.0 + Math.random() * 0.8,
            sz: 0.8 + Math.random() * 0.5,
            color: this._tmpColor,
          });
        } else if (r < 0.8) {
          this._tmpColor.setRGB(0.36 + Math.random() * 0.16, 0.04 + Math.random() * 0.06, 0.07 + Math.random() * 0.06);
          this._spawnGoreItem(this.organs, 'organCursor', this.organMesh, origin, baseDir, {
            speed: speed * 0.95,
            spread,
            sx: 0.85 + Math.random() * 0.7,
            sy: 0.65 + Math.random() * 0.5,
            sz: 0.8 + Math.random() * 0.65,
            color: this._tmpColor,
            canSeep: true,
          });
        } else {
          this._tmpColor.setRGB(0.62 + Math.random() * 0.14, 0.22 + Math.random() * 0.09, 0.25 + Math.random() * 0.08);
          this._spawnGoreItem(this.intestines, 'intestineCursor', this.intestineMesh, origin, baseDir, {
            speed: speed * 0.9,
            spread,
            sx: 0.9 + Math.random() * 0.8,
            sy: 0.85 + Math.random() * 0.75,
            sz: 0.75 + Math.random() * 0.6,
            color: this._tmpColor,
            canSeep: true,
          });
        }
      } else {
        if (r < 0.72) {
          this._tmpColor.setRGB(0.45 + Math.random() * 0.22, 0.03, 0.05);
          this._spawnGoreItem(this.gibs, 'gibCursor', this.gibMesh, origin, baseDir, {
            speed,
            spread,
            sx: 0.7 + Math.random() * 0.85,
            sy: 0.5 + Math.random() * 0.6,
            sz: 0.6 + Math.random() * 0.75,
            color: this._tmpColor,
            canSeep: true,
          });
        } else {
          this._tmpColor.setRGB(0.84, 0.78, 0.7);
          this._spawnGoreItem(this.bones, 'boneCursor', this.boneMesh, origin, baseDir, {
            speed: speed * 1.05,
            spread,
            sx: 0.8 + Math.random() * 0.4,
            sy: 1.0 + Math.random() * 0.6,
            sz: 0.8 + Math.random() * 0.4,
            color: this._tmpColor,
          });
        }
      }
    }
  }

  /**
   * Spawn a directional blood burst (bullet impact, slash, crush, explosion)
   */
  spawnBurst(origin, dir, options = {}) {
    if (this.bloodScale <= 0) return;
    const count = Math.max(1, Math.round((options.count ?? 28) * this.bloodScale));
    const speed = options.speed ?? 6.5;
    const spread = options.spread ?? 0.55;
    const arterial = options.arterial ?? false;
    const mistCount = Math.round((options.mist ?? Math.ceil(count * 0.14)) * this.bloodScale);
    const gibCount = options.gibs ?? 0;

    const baseDir = dir ? dir.clone().normalize() : new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < count; i++) {
      const idx = this.dropletCursor;
      this.dropletCursor = (this.dropletCursor + 1) % MAX_DROPLETS;
      const d = this.droplets[idx];

      d.active = true;
      d.x = origin.x + (Math.random() - 0.5) * 0.08;
      d.y = origin.y + (Math.random() - 0.5) * 0.08;
      d.z = origin.z + (Math.random() - 0.5) * 0.08;

      const spd = speed * (0.35 + Math.random() * 0.95);
      d.vx = (baseDir.x + (Math.random() - 0.5) * spread * 2) * spd;
      d.vy = (baseDir.y + (Math.random() - 0.35) * spread * 2) * spd + (options.feedsPool ? 0.15 : 0.65);
      d.vz = (baseDir.z + (Math.random() - 0.5) * spread * 2) * spd;

      d.size = (0.55 + Math.random() * 1.15) * (options.sizeScale ?? 1.0);
      d.age = 0;
      d.maxAge = 2.4 + Math.random() * 1.8;
      d.arterial = arterial;
      d.isSecondary = Boolean(options.isSecondary);
      d.feedsPool = Boolean(options.feedsPool);
      d.poolAmount = options.poolAmount ?? 0.032;
      d.isRunoff = Boolean(options.isRunoff);

      // Brighter oxygenated red for arterial spray, deeper crimson for venous
      if (arterial) {
        this._tmpColor.setRGB(0.76 + Math.random() * 0.18, 0.02, 0.04);
      } else {
        this._tmpColor.setRGB(0.48 + Math.random() * 0.22, 0.015, 0.03);
      }
      this.dropletMesh.setColorAt(idx, this._tmpColor);
    }
    if (this.dropletMesh.instanceColor) {
      this.dropletMesh.instanceColor.needsUpdate = true;
    }

    // Fine aerosol mist cloud
    for (let i = 0; i < mistCount; i++) {
      const idx = this.mistCursor;
      this.mistCursor = (this.mistCursor + 1) % MAX_MIST;
      const m = this.mists[idx];
      m.active = true;
      m.x = origin.x + (Math.random() - 0.5) * 0.14;
      m.y = origin.y + (Math.random() - 0.5) * 0.14;
      m.z = origin.z + (Math.random() - 0.5) * 0.14;
      const spd = speed * (0.18 + Math.random() * 0.35);
      m.vx = (baseDir.x + (Math.random() - 0.5) * 1.1) * spd;
      m.vy = (baseDir.y + (Math.random() - 0.3) * 0.9) * spd + 0.35;
      m.vz = (baseDir.z + (Math.random() - 0.5) * 1.1) * spd;
      m.scale = 0.25 + Math.random() * 0.55;
      m.age = 0;
      m.maxAge = 0.45 + Math.random() * 0.45;
    }

    // Legacy gibCount option routed into real deformed flesh & bone pools
    if (gibCount > 0) {
      this.spawnGore(origin, baseDir, { type: 'general', count: gibCount, speed, spread: 0.95 });
    }
  }

  /**
   * Project exit-wound directional splatter onto walls/floor behind a hit target
   */
  projectExitSplatter(origin, dir, range = 6.5, size = 1.15) {
    const hit = this.world.raycastStatic(origin, dir, range);
    if (!hit) return;
    const distScale = Math.max(0.55, 1.35 - hit.distance / range);
    const splatSize = size * distScale;

    this.addDecal(hit.point, hit.normal, splatSize, 1, dir, { allowDrip: false });
    if (Math.random() < 0.68) {
      this.addDecal(
        hit.point,
        hit.normal,
        splatSize * 1.28,
        2,
        dir,
        { allowDrip: false }
      );
    }

    // Heavy exit-wound splatters on walls spawn multiple gravity-driven drips
    if (Math.abs(hit.normal.y) <= 0.65) {
      this.spawnWallDrips(hit.point, hit.normal, splatSize, 2 + Math.floor(Math.random() * 3));
    }
  }

  /**
   * Build clipped/wrapped 3D decal geometry across face bounds and adjacent 90-degree corners.
   * Returns null when the decal fits completely inside face.bounds (fast path uses shared decalGeo),
   * or 'empty' when clipped completely outside.
   */
  _buildWrappedDecalGeometry(face, halfW, halfH, rotZ, flipX, flipY, offset) {
    const b = face.bounds;
    if (!b) return null;
    if (halfW <= 1e-6 || halfH <= 1e-6) return 'empty';

    const originU = face.snappedPoint.dot(face.uAxis);
    const originV = face.snappedPoint.dot(face.vAxis);
    const cosR = Math.cos(rotZ);
    const sinR = Math.sin(rotZ);

    const localCorners = [
      [-halfW, -halfH],
      [halfW, -halfH],
      [halfW, halfH],
      [-halfW, halfH],
    ];

    let allInside = true;
    const quad = localCorners.map(([cx, cy]) => {
      const u = originU + cx * cosR - cy * sinR;
      const v = originV + cx * sinR + cy * cosR;
      if (u < b.minU || u > b.maxU || v < b.minV || v > b.maxV) {
        allInside = false;
      }
      return {
        u,
        v,
        uvX: 0.5 + (cx / (2 * halfW)) * flipX,
        uvY: 0.5 + (cy / (2 * halfH)) * flipY,
      };
    });

    if (allInside) return null;

    const positions = [];
    const uvs = [];
    const p0 = new THREE.Vector3();
    const p1 = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    const e1 = new THREE.Vector3();
    const e2 = new THREE.Vector3();
    const cross = new THREE.Vector3();

    const emitPolygon = (verts, pts3D, faceNormal) => {
      if (verts.length < 3) return;
      for (let i = 1; i < verts.length - 1; i++) {
        p0.copy(pts3D[0]);
        p1.copy(pts3D[i]);
        p2.copy(pts3D[i + 1]);
        e1.subVectors(p1, p0);
        e2.subVectors(p2, p0);
        cross.crossVectors(e1, e2);
        if (cross.lengthSq() < 1e-12) continue;

        let i1 = i;
        let i2 = i + 1;
        if (cross.dot(faceNormal) < 0) {
          i1 = i + 1;
          i2 = i;
        }
        const a = pts3D[0];
        const bPt = pts3D[i1];
        const c = pts3D[i2];
        const uva = verts[0];
        const uvb = verts[i1];
        const uvc = verts[i2];
        positions.push(a.x, a.y, a.z, bPt.x, bPt.y, bPt.z, c.x, c.y, c.z);
        uvs.push(uva.uvX, uva.uvY, uvb.uvX, uvb.uvY, uvc.uvX, uvc.uvY);
      }
    };

    // Primary face clipped to face.bounds
    let primary = clipPoly2D(quad, 'u', b.minU, true);
    primary = clipPoly2D(primary, 'u', b.maxU, false);
    primary = clipPoly2D(primary, 'v', b.minV, true);
    primary = clipPoly2D(primary, 'v', b.maxV, false);
    if (primary.length >= 3) {
      const pts3D = primary.map((pt) =>
        face.snappedPoint
          .clone()
          .addScaledVector(face.uAxis, pt.u - originU)
          .addScaledVector(face.vAxis, pt.v - originV)
          .addScaledVector(face.normal, offset)
      );
      emitPolygon(primary, pts3D, face.normal);
    }

    // Wrap overhang onto up to 4 adjacent 90-degree faces
    if (face.edges) {
      const edgeSpecs = [
        { name: 'minU', axis: 'u', limit: b.minU, keepGreater: false, perpAxis: 'v', perpMin: b.minV, perpMax: b.maxV, sign: -1 },
        { name: 'maxU', axis: 'u', limit: b.maxU, keepGreater: true, perpAxis: 'v', perpMin: b.minV, perpMax: b.maxV, sign: 1 },
        { name: 'minV', axis: 'v', limit: b.minV, keepGreater: false, perpAxis: 'u', perpMin: b.minU, perpMax: b.maxU, sign: -1 },
        { name: 'maxV', axis: 'v', limit: b.maxV, keepGreater: true, perpAxis: 'u', perpMin: b.minU, perpMax: b.maxU, sign: 1 },
      ];

      for (let e = 0; e < edgeSpecs.length; e++) {
        const spec = edgeSpecs[e];
        const edge = face.edges[spec.name];
        if (!edge) continue;

        let over = clipPoly2D(quad, spec.axis, spec.limit, spec.keepGreater);
        over = clipPoly2D(over, spec.perpAxis, spec.perpMin, true);
        over = clipPoly2D(over, spec.perpAxis, spec.perpMax, false);
        if (over.length < 3) continue;

        let maxOverhang = 0;
        for (let k = 0; k < over.length; k++) {
          const d = (over[k][spec.axis] - spec.limit) * spec.sign;
          if (d > maxOverhang) maxOverhang = d;
        }
        if (maxOverhang <= 0.01) continue;

        const depthLimit = spec.limit + spec.sign * edge.maxDepth;
        over = clipPoly2D(over, spec.axis, depthLimit, !spec.keepGreater);
        if (over.length < 3) continue;

        const pts3D = over.map((pt) => {
          const depth = Math.max(0, (pt[spec.axis] - spec.limit) * spec.sign);
          const uEdge = spec.axis === 'u' ? spec.limit : pt.u;
          const vEdge = spec.axis === 'v' ? spec.limit : pt.v;
          return face.snappedPoint
            .clone()
            .addScaledVector(face.uAxis, uEdge - originU)
            .addScaledVector(face.vAxis, vEdge - originV)
            .addScaledVector(edge.foldDir, depth)
            .addScaledVector(edge.wrapNormal, offset);
        });
        emitPolygon(over, pts3D, edge.wrapNormal);
      }
    }

    if (positions.length === 0) return 'empty';
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * Add a randomized surface blood decal (floor, wall, crate, platform)
   */
  addDecal(pos, normal, size = 0.45, variant = 1, velocityDir = null, options = {}) {
    const norm = this._tmpWallNormal.copy(normal).normalize();
    const face = this.world.getSurfaceFaceAt(pos, norm);
    if (!face) return null;

    const isFloor = face.normal.y > 0.7;
    const isWall = Math.abs(face.normal.y) <= 0.65;

    // Smart floor proximity coalescing: merge nearby small splatters organically & preserve old gore
    if (isFloor && size < 0.42 && variant !== 3 && variant !== 'smear' && this.decals.length > 0) {
      const checkCount = Math.min(24, this.decals.length);
      for (let i = 0; i < checkCount; i++) {
        const idx = (this.decalCursor - 1 - i + this.decals.length) % this.decals.length;
        const existing = this.decals[idx];
        if (!existing.visible) continue;
        if (existing.geometry !== this.decalGeo) continue;
        const dy = Math.abs(existing.position.y - face.snappedPoint.y);
        if (dy > 0.05) continue;
        const dx = existing.position.x - face.snappedPoint.x;
        const dz = existing.position.z - face.snappedPoint.z;
        if (dx * dx + dz * dz < 0.11 * 0.11) {
          const curY = Math.abs(existing.scale.y);
          if (curY < 1.2) {
            existing.scale.x *= 1.07;
            existing.scale.y *= 1.07;
          }
          if (curY > 0.55) {
            this.feedPool(face.snappedPoint.x, face.snappedPoint.y, face.snappedPoint.z, 0.03, 0.95);
          }
          return existing;
        }
      }
    }

    let mat;
    let isDirectional = Boolean(options.forceDirectional);

    if (variant === 3 || variant === 'smear') {
      mat = this.smearMaterials[Math.floor(Math.random() * this.smearMaterials.length)];
      isDirectional = true;
    } else if (variant === 2 || variant === 'streak') {
      mat = this.streakMaterials[Math.floor(Math.random() * this.streakMaterials.length)];
      isDirectional = true;
    } else if (variant === 0 || variant === 'pool') {
      mat = this.poolMaterials[Math.floor(Math.random() * this.poolMaterials.length)];
    } else {
      // Randomized floor/wall splatter from our 6 distinct procedural styles
      let pick = Math.floor(Math.random() * this.floorMaterials.length);
      if (options.forceOblique) {
        pick = 3;
        isDirectional = true;
      } else if (isFloor && velocityDir) {
        const horizSpeed = Math.hypot(velocityDir.x, velocityDir.z);
        if (horizSpeed > 3.5 && Math.random() < 0.38) {
          if (Math.random() < 0.6) {
            pick = 3;
            isDirectional = true;
          } else {
            mat = this.streakMaterials[Math.floor(Math.random() * this.streakMaterials.length)];
            isDirectional = true;
          }
        }
      }
      if (!mat) {
        mat = this.floorMaterials[pick];
        if (pick === 3) isDirectional = true;
      }
    }

    this.decalZLayer = (this.decalZLayer + 1) % 36;
    const offset = 0.0026 + this.decalZLayer * 0.0001;

    // Rotate around surface normal (aligned to velocity in (uAxis, vAxis) for directional splashes)
    let rotZ = Math.random() * Math.PI * 2;
    if (isDirectional && velocityDir) {
      this._tmpVec.copy(velocityDir).addScaledVector(face.normal, -velocityDir.dot(face.normal));
      if (this._tmpVec.lengthSq() > 0.001) {
        const vx = this._tmpVec.dot(face.uAxis);
        const vy = this._tmpVec.dot(face.vAxis);
        rotZ = Math.atan2(vy, vx) + (Math.random() - 0.5) * 0.24;
      }
    }

    // Random flip + BPA impact-angle-driven elongation
    const flipX = Math.random() < 0.5 ? -1 : 1;
    const flipY = isDirectional ? 1 : Math.random() < 0.5 ? -1 : 1;
    const aspect =
      options.aspect ??
      (isDirectional ? 1.45 + Math.random() * 0.45 : 0.82 + Math.random() * 0.44);
    const halfW = 0.5 * size * aspect;
    const halfH = 0.5 * size;

    const wrappedGeo = face.bounds
      ? this._buildWrappedDecalGeometry(face, halfW, halfH, rotZ, flipX, flipY, offset)
      : null;
    if (wrappedGeo === 'empty') return null;

    let mesh;
    if (this.decals.length < MAX_DECALS) {
      mesh = new THREE.Mesh(this.decalGeo, mat);
      this.decalGroup.add(mesh);
      this.decals.push(mesh);
    } else {
      mesh = this.decals[this.decalCursor];
      if (mesh.geometry && mesh.geometry !== this.decalGeo) {
        mesh.geometry.dispose();
        mesh.geometry = this.decalGeo;
      }
      mesh.material = mat;
    }
    this.decalCursor = (this.decalCursor + 1) % MAX_DECALS;

    if (wrappedGeo) {
      mesh.geometry = wrappedGeo;
      mesh.position.set(0, 0, 0);
      mesh.quaternion.identity();
      mesh.scale.set(1, 1, 1);
    } else {
      mesh.geometry = this.decalGeo;
      mesh.position.copy(face.snappedPoint).addScaledVector(face.normal, offset);
      this._tmpMat4.makeBasis(face.uAxis, face.vAxis, face.normal);
      this._tmpQuat.setFromRotationMatrix(this._tmpMat4);
      mesh.quaternion.copy(this._tmpQuat);
      mesh.rotateZ(rotZ);
      mesh.scale.set(size * aspect * flipX, size * flipY, 1);
    }
    mesh.visible = true;

    // Wall impacts automatically spawn primary + secondary viscous downward blood drips!
    if (isWall && options.allowDrip !== false && size >= 0.2) {
      const dripProb = size > 0.4 ? 0.92 : 0.54;
      if (Math.random() < dripProb) {
        const dripCount = 1 + Math.floor(Math.random() * Math.min(5, Math.ceil(size * 2.8)));
        this.spawnWallDrips(face.snappedPoint, face.normal, size, dripCount);
      }
    }

    return mesh;
  }

  /**
   * Spawn viscous gravity-accelerated blood drips running down walls from a splatter
   */
  spawnWallDrips(pos, normal, splatterSize = 0.5, count = 1) {
    const face = this.world.getSurfaceFaceAt(pos, normal);
    if (!face) return;

    this._tmpMat4.makeBasis(face.uAxis, face.vAxis, face.normal);
    this._tmpQuat.setFromRotationMatrix(this._tmpMat4);

    const baseU = face.snappedPoint.dot(face.uAxis);
    const baseV = face.snappedPoint.dot(face.vAxis);
    const gWall = GRAVITY * Math.sqrt(Math.max(0.05, 1 - face.normal.y * face.normal.y));

    for (let i = 0; i < count; i++) {
      const isThinSideRivulet = i > 0 && Math.random() < 0.45;
      const width = isThinSideRivulet
        ? 0.018 + Math.random() * 0.02
        : (0.03 + Math.random() * 0.038) * Math.min(1.4, 0.75 + splatterSize * 0.45);

      let offU = (Math.random() - 0.5) * splatterSize * 0.6;
      let offV = (Math.random() - 0.55) * splatterSize * 0.28;
      if (face.bounds) {
        const minOffU = face.bounds.minU + width * 0.6 - baseU;
        const maxOffU = face.bounds.maxU - width * 0.6 - baseU;
        if (minOffU > maxOffU) continue;
        offU = THREE.MathUtils.clamp(offU, minOffU, maxOffU);
        const minOffV = face.bounds.minV + 0.08 - baseV;
        const maxOffV = face.bounds.maxV - 0.04 - baseV;
        if (minOffV <= maxOffV) {
          offV = THREE.MathUtils.clamp(offV, minOffV, maxOffV);
        }
      }

      this._tmpStart
        .copy(face.snappedPoint)
        .addScaledVector(face.uAxis, offU)
        .addScaledVector(face.vAxis, offV);

      const floorX = this._tmpStart.x + face.normal.x * 0.12;
      const floorZ = this._tmpStart.z + face.normal.z * 0.12;
      const floorY = this.world.getFloorHeightAt(floorX, floorZ, this._tmpStart.y);
      const maxLen = this._tmpStart.y - floorY - 0.015;
      if (maxLen < 0.08) continue;

      const targetLen = Math.min(
        maxLen,
        (isThinSideRivulet ? 0.22 : 0.38 + Math.random() * 1.35) * Math.min(1.75, 0.75 + splatterSize * 0.8)
      );
      const flipX = Math.random() < 0.5 ? -1 : 1;
      const mat = this.dripMaterials[Math.floor(Math.random() * this.dripMaterials.length)];

      let drip;
      if (this.drips.length < MAX_DRIPS) {
        const mesh = new THREE.Mesh(this.dripGeo, mat);
        this.decalGroup.add(mesh);
        drip = { mesh };
        this.drips.push(drip);
      } else {
        drip = this.drips[this.dripCursor];
        drip.mesh.material = mat;
      }
      this.dripCursor = (this.dripCursor + 1) % MAX_DRIPS;

      this.decalZLayer = (this.decalZLayer + 1) % 36;
      const zOffset = 0.0018 + (this.decalZLayer % 28) * 0.00008;

      drip.mesh.position.copy(this._tmpStart).addScaledVector(face.normal, zOffset);
      drip.mesh.quaternion.copy(this._tmpQuat);
      drip.mesh.scale.set(width * flipX, 0.01, 1);
      drip.mesh.visible = true;

      drip.active = true;
      drip.width = width;
      drip.flipX = flipX;
      drip.currentLen = 0.01;
      drip.targetLen = targetLen;
      drip.maxLen = maxLen;
      drip.vel = 0;
      drip.gWall = gWall;
      drip.viscDrag = isThinSideRivulet ? 4.8 + Math.random() * 1.2 : 2.5 + Math.random() * 1.3;
      drip.delay = 0.04 + Math.random() * 0.5;
      drip.age = 0;
      drip.pulseFreq = 2.5 + Math.random() * 4.5;
      drip.reachedFloor = false;
      drip.dropTimer = 0.65 + Math.random() * 1.35;
      drip.floorX = floorX;
      drip.floorY = floorY;
      drip.floorZ = floorZ;
    }
  }

  _worldToPoolPixel(p, wx, wy, wz) {
    this._tmpLocal
      .set(wx - p.group.position.x, wy - p.group.position.y, wz - p.group.position.z)
      .applyQuaternion(p.invQuat);
    return {
      lx: this._tmpLocal.x,
      lz: this._tmpLocal.z,
      px: (this._tmpLocal.x / p.worldSize + 0.5) * POOL_CANVAS_SIZE,
      py: (this._tmpLocal.z / p.worldSize + 0.5) * POOL_CANVAS_SIZE,
    };
  }

  _poolPixelToWorld(p, px, py) {
    const lx = (px / POOL_CANVAS_SIZE - 0.5) * p.worldSize;
    const lz = (py / POOL_CANVAS_SIZE - 0.5) * p.worldSize;
    return new THREE.Vector3(lx, 0, lz)
      .applyQuaternion(p.group.quaternion)
      .add(p.group.position);
  }

  _paintPoolDeposit(p, px, py, amount, arterial, maxRadius) {
    const ctx = p.ctx;
    ctx.save();
    if (p.clipRect) {
      const c = p.clipRect;
      ctx.beginPath();
      ctx.rect(c.minPx, c.minPy, Math.max(2, c.maxPx - c.minPx), Math.max(2, c.maxPy - c.minPy));
      ctx.clip();
    }

    // Immediate irregular fluid blot right at the exact droplet/wound landing spot
    const blotR = THREE.MathUtils.clamp(3.2 + amount * 36 + Math.random() * 2.5, 3.0, 9.5);
    const redMid = arterial ? 138 : 112;
    const g = ctx.createRadialGradient(px, py, 0.5, px, py, blotR * 1.25);
    g.addColorStop(0, 'rgba(42, 1, 5, 0.82)');
    g.addColorStop(0.58, `rgba(${redMid}, 4, 11, 0.72)`);
    g.addColorStop(1, 'rgba(85, 2, 8, 0)');
    drawIrregularBlob(ctx, px, py, blotR, 7, Math.random, g, 0.28);

    // Subtly deepen center clotted thickness when continuous bleeding feeds the same area
    ctx.fillStyle = 'rgba(34, 1, 4, 0.2)';
    ctx.beginPath();
    ctx.arc(px, py, blotR * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    p.dirty = true;
    p.freshness = 1.0;
    p.totalVolume = Math.min(p.maxVolume, p.totalVolume + amount);
    p.maxRadiusPx = Math.max(
      p.maxRadiusPx,
      ((maxRadius || 1.65) / p.worldSize) * POOL_CANVAS_SIZE
    );

    // Inject creeping meniscus fluid fronts that flow outward from this exact landing spot
    const spawnCount = amount > 0.07 ? 4 : 2 + Math.floor(Math.random() * 2);
    const volShare = (amount * (32 + Math.random() * 18)) / spawnCount;
    for (let i = 0; i < spawnCount; i++) {
      if (p.fronts.length >= 34) {
        // Push existing nearby fluid outward rather than overloading fronts
        let best = null;
        let bestDist = Infinity;
        for (let j = 0; j < p.fronts.length; j++) {
          const f = p.fronts[j];
          const d2 = (f.x - px) * (f.x - px) + (f.y - py) * (f.y - py);
          if (d2 < bestDist) {
            bestDist = d2;
            best = f;
          }
        }
        if (best) {
          best.vol = Math.min(18, best.vol + volShare * 0.9);
          best.age = Math.min(best.age, 2.0);
        }
        continue;
      }

      const ang = Math.random() * Math.PI * 2;
      const baseSpd = 8 + Math.random() * 14;
      let vx = Math.cos(ang) * baseSpd;
      let vy = Math.sin(ang) * baseSpd;
      if (p.slopeSin > 0.08) {
        vx += p.slopeCanvasX * 14 * p.slopeSin;
        vy += p.slopeCanvasY * 14 * p.slopeSin;
      }
      p.fronts.push({
        x: px + (Math.random() - 0.5) * 2.5,
        y: py + (Math.random() - 0.5) * 2.5,
        vx,
        vy,
        r: 3.2 + Math.random() * 3.4,
        vol: THREE.MathUtils.clamp(volShare, 1.4, 14),
        phase: Math.random() * Math.PI * 2,
        turnBias: (Math.random() - 0.5) * 1.9,
        age: 0,
        arterial,
      });
    }
  }

  _triggerPoolLedgeSpill(p, edgeKey, worldLip, nx, nz) {
    if (p.edgeDripTimer > 0 && p.spilledEdges[edgeKey]) return;
    p.spilledEdges[edgeKey] = true;
    p.edgeDripTimer = 0.65 + Math.random() * 0.85;

    const norm = new THREE.Vector3(nx, 0, nz);
    const lip = new THREE.Vector3(worldLip.x, worldLip.y - 0.02, worldLip.z);
    this.spawnWallDrips(lip, norm, 0.42, 1 + Math.floor(Math.random() * 2));
    this.spawnBurst(
      lip.clone().addScaledVector(norm, 0.04),
      new THREE.Vector3(nx * 0.16, -1, nz * 0.16).normalize(),
      {
        count: 2,
        speed: 0.45,
        spread: 0.1,
        arterial: false,
        mist: 0,
        sizeScale: 0.65,
        isSecondary: true,
        feedsPool: true,
        poolAmount: 0.048,
      }
    );
  }

  /**
   * Deposit blood into a fixed-size dynamic canvas pool at the exact impact/wound point.
   * Fluid spreads organically across the surface from where blood lands — never scaling a static decal!
   */
  feedPool(x, y, z, amount = 0.08, maxRadius = 1.65, options = {}) {
    const surf = this.world.getSurfaceInfoAt(x, z, y + 0.35);

    let targetPool = null;
    for (let i = 0; i < this.pools.length; i++) {
      const p = this.pools[i];
      if (p.surfaceType !== surf.type) continue;
      if (Math.abs(p.group.position.y - surf.y) > 0.38 && surf.type !== 'ramp') continue;
      const mapped = this._worldToPoolPixel(p, x, surf.y, z);
      if (
        Math.abs(mapped.lx) < p.worldSize * 0.42 &&
        Math.abs(mapped.lz) < p.worldSize * 0.42
      ) {
        targetPool = p;
        break;
      }
    }

    if (!targetPool) {
      const { canvas, ctx } = createCanvas(POOL_CANVAS_SIZE, POOL_CANVAS_SIZE);
      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;

      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        opacity: 0.96,
        color: new THREE.Color(1, 1, 1),
        roughness: 0.06,
        metalness: 0.18,
        emissive: 0x100002,
        emissiveIntensity: 0.25,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      });

      const group = new THREE.Group();
      this.decalZLayer = (this.decalZLayer + 1) % 250;
      group.position
        .set(x, surf.y, z)
        .addScaledVector(surf.normal, 0.009 + this.decalZLayer * 0.0002);
      group.quaternion.setFromUnitVectors(this._tmpUp, surf.normal);
      const invQuat = group.quaternion.clone().invert();

      const mesh = new THREE.Mesh(this.decalGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.scale.set(POOL_WORLD_SIZE, POOL_WORLD_SIZE, 1); // Fixed footprint — never resized!
      group.add(mesh);
      this.decalGroup.add(group);

      let clipRect = null;
      if (surf.bounds) {
        const b = surf.bounds;
        const corners = [
          [b.minX, b.minZ],
          [b.maxX, b.minZ],
          [b.minX, b.maxZ],
          [b.maxX, b.maxZ],
        ];
        let minPx = Infinity, maxPx = -Infinity, minPy = Infinity, maxPy = -Infinity;
        for (let k = 0; k < 4; k++) {
          const cx = corners[k][0];
          const cz = corners[k][1];
          const cy = surf.type === 'ramp'
            ? surf.y - ((cz - z) * surf.normal.z) / Math.max(0.1, surf.normal.y)
            : surf.y;
          this._tmpLocal
            .set(cx - group.position.x, cy - group.position.y, cz - group.position.z)
            .applyQuaternion(invQuat);
          const cpx = (this._tmpLocal.x / POOL_WORLD_SIZE + 0.5) * POOL_CANVAS_SIZE;
          const cpy = (this._tmpLocal.z / POOL_WORLD_SIZE + 0.5) * POOL_CANVAS_SIZE;
          if (cpx < minPx) minPx = cpx;
          if (cpx > maxPx) maxPx = cpx;
          if (cpy < minPy) minPy = cpy;
          if (cpy > maxPy) maxPy = cpy;
        }
        clipRect = {
          minPx: THREE.MathUtils.clamp(minPx, 2, POOL_CANVAS_SIZE - 2),
          maxPx: THREE.MathUtils.clamp(maxPx, 2, POOL_CANVAS_SIZE - 2),
          minPy: THREE.MathUtils.clamp(minPy, 2, POOL_CANVAS_SIZE - 2),
          maxPy: THREE.MathUtils.clamp(maxPy, 2, POOL_CANVAS_SIZE - 2),
        };
      }

      let slopeCanvasX = 0;
      let slopeCanvasY = 0;
      if (surf.downslopeDir) {
        this._tmpLocal.copy(surf.downslopeDir).applyQuaternion(invQuat);
        const sLen = Math.hypot(this._tmpLocal.x, this._tmpLocal.z) || 1;
        slopeCanvasX = this._tmpLocal.x / sLen;
        slopeCanvasY = this._tmpLocal.z / sLen;
      }

      targetPool = {
        group,
        mesh,
        canvas,
        ctx,
        tex,
        invQuat,
        worldSize: POOL_WORLD_SIZE,
        clipRect,
        fronts: [],
        dirty: false,
        paintAcc: 0,
        totalVolume: 0,
        maxVolume: 4.5,
        maxRadiusPx: ((maxRadius || 1.65) / POOL_WORLD_SIZE) * POOL_CANVAS_SIZE,
        age: 0,
        freshness: 1.0,
        surfaceType: surf.type,
        surfaceNormal: surf.normal.clone(),
        slopeCanvasX,
        slopeCanvasY,
        slopeSin: surf.slopeSin || 0,
        bounds: surf.bounds ? { ...surf.bounds } : null,
        spilledEdges: { minX: false, maxX: false, minZ: false, maxZ: false },
        edgeDripTimer: 0.25,
      };

      if (this.pools.length >= MAX_POOLS) {
        const old = this.pools.shift();
        this.decalGroup.remove(old.group);
        old.tex.dispose();
        old.mesh.material.dispose();
      }
      this.pools.push(targetPool);
    }

    const pt = this._worldToPoolPixel(targetPool, x, surf.y, z);
    let px = pt.px;
    let py = pt.py;
    if (targetPool.clipRect) {
      const c = targetPool.clipRect;
      px = THREE.MathUtils.clamp(px, c.minPx + 2, c.maxPx - 2);
      py = THREE.MathUtils.clamp(py, c.minPy + 2, c.maxPy - 2);
    } else {
      px = THREE.MathUtils.clamp(px, 6, POOL_CANVAS_SIZE - 6);
      py = THREE.MathUtils.clamp(py, 6, POOL_CANVAS_SIZE - 6);
    }

    this._paintPoolDeposit(targetPool, px, py, amount, Boolean(options.arterial), maxRadius);
    return targetPool;
  }

  /**
   * Leave a smeared blood trail on the floor when a bloody body slides
   */
  addSmear(pos, velDir) {
    this.addDecal(
      new THREE.Vector3(pos.x, pos.y, pos.z),
      new THREE.Vector3(0, 1, 0),
      0.34 + Math.random() * 0.22,
      3,
      velDir
    );
  }

  _updateGorePool(items, mesh, dt, restitution, slideDamp, leavesBlood) {
    let dirty = false;
    for (let i = 0; i < items.length; i++) {
      const g = items[i];
      if (!g.active) continue;
      g.age += dt;
      if (g.age >= g.maxAge) {
        g.active = false;
        mesh.setMatrixAt(i, this._zeroMatrix);
        dirty = true;
        continue;
      }

      if (!g.resting) {
        const px = g.x, py = g.y, pz = g.z;
        g.vy -= GRAVITY * dt;
        const drag = Math.max(0, 1 - 0.18 * dt);
        g.vx *= drag;
        g.vz *= drag;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.z += g.vz * dt;
        g.rx += g.vrx * dt;
        g.ry += g.vry * dt;
        g.rz += g.vrz * dt;

        const hit = this.world.checkPointCollision(px, py, pz, g.x, g.y, g.z, 0.045);
        if (hit) {
          g.x = hit.point.x + hit.normal.x * 0.045;
          g.y = hit.point.y + hit.normal.y * 0.045;
          g.z = hit.point.z + hit.normal.z * 0.045;
          const vn = g.vx * hit.normal.x + g.vy * hit.normal.y + g.vz * hit.normal.z;
          if (vn < 0) {
            const impactSpd = -vn;
            const bounce = 1 + restitution;
            g.vx = (g.vx - bounce * vn * hit.normal.x) * slideDamp;
            g.vy = (g.vy - bounce * vn * hit.normal.y) * slideDamp;
            g.vz = (g.vz - bounce * vn * hit.normal.z) * slideDamp;
            g.vrx *= 0.55;
            g.vry *= 0.55;
            g.vrz *= 0.55;
            if (leavesBlood && impactSpd > 1.8) {
              this.addDecal(hit.point, hit.normal, 0.24 + Math.min(0.22, impactSpd * 0.02), 1);
              if (hit.normal.y > 0.7) {
                this.feedPool(hit.point.x, hit.point.y, hit.point.z, 0.036, 0.9);
              }
            }
            const totalSpd = Math.hypot(g.vx, g.vy, g.vz);
            if (hit.normal.y > 0.7 && totalSpd < 0.28) {
              g.resting = true;
            }
          } else if (leavesBlood && hit.normal.y > 0.7) {
            const horizSpd = Math.hypot(g.vx, g.vz);
            if (horizSpd > 0.7) {
              g.smearTimer -= dt;
              if (g.smearTimer <= 0) {
                g.smearTimer = 0.08;
                this.addSmear(hit.point, new THREE.Vector3(g.vx, 0, g.vz));
                this.feedPool(hit.point.x, hit.point.y, hit.point.z, 0.022, 0.8);
              }
            }
          }
        }
      } else if (g.canSeep && g.bleedTimer > 0) {
        g.bleedTimer -= dt;
        if (Math.random() < dt * 1.4) {
          this.feedPool(g.x, g.y - 0.04, g.z, 0.024, 0.65);
        }
      }

      const fade = g.age > g.maxAge - 2 ? Math.max(0, (g.maxAge - g.age) / 2) : 1;
      if (g.resting && fade === 1 && g._matrixSettled) continue;
      this._tmpObj.position.set(g.x, g.y, g.z);
      this._tmpObj.rotation.set(g.rx, g.ry, g.rz);
      this._tmpObj.scale.set(g.sx * fade, g.sy * fade, g.sz * fade);
      this._tmpObj.updateMatrix();
      mesh.setMatrixAt(i, this._tmpObj.matrix);
      g._matrixSettled = g.resting && fade === 1;
      dirty = true;
    }
    if (dirty) mesh.instanceMatrix.needsUpdate = true;
  }

  update(dt) {
    let activeCount = 0;
    let dropletChanged = false;
    let mistChanged = false;

    // 1. Update 3D Blood Droplets under true Earth gravity (9.81 m/s^2) + air drag
    for (let i = 0; i < MAX_DROPLETS; i++) {
      const d = this.droplets[i];
      if (!d.active) continue;
      dropletChanged = true;

      d.age += dt;
      if (d.age >= d.maxAge) {
        d.active = false;
        this.dropletMesh.setMatrixAt(i, this._zeroMatrix);
        continue;
      }

      const prevX = d.x;
      const prevY = d.y;
      const prevZ = d.z;

      d.vy -= GRAVITY * dt;
      const airDrag = Math.max(0, 1 - (0.28 + 0.65 / Math.max(0.4, d.size)) * dt);
      d.vx *= airDrag;
      d.vz *= airDrag;
      if (d.vy < -18) d.vy *= airDrag;

      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;

      // Collide with floor, ramps, platforms, and walls
      const hit = this.world.checkPointCollision(prevX, prevY, prevZ, d.x, d.y, d.z);
      if (hit) {
        d.active = false;
        this.dropletMesh.setMatrixAt(i, this._zeroMatrix);

        const spd = Math.hypot(d.vx, d.vy, d.vz);
        const sinTheta =
          spd > 0.05
            ? Math.abs(
                (d.vx * hit.normal.x + d.vy * hit.normal.y + d.vz * hit.normal.z) / spd
              )
            : 1;
        const shallowAngle = sinTheta < 0.58;
        const bpaAspect = shallowAngle
          ? THREE.MathUtils.clamp(1 / Math.max(0.32, sinTheta), 1.35, 3.1)
          : undefined;

        // Secondary micro-splash rebound droplets on fast heavy impacts
        if (spd > 7.5 && d.size > 0.85 && !d.isSecondary && !d.isRunoff) {
          const refl = new THREE.Vector3(d.vx, d.vy, d.vz)
            .normalize()
            .reflect(hit.normal)
            .addScaledVector(hit.normal, 0.45)
            .normalize();
          this.spawnBurst(hit.point.clone().addScaledVector(hit.normal, 0.03), refl, {
            count: 2 + Math.floor(Math.random() * 2),
            speed: spd * 0.25,
            spread: 0.55,
            arterial: d.arterial,
            mist: 0,
            sizeScale: 0.35,
            isSecondary: true,
          });
        }

        // BPA angle-accurate floor & wall splatter decals + genuine droplet-fed pooling
        if (hit.normal.y > 0.7) {
          if (d.feedsPool) {
            this.feedPool(hit.point.x, hit.point.y, hit.point.z, d.poolAmount, 1.75, {
              arterial: d.arterial,
            });
            if (Math.random() < 0.16) {
              this.addDecal(
                hit.point,
                hit.normal,
                (0.12 + Math.random() * 0.18) * d.size,
                1,
                new THREE.Vector3(d.vx, 0, d.vz),
                { allowDrip: false }
              );
            }
          } else if (Math.random() < (d.isSecondary ? 0.22 : 0.48)) {
            const splatSize = (0.16 + Math.random() * 0.34) * d.size;
            this.addDecal(
              hit.point,
              hit.normal,
              splatSize,
              shallowAngle ? (Math.random() < 0.5 ? 2 : 1) : 1,
              new THREE.Vector3(d.vx, 0, d.vz),
              {
                forceOblique: shallowAngle,
                aspect: bpaAspect,
              }
            );
            if (d.size > 0.95 && Math.random() < 0.25) {
              this.feedPool(hit.point.x, hit.point.y, hit.point.z, 0.032, 1.15, {
                arterial: d.arterial,
              });
            }
          }

          // Slanted ramp runoff: heavy drops slide downhill under gravity!
          if (!d.isRunoff && hit.normal.y < 0.985 && d.size > 0.65 && Math.random() < 0.52) {
            const surf = this.world.getSurfaceInfoAt(hit.point.x, hit.point.z, hit.point.y + 0.2);
            if (surf.downslopeDir && surf.slopeSin > 0.08) {
              this.spawnBurst(
                hit.point.clone().addScaledVector(surf.normal, 0.04),
                surf.downslopeDir,
                {
                  count: 1,
                  speed: 1.5,
                  spread: 0.12,
                  arterial: d.arterial,
                  mist: 0,
                  sizeScale: 0.55,
                  isSecondary: true,
                  isRunoff: true,
                  feedsPool: true,
                  poolAmount: 0.038,
                }
              );
            }
          }
        } else if (Math.abs(hit.normal.y) <= 0.7 && Math.random() < (d.isSecondary ? 0.3 : 0.62)) {
          this.addDecal(
            hit.point,
            hit.normal,
            (0.2 + Math.random() * 0.42) * d.size,
            shallowAngle ? 2 : Math.random() < 0.65 ? 1 : 2,
            new THREE.Vector3(d.vx, d.vy, d.vz),
            {
              forceDirectional: shallowAngle,
              aspect: bpaAspect,
            }
          );
        }
        continue;
      }

      activeCount++;

      // Stretch droplet along velocity vector for realistic liquid streaks
      const speed = Math.hypot(d.vx, d.vy, d.vz);
      const stretch = Math.min(4.8, 1.0 + speed * 0.22);
      const thickness = d.size * Math.max(0.55, 1.0 / Math.sqrt(stretch));

      this._tmpObj.position.set(d.x, d.y, d.z);
      if (speed > 0.05) {
        this._tmpVec.set(d.vx / speed, d.vy / speed, d.vz / speed);
        this._tmpObj.quaternion.setFromUnitVectors(this._tmpUp, this._tmpVec);
      }
      this._tmpObj.scale.set(thickness, d.size * stretch, thickness);
      this._tmpObj.updateMatrix();
      this.dropletMesh.setMatrixAt(i, this._tmpObj.matrix);
    }
    this.activeDropletCount = activeCount;
    if (dropletChanged) this.dropletMesh.instanceMatrix.needsUpdate = true;

    // 2. Update Aerosol Blood Mist (heavy air drag + gentle 9.81 gravity settling)
    for (let i = 0; i < MAX_MIST; i++) {
      const m = this.mists[i];
      if (!m.active) continue;
      mistChanged = true;
      m.age += dt;
      if (m.age >= m.maxAge) {
        m.active = false;
        this.mistMesh.setMatrixAt(i, this._zeroMatrix);
        continue;
      }
      const t = m.age / m.maxAge;
      const drag = Math.max(0, 1 - 4.5 * dt);
      m.vx *= drag;
      m.vy = m.vy * drag - GRAVITY * 0.18 * dt;
      m.vz *= drag;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.z += m.vz * dt;

      const s = m.scale * (0.8 + t * 2.1) * (1 - t);
      this._tmpObj.position.set(m.x, m.y, m.z);
      this._tmpObj.rotation.set(t * 2, t * 1.5, 0);
      this._tmpObj.scale.set(s, s, s);
      this._tmpObj.updateMatrix();
      this.mistMesh.setMatrixAt(i, this._tmpObj.matrix);
    }
    if (mistChanged) this.mistMesh.instanceMatrix.needsUpdate = true;

    // 3. Update All 3D Visceral Gore Pools under Earth Gravity (9.81 m/s^2)
    this._updateGorePool(this.gibs, this.gibMesh, dt, 0.24, 0.56, true);
    this._updateGorePool(this.bones, this.boneMesh, dt, 0.4, 0.68, false);
    this._updateGorePool(this.organs, this.organMesh, dt, 0.16, 0.48, true);
    this._updateGorePool(this.intestines, this.intestineMesh, dt, 0.14, 0.44, true);

    // 4. Advance Organic Dynamic Canvas Blood Pools (Creeping Fronts, Slope Runoff & Ledge Spillover)
    const centerPx = POOL_CANVAS_SIZE * 0.5;
    for (let i = 0; i < this.pools.length; i++) {
      const p = this.pools[i];
      p.age += dt;
      p.freshness = Math.max(0, p.freshness - dt * 0.08);
      p.edgeDripTimer -= dt;
      p.paintAcc += dt;

      if (p.fronts.length > 0 && p.paintAcc >= 0.045) {
        const stepDt = Math.min(0.1, p.paintAcc);
        p.paintAcc = 0;

        const ctx = p.ctx;
        ctx.save();
        if (p.clipRect) {
          const c = p.clipRect;
          ctx.beginPath();
          ctx.rect(c.minPx, c.minPy, Math.max(2, c.maxPx - c.minPx), Math.max(2, c.maxPy - c.minPy));
          ctx.clip();
        }

        for (let j = p.fronts.length - 1; j >= 0; j--) {
          const f = p.fronts[j];
          f.age += stepDt;

          // Gravity downhill pull on ramps!
          if (p.slopeSin > 0.08) {
            f.vx += p.slopeCanvasX * GRAVITY * p.slopeSin * 5.2 * stepDt;
            f.vy += p.slopeCanvasY * GRAVITY * p.slopeSin * 5.2 * stepDt;
          }

          // Subtle concrete surface channel meandering
          const turn = Math.sin(f.age * 3.2 + f.phase) * f.turnBias * stepDt;
          const cosT = Math.cos(turn);
          const sinT = Math.sin(turn);
          const nvx = f.vx * cosT - f.vy * sinT;
          const nvy = f.vx * sinT + f.vy * cosT;

          const viscDamp = Math.max(0, 1 - 1.15 * stepDt);
          f.vx = nvx * viscDamp;
          f.vy = nvy * viscDamp;

          const spd = Math.hypot(f.vx, f.vy);
          const maxSpd = p.slopeSin > 0.08 ? 34 : 22;
          if (spd > maxSpd) {
            f.vx = (f.vx / spd) * maxSpd;
            f.vy = (f.vy / spd) * maxSpd;
          }

          f.x += f.vx * stepDt;
          f.y += f.vy * stepDt;

          // Check surface bounds & ramp-foot / ledge spillover
          if (p.clipRect) {
            const c = p.clipRect;
            let hitEdge = null;
            let nx = 0, nz = 0;
            if (f.x <= c.minPx + 2.5) { hitEdge = 'minX'; nx = -1; }
            else if (f.x >= c.maxPx - 2.5) { hitEdge = 'maxX'; nx = 1; }
            else if (f.y <= c.minPy + 2.5) { hitEdge = 'minZ'; nz = -1; }
            else if (f.y >= c.maxPy - 2.5) { hitEdge = 'maxZ'; nz = 1; }

            if (hitEdge) {
              const cx = THREE.MathUtils.clamp(f.x, c.minPx, c.maxPx);
              const cy = THREE.MathUtils.clamp(f.y, c.minPy, c.maxPy);
              const worldLip = this._poolPixelToWorld(p, cx, cy);
              if (p.surfaceType === 'ramp' && hitEdge === 'maxZ' && p.bounds) {
                // Reached foot of ramp -> gravity droplet feeds main floor pool below
                this.spawnBurst(
                  new THREE.Vector3(worldLip.x, 0.09, p.bounds.maxZ + 0.08),
                  new THREE.Vector3(0, -0.35, 1).normalize(),
                  {
                    count: 1,
                    speed: 1.2,
                    spread: 0.12,
                    arterial: f.arterial,
                    mist: 0,
                    sizeScale: 0.75,
                    isSecondary: true,
                    isRunoff: true,
                    feedsPool: true,
                    poolAmount: 0.065,
                  }
                );
              } else {
                this._triggerPoolLedgeSpill(p, hitEdge, worldLip, nx, nz);
              }
              p.fronts.splice(j, 1);
              continue;
            }
          } else {
            const distPx = Math.hypot(f.x - centerPx, f.y - centerPx);
            if (distPx > p.maxRadiusPx || f.x < 4 || f.x > POOL_CANVAS_SIZE - 4 || f.y < 4 || f.y > POOL_CANVAS_SIZE - 4) {
              p.fronts.splice(j, 1);
              continue;
            }
          }

          // Paint creeping organic fluid lobe without stretching any existing pixels!
          const lobeR = f.r * (0.85 + Math.min(0.65, f.age * 0.2));
          const redEdge = f.arterial ? 128 : 108;
          const grad = ctx.createRadialGradient(f.x, f.y, 0.3, f.x, f.y, lobeR * 1.15);
          grad.addColorStop(0, 'rgba(46, 2, 6, 0.46)');
          grad.addColorStop(0.6, `rgba(${redEdge}, 4, 11, 0.44)`);
          grad.addColorStop(1, 'rgba(80, 2, 7, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, lobeR * 1.15, 0, Math.PI * 2);
          ctx.fill();

          f.vol -= (2.5 + spd * 0.32) * stepDt;
          if (f.vol <= 0 || f.age > 9.0) {
            p.fronts.splice(j, 1);
          }
        }

        ctx.restore();
        p.tex.needsUpdate = true;
        p.dirty = false;
      }

      if (p.age > 14.0) {
        const clot = Math.min(1, (p.age - 14.0) / 120);
        p.mesh.material.color.setRGB(
          1.0 - clot * 0.52,
          1.0 - clot * 0.62,
          1.0 - clot * 0.60
        );
        p.mesh.material.roughness = 0.06 + clot * 0.24;
      }
    }

    // 5. Update Gravity-Accelerated Viscous Wall Blood Drips
    for (let i = 0; i < this.drips.length; i++) {
      const drip = this.drips[i];
      if (!drip.active) continue;

      if (drip.delay > 0) {
        drip.delay -= dt;
        continue;
      }

      drip.age += dt;
      const volFrac = Math.max(0, 1 - drip.currentLen / drip.targetLen);
      const drive =
        drip.gWall *
        0.095 *
        (0.2 + 0.8 * volFrac) *
        (0.65 + 0.35 * Math.sin(drip.age * drip.pulseFreq));
      drip.vel = Math.max(0.012, drip.vel + (drive - drip.viscDrag * drip.vel) * dt);

      drip.currentLen = Math.min(drip.targetLen, drip.currentLen + drip.vel * dt);
      drip.mesh.scale.set(drip.width * drip.flipX, drip.currentLen, 1);

      // Detach real gravity-falling bead droplets from swollen wall drip tips
      if (drip.currentLen > 0.24 && drip.width > 0.034) {
        drip.dropTimer -= dt;
        if (drip.dropTimer <= 0) {
          drip.dropTimer = 0.85 + Math.random() * 1.45;
          const tipPos = drip.mesh.position.clone();
          tipPos.y -= drip.currentLen;
          this.spawnBurst(tipPos, new THREE.Vector3(0, -1, 0), {
            count: 1,
            speed: 0.25,
            spread: 0.04,
            arterial: false,
            mist: 0,
            sizeScale: 0.65,
            isSecondary: true,
            feedsPool: true,
            poolAmount: 0.045,
          });
        }
      }

      if (drip.currentLen >= drip.maxLen - 0.02 && !drip.reachedFloor) {
        drip.reachedFloor = true;
        this.feedPool(drip.floorX, drip.floorY, drip.floorZ, 0.095, 1.0);
      }

      if (drip.currentLen >= drip.targetLen - 0.002) {
        drip.active = false;
      }
    }
  }

  clearAll() {
    for (let i = 0; i < MAX_DROPLETS; i++) {
      this.droplets[i].active = false;
      this.dropletMesh.setMatrixAt(i, this._zeroMatrix);
    }
    this.dropletMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < MAX_MIST; i++) {
      this.mists[i].active = false;
      this.mistMesh.setMatrixAt(i, this._zeroMatrix);
    }
    this.mistMesh.instanceMatrix.needsUpdate = true;

    const resetPool = (items, mesh) => {
      for (let i = 0; i < items.length; i++) {
        items[i].active = false;
        mesh.setMatrixAt(i, this._zeroMatrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };
    resetPool(this.gibs, this.gibMesh);
    resetPool(this.bones, this.boneMesh);
    resetPool(this.organs, this.organMesh);
    resetPool(this.intestines, this.intestineMesh);

    for (const d of this.decals) {
      if (d.geometry && d.geometry !== this.decalGeo) {
        d.geometry.dispose();
        d.geometry = this.decalGeo;
      }
      d.visible = false;
    }
    for (const drip of this.drips) {
      drip.active = false;
      drip.mesh.visible = false;
    }
    for (const p of this.pools) {
      this.decalGroup.remove(p.group);
      p.tex.dispose();
      p.mesh.material.dispose();
    }
    this.pools = [];
  }
}
