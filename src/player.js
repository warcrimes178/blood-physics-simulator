import * as THREE from 'three';

export class PlayerController {
  constructor(camera, world, audio) {
    this.camera = camera;
    this.world = world;
    this.audio = audio;

    this.pos = new THREE.Vector3(0, 0.96, 13);
    this.vel = new THREE.Vector3();
    this.yaw = 0;
    this.pitch = 0;
    this.radius = 0.42;
    this.eyeHeight = 1.62;
    this.crouchHeight = 1.05;
    this.currentEyeH = this.eyeHeight;

    this.grounded = false;
    this.sensitivity = 0.0022;
    this.sensitivityMult = 1.0;
    this.aimSensScale = 1.0;
    this.isAiming = false;

    // Health, bleeding & limb status
    this.maxHp = 100;
    this.hp = 100;
    this.bleeding = 0;
    this.alive = true;
    this.limbs = {
      head: 100,
      torso: 100,
      larm: 100,
      rarm: 100,
      lleg: 100,
      rleg: 100,
    };

    // Camera feedback (screen shake, hit flinch, heartbeat)
    this.shake = 0;
    this.damageFlash = 0;
    this.heartbeatTimer = 0;

    // Cinematic 3rd-person orbit death cam state
    this.deathRagdoll = null;
    this.deathCamAngle = 0;
    this.deathCamDist = 1.2;
    this.deathCamTime = 0;

    // Input state
    this.keys = {};
    this.mouseDown = false;
    this.pointerLocked = false;

    // Wall climbing & mantling state
    this.climbing = false;
    this.mantling = false;
    this.climbNormal = new THREE.Vector3();
    this.climbPhase = 0;
    this.climbTime = 0;
    this.climbCooldown = 0;
    this.mantleStart = new THREE.Vector3();
    this.mantleTarget = new THREE.Vector3();
    this.mantleProgress = 0;
    this._spacePrev = false;
    this.landDip = 0;
    this.climbCamWeight = 0;

    // Parkour state (wall running, sliding, vaulting, fall damage & timed roll)
    this.wallRunNormal = new THREE.Vector3();
    this.slideDir = new THREE.Vector3();
    this.vaultStart = new THREE.Vector3();
    this.vaultTarget = new THREE.Vector3();
    this.vaultExitDir = new THREE.Vector3();
    this.rollDir = new THREE.Vector3();
    this._wasInWater = false;
    this._waterStepTimer = 0;
    this.recoilPitch = 0;
    this.recoilYaw = 0;
    this.recoilRoll = 0;
    this.recoilPitchVel = 0;
    this.recoilYawVel = 0;
    this.recoilRollVel = 0;
    this.recoilFovKick = 0;
    this._resetParkourState();
  }

  _resetParkourState() {
    this.wallRunning = false;
    this.wallRunSide = 0;
    this.wallRunNormal.set(0, 0, 0);
    this.wallRunTimer = 0;
    this.wallRunCooldown = 0;
    this.wallRunTilt = 0;
    this.wallRunStepTimer = 0;
    this.wallRunPhase = 0;

    this.sliding = false;
    this.slideTimer = 0;
    this.slideCooldown = 0;
    this.slideDir.set(0, 0, 0);
    this.slideSpeed = 0;
    this.slideTilt = 0;

    this.vaulting = false;
    this.vaultStart.set(0, 0, 0);
    this.vaultTarget.set(0, 0, 0);
    this.vaultApexY = 0;
    this.vaultProgress = 0;
    this.vaultExitDir.set(0, 0, 0);
    this.vaultSide = 1;

    this.fallPeakY = 0;
    this.maxFallSpeed = 0;
    this.rollBufferTimer = 0;
    this.rolling = false;
    this.rollProgress = 0;
    this.rollDir.set(0, 0, 0);
    this._crouchPrev = false;

    this.parkourFovBoost = 0;
    this.recoilPitch = 0;
    this.recoilYaw = 0;
    this.recoilRoll = 0;
    this.recoilPitchVel = 0;
    this.recoilYawVel = 0;
    this.recoilRollVel = 0;
    this.recoilFovKick = 0;
  }

  getFeetPosition(out = new THREE.Vector3()) {
    return out.set(this.pos.x, this.pos.y - 0.96, this.pos.z);
  }

  spawnAt(pos, yaw = 0) {
    this.pos.set(pos.x, pos.y + 0.96, pos.z);
    this.vel.set(0, 0, 0);
    this.yaw = yaw;
    this.pitch = 0;
    this.hp = this.maxHp;
    this.bleeding = 0;
    this.alive = true;
    this.deathRagdoll = null;
    this.deathCamTime = 0;
    this.damageFlash = 0;
    this.shake = 0;
    this.aimSensScale = 1.0;
    this.isAiming = false;
    this.climbing = false;
    this.mantling = false;
    this.climbPhase = 0;
    this.climbTime = 0;
    this.climbCooldown = 0;
    this.mantleProgress = 0;
    this._spacePrev = false;
    this.landDip = 0;
    this.climbCamWeight = 0;
    this._resetParkourState();
    this._wasInWater = false;
    this._waterStepTimer = 0;
    this.fallPeakY = pos.y;
    this.limbs = { head: 100, torso: 100, larm: 100, rarm: 100, lleg: 100, rleg: 100 };
    this._applyCameraTransform();
  }

  onMouseMove(dx, dy) {
    if (!this.pointerLocked || !this.alive) return;
    const s = this.sensitivity * this.sensitivityMult * this.aimSensScale;
    this.yaw -= dx * s;
    let dp = -dy * s;
    // Pulling mouse downward first compensates active vertical recoil before pulling aim below target
    if (dp < 0 && this.recoilPitch > 0) {
      const absorb = Math.min(this.recoilPitch, -dp);
      this.recoilPitch -= absorb;
      this.recoilPitchVel = Math.min(0, this.recoilPitchVel);
      dp += absorb;
    }
    this.pitch = THREE.MathUtils.clamp(this.pitch + dp, -Math.PI / 2 + 0.06, Math.PI / 2 - 0.06);
  }

  applyWeaponRecoil(rec) {
    if (!rec || !this.alive) return;
    const stanceMult = this.isCrouching() ? 0.78 : 1.0;
    const m = (rec.adsMult ?? 1.0) * stanceMult;
    this.recoilPitchVel += (rec.pitch ?? 0.03) * 14.5 * m;
    const yawDir = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.75);
    this.recoilYawVel += (rec.yaw ?? 0.01) * 13.5 * m * yawDir;
    this.recoilRollVel += (rec.roll ?? 0.012) * 14.0 * m * (Math.random() < 0.5 ? -1 : 1);
    this.recoilFovKick = Math.min(4.8, this.recoilFovKick + (rec.fovKick ?? 0.8) * m);
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + (rec.climb ?? 0.008) * m,
      -Math.PI / 2 + 0.06,
      Math.PI / 2 - 0.06
    );
  }

  addShake(amount) {
    this.shake = Math.min(1.0, this.shake + amount);
  }

  takeDamage(amount, zone = 'torso', canBleed = true) {
    if (!this.alive) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.damageFlash = Math.min(1.0, this.damageFlash + 0.55);
    this.addShake(Math.min(0.45, amount * 0.012));

    // Map zone to paper-doll limb
    const mapZone =
      zone === 'head' || zone === 'neck'
        ? 'head'
        : zone === 'lArm'
        ? 'larm'
        : zone === 'rArm'
        ? 'rarm'
        : zone === 'lLeg'
        ? 'lleg'
        : zone === 'rLeg'
        ? 'rleg'
        : 'torso';
    this.limbs[mapZone] = Math.max(0, this.limbs[mapZone] - amount * 1.4);

    if (canBleed && amount >= 8) {
      this.bleeding = Math.min(10, this.bleeding + 2.2);
    }

    return this.hp <= 0;
  }

  enterDeathCam(ragdoll) {
    this.alive = false;
    this.isAiming = false;
    this.aimSensScale = 1.0;
    this.climbing = false;
    this.mantling = false;
    this.climbPhase = 0;
    this.climbTime = 0;
    this.climbCooldown = 0;
    this.mantleProgress = 0;
    this._spacePrev = false;
    this.landDip = 0;
    this.climbCamWeight = 0;
    this._resetParkourState();
    this.vel.set(0, 0, 0);
    this.deathRagdoll = ragdoll;
    this._deathCamTarget =
      ragdoll?.getCameraTarget?.() || new THREE.Vector3(this.pos.x, this.pos.y, this.pos.z);
    this.deathCamAngle = this.yaw + Math.PI * 0.2;
    this.deathCamDist = 1.0;
    this.deathCamTime = 0;
  }

  isClimbing() {
    return this.alive && (this.climbing || this.mantling);
  }

  getParkourState() {
    return {
      climbing: this.climbing,
      mantling: this.mantling,
      vaulting: this.vaulting,
      vaultProgress: this.vaultProgress,
      wallRunning: this.wallRunning,
      wallRunSide: this.wallRunSide,
      wallRunPhase: this.wallRunPhase,
      sliding: this.sliding,
      rolling: this.rolling,
      rollProgress: this.rollProgress,
      phase: this.climbPhase,
      mantleProgress: this.mantleProgress,
      fovBoost: this.parkourFovBoost,
      recoilFov: this.recoilFovKick,
    };
  }

  getClimbState() {
    return this.getParkourState();
  }

  shouldShowRollHint() {
    return Boolean(
      this.alive &&
      !this.grounded &&
      !this.climbing &&
      !this.wallRunning &&
      !this.mantling &&
      !this.vaulting &&
      !this.rolling &&
      this.vel.y < -4.5 &&
      this.fallPeakY - (this.pos.y - 0.96) >= 2.8
    );
  }

  _probeSideWall(sideX, sideZ) {
    const feetY = this.pos.y - 0.96;
    const dir = new THREE.Vector3(sideX, 0, sideZ).normalize();
    const hit = this.world.raycastStatic(
      new THREE.Vector3(this.pos.x, feetY + 1.05, this.pos.z),
      dir,
      0.78
    );
    if (hit && Math.abs(hit.normal.y) <= 0.3 && hit.distance <= 0.74) {
      return { point: hit.point, normal: hit.normal, distance: hit.distance };
    }
    return null;
  }

  _probeVaultObstacle(fwdX, fwdZ) {
    const feetY = this.pos.y - 0.96;
    const dir = new THREE.Vector3(fwdX, 0, fwdZ).normalize();
    const lowHit = this.world.raycastStatic(
      new THREE.Vector3(this.pos.x, feetY + 0.55, this.pos.z),
      dir,
      1.08
    );
    const highHit = this.world.raycastStatic(
      new THREE.Vector3(this.pos.x, feetY + 1.48, this.pos.z),
      dir,
      1.28
    );
    if (
      !lowHit ||
      Math.abs(lowHit.normal.y) > 0.35 ||
      lowHit.normal.x * fwdX + lowHit.normal.z * fwdZ >= -0.55 ||
      highHit
    ) {
      return null;
    }

    const topX = lowHit.point.x + dir.x * 0.55;
    const topZ = lowHit.point.z + dir.z * 0.55;
    const topY = this.world.getFloorHeightAt(topX, topZ, feetY + 1.6, true, 0.15);
    if (topY < feetY + 0.32 || topY > feetY + 1.48) return null;

    const overX = lowHit.point.x + dir.x * 1.45;
    const overZ = lowHit.point.z + dir.z * 1.45;
    const overY = this.world.getFloorHeightAt(overX, overZ, topY + 0.5, true, 0.15);

    let target;
    let apexY;
    if (overY < topY - 0.12) {
      target = new THREE.Vector3(overX, Math.max(overY, feetY - 0.5) + 0.96, overZ);
      apexY = topY + 0.96 + 0.32;
    } else {
      target = new THREE.Vector3(topX, topY + 0.96, topZ);
      apexY = topY + 0.96 + 0.22;
    }

    return { start: this.pos.clone(), target, apexY, dir };
  }

  _probeClimbWall(fwdX, fwdZ) {
    const feetY = this.pos.y - 0.96;
    const dir = new THREE.Vector3(fwdX, 0, fwdZ).normalize();
    const chestOrigin = new THREE.Vector3(this.pos.x, feetY + 1.12, this.pos.z);
    const chestHit = this.world.raycastStatic(chestOrigin, dir, 0.88);
    if (chestHit && Math.abs(chestHit.normal.y) <= 0.25 && chestHit.distance <= 0.85) {
      return { point: chestHit.point, normal: chestHit.normal, distance: chestHit.distance };
    }
    const hipOrigin = new THREE.Vector3(this.pos.x, feetY + 0.52, this.pos.z);
    const hipHit = this.world.raycastStatic(hipOrigin, dir, 0.88);
    if (hipHit && Math.abs(hipHit.normal.y) <= 0.25 && hipHit.distance <= 0.85) {
      return { point: hipHit.point, normal: hipHit.normal, distance: hipHit.distance };
    }
    return null;
  }

  _resolvePlayerClimbCapsule(includeProps = true) {
    for (let iter = 0; iter < 2; iter++) {
      const feetY = this.pos.y - 0.96;
      const offsets = [0.38, 0.96, 1.56];
      for (let i = 0; i < offsets.length; i++) {
        const yOff = offsets[i];
        const testY = feetY + yOff;
        const res = this.world.resolveSphereCollision(this.pos.x, testY, this.pos.z, this.radius, includeProps);
        if (!res.collided) continue;
        this.pos.x = res.x;
        this.pos.z = res.z;
        if (i === 2 && res.normal.y < -0.35) {
          this.pos.y = Math.min(this.pos.y, res.y - (yOff - 0.96));
        } else if (i === 0 && res.normal.y > 0.55) {
          this.pos.y = Math.max(this.pos.y, res.y + (0.96 - yOff));
        }
      }
    }
  }

  isMoving() {
    return (
      this.alive &&
      !this.isClimbing() &&
      !this.vaulting &&
      !this.rolling &&
      !this.sliding &&
      !this.wallRunning &&
      (this.keys.KeyW || this.keys.KeyS || this.keys.KeyA || this.keys.KeyD) &&
      Math.hypot(this.vel.x, this.vel.z) > 0.35
    );
  }

  isCrouching() {
    return (
      this.alive &&
      !this.isClimbing() &&
      !this.vaulting &&
      !this.wallRunning &&
      (this.sliding || this.rolling || Boolean(this.keys.KeyC || this.keys.ControlLeft))
    );
  }

  isSprinting() {
    return (
      this.alive &&
      !this.isClimbing() &&
      !this.sliding &&
      !this.vaulting &&
      !this.rolling &&
      !this.wallRunning &&
      this.isMoving() &&
      Boolean(this.keys.ShiftLeft) &&
      !this.isCrouching() &&
      !this.isAiming
    );
  }

  isAirborne() {
    return this.alive && !this.isClimbing() && !this.vaulting && !this.wallRunning && !this.grounded;
  }

  _updateCameraWeights(realDt, targetEye = this.eyeHeight) {
    if (!this.rolling) {
      this.currentEyeH = THREE.MathUtils.lerp(this.currentEyeH, targetEye, Math.min(1, realDt * 12));
    }
    const kParkour = 1 - Math.exp(-10 * realDt);
    this.climbCamWeight = THREE.MathUtils.lerp(this.climbCamWeight, this.climbing ? 1 : 0, 1 - Math.exp(-12 * realDt));
    this.wallRunTilt = THREE.MathUtils.lerp(
      this.wallRunTilt,
      this.wallRunning ? this.wallRunSide * 0.24 : 0,
      kParkour
    );
    this.slideTilt = THREE.MathUtils.lerp(this.slideTilt, this.sliding ? -0.11 : 0, kParkour);
    const targetFov = this.sliding ? 7.5 : this.wallRunning ? 6.0 : this.vaulting ? 4.0 : 0;
    this.parkourFovBoost = THREE.MathUtils.lerp(this.parkourFovBoost, targetFov, kParkour);
  }

  update(dt, realDt) {
    this.damageFlash = Math.max(0, this.damageFlash - realDt * 1.6);
    this.shake = Math.max(0, this.shake - realDt * 3.8);
    this.landDip = THREE.MathUtils.lerp(this.landDip, 0, Math.min(1, realDt * 12));

    // Integrate camera recoil spring-damper recovery smoothly in real time
    const rdt = Math.min(realDt, 0.033);
    const rk = 175;
    const rc = 22;
    this.recoilPitchVel += (-rk * this.recoilPitch - rc * this.recoilPitchVel) * rdt;
    this.recoilPitch = THREE.MathUtils.clamp(this.recoilPitch + this.recoilPitchVel * rdt, -0.06, 0.24);
    this.recoilYawVel += (-rk * this.recoilYaw - rc * this.recoilYawVel) * rdt;
    this.recoilYaw = THREE.MathUtils.clamp(this.recoilYaw + this.recoilYawVel * rdt, -0.1, 0.1);
    this.recoilRollVel += (-rk * this.recoilRoll - rc * this.recoilRollVel) * rdt;
    this.recoilRoll = THREE.MathUtils.clamp(this.recoilRoll + this.recoilRollVel * rdt, -0.1, 0.1);
    this.recoilFovKick = THREE.MathUtils.lerp(this.recoilFovKick, 0, Math.min(1, realDt * 14));

    // If dead: smoothly orbit around our dying ragdoll in cinematic 3rd-person!
    if (!this.alive) {
      this._updateDeathCam(realDt);
      return { bledOut: false, fallDamage: 0, rolled: false, fallDist: 0 };
    }

    // Bleeding drain & low-HP heartbeat
    let bledOut = false;
    let fallDamage = 0;
    let rolled = false;
    let fallDist = 0;
    if (this.bleeding > 0) {
      this.hp = Math.max(0, this.hp - this.bleeding * dt * 0.55);
      this.bleeding = Math.max(0, this.bleeding - dt * 0.32);
      if (this.hp <= 0) bledOut = true;
    }

    if (this.hp < 35) {
      this.heartbeatTimer -= realDt;
      if (this.heartbeatTimer <= 0) {
        this.heartbeatTimer = 0.72 + (this.hp / 35) * 0.45;
        this.audio.playHeartbeat();
      }
    }

    // Movement input (runs smoothly even during slow-motion so bullet-time feels heroic!)
    const moveDt = Math.min(realDt, 0.04) * (0.45 + 0.55 * (dt / Math.max(0.0001, realDt)));
    if (this.climbCooldown > 0) this.climbCooldown = Math.max(0, this.climbCooldown - moveDt);
    if (this.wallRunCooldown > 0) this.wallRunCooldown = Math.max(0, this.wallRunCooldown - moveDt);
    if (this.slideCooldown > 0) this.slideCooldown = Math.max(0, this.slideCooldown - moveDt);
    if (this.rollBufferTimer > 0) this.rollBufferTimer = Math.max(0, this.rollBufferTimer - moveDt);

    const spaceDown = Boolean(this.keys.Space);
    const spaceJustPressed = spaceDown && !this._spacePrev;
    this._spacePrev = spaceDown;

    const crouchDown = Boolean(this.keys.KeyC || this.keys.ControlLeft);
    const crouchJustPressed = crouchDown && !this._crouchPrev;
    this._crouchPrev = crouchDown;

    // Timed roll input buffer while airborne
    if (!this.grounded && crouchJustPressed && !this.climbing && !this.wallRunning && !this.rolling) {
      this.rollBufferTimer = 0.28;
    }

    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    // Active combat roll (360° landing somersault)
    if (this.rolling) {
      this.rollProgress = Math.min(1, this.rollProgress + moveDt / 0.46);
      const rollSpd = 7.2 * (1 - 0.35 * this.rollProgress);
      this.pos.x += this.rollDir.x * rollSpd * moveDt;
      this.pos.z += this.rollDir.z * rollSpd * moveDt;
      this.vel.y -= 18.5 * moveDt;
      this.pos.y += this.vel.y * moveDt;

      const rFootY = this.pos.y - 0.96;
      const rFloorY = this.world.getFloorHeightAt(this.pos.x, this.pos.z, rFootY + 0.55, true, 0.22);
      if (rFootY <= rFloorY) {
        this.pos.y = rFloorY + 0.96;
        if (this.vel.y < 0) this.vel.y = 0;
        this.grounded = true;
      } else {
        this.grounded = false;
      }

      const res = this.world.resolveSphereCollision(this.pos.x, this.pos.y, this.pos.z, this.radius, true);
      if (res.collided) {
        this.pos.x = res.x;
        this.pos.z = res.z;
        if (res.y > this.pos.y) {
          this.pos.y = res.y;
          if (this.vel.y < 0) this.vel.y = 0;
          this.grounded = true;
        }
      }

      this.currentEyeH = THREE.MathUtils.lerp(this.eyeHeight, 0.52, Math.sin(this.rollProgress * Math.PI));
      if (this.rollProgress >= 1) {
        this.rolling = false;
        this.vel.set(this.rollDir.x * 5.2, 0, this.rollDir.z * 5.2);
      }

      this.fallPeakY = this.pos.y - 0.96;
      this.maxFallSpeed = 0;
      this._updateCameraWeights(realDt, this.currentEyeH);
      this._applyCameraTransform();
      return { bledOut, fallDamage, rolled, fallDist };
    }

    // Active obstacle vault
    if (this.vaulting) {
      this.vaultProgress = Math.min(1, this.vaultProgress + moveDt / 0.30);
      const p = this.vaultProgress;
      const t = p * p * (3 - 2 * p);

      this.pos.x = THREE.MathUtils.lerp(this.vaultStart.x, this.vaultTarget.x, t);
      this.pos.z = THREE.MathUtils.lerp(this.vaultStart.z, this.vaultTarget.z, t);
      const baseLineY = THREE.MathUtils.lerp(this.vaultStart.y, this.vaultTarget.y, t);
      const lift = Math.max(0, this.vaultApexY - (this.vaultStart.y + this.vaultTarget.y) * 0.5) * 4 * t * (1 - t);
      this.pos.y = baseLineY + lift;
      this.vel.set(0, 0, 0);
      this.isAiming = false;

      this.fallPeakY = this.pos.y - 0.96;
      this.maxFallSpeed = 0;

      if (this.vaultProgress >= 1) {
        this.vaulting = false;
        this.grounded = true;
        this.vel.set(this.vaultExitDir.x * 7.6, 0.8, this.vaultExitDir.z * 7.6);
      }

      this._updateCameraWeights(realDt, this.eyeHeight);
      this._applyCameraTransform();
      return { bledOut, fallDamage, rolled, fallDist };
    }

    if (this.mantling) {
      this.mantleProgress = Math.min(1, this.mantleProgress + moveDt / 0.34);
      const p = this.mantleProgress;
      const yT = Math.min(1, p / 0.58);
      const yEase = yT * yT * (3 - 2 * yT);
      const hT = Math.max(0, (p - 0.36) / 0.64);
      const hEase = hT * hT * (3 - 2 * hT);

      this.pos.x = THREE.MathUtils.lerp(this.mantleStart.x, this.mantleTarget.x, hEase);
      this.pos.z = THREE.MathUtils.lerp(this.mantleStart.z, this.mantleTarget.z, hEase);
      this.pos.y = THREE.MathUtils.lerp(this.mantleStart.y, this.mantleTarget.y, yEase);
      this.vel.set(0, 0, 0);
      this.climbPhase += moveDt * 5.0;
      this._resolvePlayerClimbCapsule(true);

      if (this.mantleProgress >= 1) {
        this.mantling = false;
        this.climbing = false;
        this.grounded = true;
        this.climbCooldown = 0.22;
      }

      this.fallPeakY = this.pos.y - 0.96;
      this.maxFallSpeed = 0;
      this._updateCameraWeights(realDt, this.eyeHeight);
      this._applyCameraTransform();
      return { bledOut, fallDamage, rolled, fallDist };
    }

    if (this.climbing) {
      this.climbTime += moveDt;
      this.grounded = false;
      this.isAiming = false;
      this.vel.set(0, 0, 0);

      if (this.keys.KeyC || this.keys.ControlLeft) {
        this.climbing = false;
        this.climbCooldown = 0.3;
      } else if (spaceJustPressed && this.climbTime > 0.22) {
        this.climbing = false;
        this.climbCooldown = 0.32;
        this.vel.set(this.climbNormal.x * 5.2, 6.4, this.climbNormal.z * 5.2);
      } else {
        let tangX = this.climbNormal.z;
        let tangZ = -this.climbNormal.x;
        const tLen = Math.hypot(tangX, tangZ) || 1;
        tangX /= tLen;
        tangZ /= tLen;
        if (tangX * rightX + tangZ * rightZ < 0) {
          tangX = -tangX;
          tangZ = -tangZ;
        }

        const feetYBefore = this.pos.y - 0.96;
        let climbY = (this.keys.KeyW ? 3.5 : 0) - (this.keys.KeyS ? 3.1 : 0);
        let shimmy = (this.keys.KeyD ? 2.2 : 0) - (this.keys.KeyA ? 2.2 : 0);

        if (climbY > 0) {
          const ceilHit = this.world.raycastStatic(
            new THREE.Vector3(this.pos.x, feetYBefore + 1.56, this.pos.z),
            new THREE.Vector3(0, 1, 0),
            0.38
          );
          if (ceilHit) climbY = 0;
        }

        if (Math.abs(shimmy) > 0.01) {
          const sSign = Math.sign(shimmy);
          const shimmyDir = new THREE.Vector3(tangX * sSign, 0, tangZ * sSign);
          const sideDist = this.radius + 0.16;
          const sideHitLow = this.world.raycastStatic(
            new THREE.Vector3(this.pos.x, feetYBefore + 0.6, this.pos.z),
            shimmyDir,
            sideDist
          );
          const sideHitHigh = this.world.raycastStatic(
            new THREE.Vector3(this.pos.x, feetYBefore + 1.35, this.pos.z),
            shimmyDir,
            sideDist
          );
          if (sideHitLow || sideHitHigh) shimmy = 0;
        }

        this.pos.x += tangX * shimmy * moveDt;
        this.pos.z += tangZ * shimmy * moveDt;
        this.pos.y += climbY * moveDt;

        const climbMag = Math.hypot(climbY, shimmy);
        if (climbMag > 0.08) this.climbPhase += moveDt * climbMag * 2.45;

        const feetYNow = this.pos.y - 0.96;
        const floorBelow = this.world.getFloorHeightAt(this.pos.x, this.pos.z, this.pos.y - 0.4, true, 0.22);
        if (climbY < 0 && feetYNow <= floorBelow + 0.06) {
          this.pos.y = floorBelow + 0.96;
          this.climbing = false;
          this.grounded = true;
        }

        if (this.climbing) {
          const inDir = new THREE.Vector3(-this.climbNormal.x, 0, -this.climbNormal.z).normalize();
          const chestHit = this.world.raycastStatic(
            new THREE.Vector3(this.pos.x, feetYNow + 1.05, this.pos.z),
            inDir,
            0.95
          );
          const hipHit = this.world.raycastStatic(
            new THREE.Vector3(this.pos.x, feetYNow + 0.45, this.pos.z),
            inDir,
            0.95
          );
          const highHit = this.world.raycastStatic(
            new THREE.Vector3(this.pos.x, feetYNow + 1.65, this.pos.z),
            inDir,
            0.95
          );

          if (climbY > 0 && !highHit) {
            const topX = this.pos.x - this.climbNormal.x * (this.radius + 0.34);
            const topZ = this.pos.z - this.climbNormal.z * (this.radius + 0.34);
            const topFloorY = this.world.getFloorHeightAt(topX, topZ, feetYNow + 1.95, true, 0.22);
            if (topFloorY > feetYNow + 0.15 && topFloorY <= feetYNow + 1.95) {
              const upClearDist = Math.max(0.4, topFloorY + 1.65 - (feetYNow + 1.55));
              const upBlocked = this.world.raycastStatic(
                new THREE.Vector3(this.pos.x, feetYNow + 1.55, this.pos.z),
                new THREE.Vector3(0, 1, 0),
                upClearDist
              );
              let topClear = !upBlocked;
              if (topClear) {
                const checkHeights = [topFloorY + 0.48, topFloorY + 1.0, topFloorY + 1.56];
                for (let ci = 0; ci < checkHeights.length; ci++) {
                  const chk = this.world.resolveSphereCollision(topX, checkHeights[ci], topZ, this.radius * 0.9, false);
                  if (chk.collided) {
                    const shift = Math.hypot(chk.x - topX, chk.z - topZ, Math.min(0, chk.y - checkHeights[ci]));
                    if (shift > 0.14) {
                      topClear = false;
                      break;
                    }
                  }
                }
              }
              if (topClear) {
                this.mantling = true;
                this.climbing = false;
                this.mantleProgress = 0;
                this.mantleStart.copy(this.pos);
                this.mantleTarget.set(topX, topFloorY + 0.96, topZ);
              } else if (!chestHit && !hipHit) {
                this.climbing = false;
                this.climbCooldown = 0.2;
              }
            } else if (!chestHit && !hipHit) {
              this.climbing = false;
              this.climbCooldown = 0.2;
            }
          } else if (!chestHit && !hipHit) {
            this.climbing = false;
            this.climbCooldown = 0.2;
          }

          if (this.climbing) {
            const refHit = chestHit || hipHit;
            if (
              refHit &&
              Math.abs(refHit.normal.y) <= 0.25 &&
              refHit.normal.x * this.climbNormal.x + refHit.normal.z * this.climbNormal.z > 0.72
            ) {
              const targetWallDist = this.radius + 0.14;
              const distToWall =
                (this.pos.x - refHit.point.x) * refHit.normal.x +
                (this.pos.z - refHit.point.z) * refHit.normal.z;
              const push = targetWallDist - distToWall;
              this.pos.x += refHit.normal.x * push;
              this.pos.z += refHit.normal.z * push;
            }
            this._resolvePlayerClimbCapsule(true);
          }
        }
      }

      this.fallPeakY = this.pos.y - 0.96;
      this.maxFallSpeed = 0;
      this._updateCameraWeights(realDt, this.eyeHeight);
      this._applyCameraTransform();
      return { bledOut, fallDamage, rolled, fallDist };
    }

    // Active wall running
    if (this.wallRunning) {
      this.wallRunTimer += moveDt;
      this.wallRunPhase += moveDt * 12.0;
      this.fallPeakY = this.pos.y - 0.96;
      this.maxFallSpeed = 0;
      this.isAiming = false;

      const wrFeetY = this.pos.y - 0.96;
      const intoWall = new THREE.Vector3(-this.wallRunNormal.x, 0, -this.wallRunNormal.z).normalize();
      const wallHit = this.world.raycastStatic(
        new THREE.Vector3(this.pos.x, wrFeetY + 1.05, this.pos.z),
        intoWall,
        0.95
      );

      let tangX = this.wallRunNormal.z;
      let tangZ = -this.wallRunNormal.x;
      const tLen = Math.hypot(tangX, tangZ) || 1;
      tangX /= tLen;
      tangZ /= tLen;
      if (tangX * fwdX + tangZ * fwdZ < 0) {
        tangX = -tangX;
        tangZ = -tangZ;
      }

      if (spaceJustPressed) {
        this.wallRunning = false;
        this.wallRunCooldown = 0.28;
        this.vel.set(this.wallRunNormal.x * 6.4 + tangX * 8.6, 7.4, this.wallRunNormal.z * 6.4 + tangZ * 8.6);
        this.audio.playParkourWhoosh('wallrun');
      } else if (!wallHit || this.wallRunTimer >= 1.45 || !this.keys.KeyW || crouchDown) {
        this.wallRunning = false;
        this.wallRunCooldown = 0.3;
      } else {
        if (Math.abs(wallHit.normal.y) <= 0.3) {
          this.wallRunNormal.copy(wallHit.normal);
        }
        this.vel.x = tangX * 8.8;
        this.vel.z = tangZ * 8.8;
        this.pos.x += this.vel.x * moveDt;
        this.pos.z += this.vel.z * moveDt;

        this.vel.y = Math.max(this.vel.y - 4.2 * moveDt, -1.2);
        this.pos.y += this.vel.y * moveDt;

        // Keep snug distance from wall without cancelling tangent movement
        const distToWall =
          (this.pos.x - wallHit.point.x) * wallHit.normal.x +
          (this.pos.z - wallHit.point.z) * wallHit.normal.z;
        const targetWallDist = this.radius + 0.06;
        this.pos.x += wallHit.normal.x * (targetWallDist - distToWall);
        this.pos.z += wallHit.normal.z * (targetWallDist - distToWall);

        const res = this.world.resolveSphereCollision(this.pos.x, this.pos.y, this.pos.z, this.radius, true);
        if (res.collided) {
          this.pos.x = res.x;
          this.pos.z = res.z;
        }

        const curFeetY = this.pos.y - 0.96;
        const wrFloorY = this.world.getFloorHeightAt(this.pos.x, this.pos.z, curFeetY + 0.35, true, 0.22);
        if (curFeetY <= wrFloorY) {
          this.pos.y = wrFloorY + 0.96;
          if (this.vel.y < 0) this.vel.y = 0;
          this.grounded = true;
          this.wallRunning = false;
          this.wallRunCooldown = 0.25;
        } else {
          this.wallRunStepTimer -= moveDt;
          if (this.wallRunStepTimer <= 0) {
            this.wallRunStepTimer = 0.24;
            this.audio.playParkourWhoosh('wallrun');
          }
        }
      }

      if (this.wallRunning) {
        this._updateCameraWeights(realDt, this.eyeHeight);
        this._applyCameraTransform();
        return { bledOut, fallDamage, rolled, fallDist };
      }
    }

    // Vault entry (checked BEFORE climbing latch so waist-high obstacles vault cleanly)
    if (spaceJustPressed && this.keys.KeyW && !this.climbing && !this.mantling && !this.vaulting && !this.rolling) {
      const v = this._probeVaultObstacle(fwdX, fwdZ);
      if (v) {
        this.vaulting = true;
        this.vaultStart.copy(v.start);
        this.vaultTarget.copy(v.target);
        this.vaultApexY = v.apexY;
        this.vaultProgress = 0;
        this.vaultExitDir.copy(v.dir);
        this.vaultSide = Math.random() < 0.5 ? -1 : 1;
        this.sliding = false;
        this.wallRunning = false;
        this.grounded = false;
        this.isAiming = false;
        this.audio.playParkourWhoosh('vault');
        this._updateCameraWeights(realDt, this.eyeHeight);
        this._applyCameraTransform();
        return { bledOut, fallDamage, rolled, fallDist };
      }
    }

    if (this.climbCooldown <= 0 && this.keys.KeyW && (!this.grounded || spaceDown)) {
      const wall = this._probeClimbWall(fwdX, fwdZ);
      if (wall && wall.normal.x * fwdX + wall.normal.z * fwdZ < -0.45) {
        this.climbing = true;
        this.climbTime = 0;
        this.climbNormal.copy(wall.normal);
        this.vel.set(0, 0, 0);
        if (this.grounded) this.pos.y += 0.12;
        this.grounded = false;
        this.sliding = false;
        this.wallRunning = false;
        this.isAiming = false;
        const targetDist = this.radius + 0.14;
        const distToWall =
          (this.pos.x - wall.point.x) * wall.normal.x +
          (this.pos.z - wall.point.z) * wall.normal.z;
        const push = targetDist - distToWall;
        this.pos.x += wall.normal.x * push;
        this.pos.z += wall.normal.z * push;
        this._resolvePlayerClimbCapsule(true);
        this.fallPeakY = this.pos.y - 0.96;
        this.maxFallSpeed = 0;
        this._updateCameraWeights(realDt, this.eyeHeight);
        this._applyCameraTransform();
        return { bledOut, fallDamage, rolled, fallDist };
      }
    }

    // Wall-run entry when airborne and moving fast alongside a wall
    if (
      !this.grounded &&
      !this.climbing &&
      !this.mantling &&
      !this.vaulting &&
      !this.rolling &&
      this.keys.KeyW &&
      this.wallRunCooldown <= 0 &&
      Math.hypot(this.vel.x, this.vel.z) >= 4.0
    ) {
      let side = 0;
      let wall = this._probeSideWall(-rightX, -rightZ);
      if (wall && Math.abs(wall.normal.x * fwdX + wall.normal.z * fwdZ) < 0.55) {
        side = -1;
      } else {
        wall = this._probeSideWall(rightX, rightZ);
        if (wall && Math.abs(wall.normal.x * fwdX + wall.normal.z * fwdZ) < 0.55) {
          side = 1;
        }
      }
      if (side !== 0 && wall) {
        this.wallRunning = true;
        this.wallRunSide = side;
        this.wallRunNormal.copy(wall.normal);
        this.wallRunTimer = 0;
        this.wallRunPhase = 0;
        this.wallRunStepTimer = 0.22;
        this.sliding = false;
        this.isAiming = false;
        this.vel.y = Math.max(this.vel.y, 1.5);
        this.fallPeakY = this.pos.y - 0.96;
        this.maxFallSpeed = 0;
        this.audio.playParkourWhoosh('wallrun');
        this._updateCameraWeights(realDt, this.eyeHeight);
        this._applyCameraTransform();
        return { bledOut, fallDamage, rolled, fallDist };
      }
    }

    const crouch = crouchDown;
    const sprint = Boolean(this.keys.ShiftLeft) && !crouch && !this.isAiming && !this.sliding;
    const horizSpd = Math.hypot(this.vel.x, this.vel.z);

    // Slide entry
    if (this.grounded && !this.sliding && crouchJustPressed && this.slideCooldown <= 0 && horizSpd >= 5.8) {
      this.sliding = true;
      this.slideTimer = 0.82;
      this.slideSpeed = Math.max(10.6, horizSpd + 2.4);
      this.slideDir.set(this.vel.x, 0, this.vel.z).normalize();
      this.isAiming = false;
      this.audio.playParkourWhoosh('slide');
    }

    let didSlideJump = false;
    if (this.sliding) {
      if (spaceJustPressed) {
        this.sliding = false;
        this.vel.y = 7.4;
        const jumpSpd = Math.max(8.5, this.slideSpeed);
        this.vel.x = this.slideDir.x * jumpSpd;
        this.vel.z = this.slideDir.z * jumpSpd;
        this.grounded = false;
        this.slideCooldown = 0.28;
        didSlideJump = true;
      } else {
        this.slideTimer -= moveDt;
        const steer = (this.keys.KeyD ? 1 : 0) - (this.keys.KeyA ? 1 : 0);
        if (steer !== 0) {
          const perpX = -this.slideDir.z;
          const perpZ = this.slideDir.x;
          this.slideDir.x += perpX * steer * 1.4 * moveDt;
          this.slideDir.z += perpZ * steer * 1.4 * moveDt;
          this.slideDir.normalize();
        }
        const footYNow = this.pos.y - 0.96;
        const surf = this.world.getSurfaceInfoAt?.(this.pos.x, this.pos.z, footYNow + 0.25);
        if (
          surf?.downslopeDir &&
          surf.slopeSin > 0.06 &&
          surf.downslopeDir.x * this.slideDir.x + surf.downslopeDir.z * this.slideDir.z > 0.15
        ) {
          this.slideSpeed += 14 * surf.slopeSin * moveDt;
        } else {
          this.slideSpeed -= 10.2 * moveDt;
        }
        this.vel.x = this.slideDir.x * this.slideSpeed;
        this.vel.z = this.slideDir.z * this.slideSpeed;
        if (!crouchDown || this.slideTimer <= 0 || this.slideSpeed < 2.8) {
          this.sliding = false;
          this.slideCooldown = 0.42;
        }
      }
    }

    if (!this.sliding && !didSlideJump) {
      const legHurt = this.limbs.lleg < 30 || this.limbs.rleg < 30;
      const baseSpeed = crouch ? 3.2 : sprint ? 8.6 : this.isAiming ? 4.0 : 5.6;
      const speed = baseSpeed * (legHurt ? 0.65 : 1.0);

      let ix = 0;
      let iz = 0;
      if (this.keys.KeyW) { ix += fwdX; iz += fwdZ; }
      if (this.keys.KeyS) { ix -= fwdX; iz -= fwdZ; }
      if (this.keys.KeyD) { ix += rightX; iz += rightZ; }
      if (this.keys.KeyA) { ix -= rightX; iz -= rightZ; }

      const ilen = Math.hypot(ix, iz);
      if (ilen > 0.001) {
        ix /= ilen;
        iz /= ilen;
      }

      const accel = this.grounded ? 14 : 4.5;
      this.vel.x = THREE.MathUtils.lerp(this.vel.x, ix * speed, Math.min(1, moveDt * accel));
      this.vel.z = THREE.MathUtils.lerp(this.vel.z, iz * speed, Math.min(1, moveDt * accel));

      if (this.keys.Space && this.grounded) {
        this.vel.y = 7.2;
        this.grounded = false;
      }
    }

    // Gravity
    this.vel.y -= 18.5 * moveDt;
    const wasGrounded = this.grounded;
    const prevVelY = this.vel.y;

    // Integrate & collide against arena walls, pillars, platform & ramp
    this.pos.x += this.vel.x * moveDt;
    this.pos.y += this.vel.y * moveDt;
    this.pos.z += this.vel.z * moveDt;

    const footY = this.pos.y - 0.96;
    const floorY = this.world.getFloorHeightAt(this.pos.x, this.pos.z, footY + 0.55, true, 0.22);
    if (footY <= floorY) {
      this.pos.y = floorY + 0.96;
      if (this.vel.y < 0) this.vel.y = 0;
      this.grounded = true;
    } else {
      this.grounded = false;
    }

    // Carry player along moving dynamic crates when standing on top
    if (this.grounded && Math.abs(this.pos.y - 0.96 - floorY) <= 0.08) {
      const curFootY = this.pos.y - 0.96;
      for (const c of this.world.crates) {
        if (
          Math.abs(this.pos.x - c.pos.x) <= c.halfH + 0.22 &&
          Math.abs(this.pos.z - c.pos.z) <= c.halfH + 0.22 &&
          Math.abs(curFootY - (c.pos.y + c.halfH)) <= 0.14
        ) {
          this.pos.x += c.vel.x * moveDt;
          this.pos.z += c.vel.z * moveDt;
          break;
        }
      }
    }

    // Horizontal cylinder-like collision against arena walls, boxes & dynamic props
    const res = this.world.resolveSphereCollision(this.pos.x, this.pos.y, this.pos.z, this.radius, true);
    if (res.collided) {
      this.pos.x = res.x;
      this.pos.z = res.z;
      if (res.y > this.pos.y) {
        this.pos.y = res.y;
        if (this.vel.y < 0) this.vel.y = 0;
        this.grounded = true;
      }
    }

    const landedFootY = this.pos.y - 0.96;
    if (!wasGrounded && prevVelY < 0) {
      this.maxFallSpeed = Math.max(this.maxFallSpeed, -prevVelY);
    }

    if (!this.grounded && !this.climbing && !this.mantling && !this.wallRunning && !this.vaulting) {
      this.fallPeakY = Math.max(this.fallPeakY, landedFootY);
      if (this.vel.y < 0) this.maxFallSpeed = Math.max(this.maxFallSpeed, -this.vel.y);
    }

    if (!wasGrounded && this.grounded) {
      if (prevVelY < -2.2) {
        this.landDip = Math.min(0.11, Math.abs(prevVelY) * 0.012);
      }

      fallDist = Math.max(0, this.fallPeakY - landedFootY);
      const inWater = Boolean(this.world.getWaterAt?.(this.pos.x, landedFootY + 0.2, this.pos.z));
      if (fallDist >= 3.3 || this.maxFallSpeed >= 11.2) {
        let rawDmg = Math.round(Math.max(0, (fallDist - 3.0) * 14.5));
        if (inWater) rawDmg = Math.round(rawDmg * 0.3);
        if (this.rollBufferTimer > 0 && !inWater) {
          this.rolling = true;
          this.rollProgress = 0;
          this.rollBufferTimer = 0;
          this.rollDir.set(fwdX, 0, fwdZ).normalize();
          this.sliding = false;
          this.audio.playParkourWhoosh('roll');
          fallDamage = fallDist < 7.0 ? 0 : Math.round(rawDmg * 0.2);
          rolled = true;
        } else if (rawDmg > 0) {
          fallDamage = rawDmg;
          this.addShake(Math.min(0.6, rawDmg * 0.014));
        }
      }
      this.fallPeakY = landedFootY;
      this.maxFallSpeed = 0;
    } else if (this.grounded) {
      this.fallPeakY = landedFootY;
      this.maxFallSpeed = 0;
    }

    // Water entry & wading splash effects
    const waterZone = this.world.getWaterAt?.(this.pos.x, landedFootY + 0.25, this.pos.z);
    if (this._waterStepTimer > 0) this._waterStepTimer -= realDt;
    if (waterZone) {
      const horizSpd = Math.hypot(this.vel.x, this.vel.z);
      if (!this._wasInWater) {
        const plungeMag = Math.max(0.85, Math.min(2.8, Math.abs(prevVelY) * 0.22 + horizSpd * 0.12));
        this.world.spawnWaterSplash?.(this.pos, plungeMag, null, this.audio, this.pos);
        this._waterStepTimer = 0.26;
      } else if (horizSpd > 0.85 && this._waterStepTimer <= 0) {
        this.world.spawnWaterSplash?.(this.pos, Math.min(1.25, 0.35 + horizSpd * 0.1), null, this.audio, this.pos);
        this._waterStepTimer = sprint ? 0.2 : 0.32;
      }
      this._wasInWater = true;
    } else {
      this._wasInWater = false;
    }

    // Smooth crouch / slide eye height & parkour camera weights
    const targetEye = this.sliding ? 0.72 : crouch ? this.crouchHeight : this.eyeHeight;
    this._updateCameraWeights(realDt, targetEye);

    this._applyCameraTransform();
    return { bledOut, fallDamage, rolled, fallDist };
  }

  _applyCameraTransform() {
    const feetY = this.pos.y - 0.96;
    let sx = (Math.random() - 0.5) * this.shake * 0.14;
    let sy = (Math.random() - 0.5) * this.shake * 0.14 - this.landDip;
    let roll = (Math.random() - 0.5) * this.shake * 0.08 + this.wallRunTilt + this.slideTilt;
    let pitchOffset = 0;

    let climbSway = 0;
    if (this.climbCamWeight > 0.01) {
      climbSway = Math.sin(this.climbPhase) * 0.032 * this.climbCamWeight;
      sy += Math.abs(Math.sin(this.climbPhase)) * 0.038 * this.climbCamWeight;
      roll += Math.cos(this.climbPhase) * 0.032 * this.climbCamWeight;
    }
    if (this.mantling) {
      const heave = Math.sin(this.mantleProgress * Math.PI);
      sy += heave * 0.045;
      pitchOffset -= heave * 0.14;
    }
    if (this.wallRunning) {
      sy += Math.sin(this.wallRunPhase) * 0.032;
      sx += Math.cos(this.wallRunPhase * 0.5) * 0.018;
    }
    if (this.vaulting) {
      const arc = Math.sin(this.vaultProgress * Math.PI);
      roll += arc * 0.16 * this.vaultSide;
      pitchOffset -= arc * 0.12;
    }
    if (this.rolling) {
      const re = this.rollProgress * this.rollProgress * (3 - 2 * this.rollProgress);
      pitchOffset = -re * Math.PI * 2;
      roll += Math.sin(this.rollProgress * Math.PI) * 0.35;
    }

    const camRightX = Math.cos(this.yaw);
    const camRightZ = -Math.sin(this.yaw);
    const tangX = this.climbNormal.z;
    const tangZ = -this.climbNormal.x;
    let camX = this.pos.x + camRightX * sx + tangX * climbSway;
    let camY = feetY + this.currentEyeH + sy;
    let camZ = this.pos.z + camRightZ * sx + tangZ * climbSway;

    if (this.climbing || this.mantling || this.climbCamWeight > 0.01) {
      const camGuard = this.world.resolveSphereCollision(camX, camY, camZ, 0.2, false);
      if (camGuard.collided) {
        camX = camGuard.x;
        camY = camGuard.y;
        camZ = camGuard.z;
      }
    }

    this.camera.position.set(camX, camY, camZ);

    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw + this.recoilYaw;
    this.camera.rotation.x = this.rolling
      ? this.pitch + pitchOffset + this.recoilPitch
      : THREE.MathUtils.clamp(
          this.pitch + pitchOffset + this.recoilPitch,
          -Math.PI / 2 + 0.02,
          Math.PI / 2 - 0.02
        );
    this.camera.rotation.z = roll + this.recoilRoll;
  }

  _updateDeathCam(dt) {
    this.deathCamTime += dt;
    this.deathCamAngle += dt * 0.48;
    this.deathCamDist = THREE.MathUtils.lerp(this.deathCamDist, 3.8, Math.min(1, dt * 1.4));

    const desiredTarget = this.deathRagdoll?.getCameraTarget
      ? this.deathRagdoll.getCameraTarget()
      : this.deathRagdoll
      ? this.deathRagdoll.getPelvisPosition()
      : new THREE.Vector3(this.pos.x, 0.5, this.pos.z);

    if (!this._deathCamTarget) {
      this._deathCamTarget = desiredTarget.clone();
    } else {
      this._deathCamTarget.lerp(desiredTarget, 1 - Math.exp(-6.5 * dt));
    }

    const target = this._deathCamTarget;
    const lim = this.world.halfSize - 0.6;
    const camX = THREE.MathUtils.clamp(
      target.x + Math.sin(this.deathCamAngle) * this.deathCamDist,
      -lim,
      lim
    );
    const camZ = THREE.MathUtils.clamp(
      target.z + Math.cos(this.deathCamAngle) * this.deathCamDist,
      -lim,
      lim
    );
    const camY = Math.max(0.75, target.y + 1.35);

    const lookFocus = new THREE.Vector3(target.x, target.y + 0.28, target.z);
    const desiredPos = new THREE.Vector3(camX, camY, camZ);
    const toCam = desiredPos.clone().sub(lookFocus);
    const dist = toCam.length();
    if (dist > 0.001 && this.world.raycastStatic) {
      const camDir = toCam.divideScalar(dist);
      const hit = this.world.raycastStatic(lookFocus, camDir, dist);
      if (hit && hit.distance > 0.35) {
        desiredPos.copy(lookFocus).addScaledVector(camDir, Math.max(0.55, hit.distance - 0.35));
      }
    }

    this.camera.position.lerp(desiredPos, 1 - Math.exp(-8 * dt));
    this.camera.lookAt(lookFocus);
  }
}
