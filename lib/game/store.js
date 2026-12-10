import * as THREE from 'three';
import {
  createTilePBRTextures,
  createWoodPBRTextures,
  createWallpaperTexture,
  createContactShadow,
  createLightGlowSprite,
} from './graphics.js';

export const ESCALATOR_SPEC = {
  startX: 21.2,
  endX: 27.6,
  centerZ: -5.5,
  halfWidth: 0.92,
  baseY: 0.0,
  topY: 4.6,
  cutoutMinX: 20.4,
  cutoutMaxX: 27.6,
  cutoutMinZ: -6.55,
  cutoutMaxZ: -4.45,
};

export const EXPANSION_LAYOUTS = [
  { level: 0, minX: 11.1, maxX: 25.0, minZ: -8.0, maxZ: 8.0, hasSecondFloor: false, floor2: null },
  { level: 1, minX: 11.1, maxX: 27.0, minZ: -9.0, maxZ: 9.0, hasSecondFloor: false, floor2: null },
  { level: 2, minX: 11.1, maxX: 29.0, minZ: -10.0, maxZ: 10.0, hasSecondFloor: false, floor2: null },
  { level: 3, minX: 11.1, maxX: 31.0, minZ: -11.0, maxZ: 11.0, hasSecondFloor: false, floor2: null },
  { level: 4, minX: 11.1, maxX: 33.0, minZ: -12.0, maxZ: 12.0, hasSecondFloor: false, floor2: null },
  {
    level: 5,
    minX: 11.1,
    maxX: 33.0,
    minZ: -12.0,
    maxZ: 12.0,
    hasSecondFloor: true,
    floor2: { minX: 18.0, maxX: 33.0, minZ: -10.5, maxZ: 4.5, floorY: 4.6, ceilingY: 9.0 },
  },
  {
    level: 6,
    minX: 11.1,
    maxX: 33.0,
    minZ: -12.0,
    maxZ: 12.0,
    hasSecondFloor: true,
    floor2: { minX: 15.0, maxX: 33.0, minZ: -11.2, maxZ: 7.5, floorY: 4.6, ceilingY: 9.0 },
  },
  {
    level: 7,
    minX: 11.1,
    maxX: 33.0,
    minZ: -12.0,
    maxZ: 12.0,
    hasSecondFloor: true,
    floor2: { minX: 12.6, maxX: 33.0, minZ: -11.6, maxZ: 10.2, floorY: 4.6, ceilingY: 9.0 },
  },
  {
    level: 8,
    minX: 11.1,
    maxX: 33.0,
    minZ: -12.0,
    maxZ: 12.0,
    hasSecondFloor: true,
    floor2: { minX: 11.4, maxX: 33.0, minZ: -12.0, maxZ: 12.0, floorY: 4.6, ceilingY: 9.0 },
  },
];

export function getExpansionLayout(level = 0) {
  const idx = Math.max(0, Math.min(EXPANSION_LAYOUTS.length - 1, Math.floor(Number(level) || 0)));
  return EXPANSION_LAYOUTS[idx];
}

/**
 * Calcula la elevación Y del suelo para un punto (x, z) considerando la escalera eléctrica y el 2º piso.
 */
export function computeFloorHeightAt(x, z, currentY = 0, layout = EXPANSION_LAYOUTS[0]) {
  if (!layout || !layout.hasSecondFloor || !layout.floor2) {
    return 0;
  }

  const esc = ESCALATOR_SPEC;
  const inEscalatorZ = Math.abs(z - esc.centerZ) <= esc.halfWidth + 0.15;
  const inEscalatorX = x >= esc.startX - 0.55 && x <= esc.endX + 0.55;

  if (inEscalatorZ && inEscalatorX) {
    const t = Math.max(0, Math.min(1, (x - esc.startX) / (esc.endX - esc.startX)));
    return esc.baseY + t * (esc.topY - esc.baseY);
  }

  const f2 = layout.floor2;
  const inFloor2Footprint =
    x >= f2.minX - 0.1 && x <= f2.maxX + 0.1 && z >= f2.minZ - 0.1 && z <= f2.maxZ + 0.1;
  const inCutout =
    x >= esc.cutoutMinX &&
    x <= esc.cutoutMaxX &&
    z >= esc.cutoutMinZ &&
    z <= esc.cutoutMaxZ;

  if (currentY >= 2.2 && inFloor2Footprint && !inCutout) {
    return f2.floorY;
  }

  return 0;
}

function createStuccoFacadeTextures() {
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  cCtx.fillStyle = '#e8c4e8';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const x = (i * 73) % size;
    const y = (i * 137) % size;
    const r = 1 + (i % 3);
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(190,140,190,0.18)';
    cCtx.fillRect(x, y, r, r);

    bCtx.fillStyle = i % 2 === 0 ? '#a4a4a4' : '#646464';
    bCtx.fillRect(x, y, r, r);
  }

  // Sutiles líneas horizontales de estuco boutique
  cCtx.fillStyle = 'rgba(255,255,255,0.12)';
  bCtx.fillStyle = '#606060';
  for (let y = 32; y < size; y += 64) {
    cCtx.fillRect(0, y, size, 2);
    bCtx.fillRect(0, y, size, 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { map, bumpMap };
}

function createMainStoreSignTexture() {
  if (typeof document === 'undefined') return null;
  const width = 2048;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#f3ef1a');
  bgGrad.addColorStop(0.5, '#e8e600');
  bgGrad.addColorStop(1, '#d9d400');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Franjas de bisel superior e inferior
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(0, 0, width, 10);
  ctx.fillStyle = '#b8a800';
  ctx.fillRect(0, height - 10, width, 10);

  // Marco interior dorado suave
  ctx.strokeStyle = 'rgba(180, 130, 12, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 16, width - 36, height - 32);

  // 1. Placa izquierda con avatar stylized + "josh"
  const cardX = 56;
  const cardY = 22;
  const cardW = 206;
  const cardH = height - 44;

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 18);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#d4a017';
  ctx.stroke();

  ctx.fillStyle = '#dbeafe';
  ctx.beginPath();
  ctx.roundRect(cardX + 12, cardY + 12, cardW - 24, cardH - 58, 12);
  ctx.fill();

  const cx = cardX + cardW / 2;
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.roundRect(cx - 44, cardY + 104, 88, 38, 9);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(cx - 10, cardY + 104, 20, 38);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.roundRect(cx - 30, cardY + 42, 60, 58, 12);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.fillRect(cx - 33, cardY + 26, 66, 22);
  ctx.fillRect(cx - 30, cardY + 44, 72, 8);
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.arc(cx - 11, cardY + 68, 4.2, 0, Math.PI * 2);
  ctx.arc(cx + 11, cardY + 68, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3.8;
  ctx.strokeStyle = '#18181b';
  ctx.beginPath();
  ctx.arc(cx, cardY + 72, 13, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = '#18181b';
  ctx.font = '900 32px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('josh', cx, cardY + cardH - 22);

  // 2. Título principal "MAKEUP STORE" centrado con contorno y sombra suave
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 144px "Segoe UI", system-ui, sans-serif';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 16;
  ctx.strokeStyle = 'rgba(47, 54, 64, 0.78)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  const titleX = width * 0.5;
  const titleY = height * 0.52;
  ctx.strokeText('MAKEUP STORE', titleX, titleY);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('MAKEUP STORE', titleX, titleY);
  ctx.restore();

  // 3. Medalla dorada circular "VIP ★★★★★" a la derecha
  const medalX = width - 165;
  const medalY = height / 2;
  const medalR = 98;

  ctx.save();
  const medalGrad = ctx.createRadialGradient(
    medalX - 24,
    medalY - 26,
    12,
    medalX,
    medalY,
    medalR,
  );
  medalGrad.addColorStop(0, '#fff7cc');
  medalGrad.addColorStop(0.35, '#fbbf24');
  medalGrad.addColorStop(0.78, '#d97706');
  medalGrad.addColorStop(1, '#92400e');

  ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = medalGrad;
  ctx.beginPath();
  ctx.arc(medalX, medalY, medalR, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(medalX, medalY, medalR - 8, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.arc(medalX, medalY, medalR - 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 56px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('VIP', medalX, medalY - 12);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 24px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('★★★★★', medalX, medalY + 42);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createNeonSignTexture(isOpen) {
  if (typeof document === 'undefined') return null;
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, height);

  const neonColor = isOpen ? '#2aff55' : '#ff2a2a';
  const label = isOpen ? 'OPEN' : 'CLOSED';

  ctx.strokeStyle = neonColor;
  ctx.lineWidth = 10;
  ctx.shadowColor = neonColor;
  ctx.shadowBlur = 22;
  ctx.strokeRect(16, 16, width - 32, height - 32);

  ctx.font = '900 104px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = neonColor;
  ctx.fillText(label, width / 2, height / 2 + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawLikePlaqueCanvas(canvas, likesCount = 12) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fff5f8');
  grad.addColorStop(1, '#ffe4ef');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#f5a623';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Corazón rosa brillante a la izquierda
  const hx = 108;
  const hy = h / 2 + 6;
  ctx.save();
  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.moveTo(hx, hy + 42);
  ctx.bezierCurveTo(hx - 58, hy + 4, hx - 54, hy - 48, hx - 20, hy - 48);
  ctx.bezierCurveTo(hx - 4, hy - 48, hx, hy - 30, hx, hy - 22);
  ctx.bezierCurveTo(hx, hy - 30, hx + 4, hy - 48, hx + 20, hy - 48);
  ctx.bezierCurveTo(hx + 54, hy - 48, hx + 58, hy + 4, hx, hy + 42);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#9d174d';
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#831843';
  ctx.font = '900 50px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Me gusta', 184, h * 0.34);

  // Insignia con contador dinámico
  ctx.fillStyle = '#be185d';
  ctx.beginPath();
  ctx.roundRect(184, h * 0.54, 240, 74, 20);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`♥ ${Math.max(0, Math.floor(Number(likesCount) || 0))}`, 304, h * 0.54 + 39);
}

function createSidewalkEaselTexture() {
  if (typeof document === 'undefined') return null;
  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fff1f7');
  grad.addColorStop(1, '#fce7f3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#db2777';
  ctx.lineWidth = 16;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.fillStyle = '#be185d';
  ctx.beginPath();
  ctx.roundRect(54, 48, w - 108, 66, 20);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('OFERTA DE HOY', w / 2, 82);

  // Ilustración de polvera Rubor Terra Soul
  const bx = w / 2;
  const by = 248;
  ctx.fillStyle = '#e5c17d';
  ctx.beginPath();
  ctx.arc(bx, by, 98, 0, Math.PI * 2);
  ctx.fill();

  const panGrad = ctx.createRadialGradient(bx - 16, by - 16, 12, bx, by, 76);
  panGrad.addColorStop(0, '#f9a8d4');
  panGrad.addColorStop(0.55, '#ec4899');
  panGrad.addColorStop(1, '#be185d');
  ctx.fillStyle = panGrad;
  ctx.beginPath();
  ctx.arc(bx, by, 76, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#831843';
  ctx.font = '900 40px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('¡Rubor Terra Soul', w / 2, 412);
  ctx.fillText('disponible!', w / 2, 464);

  ctx.fillStyle = '#db2777';
  ctx.font = '800 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Pasa y descúbrelo ★', w / 2, 548);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createWelcomeMatTexture() {
  if (typeof document === 'undefined') return null;
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f472b6';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.strokeStyle = '#fdf2f8';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, w - 64, h - 64);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('BIENVENIDOS', w / 2, h * 0.44);
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 28px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('★ MAKEUP STORE ★', w / 2, h * 0.7);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSecurityCamera(darkMetalMat) {
  const cam = new THREE.Group();

  const mount = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12),
    darkMetalMat,
  );
  mount.rotation.x = Math.PI / 2;
  cam.add(mount);

  const arm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8),
    darkMetalMat,
  );
  arm.rotation.x = Math.PI / 2;
  arm.position.set(0, -0.02, 0.12);
  cam.add(arm);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.14, 0.28),
    darkMetalMat,
  );
  body.position.set(0, -0.06, 0.28);
  body.rotation.x = 0.35;
  cam.add(body);

  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.06, 12),
    new THREE.MeshStandardMaterial({
      color: 0x09090b,
      roughness: 0.15,
      metalness: 0.9,
    }),
  );
  lens.rotation.x = Math.PI / 2 + 0.35;
  lens.position.set(0, -0.11, 0.41);
  cam.add(lens);

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xff2a2a }),
  );
  led.position.set(0.05, -0.02, 0.4);
  cam.add(led);

  return cam;
}

function createFloorChevron(material) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.28, -0.44);
  shape.lineTo(0.26, 0);
  shape.lineTo(-0.28, 0.44);
  shape.lineTo(-0.08, 0.44);
  shape.lineTo(0.46, 0);
  shape.lineTo(-0.08, -0.44);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function createWallLantern(goldAccentMat, copperMat) {
  const group = new THREE.Group();

  const wallPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.34, 0.16),
    copperMat,
  );
  group.add(wallPlate);

  const arm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.28, 10),
    copperMat,
  );
  arm.rotation.z = Math.PI / 2;
  arm.position.set(-0.14, 0.06, 0);
  group.add(arm);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 0.18, 6),
    copperMat,
  );
  cap.position.set(-0.26, 0.12, 0);
  group.add(cap);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 10, 8),
    goldAccentMat,
  );
  finial.position.set(-0.26, 0.23, 0);
  group.add(finial);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e7,
    emissive: 0xffc864,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const glassCage = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.1, 0.26, 6),
    bulbMat,
  );
  glassCage.position.set(-0.26, -0.06, 0);
  group.add(glassCage);

  const baseCup = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 0.1, 6),
    copperMat,
  );
  baseCup.rotation.x = Math.PI;
  baseCup.position.set(-0.26, -0.22, 0);
  group.add(baseCup);

  const glow = createLightGlowSprite(0xffd27d, 2.2, 0.54);
  glow.position.set(-0.28, -0.04, 0);
  group.add(glow);

  return { group, glow, bulbMat };
}

function createEntrancePlanter(goldAccentMat, moldingMat) {
  const group = new THREE.Group();

  const shadow = createContactShadow(0.95, 0.95, 0.28);
  group.add(shadow);

  const potMat = moldingMat;
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
  const leafDarkMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45 });

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.52, 16),
    potMat,
  );
  pot.position.y = 0.26;
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.06, 16),
    goldAccentMat,
  );
  rim.position.y = 0.51;
  group.add(rim);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.04, 14),
    soilMat,
  );
  soil.position.y = 0.52;
  group.add(soil);

  const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), leafMat);
  bush.position.set(0, 0.82, 0);
  bush.castShadow = true;
  group.add(bush);

  [
    { x: 0.16, y: 0.74, z: 0.12, r: 0.2 },
    { x: -0.15, y: 0.76, z: -0.14, r: 0.21 },
    { x: 0, y: 1.06, z: 0, r: 0.19 },
  ].forEach((b) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(b.r, 0), leafDarkMat);
    puff.position.set(b.x, b.y, b.z);
    puff.castShadow = true;
    group.add(puff);
  });

  [
    [0.2, 0.94, 0.16],
    [-0.18, 0.9, 0.14],
    [0.1, 1.14, -0.1],
    [-0.14, 0.85, -0.2],
  ].forEach(([fx, fy, fz]) => {
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), blossomMat);
    flower.position.set(fx, fy, fz);
    group.add(flower);
  });

  return group;
}

function createWindowDisplayPedestal(kind, goldAccentMat, moldingMat, ledMat, windowGlassMat) {
  const group = new THREE.Group();

  const shadow = createContactShadow(0.86, 0.86, 0.24);
  shadow.position.y = 0.054;
  group.add(shadow);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.37, 0.78, 18),
    moldingMat,
  );
  plinth.position.y = 0.44;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const baseRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.39, 0.05, 18),
    goldAccentMat,
  );
  baseRing.position.y = 0.075;
  group.add(baseRing);

  const topRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.04, 18),
    goldAccentMat,
  );
  topRing.position.y = 0.84;
  group.add(topRing);

  const ledCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.33, 0.015, 8, 24),
    ledMat,
  );
  ledCollar.rotation.x = Math.PI / 2;
  ledCollar.position.y = 0.865;
  group.add(ledCollar);

  const displayTurntable = new THREE.Group();
  displayTurntable.position.y = 0.88;

  if (kind === 'lipstick') {
    const tubeBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.12, 0.24, 14),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.3, metalness: 0.15 }),
    );
    tubeBase.position.y = 0.12;
    displayTurntable.add(tubeBase);

    const goldCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.115, 0.12, 14),
      goldAccentMat,
    );
    goldCollar.position.y = 0.29;
    displayTurntable.add(goldCollar);

    const balm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.088, 0.22, 14),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.22, metalness: 0.08 }),
    );
    balm.position.y = 0.44;
    displayTurntable.add(balm);

    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.14, 14),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.18 }),
    );
    tip.position.y = 0.61;
    tip.rotation.z = 0.24;
    displayTurntable.add(tip);
  } else {
    const flaconMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      roughness: 0.12,
      metalness: 0.18,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
      envMapIntensity: 1.35,
    });
    const flacon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.2), flaconMat);
    flacon.position.y = 0.18;
    displayTurntable.add(flacon);

    const label = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.16, 0.21),
      moldingMat,
    );
    label.position.y = 0.18;
    displayTurntable.add(label);

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 0.1, 14),
      goldAccentMat,
    );
    neck.position.y = 0.4;
    displayTurntable.add(neck);

    const gemCap = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      goldAccentMat,
    );
    gemCap.position.y = 0.54;
    displayTurntable.add(gemCap);
  }

  group.add(displayTurntable);

  // Vitrina cilíndrica de cristal protector + foco superior
  const glassDome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.82, 18, 1, true),
    windowGlassMat,
  );
  glassDome.position.y = 1.28;
  glassDome.renderOrder = 4;
  group.add(glassDome);

  return { group, turntable: displayTurntable };
}

function disposeGroupGeometries(group) {
  group.traverse((child) => {
    if (child.isMesh && child.geometry) {
      child.geometry.dispose();
    }
  });
}

export const DOOR_OPEN_ANGLE = Math.PI * 0.48;
export const DOOR_SPEC = {
  centerX: 11.1,
  centerZ: 0,
  pivotZ: 1.53,
  leafWidth: 1.5,
  leafHeight: 3.12,
  halfThickness: 0.08,
  triggerHalfX: 2.95,
  triggerHalfZ: 2.55,
  releaseHalfX: 3.45,
  releaseHalfZ: 2.95,
};

/**
 * Determina el ángulo objetivo de las puertas de cristal:
 * - Si el local está abierto, permanecen siempre abiertas.
 * - Si el local está cerrado, solo se abren cuando el jugador se acerca a la entrada en planta baja.
 * @param {{ isStoreOpen?: boolean; playerPos?: { x: number; y?: number; z: number } | null; wasPlayerNear?: boolean }} [params]
 */
export function computeDoorTargetState({
  isStoreOpen = false,
  playerPos = null,
  wasPlayerNear = false,
} = {}) {
  if (isStoreOpen) {
    return {
      shouldOpen: true,
      playerNear: false,
      targetAngle: DOOR_OPEN_ANGLE,
    };
  }

  let playerNear = false;
  if (
    playerPos &&
    Number.isFinite(playerPos.x) &&
    Number.isFinite(playerPos.z) &&
    (playerPos.y ?? 0) < 2.2
  ) {
    const dx = Math.abs(playerPos.x - DOOR_SPEC.centerX);
    const dz = Math.abs(playerPos.z - DOOR_SPEC.centerZ);
    const limX = wasPlayerNear ? DOOR_SPEC.releaseHalfX : DOOR_SPEC.triggerHalfX;
    const limZ = wasPlayerNear ? DOOR_SPEC.releaseHalfZ : DOOR_SPEC.triggerHalfZ;
    playerNear = dx <= limX && dz <= limZ;
  }

  return {
    shouldOpen: playerNear,
    playerNear,
    targetAngle: playerNear ? DOOR_OPEN_ANGLE : 0,
  };
}

/**
 * Actualiza in-place los colisionadores Box3 físicos de ambas hojas de la puerta
 * para impedir que se atraviesen cuando están cerradas o al girar.
 * @param {number} angle
 * @param {THREE.Box3} leftBox
 * @param {THREE.Box3} rightBox
 */
export function updateDoorLeafColliders(angle, leftBox, rightBox) {
  const clamped = Math.max(0, Math.min(DOOR_OPEN_ANGLE, Number(angle) || 0));
  const sinA = Math.sin(clamped);
  const cosA = Math.cos(clamped);
  const tipX = DOOR_SPEC.centerX + DOOR_SPEC.leafWidth * sinA;
  const minX = DOOR_SPEC.centerX - DOOR_SPEC.halfThickness;
  const maxX = Math.max(DOOR_SPEC.centerX + DOOR_SPEC.halfThickness, tipX + 0.06);

  const leftTipZ = -DOOR_SPEC.pivotZ + DOOR_SPEC.leafWidth * cosA;
  const leftMaxZ = clamped < 0.06 ? 0.04 : leftTipZ + 0.06;
  leftBox.min.set(minX, 0, -DOOR_SPEC.pivotZ - 0.07);
  leftBox.max.set(maxX, DOOR_SPEC.leafHeight, leftMaxZ);

  const rightTipZ = DOOR_SPEC.pivotZ - DOOR_SPEC.leafWidth * cosA;
  const rightMinZ = clamped < 0.06 ? -0.04 : rightTipZ - 0.06;
  rightBox.min.set(minX, 0, rightMinZ);
  rightBox.max.set(maxX, DOOR_SPEC.leafHeight, DOOR_SPEC.pivotZ + 0.07);
}

/**
 * Construye el edificio, fachada boutique, escaparates, escalera eléctrica y lógica del local.
 * @param {THREE.Scene} scene
 */
export function buildStore(scene) {
  const storeGroup = new THREE.Group();
  storeGroup.name = 'MakeupStore';

  const expandableGroup = new THREE.Group();
  expandableGroup.name = 'StoreExpandableShell';
  storeGroup.add(expandableGroup);

  const colliders = [];
  const leftDoorCollider = new THREE.Box3();
  const rightDoorCollider = new THREE.Box3();
  updateDoorLeafColliders(0, leftDoorCollider, rightDoorCollider);
  let interactiveObjects = [];
  const dirtSpots = [];
  let dirtSeq = 1;

  let openState = false;
  let currentDoorAngle = 0;
  let targetDoorAngle = 0;
  let playerNearDoor = false;
  /** @type {{ x: number; y?: number; z: number } | null} */
  let lastPlayerPos = null;
  let lastReportedDoorState = '';
  let floorStyle = 'checkered';
  let expansionLevel = 0;
  let currentLayout = getExpansionLayout(0);

  let escalatorSteps = [];
  let escalatorPhase = 0;
  let secondFloorSlabGroup = null;

  const stuccoTex = createStuccoFacadeTextures();
  const pastelPinkMat = new THREE.MeshStandardMaterial({
    ...(stuccoTex.map ? { map: stuccoTex.map } : {}),
    ...(stuccoTex.bumpMap ? { bumpMap: stuccoTex.bumpMap, bumpScale: 0.008 } : {}),
    color: 0xf4dcf4,
    roughness: 0.62,
    metalness: 0.05,
    envMapIntensity: 0.8,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x2f3640,
    roughness: 0.34,
    metalness: 0.68,
    envMapIntensity: 1.1,
  });
  const blackRubberMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.72,
    metalness: 0.12,
  });
  const stepMetalMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.3,
    metalness: 0.8,
    envMapIntensity: 1.15,
  });
  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff4ff,
    transparent: true,
    opacity: 0.24,
    roughness: 0.06,
    metalness: 0.1,
    reflectivity: 0.92,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.4,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const wallpaper = createWallpaperTexture();
  const interiorWallMat = new THREE.MeshStandardMaterial({
    map: wallpaper.map || undefined,
    bumpMap: wallpaper.bumpMap || undefined,
    bumpScale: 0.008,
    color: 0xffffff,
    roughness: 0.8,
    metalness: 0.02,
    envMapIntensity: 0.65,
  });

  const moldingMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.34,
    metalness: 0.08,
    envMapIntensity: 0.95,
  });
  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf5a623,
    roughness: 0.22,
    metalness: 0.86,
    envMapIntensity: 1.3,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd97736,
    roughness: 0.28,
    metalness: 0.82,
    envMapIntensity: 1.2,
  });
  const yellowStripeMat = new THREE.MeshStandardMaterial({
    color: 0xe6e600,
    roughness: 0.42,
    metalness: 0.06,
  });
  const silverHandleMat = new THREE.MeshStandardMaterial({
    color: 0xf5a623,
    roughness: 0.18,
    metalness: 0.9,
    envMapIntensity: 1.3,
  });
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf8,
    emissive: 0xfff4e0,
    emissiveIntensity: 1.4,
    roughness: 0.15,
  });

  const tilePBR = createTilePBRTextures();
  const woodPBR = createWoodPBRTextures();

  const floorMat = new THREE.MeshStandardMaterial({
    map: tilePBR.map || undefined,
    bumpMap: tilePBR.bumpMap || undefined,
    bumpScale: 0.018,
    roughnessMap: tilePBR.roughnessMap || undefined,
    roughness: 1.0,
    metalness: 0.08,
    envMapIntensity: 1.15,
    color: 0xffffff,
  });

  function setFloorStyle(style = 'checkered') {
    const next = style === 'wood' ? 'wood' : 'checkered';
    floorStyle = next;
    const pbr = next === 'wood' ? woodPBR : tilePBR;
    floorMat.map = pbr.map || null;
    floorMat.bumpMap = pbr.bumpMap || null;
    floorMat.roughnessMap = pbr.roughnessMap || null;
    floorMat.bumpScale = next === 'wood' ? 0.024 : 0.018;
    floorMat.needsUpdate = true;
    return floorStyle;
  }

  function addWallMoldings(targetGroup, w, d, x, z, baseY = 0, height = 4.6, trimOffsetZ = 0, trimOffsetX = 0) {
    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, d), moldingMat);
    baseboard.position.set(x, baseY + 0.14, z);
    baseboard.receiveShadow = true;
    targetGroup.add(baseboard);

    const goldLine = new THREE.Mesh(
      new THREE.BoxGeometry(
        trimOffsetX !== 0 ? 0.025 : Math.max(0.05, w - 0.04),
        0.028,
        trimOffsetZ !== 0 ? 0.025 : Math.max(0.05, d - 0.04),
      ),
      goldAccentMat,
    );
    goldLine.position.set(x + trimOffsetX, baseY + 0.24, z + trimOffsetZ);
    targetGroup.add(goldLine);

    const crown = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), moldingMat);
    crown.position.set(x, baseY + height - 0.14, z);
    targetGroup.add(crown);
  }

  function addCeilingFixture(targetGroup, lx, ly, lz) {
    const fixture = new THREE.Group();
    fixture.position.set(lx, ly, lz);

    const outerBezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.44, 0.05, 18),
      darkMetalMat,
    );
    fixture.add(outerBezel);

    const innerTrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.42, 0.055, 18),
      goldAccentMat,
    );
    innerTrim.position.y = -0.005;
    fixture.add(innerTrim);

    const diffuser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.058, 18),
      ledMat,
    );
    diffuser.position.y = -0.008;
    fixture.add(diffuser);

    targetGroup.add(fixture);
  }

  function addGlassBalustrade(targetGroup, x1, z1, x2, z2, baseY = 4.6) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const length = Math.hypot(dx, dz);
    if (length < 0.2) return;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const angle = Math.atan2(dx, dz);

    const railGroup = new THREE.Group();
    railGroup.position.set(cx, baseY, cz);
    railGroup.rotation.y = angle;

    const glassH = 1.02;
    const glassPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, glassH, length - 0.08),
      windowGlassMat,
    );
    glassPanel.position.y = glassH / 2 + 0.06;
    glassPanel.renderOrder = 3;
    railGroup.add(glassPanel);

    const baseTrack = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.09, length),
      darkMetalMat,
    );
    baseTrack.position.y = 0.045;
    railGroup.add(baseTrack);

    const goldHandrail = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.07, length + 0.04),
      goldAccentMat,
    );
    goldHandrail.position.y = glassH + 0.09;
    railGroup.add(goldHandrail);

    const postCount = Math.max(2, Math.round(length / 2.6) + 1);
    for (let i = 0; i < postCount; i++) {
      const t = i / (postCount - 1) - 0.5;
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, glassH + 0.08, 0.08),
        goldAccentMat,
      );
      post.position.set(0, (glassH + 0.08) / 2, t * (length - 0.08));
      railGroup.add(post);
    }

    targetGroup.add(railGroup);
  }

  function addFloorRectWithCutout(targetGroup, minX, maxX, minZ, maxZ, yCenter, thickness, material, cutout = null) {
    const rects = [];
    if (!cutout) {
      rects.push({ x0: minX, x1: maxX, z0: minZ, z1: maxZ });
    } else {
      const cx0 = Math.max(minX, cutout.minX);
      const cx1 = Math.min(maxX, cutout.maxX);
      const cz0 = Math.max(minZ, cutout.minZ);
      const cz1 = Math.min(maxZ, cutout.maxZ);
      if (cx0 >= cx1 || cz0 >= cz1) {
        rects.push({ x0: minX, x1: maxX, z0: minZ, z1: maxZ });
      } else {
        if (cx0 > minX + 0.05) rects.push({ x0: minX, x1: cx0, z0: minZ, z1: maxZ });
        if (maxX > cx1 + 0.05) rects.push({ x0: cx1, x1: maxX, z0: minZ, z1: maxZ });
        if (cz0 > minZ + 0.05) rects.push({ x0: cx0, x1: cx1, z0: minZ, z1: cz0 });
        if (maxZ > cz1 + 0.05) rects.push({ x0: cx0, x1: cx1, z0: cz1, z1: maxZ });
      }
    }

    rects.forEach((r) => {
      const w = r.x1 - r.x0;
      const d = r.z1 - r.z0;
      if (w < 0.05 || d < 0.05) return;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, thickness, d), material);
      mesh.position.set((r.x0 + r.x1) / 2, yCenter, (r.z0 + r.z1) / 2);
      mesh.receiveShadow = true;
      targetGroup.add(mesh);
    });
  }

  function buildEscalator(targetGroup) {
    const esc = ESCALATOR_SPEC;
    const escGroup = new THREE.Group();
    escGroup.name = 'StoreEscalator';

    const spanX = esc.endX - esc.startX;
    const spanY = esc.topY - esc.baseY;
    const rampLen = Math.hypot(spanX, spanY);
    const slopeAngle = Math.atan2(spanY, spanX);
    const midX = (esc.startX + esc.endX) / 2;
    const midY = (esc.baseY + esc.topY) / 2;
    const fullW = esc.halfWidth * 2;

    const truss = new THREE.Mesh(
      new THREE.BoxGeometry(rampLen + 0.4, 0.34, fullW + 0.24),
      darkMetalMat,
    );
    truss.position.set(midX, midY - 0.24, esc.centerZ);
    truss.rotation.z = slopeAngle;
    truss.castShadow = true;
    truss.receiveShadow = true;
    escGroup.add(truss);

    [-1, 1].forEach((side) => {
      const zOff = esc.centerZ + side * (esc.halfWidth + 0.08);

      const lowerSkirt = new THREE.Mesh(
        new THREE.BoxGeometry(rampLen + 0.3, 0.36, 0.14),
        darkMetalMat,
      );
      lowerSkirt.position.set(midX, midY + 0.08, zOff);
      lowerSkirt.rotation.z = slopeAngle;
      escGroup.add(lowerSkirt);

      const glassSide = new THREE.Mesh(
        new THREE.BoxGeometry(rampLen + 0.1, 0.72, 0.045),
        windowGlassMat,
      );
      glassSide.position.set(midX, midY + 0.6, zOff);
      glassSide.rotation.z = slopeAngle;
      glassSide.renderOrder = 3;
      escGroup.add(glassSide);

      const handrail = new THREE.Mesh(
        new THREE.BoxGeometry(rampLen + 0.55, 0.09, 0.12),
        blackRubberMat,
      );
      handrail.position.set(midX, midY + 0.99, zOff);
      handrail.rotation.z = slopeAngle;
      escGroup.add(handrail);

      const goldTrim = new THREE.Mesh(
        new THREE.BoxGeometry(rampLen + 0.35, 0.04, 0.16),
        goldAccentMat,
      );
      goldTrim.position.set(midX, midY + 0.26, zOff);
      goldTrim.rotation.z = slopeAngle;
      escGroup.add(goldTrim);
    });

    [
      { x: esc.startX - 0.35, y: esc.baseY + 0.055 },
      { x: esc.endX + 0.35, y: esc.topY + 0.055 },
    ].forEach((plate) => {
      const comb = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.06, fullW + 0.08),
        darkMetalMat,
      );
      comb.position.set(plate.x, plate.y, esc.centerZ);
      escGroup.add(comb);

      const safetyLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.068, fullW),
        yellowStripeMat,
      );
      safetyLine.position.set(
        plate.x + (plate.y < 1 ? 0.22 : -0.22),
        plate.y + 0.004,
        esc.centerZ,
      );
      escGroup.add(safetyLine);
    });

    const stepCount = 22;
    const stepGeo = new THREE.BoxGeometry(0.36, 0.16, fullW - 0.12);
    const noseGeo = new THREE.BoxGeometry(0.05, 0.025, fullW - 0.14);
    const newSteps = [];

    for (let i = 0; i < stepCount; i++) {
      const stepGroup = new THREE.Group();
      const tread = new THREE.Mesh(stepGeo, stepMetalMat);
      tread.receiveShadow = true;
      stepGroup.add(tread);

      const nose = new THREE.Mesh(noseGeo, yellowStripeMat);
      nose.position.set(-0.16, 0.082, 0);
      stepGroup.add(nose);

      stepGroup.userData.baseIndex = i;
      stepGroup.userData.stepCount = stepCount;
      escGroup.add(stepGroup);
      newSteps.push(stepGroup);
    }

    escalatorSteps = newSteps;
    updateEscalatorStepPositions();
    targetGroup.add(escGroup);
  }

  function updateEscalatorStepPositions() {
    if (escalatorSteps.length === 0) return;
    const esc = ESCALATOR_SPEC;
    const count = escalatorSteps.length;
    for (let i = 0; i < count; i++) {
      const step = escalatorSteps[i];
      const t = ((i / count) + escalatorPhase) % 1;
      const sx = esc.startX + t * (esc.endX - esc.startX);
      const sy = esc.baseY + t * (esc.topY - esc.baseY) + 0.08;
      step.position.set(sx, sy, esc.centerZ);
    }
  }

  function rebuildExpandableStructure(level) {
    disposeGroupGeometries(expandableGroup);
    expandableGroup.clear();
    escalatorSteps = [];
    secondFloorSlabGroup = null;
    colliders.length = 0;

    const layout = getExpansionLayout(level);
    currentLayout = layout;
    expansionLevel = layout.level;

    const widthX = layout.maxX - layout.minX;
    const depthZ = layout.maxZ - layout.minZ;
    const centerX = (layout.minX + layout.maxX) / 2;
    const centerZ = (layout.minZ + layout.maxZ) / 2;

    // 1. Piso Planta Baja
    const groundFloor = new THREE.Mesh(
      new THREE.BoxGeometry(widthX, 0.02, depthZ - 0.2),
      floorMat,
    );
    groundFloor.position.set(centerX, 0.04, centerZ);
    groundFloor.receiveShadow = true;
    expandableGroup.add(groundFloor);

    // 2. Paredes Planta Baja (Norte, Sur, Fondo)
    const wallNorth = new THREE.Mesh(
      new THREE.BoxGeometry(widthX, 4.6, 0.18),
      interiorWallMat,
    );
    wallNorth.position.set(centerX, 2.3, layout.minZ + 0.14);
    wallNorth.receiveShadow = true;
    expandableGroup.add(wallNorth);

    const wallSouth = new THREE.Mesh(
      new THREE.BoxGeometry(widthX, 4.6, 0.18),
      interiorWallMat,
    );
    wallSouth.position.set(centerX, 2.3, layout.maxZ - 0.14);
    wallSouth.receiveShadow = true;
    expandableGroup.add(wallSouth);

    const wallBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 4.6, depthZ),
      interiorWallMat,
    );
    wallBack.position.set(layout.maxX - 0.14, 2.3, centerZ);
    wallBack.receiveShadow = true;
    expandableGroup.add(wallBack);

    if (layout.minZ < -8.01) {
      const wingSpan = Math.abs(-8.0 - layout.minZ);
      const wingMidZ = (-8.0 + layout.minZ) / 2;
      const wingNorth = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 4.6, wingSpan),
        interiorWallMat,
      );
      wingNorth.position.set(11.12, 2.3, wingMidZ);
      expandableGroup.add(wingNorth);

      const stripeWingN = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.24, wingSpan),
        yellowStripeMat,
      );
      stripeWingN.position.set(11.25, 4.2, wingMidZ);
      expandableGroup.add(stripeWingN);

      colliders.push(
        new THREE.Box3(
          new THREE.Vector3(10.88, 0, layout.minZ - 0.2),
          new THREE.Vector3(11.35, 4.55, -7.85),
        ),
      );
    }

    if (layout.maxZ > 8.01) {
      const wingSpan = Math.abs(layout.maxZ - 8.0);
      const wingMidZ = (8.0 + layout.maxZ) / 2;
      const wingSouth = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 4.6, wingSpan),
        interiorWallMat,
      );
      wingSouth.position.set(11.12, 2.3, wingMidZ);
      expandableGroup.add(wingSouth);

      const stripeWingS = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.24, wingSpan),
        yellowStripeMat,
      );
      stripeWingS.position.set(11.25, 4.2, wingMidZ);
      expandableGroup.add(stripeWingS);

      colliders.push(
        new THREE.Box3(
          new THREE.Vector3(10.88, 0, 7.85),
          new THREE.Vector3(11.35, 4.55, layout.maxZ + 0.2),
        ),
      );
    }

    addWallMoldings(expandableGroup, widthX - 0.1, 0.06, centerX, layout.minZ + 0.25, 0, 4.6, 0.032, 0);
    addWallMoldings(expandableGroup, widthX - 0.1, 0.06, centerX, layout.maxZ - 0.25, 0, 4.6, -0.032, 0);
    addWallMoldings(expandableGroup, 0.06, depthZ - 0.2, layout.maxX - 0.25, centerZ, 0, 4.6, 0, -0.032);

    const stripeNorth = new THREE.Mesh(new THREE.BoxGeometry(widthX - 0.1, 0.24, 0.04), yellowStripeMat);
    stripeNorth.position.set(centerX, 4.2, layout.minZ + 0.25);
    expandableGroup.add(stripeNorth);

    const stripeSouth = new THREE.Mesh(new THREE.BoxGeometry(widthX - 0.1, 0.24, 0.04), yellowStripeMat);
    stripeSouth.position.set(centerX, 4.2, layout.maxZ - 0.25);
    expandableGroup.add(stripeSouth);

    const stripeBack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, depthZ - 0.2), yellowStripeMat);
    stripeBack.position.set(layout.maxX - 0.25, 4.2, centerZ);
    expandableGroup.add(stripeBack);

    const stripeFront = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 15.6), yellowStripeMat);
    stripeFront.position.set(11.24, 4.2, 0);
    expandableGroup.add(stripeFront);

    // 3. Techo Planta Baja
    const ceilingCutout = layout.hasSecondFloor
      ? {
          minX: ESCALATOR_SPEC.cutoutMinX,
          maxX: ESCALATOR_SPEC.cutoutMaxX,
          minZ: ESCALATOR_SPEC.cutoutMinZ,
          maxZ: ESCALATOR_SPEC.cutoutMaxZ,
        }
      : null;

    addFloorRectWithCutout(
      expandableGroup,
      layout.minX - 0.05,
      layout.maxX + 0.05,
      layout.minZ,
      layout.maxZ,
      4.56,
      0.16,
      moldingMat,
      ceilingCutout,
    );

    const lampCols = Math.max(3, Math.round(widthX / 4.8));
    const lampRows = Math.max(3, Math.round(depthZ / 5.2));
    for (let ix = 0; ix < lampCols; ix++) {
      const lx = layout.minX + 2.2 + (ix / Math.max(1, lampCols - 1)) * (widthX - 4.4);
      for (let iz = 0; iz < lampRows; iz++) {
        const lz = layout.minZ + 2.5 + (iz / Math.max(1, lampRows - 1)) * (depthZ - 5.0);
        if (
          ceilingCutout &&
          lx > ceilingCutout.minX - 0.7 &&
          lx < ceilingCutout.maxX + 0.7 &&
          lz > ceilingCutout.minZ - 0.7 &&
          lz < ceilingCutout.maxZ + 0.7
        ) {
          continue;
        }
        addCeilingFixture(expandableGroup, lx, 4.46, lz);
      }
    }

    const cornerCams = [
      { x: 11.55, z: layout.minZ + 0.55, rotY: Math.PI * 0.25 },
      { x: 11.55, z: layout.maxZ - 0.55, rotY: Math.PI * 0.75 },
      { x: layout.maxX - 0.55, z: layout.minZ + 0.55, rotY: -Math.PI * 0.25 },
      { x: layout.maxX - 0.55, z: layout.maxZ - 0.55, rotY: -Math.PI * 0.75 },
    ];
    cornerCams.forEach((cfg) => {
      const cam = createSecurityCamera(darkMetalMat);
      cam.position.set(cfg.x, 4.28, cfg.z);
      cam.rotation.y = cfg.rotY;
      expandableGroup.add(cam);
    });

    // Colisionadores Planta Baja (incluye podios de escaparate interior, macetas y caballete exterior)
    colliders.push(
      new THREE.Box3(
        new THREE.Vector3(layout.minX - 0.1, 0, layout.minZ - 0.25),
        new THREE.Vector3(layout.maxX + 0.2, 4.55, layout.minZ + 0.25),
      ),
      new THREE.Box3(
        new THREE.Vector3(layout.minX - 0.1, 0, layout.maxZ - 0.25),
        new THREE.Vector3(layout.maxX + 0.2, 4.55, layout.maxZ + 0.25),
      ),
      new THREE.Box3(
        new THREE.Vector3(layout.maxX - 0.25, 0, layout.minZ - 0.25),
        new THREE.Vector3(layout.maxX + 0.3, 4.55, layout.maxZ + 0.25),
      ),
      new THREE.Box3(new THREE.Vector3(10.88, 0, -8.0), new THREE.Vector3(11.32, 4.55, -1.6)),
      new THREE.Box3(new THREE.Vector3(10.88, 0, 1.6), new THREE.Vector3(11.32, 4.55, 8.0)),
      // Podios interiores de escaparate (z = ±6.55)
      new THREE.Box3(new THREE.Vector3(11.2, 0, -6.95), new THREE.Vector3(11.98, 2.0, -6.15)),
      new THREE.Box3(new THREE.Vector3(11.2, 0, 6.15), new THREE.Vector3(11.98, 2.0, 6.95)),
      // Macetas flanqueando la entrada (z = ±2.35)
      new THREE.Box3(new THREE.Vector3(9.86, 0, -2.72), new THREE.Vector3(10.58, 1.6, -1.98)),
      new THREE.Box3(new THREE.Vector3(9.86, 0, 1.98), new THREE.Vector3(10.58, 1.6, 2.72)),
      // Caballete promocional exterior en acera
      new THREE.Box3(new THREE.Vector3(9.3, 0, -4.12), new THREE.Vector3(10.08, 1.45, -3.28)),
      leftDoorCollider,
      rightDoorCollider,
    );

    if (layout.hasSecondFloor && layout.floor2) {
      buildEscalator(expandableGroup);

      const esc = ESCALATOR_SPEC;
      colliders.push(
        new THREE.Box3(
          new THREE.Vector3(esc.startX + 0.4, 0, esc.centerZ - esc.halfWidth - 0.25),
          new THREE.Vector3(esc.endX, 4.55, esc.centerZ - esc.halfWidth + 0.05),
        ),
        new THREE.Box3(
          new THREE.Vector3(esc.startX + 0.4, 0, esc.centerZ + esc.halfWidth - 0.05),
          new THREE.Vector3(esc.endX, 4.55, esc.centerZ + esc.halfWidth + 0.25),
        ),
      );

      const f2 = layout.floor2;
      const f2W = f2.maxX - f2.minX;
      const f2D = f2.maxZ - f2.minZ;
      const f2CX = (f2.minX + f2.maxX) / 2;
      const f2CZ = (f2.minZ + f2.maxZ) / 2;
      const f2Y = f2.floorY;
      const f2H = f2.ceilingY - f2.floorY;

      secondFloorSlabGroup = new THREE.Group();
      secondFloorSlabGroup.name = 'SecondFloorSlab';
      addFloorRectWithCutout(
        secondFloorSlabGroup,
        f2.minX,
        f2.maxX,
        f2.minZ,
        f2.maxZ,
        f2Y + 0.04,
        0.06,
        floorMat,
        ceilingCutout,
      );
      expandableGroup.add(secondFloorSlabGroup);

      const upperNorth = new THREE.Mesh(
        new THREE.BoxGeometry(f2W, f2H, 0.18),
        interiorWallMat,
      );
      upperNorth.position.set(f2CX, f2Y + f2H / 2, f2.minZ + 0.1);
      upperNorth.receiveShadow = true;
      expandableGroup.add(upperNorth);

      const upperBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, f2H, f2D),
        interiorWallMat,
      );
      upperBack.position.set(f2.maxX - 0.14, f2Y + f2H / 2, f2CZ);
      upperBack.receiveShadow = true;
      expandableGroup.add(upperBack);

      const upperStripeN = new THREE.Mesh(
        new THREE.BoxGeometry(f2W - 0.1, 0.22, 0.04),
        yellowStripeMat,
      );
      upperStripeN.position.set(f2CX, f2.ceilingY - 0.35, f2.minZ + 0.21);
      expandableGroup.add(upperStripeN);

      const upperStripeBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.22, f2D - 0.2),
        yellowStripeMat,
      );
      upperStripeBack.position.set(f2.maxX - 0.25, f2.ceilingY - 0.35, f2CZ);
      expandableGroup.add(upperStripeBack);

      addWallMoldings(expandableGroup, f2W - 0.1, 0.06, f2CX, f2.minZ + 0.21, f2Y, f2H, 0.032, 0);
      addWallMoldings(expandableGroup, 0.06, f2D - 0.2, f2.maxX - 0.25, f2CZ, f2Y, f2H, 0, -0.032);

      addGlassBalustrade(expandableGroup, f2.minX + 0.08, f2.minZ + 0.15, f2.minX + 0.08, f2.maxZ - 0.1, f2Y);
      addGlassBalustrade(expandableGroup, f2.minX + 0.08, f2.maxZ - 0.08, f2.maxX - 0.2, f2.maxZ - 0.08, f2Y);

      addGlassBalustrade(expandableGroup, esc.cutoutMinX, esc.cutoutMinZ, esc.cutoutMaxX, esc.cutoutMinZ, f2Y);
      addGlassBalustrade(expandableGroup, esc.cutoutMinX, esc.cutoutMaxZ, esc.cutoutMaxX, esc.cutoutMaxZ, f2Y);
      addGlassBalustrade(expandableGroup, esc.cutoutMinX, esc.cutoutMinZ, esc.cutoutMinX, esc.cutoutMaxZ, f2Y);

      const upperCeiling = new THREE.Mesh(
        new THREE.BoxGeometry(f2W + 0.1, 0.18, f2D + 0.1),
        moldingMat,
      );
      upperCeiling.position.set(f2CX, f2.ceilingY, f2CZ);
      expandableGroup.add(upperCeiling);

      const uCols = Math.max(2, Math.round(f2W / 5.0));
      const uRows = Math.max(2, Math.round(f2D / 5.0));
      for (let ix = 0; ix < uCols; ix++) {
        const lx = f2.minX + 2.0 + (ix / Math.max(1, uCols - 1)) * Math.max(1, f2W - 4.0);
        for (let iz = 0; iz < uRows; iz++) {
          const lz = f2.minZ + 2.0 + (iz / Math.max(1, uRows - 1)) * Math.max(1, f2D - 4.0);
          addCeilingFixture(expandableGroup, lx, f2.ceilingY - 0.1, lz);
        }
      }

      colliders.push(
        new THREE.Box3(
          new THREE.Vector3(f2.minX - 0.2, 4.65, f2.minZ - 0.25),
          new THREE.Vector3(f2.maxX + 0.2, 9.0, f2.minZ + 0.25),
        ),
        new THREE.Box3(
          new THREE.Vector3(f2.minX - 0.2, 4.65, f2.maxZ - 0.22),
          new THREE.Vector3(f2.maxX + 0.2, 9.0, f2.maxZ + 0.22),
        ),
        new THREE.Box3(
          new THREE.Vector3(f2.maxX - 0.25, 4.65, f2.minZ - 0.2),
          new THREE.Vector3(f2.maxX + 0.3, 9.0, f2.maxZ + 0.2),
        ),
        new THREE.Box3(
          new THREE.Vector3(f2.minX - 0.2, 4.65, f2.minZ - 0.2),
          new THREE.Vector3(f2.minX + 0.22, 9.0, f2.maxZ + 0.2),
        ),
        new THREE.Box3(
          new THREE.Vector3(esc.cutoutMinX, 4.65, esc.cutoutMinZ - 0.16),
          new THREE.Vector3(esc.cutoutMaxX, 9.0, esc.cutoutMinZ + 0.1),
        ),
        new THREE.Box3(
          new THREE.Vector3(esc.cutoutMinX, 4.65, esc.cutoutMaxZ - 0.1),
          new THREE.Vector3(esc.cutoutMaxX, 9.0, esc.cutoutMaxZ + 0.16),
        ),
        new THREE.Box3(
          new THREE.Vector3(esc.cutoutMinX - 0.16, 4.65, esc.cutoutMinZ),
          new THREE.Vector3(esc.cutoutMinX + 0.12, 9.0, esc.cutoutMaxZ),
        ),
      );
    }

    return currentLayout;
  }

  // ---- Fachada exterior de lujo en x = 11.1 ----
  function buildWindowSection(zCenter, spanWidth) {
    const sec = new THREE.Group();
    sec.position.set(11.1, 0, zCenter);

    const lowerWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.86, spanWidth),
      pastelPinkMat,
    );
    lowerWall.position.y = 0.43;
    lowerWall.castShadow = true;
    lowerWall.receiveShadow = true;
    sec.add(lowerWall);

    // Zócalo oscuro + moldura dorada en pared baja
    const outerPlinth = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.16, spanWidth),
      darkMetalMat,
    );
    outerPlinth.position.y = 0.08;
    sec.add(outerPlinth);

    const lowerGoldTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.04, spanWidth),
      goldAccentMat,
    );
    lowerGoldTrim.position.y = 0.18;
    sec.add(lowerGoldTrim);

    const upperWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.36, spanWidth),
      pastelPinkMat,
    );
    upperWall.position.y = 3.33;
    sec.add(upperWall);

    const winHeight = 2.3;
    const winCenterY = 2.0;

    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, spanWidth), darkMetalMat);
    sill.position.y = 0.88;
    sec.add(sill);

    const sillBevel = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.05, spanWidth - 0.02),
      darkMetalMat,
    );
    sillBevel.position.y = 0.94;
    sec.add(sillBevel);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, spanWidth), darkMetalMat);
    head.position.y = 3.12;
    sec.add(head);

    [-spanWidth / 2 + 0.08, 0, spanWidth / 2 - 0.08].forEach((mz) => {
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, winHeight, 0.15),
        darkMetalMat,
      );
      mullion.position.set(0, winCenterY, mz);
      sec.add(mullion);

      const bevelStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, winHeight - 0.1, 0.06),
        goldAccentMat,
      );
      bevelStrip.position.set(0, winCenterY, mz);
      sec.add(bevelStrip);
    });

    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(spanWidth - 0.25, winHeight - 0.16),
      windowGlassMat,
    );
    glass.rotation.y = -Math.PI / 2;
    glass.position.set(0, winCenterY, 0);
    glass.renderOrder = 3;
    sec.add(glass);

    return sec;
  }

  storeGroup.add(buildWindowSection(-4.8, 6.4));
  storeGroup.add(buildWindowSection(4.8, 6.4));

  // Columnas laterales del portal con estuco y detalles dorados
  [-7.75, -1.68, 1.68, 7.75].forEach((pz) => {
    const pilaster = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 3.52, 0.28),
      pastelPinkMat,
    );
    pilaster.position.set(11.02, 1.76, pz);
    pilaster.castShadow = true;
    storeGroup.add(pilaster);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.12, 0.34),
      goldAccentMat,
    );
    cap.position.set(11.02, 3.46, pz);
    storeGroup.add(cap);
  });

  [-1.6, 1.6].forEach((pz) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.34, 3.12, 0.16), darkMetalMat);
    jamb.position.set(11.1, 1.56, pz);
    jamb.castShadow = true;
    storeGroup.add(jamb);
  });

  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 3.34), pastelPinkMat);
  doorHeader.position.set(11.1, 3.31, 0);
  storeGroup.add(doorHeader);

  const doorHeaderTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 3.44), goldAccentMat);
  doorHeaderTrim.position.set(11.08, 3.14, 0);
  storeGroup.add(doorHeaderTrim);

  // Tapete de bienvenida rosa y dorado en la entrada
  const matTex = createWelcomeMatTexture();
  const welcomeMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 0.014, 2.7),
    new THREE.MeshStandardMaterial({
      ...(matTex ? { map: matTex } : { color: 0xf472b6 }),
      roughness: 0.85,
      metalness: 0.04,
    }),
  );
  welcomeMat.position.set(11.12, 0.052, 0);
  welcomeMat.receiveShadow = true;
  storeGroup.add(welcomeMat);

  function createDoorLeaf(sideSign) {
    const pivot = new THREE.Group();
    pivot.position.set(11.1, 0, sideSign * 1.53);

    const leafW = 1.5;
    const leafH = 3.08;
    const dir = -sideSign;

    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(leafW - 0.12, leafH - 0.16),
      windowGlassMat,
    );
    pane.rotation.y = -Math.PI / 2;
    pane.position.set(0, leafH / 2, dir * (leafW / 2));
    pane.renderOrder = 4;
    pivot.add(pane);

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, leafW), darkMetalMat);
    topRail.position.set(0, leafH - 0.05, dir * (leafW / 2));
    pivot.add(topRail);

    const botRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, leafW), darkMetalMat);
    botRail.position.set(0, 0.06, dir * (leafW / 2));
    pivot.add(botRail);

    [0.04, leafW - 0.04].forEach((offset) => {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.08, leafH, 0.08), darkMetalMat);
      stile.position.set(0, leafH / 2, dir * offset);
      pivot.add(stile);
    });

    // Manijas metálicas doradas elegantes por ambos lados
    [-0.08, 0.08].forEach((hx) => {
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.026, 0.62, 12),
        silverHandleMat,
      );
      handle.position.set(hx, 1.25, dir * (leafW - 0.22));
      pivot.add(handle);

      [-0.24, 0.24].forEach((hy) => {
        const bracket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.015, 0.07, 8),
          silverHandleMat,
        );
        bracket.rotation.z = Math.PI / 2;
        bracket.position.set(hx * 0.5, 1.25 + hy, dir * (leafW - 0.22));
        pivot.add(bracket);
      });
    });

    return pivot;
  }

  const leftDoorPivot = createDoorLeaf(-1);
  const rightDoorPivot = createDoorLeaf(1);
  storeGroup.add(leftDoorPivot, rightDoorPivot);

  // Escaparates interiores frontales iluminados (lápiz labial + frasco dorado)
  const northDisplay = createWindowDisplayPedestal(
    'lipstick',
    goldAccentMat,
    moldingMat,
    ledMat,
    windowGlassMat,
  );
  northDisplay.group.position.set(11.58, 0, -6.55);
  storeGroup.add(northDisplay.group);

  const southDisplay = createWindowDisplayPedestal(
    'perfume',
    goldAccentMat,
    moldingMat,
    ledMat,
    windowGlassMat,
  );
  southDisplay.group.position.set(11.58, 0, 6.55);
  storeGroup.add(southDisplay.group);

  // Marquesina superior de lujo MAKEUP STORE + moldura dorada + LED + medalla VIP
  const bannerBacking = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 1.12, 16.0),
    goldAccentMat,
  );
  bannerBacking.position.set(11.04, 4.02, 0);
  bannerBacking.castShadow = true;
  storeGroup.add(bannerBacking);

  const topSignLedStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.06, 15.8),
    ledMat,
  );
  topSignLedStrip.position.set(10.86, 4.56, 0);
  storeGroup.add(topSignLedStrip);

  const bottomSignTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.07, 16.0),
    goldAccentMat,
  );
  bottomSignTrim.position.set(10.94, 3.49, 0);
  storeGroup.add(bottomSignTrim);

  const mainSignTex = createMainStoreSignTexture();
  const mainSignFace = new THREE.Mesh(
    new THREE.PlaneGeometry(15.72, 0.98),
    new THREE.MeshStandardMaterial({
      ...(mainSignTex ? { map: mainSignTex } : { color: 0xe8e600 }),
      roughness: 0.3,
      metalness: 0.08,
    }),
  );
  mainSignFace.rotation.y = -Math.PI / 2;
  mainSignFace.position.set(10.85, 4.02, 0);
  storeGroup.add(mainSignFace);

  const upperFascia = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.96, 16.0),
    moldingMat,
  );
  upperFascia.position.set(11.1, 4.98, 0);
  upperFascia.receiveShadow = true;
  storeGroup.add(upperFascia);

  // Faroles de pared cobrizos (z = -7.65 y z = +7.65)
  const wallLanterns = [];
  [-7.65, 7.65].forEach((lz) => {
    const lantern = createWallLantern(goldAccentMat, copperMat);
    lantern.group.position.set(10.85, 2.9, lz);
    storeGroup.add(lantern.group);
    wallLanterns.push(lantern);
  });

  // Cartel neón OPEN / CLOSED interactivo
  const neonSignGroup = new THREE.Group();
  neonSignGroup.position.set(11.15, 2.0, 3.2);

  const pinkNeonMat = new THREE.MeshStandardMaterial({
    color: 0xff4fd8,
    emissive: 0xff4fd8,
    emissiveIntensity: 1.25,
    roughness: 0.25,
  });
  const triShape = new THREE.Shape();
  triShape.moveTo(0, 0.42);
  triShape.lineTo(-0.32, 0.05);
  triShape.lineTo(0.32, 0.05);
  triShape.closePath();

  const triMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(triShape, { depth: 0.04, bevelEnabled: false }),
    pinkNeonMat,
  );
  triMesh.rotation.y = -Math.PI / 2;
  triMesh.position.set(-0.08, 0.22, 0);
  neonSignGroup.add(triMesh);

  const neonGlow = createLightGlowSprite(0xff4fd8, 1.35, 0.34);
  neonGlow.position.set(-0.18, 0.02, 0);
  neonSignGroup.add(neonGlow);

  const closedTex = createNeonSignTexture(false);
  const openTex = createNeonSignTexture(true);

  const signPlateMat = new THREE.MeshStandardMaterial({
    ...(closedTex ? { map: closedTex, emissiveMap: closedTex } : {}),
    emissive: 0xffffff,
    emissiveIntensity: 1.0,
    roughness: 0.3,
  });

  const plaqueBack = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 1.04), darkMetalMat);
  plaqueBack.position.set(-0.08, -0.02, 0);
  neonSignGroup.add(plaqueBack);

  const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.46), signPlateMat);
  plaqueFace.rotation.y = -Math.PI / 2;
  plaqueFace.position.set(-0.15, -0.02, 0);
  neonSignGroup.add(plaqueFace);

  neonSignGroup.userData = {
    id: 'neon_sign',
    type: 'toggle_store',
    label: 'Abrir / Cerrar tienda',
    interactive: true,
  };
  neonSignGroup.traverse((child) => {
    if (child.isMesh) {
      child.userData.interactiveRoot = neonSignGroup;
    }
  });
  interactiveObjects.push(neonSignGroup);
  storeGroup.add(neonSignGroup);

  // Placa interactiva exterior "Me gusta" (x = 10.92, y = 2.0, z = 6.3) con soporte sólido al alféizar
  const likeSignGroup = new THREE.Group();
  likeSignGroup.position.set(10.92, 2.0, 6.3);

  const likeSupportPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.035, 1.15, 10),
    goldAccentMat,
  );
  likeSupportPost.position.set(0.02, -0.58, 0);
  likeSignGroup.add(likeSupportPost);

  const likeBackPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.56, 0.92),
    goldAccentMat,
  );
  likeBackPlate.castShadow = true;
  likeSignGroup.add(likeBackPlate);

  const likeCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (likeCanvas) {
    likeCanvas.width = 512;
    likeCanvas.height = 300;
    drawLikePlaqueCanvas(likeCanvas, 12);
  }
  const likeTex = likeCanvas ? new THREE.CanvasTexture(likeCanvas) : null;
  if (likeTex) {
    likeTex.colorSpace = THREE.SRGBColorSpace;
    likeTex.anisotropy = 4;
  }

  const likeFaceMat = new THREE.MeshStandardMaterial({
    ...(likeTex ? { map: likeTex } : { color: 0xffe4ef }),
    roughness: 0.32,
    metalness: 0.05,
  });
  const likeFace = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.48), likeFaceMat);
  likeFace.rotation.y = -Math.PI / 2;
  likeFace.position.set(-0.045, 0, 0);
  likeSignGroup.add(likeFace);

  likeSignGroup.userData = {
    id: 'like_sign',
    type: 'like_sign',
    label: 'Dar Me gusta a la tienda',
    interactive: true,
  };
  likeSignGroup.traverse((child) => {
    if (child.isMesh) {
      child.userData.interactiveRoot = likeSignGroup;
    }
  });
  interactiveObjects.push(likeSignGroup);
  storeGroup.add(likeSignGroup);

  function updateLikesDisplay(count = 12) {
    if (!likeCanvas || !likeTex) return;
    drawLikePlaqueCanvas(likeCanvas, count);
    likeTex.needsUpdate = true;
  }

  // Macetas decorativas a ambos lados de la puerta
  [-2.35, 2.35].forEach((pz) => {
    const planter = createEntrancePlanter(goldAccentMat, moldingMat);
    planter.position.set(10.22, 0, pz);
    storeGroup.add(planter);
  });

  // Caballete promocional en acera ("¡Rubor Terra Soul disponible!")
  const easelGroup = new THREE.Group();
  easelGroup.position.set(9.7, 0, -3.7);
  easelGroup.rotation.y = -Math.PI * 0.35;
  easelGroup.add(createContactShadow(0.95, 0.9, 0.25));

  const easelMat = new THREE.MeshStandardMaterial({ color: 0xfef2f8, roughness: 0.55 });
  [-0.22, 0.22].forEach((sideSign) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.04, 0.045), easelMat);
    panel.position.set(0, 0.53, sideSign);
    panel.rotation.x = sideSign < 0 ? 0.22 : -0.22;
    panel.castShadow = true;
    easelGroup.add(panel);
  });
  const easelTex = createSidewalkEaselTexture();
  const posterMat = new THREE.MeshStandardMaterial({
    ...(easelTex ? { map: easelTex } : { color: 0xfce7f3 }),
    roughness: 0.42,
  });
  const frontPoster = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.78), posterMat);
  frontPoster.position.set(0, 0.58, -0.265);
  frontPoster.rotation.y = Math.PI;
  frontPoster.rotation.x = -0.22;
  easelGroup.add(frontPoster);

  const backPoster = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.78), posterMat);
  backPoster.position.set(0, 0.58, 0.265);
  backPoster.rotation.x = -0.22;
  easelGroup.add(backPoster);
  storeGroup.add(easelGroup);

  // 3 flechas verdes neón animadas secuencialmente en el suelo de la entrada
  const floorChevrons = [9.32, 9.96, 10.6].map((ax, idx) => {
    const chevronMat = new THREE.MeshStandardMaterial({
      color: 0x22ff44,
      emissive: 0x22ff44,
      emissiveIntensity: 0.85,
      roughness: 0.28,
    });
    const chevron = createFloorChevron(chevronMat);
    chevron.position.set(ax, 0.054, 0);
    storeGroup.add(chevron);
    return { mesh: chevron, mat: chevronMat, index: idx };
  });

  // Construir geometría inicial nivel 0
  rebuildExpandableStructure(0);
  scene.add(storeGroup);

  function syncDoorDataset() {
    if (typeof document === 'undefined' || !document.body) return;
    const stateLabel =
      currentDoorAngle >= 0.85 ? 'open' : currentDoorAngle <= 0.06 ? 'closed' : 'moving';
    if (stateLabel !== lastReportedDoorState) {
      lastReportedDoorState = stateLabel;
      document.body.dataset.doorState = stateLabel;
    }
  }

  /**
   * @param {boolean} isOpen
   * @param {boolean} [immediate]
   */
  function setStoreOpen(isOpen, immediate = false) {
    openState = Boolean(isOpen);
    const doorState = computeDoorTargetState({
      isStoreOpen: openState,
      playerPos: lastPlayerPos,
      wasPlayerNear: playerNearDoor,
    });
    playerNearDoor = doorState.playerNear;
    targetDoorAngle = doorState.targetAngle;

    if (immediate) {
      currentDoorAngle = targetDoorAngle;
      leftDoorPivot.rotation.y = currentDoorAngle;
      rightDoorPivot.rotation.y = -currentDoorAngle;
      updateDoorLeafColliders(currentDoorAngle, leftDoorCollider, rightDoorCollider);
      syncDoorDataset();
    }

    const nextTex = openState ? openTex : closedTex;
    if (nextTex) {
      signPlateMat.map = nextTex;
      signPlateMat.emissiveMap = nextTex;
      signPlateMat.needsUpdate = true;
    }
    neonGlow.material.color.setHex(openState ? 0x2aff55 : 0xff4fd8);
    return openState;
  }

  function applyExpansion(level = 0) {
    return rebuildExpandableStructure(level);
  }

  /**
   * Actualiza animaciones visuales exteriores (flechas secuenciales, escaparates giratorios, halos de faroles).
   * @param {number} timeSeconds
   */
  function updateStoreAnimations(timeSeconds = 0) {
    const t = Number(timeSeconds) || 0;
    northDisplay.turntable.rotation.y = (t * 0.65) % (Math.PI * 2);
    southDisplay.turntable.rotation.y = (-t * 0.55) % (Math.PI * 2);

    floorChevrons.forEach(({ mat, index }) => {
      if (!openState) {
        mat.color.setHex(0x166534);
        mat.emissive.setHex(0x166534);
        mat.emissiveIntensity = 0.16;
      } else {
        const wave = 0.5 + 0.5 * Math.sin(t * 4.4 - index * 1.15);
        mat.color.setHex(0x22ff44);
        mat.emissive.setHex(0x22ff44);
        mat.emissiveIntensity = 0.45 + wave * 1.15;
      }
    });

    wallLanterns.forEach((lantern, idx) => {
      const shimmer = 0.92 + 0.08 * Math.sin(t * 2.5 + idx * 1.7);
      lantern.glow.material.opacity = (lantern.glow.userData.baseOpacity || 0.54) * shimmer;
    });
  }

  /**
   * @param {number} delta
   * @param {{ x: number; y?: number; z: number } | null} [playerPos]
   */
  function update(delta, playerPos = null) {
    if (playerPos) {
      lastPlayerPos = playerPos;
    }
    const doorState = computeDoorTargetState({
      isStoreOpen: openState,
      playerPos: playerPos || lastPlayerPos,
      wasPlayerNear: playerNearDoor,
    });
    playerNearDoor = doorState.playerNear;
    targetDoorAngle = doorState.targetAngle;

    const dt = Math.min(delta, 0.05);
    const factor = 1 - Math.exp(-10.5 * dt);
    currentDoorAngle = THREE.MathUtils.lerp(currentDoorAngle, targetDoorAngle, factor);
    if (Math.abs(currentDoorAngle - targetDoorAngle) < 0.002) {
      currentDoorAngle = targetDoorAngle;
    }
    leftDoorPivot.rotation.y = currentDoorAngle;
    rightDoorPivot.rotation.y = -currentDoorAngle;
    updateDoorLeafColliders(currentDoorAngle, leftDoorCollider, rightDoorCollider);
    syncDoorDataset();

    if (escalatorSteps.length > 0) {
      escalatorPhase = (escalatorPhase + dt * 0.28) % 1;
      updateEscalatorStepPositions();
    }
  }

  function bindInteractiveList(sharedList) {
    if (!Array.isArray(sharedList)) return;
    interactiveObjects.forEach((item) => {
      if (!sharedList.includes(item)) {
        sharedList.push(item);
      }
    });
    interactiveObjects = sharedList;
  }

  function isValidDirtFloorSpot(x, z) {
    if (
      x < currentLayout.minX + 1.0 ||
      x > currentLayout.maxX - 1.4 ||
      z < currentLayout.minZ + 1.2 ||
      z > currentLayout.maxZ - 1.2
    ) {
      return false;
    }
    // Evitar escaparates frontales interiores (z = ±6.55)
    if (x < 12.15 && Math.abs(Math.abs(z) - 6.55) < 0.72) return false;
    if (Math.abs(x - 16.5) < 1.15 && Math.abs(z + 2.2) < 1.55) return false;
    if (Math.abs(x - 22.8) < 1.0 && Math.abs(z + 3.2) < 1.55) return false;
    if (Math.abs(x - 19.6) < 1.1 && Math.abs(z - 3.4) < 1.4) return false;
    if (Math.abs(x - 12.4) < 1.0 && Math.abs(z + 5.2) < 1.2) return false;
    if (Math.abs(x - 12.2) < 0.9 && Math.abs(z - 3.2) < 0.9) return false;
    if (Math.abs(x - 13.0) < 0.95 && Math.abs(z - 5.4) < 0.95) return false;
    if (
      currentLayout.hasSecondFloor &&
      x > ESCALATOR_SPEC.cutoutMinX - 0.6 &&
      x < ESCALATOR_SPEC.cutoutMaxX + 0.6 &&
      z > ESCALATOR_SPEC.cutoutMinZ - 0.5 &&
      z < ESCALATOR_SPEC.cutoutMaxZ + 0.5
    ) {
      return false;
    }
    return true;
  }

  let wallStyle = 'classic';
  let windowFinish = 'dark';
  let doorUpgraded = false;

  function setWallStyle(style = 'classic') {
    const palette = {
      classic: 0xffffff,
      cream: 0xfef3c7,
      pink: 0xfce7f3,
      lilac: 0xf3e8ff,
    };
    const next = palette[style] ? style : 'classic';
    wallStyle = next;
    interiorWallMat.color.setHex(palette[next]);
    interiorWallMat.needsUpdate = true;
    return wallStyle;
  }

  function setWindowFinish(finish = 'dark') {
    const presets = {
      dark: { color: 0x2f3640, metalness: 0.68, roughness: 0.34 },
      gold: { color: 0xe5c17d, metalness: 0.85, roughness: 0.22 },
      white: { color: 0xf8fafc, metalness: 0.16, roughness: 0.28 },
    };
    const next = presets[finish] ? finish : 'dark';
    windowFinish = next;
    darkMetalMat.color.setHex(presets[next].color);
    darkMetalMat.metalness = presets[next].metalness;
    darkMetalMat.roughness = presets[next].roughness;
    darkMetalMat.needsUpdate = true;
    return windowFinish;
  }

  function upgradeDoorFrame(enabled = true) {
    doorUpgraded = Boolean(enabled);
    if (doorUpgraded) {
      pinkNeonMat.emissiveIntensity = 1.75;
      silverHandleMat.color.setHex(0xfde68a);
      silverHandleMat.metalness = 0.94;
      pastelPinkMat.color.setHex(0xf8e1f8);
    } else {
      pinkNeonMat.emissiveIntensity = 1.25;
      silverHandleMat.color.setHex(0xf5a623);
      silverHandleMat.metalness = 0.9;
      pastelPinkMat.color.setHex(0xf4dcf4);
    }
    pinkNeonMat.needsUpdate = true;
    silverHandleMat.needsUpdate = true;
    pastelPinkMat.needsUpdate = true;
    return doorUpgraded;
  }

  function setDecorLightVisual(preset = 'warm') {
    const map = {
      warm: { color: 0xfffdf8, emissive: 0xfff4e0, intensity: 1.4 },
      glamour: { color: 0xfff0f7, emissive: 0xffb3d9, intensity: 1.52 },
      bright: { color: 0xffffff, emissive: 0xeefbff, intensity: 1.6 },
    };
    const cfg = map[preset] || map.warm;
    ledMat.color.setHex(cfg.color);
    ledMat.emissive.setHex(cfg.emissive);
    ledMat.emissiveIntensity = cfg.intensity;
    ledMat.needsUpdate = true;
  }

  function applyDecorSettings(settings = {}) {
    if (settings.floor) setFloorStyle(settings.floor);
    if (settings.wall) setWallStyle(settings.wall);
    if (settings.windowFinish) setWindowFinish(settings.windowFinish);
    if (typeof settings.doorUpgraded === 'boolean') upgradeDoorFrame(settings.doorUpgraded);
    if (settings.lights) setDecorLightVisual(settings.lights);
  }

  function createDirtSpotTexture(seed = 0) {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, size, size);

    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 54);
    grad.addColorStop(0, 'rgba(92, 68, 46, 0.65)');
    grad.addColorStop(0.55, 'rgba(112, 86, 60, 0.38)');
    grad.addColorStop(1, 'rgba(112, 86, 60, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(64, 64, 54, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate((seed % 6) * 0.55);
    ctx.fillStyle = 'rgba(72, 50, 32, 0.52)';
    ctx.beginPath();
    ctx.ellipse(-10, -4, 9, 17, 0.15, 0, Math.PI * 2);
    ctx.ellipse(12, 6, 9, 16, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /** @param {{ x: number; z: number } | null} [customPos] */
  function spawnDirtSpot(customPos = null) {
    if (dirtSpots.length >= 10) return null;

    let x = customPos?.x;
    let z = customPos?.z;
    if (!Number.isFinite(x) || !Number.isFinite(z) || !isValidDirtFloorSpot(x, z)) {
      let chosen = null;
      const spanX = Math.max(4, currentLayout.maxX - currentLayout.minX - 3.0);
      const spanZ = Math.max(4, currentLayout.maxZ - currentLayout.minZ - 3.0);
      for (let attempt = 0; attempt < 16; attempt++) {
        const cx = currentLayout.minX + 1.5 + Math.random() * spanX;
        const cz = currentLayout.minZ + 1.5 + Math.random() * spanZ;
        if (
          isValidDirtFloorSpot(cx, cz) &&
          dirtSpots.every((d) => Math.hypot(d.position.x - cx, d.position.z - cz) > 1.1)
        ) {
          chosen = { x: cx, z: cz };
          break;
        }
      }
      if (!chosen) return null;
      x = chosen.x;
      z = chosen.z;
    }

    const id = `dirt_${dirtSeq++}`;
    const tex = createDirtSpotTexture(dirtSeq);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      opacity: 0.92,
      roughness: 0.9,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const geo = new THREE.PlaneGeometry(0.74, 0.74);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = Math.random() * Math.PI * 2;
    mesh.position.set(x, 0.056, z);
    mesh.renderOrder = 2;

    mesh.userData = {
      id,
      type: 'dirt',
      label: 'Limpiar piso',
      interactive: true,
      interactiveRoot: mesh,
    };

    storeGroup.add(mesh);
    dirtSpots.push(mesh);
    interactiveObjects.push(mesh);
    return { id, mesh, position: mesh.position };
  }

  function cleanDirtSpot(dirtId) {
    const idx = dirtSpots.findIndex((d) => d.userData?.id === dirtId);
    if (idx === -1) return { ok: false };
    const [spot] = dirtSpots.splice(idx, 1);

    const interIdx = interactiveObjects.indexOf(spot);
    if (interIdx !== -1) {
      interactiveObjects.splice(interIdx, 1);
    }

    storeGroup.remove(spot);
    spot.geometry?.dispose();
    spot.material?.map?.dispose();
    spot.material?.dispose();

    return { ok: true, id: dirtId, remaining: dirtSpots.length };
  }

  function getDirtCount() {
    return dirtSpots.length;
  }

  function getDirtSpots() {
    return dirtSpots;
  }

  function getStoreBounds() {
    return currentLayout;
  }

  function getFloorHeightAt(x, z, currentY = 0) {
    return computeFloorHeightAt(x, z, currentY, currentLayout);
  }

  return {
    storeGroup,
    colliders,
    interactiveObjects,
    bindInteractiveList,
    setStoreOpen,
    applyExpansion,
    getExpansionLevel: () => expansionLevel,
    getStoreBounds,
    getFloorHeightAt,
    getSecondFloorGroup: () => secondFloorSlabGroup,
    setFloorStyle,
    getFloorStyle: () => floorStyle,
    setWallStyle,
    getWallStyle: () => wallStyle,
    setWindowFinish,
    getWindowFinish: () => windowFinish,
    upgradeDoorFrame,
    isDoorUpgraded: () => doorUpgraded,
    setDecorLightVisual,
    applyDecorSettings,
    update,
    updateStoreAnimations,
    updateLikesDisplay,
    spawnDirtSpot,
    cleanDirtSpot,
    getDirtCount,
    getDirtSpots,
    getDoorAngle: () => currentDoorAngle,
    isDoorOpen: () => currentDoorAngle >= 0.85,
    get isStoreOpen() {
      return openState;
    },
  };
}
