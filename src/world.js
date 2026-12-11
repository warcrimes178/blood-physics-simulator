import * as THREE from 'three';
import { MAP_DEFS, buildMap } from './maps.js';

export function createConcreteTexture(baseHex = '#3c4047', gridColor = 'rgba(0,0,0,0.22)', tiles = 4) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Gritty concrete speckle noise
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = Math.random() < 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${0.02 + Math.random() * 0.05})`;
    ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }

  // Concrete panel seams
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 3;
  const step = size / tiles;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createHazardTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c89b14';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#181a1f';
  for (let i = -size; i < size * 2; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 24, 0);
    ctx.lineTo(i - size + 24, size);
    ctx.lineTo(i - size, size);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createScorchTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 120);
  grad.addColorStop(0, 'rgba(6, 6, 8, 0.94)');
  grad.addColorStop(0.35, 'rgba(14, 12, 12, 0.82)');
  grad.addColorStop(0.68, 'rgba(24, 22, 22, 0.42)');
  grad.addColorStop(1, 'rgba(18, 18, 20, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();

  // Uneven radial soot & blast streaks
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const len = 62 + Math.random() * 58;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    const sg = ctx.createLinearGradient(14, 0, len, 0);
    sg.addColorStop(0, 'rgba(10, 8, 8, 0.85)');
    sg.addColorStop(1, 'rgba(15, 14, 14, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(len * 0.5, 0, len * 0.48, 3 + Math.random() * 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export class ArenaWorld {
  constructor(scene) {
    this.scene = scene;
    this.halfSize = 20;
    this.wallHeight = 11;
    this.currentMap = 'arena';

    this.mapGroup = new THREE.Group();
    this.scene.add(this.mapGroup);

    this.staticMeshes = [];
    this.floorSurfaces = []; // Elevated floor planes { minX, maxX, minZ, maxZ, y }
    this.boxes = []; // AABB colliders { minX, maxX, minY, maxY, minZ, maxZ }
    this.ramps = []; // Walkable 4-way ramps
    this.waterZones = []; // Flowing water volumes { minX, maxX, minZ, maxZ, surfaceY, flowX, flowZ }
    this.waterMeshes = [];
    this.spawnPoints = [];
    this.dummySpawns = [];
    this.sunLight = null;
    this.hemiLight = null;
    this.sunBaseDir = new THREE.Vector3(16, 26, 12);
    this.baseExposure = 1.08;

    this.sawblades = [];
    this.spikePits = [];
    this.barrels = [];
    this.crates = [];
    this.props = [];
    this._propMaterials = new Map();
    this.trafficLanes = [];
    this.trafficCars = [];
    this.explosions = [];
    this.explosionDebris = [];
    this.scorchDecals = [];
    if (this.splashDrops) {
      for (let i = 0; i < this.splashDrops.length; i++) {
        this.splashDrops[i].active = false;
        this.splashMesh.setMatrixAt(i, this._zeroMatrix);
      }
      this.splashMesh.instanceMatrix.needsUpdate = true;
    }
    if (this.waterRipples) {
      for (let i = 0; i < this.waterRipples.length; i++) {
        const wr = this.waterRipples[i];
        this.scene.remove(wr.mesh);
        wr.mesh.material.dispose();
      }
      this.waterRipples.length = 0;
    }
    this.scorchTex = createScorchTexture();
    this.nextPropId = 1;

    this.raycaster = new THREE.Raycaster();
    this._tmpMat4 = new THREE.Matrix4();
    this._tmpAxis = new THREE.Vector3();
    this._tmpQuat = new THREE.Quaternion();
    this._tmpVecA = new THREE.Vector3();
    this._tmpVecB = new THREE.Vector3();
    this._splashObj = new THREE.Object3D();
    this._zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
    this._waterTime = 0;
    this._splashSoundCooldown = 0;

    // 3D Water Splash Droplets & Surface Ripple Rings
    const splashGeo = new THREE.SphereGeometry(0.032, 6, 5);
    const splashMat = new THREE.MeshStandardMaterial({
      color: 0xdcf4ff,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.78,
    });
    this.splashMesh = new THREE.InstancedMesh(splashGeo, splashMat, 240);
    this.splashMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.splashMesh.frustumCulled = false;
    this.scene.add(this.splashMesh);
    this.splashDrops = [];
    for (let i = 0; i < 240; i++) {
      this.splashDrops.push({
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        scale: 1,
        age: 0,
        maxAge: 0.8,
        surfaceY: 0,
      });
      this.splashMesh.setMatrixAt(i, this._zeroMatrix);
    }
    this.splashCursor = 0;
    this.waterRipples = [];
    this.waterRippleGeo = new THREE.RingGeometry(0.14, 0.24, 20);
    this.loadMap('arena');
  }

  clearMap() {
    while (this.mapGroup.children.length > 0) {
      const child = this.mapGroup.children[0];
      this.mapGroup.remove(child);
    }
    for (const s of this.sawblades) this.scene.remove(s.group);
    for (const b of this.barrels) this.scene.remove(b.group);
    for (const c of this.crates) this.scene.remove(c.group);
    for (const p of this.props) this.scene.remove(p.group);
    for (const car of this.trafficCars) {
      this.mapGroup.remove(car.group);
      if (car.bodyMat) car.bodyMat.dispose();
    }
    for (const d of this.scorchDecals) {
      this.scene.remove(d);
      d.geometry.dispose();
      d.material.dispose();
    }
    for (const db of this.explosionDebris) {
      this.scene.remove(db.mesh);
      db.mesh.material.dispose();
    }
    for (const e of this.explosions) {
      if (e.light) this.scene.remove(e.light);
      if (e.coreFlash) this.scene.remove(e.coreFlash);
      if (e.shockwave) this.scene.remove(e.shockwave);
      for (const fb of e.fireballs) this.scene.remove(fb.mesh);
      for (const sm of e.smokePuffs) this.scene.remove(sm.mesh);
    }

    this.staticMeshes = [];
    this.floorSurfaces = [];
    this.boxes = [];
    this.ramps = [];
    this.waterZones = [];
    this.waterMeshes = [];
    this.spawnPoints = [];
    this.dummySpawns = [];
    this.sunLight = null;
    this.hemiLight = null;
    this.sawblades = [];
    this.spikePits = [];
    this.barrels = [];
    this.crates = [];
    this.props = [];
    this.trafficLanes = [];
    this.trafficCars = [];
    this.explosions = [];
    this.explosionDebris = [];
    this.scorchDecals = [];
    if (this.splashDrops) {
      for (let i = 0; i < this.splashDrops.length; i++) {
        this.splashDrops[i].active = false;
        this.splashMesh.setMatrixAt(i, this._zeroMatrix);
      }
      this.splashMesh.instanceMatrix.needsUpdate = true;
    }
    if (this.waterRipples) {
      for (let i = 0; i < this.waterRipples.length; i++) {
        const wr = this.waterRipples[i];
        this.scene.remove(wr.mesh);
        wr.mesh.material.dispose();
      }
      this.waterRipples.length = 0;
    }
  }

  loadMap(mapId = 'arena') {
    this.clearMap();
    this.currentMap = MAP_DEFS[mapId] ? mapId : 'arena';
    buildMap(this, this.currentMap);
  }

  _addLight(light) {
    this.mapGroup.add(light);
    return light;
  }

  _addFloor(width, depth, y, mat, cx = 0, cz = 0) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mat);
    mesh.position.set(cx, y, cz);
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    this.mapGroup.add(mesh);
    this.staticMeshes.push(mesh);
    if (y > 0.001) {
      this.floorSurfaces.push({
        minX: cx - width * 0.5,
        maxX: cx + width * 0.5,
        minZ: cz - depth * 0.5,
        maxZ: cz + depth * 0.5,
        y,
      });
    }
    return mesh;
  }

  _addDeco(mesh, castShadow = true, receiveShadow = true) {
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    this.mapGroup.add(mesh);
    return mesh;
  }

  _addTrafficLane(cfg) {
    const lane = {
      ...cfg,
      timer: 0.4 + Math.random() * 1.4,
    };
    this.trafficLanes.push(lane);
    this._spawnTrafficCar(lane, 12 + Math.random() * 22);
    return lane;
  }

  _spawnTrafficCar(lane, initialProgress = 0) {
    const roll = Math.random();
    let label = 'Sedan';
    let bodyHex = 0x991b1b;
    let halfW = 1.0;
    let halfL = 2.1;
    let height = 1.46;
    let cabinH = 0.54;
    let cabinL = 2.15;
    let cabinZ = -0.15;
    let isTaxi = false;
    let isPolice = false;
    let isVan = false;

    if (roll < 0.42) {
      const sedanColors = [0x991b1b, 0x2b4c7e, 0x94a3b8, 0x166534, 0x334155];
      bodyHex = sedanColors[Math.floor(Math.random() * sedanColors.length)];
    } else if (roll < 0.58) {
      label = 'Yellow Cab';
      bodyHex = 0xfacc15;
      height = 1.5;
      isTaxi = true;
    } else if (roll < 0.72) {
      label = 'Police Cruiser';
      bodyHex = 0x111827;
      halfW = 1.02;
      halfL = 2.16;
      height = 1.54;
      cabinL = 2.2;
      isPolice = true;
    } else if (roll < 0.88) {
      label = 'SUV';
      const suvColors = [0x475569, 0x1e3a5f, 0x7c2d12, 0x0f172a];
      bodyHex = suvColors[Math.floor(Math.random() * suvColors.length)];
      halfW = 1.08;
      halfL = 2.28;
      height = 1.78;
      cabinH = 0.72;
      cabinL = 2.85;
      cabinZ = -0.45;
    } else {
      label = 'Delivery Van';
      const vanColors = [0xe2e8f0, 0xd97706, 0x1d4ed8];
      bodyHex = vanColors[Math.floor(Math.random() * vanColors.length)];
      halfW = 1.12;
      halfL = 2.52;
      height = 2.22;
      isVan = true;
    }

    const group = new THREE.Group();
    const baseColor = new THREE.Color(bodyHex);
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.35, metalness: 0.45 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.7 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.85 });
    const bumperMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.6, metalness: 0.3 });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfef08a,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.3,
      roughness: 0.2,
    });

    // Main chassis
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.68, halfL * 2), bodyMat);
    chassis.position.set(0, 0.62, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    group.add(chassis);

    // Front & rear bumpers (local +Z is forward)
    const bumperGeo = new THREE.BoxGeometry(halfW * 2 + 0.06, 0.22, 0.22);
    const frontBumper = new THREE.Mesh(bumperGeo, bumperMat);
    frontBumper.position.set(0, 0.34, halfL + 0.04);
    group.add(frontBumper);
    const rearBumper = new THREE.Mesh(bumperGeo, bumperMat);
    rearBumper.position.set(0, 0.34, -halfL - 0.04);
    group.add(rearBumper);

    // Headlights (front +Z) & Taillights (rear -Z)
    const lightGeo = new THREE.BoxGeometry(0.34, 0.16, 0.08);
    for (const sx of [-1, 1]) {
      const hl = new THREE.Mesh(lightGeo, headlightMat);
      hl.position.set(sx * (halfW - 0.34), 0.68, halfL + 0.02);
      group.add(hl);

      const tl = new THREE.Mesh(lightGeo, taillightMat);
      tl.position.set(sx * (halfW - 0.34), 0.7, -halfL - 0.02);
      group.add(tl);
    }

    let policeLights = null;
    if (isVan) {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.84, 0.72, 1.35), bodyMat);
      cab.position.set(0, 1.3, halfL - 1.35);
      cab.castShadow = true;
      group.add(cab);

      const windshield = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.72, 0.5, 0.1), glassMat);
      windshield.position.set(0, 1.32, halfL - 0.65);
      group.add(windshield);

      const cargo = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.98, 1.24, halfL * 2 - 1.35), bodyMat);
      cargo.position.set(0, 1.56, -0.62);
      cargo.castShadow = true;
      cargo.receiveShadow = true;
      group.add(cargo);
    } else {
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.72, cabinH, cabinL), glassMat);
      cabin.position.set(0, 0.96 + cabinH / 2, cabinZ);
      cabin.castShadow = true;
      group.add(cabin);

      let roofMat = bodyMat;
      if (isPolice) {
        const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.35 });
        roofMat = whiteMat;

        const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.03, 0.56, 1.65), whiteMat);
        doorPanel.position.set(0, 0.64, -0.05);
        group.add(doorPanel);

        const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.26), bumperMat);
        barBase.position.set(0, 0.96 + cabinH + 0.12, cabinZ + 0.15);
        group.add(barBase);

        const redMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0xef4444,
          emissiveIntensity: 2.2,
          roughness: 0.2,
        });
        const blueMat = new THREE.MeshStandardMaterial({
          color: 0x3b82f6,
          emissive: 0x3b82f6,
          emissiveIntensity: 0.2,
          roughness: 0.2,
        });
        const podGeo = new THREE.BoxGeometry(0.42, 0.13, 0.24);
        const redPod = new THREE.Mesh(podGeo, redMat);
        redPod.position.set(-0.34, 0.96 + cabinH + 0.2, cabinZ + 0.15);
        group.add(redPod);

        const bluePod = new THREE.Mesh(podGeo, blueMat);
        bluePod.position.set(0.34, 0.96 + cabinH + 0.2, cabinZ + 0.15);
        group.add(bluePod);

        policeLights = { redMat, blueMat, offset: Math.floor(Math.random() * 2) };
      }

      const roof = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.66, 0.1, cabinL - 0.18), roofMat);
      roof.position.set(0, 0.96 + cabinH + 0.04, cabinZ);
      group.add(roof);

      if (isTaxi) {
        const taxiMat = new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfacc15,
          emissiveIntensity: 1.5,
          roughness: 0.25,
        });
        const taxiSign = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.28), taxiMat);
        taxiSign.position.set(0, 0.96 + cabinH + 0.19, cabinZ + 0.2);
        group.add(taxiSign);
      }
    }

    // 4 wheels
    const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14);
    const wheelZ = halfL - 0.78;
    const wheelX = halfW - 0.04;
    const wheels = [];
    for (const [wx, wz] of [
      [-wheelX, wheelZ],
      [wheelX, wheelZ],
      [-wheelX, -wheelZ],
      [wheelX, -wheelZ],
    ]) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.36, wz);
      wheel.castShadow = true;
      group.add(wheel);
      wheels.push(wheel);
    }

    group.rotation.y = lane.dirZ < 0 ? Math.PI : 0;
    const z = lane.startZ + lane.dirZ * initialProgress;
    group.position.set(lane.x, 0, z);
    this.mapGroup.add(group);

    const speed = THREE.MathUtils.lerp(lane.speedMin, lane.speedMax, Math.random());
    this.trafficCars.push({
      lane,
      group,
      bodyMat,
      baseColor,
      policeLights,
      wheels,
      x: lane.x,
      z,
      dirZ: lane.dirZ,
      speed,
      baseSpeed: speed,
      halfW,
      halfL,
      height,
      label,
      bloodCoat: 0,
      cooldowns: new Map(),
    });
  }

  _addWaterZone(cx, cz, width, length, surfaceY, flowX = 0, flowZ = 0, waterTex = null) {
    const mat = new THREE.MeshStandardMaterial({
      map: waterTex,
      color: waterTex ? 0xffffff : 0x1b6d85,
      transparent: true,
      opacity: 0.82,
      roughness: 0.06,
      metalness: 0.34,
      envMapIntensity: 1.9,
      side: THREE.DoubleSide,
    });
    const geo = new THREE.PlaneGeometry(width, length, 24, 24);
    const basePos = geo.attributes.position.array.slice();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx, surfaceY, cz);
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    mesh.userData = { isWater: true, surfaceY };
    this.mapGroup.add(mesh);

    this.waterZones.push({
      minX: cx - width / 2,
      maxX: cx + width / 2,
      minZ: cz - length / 2,
      maxZ: cz + length / 2,
      surfaceY,
      flowX,
      flowZ,
    });
    this.waterMeshes.push({ mesh, geo, basePos, tex: waterTex, flowX, flowZ, surfaceY });
    return mesh;
  }

  getWaterAt(x, y, z) {
    for (let i = 0; i < this.waterZones.length; i++) {
      const w = this.waterZones[i];
      if (x >= w.minX && x <= w.maxX && z >= w.minZ && z <= w.maxZ && y < w.surfaceY) {
        return w;
      }
    }
    return null;
  }

  raycastWater(origin, dir, maxDist = 60) {
    if (this.waterZones.length === 0 || Math.abs(dir.y) < 0.001) return null;
    let best = null;
    for (let i = 0; i < this.waterZones.length; i++) {
      const w = this.waterZones[i];
      const t = (w.surfaceY - origin.y) / dir.y;
      if (t <= 0.05 || t > maxDist) continue;
      if (best && t >= best.distance) continue;
      const hx = origin.x + dir.x * t;
      const hz = origin.z + dir.z * t;
      if (hx >= w.minX && hx <= w.maxX && hz >= w.minZ && hz <= w.maxZ) {
        best = {
          point: new THREE.Vector3(hx, w.surfaceY, hz),
          distance: t,
          water: w,
        };
      }
    }
    return best;
  }

  spawnWaterSplash(pos, intensity = 1.0, dir = null, audio = null, playerPos = null) {
    if (this.waterZones.length === 0) return;
    let zone = null;
    for (let i = 0; i < this.waterZones.length; i++) {
      const w = this.waterZones[i];
      if (pos.x >= w.minX && pos.x <= w.maxX && pos.z >= w.minZ && pos.z <= w.maxZ) {
        zone = w;
        break;
      }
    }
    if (!zone) return;

    const mag = THREE.MathUtils.clamp(intensity, 0.25, 3.5);
    const count = Math.min(42, Math.round(7 + mag * 12));
    const sy = zone.surfaceY;

    for (let i = 0; i < count; i++) {
      const idx = this.splashCursor;
      this.splashCursor = (this.splashCursor + 1) % this.splashDrops.length;
      const d = this.splashDrops[idx];
      const ang = Math.random() * Math.PI * 2;
      const radSpd = (0.4 + Math.random() * 1.45) * Math.sqrt(mag);
      d.active = true;
      d.x = pos.x + (Math.random() - 0.5) * 0.22 * mag;
      d.y = sy + 0.04;
      d.z = pos.z + (Math.random() - 0.5) * 0.22 * mag;
      d.vx = Math.cos(ang) * radSpd + (dir ? dir.x * 0.6 : zone.flowX * 0.3);
      d.vy = (1.6 + Math.random() * 2.8) * (0.65 + mag * 0.35);
      d.vz = Math.sin(ang) * radSpd + (dir ? dir.z * 0.6 : zone.flowZ * 0.3);
      d.scale = (0.65 + Math.random() * 0.9) * Math.min(1.6, 0.7 + mag * 0.25);
      d.age = 0;
      d.maxAge = 0.55 + Math.random() * 0.45;
      d.surfaceY = sy;
    }

    const ringCount = mag >= 1.2 ? 2 : 1;
    for (let r = 0; r < ringCount; r++) {
      if (this.waterRipples.length >= 36) {
        const old = this.waterRipples.shift();
        this.scene.remove(old.mesh);
        old.mesh.material.dispose();
      }
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xe0f7ff,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const rMesh = new THREE.Mesh(this.waterRippleGeo, rMat);
      rMesh.position.set(pos.x, sy + 0.025 + r * 0.004, pos.z);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.scale.setScalar(0.55 + r * 0.45);
      this.scene.add(rMesh);
      this.waterRipples.push({
        mesh: rMesh,
        age: 0,
        maxAge: 0.75 + mag * 0.22 + r * 0.22,
        maxScale: 2.2 + mag * 1.45 + r * 0.8,
        flowX: zone.flowX,
        flowZ: zone.flowZ,
      });
    }

    if (audio?.playWaterSplash && this._splashSoundCooldown <= 0) {
      const dist = playerPos ? Math.hypot(pos.x - playerPos.x, pos.y - playerPos.y, pos.z - playerPos.z) : 5;
      audio.playWaterSplash(mag, dist);
      this._splashSoundCooldown = 0.06;
    }
  }

  _addStaticBox(cx, cy, cz, sx, sy, sz, mat, opts = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    mesh.position.set(cx, cy, cz);
    mesh.castShadow = opts.noShadow ? false : true;
    mesh.receiveShadow = true;
    if (opts.invisible) mesh.visible = false;
    this.mapGroup.add(mesh);
    this.staticMeshes.push(mesh);

    this.boxes.push({
      minX: cx - sx / 2,
      maxX: cx + sx / 2,
      minY: cy - sy / 2,
      maxY: cy + sy / 2,
      minZ: cz - sz / 2,
      maxZ: cz + sz / 2,
    });
    return mesh;
  }

  _addRamp(cx, cz, width, length, yLow, yHigh, mat, dir = '-z') {
    const rise = yHigh - yLow;
    const isXAxis = dir === '+x' || dir === '-x';
    const horizLen = isXAxis ? width : length;
    const hyp = Math.hypot(horizLen, rise);
    const angle = Math.atan2(rise, horizLen);
    const rampGeo = isXAxis
      ? new THREE.BoxGeometry(hyp, 0.28, length)
      : new THREE.BoxGeometry(width, 0.28, hyp);
    const rampMesh = new THREE.Mesh(rampGeo, mat);
    rampMesh.position.set(cx, (yLow + yHigh) / 2 - 0.12, cz);
    if (dir === '-z') rampMesh.rotation.x = angle;
    else if (dir === '+z') rampMesh.rotation.x = -angle;
    else if (dir === '+x') rampMesh.rotation.z = angle;
    else if (dir === '-x') rampMesh.rotation.z = -angle;
    rampMesh.castShadow = true;
    rampMesh.receiveShadow = true;
    this.mapGroup.add(rampMesh);
    this.staticMeshes.push(rampMesh);

    this.ramps.push({
      minX: cx - width / 2,
      maxX: cx + width / 2,
      minZ: cz - length / 2,
      maxZ: cz + length / 2,
      yLow,
      yHigh,
      dir,
    });
  }

  _evalRamp(r, x, z) {
    const dir = r.dir || '-z';
    const rise = r.yHigh - r.yLow;
    let len, t, nx = 0, ny = 1, nz = 0, dx = 0, dy = 0, dz = 0;

    if (dir === '-z') {
      len = r.maxZ - r.minZ;
      t = THREE.MathUtils.clamp((r.maxZ - z) / len, 0, 1);
      const invHyp = 1 / Math.hypot(len, rise);
      ny = len * invHyp;
      nz = rise * invHyp;
      dy = -rise * invHyp;
      dz = len * invHyp;
    } else if (dir === '+z') {
      len = r.maxZ - r.minZ;
      t = THREE.MathUtils.clamp((z - r.minZ) / len, 0, 1);
      const invHyp = 1 / Math.hypot(len, rise);
      ny = len * invHyp;
      nz = -rise * invHyp;
      dy = -rise * invHyp;
      dz = -len * invHyp;
    } else if (dir === '+x') {
      len = r.maxX - r.minX;
      t = THREE.MathUtils.clamp((x - r.minX) / len, 0, 1);
      const invHyp = 1 / Math.hypot(len, rise);
      nx = -rise * invHyp;
      ny = len * invHyp;
      dx = -len * invHyp;
      dy = -rise * invHyp;
    } else {
      // '-x'
      len = r.maxX - r.minX;
      t = THREE.MathUtils.clamp((r.maxX - x) / len, 0, 1);
      const invHyp = 1 / Math.hypot(len, rise);
      nx = rise * invHyp;
      ny = len * invHyp;
      dx = len * invHyp;
      dy = -rise * invHyp;
    }

    return {
      rampY: THREE.MathUtils.lerp(r.yLow, r.yHigh, t),
      normal: new THREE.Vector3(nx, ny, nz),
      downslopeDir: new THREE.Vector3(dx, dy, dz),
      slopeSin: rise / Math.hypot(len, rise),
    };
  }

  _addSpikePit(cx, cz, sx, sz) {
    const grp = new THREE.Group();
    grp.position.set(cx, 0, cz);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(sx, 0.08, sz),
      new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.7, metalness: 0.4 })
    );
    base.position.y = 0.04;
    base.receiveShadow = true;
    grp.add(base);

    const spikeGeo = new THREE.ConeGeometry(0.08, 0.72, 6);
    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      roughness: 0.28,
      metalness: 0.85,
    });

    for (let x = -sx / 2 + 0.35; x <= sx / 2 - 0.35; x += 0.55) {
      for (let z = -sz / 2 + 0.35; z <= sz / 2 - 0.35; z += 0.55) {
        const sp = new THREE.Mesh(spikeGeo, spikeMat);
        sp.position.set(x, 0.4, z);
        sp.castShadow = true;
        grp.add(sp);
      }
    }
    this.mapGroup.add(grp);
    this.spikePits.push({
      minX: cx - sx / 2,
      maxX: cx + sx / 2,
      minZ: cz - sz / 2,
      maxZ: cz + sz / 2,
      height: 0.78,
      cooldowns: new Map(),
    });
  }

  spawnSawblade(pos, customId = null) {
    const id = customId || `saw_${this.nextPropId++}`;
    const grp = new THREE.Group();
    grp.position.set(pos.x, pos.y, pos.z);

    // Base housing
    const housing = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.38, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.6, metalness: 0.5 })
    );
    housing.position.y = 0.19;
    housing.castShadow = true;
    grp.add(housing);

    // Spinning notched metal disc
    const discGroup = new THREE.Group();
    discGroup.position.set(0, 0.92, 0);

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 0.055, 24),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 })
    );
    disc.rotation.x = Math.PI / 2;
    disc.castShadow = true;
    discGroup.add(disc);

    // Saw teeth around perimeter
    const toothGeo = new THREE.ConeGeometry(0.11, 0.22, 4);
    const toothMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.85 });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const tooth = new THREE.Mesh(toothGeo, toothMat);
      tooth.position.set(Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0);
      tooth.rotation.z = a - Math.PI / 2 - 0.35;
      discGroup.add(tooth);
    }

    // Center red hub
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.4, metalness: 0.4 })
    );
    hub.rotation.x = Math.PI / 2;
    discGroup.add(hub);

    grp.add(discGroup);
    this.scene.add(grp);

    const saw = {
      id,
      group: grp,
      discGroup,
      discMat: disc.material,
      bloodCoat: 0,
      pos: grp.position,
      radius: 1.05,
      cooldowns: new Map(),
    };
    this.sawblades.push(saw);
    return saw;
  }

  spawnBarrel(pos, customId = null) {
    const id = customId || `barrel_${this.nextPropId++}`;
    const grp = new THREE.Group();
    grp.position.set(pos.x, Math.max(0.56, pos.y), pos.z);

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 1.12, 14),
      new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.42, metalness: 0.38 })
    );
    body.castShadow = true;
    body.receiveShadow = true;

    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.368, 0.368, 0.22, 14),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
    );
    grp.add(body, stripe);
    this.scene.add(grp);

    const barrel = {
      id,
      type: 'barrel',
      group: grp,
      hitMesh: body,
      pos: grp.position,
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      halfX: 0.36,
      halfY: 0.56,
      halfZ: 0.36,
      radius: 0.44,
      halfH: 0.56,
      mass: 2.2,
      hp: 30,
      exploded: false,
      _thudCooldown: 0,
    };
    body.userData = { prop: barrel, propId: id };
    stripe.userData = body.userData;
    this.barrels.push(barrel);
    return barrel;
  }

  spawnCrate(pos, customId = null) {
    const id = customId || `crate_${this.nextPropId++}`;
    const mat = new THREE.MeshStandardMaterial({ color: 0x7c5c3e, roughness: 0.82 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), mat);
    mesh.position.set(pos.x, Math.max(0.45, pos.y), pos.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);

    const crate = {
      id,
      type: 'crate',
      group: mesh,
      hitMesh: mesh,
      pos: mesh.position,
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      halfX: 0.45,
      halfY: 0.45,
      halfZ: 0.45,
      radius: 0.52,
      halfH: 0.45,
      mass: 1.8,
      hp: 120,
      _thudCooldown: 0,
    };
    mesh.userData = { prop: crate, propId: id };
    this.crates.push(crate);
    return crate;
  }

  _getPropMat(key, opts) {
    let mat = this._propMaterials.get(key);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial(opts);
      this._propMaterials.set(key, mat);
    }
    return mat;
  }

  _getPropExtents(p) {
    const hx0 = p.halfX ?? (p.type === 'barrel' ? 0.36 : p.halfH ?? 0.45);
    const hy0 = p.halfY ?? p.halfH ?? 0.45;
    const hz0 = p.halfZ ?? hx0;
    this._tmpMat4.makeRotationFromQuaternion(p.group.quaternion);
    const e = this._tmpMat4.elements;
    return {
      ex: Math.abs(e[0]) * hx0 + Math.abs(e[4]) * hy0 + Math.abs(e[8]) * hz0,
      ey: Math.abs(e[1]) * hx0 + Math.abs(e[5]) * hy0 + Math.abs(e[9]) * hz0,
      ez: Math.abs(e[2]) * hx0 + Math.abs(e[6]) * hy0 + Math.abs(e[10]) * hz0,
    };
  }

  _getPropBox(p) {
    const { ex, ey, ez } = this._getPropExtents(p);
    return { hx: ex, hy: ey, hz: ez };
  }

  _resolvePropWorldCollision(prop, hx, hy, hz) {
    let cx = prop.pos.x;
    let cy = prop.pos.y;
    let cz = prop.pos.z;
    let collided = false;
    let grounded = false;
    const normal = new THREE.Vector3(0, 1, 0);

    // 1. Main Floor (y = 0)
    if (cy - hy < 0) {
      cy = hy;
      collided = true;
      grounded = true;
      normal.set(0, 1, 0);
    }

    // 2. Walkable 4-way Ramp surface
    for (let i = 0; i < this.ramps.length; i++) {
      const r = this.ramps[i];
      if (cx >= r.minX - hx && cx <= r.maxX + hx && cz >= r.minZ - hz && cz <= r.maxZ + hz) {
        const qx = THREE.MathUtils.clamp(cx, r.minX, r.maxX);
        const qz = THREE.MathUtils.clamp(cz, r.minZ, r.maxZ);
        const ev = this._evalRamp(r, qx, qz);
        if (cy - hy < ev.rampY && cy >= ev.rampY - hy - 0.35) {
          cy = ev.rampY + hy;
          collided = true;
          grounded = true;
          normal.copy(ev.normal);
        }
      }
    }

    // 3. Arena outer walls
    const limX = this.halfSize - hx;
    const limZ = this.halfSize - hz;
    if (cx < -limX) { cx = -limX; collided = true; normal.set(1, 0, 0); }
    else if (cx > limX) { cx = limX; collided = true; normal.set(-1, 0, 0); }
    if (cz < -limZ) { cz = -limZ; collided = true; normal.set(0, 0, 1); }
    else if (cz > limZ) { cz = limZ; collided = true; normal.set(0, 0, -1); }

    // 4. Static boxes (AABB-vs-oriented-extents minimum penetration resolution)
    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      const ox = Math.min(cx + hx, b.maxX) - Math.max(cx - hx, b.minX);
      if (ox <= 0) continue;
      const oy = Math.min(cy + hy, b.maxY) - Math.max(cy - hy, b.minY);
      if (oy <= 0) continue;
      const oz = Math.min(cz + hz, b.maxZ) - Math.max(cz - hz, b.minZ);
      if (oz <= 0) continue;

      collided = true;
      if (oy <= ox && oy <= oz) {
        const boxCenterY = (b.minY + b.maxY) * 0.5;
        if (cy >= boxCenterY) {
          cy += oy;
          grounded = true;
          normal.set(0, 1, 0);
        } else {
          cy -= oy;
          normal.set(0, -1, 0);
        }
      } else if (ox <= oz) {
        const boxCenterX = (b.minX + b.maxX) * 0.5;
        if (cx >= boxCenterX) {
          cx += ox;
          normal.set(1, 0, 0);
        } else {
          cx -= ox;
          normal.set(-1, 0, 0);
        }
      } else {
        const boxCenterZ = (b.minZ + b.maxZ) * 0.5;
        if (cz >= boxCenterZ) {
          cz += oz;
          normal.set(0, 0, 1);
        } else {
          cz -= oz;
          normal.set(0, 0, -1);
        }
      }
    }

    return { x: cx, y: cy, z: cz, collided, grounded, normal };
  }

  _applyGroundedPropSettling(prop, normal, dt) {
    // Pick whichever local face axis is ALREADY closest to the surface normal (never force upright!)
    this._tmpMat4.makeRotationFromQuaternion(prop.group.quaternion);
    const e = this._tmpMat4.elements;
    const candidates = [
      { idx: 0, sx: 1, x: e[0], y: e[1], z: e[2] },
      { idx: 0, sx: -1, x: -e[0], y: -e[1], z: -e[2] },
      { idx: 1, sx: 1, x: e[4], y: e[5], z: e[6] },
      { idx: 1, sx: -1, x: -e[4], y: -e[5], z: -e[6] },
      { idx: 2, sx: 1, x: e[8], y: e[9], z: e[10] },
      { idx: 2, sx: -1, x: -e[8], y: -e[9], z: -e[10] },
    ];
    let best = candidates[0];
    let bestDot = -2;
    for (let i = 0; i < 6; i++) {
      const c = candidates[i];
      const d = c.x * normal.x + c.y * normal.y + c.z * normal.z;
      if (d > bestDot) {
        bestDot = d;
        best = c;
      }
    }

    if (prop.type === 'barrel' && best.idx !== 1) {
      // Sideways cylinder: flatten cylinder axis horizontal (perpendicular to ground normal) & roll with velocity
      const ax = this._tmpVecA.set(e[4], e[5], e[6]);
      const aDotN = ax.dot(normal);
      const horizTarget = this._tmpVecB.copy(ax).addScaledVector(normal, -aDotN);
      if (horizTarget.lengthSq() > 0.0001) {
        const flattenTorque = this._tmpAxis.crossVectors(ax, horizTarget);
        prop.rotVel.addScaledVector(flattenTorque, 22.0 * dt);
      }
      // Rolling coupling around normal x horizVel
      const rollTorque = this._tmpVecB.crossVectors(normal, prop.vel);
      const rRadius = 0.36;
      const targetOmegaX = rollTorque.x / rRadius;
      const targetOmegaZ = rollTorque.z / rRadius;
      prop.rotVel.x = THREE.MathUtils.lerp(prop.rotVel.x, targetOmegaX, Math.min(1, 9 * dt));
      prop.rotVel.z = THREE.MathUtils.lerp(prop.rotVel.z, targetOmegaZ, Math.min(1, 9 * dt));
      prop.vel.x *= Math.max(0, 1 - 1.45 * dt);
      prop.vel.z *= Math.max(0, 1 - 1.45 * dt);
      prop.rotVel.y *= Math.exp(-5.0 * dt);
      if (prop.vel.lengthSq() < 0.0016 && prop.rotVel.lengthSq() < 0.0025 && Math.abs(aDotN) < 0.05) {
        prop.vel.x = 0;
        prop.vel.z = 0;
        prop.rotVel.set(0, 0, 0);
      }
      return;
    }

    // Torque from bestAxis -> normal settles the prop flat onto its nearest face (upside-down, side, or upright)
    const curAxis = this._tmpVecA.set(best.x, best.y, best.z);
    const torque = this._tmpVecB.crossVectors(curAxis, normal);
    const settleStrength = bestDot < 0.78 ? 22.0 : 28.0;
    prop.rotVel.addScaledVector(torque, settleStrength * dt);

    prop.vel.x *= Math.max(0, 1 - 5.4 * dt);
    prop.vel.z *= Math.max(0, 1 - 5.4 * dt);
    prop.rotVel.multiplyScalar(Math.exp(-6.2 * dt));

    if (bestDot > 0.996 && prop.vel.x * prop.vel.x + prop.vel.z * prop.vel.z < 0.002 && prop.rotVel.lengthSq() < 0.003) {
      prop.vel.x = 0;
      prop.vel.z = 0;
      prop.rotVel.set(0, 0, 0);
    }
  }

  spawnProp(kind, pos, yaw = 0, customId = null) {
    const id = customId || `prop_${this.nextPropId++}`;
    const grp = new THREE.Group();

    const addBox = (w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (rx || ry || rz) m.rotation.set(rx, ry, rz);
      grp.add(m);
      return m;
    };
    const addCyl = (rt, rb, h, segs, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
      m.position.set(x, y, z);
      if (rx || ry || rz) m.rotation.set(rx, ry, rz);
      grp.add(m);
      return m;
    };
    const addSphere = (r, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      grp.add(m);
      return m;
    };

    // Shared palette materials
    const wood = this._getPropMat('wood', { color: 0x8b5a34, roughness: 0.78 });
    const darkWood = this._getPropMat('darkWood', { color: 0x4a301c, roughness: 0.8 });
    const lightWood = this._getPropMat('lightWood', { color: 0xb98b5c, roughness: 0.75 });
    const metal = this._getPropMat('metal', { color: 0x94a3b8, roughness: 0.35, metalness: 0.65 });
    const darkMetal = this._getPropMat('darkMetal', { color: 0x1e293b, roughness: 0.45, metalness: 0.55 });
    const couchFabric = this._getPropMat('couchFabric', { color: 0x3b5266, roughness: 0.88 });
    const armchairFabric = this._getPropMat('armchairFabric', { color: 0x6b4c3b, roughness: 0.88 });
    const screenMat = this._getPropMat('screenMat', { color: 0x0f172a, roughness: 0.15, metalness: 0.25 });
    const monitorGlow = this._getPropMat('monitorGlow', {
      color: 0x1e3a5f,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });
    const brass = this._getPropMat('brass', { color: 0xd4a348, roughness: 0.35, metalness: 0.7 });
    const lampShade = this._getPropMat('lampShade', {
      color: 0xfef3c7,
      emissive: 0xfde68a,
      emissiveIntensity: 0.85,
      roughness: 0.65,
    });
    const whiteMat = this._getPropMat('whiteMat', { color: 0xf1f5f9, roughness: 0.45 });
    const sheetMat = this._getPropMat('sheetMat', { color: 0xe2e8f0, roughness: 0.85 });
    const blanketMat = this._getPropMat('blanketMat', { color: 0x334155, roughness: 0.88 });
    const pillowMat = this._getPropMat('pillowMat', { color: 0xf8fafc, roughness: 0.85 });
    const stainless = this._getPropMat('stainless', { color: 0xcbd5e1, roughness: 0.28, metalness: 0.72 });
    const terracotta = this._getPropMat('terracotta', { color: 0xb4532a, roughness: 0.85 });
    const soilMat = this._getPropMat('soilMat', { color: 0x3b2818, roughness: 0.95 });
    const leafMat = this._getPropMat('leafMat', { color: 0x2f7a3e, roughness: 0.78 });
    const leafLightMat = this._getPropMat('leafLightMat', { color: 0x459c52, roughness: 0.76 });
    const plasticDark = this._getPropMat('plasticDark', { color: 0x334155, roughness: 0.65 });
    const tealFabric = this._getPropMat('tealFabric', { color: 0x0f766e, roughness: 0.75 });
    const coolerBlue = this._getPropMat('coolerBlue', { color: 0x1d4ed8, roughness: 0.45 });
    const cardboardMat = this._getPropMat('cardboardMat', { color: 0xb88b58, roughness: 0.88 });
    const tapeMat = this._getPropMat('tapeMat', { color: 0xd6b88d, roughness: 0.55 });
    const bookColors = [
      this._getPropMat('bookRed', { color: 0xb91c1c, roughness: 0.78 }),
      this._getPropMat('bookBlue', { color: 0x1d4ed8, roughness: 0.78 }),
      this._getPropMat('bookGreen', { color: 0x15803d, roughness: 0.78 }),
      this._getPropMat('bookAmber', { color: 0xd97706, roughness: 0.78 }),
      this._getPropMat('bookTeal', { color: 0x0f766e, roughness: 0.78 }),
    ];

    let label = 'Prop';
    let halfX = 0.35;
    let halfY = 0.35;
    let halfZ = 0.35;
    let mass = 2.0;

    switch (kind) {
      case 'chair': {
        label = 'Chair';
        halfX = 0.25; halfY = 0.45; halfZ = 0.25; mass = 1.5;
        for (const lx of [-0.19, 0.19]) {
          for (const lz of [-0.19, 0.19]) {
            addBox(0.05, 0.42, 0.05, wood, lx, -0.24, lz);
          }
        }
        addBox(0.46, 0.06, 0.46, wood, 0, 0.0, 0);
        addBox(0.46, 0.45, 0.06, wood, 0, 0.225, -0.20);
        break;
      }
      case 'couch': {
        label = 'Couch';
        halfX = 1.10; halfY = 0.42; halfZ = 0.46; mass = 6.5;
        for (const lx of [-0.98, 0.98]) {
          for (const lz of [-0.36, 0.36]) {
            addBox(0.06, 0.08, 0.06, darkWood, lx, -0.38, lz);
          }
        }
        addBox(2.16, 0.20, 0.88, couchFabric, 0, -0.24, 0);
        for (const cx of [-0.66, 0, 0.66]) {
          addBox(0.62, 0.13, 0.70, couchFabric, cx, -0.075, 0.06);
        }
        addBox(2.16, 0.48, 0.20, couchFabric, 0, 0.16, -0.34);
        for (const ax of [-0.99, 0.99]) {
          addBox(0.18, 0.34, 0.88, couchFabric, ax, 0.02, 0);
        }
        break;
      }
      case 'armchair': {
        label = 'Armchair';
        halfX = 0.48; halfY = 0.42; halfZ = 0.46; mass = 3.8;
        for (const lx of [-0.38, 0.38]) {
          for (const lz of [-0.36, 0.36]) {
            addBox(0.06, 0.08, 0.06, darkWood, lx, -0.38, lz);
          }
        }
        addBox(0.92, 0.20, 0.86, armchairFabric, 0, -0.24, 0);
        addBox(0.62, 0.13, 0.68, armchairFabric, 0, -0.075, 0.06);
        addBox(0.92, 0.48, 0.18, armchairFabric, 0, 0.16, -0.34);
        for (const ax of [-0.385, 0.385]) {
          addBox(0.15, 0.34, 0.86, armchairFabric, ax, 0.02, 0);
        }
        break;
      }
      case 'coffee_table': {
        label = 'Coffee Table';
        halfX = 0.65; halfY = 0.24; halfZ = 0.36; mass = 2.8;
        addBox(1.28, 0.06, 0.70, wood, 0, 0.21, 0);
        addBox(1.12, 0.04, 0.54, wood, 0, -0.08, 0);
        for (const lx of [-0.56, 0.56]) {
          for (const lz of [-0.28, 0.28]) {
            addBox(0.06, 0.42, 0.06, darkWood, lx, -0.03, lz);
          }
        }
        break;
      }
      case 'dining_table': {
        label = 'Dining Table';
        halfX = 0.90; halfY = 0.38; halfZ = 0.55; mass = 5.5;
        addBox(1.78, 0.07, 1.08, lightWood, 0, 0.345, 0);
        addBox(1.60, 0.08, 0.92, wood, 0, 0.27, 0);
        for (const lx of [-0.78, 0.78]) {
          for (const lz of [-0.44, 0.44]) {
            addBox(0.08, 0.70, 0.08, wood, lx, -0.03, lz);
          }
        }
        break;
      }
      case 'tv': {
        label = 'Flatscreen TV';
        halfX = 0.65; halfY = 0.42; halfZ = 0.12; mass = 2.4;
        addBox(1.28, 0.72, 0.05, darkMetal, 0, 0.06, 0);
        addBox(1.20, 0.64, 0.02, screenMat, 0, 0.06, 0.025);
        addBox(0.12, 0.14, 0.06, darkMetal, 0, -0.32, 0);
        addBox(0.46, 0.04, 0.22, darkMetal, 0, -0.40, 0);
        break;
      }
      case 'tv_stand': {
        label = 'TV Stand';
        halfX = 0.85; halfY = 0.28; halfZ = 0.26; mass = 4.5;
        addBox(1.68, 0.05, 0.50, darkWood, 0, 0.255, 0);
        addBox(1.64, 0.04, 0.48, darkWood, 0, -0.20, 0);
        addBox(1.56, 0.03, 0.44, darkWood, 0, 0.02, 0);
        for (const sx of [-0.80, 0.80]) {
          addBox(0.05, 0.42, 0.48, darkWood, sx, 0.02, 0);
        }
        addBox(1.60, 0.40, 0.03, darkWood, 0, 0.02, -0.22);
        for (const dx of [-0.52, 0.52]) {
          addBox(0.48, 0.36, 0.03, wood, dx, 0.02, 0.23);
          addBox(0.03, 0.10, 0.03, metal, dx + (dx < 0 ? 0.18 : -0.18), 0.02, 0.255);
        }
        for (const lx of [-0.74, 0.74]) {
          for (const lz of [-0.18, 0.18]) {
            addBox(0.06, 0.08, 0.06, metal, lx, -0.24, lz);
          }
        }
        break;
      }
      case 'lamp': {
        label = 'Floor Lamp';
        halfX = 0.22; halfY = 0.78; halfZ = 0.22; mass = 1.6;
        addCyl(0.18, 0.20, 0.04, 10, brass, 0, -0.76, 0);
        addCyl(0.024, 0.024, 1.24, 8, brass, 0, -0.14, 0);
        addCyl(0.14, 0.22, 0.34, 12, lampShade, 0, 0.58, 0);
        break;
      }
      case 'bookshelf': {
        label = 'Bookshelf';
        halfX = 0.52; halfY = 0.85; halfZ = 0.20; mass = 5.2;
        addBox(1.02, 1.68, 0.03, darkWood, 0, 0, -0.18);
        for (const sx of [-0.49, 0.49]) {
          addBox(0.04, 1.68, 0.38, wood, sx, 0, 0);
        }
        const shelfYs = [-0.82, -0.41, 0.0, 0.41, 0.82];
        for (const sy of shelfYs) {
          addBox(0.94, 0.04, 0.36, wood, 0, sy, 0);
        }
        // Colorful book rows
        const rows = [
          { y: -0.25, count: 6, startX: -0.38 },
          { y: 0.16, count: 5, startX: -0.25 },
          { y: 0.57, count: 6, startX: -0.35 },
        ];
        rows.forEach((row, rIdx) => {
          for (let i = 0; i < row.count; i++) {
            const bh = 0.24 + ((i + rIdx) % 3) * 0.035;
            const bm = bookColors[(i + rIdx * 2) % bookColors.length];
            addBox(0.075, bh, 0.24, bm, row.startX + i * 0.095, row.y - (0.28 - bh) * 0.5, 0.02);
          }
        });
        break;
      }
      case 'bed': {
        label = 'Bed';
        halfX = 0.82; halfY = 0.42; halfZ = 1.05; mass = 7.5;
        for (const lx of [-0.74, 0.74]) {
          for (const lz of [-0.94, 0.94]) {
            addBox(0.07, 0.10, 0.07, darkWood, lx, -0.37, lz);
          }
        }
        addBox(1.62, 0.16, 2.04, darkWood, 0, -0.24, 0);
        addBox(1.64, 0.64, 0.08, darkWood, 0, 0.08, -1.00);
        addBox(1.52, 0.20, 1.92, sheetMat, 0, -0.06, 0.02);
        addBox(1.56, 0.08, 1.26, blanketMat, 0, 0.04, 0.34);
        for (const px of [-0.38, 0.38]) {
          addBox(0.56, 0.10, 0.34, pillowMat, px, 0.09, -0.72);
        }
        break;
      }
      case 'nightstand': {
        label = 'Nightstand';
        halfX = 0.26; halfY = 0.28; halfZ = 0.24; mass = 2.2;
        addBox(0.50, 0.42, 0.46, wood, 0, 0.02, 0);
        addBox(0.52, 0.04, 0.48, lightWood, 0, 0.25, 0);
        for (const dy of [-0.07, 0.12]) {
          addBox(0.42, 0.15, 0.03, lightWood, 0, dy, 0.23);
          addBox(0.08, 0.025, 0.03, metal, 0, dy, 0.25);
        }
        for (const lx of [-0.20, 0.20]) {
          for (const lz of [-0.18, 0.18]) {
            addBox(0.05, 0.09, 0.05, darkWood, lx, -0.235, lz);
          }
        }
        break;
      }
      case 'desk': {
        label = 'Desk';
        halfX = 0.72; halfY = 0.38; halfZ = 0.36; mass = 4.5;
        addBox(1.42, 0.06, 0.70, lightWood, 0, 0.35, 0);
        addBox(0.06, 0.70, 0.64, darkWood, -0.65, -0.03, 0);
        addBox(0.36, 0.70, 0.64, wood, 0.50, -0.03, 0);
        addBox(1.12, 0.32, 0.04, darkWood, -0.08, 0.14, -0.28);
        for (const dy of [-0.14, 0.10]) {
          addBox(0.30, 0.18, 0.03, lightWood, 0.50, dy, 0.32);
          addBox(0.10, 0.025, 0.03, metal, 0.50, dy, 0.34);
        }
        break;
      }
      case 'monitor': {
        label = 'PC Monitor';
        halfX = 0.34; halfY = 0.24; halfZ = 0.11; mass = 1.4;
        addBox(0.66, 0.38, 0.04, darkMetal, 0, 0.05, 0);
        addBox(0.61, 0.33, 0.015, monitorGlow, 0, 0.05, 0.02);
        addBox(0.07, 0.14, 0.05, darkMetal, 0, -0.15, 0);
        addBox(0.24, 0.025, 0.18, darkMetal, 0, -0.225, 0);
        break;
      }
      case 'fridge': {
        label = 'Refrigerator';
        halfX = 0.42; halfY = 0.88; halfZ = 0.40; mass = 8.5;
        addBox(0.82, 1.72, 0.74, stainless, 0, 0, -0.02);
        addBox(0.78, 0.50, 0.05, whiteMat, 0, 0.58, 0.36);
        addBox(0.78, 1.12, 0.05, whiteMat, 0, -0.26, 0.36);
        addBox(0.03, 0.26, 0.04, metal, -0.30, 0.56, 0.40);
        addBox(0.03, 0.42, 0.04, metal, -0.30, -0.05, 0.40);
        break;
      }
      case 'microwave': {
        label = 'Microwave';
        halfX = 0.26; halfY = 0.16; halfZ = 0.18; mass = 1.8;
        addBox(0.50, 0.30, 0.34, stainless, 0, 0, 0);
        addBox(0.31, 0.23, 0.02, screenMat, -0.06, 0, 0.17);
        addBox(0.10, 0.23, 0.02, darkMetal, 0.17, 0, 0.17);
        addBox(0.025, 0.16, 0.03, metal, 0.07, 0, 0.185);
        break;
      }
      case 'stool': {
        label = 'Stool';
        halfX = 0.20; halfY = 0.36; halfZ = 0.20; mass = 1.2;
        addCyl(0.19, 0.19, 0.06, 12, wood, 0, 0.33, 0);
        for (const lx of [-0.11, 0.11]) {
          for (const lz of [-0.11, 0.11]) {
            addBox(0.035, 0.66, 0.035, darkMetal, lx, -0.03, lz);
          }
        }
        addBox(0.24, 0.025, 0.025, darkMetal, 0, -0.14, 0.11);
        addBox(0.24, 0.025, 0.025, darkMetal, 0, -0.14, -0.11);
        addBox(0.025, 0.025, 0.24, darkMetal, 0.11, -0.14, 0);
        addBox(0.025, 0.025, 0.24, darkMetal, -0.11, -0.14, 0);
        break;
      }
      case 'trashcan': {
        label = 'Trash Can';
        halfX = 0.20; halfY = 0.32; halfZ = 0.20; mass = 1.2;
        addCyl(0.19, 0.16, 0.56, 12, plasticDark, 0, -0.04, 0);
        addCyl(0.20, 0.20, 0.06, 12, metal, 0, 0.26, 0);
        addBox(0.12, 0.04, 0.04, darkMetal, 0, 0.30, 0);
        break;
      }
      case 'potted_plant': {
        label = 'Potted Plant';
        halfX = 0.24; halfY = 0.44; halfZ = 0.24; mass = 1.8;
        addCyl(0.18, 0.13, 0.30, 10, terracotta, 0, -0.29, 0);
        addCyl(0.20, 0.19, 0.05, 10, terracotta, 0, -0.14, 0);
        addCyl(0.16, 0.16, 0.03, 10, soilMat, 0, -0.13, 0);
        addCyl(0.03, 0.04, 0.34, 6, wood, 0, 0.02, 0);
        addSphere(0.16, leafMat, 0, 0.22, 0, 1.1, 1.0, 1.1);
        addSphere(0.12, leafLightMat, 0.11, 0.16, 0.08, 1.1, 0.9, 1.1);
        addSphere(0.12, leafLightMat, -0.10, 0.20, -0.08, 1.1, 0.9, 1.1);
        addSphere(0.11, leafMat, 0.04, 0.32, -0.04, 1.0, 1.0, 1.0);
        break;
      }
      case 'grill': {
        label = 'BBQ Grill';
        halfX = 0.48; halfY = 0.54; halfZ = 0.28; mass = 4.0;
        for (const lx of [-0.26, 0.26]) {
          for (const lz of [-0.18, 0.18]) {
            addBox(0.04, 0.56, 0.04, darkMetal, lx, -0.26, lz);
          }
        }
        for (const wz of [-0.21, 0.21]) {
          addCyl(0.07, 0.07, 0.04, 10, plasticDark, -0.26, -0.47, wz, Math.PI / 2, 0, 0);
        }
        addBox(0.54, 0.03, 0.38, metal, 0, -0.30, 0);
        addBox(0.62, 0.24, 0.44, darkMetal, 0, 0.12, 0);
        addBox(0.62, 0.22, 0.44, darkMetal, 0, 0.34, 0);
        addBox(0.36, 0.03, 0.04, metal, 0, 0.34, 0.24);
        addBox(0.22, 0.03, 0.40, metal, 0.38, 0.20, 0);
        break;
      }
      case 'lawn_chair': {
        label = 'Lawn Chair';
        halfX = 0.32; halfY = 0.42; halfZ = 0.34; mass = 1.4;
        for (const lx of [-0.26, 0.26]) {
          for (const lz of [-0.24, 0.24]) {
            addBox(0.035, 0.40, 0.035, whiteMat, lx, -0.22, lz);
          }
          addBox(0.04, 0.04, 0.52, whiteMat, lx, 0.14, 0);
          addBox(0.035, 0.22, 0.035, whiteMat, lx, 0.04, 0.22);
        }
        addBox(0.52, 0.04, 0.48, tealFabric, 0, -0.05, 0.02);
        addBox(0.52, 0.48, 0.04, tealFabric, 0, 0.18, -0.24, -0.18, 0, 0);
        break;
      }
      case 'cooler': {
        label = 'Ice Cooler';
        halfX = 0.32; halfY = 0.22; halfZ = 0.21; mass = 1.6;
        addBox(0.60, 0.36, 0.38, coolerBlue, 0, -0.04, 0);
        addBox(0.63, 0.08, 0.41, whiteMat, 0, 0.18, 0);
        for (const hx of [-0.31, 0.31]) {
          addBox(0.04, 0.06, 0.14, whiteMat, hx, 0.06, 0);
        }
        break;
      }
      case 'cardboard_box':
      default: {
        label = 'Cardboard Box';
        halfX = 0.28; halfY = 0.24; halfZ = 0.28; mass = 0.9;
        addBox(0.54, 0.46, 0.54, cardboardMat, 0, 0, 0);
        addBox(0.08, 0.015, 0.55, tapeMat, 0, 0.232, 0);
        addBox(0.08, 0.10, 0.015, tapeMat, 0, 0.185, 0.272);
        addBox(0.08, 0.10, 0.015, tapeMat, 0, 0.185, -0.272);
        break;
      }
    }

    const prop = {
      id,
      type: 'furniture',
      kind,
      label,
      group: grp,
      hitMesh: null,
      hitMeshes: [],
      pos: grp.position,
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      halfX,
      halfY,
      halfZ,
      halfH: halfY,
      radius: Math.max(halfX, halfY, halfZ),
      mass,
      hp: 160,
      carried: false,
    };

    const hitMeshes = [];
    grp.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.userData = { prop, propId: id };
        hitMeshes.push(obj);
      }
    });
    prop.hitMeshes = hitMeshes;
    prop.hitMesh = hitMeshes[0] || null;

    grp.position.set(pos.x, Math.max(halfY, pos.y), pos.z);
    grp.rotation.y = yaw;
    this.scene.add(grp);
    this.props.push(prop);
    return prop;
  }

  getPropById(id) {
    return (
      this.barrels.find((b) => b.id === id) ||
      this.crates.find((c) => c.id === id) ||
      this.props.find((p) => p.id === id) ||
      null
    );
  }

  getAllPropMeshes() {
    const arr = [];
    for (const b of this.barrels) if (!b.exploded && !b.stashed) arr.push(b.hitMesh);
    for (const c of this.crates) if (!c.stashed) arr.push(c.hitMesh);
    for (const p of this.props) {
      if (p.stashed) continue;
      for (const m of p.hitMeshes) arr.push(m);
    }
    return arr;
  }

  stashPropFromWorld(prop) {
    if (!prop || prop.exploded) return null;
    this.scene.remove(prop.group);
    const list =
      prop.type === 'barrel' ? this.barrels : prop.type === 'crate' ? this.crates : this.props;
    const idx = list.indexOf(prop);
    if (idx >= 0) list.splice(idx, 1);
    prop.carried = false;
    prop.stashed = true;
    prop.vel.set(0, 0, 0);
    if (prop.rotVel) prop.rotVel.set(0, 0, 0);
    return {
      prop,
      id: prop.id,
      type: prop.type,
      kind: prop.kind || prop.type,
      label:
        prop.label ||
        (prop.type === 'barrel' ? 'Explosive Barrel' : 'Physics Crate'),
      mass: prop.mass || 1.2,
    };
  }

  restoreStashedProp(entry, spawnPos, yaw = 0) {
    const prop = entry?.prop;
    if (!prop) return null;
    const list =
      prop.type === 'barrel' ? this.barrels : prop.type === 'crate' ? this.crates : this.props;
    prop.stashed = false;
    prop.carried = false;
    prop.vel.set(0, 0, 0);
    if (prop.rotVel) prop.rotVel.set(0, 0, 0);
    prop.pos.set(spawnPos.x, Math.max(prop.halfH || 0.45, spawnPos.y), spawnPos.z);
    prop.group.rotation.set(0, yaw, 0);
    if (!list.includes(prop)) list.push(prop);
    this.scene.add(prop.group);
    return prop;
  }

  detonateBarrel(barrel, blood, audio, ragdolls, onLocalBlast) {
    if (!barrel || barrel.exploded) return;
    barrel.exploded = true;
    const origin = barrel.pos.clone();

    this.scene.remove(barrel.group);
    const idx = this.barrels.indexOf(barrel);
    if (idx >= 0) this.barrels.splice(idx, 1);

    this.detonateAt(
      origin,
      blood,
      audio,
      ragdolls,
      onLocalBlast,
      7.8,
      'Explosive Barrel',
      'Explosion'
    );
  }

  detonateAt(
    origin,
    blood,
    audio,
    ragdolls,
    onLocalBlast,
    blastRadius = 7.8,
    weaponName = 'Explosive Barrel',
    attackerName = 'Explosion'
  ) {

    // Multi-stage volumetric explosion (flash core, shockwave ring, fireballs, smoke plumes, sparks & shrapnel)
    const light = new THREE.PointLight(0xffb74d, 55, 28);
    light.position.copy(origin).add(new THREE.Vector3(0, 0.75, 0));
    this.scene.add(light);

    const coreFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 14, 12),
      new THREE.MeshBasicMaterial({
        color: 0xfffbeb,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    coreFlash.position.copy(origin);
    this.scene.add(coreFlash);

    const shockwave = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 1.0, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffedd5,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const surf = this.getSurfaceInfoAt(origin.x, origin.z, origin.y + 0.5);
    shockwave.position.set(origin.x, surf.y + 0.08, origin.z);
    shockwave.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), surf.normal);
    this.scene.add(shockwave);

    if (this.getWaterAt(origin.x, origin.y - 0.8, origin.z)) {
      this.spawnWaterSplash(origin, 2.8, null, null, null);
    }

    // 7 billowing fireball clusters
    const fireballs = [];
    const fireballGeo = new THREE.IcosahedronGeometry(0.55, 1);
    for (let i = 0; i < 7; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffb703,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const m = new THREE.Mesh(fireballGeo, mat);
      m.position.copy(origin).add(new THREE.Vector3((Math.random() - 0.5) * 0.4, 0.2, (Math.random() - 0.5) * 0.4));
      this.scene.add(m);
      fireballs.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 3.8,
          1.4 + Math.random() * 2.6,
          (Math.random() - 0.5) * 3.8
        ),
        maxScale: 2.8 + Math.random() * 1.6,
        maxAge: 0.65 + Math.random() * 0.4,
      });
    }

    // 11 rising dark charcoal smoke puffs
    const smokePuffs = [];
    const smokeGeo = new THREE.IcosahedronGeometry(0.65, 1);
    for (let i = 0; i < 11; i++) {
      const shade = 0.1 + Math.random() * 0.08;
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(shade, shade, shade * 1.1),
        roughness: 0.95,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });
      const m = new THREE.Mesh(smokeGeo, mat);
      m.position.copy(origin).add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.25 + Math.random() * 0.4, (Math.random() - 0.5) * 0.8));
      this.scene.add(m);
      smokePuffs.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 2.2,
          1.6 + Math.random() * 1.6,
          (Math.random() - 0.5) * 2.2
        ),
        maxScale: 3.5 + Math.random() * 2.0,
        maxAge: 2.2 + Math.random() * 1.2,
      });
    }

    this.explosions.push({
      light,
      coreFlash,
      shockwave,
      fireballs,
      smokePuffs,
      fireballGeo,
      smokeGeo,
      age: 0,
      maxAge: 3.4,
    });

    // 26 fiery bouncing sparks + 10 tumbling barrel shrapnel fragments
    const sparkGeo = new THREE.BoxGeometry(0.032, 0.032, 0.24);
    for (let i = 0; i < 26; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: Math.random() < 0.5 ? 0xffd166 : 0xfb5607,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const m = new THREE.Mesh(sparkGeo, mat);
      m.position.copy(origin);
      this.scene.add(m);
      const dir = new THREE.Vector3(
        Math.random() - 0.5,
        0.2 + Math.random() * 0.85,
        Math.random() - 0.5
      ).normalize();
      const spd = 10 + Math.random() * 12;
      this.explosionDebris.push({
        mesh: m,
        isSpark: true,
        vel: dir.multiplyScalar(spd),
        rotVel: new THREE.Vector3(0, 0, 0),
        age: 0,
        maxAge: 0.7 + Math.random() * 0.7,
        resting: false,
      });
    }

    const shrapGeo = new THREE.BoxGeometry(0.18, 0.032, 0.14);
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x3b1818 : 0x22252a,
        roughness: 0.6,
        metalness: 0.7,
        transparent: true,
        opacity: 1,
      });
      const m = new THREE.Mesh(shrapGeo, mat);
      m.position.copy(origin);
      this.scene.add(m);
      const dir = new THREE.Vector3(
        Math.random() - 0.5,
        0.35 + Math.random() * 0.75,
        Math.random() - 0.5
      ).normalize();
      const spd = 6 + Math.random() * 9;
      this.explosionDebris.push({
        mesh: m,
        isSpark: false,
        vel: dir.multiplyScalar(spd),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20
        ),
        age: 0,
        maxAge: 4.5 + Math.random() * 1.5,
        resting: false,
      });
    }

    // Textured blast scorch crater aligned flush to surface
    const scorch = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({
        map: this.scorchTex,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    scorch.position.set(origin.x, surf.y, origin.z).addScaledVector(surf.normal, 0.012);
    scorch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), surf.normal);
    scorch.rotateZ(Math.random() * Math.PI * 2);
    this.scene.add(scorch);
    this.scorchDecals.push(scorch);
    if (this.scorchDecals.length > 48) {
      const oldScorch = this.scorchDecals.shift();
      this.scene.remove(oldScorch);
      oldScorch.geometry.dispose();
      oldScorch.material.dispose();
    }

    audio.playExplosion(0);

    // Blast all nearby ragdolls (with dismemberment at close range!)
    for (const r of ragdolls) {
      const pPos = r.getPelvisPosition();
      const delta = pPos.clone().sub(origin);
      const dist = delta.length();
      if (dist < blastRadius) {
        const falloff = 1 - dist / blastRadius;
        const dir = delta.normalize().add(new THREE.Vector3(0, 0.55, 0)).normalize();
        const zone = dist < 3.4 ? 'lLeg' : 'chest';
        r.applyHit({
          zone,
          boneIndex: dist < 3.4 ? 9 : 1,
          point: pPos,
          dir,
          damage: 145 * falloff,
          force: 26 * falloff + 6,
          weaponType: 'explosion',
          canSever: dist < 4.5,
          attackerName,
          weaponName,
        });
        // Extra limb sever + visceral gore burst if right next to barrel
        if (dist < 4.8) {
          blood.spawnGore(pPos, dir, {
            type: 'explosion',
            count: dist < 2.8 ? 22 : 12,
            speed: 9.5 + 6 * falloff,
            spread: 1.05,
          });
          const blastCost = dist < 2.8 ? 20 : 11;
          const blastUsed = r.consumeBlood(blastCost);
          const ratio = blastUsed / blastCost;
          if (ratio > 0.05) {
            blood.spawnBurst(pPos, dir, {
              count: Math.max(1, Math.ceil(36 * ratio)),
              speed: 10 * (0.5 + 0.5 * ratio),
              spread: 0.95,
              arterial: true,
              feedsPool: true,
              poolAmount: 0.045 * ratio,
            });
          }
        }
        if (dist < 2.8) {
          r.applyHit({
            zone: 'rArm',
            boneIndex: 7,
            point: pPos,
            dir,
            damage: 90,
            force: 20,
            weaponType: 'explosion',
            canSever: true,
          });
        }
      }
    }

    // Chain-detonate nearby barrels & fling all nearby props, crates, and furniture
    for (const other of [...this.barrels]) {
      if (other.exploded) continue;
      const d = other.pos.distanceTo(origin);
      if (d < 5.5) {
        setTimeout(() => this.detonateBarrel(other, blood, audio, ragdolls, onLocalBlast), 110);
      }
    }
    for (const p of [...this.barrels, ...this.crates, ...this.props]) {
      if (p.exploded || p.stashed) continue;
      const delta = p.pos.clone().sub(origin);
      const d = delta.length();
      if (d < blastRadius && d > 0.01) {
        const massScale = 1 / Math.pow(p.mass || 1.2, 0.55);
        const falloff = 1 - d / blastRadius;
        const f = falloff * 22 * massScale;
        const impulseDir = delta.normalize().add(new THREE.Vector3(0, 0.65, 0)).normalize();
        p.vel.addScaledVector(impulseDir, f);
        if (!p.rotVel) p.rotVel = new THREE.Vector3();
        p.rotVel.x += (Math.random() - 0.5) * 16 * falloff * massScale;
        p.rotVel.y += (Math.random() - 0.5) * 14 * falloff * massScale;
        p.rotVel.z += (Math.random() - 0.5) * 16 * falloff * massScale;
      }
    }

    if (onLocalBlast) onLocalBlast(origin, blastRadius);
  }

  /**
   * Update spinning sawblades, spike pits, dynamic barrels/crates, and explosion flashes
   */
  update(dt, ragdolls, blood, audio, playerPos, onPlayerDamage) {
    const now = performance.now();

    // 0. Animate flowing water waves, splash droplets & expanding ripple rings
    this._waterTime += dt;
    this._splashSoundCooldown = Math.max(0, this._splashSoundCooldown - dt);
    for (let i = 0; i < this.waterMeshes.length; i++) {
      const wm = this.waterMeshes[i];
      if (wm.tex) {
        wm.tex.offset.x -= wm.flowX * dt * 0.14;
        wm.tex.offset.y += wm.flowZ * dt * 0.14;
      }
      if (wm.geo && wm.basePos) {
        const posAttr = wm.geo.attributes.position;
        const arr = posAttr.array;
        const base = wm.basePos;
        const wt = this._waterTime;
        for (let k = 0; k < arr.length; k += 3) {
          const lx = base[k];
          const ly = base[k + 1];
          arr[k + 2] =
            base[k + 2] +
            Math.sin(lx * 0.55 + wt * 2.1) * 0.042 +
            Math.cos(ly * 0.5 - wt * 1.7) * 0.032;
        }
        posAttr.needsUpdate = true;
      }
    }

    if (this.splashDrops && this.splashMesh) {
      let splashDirty = false;
      for (let i = 0; i < this.splashDrops.length; i++) {
        const d = this.splashDrops[i];
        if (!d.active) continue;
        splashDirty = true;
        d.age += dt;
        d.vy -= 9.81 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        if (d.age >= d.maxAge || d.y < d.surfaceY - 0.08) {
          d.active = false;
          this.splashMesh.setMatrixAt(i, this._zeroMatrix);
          continue;
        }
        const fade = 1 - d.age / d.maxAge;
        const stretch = 1 + Math.min(2.2, Math.abs(d.vy) * 0.16);
        this._splashObj.position.set(d.x, d.y, d.z);
        this._splashObj.scale.set(d.scale * fade, d.scale * fade * stretch, d.scale * fade);
        this._splashObj.updateMatrix();
        this.splashMesh.setMatrixAt(i, this._splashObj.matrix);
      }
      if (splashDirty) this.splashMesh.instanceMatrix.needsUpdate = true;
    }

    if (this.waterRipples && this.waterRipples.length > 0) {
      for (let i = this.waterRipples.length - 1; i >= 0; i--) {
        const r = this.waterRipples[i];
        r.age += dt;
        if (r.age >= r.maxAge) {
          this.scene.remove(r.mesh);
          r.mesh.material.dispose();
          this.waterRipples.splice(i, 1);
          continue;
        }
        const u = r.age / r.maxAge;
        const sc = THREE.MathUtils.lerp(0.6, r.maxScale, 1 - Math.pow(1 - u, 2));
        r.mesh.scale.setScalar(sc);
        r.mesh.position.x += r.flowX * dt * 0.35;
        r.mesh.position.z += r.flowZ * dt * 0.35;
        r.mesh.material.opacity = 0.52 * (1 - u);
      }
    }

    // 1. Update Multi-Stage Volumetric Explosions & Debris
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const e = this.explosions[i];
      e.age += dt;

      // Flickering blast light
      if (e.light) {
        const lt = Math.min(1, e.age / 0.55);
        const flicker = 0.8 + 0.2 * Math.sin(e.age * 55);
        e.light.intensity = lt >= 1 ? 0 : 55 * (1 - lt) * (1 - lt) * flicker;
      }

      // White-hot core flash
      if (e.coreFlash) {
        const ct = e.age / 0.18;
        if (ct >= 1) {
          this.scene.remove(e.coreFlash);
          e.coreFlash.geometry.dispose();
          e.coreFlash.material.dispose();
          e.coreFlash = null;
        } else {
          e.coreFlash.scale.setScalar(1 + ct * 7.5);
          e.coreFlash.material.opacity = 0.96 * (1 - ct);
        }
      }

      // Ground shockwave ring
      if (e.shockwave) {
        const st = e.age / 0.36;
        if (st >= 1) {
          this.scene.remove(e.shockwave);
          e.shockwave.geometry.dispose();
          e.shockwave.material.dispose();
          e.shockwave = null;
        } else {
          e.shockwave.scale.setScalar(0.5 + st * 9.0);
          e.shockwave.material.opacity = 0.78 * (1 - st) * (1 - st);
        }
      }

      // Billowing cooling fireball spheres
      for (let f = e.fireballs.length - 1; f >= 0; f--) {
        const fb = e.fireballs[f];
        const ft = e.age / fb.maxAge;
        if (ft >= 1) {
          this.scene.remove(fb.mesh);
          fb.mesh.material.dispose();
          e.fireballs.splice(f, 1);
        } else {
          fb.vel.multiplyScalar(Math.max(0, 1 - 2.4 * dt));
          fb.mesh.position.addScaledVector(fb.vel, dt);
          fb.mesh.scale.setScalar(0.7 + ft * fb.maxScale);
          if (ft < 0.45) {
            fb.mesh.material.color.setHex(0xffb703).lerp(new THREE.Color(0xfb5607), ft / 0.45);
          } else {
            fb.mesh.material.color.setHex(0xfb5607).lerp(new THREE.Color(0x6b0504), (ft - 0.45) / 0.55);
          }
          fb.mesh.material.opacity = 0.92 * (1 - ft * ft);
        }
      }

      // Rising buoyant smoke plume
      for (let s = e.smokePuffs.length - 1; s >= 0; s--) {
        const sm = e.smokePuffs[s];
        const smt = e.age / sm.maxAge;
        if (smt >= 1) {
          this.scene.remove(sm.mesh);
          sm.mesh.material.dispose();
          e.smokePuffs.splice(s, 1);
        } else {
          sm.vel.x *= Math.max(0, 1 - 1.4 * dt);
          sm.vel.z *= Math.max(0, 1 - 1.4 * dt);
          sm.mesh.position.addScaledVector(sm.vel, dt);
          sm.mesh.scale.setScalar(0.8 + smt * sm.maxScale);
          sm.mesh.material.opacity = 0.76 * (1 - smt);
        }
      }

      if (e.age >= e.maxAge && e.fireballs.length === 0 && e.smokePuffs.length === 0) {
        if (e.light) this.scene.remove(e.light);
        e.fireballGeo.dispose();
        e.smokeGeo.dispose();
        this.explosions.splice(i, 1);
      }
    }

    // 1b. Update bouncing explosion sparks & shrapnel
    for (let i = this.explosionDebris.length - 1; i >= 0; i--) {
      const db = this.explosionDebris[i];
      db.age += dt;
      if (db.age >= db.maxAge) {
        this.scene.remove(db.mesh);
        db.mesh.material.dispose();
        this.explosionDebris.splice(i, 1);
        continue;
      }
      if (!db.resting) {
        const px = db.mesh.position.x;
        const py = db.mesh.position.y;
        const pz = db.mesh.position.z;
        db.vel.y -= 9.81 * dt;
        db.mesh.position.addScaledVector(db.vel, dt);
        if (db.isSpark) {
          if (db.vel.lengthSq() > 0.01) {
            db.mesh.lookAt(db.mesh.position.clone().add(db.vel));
          }
        } else {
          db.mesh.rotation.x += db.rotVel.x * dt;
          db.mesh.rotation.y += db.rotVel.y * dt;
          db.mesh.rotation.z += db.rotVel.z * dt;
        }
        const hit = this.checkPointCollision(
          px, py, pz,
          db.mesh.position.x, db.mesh.position.y, db.mesh.position.z,
          0.03
        );
        if (hit) {
          db.mesh.position.copy(hit.point).addScaledVector(hit.normal, 0.03);
          const vn = db.vel.dot(hit.normal);
          if (vn < 0) {
            db.vel.addScaledVector(hit.normal, -1.45 * vn);
            db.vel.multiplyScalar(db.isSpark ? 0.65 : 0.48);
            db.rotVel.multiplyScalar(0.5);
            if (!db.isSpark && hit.normal.y > 0.7 && db.vel.length() < 0.45) {
              db.resting = true;
            }
          }
        }
      }
      if (db.age > db.maxAge - 0.5) {
        db.mesh.material.opacity = Math.max(0, (db.maxAge - db.age) / 0.5);
      }
    }

    // 2. Spinning Sawblades slice ragdolls & players on contact!
    for (const saw of this.sawblades) {
      saw.discGroup.rotation.z -= dt * 22;

      const bladeCenter = new THREE.Vector3(saw.pos.x, saw.pos.y + 0.92, saw.pos.z);

      for (const r of ragdolls) {
        const lastHit = saw.cooldowns.get(r.id) || 0;
        if (now - lastHit < 220) continue;

        for (let ni = 0; ni < r.nodes.length; ni++) {
          const n = r.nodes[ni];
          const dx = n.x - bladeCenter.x;
          const dy = n.y - bladeCenter.y;
          const dz = n.z - bladeCenter.z;
          if (Math.abs(dz) < 0.34 && dx * dx + dy * dy < saw.radius * saw.radius) {
            saw.cooldowns.set(r.id, now);
            const flingDir = new THREE.Vector3(dx >= 0 ? 0.7 : -0.7, 0.75, (Math.random() - 0.5) * 0.4).normalize();
            const boneIdx = Math.max(0, r.bones.findIndex((b) => b.b === ni || b.a === ni));
            const zone = ni === 3 ? 'head' : (r.bones[boneIdx]?.zone || 'chest');
            const res = r.applyHit({
              zone,
              boneIndex: boneIdx,
              point: new THREE.Vector3(n.x, n.y, n.z),
              dir: flingDir,
              damage: 58,
              force: 15,
              weaponType: 'saw',
              canSever: true,
              attackerName: 'Sawblade',
              weaponName: 'Industrial Saw',
            });
            const distToCam = playerPos ? bladeCenter.distanceTo(playerPos) : 6;
            audio.playFleshHit(1.3, res.severed, res.headshot, distToCam);

            // Coat sawblade disc in crimson blood!
            saw.bloodCoat = Math.min(1, saw.bloodCoat + 0.25);
            saw.discMat.color.setHex(0xcbd5e1).lerp(new THREE.Color(0x7c0810), saw.bloodCoat * 0.78);
            break;
          }
        }
      }

      // Also damages local player if they walk into the sawblade!
      if (playerPos && onPlayerDamage) {
        const lastP = saw.cooldowns.get('local_player') || 0;
        if (now - lastP > 400 && playerPos.distanceTo(bladeCenter) < 1.35) {
          saw.cooldowns.set('local_player', now);
          const hitDir = playerPos.clone().sub(bladeCenter).normalize();
          onPlayerDamage(32, 'Sawblade', 'Industrial Saw', hitDir);
        }
      }
    }

    // 3. Floor Spike Pit shreds ragdolls thrown onto it
    for (const pit of this.spikePits) {
      for (const r of ragdolls) {
        const lastHit = pit.cooldowns.get(r.id) || 0;
        if (now - lastHit < 360) continue;
        const p = r.nodes[0];
        if (p.x > pit.minX && p.x < pit.maxX && p.z > pit.minZ && p.z < pit.maxZ && p.y < 1.05) {
          const speed = Math.hypot(p.x - p.ox, p.y - p.oy, p.z - p.oz) / Math.max(dt, 0.01);
          if (speed > 1.2 || r.state === 'alive') {
            pit.cooldowns.set(r.id, now);
            r.applyHit({
              zone: 'torso',
              boneIndex: 0,
              point: new THREE.Vector3(p.x, p.y - 0.15, p.z),
              dir: new THREE.Vector3(0, 1, 0),
              damage: 46,
              force: 4,
              weaponType: 'slash',
              canSever: false,
              attackerName: 'Spike Pit',
              weaponName: 'Floor Spikes',
            });
            const distToCam = playerPos
              ? Math.hypot(p.x - playerPos.x, p.y - playerPos.y, p.z - playerPos.z)
              : 5;
            audio.playFleshHit(1.1, false, false, distToCam);
          }
        }
      }
    }

    // 4. Dynamic Physics Props (Barrels, Crates & Furniture)
    const dynProps = [...this.barrels, ...this.crates, ...this.props].filter((p) => !p.exploded);
    for (const prop of dynProps) {
      prop._thudCooldown = Math.max(0, (prop._thudCooldown || 0) - dt);
      prop._worldGrounded = false;
      if (!prop.rotVel) prop.rotVel = new THREE.Vector3();

      if (prop.carried) {
        prop.pos.addScaledVector(prop.vel, dt);
        const res = this.resolveSphereCollision(prop.pos.x, prop.pos.y, prop.pos.z, prop.halfH);
        if (res.collided) {
          prop.pos.set(res.x, res.y, res.z);
        }
        prop.vel.multiplyScalar(0.5);
        continue;
      }

      prop.vel.y -= 9.81 * dt;

      const water = this.getWaterAt(prop.pos.x, prop.pos.y, prop.pos.z);
      if (water) {
        if (!prop._wasInWater) {
          this.spawnWaterSplash(prop.pos, Math.min(2.2, 0.7 + Math.abs(prop.vel.y) * 0.18), null, audio, playerPos);
          prop._wasInWater = true;
        }
        const depth = Math.min(1.0, water.surfaceY - prop.pos.y);
        prop.vel.y += 16.5 * depth * dt;
        prop.vel.x += water.flowX * dt * 2.2;
        prop.vel.z += water.flowZ * dt * 2.2;
        prop.vel.multiplyScalar(Math.max(0, 1 - 1.8 * dt));
      } else {
        prop._wasInWater = false;
      }

      prop.pos.addScaledVector(prop.vel, dt);
      const angSpd = prop.rotVel.length();
      if (angSpd > 0.0005) {
        this._tmpAxis.copy(prop.rotVel).divideScalar(angSpd);
        this._tmpQuat.setFromAxisAngle(this._tmpAxis, Math.min(angSpd * dt, 0.45));
        prop.group.quaternion.premultiply(this._tmpQuat).normalize();
      }

      const { hx, hy, hz } = this._getPropBox(prop);
      const res = this._resolvePropWorldCollision(prop, hx, hy, hz);
      if (res.collided) {
        prop.pos.set(res.x, res.y, res.z);
        const distToCam = playerPos ? prop.pos.distanceTo(playerPos) : 6;
        if (res.grounded) {
          prop._worldGrounded = true;
          const impactSpeed = Math.abs(prop.vel.y);
          if (impactSpeed > 2.8 && prop._thudCooldown <= 0) {
            audio?.playBodyThud?.(impactSpeed, distToCam);
            prop._thudCooldown = 0.14;
          }
          if (impactSpeed > 1.4) {
            // Landing impact tumble torque from horizontal momentum
            const horizSpd = Math.hypot(prop.vel.x, prop.vel.z);
            if (horizSpd > 0.35) {
              prop.rotVel.z -= (prop.vel.x / Math.max(0.4, hx)) * 0.25;
              prop.rotVel.x += (prop.vel.z / Math.max(0.4, hz)) * 0.25;
            }
          }
          prop.vel.y = impactSpeed > 1.9 ? -prop.vel.y * 0.28 : 0;

          if (res.normal.y < 0.92) {
            // Slanted roof or ramp: downhill slide acceleration + tumble torque
            const horizLen = Math.hypot(res.normal.x, res.normal.z);
            if (horizLen > 0.001) {
              const sx = res.normal.x / horizLen;
              const sz = res.normal.z / horizLen;
              const slopeFactor = 1 - res.normal.y;
              prop.vel.x += sx * 14.5 * slopeFactor * dt;
              prop.vel.z += sz * 14.5 * slopeFactor * dt;
              prop.rotVel.z -= sx * slopeFactor * 11.5 * dt;
              prop.rotVel.x += sz * slopeFactor * 11.5 * dt;
            }
            prop.vel.x *= Math.max(0, 1 - 1.1 * dt);
            prop.vel.z *= Math.max(0, 1 - 1.1 * dt);
          } else {
            this._applyGroundedPropSettling(prop, res.normal, dt);
          }
        } else {
          // Ricochet off walls with realistic spin torque
          const vn = prop.vel.dot(res.normal);
          if (vn < -2.8 && prop._thudCooldown <= 0) {
            audio?.playBodyThud?.(-vn, distToCam);
            prop._thudCooldown = 0.14;
          }
          if (vn < 0) {
            const tx = prop.vel.x - res.normal.x * vn;
            const ty = prop.vel.y - res.normal.y * vn;
            const tz = prop.vel.z - res.normal.z * vn;
            prop.rotVel.x += (res.normal.y * tz - res.normal.z * ty) * 1.35;
            prop.rotVel.y += (res.normal.z * tx - res.normal.x * tz) * 1.35;
            prop.rotVel.z += (res.normal.x * ty - res.normal.y * tx) * 1.35;
            prop.vel.addScaledVector(res.normal, -1.38 * vn);
          }
        }
      }

      // Fast-moving thrown crate/barrel/furniture smashes ragdolls!
      const speed = prop.vel.length();
      if (speed > 5.5) {
        const hitDist = prop.type === 'furniture' ? Math.max(1.1, (prop.radius || 0.6) + 0.45) : 1.1;
        const dmgScale = prop.type === 'furniture' ? Math.min(2.2, 0.8 + (prop.mass || 1) * 0.25) : 1;
        for (const r of ragdolls) {
          const p = r.getPelvisPosition();
          if (p.distanceTo(prop.pos) < hitDist) {
            r.applyHit({
              zone: 'chest',
              boneIndex: 1,
              point: p,
              dir: prop.vel.clone().normalize(),
              damage: speed * 4.5 * dmgScale,
              force: speed * 1.4,
              weaponType: 'blunt',
              canSever: false,
              attackerName: 'Physics Prop',
              weaponName:
                prop.type === 'furniture'
                  ? 'Thrown ' + prop.label
                  : prop.type === 'crate'
                  ? 'Thrown Crate'
                  : 'Flying Barrel',
            });
            audio.playFleshHit(1.1, false, false, 4);
            prop.vel.multiplyScalar(0.45);
            if (prop.type === 'barrel' && speed > 11) {
              this.detonateBarrel(prop, blood, audio, ragdolls);
            }
            break;
          }
        }
      }
    }

    // 4b. Prop-to-Prop 3D AABB Stacking & Elastic Collisions
    for (let i = 0; i < dynProps.length; i++) {
      const a = dynProps[i];
      const boxA = this._getPropBox(a);
      for (let j = i + 1; j < dynProps.length; j++) {
        const b = dynProps[j];
        if (a.carried && b.carried) continue;
        const boxB = this._getPropBox(b);

        const dx = b.pos.x - a.pos.x;
        const ox = boxA.hx + boxB.hx - Math.abs(dx);
        if (ox <= 0) continue;

        const dz = b.pos.z - a.pos.z;
        const oz = boxA.hz + boxB.hz - Math.abs(dz);
        if (oz <= 0) continue;

        const dy = b.pos.y - a.pos.y;
        const oy = boxA.hy + boxB.hy - Math.abs(dy);
        if (oy <= 0) continue;

        const invA = a.carried ? 0 : 1 / Math.max(0.25, a.mass || 1.2);
        const invB = b.carried ? 0 : 1 / Math.max(0.25, b.mass || 1.2);
        const invSum = invA + invB;
        if (invSum <= 0) continue;

        if (oy <= ox && oy <= oz) {
          // Vertical stacking support
          const topIsB = dy >= 0;
          const top = topIsB ? b : a;
          const bot = topIsB ? a : b;
          const invTop = topIsB ? invB : invA;
          const invBot = topIsB ? invA : invB;
          const botFixed = bot._worldGrounded || bot.carried || invBot === 0;
          const shareTop = botFixed ? 1 : invTop / invSum;
          const shareBot = 1 - shareTop;

          top.pos.y += oy * shareTop;
          bot.pos.y -= oy * shareBot;

          const relVy = top.vel.y - bot.vel.y;
          if (relVy < 0) {
            const impactSpd = -relVy;
            if (impactSpd > 3.2 && top._thudCooldown <= 0) {
              const distToCam = playerPos ? top.pos.distanceTo(playerPos) : 6;
              audio?.playBodyThud?.(impactSpd, distToCam);
              top._thudCooldown = 0.14;
            }
            const rest = impactSpd > 1.8 ? 0.22 : 0;
            if (botFixed) {
              top.vel.y = Math.max(bot.vel.y, impactSpd * rest);
              if (Math.abs(top.vel.y - bot.vel.y) < 0.45) top.vel.y = bot.vel.y;
            } else {
              const jn = (-(1 + rest) * relVy) / invSum;
              top.vel.y += jn * invTop;
              bot.vel.y -= jn * invBot;
            }
            const fric = Math.min(1, 10 * dt);
            top.vel.x = THREE.MathUtils.lerp(top.vel.x, bot.vel.x, fric);
            top.vel.z = THREE.MathUtils.lerp(top.vel.z, bot.vel.z, fric);
            top.rotVel.multiplyScalar(0.75);
          }
        } else {
          // Horizontal collision along minimum penetration axis
          let nx = 0;
          let nz = 0;
          let pen = 0;
          if (ox < oz) {
            nx = dx >= 0 ? 1 : -1;
            pen = ox;
          } else {
            nz = dz >= 0 ? 1 : -1;
            pen = oz;
          }
          a.pos.x -= nx * pen * (invA / invSum);
          a.pos.z -= nz * pen * (invA / invSum);
          b.pos.x += nx * pen * (invB / invSum);
          b.pos.z += nz * pen * (invB / invSum);

          const vn = (b.vel.x - a.vel.x) * nx + (b.vel.z - a.vel.z) * nz;
          if (vn < 0) {
            const relSpeed = -vn;
            const jImp = (-(1 + 0.32) * vn) / invSum;
            a.vel.x -= jImp * invA * nx;
            a.vel.z -= jImp * invA * nz;
            b.vel.x += jImp * invB * nx;
            b.vel.z += jImp * invB * nz;

            const spin = Math.min(5.0, relSpeed * 0.45);
            const vOff = Math.max(-0.5, Math.min(0.5, dy));
            a.rotVel.z += nx * spin * (0.4 + Math.abs(vOff));
            a.rotVel.x -= nz * spin * (0.4 + Math.abs(vOff));
            b.rotVel.z -= nx * spin * (0.4 + Math.abs(vOff));
            b.rotVel.x += nz * spin * (0.4 + Math.abs(vOff));

            if (relSpeed > 2.4 && a._thudCooldown <= 0 && b._thudCooldown <= 0) {
              const distToCam = playerPos ? a.pos.distanceTo(playerPos) : 6;
              audio?.playBodyThud?.(relSpeed, distToCam);
              a._thudCooldown = 0.14;
              b._thudCooldown = 0.14;
            }
          }
        }
      }
    }

    // 4c. Player pushing props horizontally (only when player is beside prop, not standing on top)
    if (playerPos) {
      const playerFeetY = playerPos.y - 0.96;
      const playerHeadY = playerPos.y + 0.72;
      const playerR = 0.38;
      for (const prop of dynProps) {
        if (prop.carried) continue;
        const { hx, hy, hz } = this._getPropBox(prop);
        const propTopY = prop.pos.y + hy;
        const propBotY = prop.pos.y - hy;
        if (playerFeetY >= propTopY - 0.14 || playerHeadY <= propBotY + 0.08) continue;

        const clx = Math.max(prop.pos.x - hx, Math.min(playerPos.x, prop.pos.x + hx));
        const clz = Math.max(prop.pos.z - hz, Math.min(playerPos.z, prop.pos.z + hz));
        const vx = playerPos.x - clx;
        const vz = playerPos.z - clz;
        const dSq = vx * vx + vz * vz;
        if (dSq >= playerR * playerR) continue;

        let px = prop.pos.x - playerPos.x;
        let pz = prop.pos.z - playerPos.z;
        let pen = playerR;
        if (dSq > 1e-6) {
          const dist = Math.sqrt(dSq);
          px = -vx / dist;
          pz = -vz / dist;
          pen = playerR - dist;
        } else {
          const pLen = Math.hypot(px, pz);
          if (pLen > 1e-4) {
            px /= pLen;
            pz /= pLen;
          } else {
            px = 1;
            pz = 0;
          }
        }

        const massScale = 1 / Math.pow(prop.mass || 1.2, 0.6);
        prop.pos.x += px * pen * Math.min(0.85, 0.55 * massScale);
        prop.pos.z += pz * pen * Math.min(0.85, 0.55 * massScale);
        prop.vel.x += px * 4.2 * massScale * Math.min(1, dt * 16);
        prop.vel.z += pz * 4.2 * massScale * Math.min(1, dt * 16);
        prop.rotVel.z -= px * 2.2 * massScale * dt;
        prop.rotVel.x += pz * 2.2 * massScale * dt;
      }
    }
    // 5. Moving Street Traffic (spawning, spacing, despawning & collisions)
    for (const lane of this.trafficLanes) {
      lane.timer -= dt;
      if (lane.timer <= 0) {
        lane.timer = THREE.MathUtils.lerp(lane.spawnMin, lane.spawnMax, Math.random());
        const blocked = this.trafficCars.some(
          (car) => car.lane === lane && Math.abs(car.z - lane.startZ) < 11.5
        );
        if (!blocked) {
          this._spawnTrafficCar(lane, 0);
        }
      }
    }

    for (let i = this.trafficCars.length - 1; i >= 0; i--) {
      const car = this.trafficCars[i];

      // Prevent rear-ending slower cars ahead in the same lane
      let targetSpeed = car.baseSpeed;
      for (let j = 0; j < this.trafficCars.length; j++) {
        if (j === i) continue;
        const other = this.trafficCars[j];
        if (other.lane !== car.lane) continue;
        const gap = (other.z - car.z) * car.dirZ;
        if (gap > 0 && gap < 9.0) {
          targetSpeed = Math.min(targetSpeed, other.speed);
        }
      }
      if (targetSpeed < car.speed) {
        car.speed = Math.min(car.speed, targetSpeed);
      } else {
        car.speed = Math.min(targetSpeed, car.speed + 8.0 * dt);
      }

      car.z += car.dirZ * car.speed * dt;
      car.group.position.z = car.z;

      const wheelSpin = (car.speed * dt) / 0.36;
      for (let w = 0; w < car.wheels.length; w++) {
        car.wheels[w].rotation.x += wheelSpin;
      }

      if (car.policeLights) {
        const flash = Math.floor(now / 140 + car.policeLights.offset) % 2 === 0;
        car.policeLights.redMat.emissiveIntensity = flash ? 2.5 : 0.15;
        car.policeLights.blueMat.emissiveIntensity = flash ? 0.15 : 2.5;
      }

      if ((car.z - car.lane.endZ) * car.dirZ > 0.4) {
        this.mapGroup.remove(car.group);
        if (car.bodyMat) car.bodyMat.dispose();
        this.trafficCars.splice(i, 1);
        continue;
      }

      // Car vs Ragdolls
      if (ragdolls) {
        for (const r of ragdolls) {
          const lastHit = car.cooldowns.get(r.id) || 0;
          if (now - lastHit < 650) continue;

          const checkNodes = [r.nodes[0], r.nodes[1]];
          let hitNode = null;
          let hitIdx = 0;
          for (let ni = 0; ni < checkNodes.length; ni++) {
            const p = checkNodes[ni];
            if (!p) continue;
            if (
              Math.abs(p.x - car.x) < car.halfW + 0.35 &&
              Math.abs(p.z - car.z) < car.halfL + 0.35 &&
              p.y < car.height + 0.25
            ) {
              hitNode = p;
              hitIdx = ni;
              break;
            }
          }

          if (hitNode) {
            car.cooldowns.set(r.id, now);
            const sideSign = hitNode.x >= car.x ? 1 : -1;
            const launchDir = new THREE.Vector3(
              sideSign * 0.55 + (Math.random() - 0.5) * 0.2,
              0.55,
              car.dirZ * 0.85
            ).normalize();
            const impactForce = car.speed * 1.8 + 8;
            const impactDamage = car.speed * 5.2;

            if (r.state === 'alive' || r.state === 'stagger') {
              r._enterFalling?.(true);
            }
            r.applyHit({
              zone: hitIdx === 0 ? 'torso' : 'chest',
              boneIndex: hitIdx,
              point: new THREE.Vector3(hitNode.x, hitNode.y, hitNode.z),
              dir: launchDir,
              damage: impactDamage,
              force: impactForce,
              weaponType: 'blunt',
              canSever: false,
              attackerName: 'Traffic',
              weaponName: car.label,
            });

            for (const n of r.nodes) {
              n.ox -= launchDir.x * impactForce * 0.012;
              n.oy -= launchDir.y * impactForce * 0.012;
              n.oz -= launchDir.z * impactForce * 0.012;
            }

            car.bloodCoat = Math.min(1, car.bloodCoat + 0.28);
            car.bodyMat.color.copy(car.baseColor).lerp(new THREE.Color(0x7c0810), car.bloodCoat * 0.72);

            const distToCam = playerPos
              ? Math.hypot(car.x - playerPos.x, 0.8 - playerPos.y, car.z - playerPos.z)
              : 6;
            if (audio) {
              audio.playBodyThud(car.speed, distToCam);
              audio.playFleshHit(1.2, false, false, distToCam);
            }
          }
        }
      }

      // Car vs Local Player
      if (playerPos && onPlayerDamage) {
        const lastP = car.cooldowns.get('local_player') || 0;
        if (
          now - lastP > 750 &&
          Math.abs(playerPos.x - car.x) < car.halfW + 0.42 &&
          Math.abs(playerPos.z - car.z) < car.halfL + 0.42 &&
          playerPos.y < car.height + 0.45
        ) {
          car.cooldowns.set('local_player', now);
          const hitDir = new THREE.Vector3((playerPos.x >= car.x ? 1 : -1) * 0.4, 0.35, car.dirZ * 0.85).normalize();
          onPlayerDamage(65, 'Traffic', car.label, hitDir);
          if (audio) {
            audio.playBodyThud(car.speed, 0);
          }
        }
      }

      // Car vs Dynamic Props (Barrels, Crates & Furniture)
      for (const prop of [...this.barrels, ...this.crates, ...this.props]) {
        if (prop.exploded || prop.carried) continue;
        if (
          Math.abs(prop.pos.x - car.x) < car.halfW + prop.halfH &&
          Math.abs(prop.pos.z - car.z) < car.halfL + prop.halfH &&
          prop.pos.y < car.height + prop.halfH
        ) {
          const side = prop.pos.x >= car.x ? 1 : -1;
          prop.pos.x = car.x + side * (car.halfW + prop.halfH + 0.05);
          prop.vel.set(
            side * (4.5 + Math.random() * 2.5),
            4.5 + car.speed * 0.25,
            car.dirZ * (car.speed * 0.95 + 4.0)
          );
          if (prop.type === 'barrel' && car.speed > 12) {
            this.detonateBarrel(prop, blood, audio, ragdolls);
          }
        }
      }
    }
  }

  /**
   * Floor height query (handles main floor, elevated platform, and walkable ramp)
   */
  getFloorHeightAt(x, z, currentY = 10, includeProps = false, pad = 0) {
    let h = 0;

    // Elevated floor overlays (e.g. house wood floor, driveway, bridge approach roads)
    for (let i = 0; i < this.floorSurfaces.length; i++) {
      const f = this.floorSurfaces[i];
      if (x >= f.minX - pad && x <= f.maxX + pad && z >= f.minZ - pad && z <= f.maxZ + pad) {
        if (currentY >= f.y - 0.55 && f.y > h) h = f.y;
      }
    }

    // 4-way Ramp height
    for (const r of this.ramps) {
      if (x >= r.minX - pad && x <= r.maxX + pad && z >= r.minZ - pad && z <= r.maxZ + pad) {
        const cx = THREE.MathUtils.clamp(x, r.minX, r.maxX);
        const cz = THREE.MathUtils.clamp(z, r.minZ, r.maxZ);
        const ev = this._evalRamp(r, cx, cz);
        if (currentY >= ev.rampY - 0.65 && ev.rampY > h) h = ev.rampY;
      }
    }

    // Static platform tops
    for (const b of this.boxes) {
      if (x >= b.minX - pad && x <= b.maxX + pad && z >= b.minZ - pad && z <= b.maxZ + pad) {
        if (currentY >= b.maxY - 0.55 && b.maxY > h) {
          h = b.maxY;
        }
      }
    }

    if (includeProps) {
      // Dynamic crates, barrels, & furniture using true rotated world extents
      for (const c of this.crates) {
        const { hx, hy, hz } = this._getPropBox(c);
        const topY = c.pos.y + hy;
        if (
          Math.abs(x - c.pos.x) <= hx + pad &&
          Math.abs(z - c.pos.z) <= hz + pad &&
          currentY >= topY - 0.55 &&
          topY > h
        ) {
          h = topY;
        }
      }

      for (const b of this.barrels) {
        if (b.exploded) continue;
        const { hx, hy, hz } = this._getPropBox(b);
        const topY = b.pos.y + hy;
        if (
          Math.abs(x - b.pos.x) <= hx + pad &&
          Math.abs(z - b.pos.z) <= hz + pad &&
          currentY >= topY - 0.55 &&
          topY > h
        ) {
          h = topY;
        }
      }

      for (const p of this.props) {
        if (p.carried) continue;
        const { hx, hy, hz } = this._getPropBox(p);
        const topY = p.pos.y + hy;
        if (
          Math.abs(x - p.pos.x) <= hx + pad &&
          Math.abs(z - p.pos.z) <= hz + pad &&
          currentY >= topY - 0.55 &&
          topY > h
        ) {
          h = topY;
        }
      }
    }

    return h;
  }

  /**
   * Rich surface query for blood pooling: returns surface type, height, normal, downslope vector, and edge bounds
   */
  getSurfaceInfoAt(x, z, refY = 10) {
    let best = {
      type: 'floor',
      y: 0,
      normal: new THREE.Vector3(0, 1, 0),
      downslopeDir: null,
      slopeSin: 0,
      bounds: null,
    };

    // Elevated floor overlays (house wood floor, driveway, bridge approach roads)
    for (let i = 0; i < this.floorSurfaces.length; i++) {
      const f = this.floorSurfaces[i];
      if (x >= f.minX && x <= f.maxX && z >= f.minZ && z <= f.maxZ) {
        if (refY >= f.y - 0.45 && f.y >= best.y) {
          best = {
            type: 'floor',
            y: f.y,
            normal: new THREE.Vector3(0, 1, 0),
            downslopeDir: null,
            slopeSin: 0,
            bounds: { minX: f.minX, maxX: f.maxX, minZ: f.minZ, maxZ: f.maxZ },
          };
        }
      }
    }

    // Walkable 4-way ramps
    for (let i = 0; i < this.ramps.length; i++) {
      const r = this.ramps[i];
      if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
        const ev = this._evalRamp(r, x, z);
        if (refY >= ev.rampY - 0.55 && ev.rampY >= best.y) {
          best = {
            type: 'ramp',
            y: ev.rampY,
            normal: ev.normal,
            downslopeDir: ev.downslopeDir,
            slopeSin: ev.slopeSin,
            bounds: { minX: r.minX, maxX: r.maxX, minZ: r.minZ, maxZ: r.maxZ },
          };
        }
      }
    }

    // Static platform / barricade / pillar tops
    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
        if (refY >= b.maxY - 0.45 && b.maxY >= best.y) {
          best = {
            type: 'box',
            y: b.maxY,
            normal: new THREE.Vector3(0, 1, 0),
            downslopeDir: null,
            slopeSin: 0,
            bounds: { minX: b.minX, maxX: b.maxX, minZ: b.minZ, maxZ: b.maxZ },
          };
        }
      }
    }

    // Dynamic physics crate tops
    for (let i = 0; i < this.crates.length; i++) {
      const c = this.crates[i];
      const h = c.halfH;
      const topY = c.pos.y + h;
      if (
        Math.abs(x - c.pos.x) <= h &&
        Math.abs(z - c.pos.z) <= h &&
        refY >= topY - 0.35 &&
        topY >= best.y
      ) {
        best = {
          type: 'crate',
          y: topY,
          normal: new THREE.Vector3(0, 1, 0),
          downslopeDir: null,
          slopeSin: 0,
          bounds: {
            minX: c.pos.x - h,
            maxX: c.pos.x + h,
            minZ: c.pos.z - h,
            maxZ: c.pos.z + h,
          },
        };
      }
    }

    return best;
  }

  /**
   * Fast sphere vs arena walls, floor, ramp, static boxes, and optional props collision solver
   */
  resolveSphereCollision(x, y, z, radius, includeProps = false) {
    let cx = x, cy = y, cz = z;
    let collided = false;
    let grounded = false;
    const normal = new THREE.Vector3(0, 1, 0);

    // 1. Main Floor (y = 0) & elevated floor overlays
    if (cy - radius < 0) {
      cy = radius;
      collided = true;
      grounded = true;
      normal.set(0, 1, 0);
    }
    for (let i = 0; i < this.floorSurfaces.length; i++) {
      const f = this.floorSurfaces[i];
      if (
        cx >= f.minX && cx <= f.maxX &&
        cz >= f.minZ && cz <= f.maxZ &&
        cy - radius < f.y && cy >= f.y - 0.35
      ) {
        cy = f.y + radius;
        collided = true;
        grounded = true;
        normal.set(0, 1, 0);
      }
    }

    // 1b. Walkable 4-way Ramp surface (push cleanly along ramp normal)
    for (let i = 0; i < this.ramps.length; i++) {
      const r = this.ramps[i];
      if (
        cx >= r.minX - radius && cx <= r.maxX + radius &&
        cz >= r.minZ - radius && cz <= r.maxZ + radius
      ) {
        const ev = this._evalRamp(r, cx, cz);
        if (cy - radius < ev.rampY && cy >= ev.rampY - 0.55) {
          const pen = (ev.rampY - (cy - radius)) * ev.normal.y;
          cx += ev.normal.x * pen;
          cy += ev.normal.y * pen;
          cz += ev.normal.z * pen;
          collided = true;
          grounded = true;
          normal.copy(ev.normal);
        }
      }
    }

    // 2. Arena outer walls
    const lim = this.halfSize - radius;
    if (cx < -lim) { cx = -lim; collided = true; normal.set(1, 0, 0); }
    else if (cx > lim) { cx = lim; collided = true; normal.set(-1, 0, 0); }
    if (cz < -lim) { cz = -lim; collided = true; normal.set(0, 0, 1); }
    else if (cz > lim) { cz = lim; collided = true; normal.set(0, 0, -1); }

    const resolveAABB = (minX, maxX, minY, maxY, minZ, maxZ) => {
      const closestX = Math.max(minX, Math.min(cx, maxX));
      const closestY = Math.max(minY, Math.min(cy, maxY));
      const closestZ = Math.max(minZ, Math.min(cz, maxZ));

      const dx = cx - closestX;
      const dy = cy - closestY;
      const dz = cz - closestZ;
      const distSq = dx * dx + dy * dy + dz * dz;

      if (distSq < radius * radius) {
        collided = true;
        if (distSq > 0.00001) {
          const dist = Math.sqrt(distSq);
          const pen = radius - dist;
          const nx = dx / dist;
          const ny = dy / dist;
          const nz = dz / dist;
          cx += nx * pen;
          cy += ny * pen;
          cz += nz * pen;
          normal.set(nx, ny, nz);
          if (ny > 0.65) grounded = true;
        } else {
          // Minimum-penetration-axis fallback (never teleport upward through a side wall!)
          const penL = Math.abs(cx - minX);
          const penR = Math.abs(maxX - cx);
          const penB = Math.abs(cy - minY);
          const penT = Math.abs(maxY - cy);
          const penN = Math.abs(cz - minZ);
          const penF = Math.abs(maxZ - cz);
          const minPen = Math.min(penL, penR, penB, penT, penN, penF);

          if (minPen === penT) {
            cy = maxY + radius; grounded = true; normal.set(0, 1, 0);
          } else if (minPen === penL) {
            cx = minX - radius; normal.set(-1, 0, 0);
          } else if (minPen === penR) {
            cx = maxX + radius; normal.set(1, 0, 0);
          } else if (minPen === penN) {
            cz = minZ - radius; normal.set(0, 0, -1);
          } else if (minPen === penF) {
            cz = maxZ + radius; normal.set(0, 0, 1);
          } else {
            cy = minY - radius; normal.set(0, -1, 0);
          }
        }
      }
    };

    // 3. Static boxes (pillars, cover walls, platform sides)
    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      resolveAABB(b.minX, b.maxX, b.minY, b.maxY, b.minZ, b.maxZ);
    }

    // 4. Optional dynamic props (crates, barrels & furniture using true rotated world extents)
    if (includeProps) {
      for (let i = 0; i < this.crates.length; i++) {
        const c = this.crates[i];
        const { hx, hy, hz } = this._getPropBox(c);
        if (
          cy - radius >= c.pos.y + hy - 0.18 &&
          Math.abs(cx - c.pos.x) <= hx + radius * 0.65 &&
          Math.abs(cz - c.pos.z) <= hz + radius * 0.65
        ) {
          if (cy - radius < c.pos.y + hy) {
            cy = c.pos.y + hy + radius;
            collided = true;
            grounded = true;
            normal.set(0, 1, 0);
          }
          continue;
        }
        resolveAABB(
          c.pos.x - hx, c.pos.x + hx,
          c.pos.y - hy, c.pos.y + hy,
          c.pos.z - hz, c.pos.z + hz
        );
      }
      for (let i = 0; i < this.barrels.length; i++) {
        const b = this.barrels[i];
        if (b.exploded) continue;
        const { hx, hy, hz } = this._getPropBox(b);
        if (
          cy - radius >= b.pos.y + hy - 0.18 &&
          Math.abs(cx - b.pos.x) <= hx + radius * 0.65 &&
          Math.abs(cz - b.pos.z) <= hz + radius * 0.65
        ) {
          if (cy - radius < b.pos.y + hy) {
            cy = b.pos.y + hy + radius;
            collided = true;
            grounded = true;
            normal.set(0, 1, 0);
          }
          continue;
        }
        resolveAABB(
          b.pos.x - hx, b.pos.x + hx,
          b.pos.y - hy, b.pos.y + hy,
          b.pos.z - hz, b.pos.z + hz
        );
      }
      for (let i = 0; i < this.props.length; i++) {
        const p = this.props[i];
        if (p.carried) continue;
        const { hx, hy, hz } = this._getPropBox(p);
        if (
          cy - radius >= p.pos.y + hy - 0.18 &&
          Math.abs(cx - p.pos.x) <= hx + radius * 0.65 &&
          Math.abs(cz - p.pos.z) <= hz + radius * 0.65
        ) {
          if (cy - radius < p.pos.y + hy) {
            cy = p.pos.y + hy + radius;
            collided = true;
            grounded = true;
            normal.set(0, 1, 0);
          }
          continue;
        }
        resolveAABB(
          p.pos.x - hx, p.pos.x + hx,
          p.pos.y - hy, p.pos.y + hy,
          p.pos.z - hz, p.pos.z + hz
        );
      }
    }

    return { x: cx, y: cy, z: cz, collided, grounded, normal };
  }

  /**
   * Fast point collision for blood droplets & gibs
   */
  checkPointCollision(px, py, pz, nx, ny, nz, radius = 0.01, includeProps = false) {
    // Elevated floor overlays (e.g. house wood floor at y=0.04, bridge approach at y=0.86)
    let bestFloorY = -1;
    for (let i = 0; i < this.floorSurfaces.length; i++) {
      const f = this.floorSurfaces[i];
      if (
        nx >= f.minX && nx <= f.maxX &&
        nz >= f.minZ && nz <= f.maxZ &&
        ny <= f.y + radius &&
        py >= f.y - 0.25 &&
        f.y > bestFloorY
      ) {
        bestFloorY = f.y;
      }
    }
    if (bestFloorY >= 0) {
      return {
        point: new THREE.Vector3(nx, bestFloorY, nz),
        normal: new THREE.Vector3(0, 1, 0),
      };
    }

    // Main floor
    if (ny <= radius) {
      return {
        point: new THREE.Vector3(nx, 0, nz),
        normal: new THREE.Vector3(0, 1, 0),
      };
    }

    // Walkable 4-way ramps
    for (let i = 0; i < this.ramps.length; i++) {
      const r = this.ramps[i];
      if (nx >= r.minX && nx <= r.maxX && nz >= r.minZ && nz <= r.maxZ) {
        const ev = this._evalRamp(r, nx, nz);
        if (ny <= ev.rampY + radius && py >= ev.rampY - 0.25) {
          return {
            point: new THREE.Vector3(nx, ev.rampY, nz),
            normal: ev.normal,
          };
        }
      }
    }
    // Outer walls
    const lim = this.halfSize - radius;
    if (nx < -lim) return { point: new THREE.Vector3(-this.halfSize, ny, nz), normal: new THREE.Vector3(1, 0, 0) };
    if (nx > lim) return { point: new THREE.Vector3(this.halfSize, ny, nz), normal: new THREE.Vector3(-1, 0, 0) };
    if (nz < -lim) return { point: new THREE.Vector3(nx, ny, -this.halfSize), normal: new THREE.Vector3(0, 0, 1) };
    if (nz > lim) return { point: new THREE.Vector3(nx, ny, this.halfSize), normal: new THREE.Vector3(0, 0, -1) };

    // Static boxes (swept top-face guard first so thin slabs like 2nd-floor decks never tunnel)
    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      if (
        py >= b.maxY - 0.02 &&
        ny <= b.maxY + radius &&
        nx >= b.minX - radius && nx <= b.maxX + radius &&
        nz >= b.minZ - radius && nz <= b.maxZ + radius
      ) {
        return {
          point: new THREE.Vector3(THREE.MathUtils.clamp(nx, b.minX, b.maxX), b.maxY, THREE.MathUtils.clamp(nz, b.minZ, b.maxZ)),
          normal: new THREE.Vector3(0, 1, 0),
        };
      }
      if (
        nx >= b.minX - radius && nx <= b.maxX + radius &&
        ny >= b.minY - radius && ny <= b.maxY + radius &&
        nz >= b.minZ - radius && nz <= b.maxZ + radius
      ) {
        const cx = THREE.MathUtils.clamp(nx, b.minX, b.maxX);
        const cy = THREE.MathUtils.clamp(ny, b.minY, b.maxY);
        const cz = THREE.MathUtils.clamp(nz, b.minZ, b.maxZ);

        // Determine hit face from previous position first
        let face = null;
        if (py >= b.maxY) face = '+y';
        else if (py <= b.minY) face = '-y';
        else if (px <= b.minX) face = '-x';
        else if (px >= b.maxX) face = '+x';
        else if (pz <= b.minZ) face = '-z';
        else if (pz >= b.maxZ) face = '+z';
        else {
          // Fallback: minimum penetration among the 6 faces
          const dMinX = nx - b.minX;
          const dMaxX = b.maxX - nx;
          const dMinY = ny - b.minY;
          const dMaxY = b.maxY - ny;
          const dMinZ = nz - b.minZ;
          const dMaxZ = b.maxZ - nz;
          let minD = dMaxY;
          face = '+y';
          if (dMinY < minD) { minD = dMinY; face = '-y'; }
          if (dMinX < minD) { minD = dMinX; face = '-x'; }
          if (dMaxX < minD) { minD = dMaxX; face = '+x'; }
          if (dMinZ < minD) { minD = dMinZ; face = '-z'; }
          if (dMaxZ < minD) { face = '+z'; }
        }

        if (face === '+y') return { point: new THREE.Vector3(cx, b.maxY, cz), normal: new THREE.Vector3(0, 1, 0) };
        if (face === '-y') return { point: new THREE.Vector3(cx, b.minY, cz), normal: new THREE.Vector3(0, -1, 0) };
        if (face === '-x') return { point: new THREE.Vector3(b.minX, cy, cz), normal: new THREE.Vector3(-1, 0, 0) };
        if (face === '+x') return { point: new THREE.Vector3(b.maxX, cy, cz), normal: new THREE.Vector3(1, 0, 0) };
        if (face === '-z') return { point: new THREE.Vector3(cx, cy, b.minZ), normal: new THREE.Vector3(0, 0, -1) };
        return { point: new THREE.Vector3(cx, cy, b.maxZ), normal: new THREE.Vector3(0, 0, 1) };
      }
    }

    if (includeProps) {
      const checkPropList = (list) => {
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          if (p.carried || p.exploded) continue;
          const { hx, hy, hz } = this._getPropBox(p);
          const minX = p.pos.x - hx;
          const maxX = p.pos.x + hx;
          const minY = p.pos.y - hy;
          const maxY = p.pos.y + hy;
          const minZ = p.pos.z - hz;
          const maxZ = p.pos.z + hz;
          if (
            py >= maxY - 0.02 &&
            ny <= maxY + radius &&
            nx >= minX - radius && nx <= maxX + radius &&
            nz >= minZ - radius && nz <= maxZ + radius
          ) {
            return {
              point: new THREE.Vector3(THREE.MathUtils.clamp(nx, minX, maxX), maxY, THREE.MathUtils.clamp(nz, minZ, maxZ)),
              normal: new THREE.Vector3(0, 1, 0),
            };
          }
          if (
            nx >= minX - radius && nx <= maxX + radius &&
            ny >= minY - radius && ny <= maxY + radius &&
            nz >= minZ - radius && nz <= maxZ + radius
          ) {
            const cx = THREE.MathUtils.clamp(nx, minX, maxX);
            const cy = THREE.MathUtils.clamp(ny, minY, maxY);
            const cz = THREE.MathUtils.clamp(nz, minZ, maxZ);
            if (py >= maxY - radius) return { point: new THREE.Vector3(cx, maxY, cz), normal: new THREE.Vector3(0, 1, 0) };
            const dMinX = Math.abs(nx - minX), dMaxX = Math.abs(maxX - nx);
            const dMinZ = Math.abs(nz - minZ), dMaxZ = Math.abs(maxZ - nz);
            if (Math.min(dMinX, dMaxX) < Math.min(dMinZ, dMaxZ)) {
              return dMinX < dMaxX
                ? { point: new THREE.Vector3(minX, cy, cz), normal: new THREE.Vector3(-1, 0, 0) }
                : { point: new THREE.Vector3(maxX, cy, cz), normal: new THREE.Vector3(1, 0, 0) };
            }
            return dMinZ < dMaxZ
              ? { point: new THREE.Vector3(cx, cy, minZ), normal: new THREE.Vector3(0, 0, -1) }
              : { point: new THREE.Vector3(cx, cy, maxZ), normal: new THREE.Vector3(0, 0, 1) };
          }
        }
        return null;
      };
      const hitProp = checkPropList(this.crates) || checkPropList(this.barrels) || checkPropList(this.props);
      if (hitProp) return hitProp;
    }
    return null;
  }

  /**
   * Resolve exact static surface face, orthonormal basis (uAxis x vAxis = normal),
   * face bounds, and convex/concave adjacent-face wrap descriptors for decals & drips.
   */
  getSurfaceFaceAt(point, normal) {
    const n = normal.clone().normalize();
    if (n.lengthSq() < 0.01) return null;

    // 1. Static boxes
    const tolNormal = 0.16;
    const tolTangent = 0.12;
    let bestBoxFace = null;
    let bestDist = Infinity;

    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      if (n.y > 0.7) {
        const dist = Math.abs(point.y - b.maxY);
        if (
          dist <= tolNormal && dist < bestDist &&
          point.x >= b.minX - tolTangent && point.x <= b.maxX + tolTangent &&
          point.z >= b.minZ - tolTangent && point.z <= b.maxZ + tolTangent
        ) {
          bestDist = dist;
          const maxDepth = b.maxY - b.minY;
          const foldDir = new THREE.Vector3(0, -1, 0);
          bestBoxFace = {
            snappedPoint: new THREE.Vector3(
              THREE.MathUtils.clamp(point.x, b.minX, b.maxX),
              b.maxY,
              THREE.MathUtils.clamp(point.z, b.minZ, b.maxZ)
            ),
            normal: new THREE.Vector3(0, 1, 0),
            uAxis: new THREE.Vector3(1, 0, 0),
            vAxis: new THREE.Vector3(0, 0, -1),
            bounds: { minU: b.minX, maxU: b.maxX, minV: -b.maxZ, maxV: -b.minZ },
            edges: {
              minU: { wrapNormal: new THREE.Vector3(-1, 0, 0), foldDir: foldDir.clone(), maxDepth },
              maxU: { wrapNormal: new THREE.Vector3(1, 0, 0), foldDir: foldDir.clone(), maxDepth },
              minV: { wrapNormal: new THREE.Vector3(0, 0, 1), foldDir: foldDir.clone(), maxDepth },
              maxV: { wrapNormal: new THREE.Vector3(0, 0, -1), foldDir: foldDir.clone(), maxDepth },
            },
          };
        }
      } else if (n.y < -0.7) {
        const dist = Math.abs(point.y - b.minY);
        if (
          dist <= tolNormal && dist < bestDist &&
          point.x >= b.minX - tolTangent && point.x <= b.maxX + tolTangent &&
          point.z >= b.minZ - tolTangent && point.z <= b.maxZ + tolTangent
        ) {
          bestDist = dist;
          bestBoxFace = {
            snappedPoint: new THREE.Vector3(
              THREE.MathUtils.clamp(point.x, b.minX, b.maxX),
              b.minY,
              THREE.MathUtils.clamp(point.z, b.minZ, b.maxZ)
            ),
            normal: new THREE.Vector3(0, -1, 0),
            uAxis: new THREE.Vector3(1, 0, 0),
            vAxis: new THREE.Vector3(0, 0, 1),
            bounds: { minU: b.minX, maxU: b.maxX, minV: b.minZ, maxV: b.maxZ },
            edges: null,
          };
        }
      } else if (n.x > 0.7) {
        const dist = Math.abs(point.x - b.maxX);
        if (
          dist <= tolNormal && dist < bestDist &&
          point.y >= b.minY - tolTangent && point.y <= b.maxY + tolTangent &&
          point.z >= b.minZ - tolTangent && point.z <= b.maxZ + tolTangent
        ) {
          bestDist = dist;
          const dx = b.maxX - b.minX;
          const foldIn = new THREE.Vector3(-1, 0, 0);
          bestBoxFace = {
            snappedPoint: new THREE.Vector3(
              b.maxX,
              THREE.MathUtils.clamp(point.y, b.minY, b.maxY),
              THREE.MathUtils.clamp(point.z, b.minZ, b.maxZ)
            ),
            normal: new THREE.Vector3(1, 0, 0),
            uAxis: new THREE.Vector3(0, 0, -1),
            vAxis: new THREE.Vector3(0, 1, 0),
            bounds: { minU: -b.maxZ, maxU: -b.minZ, minV: b.minY, maxV: b.maxY },
            edges: {
              minU: { wrapNormal: new THREE.Vector3(0, 0, 1), foldDir: foldIn.clone(), maxDepth: dx },
              maxU: { wrapNormal: new THREE.Vector3(0, 0, -1), foldDir: foldIn.clone(), maxDepth: dx },
              maxV: { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: foldIn.clone(), maxDepth: dx },
              minV: b.minY <= 0.08
                ? { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: new THREE.Vector3(1, 0, 0), maxDepth: 2.5 }
                : { wrapNormal: new THREE.Vector3(0, -1, 0), foldDir: foldIn.clone(), maxDepth: dx },
            },
          };
        }
      } else if (n.x < -0.7) {
        const dist = Math.abs(point.x - b.minX);
        if (
          dist <= tolNormal && dist < bestDist &&
          point.y >= b.minY - tolTangent && point.y <= b.maxY + tolTangent &&
          point.z >= b.minZ - tolTangent && point.z <= b.maxZ + tolTangent
        ) {
          bestDist = dist;
          const dx = b.maxX - b.minX;
          const foldIn = new THREE.Vector3(1, 0, 0);
          bestBoxFace = {
            snappedPoint: new THREE.Vector3(
              b.minX,
              THREE.MathUtils.clamp(point.y, b.minY, b.maxY),
              THREE.MathUtils.clamp(point.z, b.minZ, b.maxZ)
            ),
            normal: new THREE.Vector3(-1, 0, 0),
            uAxis: new THREE.Vector3(0, 0, 1),
            vAxis: new THREE.Vector3(0, 1, 0),
            bounds: { minU: b.minZ, maxU: b.maxZ, minV: b.minY, maxV: b.maxY },
            edges: {
              minU: { wrapNormal: new THREE.Vector3(0, 0, -1), foldDir: foldIn.clone(), maxDepth: dx },
              maxU: { wrapNormal: new THREE.Vector3(0, 0, 1), foldDir: foldIn.clone(), maxDepth: dx },
              maxV: { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: foldIn.clone(), maxDepth: dx },
              minV: b.minY <= 0.08
                ? { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: new THREE.Vector3(-1, 0, 0), maxDepth: 2.5 }
                : null,
            },
          };
        }
      } else if (n.z > 0.7) {
        const dist = Math.abs(point.z - b.maxZ);
        if (
          dist <= tolNormal && dist < bestDist &&
          point.x >= b.minX - tolTangent && point.x <= b.maxX + tolTangent &&
          point.y >= b.minY - tolTangent && point.y <= b.maxY + tolTangent
        ) {
          bestDist = dist;
          const dz = b.maxZ - b.minZ;
          const foldIn = new THREE.Vector3(0, 0, -1);
          bestBoxFace = {
            snappedPoint: new THREE.Vector3(
              THREE.MathUtils.clamp(point.x, b.minX, b.maxX),
              THREE.MathUtils.clamp(point.y, b.minY, b.maxY),
              b.maxZ
            ),
            normal: new THREE.Vector3(0, 0, 1),
            uAxis: new THREE.Vector3(1, 0, 0),
            vAxis: new THREE.Vector3(0, 1, 0),
            bounds: { minU: b.minX, maxU: b.maxX, minV: b.minY, maxV: b.maxY },
            edges: {
              minU: { wrapNormal: new THREE.Vector3(-1, 0, 0), foldDir: foldIn.clone(), maxDepth: dz },
              maxU: { wrapNormal: new THREE.Vector3(1, 0, 0), foldDir: foldIn.clone(), maxDepth: dz },
              maxV: { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: foldIn.clone(), maxDepth: dz },
              minV: b.minY <= 0.08
                ? { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: new THREE.Vector3(0, 0, 1), maxDepth: 2.5 }
                : null,
            },
          };
        }
      } else if (n.z < -0.7) {
        const dist = Math.abs(point.z - b.minZ);
        if (
          dist <= tolNormal && dist < bestDist &&
          point.x >= b.minX - tolTangent && point.x <= b.maxX + tolTangent &&
          point.y >= b.minY - tolTangent && point.y <= b.maxY + tolTangent
        ) {
          bestDist = dist;
          const dz = b.maxZ - b.minZ;
          const foldIn = new THREE.Vector3(0, 0, 1);
          bestBoxFace = {
            snappedPoint: new THREE.Vector3(
              THREE.MathUtils.clamp(point.x, b.minX, b.maxX),
              THREE.MathUtils.clamp(point.y, b.minY, b.maxY),
              b.minZ
            ),
            normal: new THREE.Vector3(0, 0, -1),
            uAxis: new THREE.Vector3(-1, 0, 0),
            vAxis: new THREE.Vector3(0, 1, 0),
            bounds: { minU: -b.maxX, maxU: -b.minX, minV: b.minY, maxV: b.maxY },
            edges: {
              minU: { wrapNormal: new THREE.Vector3(1, 0, 0), foldDir: foldIn.clone(), maxDepth: dz },
              maxU: { wrapNormal: new THREE.Vector3(-1, 0, 0), foldDir: foldIn.clone(), maxDepth: dz },
              maxV: { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: foldIn.clone(), maxDepth: dz },
              minV: b.minY <= 0.08
                ? { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: new THREE.Vector3(0, 0, -1), maxDepth: 2.5 }
                : null,
            },
          };
        }
      }
    }
    if (bestBoxFace) return bestBoxFace;

    // 2. Outer boundary walls
    const hs = this.halfSize;
    if (Math.abs(n.y) <= 0.65 && point.y >= -0.05 && point.y <= 14) {
      const cy = THREE.MathUtils.clamp(point.y, 0, 14);
      if (n.x > 0.7 && Math.abs(point.x + hs) <= 0.18 && Math.abs(point.z) <= hs + 0.15) {
        const fNorm = new THREE.Vector3(1, 0, 0);
        return {
          snappedPoint: new THREE.Vector3(-hs, cy, THREE.MathUtils.clamp(point.z, -hs, hs)),
          normal: fNorm,
          uAxis: new THREE.Vector3(0, 0, -1),
          vAxis: new THREE.Vector3(0, 1, 0),
          bounds: { minU: -hs, maxU: hs, minV: 0, maxV: 14 },
          edges: {
            minU: { wrapNormal: new THREE.Vector3(0, 0, -1), foldDir: fNorm.clone(), maxDepth: 2.5 },
            maxU: { wrapNormal: new THREE.Vector3(0, 0, 1), foldDir: fNorm.clone(), maxDepth: 2.5 },
            minV: { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: fNorm.clone(), maxDepth: 2.5 },
            maxV: null,
          },
        };
      }
      if (n.x < -0.7 && Math.abs(point.x - hs) <= 0.18 && Math.abs(point.z) <= hs + 0.15) {
        const fNorm = new THREE.Vector3(-1, 0, 0);
        return {
          snappedPoint: new THREE.Vector3(hs, cy, THREE.MathUtils.clamp(point.z, -hs, hs)),
          normal: fNorm,
          uAxis: new THREE.Vector3(0, 0, 1),
          vAxis: new THREE.Vector3(0, 1, 0),
          bounds: { minU: -hs, maxU: hs, minV: 0, maxV: 14 },
          edges: {
            minU: { wrapNormal: new THREE.Vector3(0, 0, 1), foldDir: fNorm.clone(), maxDepth: 2.5 },
            maxU: { wrapNormal: new THREE.Vector3(0, 0, -1), foldDir: fNorm.clone(), maxDepth: 2.5 },
            minV: { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: fNorm.clone(), maxDepth: 2.5 },
            maxV: null,
          },
        };
      }
      if (n.z > 0.7 && Math.abs(point.z + hs) <= 0.18 && Math.abs(point.x) <= hs + 0.15) {
        const fNorm = new THREE.Vector3(0, 0, 1);
        return {
          snappedPoint: new THREE.Vector3(THREE.MathUtils.clamp(point.x, -hs, hs), cy, -hs),
          normal: fNorm,
          uAxis: new THREE.Vector3(1, 0, 0),
          vAxis: new THREE.Vector3(0, 1, 0),
          bounds: { minU: -hs, maxU: hs, minV: 0, maxV: 14 },
          edges: {
            minU: { wrapNormal: new THREE.Vector3(1, 0, 0), foldDir: fNorm.clone(), maxDepth: 2.5 },
            maxU: { wrapNormal: new THREE.Vector3(-1, 0, 0), foldDir: fNorm.clone(), maxDepth: 2.5 },
            minV: { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: fNorm.clone(), maxDepth: 2.5 },
            maxV: null,
          },
        };
      }
      if (n.z < -0.7 && Math.abs(point.z - hs) <= 0.18 && Math.abs(point.x) <= hs + 0.15) {
        const fNorm = new THREE.Vector3(0, 0, -1);
        return {
          snappedPoint: new THREE.Vector3(THREE.MathUtils.clamp(point.x, -hs, hs), cy, hs),
          normal: fNorm,
          uAxis: new THREE.Vector3(-1, 0, 0),
          vAxis: new THREE.Vector3(0, 1, 0),
          bounds: { minU: -hs, maxU: hs, minV: 0, maxV: 14 },
          edges: {
            minU: { wrapNormal: new THREE.Vector3(-1, 0, 0), foldDir: fNorm.clone(), maxDepth: 2.5 },
            maxU: { wrapNormal: new THREE.Vector3(1, 0, 0), foldDir: fNorm.clone(), maxDepth: 2.5 },
            minV: { wrapNormal: new THREE.Vector3(0, 1, 0), foldDir: fNorm.clone(), maxDepth: 2.5 },
            maxV: null,
          },
        };
      }
    }

    // 3. Walkable ramps
    for (let i = 0; i < this.ramps.length; i++) {
      const r = this.ramps[i];
      if (
        point.x >= r.minX - 0.08 && point.x <= r.maxX + 0.08 &&
        point.z >= r.minZ - 0.08 && point.z <= r.maxZ + 0.08
      ) {
        const cx = THREE.MathUtils.clamp(point.x, r.minX, r.maxX);
        const cz = THREE.MathUtils.clamp(point.z, r.minZ, r.maxZ);
        const ev = this._evalRamp(r, cx, cz);
        if (Math.abs(point.y - ev.rampY) <= 0.16 && n.dot(ev.normal) > 0.65) {
          const rNorm = ev.normal.clone().normalize();
          const uAxis = (r.dir === '+x' || r.dir === '-x')
            ? new THREE.Vector3(0, 0, 1)
            : new THREE.Vector3(1, 0, 0);
          uAxis.addScaledVector(rNorm, -uAxis.dot(rNorm)).normalize();
          const vAxis = new THREE.Vector3().crossVectors(rNorm, uAxis).normalize();
          const snappedPoint = new THREE.Vector3(cx, ev.rampY, cz);
          const corners = [
            [r.minX, r.minZ],
            [r.maxX, r.minZ],
            [r.minX, r.maxZ],
            [r.maxX, r.maxZ],
          ];
          let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
          const tmpC = new THREE.Vector3();
          for (let c = 0; c < 4; c++) {
            const kx = corners[c][0];
            const kz = corners[c][1];
            const cev = this._evalRamp(r, kx, kz);
            tmpC.set(kx, cev.rampY, kz);
            const u = tmpC.dot(uAxis);
            const v = tmpC.dot(vAxis);
            if (u < minU) minU = u;
            if (u > maxU) maxU = u;
            if (v < minV) minV = v;
            if (v > maxV) maxV = v;
          }
          return {
            snappedPoint,
            normal: rNorm,
            uAxis,
            vAxis,
            bounds: { minU, maxU, minV, maxV },
            edges: null,
          };
        }
      }
    }

    // 3b. Elevated floor overlays (e.g. house wood floor at y=0.04, driveway, bridge approaches)
    if (n.y > 0.7) {
      let bestFloor = null;
      let bestFloorY = -Infinity;
      for (let i = 0; i < this.floorSurfaces.length; i++) {
        const f = this.floorSurfaces[i];
        if (
          Math.abs(point.y - f.y) <= 0.16 &&
          point.x >= f.minX - 0.08 && point.x <= f.maxX + 0.08 &&
          point.z >= f.minZ - 0.08 && point.z <= f.maxZ + 0.08 &&
          f.y > bestFloorY
        ) {
          bestFloorY = f.y;
          bestFloor = f;
        }
      }
      if (bestFloor) {
        return {
          snappedPoint: new THREE.Vector3(
            THREE.MathUtils.clamp(point.x, bestFloor.minX, bestFloor.maxX),
            bestFloor.y,
            THREE.MathUtils.clamp(point.z, bestFloor.minZ, bestFloor.maxZ)
          ),
          normal: new THREE.Vector3(0, 1, 0),
          uAxis: new THREE.Vector3(1, 0, 0),
          vAxis: new THREE.Vector3(0, 0, -1),
          bounds: {
            minU: bestFloor.minX,
            maxU: bestFloor.maxX,
            minV: -bestFloor.maxZ,
            maxV: -bestFloor.minZ,
          },
          edges: null,
        };
      }
    }

    // 4. Main floor (y = 0)
    if (
      n.y > 0.7 &&
      Math.abs(point.y) <= 0.15 &&
      Math.abs(point.x) <= hs + 0.1 &&
      Math.abs(point.z) <= hs + 0.1
    ) {
      const fNorm = new THREE.Vector3(0, 1, 0);
      return {
        snappedPoint: new THREE.Vector3(
          THREE.MathUtils.clamp(point.x, -hs, hs),
          0,
          THREE.MathUtils.clamp(point.z, -hs, hs)
        ),
        normal: fNorm,
        uAxis: new THREE.Vector3(1, 0, 0),
        vAxis: new THREE.Vector3(0, 0, -1),
        bounds: { minU: -hs, maxU: hs, minV: -hs, maxV: hs },
        edges: {
          minU: { wrapNormal: new THREE.Vector3(1, 0, 0), foldDir: fNorm.clone(), maxDepth: 2.5 },
          maxU: { wrapNormal: new THREE.Vector3(-1, 0, 0), foldDir: fNorm.clone(), maxDepth: 2.5 },
          minV: { wrapNormal: new THREE.Vector3(0, 0, -1), foldDir: fNorm.clone(), maxDepth: 2.5 },
          maxV: { wrapNormal: new THREE.Vector3(0, 0, 1), foldDir: fNorm.clone(), maxDepth: 2.5 },
        },
      };
    }

    // 5. Fallback strict raycast contact check
    const hit = this.raycastStatic(point.clone().addScaledVector(n, 0.1), n.clone().negate(), 0.22);
    if (!hit) return null;
    const hitNorm = hit.normal.clone().normalize();
    const ref = Math.abs(hitNorm.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const uAxis = new THREE.Vector3().crossVectors(ref, hitNorm).normalize();
    const vAxis = new THREE.Vector3().crossVectors(hitNorm, uAxis).normalize();
    return {
      snappedPoint: hit.point,
      normal: hitNorm,
      uAxis,
      vAxis,
      bounds: null,
      edges: null,
    };
  }

  /**
   * Precise Three.js raycast against static arena geometry (for bullets & exit wall blood splatters)
   */
  raycastStatic(origin, dir, maxDist = 60) {
    this.raycaster.set(origin, dir);
    this.raycaster.far = maxDist;
    const hits = this.raycaster.intersectObjects(this.staticMeshes, false);
    if (hits.length === 0) return null;
    const h = hits[0];
    const normal = h.face
      ? h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize()
      : new THREE.Vector3(0, 1, 0);
    return {
      point: h.point,
      normal,
      distance: h.distance,
    };
  }
}
