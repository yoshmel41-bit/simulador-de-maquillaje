import * as THREE from 'three';
import {
  GameState,
  consumeProductStock,
  adjustCleanliness,
  recordCustomerSale,
  formatMoney,
  getMaxCustomerCapacity,
  syncMarketingCampaign,
  evaluatePriceFairness,
} from '../core/state.js';

const SKIN_TONES = [0xf9d8b4, 0xf0be8d, 0xd99b66, 0xa56943, 0x6f4228, 0xfacc15];
const SKIN_HEX = ['#f9d8b4', '#f0be8d', '#d99b66', '#a56943', '#6f4228', '#facc15'];
const FACE_STYLES = ['smiling', 'glam', 'serious', 'sunglasses', 'wink', 'chic'];
const HAIR_STYLES = ['long_straight', 'ponytail', 'short_urban', 'cap_forward', 'black_hat', 'backpack'];
const SHIRT_PATTERNS = ['stripes', 'dots', 'heart', 'star', 'jacket', 'pastel'];
const SHIRT_PALETTES = [
  ['#f472b6', '#fdf2f8'],
  ['#60a5fa', '#eff6ff'],
  ['#a78bfa', '#f5f3ff'],
  ['#fb923c', '#fff7ed'],
  ['#34d399', '#ecfdf5'],
  ['#f87171', '#fef2f2'],
];
const HAIR_COLORS = [0x1f1712, 0x4a2c18, 0x92400e, 0xeab308, 0xbe185d, 0x334155];
const PANTS_COLORS = [0x2563eb, 0x1e293b, 0x475569, 0x9d174d, 0x7c3aed];
const SHOE_COLORS = [0xffffff, 0x18181b, 0xf43f5e, 0xfbbf24, 0x38bdf8];
const FIRST_NAMES = [
  'Sofía',
  'Camila',
  'Valentina',
  'Mateo',
  'Lucía',
  'Sebastián',
  'Isabella',
  'Daniela',
  'Renata',
  'Diego',
  'Paula',
  'Mariana',
  'Elena',
  'Nicolás',
];

const _projVec = new THREE.Vector3();
const _headWorldPos = new THREE.Vector3();
const MAX_VISIBLE_BUBBLES = 4;

let scannerAudioCtx = null;

function playSelfCheckoutBeep() {
  if (typeof window === 'undefined' || GameState.soundMuted) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!scannerAudioCtx) {
      scannerAudioCtx = new AudioCtor();
    }
    if (scannerAudioCtx.state === 'suspended') {
      scannerAudioCtx.resume().catch(() => {});
    }
    const now = scannerAudioCtx.currentTime;
    [1320, 1760].forEach((freq, idx) => {
      const osc = scannerAudioCtx.createOscillator();
      const gain = scannerAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.08 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.09);
      osc.connect(gain);
      gain.connect(scannerAudioCtx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.11);
    });
  } catch {
    // noop
  }
}

/**
 * Selecciona una frase de burbuja contextual acorde al estado real de la tienda.
 */
export function selectCustomerFeedback({
  cleanliness = 100,
  nearDirt = false,
  shelfTotal = 0,
  hasExpensive = false,
  hasAbusivePrice = false,
  hasCheap = false,
  hasFairPrice = false,
  expensiveProductName = '',
  cheapProductName = '',
  waitTime = 0,
  decorScore = 0,
  usingSuperShelf = false,
  rng = Math.random,
} = {}) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];

  if (waitTime > 12) {
    return {
      tone: 'warning',
      reason: 'wait',
      mood: 'impatient',
      text: pick([
        'Esta fila no avanza nada...',
        'Llevo mucho rato esperando para pagar',
      ]),
    };
  }

  if (nearDirt || cleanliness < 75) {
    return {
      tone: 'warning',
      reason: 'dirt',
      mood: 'annoyed',
      text: pick([
        'El piso está sucio, deberían limpiarlo...',
        'Uy, casi piso esa mancha en el suelo',
        'Qué descuidado tienen el piso hoy',
      ]),
    };
  }

  if (shelfTotal <= 0) {
    return {
      tone: 'warning',
      reason: 'empty',
      mood: 'annoyed',
      text: pick([
        'Vine por maquillaje y los estantes están vacíos',
        '¿Cuándo van a surtir más productos?',
      ]),
    };
  }

  if (hasAbusivePrice || hasExpensive) {
    const productLabel = expensiveProductName || 'producto';
    return {
      tone: 'warning',
      reason: 'price',
      mood: 'annoyed',
      text: pick([
        `¡Uy! El ${productLabel} está muy caro aquí`,
        'Se pasaron con ese precio, mejor no lo llevo',
        'Está por encima del precio de mercado...',
      ]),
    };
  }

  if (hasCheap || hasFairPrice) {
    const productLabel = cheapProductName || 'producto';
    return {
      tone: 'positive',
      reason: null,
      mood: 'happy',
      text: pick([
        `¡Qué buen precio tiene este ${productLabel}!`,
        'Aquí sí manejan precios justos de mercado',
        'Qué ganga, me lo llevo de una',
      ]),
    };
  }

  if (usingSuperShelf) {
    return {
      tone: 'positive',
      reason: null,
      mood: 'happy',
      text: pick([
        '¡Qué exhibidor tan lujoso!',
        'Vale cada centavo este estante VIP',
      ]),
    };
  }

  if (cleanliness >= 85 && decorScore > 15) {
    return {
      tone: 'positive',
      reason: null,
      mood: 'happy',
      text: pick([
        '¡Qué bonita y limpia está esta tienda!',
        'Me encanta cómo se ve el local por dentro',
        'Qué buena atención y qué orden tienen aquí',
      ]),
    };
  }

  return {
    tone: 'positive',
    reason: null,
    mood: 'happy',
    text: pick([
      '¡Qué bonita y limpia está esta tienda!',
      'Me encanta cómo se ve el local por dentro',
      'Tienen cosméticos súper lindos',
    ]),
  };
}

/**
 * Genera un perfil visual único para cada NPC combinando rasgos procedurales.
 */
export function generateCustomerProfile(index = 0, rng = Math.random) {
  const skinIdx = Math.floor(rng() * SKIN_TONES.length);
  const faceStyle = FACE_STYLES[(index + Math.floor(rng() * FACE_STYLES.length)) % FACE_STYLES.length];
  const hairStyle = HAIR_STYLES[(index * 2 + Math.floor(rng() * HAIR_STYLES.length)) % HAIR_STYLES.length];
  const shirtPattern = SHIRT_PATTERNS[Math.floor(rng() * SHIRT_PATTERNS.length)];
  const palette = SHIRT_PALETTES[Math.floor(rng() * SHIRT_PALETTES.length)];
  const hairColor = HAIR_COLORS[Math.floor(rng() * HAIR_COLORS.length)];
  const pantsColor = PANTS_COLORS[Math.floor(rng() * PANTS_COLORS.length)];
  const shoeColor = SHOE_COLORS[Math.floor(rng() * SHOE_COLORS.length)];
  const lowerType = rng() < 0.28 ? 'skirt' : rng() < 0.55 ? 'shorts' : 'pants';
  const heightScale = Number((0.94 + rng() * 0.12).toFixed(3));
  const name = FIRST_NAMES[(index + Math.floor(rng() * FIRST_NAMES.length)) % FIRST_NAMES.length];

  return {
    name,
    skinIdx,
    skinColor: SKIN_TONES[skinIdx],
    skinHex: SKIN_HEX[skinIdx],
    faceStyle,
    hairStyle,
    hairColor,
    shirtPattern,
    shirtPrimary: palette[0],
    shirtSecondary: palette[1],
    pantsColor,
    shoeColor,
    lowerType,
    heightScale,
  };
}

function createCustomerFaceTexture(skinHex, faceStyle) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, size, size);

  if (faceStyle === 'glam' || faceStyle === 'chic') {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
    ctx.beginPath();
    ctx.ellipse(68, 146, 22, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(188, 146, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (faceStyle === 'sunglasses') {
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.roundRect(42, 86, 74, 44, 10);
    ctx.roundRect(140, 86, 74, 44, 10);
    ctx.fill();
    ctx.fillRect(114, 98, 28, 10);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(52, 94, 22, 8);
    ctx.fillRect(150, 94, 22, 8);
  } else {
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(88, 108, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    if (faceStyle === 'wink') {
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#18181b';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(168, 112, 14, 1.1 * Math.PI, 1.9 * Math.PI);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(168, 108, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(172, 102, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(92, 102, 4, 0, Math.PI * 2);
    ctx.fill();

    if (faceStyle === 'glam' || faceStyle === 'chic') {
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(72, 92);
      ctx.lineTo(62, 84);
      ctx.moveTo(184, 92);
      ctx.lineTo(194, 84);
      ctx.stroke();
    }
    if (faceStyle === 'serious') {
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(70, 84);
      ctx.lineTo(106, 92);
      ctx.moveTo(186, 84);
      ctx.lineTo(150, 92);
      ctx.stroke();
    }
  }

  ctx.lineCap = 'round';
  if (faceStyle === 'serious') {
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(104, 168);
    ctx.lineTo(152, 164);
    ctx.stroke();
  } else if (faceStyle === 'glam' || faceStyle === 'chic') {
    ctx.strokeStyle = '#db2777';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(128, 142, 34, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(128, 134, 40, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCustomerShirtTexture(profile) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = profile.shirtPrimary;
  ctx.fillRect(0, 0, 256, 256);

  if (profile.shirtPattern === 'stripes') {
    ctx.fillStyle = profile.shirtSecondary;
    for (let y = 24; y < 256; y += 48) {
      ctx.fillRect(0, y, 256, 18);
    }
  } else if (profile.shirtPattern === 'dots') {
    ctx.fillStyle = profile.shirtSecondary;
    for (let y = 32; y < 240; y += 48) {
      for (let x = 32; x < 240; x += 48) {
        ctx.beginPath();
        ctx.arc(x + ((y / 48) % 2) * 20, y, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (profile.shirtPattern === 'heart') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(112, 112, 22, 0, Math.PI * 2);
    ctx.arc(144, 112, 22, 0, Math.PI * 2);
    ctx.moveTo(92, 122);
    ctx.lineTo(128, 166);
    ctx.lineTo(164, 122);
    ctx.fill();
  } else if (profile.shirtPattern === 'jacket') {
    ctx.fillStyle = profile.shirtSecondary;
    ctx.fillRect(88, 0, 80, 256);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(82, 0, 8, 256);
    ctx.fillRect(166, 0, 8, 256);
  } else if (profile.shirtPattern === 'star') {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(128, 124, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCustomerMesh(profile) {
  const root = new THREE.Group();
  const bodyRoot = new THREE.Group();
  root.add(bodyRoot);

  const skinMat = new THREE.MeshStandardMaterial({ color: profile.skinColor, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({
    map: createCustomerShirtTexture(profile),
    roughness: 0.68,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: profile.pantsColor, roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: profile.shoeColor, roughness: 0.5 });
  const hairMat = new THREE.MeshStandardMaterial({ color: profile.hairColor, roughness: 0.62 });

  const shadowMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.52, 14),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }),
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.058;
  root.add(shadowMesh);

  function createLeg(xOff) {
    const hip = new THREE.Group();
    hip.position.set(xOff, 0.78, 0);

    if (profile.lowerType === 'shorts' || profile.lowerType === 'skirt') {
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.28, 0.36), pantsMat);
      upper.position.y = -0.14;
      hip.add(upper);
      const calf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.33), skinMat);
      calf.position.y = -0.47;
      hip.add(calf);
    } else {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.66, 0.36), pantsMat);
      leg.position.y = -0.33;
      leg.castShadow = true;
      hip.add(leg);
    }

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.4), shoeMat);
    shoe.position.set(0, -0.71, 0.02);
    hip.add(shoe);
    return hip;
  }

  const leftLeg = createLeg(-0.19);
  const rightLeg = createLeg(0.19);
  bodyRoot.add(leftLeg, rightLeg);

  if (profile.lowerType === 'skirt') {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.46, 0.34, 10), pantsMat);
    skirt.position.set(0, 0.76, 0);
    bodyRoot.add(skirt);
  }

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.76, 0.42), shirtMat);
  torso.position.set(0, 1.16, 0);
  torso.castShadow = true;
  bodyRoot.add(torso);

  function createArm(xOff) {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOff, 1.46, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.46, 0.32), shirtMat);
    sleeve.position.y = -0.2;
    shoulder.add(sleeve);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.24, 0.29), skinMat);
    hand.position.y = -0.54;
    shoulder.add(hand);
    return shoulder;
  }

  const leftArm = createArm(-0.56);
  const rightArm = createArm(0.56);
  bodyRoot.add(leftArm, rightArm);

  const basketGroup = new THREE.Group();
  basketGroup.position.set(0, -0.68, 0.24);
  basketGroup.visible = false;
  const redMat = new THREE.MeshStandardMaterial({ color: 0xd92626, roughness: 0.48 });
  const basketBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.48), redMat);
  basketGroup.add(basketBody);
  const basketItemsSlot = new THREE.Group();
  basketItemsSlot.position.set(0, 0.05, 0);
  basketGroup.add(basketItemsSlot);
  rightArm.add(basketGroup);

  const faceMat = new THREE.MeshStandardMaterial({
    map: createCustomerFaceTexture(profile.skinHex, profile.faceStyle),
    roughness: 0.6,
  });
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.52, 0.52),
    [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat],
  );
  head.position.set(0, 1.84, 0);
  head.castShadow = true;
  bodyRoot.add(head);

  if (profile.hairStyle === 'long_straight') {
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.56), hairMat);
    crown.position.set(0, 2.1, -0.02);
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.16), hairMat);
    backHair.position.set(0, 1.76, -0.26);
    bodyRoot.add(crown, backHair);
  } else if (profile.hairStyle === 'ponytail') {
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.55), hairMat);
    crown.position.set(0, 2.1, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 0.2), hairMat);
    tail.position.set(0, 1.82, -0.35);
    tail.rotation.x = 0.25;
    bodyRoot.add(crown, tail);
  } else if (profile.hairStyle === 'cap_forward') {
    const capMat = new THREE.MeshStandardMaterial({ color: profile.pantsColor, roughness: 0.45 });
    const capTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.56), capMat);
    capTop.position.set(0, 2.12, 0);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.28), capMat);
    brim.position.set(0, 2.06, 0.36);
    bodyRoot.add(capTop, brim);
  } else if (profile.hairStyle === 'black_hat') {
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.04, 14), hatMat);
    brim.position.set(0, 2.08, 0);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.29, 0.24, 14), hatMat);
    crown.position.set(0, 2.21, 0);
    bodyRoot.add(brim, crown);
  } else if (profile.hairStyle === 'backpack') {
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.55), hairMat);
    hair.position.set(0, 2.11, 0);
    const packMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.55 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.24), packMat);
    pack.position.set(0, 1.2, -0.33);
    bodyRoot.add(hair, pack);
  } else {
    const shortHair = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.56), hairMat);
    shortHair.position.set(0, 2.12, -0.02);
    bodyRoot.add(shortHair);
  }

  root.scale.setScalar(profile.heightScale);

  return {
    root,
    bodyRoot,
    head,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    basketGroup,
    basketItemsSlot,
  };
}

function getApproachPoint(worldPos, rotY = 0, distance = 1.25, localForward = 'negX') {
  const dir = localForward === 'posZ'
    ? new THREE.Vector3(0, 0, distance)
    : new THREE.Vector3(-distance, 0, 0);
  dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  return {
    x: THREE.MathUtils.clamp(worldPos.x + dir.x, 12.2, 23.9),
    z: THREE.MathUtils.clamp(worldPos.z + dir.z, -6.9, 6.9),
  };
}

const CHECKOUT_QUEUE_SPOTS = [
  { x: 16.0, z: 4.2 },
  { x: 16.0, z: 3.0 },
  { x: 16.0, z: 1.8 },
];

function getCheckoutQueueSpot(slotIndex) {
  return CHECKOUT_QUEUE_SPOTS[slotIndex] || {
    x: 16.0,
    z: 1.8 - (slotIndex - CHECKOUT_QUEUE_SPOTS.length + 1) * 1.2,
  };
}

/**
 * Administra spawn, IA multi-estante, máquinas de servicio, auto-caja, suciedad y burbujas 3D->2D.
 */
export class CustomerManager {
  constructor(scene, camera, storeRef, furnitureRef) {
    this.scene = scene;
    this.camera = camera;
    this.storeRef = storeRef;
    this.furnitureRef = furnitureRef;

    this.customers = [];
    this.baseMaxCustomers = 5;
    this.maxCustomers = 5;
    this.spawnCooldown = 1.4;
    this.spawnSeq = 1;
    this.walkSpeed = 3.1;

    this.bubbleLayer = this._ensureBubbleLayer();
    this.bubblesHidden = false;
  }

  setBubblesHidden(hidden) {
    this.bubblesHidden = Boolean(hidden);
    if (this.bubbleLayer) {
      this.bubbleLayer.style.display = this.bubblesHidden ? 'none' : 'block';
    }
    if (this.bubblesHidden) {
      this.customers.forEach((c) => {
        if (c.bubbleEl) c.bubbleEl.style.display = 'none';
      });
    }
  }

  _ensureBubbleLayer() {
    if (typeof document === 'undefined') return null;
    let layer = document.getElementById('npc-bubbles-layer');
    if (!layer) {
      const hudLayer = document.getElementById('hud-layer') || document.body;
      layer = document.createElement('div');
      layer.id = 'npc-bubbles-layer';
      hudLayer.appendChild(layer);
    }
    return layer;
  }

  _createBubbleElement() {
    if (!this.bubbleLayer) return null;
    const el = document.createElement('div');
    el.className = 'npc-bubble';
    el.style.display = 'none';
    this.bubbleLayer.appendChild(el);
    return el;
  }

  _spawnCustomer() {
    const profile = generateCustomerProfile(this.spawnSeq);
    const rig = buildCustomerMesh(profile);
    const fromNorth = this.spawnSeq % 2 === 1;
    const startZ = fromNorth ? -28 : 28;
    const startX = -1.5 + ((this.spawnSeq * 1.3) % 5.5);
    rig.root.position.set(startX, 0, startZ);
    this.scene.add(rig.root);

    const customer = {
      id: `cust_${this.spawnSeq++}`,
      profile,
      rig,
      state: 'ENTERING_CORRIDOR',
      waypoints: [
        { x: 9.2, z: 0.25 },
        { x: 11.75, z: 0.4 },
        { x: 12.0, z: 2.6 },
      ],
      selectedShelfId: 'shelf_1',
      shelfPriceMultiplier: 1.0,
      targetMachine: null,
      targetSelfCheckout: null,
      stateTimer: 0,
      waitTime: 0,
      mood: 'neutral',
      commentCooldown: 2.2 + Math.random() * 3.2,
      complaintReason: null,
      items: [],
      total: 0,
      hasDroppedDirt: false,
      bubbleEl: this._createBubbleElement(),
      bubbleText: '',
      bubbleTone: 'positive',
      bubbleTimer: 0,
      walkPhase: 0,
    };

    this.customers.push(customer);
  }

  _setBubble(customer, text, tone = 'positive', duration = 4.2) {
    customer.bubbleText = text;
    customer.bubbleTone = tone;
    customer.bubbleTimer = duration;
    if (customer.bubbleEl) {
      customer.bubbleEl.textContent = text;
      customer.bubbleEl.className = `npc-bubble npc-bubble--${tone}`;
    }
  }

  _releaseReservations(customer) {
    if (customer.targetMachine && customer.targetMachine.inUseBy === customer.id) {
      customer.targetMachine.inUseBy = null;
    }
    if (customer.targetSelfCheckout && customer.targetSelfCheckout.inUseBy === customer.id) {
      customer.targetSelfCheckout.inUseBy = null;
    }
    customer.targetMachine = null;
    customer.targetSelfCheckout = null;
  }

  _pickTargetShelf() {
    const allShelves = this.furnitureRef?.getAllShelves?.() || [];
    if (allShelves.length === 0) {
      return {
        id: 'shelf_1',
        worldPos: new THREE.Vector3(14.5, 0, -6.8),
        rotY: Math.PI / 2,
        priceMultiplier: 1.0,
      };
    }

    const stocked = [];
    allShelves.forEach((shelf) => {
      const inv = this.furnitureRef?.getShelfInventory?.(shelf.id);
      if (inv && inv.total > 0) {
        stocked.push(shelf);
      }
    });

    const pool = stocked.length > 0 ? stocked : allShelves;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  _pickFreeServiceMachine() {
    const candidates = [
      ...(this.furnitureRef?.getMachinesByType?.('beauty_vending') || []),
      ...(this.furnitureRef?.getMachinesByType?.('aesthetic_device') || []),
      ...(this.furnitureRef?.getMachinesByType?.('health_pod') || []),
    ].filter((m) => !m.inUseBy);

    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  _pickFreeSelfCheckout() {
    const machines = (this.furnitureRef?.getMachinesByType?.('self_checkout') || []).filter(
      (m) => !m.inUseBy,
    );
    if (machines.length === 0) return null;
    return machines[0];
  }

  _evaluateStoreBubble(customer) {
    const dirtSpots = this.storeRef?.getDirtSpots?.() || [];
    const nearDirt = dirtSpots.some((spot) => {
      const dx = spot.position.x - customer.rig.root.position.x;
      const dz = spot.position.z - customer.rig.root.position.z;
      return Math.hypot(dx, dz) < 1.35;
    });

    const shelfId = customer.selectedShelfId || 'shelf_1';
    const inv = this.furnitureRef?.getShelfInventory?.(shelfId) || { total: 0, counts: {}, priceMultiplier: 1.0 };
    const totalInv = this.furnitureRef?.getTotalStoreInventory?.() || inv;
    let hasExpensive = false;
    let hasAbusivePrice = false;
    let hasCheap = false;
    let hasFairPrice = false;
    let expensiveProductName = '';
    let cheapProductName = '';

    const usingSuperShelf = (inv.priceMultiplier || 1) > 1.05;
    Object.entries(inv.counts).forEach(([pid, qty]) => {
      if (qty <= 0) return;
      const prod = GameState.products[pid];
      if (!prod) return;
      const evalRes = evaluatePriceFairness(prod);
      const effectivePrice = Number(prod.sellPrice) * (Number(inv.priceMultiplier) || 1.0);
      const marketPrice = evalRes.marketPrice || Number(prod.marketPrice) || Number(prod.unitCost) * 2.4;

      if (evalRes.status === 'expensive' || effectivePrice > marketPrice * 1.4) {
        hasAbusivePrice = true;
        if (!expensiveProductName) expensiveProductName = prod.name;
      } else if (evalRes.status === 'high' || effectivePrice > marketPrice * 1.15) {
        hasExpensive = true;
        if (!expensiveProductName) expensiveProductName = prod.name;
      } else if (evalRes.status === 'cheap' || effectivePrice <= marketPrice * 0.9) {
        hasCheap = true;
        if (!cheapProductName) cheapProductName = prod.name;
      } else if (effectivePrice <= marketPrice) {
        hasFairPrice = true;
        if (!cheapProductName) cheapProductName = prod.name;
      }
    });

    const feedback = selectCustomerFeedback({
      cleanliness: GameState.cleanliness,
      nearDirt,
      shelfTotal: Math.max(inv.total, totalInv.total),
      hasExpensive,
      hasAbusivePrice,
      hasCheap,
      hasFairPrice,
      expensiveProductName,
      cheapProductName,
      waitTime: customer.waitTime || 0,
      decorScore: GameState.decorScore || 0,
      usingSuperShelf,
    });

    if (feedback.tone === 'warning') {
      customer.mood = feedback.mood || 'annoyed';
      customer.complaintReason = feedback.reason || 'store';
    } else if (!customer.complaintReason) {
      customer.mood = 'happy';
    }

    this._setBubble(customer, feedback.text, feedback.tone, 4.5);
  }

  _moveToward(customer, tx, tz, dt) {
    const pos = customer.rig.root.position;
    const dx = tx - pos.x;
    const dz = tz - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.14) {
      return true;
    }
    const step = Math.min(dist, this.walkSpeed * dt);
    pos.x += (dx / dist) * step;
    pos.z += (dz / dist) * step;

    const targetYaw = Math.atan2(dx, dz);
    let diff = targetYaw - customer.rig.root.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    customer.rig.root.rotation.y += diff * (1 - Math.exp(-10 * dt));

    customer.walkPhase += dt * 9.5;
    const swing = Math.sin(customer.walkPhase) * 0.55;
    customer.rig.leftLeg.rotation.x = swing;
    customer.rig.rightLeg.rotation.x = -swing;
    customer.rig.leftArm.rotation.x = -swing * 0.7;
    customer.rig.rightArm.rotation.x = customer.rig.basketGroup.visible ? -0.68 : swing * 0.7;
    return false;
  }

  _faceTarget(customer, targetPos, dt) {
    const pos = customer.rig.root.position;
    const dx = targetPos.x - pos.x;
    const dz = targetPos.z - pos.z;
    if (Math.hypot(dx, dz) < 0.05) return;
    const desiredYaw = Math.atan2(dx, dz);
    let diff = desiredYaw - customer.rig.root.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    customer.rig.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
  }

  _relaxLimbs(customer, dt) {
    const f = 1 - Math.exp(-10 * dt);
    customer.rig.leftLeg.rotation.x = THREE.MathUtils.lerp(customer.rig.leftLeg.rotation.x, 0, f);
    customer.rig.rightLeg.rotation.x = THREE.MathUtils.lerp(customer.rig.rightLeg.rotation.x, 0, f);
    customer.rig.leftArm.rotation.x = THREE.MathUtils.lerp(customer.rig.leftArm.rotation.x, 0, f);
    const armTarget = customer.rig.basketGroup.visible ? -0.75 : 0;
    customer.rig.rightArm.rotation.x = THREE.MathUtils.lerp(customer.rig.rightArm.rotation.x, armTarget, f);
  }

  _getQueueList() {
    return this.customers.filter(
      (c) => c.state === 'QUEUEING' || c.state === 'AT_REGISTER',
    );
  }

  _sendToExit(customer) {
    this._releaseReservations(customer);
    customer.state = 'EXITING';
    customer.waypoints = [
      { x: 15.2, z: 0.35 },
      { x: 11.75, z: 0.3 },
      { x: 9.0, z: 0.3 },
      { x: 0.5, z: Math.random() < 0.5 ? -28 : 28 },
    ];
  }

  _handleShelfShopping(customer) {
    const shelfId = customer.selectedShelfId || 'shelf_1';
    const inv = this.furnitureRef?.getShelfInventory?.(shelfId) || {
      total: 0,
      counts: {},
      priceMultiplier: 1.0,
    };

    if (inv.total <= 0) {
      customer.mood = 'annoyed';
      customer.complaintReason = 'empty';
      const emptyFeedback = selectCustomerFeedback({ shelfTotal: 0 });
      this._setBubble(customer, emptyFeedback.text, 'warning', 4.5);
      this._sendToExit(customer);
      return;
    }

    const priceMultiplier = Number(inv.priceMultiplier) || 1.0;
    const affordableCandidates = [];
    let sawOverpriced = false;
    let sawCheapBargain = false;
    let overpricedName = '';
    let cheapName = '';
    Object.entries(inv.counts).forEach(([pid, qty]) => {
      const prod = GameState.products[pid];
      if (!prod || qty <= 0) return;
      const evalRes = evaluatePriceFairness(prod);
      const effectivePrice = Number(prod.sellPrice) * priceMultiplier;
      const marketPrice = evalRes.marketPrice || Number(prod.marketPrice) || Number(prod.unitCost) * 2.4;
      if (evalRes.status === 'cheap' || effectivePrice <= marketPrice) {
        sawCheapBargain = true;
        if (!cheapName) cheapName = prod.name;
      }
      if (evalRes.status === 'expensive' || evalRes.status === 'high' || effectivePrice > marketPrice * 1.15) {
        sawOverpriced = true;
        if (!overpricedName) overpricedName = prod.name;
      }
      for (let i = 0; i < qty; i++) {
        if (Math.random() <= evalRes.npcBuyChance) {
          affordableCandidates.push(pid);
        }
      }
    });

    if (affordableCandidates.length === 0 && sawOverpriced) {
      customer.mood = 'annoyed';
      customer.complaintReason = 'price';
      const priceFeedback = selectCustomerFeedback({
        cleanliness: 100,
        shelfTotal: inv.total,
        hasExpensive: true,
        expensiveProductName: overpricedName,
      });
      this._setBubble(customer, priceFeedback.text, 'warning', 4.5);
      this._sendToExit(customer);
      return;
    }

    if (affordableCandidates.length === 0) {
      this._sendToExit(customer);
      return;
    }

    if (sawCheapBargain && Math.random() < 0.65) {
      if (!customer.complaintReason) customer.mood = 'happy';
      const cheapFeedback = selectCustomerFeedback({
        cleanliness: 100,
        shelfTotal: inv.total,
        hasCheap: true,
        cheapProductName: cheapName,
      });
      this._setBubble(customer, cheapFeedback.text, 'positive', 4.0);
    }

    const desiredCount = 1 + Math.floor(Math.random() * 4);
    const toTakeIds = [];
    for (let i = 0; i < desiredCount && affordableCandidates.length > 0; i++) {
      const pickIdx = Math.floor(Math.random() * affordableCandidates.length);
      toTakeIds.push(affordableCandidates.splice(pickIdx, 1)[0]);
    }

    const takenIds = this.furnitureRef.consumeShelfItems(shelfId, toTakeIds);
    if (takenIds.length === 0) {
      this._sendToExit(customer);
      return;
    }

    customer.items = [];
    let total = 0;
    takenIds.forEach((pid, idx) => {
      consumeProductStock(pid, 1, shelfId);
      const prod = GameState.products[pid];
      const basePrice = prod ? prod.sellPrice : 4.5;
      const finalPrice = Math.round((basePrice * priceMultiplier + Number.EPSILON) * 100) / 100;
      total = Math.round((total + finalPrice + Number.EPSILON) * 100) / 100;
      customer.items.push({
        productId: pid,
        name: prod ? prod.name : pid,
        price: finalPrice,
      });

      if (this.furnitureRef?.createProductMesh) {
        const mini = this.furnitureRef.createProductMesh(pid, idx);
        mini.scale.setScalar(0.55);
        mini.position.set(-0.07 + (idx % 2) * 0.14, 0, -0.1 + Math.floor(idx / 2) * 0.16);
        customer.rig.basketItemsSlot.add(mini);
      }
    });

    customer.total = total;
    customer.waitTime = 0;

    // Si hay Auto-caja libre, usarla para agilizar el cobro
    const selfCheckout = this._pickFreeSelfCheckout();
    if (selfCheckout) {
      selfCheckout.inUseBy = customer.id;
      customer.targetSelfCheckout = selfCheckout;
      const spot = getApproachPoint(selfCheckout.worldPos, selfCheckout.rotY, 1.05, 'posZ');
      customer.waypoints = [spot];
      customer.state = 'SELF_CHECKOUT_WALK';
      this._setBubble(customer, '¡Genial, hay Auto-caja libre!', 'positive', 3.4);
      return;
    }

    customer.state = 'QUEUEING';
    this._evaluateStoreBubble(customer);
  }

  _completeServiceMachine(customer) {
    const machine = customer.targetMachine;
    if (!machine) {
      this._sendToExit(customer);
      return;
    }

    if (machine.type === 'beauty_vending') {
      const unlocked = Object.values(GameState.products).filter((p) => p && p.unlocked);
      const chosen = unlocked[Math.floor(Math.random() * unlocked.length)] || {
        name: 'Cosmético',
        sellPrice: 6.5,
      };
      recordCustomerSale(chosen.sellPrice);
      this.furnitureRef?.updateRegisterDisplay?.(formatMoney(chosen.sellPrice));
      this._setBubble(
        customer,
        `¡Súper práctica! Compré ${chosen.name} (${formatMoney(chosen.sellPrice)})`,
        'positive',
        4.0,
      );
    } else {
      const fee = 25.0;
      recordCustomerSale(fee);
      this.furnitureRef?.updateRegisterDisplay?.(formatMoney(fee));
      const msg = machine.type === 'aesthetic_device'
        ? '¡Mi piel quedó increíble! (+$25)'
        : '¡Qué maravilla esta cápsula! (+$25)';
      this._setBubble(customer, msg, 'positive', 4.0);
    }

    this._sendToExit(customer);
  }

  getNextCustomerInLine() {
    const queue = this._getQueueList();
    if (queue.length === 0) return null;
    const front = queue[0];
    const dist = Math.hypot(front.rig.root.position.x - 16.0, front.rig.root.position.z - 4.2);
    if (dist > 1.35 && front.state !== 'AT_REGISTER') {
      return null;
    }
    front.state = 'AT_REGISTER';
    return front;
  }

  completeCheckoutForCurrentCustomer(servedCustomer, farewellOptions = null) {
    const target = servedCustomer || this._getQueueList()[0];
    if (!target) return;
    target.rig.basketItemsSlot.clear();
    target.rig.basketGroup.visible = false;
    const farewellText = farewellOptions?.text || '¡Muchas gracias, todo excelente! Vuelvo pronto';
    const farewellTone = farewellOptions?.tone || 'positive';
    this._setBubble(target, farewellText, farewellTone, 3.8);
    this._sendToExit(target);
  }

  claimCustomerForMakeup(standPos, lookAtPos) {
    const candidate = this.customers.find(
      (c) =>
        !c.hadMakeupService &&
        (c.state === 'WALK_TO_SHELF' || c.state === 'SHOPPING') &&
        c.rig.root.position.x > 12.2,
    );
    if (!candidate) return null;
    candidate.hadMakeupService = true;
    candidate.makeupSpot = { x: standPos.x, z: standPos.z };
    candidate.makeupLookAt = lookAtPos ? new THREE.Vector3(lookAtPos.x, 0, lookAtPos.z) : null;
    candidate.waypoints = [{ x: standPos.x, z: standPos.z }];
    candidate.state = 'MAKEUP_WALK';
    this._setBubble(candidate, '¡Qué emoción, sesión de maquillaje!', 'positive', 3.2);
    return candidate;
  }

  completeMakeupService(customer) {
    if (!customer) return;
    this._setBubble(customer, '¡Me encantó cómo me maquilló! (+$18)', 'positive', 4.2);
    this._sendToExit(customer);
  }

  clearAll() {
    this.customers.forEach((c) => {
      this._releaseReservations(c);
      this.scene.remove(c.rig.root);
      c.bubbleEl?.remove();
    });
    this.customers = [];
  }

  _projectBubble(customer) {
    const el = customer.bubbleEl;
    if (!el) return null;

    const modalOpen = this.bubblesHidden || document.body.dataset.modalOpen === 'true';
    if (modalOpen || customer.bubbleTimer <= 0 || !customer.bubbleText) {
      el.style.display = 'none';
      return null;
    }

    if (customer.rig?.head) {
      customer.rig.head.getWorldPosition(_headWorldPos);
      _projVec.set(
        _headWorldPos.x,
        _headWorldPos.y + 0.56 * customer.profile.heightScale,
        _headWorldPos.z,
      );
    } else {
      const pos = customer.rig.root.position;
      _projVec.set(pos.x, pos.y + 2.65 * customer.profile.heightScale, pos.z);
    }

    const dist = this.camera.position.distanceTo(_projVec);
    if (dist > 22) {
      el.style.display = 'none';
      return null;
    }

    _projVec.project(this.camera);
    if (_projVec.z < -1 || _projVec.z > 1) {
      el.style.display = 'none';
      return null;
    }

    const sx = (_projVec.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-_projVec.y * 0.5 + 0.5) * window.innerHeight;
    if (sx < -80 || sx > window.innerWidth + 80 || sy < -40 || sy > window.innerHeight + 40) {
      el.style.display = 'none';
      return null;
    }

    return { customer, el, sx, sy, dist };
  }

  _renderVisibleBubbles(candidates) {
    if (candidates.length === 0) return;
    candidates.sort((a, b) => a.dist - b.dist);
    for (let i = 0; i < candidates.length; i++) {
      const item = candidates[i];
      if (i < MAX_VISIBLE_BUBBLES) {
        item.el.style.display = 'block';
        item.el.style.left = `${item.sx.toFixed(1)}px`;
        item.el.style.top = `${item.sy.toFixed(1)}px`;
      } else {
        item.el.style.display = 'none';
      }
    }
  }

  update(delta) {
    const dt = Math.min(delta, 0.12);
    const marketingActive = syncMarketingCampaign(Date.now());
    const decorBonus = Math.min(2, Math.floor((GameState.decorScore || 0) / 40));
    this.maxCustomers = Math.min(10, getMaxCustomerCapacity() + decorBonus);

    if (GameState.isOpen && !GameState.dayEnded && this.customers.length < this.maxCustomers) {
      this.spawnCooldown -= dt;
      if (this.spawnCooldown <= 0) {
        this._spawnCustomer();
        const baseDelay = Math.max(2.0, 4.2 - decorBonus * 0.45);
        const speedFactor = marketingActive ? 0.5 : 1.0;
        this.spawnCooldown = (baseDelay + Math.random() * 2.0) * speedFactor;
      }
    }

    const queue = this._getQueueList();
    const bubbleCandidates = [];

    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      if (c.bubbleTimer > 0) {
        c.bubbleTimer -= dt;
      }
      if (c.commentCooldown > 0) {
        c.commentCooldown -= dt;
      }

      if (c.state === 'ENTERING_CORRIDOR') {
        if (!GameState.isOpen && c.rig.root.position.x < 10.65) {
          c.state = 'EXITING';
          c.waypoints = [
            { x: 6.8, z: c.rig.root.position.z >= 0 ? 18 : -18 },
          ];
          this._setBubble(c, 'Oh, ya cerraron...', 'warning', 2.8);
          const proj = this._projectBubble(c);
          if (proj) bubbleCandidates.push(proj);
          continue;
        }
        const wp = c.waypoints[0];
        if (!wp) {
          const totalInv = this.furnitureRef?.getTotalStoreInventory?.() || { total: 0 };
          const serviceMachine = this._pickFreeServiceMachine();
          const preferMachine = serviceMachine && (totalInv.total <= 0 || Math.random() < 0.35);

          if (preferMachine && serviceMachine) {
            serviceMachine.inUseBy = c.id;
            c.targetMachine = serviceMachine;
            c.rig.basketGroup.visible = false;
            const spot = getApproachPoint(serviceMachine.worldPos, serviceMachine.rotY, 1.1, 'posZ');
            c.waypoints = [{ x: 17.4, z: 0.4 }, spot];
            c.state = 'WALK_TO_MACHINE';
          } else {
            const targetShelf = this._pickTargetShelf();
            c.selectedShelfId = targetShelf.id;
            c.shelfPriceMultiplier = targetShelf.priceMultiplier || 1.0;
            c.rig.basketGroup.visible = true;
            const approach = getApproachPoint(
              targetShelf.worldPos,
              targetShelf.rotY || 0,
              1.35 + (Math.random() * 0.35 - 0.15),
              'negX',
            );
            c.waypoints = [
              { x: 18.2, z: 0.5 },
              approach,
            ];
            c.state = 'WALK_TO_SHELF';
          }
        } else if (this._moveToward(c, wp.x, wp.z, dt)) {
          c.waypoints.shift();
          if (
            !c.hasDroppedDirt &&
            c.rig.root.position.x > 11.4 &&
            Math.random() < 0.35 &&
            (this.storeRef?.getDirtCount?.() || 0) < 6
          ) {
            c.hasDroppedDirt = true;
            const spawned = this.storeRef?.spawnDirtSpot?.();
            if (spawned) {
              adjustCleanliness(-8);
            }
          }
        }
      } else if (c.state === 'WALK_TO_SHELF') {
        const wp = c.waypoints[0];
        if (!wp) {
          c.state = 'SHOPPING';
          c.stateTimer = 1.25;
          const shelfEntry = (this.furnitureRef?.getAllShelves?.() || []).find(
            (s) => s.id === c.selectedShelfId,
          );
          if (shelfEntry) {
            this._faceTarget(c, shelfEntry.worldPos, 1.0);
          } else {
            c.rig.root.rotation.y = Math.PI / 2;
          }
          this._evaluateStoreBubble(c);
        } else if (this._moveToward(c, wp.x, wp.z, dt)) {
          c.waypoints.shift();
        } else if (c.commentCooldown <= 0 && c.bubbleTimer <= 0 && c.rig.root.position.x > 11.8) {
          this._evaluateStoreBubble(c);
          c.commentCooldown = 6.5 + Math.random() * 4.5;
        }
      } else if (c.state === 'SHOPPING') {
        this._relaxLimbs(c, dt);
        c.stateTimer -= dt;
        if (c.stateTimer <= 0) {
          this._handleShelfShopping(c);
        }
      } else if (c.state === 'WALK_TO_MACHINE') {
        const wp = c.waypoints[0];
        if (!wp) {
          c.state = 'USING_MACHINE';
          c.stateTimer = c.targetMachine?.type === 'beauty_vending' ? 2.2 : 4.0;
          if (c.targetMachine) {
            this._faceTarget(c, c.targetMachine.worldPos, 1.0);
            const useMsg = c.targetMachine.type === 'beauty_vending'
              ? 'Eligiendo en la expendedora...'
              : 'Probando tratamiento VIP...';
            this._setBubble(c, useMsg, 'positive', c.stateTimer);
          }
        } else if (this._moveToward(c, wp.x, wp.z, dt)) {
          c.waypoints.shift();
        }
      } else if (c.state === 'USING_MACHINE') {
        this._relaxLimbs(c, dt);
        if (c.targetMachine) {
          this._faceTarget(c, c.targetMachine.worldPos, dt);
        }
        c.stateTimer -= dt;
        if (c.stateTimer <= 0) {
          this._completeServiceMachine(c);
        }
      } else if (c.state === 'SELF_CHECKOUT_WALK') {
        const wp = c.waypoints[0];
        if (!wp) {
          c.state = 'SELF_CHECKOUT_SCAN';
          c.stateTimer = 3.0;
          if (c.targetSelfCheckout) {
            this._faceTarget(c, c.targetSelfCheckout.worldPos, 1.0);
          }
        } else if (this._moveToward(c, wp.x, wp.z, dt)) {
          c.waypoints.shift();
        }
      } else if (c.state === 'SELF_CHECKOUT_SCAN') {
        this._relaxLimbs(c, dt);
        if (c.targetSelfCheckout) {
          this._faceTarget(c, c.targetSelfCheckout.worldPos, dt);
        }
        c.stateTimer -= dt;
        if (c.stateTimer <= 0) {
          playSelfCheckoutBeep();
          recordCustomerSale(c.total);
          this.furnitureRef?.updateRegisterDisplay?.(formatMoney(c.total));
          c.rig.basketItemsSlot.clear();
          c.rig.basketGroup.visible = false;
          this._setBubble(c, `¡Auto-caja lista! (${formatMoney(c.total)})`, 'positive', 3.6);
          this._sendToExit(c);
        }
      } else if (c.state === 'QUEUEING' || c.state === 'AT_REGISTER') {
        c.waitTime += dt;
        if (c.waitTime > 12 && c.commentCooldown <= 0 && c.bubbleTimer <= 0) {
          c.mood = 'impatient';
          c.complaintReason = 'wait';
          const waitFeedback = selectCustomerFeedback({ waitTime: c.waitTime });
          this._setBubble(c, waitFeedback.text, 'warning', 4.2);
          c.commentCooldown = 8.5 + Math.random() * 4.0;
        }
        const slotIdx = Math.max(0, queue.indexOf(c));
        const queueSpot = getCheckoutQueueSpot(slotIdx);
        const arrived = this._moveToward(c, queueSpot.x, queueSpot.z, dt);
        if (arrived) {
          this._relaxLimbs(c, dt);
          const desiredYaw = 0;
          let diff = desiredYaw - c.rig.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          c.rig.root.rotation.y += diff * (1 - Math.exp(-10 * dt));
        }
      } else if (c.state === 'MAKEUP_WALK') {
        const wp = c.waypoints[0];
        if (!wp) {
          c.state = 'MAKEUP_SERVICE';
          if (c.makeupLookAt) {
            this._faceTarget(c, c.makeupLookAt, 1.0);
          }
          this._setBubble(c, '¡Lista para mi cambio de look!', 'positive', 3.4);
        } else if (this._moveToward(c, wp.x, wp.z, dt)) {
          c.waypoints.shift();
        }
      } else if (c.state === 'MAKEUP_SERVICE') {
        this._relaxLimbs(c, dt);
        if (c.makeupLookAt) {
          this._faceTarget(c, c.makeupLookAt, dt);
        }
      } else if (c.state === 'EXITING') {
        const wp = c.waypoints[0];
        if (!wp) {
          this._releaseReservations(c);
          this.scene.remove(c.rig.root);
          c.bubbleEl?.remove();
          this.customers.splice(i, 1);
          continue;
        }
        if (this._moveToward(c, wp.x, wp.z, dt)) {
          c.waypoints.shift();
        }
      }

      const proj = this._projectBubble(c);
      if (proj) {
        bubbleCandidates.push(proj);
      }
    }

    this._renderVisibleBubbles(bubbleCandidates);
  }
}
