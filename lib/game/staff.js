import * as THREE from 'three';
import {
  GameState,
  getStaffSpeedMultiplier,
  recordCustomerSale,
  recordShelfRestock,
  formatMoney,
} from './state.js';

let staffAudioCtx = null;

const COURIER_PATROL_SPOTS = [
  { x: 20.1, z: 5.0 },
  { x: 19.9, z: 4.2 },
  { x: 21.2, z: 4.2 },
];

function playCashierBeep() {
  if (typeof window === 'undefined' || GameState.soundMuted) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!staffAudioCtx) staffAudioCtx = new AudioCtor();
    if (staffAudioCtx.state === 'suspended') {
      staffAudioCtx.resume().catch(() => {});
    }
    const now = staffAudioCtx.currentTime;
    const osc = staffAudioCtx.createOscillator();
    const gain = staffAudioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.setValueAtTime(1920, now + 0.06);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(staffAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } catch {
    // noop
  }
}

function createStaffFaceTexture(skinHex = '#facc15', hasLipstick = false) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 192, 192);

  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.ellipse(66, 82, 9, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(126, 82, 9, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(69, 77, 3.2, 0, Math.PI * 2);
  ctx.arc(129, 77, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = hasLipstick ? '#db2777' : '#18181b';
  ctx.lineWidth = hasLipstick ? 9 : 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(96, 98, 30, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoleBadgeSprite(text, bgColor = '#1e3a8a') {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 72;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(14, 12, 228, 48, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 37);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true }),
  );
  sprite.scale.set(1.38, 0.39, 1);
  return sprite;
}

function buildStaffAvatar({
  name = 'Personal',
  badgeColor = '#1e3a8a',
  skinHex = '#f5cba7',
  skinColor = 0xf5cba7,
  accentColor = 0xff2e93,
  hasLipstick = false,
} = {}) {
  const root = new THREE.Group();
  root.name = `Staff_${name}`;

  const bodyRoot = new THREE.Group();
  root.add(bodyRoot);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.6 });
  const navyShirtMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.55 });
  const apronMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.62 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.68 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
  const logoMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.35 });

  // Piernas con pivote en caderas
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.2, 0.72, 0);
  const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.32), pantsMat);
  leftLegMesh.position.y = -0.36;
  leftLegMesh.castShadow = true;
  leftLeg.add(leftLegMesh);
  bodyRoot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.2, 0.72, 0);
  const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.32), pantsMat);
  rightLegMesh.position.y = -0.36;
  rightLegMesh.castShadow = true;
  rightLeg.add(rightLegMesh);
  bodyRoot.add(rightLeg);

  // Torso uniforme azul marino + delantal negro con emblema
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.78, 0.38), navyShirtMat);
  torso.position.y = 1.11;
  torso.castShadow = true;
  bodyRoot.add(torso);

  const apronFront = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.74, 0.05), apronMat);
  apronFront.position.set(0, 1.0, 0.21);
  bodyRoot.add(apronFront);

  const apronPatch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.02), logoMat);
  apronPatch.position.set(0, 1.24, 0.245);
  bodyRoot.add(apronPatch);

  // Brazos articulados
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.54, 1.42, 0);
  const leftSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.28), navyShirtMat);
  leftSleeve.position.y = -0.14;
  leftArm.add(leftSleeve);
  const leftForearm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.26), skinMat);
  leftForearm.position.y = -0.49;
  leftArm.add(leftForearm);
  bodyRoot.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.54, 1.42, 0);
  const rightSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.28), navyShirtMat);
  rightSleeve.position.y = -0.14;
  rightArm.add(rightSleeve);
  const rightForearm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.26), skinMat);
  rightForearm.position.y = -0.49;
  rightArm.add(rightForearm);
  bodyRoot.add(rightArm);

  // Cabeza y gorra oscura de trabajo
  const faceTex = createStaffFaceTexture(skinHex, hasLipstick);
  const faceMat = new THREE.MeshStandardMaterial({
    ...(faceTex ? { map: faceTex } : { color: skinColor }),
    roughness: 0.55,
  });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.52, 0.52), [
    skinMat,
    skinMat,
    skinMat,
    skinMat,
    faceMat,
    skinMat,
  ]);
  head.position.y = 1.77;
  head.castShadow = true;
  bodyRoot.add(head);

  const capCrown = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.58), capMat);
  capCrown.position.set(0, 2.07, 0);
  bodyRoot.add(capCrown);

  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.28), capMat);
  capBrim.position.set(0, 1.99, 0.34);
  bodyRoot.add(capBrim);

  const capBadge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.03), logoMat);
  capBadge.position.set(0, 2.08, 0.295);
  bodyRoot.add(capBadge);

  const carrySlot = new THREE.Group();
  carrySlot.position.set(0, 1.0, 0.54);
  bodyRoot.add(carrySlot);

  const badge = createRoleBadgeSprite(name, badgeColor);
  if (badge) {
    badge.position.set(0, 2.55, 0);
    root.add(badge);
  }

  return {
    root,
    bodyRoot,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    carrySlot,
  };
}

function buildMakeupArtistStation() {
  const g = new THREE.Group();
  g.name = 'MakeupArtistVanityStation';

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.24, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe5c17d, roughness: 0.22, metalness: 0.85 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.92, roughness: 0.06 });
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef3c7,
    emissiveIntensity: 1.5,
  });

  const table = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.82, 0.64), whiteMat);
  table.position.y = 0.41;
  table.castShadow = true;
  table.receiveShadow = true;
  g.add(table);

  const goldTop = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.045, 0.68), goldMat);
  goldTop.position.y = 0.83;
  g.add(goldTop);

  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.92, 0.08), whiteMat);
  mirrorFrame.position.set(0, 1.32, 0.22);
  mirrorFrame.castShadow = true;
  g.add(mirrorFrame);

  const mirrorFace = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.78), mirrorMat);
  mirrorFace.rotation.y = Math.PI;
  mirrorFace.position.set(0, 1.32, 0.175);
  g.add(mirrorFace);

  for (let bx = -0.45; bx <= 0.45; bx += 0.225) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), ledMat);
    bulb.position.set(bx, 1.72, 0.165);
    g.add(bulb);
  }
  [1.04, 1.32, 1.56].forEach((by) => {
    [-0.5, 0.5].forEach((bx) => {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), ledMat);
      bulb.position.set(bx, by, 0.165);
      g.add(bulb);
    });
  });

  // Taburete rosa frente al tocador
  const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.45, 10), goldMat);
  stoolLeg.position.set(0, 0.225, -0.62);
  g.add(stoolLeg);

  const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.12, 16), pinkMat);
  stoolSeat.position.set(0, 0.48, -0.62);
  stoolSeat.castShadow = true;
  g.add(stoolSeat);

  return g;
}

export class StaffManager {
  constructor(scene, storeRef, furnitureRef, customerManagerRef) {
    this.scene = scene;
    this.storeRef = storeRef;
    this.furnitureRef = furnitureRef;
    this.customerManagerRef = customerManagerRef;

    this.group = new THREE.Group();
    this.group.name = 'StoreStaffGroup';
    this.scene.add(this.group);

    this.cashier = null;
    this.courier = null;
    this.makeupArtist = null;
    this.makeupStation = null;
    this.makeupStationCollider = null;
    this.colliders = [];

    this.syncHiredStaff();
  }

  getColliders() {
    return this.colliders;
  }

  syncHiredStaff() {
    this.furnitureRef?.ensureAutoStorageRack?.(Boolean(GameState.upgrades?.autoStorage));

    // 1. Cajero
    if (GameState.staff?.cashier && !this.cashier) {
      const rig = buildStaffAvatar({
        name: 'Cajero',
        badgeColor: '#0284c7',
        skinHex: '#f5cba7',
        skinColor: 0xf5cba7,
        accentColor: 0x38bdf8,
      });
      rig.root.position.set(16.0, 0, 6.8);
      rig.root.rotation.y = Math.PI;
      this.group.add(rig.root);
      this.cashier = {
        rig,
        scanTimer: 0,
        activeCustomerId: null,
        animPhase: 0,
      };
    }

    // 2. Mensajero
    if (GameState.staff?.courier && !this.courier) {
      const rig = buildStaffAvatar({
        name: 'Mensajero',
        badgeColor: '#ea580c',
        skinHex: '#d99b66',
        skinColor: 0xd99b66,
        accentColor: 0xfb923c,
      });
      rig.root.position.set(20.1, 0, 5.0);
      rig.root.rotation.y = Math.PI / 2;
      this.group.add(rig.root);
      this.courier = {
        rig,
        state: 'IDLE',
        walkPhase: 0,
        carriedBox: null,
        targetBoxInfo: null,
        targetShelf: null,
        waitTimer: 0,
        patrolIndex: 0,
      };
    }

    // 3. Artista de maquillaje + Tocador LED
    if (GameState.staff?.makeupArtist && !this.makeupArtist) {
      const station = buildMakeupArtistStation();
      station.position.set(13.5, 0, -4.4);
      this.group.add(station);
      this.makeupStation = station;

      const box = new THREE.Box3().setFromObject(station);
      this.makeupStationCollider = box;
      if (!this.colliders.includes(box)) {
        this.colliders.push(box);
      }

      const rig = buildStaffAvatar({
        name: 'Maquillista',
        badgeColor: '#db2777',
        skinHex: '#f9d8b4',
        skinColor: 0xf9d8b4,
        accentColor: 0xff2e93,
        hasLipstick: true,
      });
      rig.root.position.set(14.45, 0, -4.4);
      rig.root.rotation.y = -Math.PI / 2;
      this.group.add(rig.root);

      this.makeupArtist = {
        rig,
        state: 'IDLE',
        cooldown: 1.5,
        serviceTimer: 0,
        activeCustomer: null,
        animPhase: 0,
        customerSpot: { x: 13.5, z: -5.02 },
        lookAt: { x: 13.5, z: -4.4 },
      };
    }
  }

  _moveRigToward(rig, tx, tz, speed, dt, walkStateObj) {
    const pos = rig.root.position;
    const dx = tx - pos.x;
    const dz = tz - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.18) return true;

    const step = Math.min(dist, speed * dt);
    pos.x += (dx / dist) * step;
    pos.z += (dz / dist) * step;

    const desiredYaw = Math.atan2(dx, dz);
    let diff = desiredYaw - rig.root.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    rig.root.rotation.y += diff * (1 - Math.exp(-12 * dt));

    walkStateObj.walkPhase += dt * 10;
    const swing = Math.sin(walkStateObj.walkPhase) * 0.58;
    rig.leftLeg.rotation.x = swing;
    rig.rightLeg.rotation.x = -swing;
    if (walkStateObj.carriedBox) {
      rig.leftArm.rotation.x = -1.05;
      rig.rightArm.rotation.x = -1.05;
    } else {
      rig.leftArm.rotation.x = -swing * 0.75;
      rig.rightArm.rotation.x = swing * 0.75;
    }
    return false;
  }

  _relaxRig(rig, dt, carrying = false) {
    const f = 1 - Math.exp(-10 * dt);
    const armTarget = carrying ? -1.05 : 0;
    rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, 0, f);
    rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, 0, f);
    rig.leftArm.rotation.x = THREE.MathUtils.lerp(rig.leftArm.rotation.x, armTarget, f);
    rig.rightArm.rotation.x = THREE.MathUtils.lerp(rig.rightArm.rotation.x, armTarget, f);
  }

  _updateCashier(dt, speedMult) {
    if (!this.cashier) return;
    const c = this.cashier;
    const checkoutOpenByPlayer =
      typeof document !== 'undefined' && document.body.dataset.checkoutOpen === 'true';

    if (checkoutOpenByPlayer || GameState.dayEnded) {
      c.scanTimer = 0;
      c.activeCustomerId = null;
      this._relaxRig(c.rig, dt, false);
      return;
    }

    const nextCustomer = this.customerManagerRef?.getNextCustomerInLine?.() || null;
    if (!nextCustomer) {
      c.scanTimer = 0;
      c.activeCustomerId = null;
      this._relaxRig(c.rig, dt, false);
      return;
    }

    if (c.activeCustomerId !== nextCustomer.id) {
      c.activeCustomerId = nextCustomer.id;
      c.scanTimer = 2.4 / speedMult;
    }

    c.animPhase += dt * 9 * speedMult;
    c.rig.rightArm.rotation.x = -0.85 + Math.sin(c.animPhase) * 0.25;
    c.rig.leftArm.rotation.x = -0.35;

    c.scanTimer -= dt;
    if (c.scanTimer <= 0) {
      const total = Number(nextCustomer.total) || 4.5;
      playCashierBeep();
      recordCustomerSale(total);
      this.furnitureRef?.updateRegisterDisplay?.(formatMoney(total));
      this.customerManagerRef?.completeCheckoutForCurrentCustomer?.(nextCustomer);
      c.activeCustomerId = null;
      c.scanTimer = 0;
    }
  }

  _updateCourier(dt, speedMult) {
    if (!this.courier) return;
    const m = this.courier;
    const moveSpeed = 3.4 * speedMult;

    if (m.state === 'IDLE') {
      const boxes = this.furnitureRef?.getSupplyBoxesOnFloor?.() || [];
      const shelf = this.furnitureRef?.findShelfWithSpace?.() || null;

      if (boxes.length > 0 && shelf) {
        const picked = boxes[0];
        const claimed = this.furnitureRef?.claimSupplyBoxForStaff?.(picked.id);
        if (claimed) {
          m.targetBoxInfo = { id: picked.id, box: claimed, position: picked.position };
          m.targetShelf = shelf;
          m.state = 'WALK_TO_BOX';
          return;
        }
      }

      // Patrulla suave por zona de recepción
      const pt = COURIER_PATROL_SPOTS[m.patrolIndex % COURIER_PATROL_SPOTS.length];
      if (this._moveRigToward(m.rig, pt.x, pt.z, moveSpeed * 0.65, dt, m)) {
        m.waitTimer += dt;
        this._relaxRig(m.rig, dt, false);
        if (m.waitTimer >= 2.2) {
          m.waitTimer = 0;
          m.patrolIndex += 1;
        }
      }
      return;
    }

    if (m.state === 'WALK_TO_BOX') {
      const info = m.targetBoxInfo;
      if (!info || !info.box) {
        m.state = 'IDLE';
        return;
      }
      const arrived = this._moveRigToward(
        m.rig,
        info.position.x,
        info.position.z,
        moveSpeed,
        dt,
        m,
      );
      if (arrived) {
        m.carriedBox = info.box;
        m.rig.carrySlot.add(info.box);
        info.box.position.set(0, -0.18, 0);
        info.box.rotation.set(0, 0, 0);
        m.state = 'WALK_TO_SHELF';
      }
      return;
    }

    if (m.state === 'WALK_TO_SHELF') {
      if (!m.carriedBox) {
        m.state = 'IDLE';
        return;
      }
      const shelf = this.furnitureRef?.findShelfWithSpace?.() || m.targetShelf;
      if (!shelf) {
        this._relaxRig(m.rig, dt, true);
        return;
      }
      m.targetShelf = shelf;
      const approachOffset = new THREE.Vector3(-1.15, 0, 0)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), shelf.rotY || 0);
      const approachX = Math.max(12.8, shelf.worldPos.x + approachOffset.x);
      const approachZ = shelf.worldPos.z + approachOffset.z;
      const arrived = this._moveRigToward(m.rig, approachX, approachZ, moveSpeed, dt, m);
      if (arrived) {
        m.state = 'RESTOCKING';
        m.waitTimer = 0.65 / speedMult;
      }
      return;
    }

    if (m.state === 'RESTOCKING') {
      this._relaxRig(m.rig, dt, true);
      m.waitTimer -= dt;
      if (m.waitTimer <= 0 && m.carriedBox) {
        const box = m.carriedBox;
        const productId = box.userData?.productId || 'blush';
        const count = Math.max(0, Number(box.userData?.count) || 0);
        const shelfId = m.targetShelf?.id || 'shelf_1';
        const added = this.furnitureRef?.addUnitsToShelfDirect?.(shelfId, productId, count) || 0;
        if (added > 0) {
          recordShelfRestock(productId, added, shelfId);
        }
        const remaining = Math.max(0, count - added);
        if (remaining > 0) {
          box.userData.count = remaining;
          const anotherShelf = this.furnitureRef?.findShelfWithSpace?.();
          if (anotherShelf) {
            m.targetShelf = anotherShelf;
            m.state = 'WALK_TO_SHELF';
            return;
          }
        }
        this.furnitureRef?.discardStaffBox?.(box);
        m.carriedBox = null;
        m.targetBoxInfo = null;
        m.targetShelf = null;
        m.state = 'IDLE';
      }
    }
  }

  _updateMakeupArtist(dt, speedMult) {
    if (!this.makeupArtist) return;
    const a = this.makeupArtist;

    if (!GameState.isOpen || GameState.dayEnded) {
      this._relaxRig(a.rig, dt, false);
      return;
    }

    if (a.state === 'IDLE') {
      this._relaxRig(a.rig, dt, false);
      a.cooldown -= dt;
      if (a.cooldown <= 0) {
        const claimed = this.customerManagerRef?.claimCustomerForMakeup?.(
          a.customerSpot,
          a.lookAt,
        );
        if (claimed) {
          a.activeCustomer = claimed;
          a.state = 'WAITING_CUSTOMER';
        } else {
          a.cooldown = 2.0;
        }
      }
      return;
    }

    if (a.state === 'WAITING_CUSTOMER') {
      const cust = a.activeCustomer;
      if (!cust || (cust.state !== 'MAKEUP_WALK' && cust.state !== 'MAKEUP_SERVICE')) {
        a.activeCustomer = null;
        a.state = 'IDLE';
        a.cooldown = 2.5;
        return;
      }
      this._relaxRig(a.rig, dt, false);
      if (cust.state === 'MAKEUP_SERVICE') {
        a.state = 'SERVICING';
        a.serviceTimer = 3.5 / speedMult;
      }
      return;
    }

    if (a.state === 'SERVICING') {
      const cust = a.activeCustomer;
      if (!cust || cust.state !== 'MAKEUP_SERVICE') {
        a.activeCustomer = null;
        a.state = 'IDLE';
        a.cooldown = 2.5;
        return;
      }

      a.animPhase += dt * 10 * speedMult;
      a.rig.rightArm.rotation.x = -1.05 + Math.sin(a.animPhase) * 0.28;
      a.rig.leftArm.rotation.x = -0.65;

      a.serviceTimer -= dt;
      if (a.serviceTimer <= 0) {
        recordCustomerSale(18.0);
        this.furnitureRef?.updateRegisterDisplay?.(formatMoney(18.0));
        this.customerManagerRef?.completeMakeupService?.(cust);
        a.activeCustomer = null;
        a.state = 'IDLE';
        a.cooldown = 4.2 / speedMult;
      }
    }
  }

  update(delta) {
    const dt = Math.min(delta, 0.12);
    const speedMult = getStaffSpeedMultiplier();
    this._updateCashier(dt, speedMult);
    this._updateCourier(dt, speedMult);
    this._updateMakeupArtist(dt, speedMult);
  }

  dispose() {
    this.scene.remove(this.group);
    this.group.clear();
    this.colliders.length = 0;
    this.cashier = null;
    this.courier = null;
    this.makeupArtist = null;
    this.makeupStation = null;
  }
}
