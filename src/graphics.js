import * as THREE from 'three';

const STORAGE_KEY = 'bp3d_client_graphics_v1';

const DEFAULT_SETTINGS = {
  rtMode: 'hybrid', // 'off' | 'hybrid' | 'ultra'
  rtReflections: true,
  rtGI: true,
  rtShadows: true,
  rtVolumetrics: true,
  clientSideOnly: false,
  bloodScale: 1.0,
  casingLimit: 450,
  fov: 75,
  resScale: 1.0,
};

// Precomputed 6 Fibonacci hemisphere rays for fast real-time raycast GI sampling
const GI_HEMI_RAYS = (() => {
  const rays = [];
  const count = 6;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 0.12 + ((i + 0.5) / count) * 0.86;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    rays.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize());
  }
  return rays;
})();

export class GraphicsSystem {
  constructor(renderer, scene, camera, world, blood, weapons) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.world = world;
    this.blood = blood;
    this.weapons = weapons;

    this.settings = { ...DEFAULT_SETTINGS };
    this._loadSettings();

    this.cubeRT = null;
    this.cubeCamera = null;
    this.cubeSize = 0;
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmrem.compileCubemapShader();
    this.envRT = null;

    this.captureTimer = 0;
    this.giTimer = 0;
    this.needsImmediateCapture = true;
    this.currentExposure = 1.08;
    this.skyExposure = 1.0;

    // Multi-bounce raycast Global Illumination point lights
    this.giLights = [];
    this.giTargets = [];
    this.giTargetColors = [];
    this.giTargetIntensities = [];
    for (let i = 0; i < 3; i++) {
      const pl = new THREE.PointLight(0xffe6cc, 0, 16, 1.5);
      this.scene.add(pl);
      this.giLights.push(pl);
      this.giTargets.push(new THREE.Vector3(0, 2, 0));
      this.giTargetColors.push(new THREE.Color(0xffe6cc));
      this.giTargetIntensities.push(0);
    }

    this._tmpColor = new THREE.Color();
    this._tmpColorB = new THREE.Color();
    this._lastCubePos = new THREE.Vector3(9999, 9999, 9999);

    this.applyAllSettings();
  }

  _loadSettings() {
    try {
      const raw = window.localStorage?.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        Object.assign(this.settings, parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }

  _saveSettings() {
    try {
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignore storage errors
    }
  }

  _ensureCubeProbe(size) {
    if (this.cubeRT && this.cubeSize === size) return;
    if (this.cubeRT) {
      this.cubeRT.dispose();
      this.cubeRT = null;
    }
    this.cubeSize = size;
    this.cubeRT = new THREE.WebGLCubeRenderTarget(size, {
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
    });
    this.cubeCamera = new THREE.CubeCamera(0.28, 95, this.cubeRT);
  }

  _disposeEnvRT() {
    if (this.scene.environment) {
      this.scene.environment = null;
    }
    if (this.envRT) {
      this.envRT.dispose();
      this.envRT = null;
    }
  }

  isRTEnabled() {
    return this.settings.rtMode !== 'off';
  }

  isUltraRT() {
    return this.settings.rtMode === 'ultra';
  }

  setPreset(mode) {
    if (mode === 'off') {
      this.settings.rtMode = 'off';
    } else if (mode === 'ultra') {
      this.settings.rtMode = 'ultra';
      this.settings.rtReflections = true;
      this.settings.rtGI = true;
      this.settings.rtShadows = true;
      this.settings.rtVolumetrics = true;
    } else {
      this.settings.rtMode = 'hybrid';
      this.settings.rtReflections = true;
      this.settings.rtGI = true;
      this.settings.rtShadows = true;
      this.settings.rtVolumetrics = true;
    }
    this._saveSettings();
    this.applyAllSettings();
  }

  cycleSetting(key) {
    const s = this.settings;
    if (key === 'rtMode') {
      const order = ['off', 'hybrid', 'ultra'];
      s.rtMode = order[(order.indexOf(s.rtMode) + 1) % order.length];
    } else if (key === 'rtReflections' || key === 'rtGI' || key === 'rtShadows' || key === 'rtVolumetrics' || key === 'clientSideOnly') {
      s[key] = !s[key];
    } else if (key === 'bloodScale') {
      const vals = [0, 0.5, 1.0, 1.8];
      const idx = vals.findIndex((v) => Math.abs(v - s.bloodScale) < 0.05);
      s.bloodScale = vals[(idx + 1) % vals.length];
    } else if (key === 'casingLimit') {
      const vals = [0, 150, 450, 900];
      const idx = vals.indexOf(s.casingLimit);
      s.casingLimit = vals[(idx + 1) % vals.length];
    } else if (key === 'fov') {
      const vals = [70, 75, 85, 95];
      const idx = vals.indexOf(s.fov);
      s.fov = vals[(idx + 1) % vals.length];
    } else if (key === 'resScale') {
      const vals = [0.75, 1.0, 1.5];
      const idx = vals.findIndex((v) => Math.abs(v - s.resScale) < 0.05);
      s.resScale = vals[(idx + 1) % vals.length];
    }
    this._saveSettings();
    this.applyAllSettings();
    return this.settings[key];
  }

  resetDefaults() {
    this.settings = { ...DEFAULT_SETTINGS };
    this._saveSettings();
    this.applyAllSettings();
  }

  applyResScale() {
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = this.settings.resScale > 1.05 ? Math.min(rawDpr, 2.0) : Math.min(rawDpr, 1.5);
    const targetRatio = THREE.MathUtils.clamp(dpr * Math.min(this.settings.resScale, 1.25), 0.5, 2.0);
    this.renderer.setPixelRatio(targetRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  applyAllSettings() {
    const s = this.settings;
    const rtOn = this.isRTEnabled();
    const rtMult = this.isUltraRT() ? 1.35 : 1.0;

    // Resolution scale & FOV
    this.applyResScale();
    if (this.weapons) {
      this.weapons.baseFov = s.fov;
      if (!this.weapons.aiming) {
        this.camera.fov = s.fov;
        this.camera.updateProjectionMatrix();
      }
      this.weapons.setMaxCasings(s.casingLimit);
      this.weapons.setRaytracing(rtOn && s.rtReflections, rtMult);
    }

    if (this.blood) {
      this.blood.bloodScale = s.bloodScale;
      this.blood.setRaytracing(rtOn && s.rtReflections, rtMult);
    }

    // Shadow map resolution
    const sun = this.world?.sunLight;
    if (sun) {
      const wantShadows = rtOn ? s.rtShadows : true;
      sun.castShadow = wantShadows;
      const maxTex = this.renderer.capabilities?.maxTextureSize || 2048;
      const wantSize = rtOn && s.rtShadows ? (this.isUltraRT() ? Math.min(4096, maxTex) : 2048) : 1024;
      if (sun.shadow.mapSize.width !== wantSize) {
        sun.shadow.mapSize.set(wantSize, wantSize);
        if (sun.shadow.map) {
          sun.shadow.map.dispose();
          sun.shadow.map = null;
        }
      }
      sun.shadow.normalBias = rtOn && s.rtShadows ? 0.028 : 0.015;
    }

    if (!rtOn || !s.rtReflections) {
      this._disposeEnvRT();
    } else {
      this._ensureCubeProbe(this.isUltraRT() ? 128 : 64);
      this.needsImmediateCapture = true;
    }

    if (!rtOn || !s.rtGI) {
      for (let i = 0; i < this.giLights.length; i++) {
        this.giLights[i].intensity = 0;
        this.giTargetIntensities[i] = 0;
      }
      if (this.world?.hemiLight?.userData?.baseIntensity !== undefined) {
        this.world.hemiLight.intensity = this.world.hemiLight.userData.baseIntensity;
      }
      this.renderer.toneMappingExposure = 1.08;
    }

    this._updateWorldMaterialSheen();
  }

  onMapLoaded() {
    this.needsImmediateCapture = true;
    this.captureTimer = 0;
    this.giTimer = 0;
    this.applyAllSettings();
  }

  _updateWorldMaterialSheen() {
    const rtOn = this.isRTEnabled() && this.settings.rtReflections;
    const boost = this.isUltraRT() ? 1.55 : 1.25;
    if (!this.world?.mapGroup) return;

    this.world.mapGroup.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i];
        if (!m || !('envMapIntensity' in m)) continue;
        if (m.userData._baseRough === undefined && m.roughness !== undefined) {
          m.userData._baseRough = m.roughness;
        }
        m.envMapIntensity = rtOn ? boost : 0.85;
        if (m.userData._baseRough !== undefined && m.userData._baseRough < 0.78) {
          m.roughness = rtOn ? Math.max(0.08, m.userData._baseRough * 0.72) : m.userData._baseRough;
        }
      }
    });
  }

  _captureReflections(pos) {
    if (!this.cubeCamera || !this.cubeRT) return;
    const vmWasVis = this.weapons?.vmRoot ? this.weapons.vmRoot.visible : false;
    const prevAutoShadow = this.renderer.shadowMap.autoUpdate;
    if (this.weapons?.vmRoot) this.weapons.vmRoot.visible = false;
    this.renderer.shadowMap.autoUpdate = false;

    try {
      this.cubeCamera.position.copy(pos);
      this.cubeCamera.update(this.renderer, this.scene);

      const nextEnv = this.pmrem.fromCubemap(this.cubeRT.texture);
      if (this.envRT) this.envRT.dispose();
      this.envRT = nextEnv;
      this.scene.environment = nextEnv.texture;
      this._lastCubePos.copy(pos);
    } catch {
      // Defensive guard against WebGL context / PMREM failures
    } finally {
      this.renderer.setRenderTarget(null);
      this.renderer.shadowMap.autoUpdate = prevAutoShadow;
      if (this.weapons?.vmRoot) this.weapons.vmRoot.visible = vmWasVis;
    }
  }

  _traceGIProbes(origin) {
    if (!this.world?.raycastStatic) return;
    let skyMisses = 0;
    const hits = [];

    for (let i = 0; i < GI_HEMI_RAYS.length; i++) {
      const dir = GI_HEMI_RAYS[i];
      const hit = this.world.raycastStatic(origin, dir, 18);
      if (!hit) {
        skyMisses++;
      } else {
        hits.push(hit);
      }
    }

    this.skyExposure = skyMisses / GI_HEMI_RAYS.length;

    const bounceStrength = this.isUltraRT() ? 2.4 : 1.65;
    const sunColor = this.world?.sunLight?.color || this._tmpColorB.setHex(0xfff1dc);
    for (let i = 0; i < this.giLights.length; i++) {
      if (hits.length === 0) {
        this.giTargetIntensities[i] = 0;
        continue;
      }
      const h = hits[Math.floor((i * hits.length) / this.giLights.length) % hits.length];
      this.giTargets[i].copy(h.point).addScaledVector(h.normal, 0.45);

      const matColor = h.object?.material?.color;
      if (matColor) {
        this._tmpColor.copy(matColor).lerp(sunColor, 0.35);
      } else {
        this._tmpColor.copy(sunColor);
      }
      this.giTargetColors[i].copy(this._tmpColor);

      const distFactor = THREE.MathUtils.clamp(1.2 - h.distance / 18, 0.25, 1.0);
      const indoorBoost = 1 + (1 - this.skyExposure) * 0.65;
      this.giTargetIntensities[i] = bounceStrength * distFactor * indoorBoost;
    }
  }

  update(dt, playerPos, isInGame = true) {
    const rtOn = this.isRTEnabled();
    const s = this.settings;
    if (!rtOn) return;

    const probePos = this.camera.position;

    // 1. Real-time raytraced reflections (CubeCamera -> PMREM, movement + timer throttled)
    if (s.rtReflections) {
      const interval = this.isUltraRT() ? 0.6 : 1.4;
      const movedSq = probePos.distanceToSquared(this._lastCubePos);
      this.captureTimer -= dt;
      if (this.needsImmediateCapture || (this.captureTimer <= 0 && (movedSq > 12.25 || this.captureTimer <= -0.8))) {
        this.needsImmediateCapture = false;
        this.captureTimer = interval;
        this._captureReflections(probePos);
      }
    }

    // 2. Raycast Global Illumination + Indoor/Outdoor Auto-Exposure
    if (s.rtGI) {
      const giInterval = this.isUltraRT() ? 0.1 : 0.18;
      this.giTimer -= dt;
      if (this.giTimer <= 0) {
        this.giTimer = giInterval;
        this._traceGIProbes(probePos);
      }
      const lerpAlpha = Math.min(1, dt * 8);
      for (let i = 0; i < this.giLights.length; i++) {
        const pl = this.giLights[i];
        pl.position.lerp(this.giTargets[i], lerpAlpha);
        pl.color.lerp(this.giTargetColors[i], lerpAlpha);
        pl.intensity = THREE.MathUtils.lerp(pl.intensity, this.giTargetIntensities[i], lerpAlpha);
      }

      if (this.world?.hemiLight?.userData?.baseIntensity !== undefined) {
        const baseH = this.world.hemiLight.userData.baseIntensity;
        const targetH = baseH * THREE.MathUtils.lerp(0.58, 1.05, this.skyExposure);
        this.world.hemiLight.intensity = THREE.MathUtils.lerp(this.world.hemiLight.intensity, targetH, lerpAlpha);
      }

      const targetExp = s.rtVolumetrics ? THREE.MathUtils.lerp(1.26, 1.04, this.skyExposure) : 1.08;
      this.currentExposure = THREE.MathUtils.lerp(this.currentExposure, targetExp, Math.min(1, dt * 3.5));
      this.renderer.toneMappingExposure = this.currentExposure;
    }

    // 3. Player-following crisp sun shadows
    const sun = this.world?.sunLight;
    if (s.rtShadows && sun && playerPos) {
      const extent = this.isUltraRT() ? 18 : 22;
      if (sun.shadow.camera.right !== extent) {
        sun.shadow.camera.left = -extent;
        sun.shadow.camera.right = extent;
        sun.shadow.camera.top = extent;
        sun.shadow.camera.bottom = -extent;
        sun.shadow.camera.updateProjectionMatrix();
      }
      // Snap to shadow texel grid so shadows stay flicker-free while moving
      const snap = (extent * 2) / Math.max(1024, sun.shadow.mapSize.width);
      const sx = Math.round(playerPos.x / snap) * snap;
      const sz = Math.round(playerPos.z / snap) * snap;
      sun.target.position.set(sx, 0, sz);
      sun.target.updateMatrixWorld();
      sun.position.set(
        sx + this.world.sunBaseDir.x,
        this.world.sunBaseDir.y,
        sz + this.world.sunBaseDir.z
      );
    }
  }

  getHudBadge() {
    const rtLabel = this.settings.rtMode === 'ultra' ? 'RT: ULTRA' : this.settings.rtMode === 'hybrid' ? 'RT: HYBRID' : 'RT: OFF';
    return this.settings.clientSideOnly ? `${rtLabel} | CLIENT` : rtLabel;
  }

  dispose() {
    this._disposeEnvRT();
    if (this.cubeRT) {
      this.cubeRT.dispose();
      this.cubeRT = null;
    }
    if (this.pmrem) this.pmrem.dispose();
  }
}
