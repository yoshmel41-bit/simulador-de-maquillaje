import * as THREE from 'three';
import { createContactShadow, createLightGlowSprite } from './graphics.js';

/**
 * Crea textura procedural de baldosas cuadradas gris claro (#8d939c) con juntas marcadas.
 */
function createMallTileTexture() {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#68707b';
  ctx.fillRect(0, 0, size, size);

  const tiles = 4;
  const tileSize = size / tiles;
  const grout = 5;

  const shades = ['#9298a2', '#979da7', '#8b919c', '#959ba5'];

  for (let row = 0; row < tiles; row++) {
    for (let col = 0; col < tiles; col++) {
      const x = col * tileSize + grout * 0.5;
      const y = row * tileSize + grout * 0.5;
      const w = tileSize - grout;
      const h = tileSize - grout;

      const tone = shades[(row * 3 + col) % shades.length];
      ctx.fillStyle = tone;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x, y, w, 3);
      ctx.fillRect(x, y, 3, h);

      ctx.fillStyle = 'rgba(15,23,42,0.12)';
      ctx.fillRect(x, y + h - 3, w, 3);
      ctx.fillRect(x + w - 3, y, 3, h);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(11, 45);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Crea textura procedural de losa base neutra con cuadrícula sutil para el espacio reservado.
 */
function createNeutralSlabTexture() {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 4; i++) {
    const p = (i * size) / 4;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 8);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Genera textura rayada para toldos de locales vecinos.
 */
function createAwningStripeTexture(accentColor = '#ec4899') {
  if (typeof document === 'undefined') return null;
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const stripes = 8;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? accentColor : '#f8fafc';
    ctx.fillRect(i * sw, 0, sw + 0.5, h);
  }
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fillRect(0, h - 14, w, 14);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Genera cartel Canvas 2D nítido para tiendas o avisos.
 */
function createSignTexture({
  bgTop = '#c026d3',
  bgBottom = '#7e22ce',
  title = 'Stay Tuned',
  subtitle = 'Under renovation...',
  borderColor = '#f5d0fe',
  titleColor = '#ffffff',
  subtitleColor = '#fae8ff',
  width = 1024,
  height = 384,
}) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, width - 28, height - 28);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;

  if (subtitle) {
    const titlePx = Math.round(height * 0.25);
    const subPx = Math.round(height * 0.12);
    ctx.font = `900 ${titlePx}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = titleColor;
    ctx.fillText(title, width / 2, height * 0.4, width - 84);

    ctx.font = `700 ${subPx}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = subtitleColor;
    ctx.fillText(subtitle, width / 2, height * 0.72, width - 84);
  } else {
    const titlePx = Math.round(height * 0.28);
    ctx.font = `900 ${titlePx}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = titleColor;
    ctx.fillText(title, width / 2, height * 0.5, width - 84);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Genera el escaparate panorámico detallado 1024x512 para el local "Stay Tuned / Under renovation...".
 */
function createRenovationShowcaseTexture() {
  if (typeof document === 'undefined') return null;
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Fondo interior profundo iluminado detrás del vidrio
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#3b125d');
  bg.addColorStop(0.5, '#251042');
  bg.addColorStop(1, '#140928');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Halos de focos cálidos y rosados en el fondo del local
  [
    { x: 200, y: 120, r: 190, c: 'rgba(244, 114, 182, 0.22)' },
    { x: 512, y: 110, r: 230, c: 'rgba(192, 132, 252, 0.24)' },
    { x: 824, y: 120, r: 190, c: 'rgba(251, 191, 36, 0.16)' },
  ].forEach((spot) => {
    const g = ctx.createRadialGradient(spot.x, spot.y, 12, spot.x, spot.y, spot.r);
    g.addColorStop(0, spot.c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  });

  // Siluetas iluminadas de estanterías de cosméticos en profundidad
  const shelves = [
    { x: 96, w: 210 },
    { x: 718, w: 210 },
  ];
  shelves.forEach((shelf) => {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(shelf.x, 76, shelf.w, 344);
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.32)';
    ctx.lineWidth = 3;
    ctx.strokeRect(shelf.x, 76, shelf.w, 344);

    for (let row = 0; row < 3; row++) {
      const sy = 152 + row * 88;
      ctx.fillStyle = 'rgba(249, 168, 212, 0.34)';
      ctx.fillRect(shelf.x + 14, sy, shelf.w - 28, 8);
      // Siluetas de frascos y cajas
      for (let b = 0; b < 4; b++) {
        const bx = shelf.x + 26 + b * 44;
        const bh = 28 + ((b + row) % 3) * 10;
        ctx.fillStyle = b % 2 === 0 ? 'rgba(251, 207, 232, 0.34)' : 'rgba(253, 224, 71, 0.25)';
        ctx.fillRect(bx, sy - bh, 22, bh);
      }
    }
  });

  // Banda central translúcida tipo lona de remodelación
  ctx.fillStyle = 'rgba(26, 11, 46, 0.78)';
  ctx.fillRect(235, 92, 554, 328);
  ctx.strokeStyle = '#f472b6';
  ctx.lineWidth = 6;
  ctx.strokeRect(235, 92, 554, 328);

  // Marco neón exterior completo
  ctx.strokeStyle = '#f5d0fe';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, width - 36, height - 36);
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 5;
  ctx.strokeRect(30, 30, width - 60, height - 60);

  // Cinta diagonal superior derecha "PRONTO"
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(392, 66, 240, 42);
  ctx.fillStyle = '#451a03';
  ctx.font = '900 22px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NUEVO LOCAL · PRONTO', width / 2, 88);

  // Tipografía principal Stay Tuned / Under renovation...
  ctx.shadowColor = 'rgba(236, 72, 153, 0.65)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 92px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Stay Tuned', width / 2, 224);

  ctx.shadowBlur = 8;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.fillStyle = '#f9a8d4';
  ctx.font = '700 40px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Under renovation...', width / 2, 314);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#e9d5ff';
  ctx.font = '600 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Próxima apertura en el Centro Comercial', width / 2, 376);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Construye una fachada comercial de dos pisos estilo Roblox low-poly con mayor profundidad.
 */
function createStoreBuilding({
  width = 15,
  depth = 12,
  height = 9.2,
  facadeColor = 0xf97316,
  signTitle = 'STORE',
  signSubtitle = '',
  signBgTop = '#1e293b',
  signBgBottom = '#0f172a',
  awningColor = '#ec4899',
  neonColor = 0xf472b6,
  materials,
}) {
  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({
    color: facadeColor,
    roughness: 0.7,
    metalness: 0.06,
  });

  // 1. Cuerpo principal del edificio
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.set(0, height / 2, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // 2. Cornisa escalonada superior + friso gris + zócalo inferior
  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.04, 0.48, depth + 0.42),
    materials.whiteTrim,
  );
  cornice.position.set(0, height + 0.24, 0.14);
  group.add(cornice);

  const upperCrown = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.2, 0.22, depth + 0.56),
    materials.grayFrame,
  );
  upperCrown.position.set(0, height + 0.56, 0.2);
  group.add(upperCrown);

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.04, 0.48, depth + 0.26),
    materials.grayFrame,
  );
  plinth.position.set(0, 0.24, 0.06);
  group.add(plinth);

  const frontZ = depth / 2;

  // Pilastras arquitectónicas laterales que dan relieve a la fachada
  [-width / 2 + 0.42, width / 2 - 0.42].forEach((px) => {
    const pilaster = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, height - 0.4, 0.28),
      materials.whiteTrim,
    );
    pilaster.position.set(px, height / 2, frontZ + 0.08);
    group.add(pilaster);
  });

  // 3. Planta baja: escaparate con marco metálico + puerta doble vidriada central
  const groundFrameW = width - 1.75;
  const groundFrameH = 3.85;
  const groundFrame = new THREE.Mesh(
    new THREE.BoxGeometry(groundFrameW, groundFrameH, 0.26),
    materials.grayFrame,
  );
  groundFrame.position.set(0, 2.34, frontZ + 0.06);
  group.add(groundFrame);

  const groundGlass = new THREE.Mesh(
    new THREE.BoxGeometry(groundFrameW - 0.52, groundFrameH - 0.48, 0.28),
    materials.darkWindowGlass,
  );
  groundGlass.position.set(0, 2.34, frontZ + 0.09);
  group.add(groundGlass);

  // Puerta doble central destacada con marcos y manijas metálicas
  const doorOuter = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 3.05, 0.34),
    materials.whiteTrim,
  );
  doorOuter.position.set(0, 1.85, frontZ + 0.11);
  group.add(doorOuter);

  const doorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 2.75, 0.36),
    materials.darkWindowGlass,
  );
  doorGlass.position.set(0, 1.85, frontZ + 0.13);
  group.add(doorGlass);

  const doorCenterBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 2.78, 0.4),
    materials.whiteTrim,
  );
  doorCenterBar.position.set(0, 1.85, frontZ + 0.14);
  group.add(doorCenterBar);

  [-0.22, 0.22].forEach((hx) => {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.58, 8),
      materials.goldAccent,
    );
    handle.position.set(hx, 1.62, frontZ + 0.35);
    group.add(handle);
  });

  // Parteluces verticales laterales en los escaparates
  [-groundFrameW * 0.34, groundFrameW * 0.34].forEach((mx) => {
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, groundFrameH - 0.36, 0.34),
      materials.whiteTrim,
    );
    mullion.position.set(mx, 2.34, frontZ + 0.1);
    group.add(mullion);
  });

  // Marquesina estructural + toldo inclinado rayado 3D + tira de neón decorativa
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.85, 0.26, 1.25),
    materials.whiteTrim,
  );
  canopy.position.set(0, 4.46, frontZ + 0.54);
  canopy.castShadow = true;
  group.add(canopy);

  const awningTex = createAwningStripeTexture(awningColor);
  const awningMat = new THREE.MeshStandardMaterial({
    ...(awningTex ? { map: awningTex } : { color: awningColor }),
    roughness: 0.6,
    metalness: 0.05,
  });
  const awningSlope = new THREE.Mesh(
    new THREE.BoxGeometry(width - 1.35, 0.14, 1.18),
    awningMat,
  );
  awningSlope.position.set(0, 4.24, frontZ + 0.62);
  awningSlope.rotation.x = 0.28;
  awningSlope.castShadow = true;
  group.add(awningSlope);

  const neonStripMat = new THREE.MeshStandardMaterial({
    color: neonColor,
    emissive: neonColor,
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });
  const neonStrip = new THREE.Mesh(
    new THREE.BoxGeometry(width - 1.1, 0.09, 0.09),
    neonStripMat,
  );
  neonStrip.position.set(0, 4.48, frontZ + 1.18);
  group.add(neonStrip);

  // 4. Cartel comercial en el frente con marco elevado
  const signTex = createSignTexture({
    bgTop: signBgTop,
    bgBottom: signBgBottom,
    title: signTitle,
    subtitle: signSubtitle,
  });
  const signMat = new THREE.MeshStandardMaterial({
    ...(signTex ? { map: signTex } : { color: signBgTop }),
    roughness: 0.42,
    metalness: 0.08,
  });
  const signWidth = Math.min(width - 2.3, 9.5);
  const signBackdrop = new THREE.Mesh(
    new THREE.BoxGeometry(signWidth + 0.28, 1.54, 0.16),
    materials.whiteTrim,
  );
  signBackdrop.position.set(0, 5.45, frontZ + 0.12);
  group.add(signBackdrop);

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(signWidth, 1.32, 0.22),
    signMat,
  );
  signBoard.position.set(0, 5.45, frontZ + 0.18);
  group.add(signBoard);

  // 5. Segundo piso: ventanales azulados oscuros con repisas y marcos blancos
  const windowCols = width > 16 ? 4 : 3;
  const winW = 2.75;
  const winH = 2.15;
  const span = width - 3.9;
  for (let i = 0; i < windowCols; i++) {
    const wx = windowCols === 1 ? 0 : -span / 2 + (i * span) / (windowCols - 1);
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.34, winH + 0.32, 0.22),
      materials.whiteTrim,
    );
    frame.position.set(wx, 7.42, frontZ + 0.06);
    group.add(frame);

    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.48, 0.14, 0.34),
      materials.grayFrame,
    );
    sill.position.set(wx, 7.42 - winH / 2 - 0.14, frontZ + 0.12);
    group.add(sill);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(winW, winH, 0.26),
      materials.darkWindowGlass,
    );
    glass.position.set(wx, 7.42, frontZ + 0.08);
    group.add(glass);

    const crossBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, winH, 0.29),
      materials.grayFrame,
    );
    crossBar.position.set(wx, 7.42, frontZ + 0.09);
    group.add(crossBar);
  }

  return group;
}

/**
 * Farola negra clásica de doble globo luminoso + halos y sombra de contacto.
 */
function createDoubleLampPost(materials, lampGlows) {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.4, 0.35, 8),
    materials.blackMetal,
  );
  plinth.position.y = 0.175;
  plinth.castShadow = true;
  group.add(plinth);

  const collarBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.26, 0.45, 8),
    materials.blackMetal,
  );
  collarBase.position.y = 0.575;
  group.add(collarBase);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 3.6, 8),
    materials.blackMetal,
  );
  pole.position.y = 2.55;
  pole.castShadow = true;
  group.add(pole);

  const crossArm = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.1, 0.12),
    materials.blackMetal,
  );
  crossArm.position.y = 4.35;
  group.add(crossArm);

  const centerFinial = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.32, 8),
    materials.blackMetal,
  );
  centerFinial.position.y = 4.56;
  group.add(centerFinial);

  [-0.66, 0.66].forEach((offsetX) => {
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.08, 0.16, 8),
      materials.blackMetal,
    );
    neck.position.set(offsetX, 4.46, 0);
    group.add(neck);

    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 14, 12),
      materials.lampGlobe,
    );
    globe.position.set(offsetX, 4.74, 0);
    group.add(globe);

    const glow = createLightGlowSprite(0xffe7ad, 2.05, 0.34);
    glow.position.set(offsetX, 4.74, 0);
    group.add(glow);
    lampGlows.push(glow);
  });

  const shadow = createContactShadow(1.55, 1.55, 0.24);
  group.add(shadow);

  return group;
}

/**
 * Lámpara colgante decorativa de techo para las naves laterales del pasillo.
 */
function createHangingPendantLight(materials, pendantGlows) {
  const group = new THREE.Group();

  const rodHeight = 3.84;
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, rodHeight, 6),
    materials.blackMetal,
  );
  rod.position.y = rodHeight / 2;
  group.add(rod);

  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.12, 0.14, 8),
    materials.goldAccent,
  );
  canopy.position.y = rodHeight - 0.03;
  group.add(canopy);

  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.56, 0.34, 12),
    materials.whiteTrim,
  );
  shade.position.y = 0.04;
  group.add(shade);

  const goldBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.028, 8, 16),
    materials.goldAccent,
  );
  goldBand.rotation.x = Math.PI / 2;
  goldBand.position.y = -0.12;
  group.add(goldBand);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 8),
    materials.lampGlobe,
  );
  bulb.position.y = -0.11;
  group.add(bulb);

  const glow = createLightGlowSprite(0xfff1c9, 2.25, 0.3);
  glow.position.y = -0.16;
  group.add(glow);
  pendantGlows.push(glow);

  return group;
}

/**
 * Maceta geométrica blanca con detalle dorado y árbol ornamental low-poly.
 */
function createOrnamentalPlanter(materials) {
  const group = new THREE.Group();

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.64, 0.48, 0.72, 8),
    materials.whiteTrim,
  );
  pot.position.y = 0.36;
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  const goldRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.66, 0.1, 8),
    materials.goldAccent,
  );
  goldRim.position.y = 0.72;
  group.add(goldRim);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.08, 8),
    materials.brownBin,
  );
  soil.position.y = 0.71;
  group.add(soil);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.16, 1.35, 7),
    materials.wood,
  );
  trunk.position.y = 1.34;
  trunk.castShadow = true;
  group.add(trunk);

  const foliageSpecs = [
    { pos: [0, 2.25, 0], r: 0.78, mat: materials.foliageLight },
    { pos: [-0.36, 2.02, 0.24], r: 0.5, mat: materials.foliageDark },
    { pos: [0.38, 2.04, -0.2], r: 0.48, mat: materials.foliageDark },
    { pos: [0.06, 2.74, 0.04], r: 0.46, mat: materials.foliageLight },
  ];
  foliageSpecs.forEach((f) => {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(f.r, 1), f.mat);
    crown.position.set(f.pos[0], f.pos[1], f.pos[2]);
    crown.castShadow = true;
    group.add(crown);
  });

  // Pequeños acentos florales rosados para armonizar con MAKEUP STORE
  [
    [-0.44, 2.24, 0.36],
    [0.42, 2.28, 0.26],
    [0.12, 2.66, -0.36],
  ].forEach(([fx, fy, fz]) => {
    const blossom = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.11, 0),
      materials.blossomPink,
    );
    blossom.position.set(fx, fy, fz);
    group.add(blossom);
  });

  const shadow = createContactShadow(1.85, 1.85, 0.28);
  group.add(shadow);

  return group;
}

/**
 * Banca de madera con patas negras y sombra de contacto.
 */
function createBench(materials) {
  const group = new THREE.Group();

  [-0.95, 0.95].forEach((x) => {
    const legFront = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.52, 0.1),
      materials.blackMetal,
    );
    legFront.position.set(x, 0.26, 0.26);
    legFront.castShadow = true;
    group.add(legFront);

    const legBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.95, 0.1),
      materials.blackMetal,
    );
    legBack.position.set(x, 0.475, -0.26);
    legBack.castShadow = true;
    group.add(legBack);

    const armrest = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.08, 0.62),
      materials.blackMetal,
    );
    armrest.position.set(x, 0.66, 0);
    group.add(armrest);

    const brace = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.08, 0.58),
      materials.blackMetal,
    );
    brace.position.set(x, 0.44, 0);
    group.add(brace);
  });

  [-0.18, 0, 0.18].forEach((z) => {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.07, 0.14),
      materials.wood,
    );
    slat.position.set(0, 0.5, z);
    slat.castShadow = true;
    slat.receiveShadow = true;
    group.add(slat);
  });

  [0.72, 0.9].forEach((y) => {
    const backSlat = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.13, 0.07),
      materials.wood,
    );
    backSlat.position.set(0, y, -0.26);
    backSlat.castShadow = true;
    group.add(backSlat);
  });

  const shadow = createContactShadow(2.45, 1.3, 0.28);
  group.add(shadow);

  return group;
}

/**
 * Basurero marrón pequeño con sombra de contacto.
 */
function createTrashBin(materials) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.24, 0.78, 8),
    materials.brownBin,
  );
  body.position.y = 0.39;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 0.1, 8),
    materials.blackMetal,
  );
  rim.position.y = 0.81;
  group.add(rim);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 0.14, 8),
    materials.brownBin,
  );
  cap.position.y = 0.94;
  group.add(cap);

  const shadow = createContactShadow(0.95, 0.95, 0.22);
  group.add(shadow);

  return group;
}

/**
 * Pedestal interactivo frente al espacio reservado de la tienda.
 */
function createStoreSiteSign(materials) {
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.14, 0.55),
    materials.grayFrame,
  );
  base.position.y = 0.07;
  base.castShadow = true;
  group.add(base);

  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, 1.15, 8),
    materials.blackMetal,
  );
  post.position.y = 0.65;
  post.castShadow = true;
  group.add(post);

  const plaqueTex = createSignTexture({
    bgTop: '#db2777',
    bgBottom: '#9d174d',
    title: 'MAKEUP STORE',
    subtitle: 'Próximamente · Pulsa [E]',
    borderColor: '#fbcfe8',
    width: 768,
    height: 384,
  });

  const boardBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.76, 0.1),
    materials.whiteTrim,
  );
  boardBack.position.set(0, 1.38, 0);
  boardBack.rotation.x = -0.25;
  boardBack.castShadow = true;
  group.add(boardBack);

  const boardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.64),
    new THREE.MeshStandardMaterial({
      ...(plaqueTex ? { map: plaqueTex } : { color: 0xdb2777 }),
      roughness: 0.4,
      metalness: 0.05,
    }),
  );
  boardFace.position.set(0, 1.38, 0.055);
  boardFace.rotation.x = -0.25;
  group.add(boardFace);

  const shadow = createContactShadow(1.15, 0.95, 0.22);
  group.add(shadow);

  return group;
}

/**
 * Crea un visitante ambiental estilo Roblox low-poly para pasear por el centro comercial.
 */
function createAmbientWalker(cfg, sharedGeo, materials) {
  const root = new THREE.Group();
  root.name = `MallWalker_${cfg.id}`;

  const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.62 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: cfg.shirt, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: cfg.pants, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hair, roughness: 0.58 });

  const shadow = createContactShadow(0.82, 0.82, 0.24);
  root.add(shadow);

  // Piernas pivotadas en cadera (y = 0.72)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.72, 0);
  const leftLegMesh = new THREE.Mesh(sharedGeo.leg, pantsMat);
  leftLegMesh.position.y = -0.36;
  leftLegMesh.castShadow = true;
  leftLegPivot.add(leftLegMesh);
  root.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.72, 0);
  const rightLegMesh = new THREE.Mesh(sharedGeo.leg, pantsMat);
  rightLegMesh.position.y = -0.36;
  rightLegMesh.castShadow = true;
  rightLegPivot.add(rightLegMesh);
  root.add(rightLegPivot);

  // Torso
  const torso = new THREE.Mesh(sharedGeo.torso, shirtMat);
  torso.position.y = 1.07;
  torso.castShadow = true;
  root.add(torso);

  // Brazos pivotados en hombros (y = 1.36)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.37, 1.36, 0);
  const leftArmMesh = new THREE.Mesh(sharedGeo.arm, shirtMat);
  leftArmMesh.position.y = -0.28;
  leftArmMesh.castShadow = true;
  leftArmPivot.add(leftArmMesh);
  root.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.37, 1.36, 0);
  const rightArmMesh = new THREE.Mesh(sharedGeo.arm, shirtMat);
  rightArmMesh.position.y = -0.28;
  rightArmMesh.castShadow = true;
  rightArmPivot.add(rightArmMesh);
  root.add(rightArmPivot);

  // Cabeza y cabello/gorra
  const head = new THREE.Mesh(sharedGeo.head, skinMat);
  head.position.y = 1.66;
  head.castShadow = true;
  root.add(head);

  const eyeL = new THREE.Mesh(sharedGeo.eye, materials.blackMetal);
  eyeL.position.set(-0.08, 1.68, 0.22);
  root.add(eyeL);
  const eyeR = new THREE.Mesh(sharedGeo.eye, materials.blackMetal);
  eyeR.position.set(0.08, 1.68, 0.22);
  root.add(eyeR);

  const hairTop = new THREE.Mesh(sharedGeo.hairCap, hairMat);
  hairTop.position.set(0, 1.88, -0.02);
  root.add(hairTop);

  if (cfg.hasPonytail) {
    const bun = new THREE.Mesh(sharedGeo.bun, hairMat);
    bun.position.set(0, 1.72, -0.27);
    root.add(bun);
  }

  return {
    root,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
    laneX: cfg.laneX,
    minZ: cfg.minZ,
    maxZ: cfg.maxZ,
    z: cfg.startZ,
    dir: cfg.dir,
    speed: cfg.speed,
    phase: cfg.phase,
  };
}

/**
 * Construye el pasillo del centro comercial, locales vecinos, mobiliario urbano,
 * espacio reservado para MAKEUP STORE y transeúntes ambientales.
 *
 * @param {THREE.Scene} scene
 * @returns {{
 *   colliders: Array<{minX:number,maxX:number,minZ:number,maxZ:number,label?:string}>,
 *   interactiveObjects: THREE.Object3D[],
 *   updateTimeOfDay: (sunsetFactor?: number, nightFactor?: number) => void,
 *   updateMallWalkers: (delta?: number) => void
 * }}
 */
export function buildMall(scene) {
  const colliders = [];
  const interactiveObjects = [];
  const lampGlows = [];
  const pendantGlows = [];
  const mallGroup = new THREE.Group();
  mallGroup.name = 'MallWorld';

  function addCollider(minX, maxX, minZ, maxZ, label = '') {
    colliders.push({ minX, maxX, minZ, maxZ, label });
  }

  function markInteractive(objectRoot, id, label) {
    objectRoot.userData.interactive = true;
    objectRoot.userData.id = id;
    objectRoot.userData.label = label;
    objectRoot.traverse((child) => {
      if (child.isMesh) {
        child.userData.interactiveRoot = objectRoot;
      }
    });
    interactiveObjects.push(objectRoot);
  }

  const floorTex = createMallTileTexture();
  const slabTex = createNeutralSlabTexture();

  const materials = {
    floor: new THREE.MeshStandardMaterial({
      ...(floorTex ? { map: floorTex } : { color: 0x8d939c }),
      color: 0xffffff,
      roughness: 0.52,
      metalness: 0.08,
    }),
    neutralSlab: new THREE.MeshStandardMaterial({
      ...(slabTex ? { map: slabTex } : { color: 0xcbd5e1 }),
      color: 0xffffff,
      roughness: 0.75,
      metalness: 0.04,
    }),
    skylightGlass: new THREE.MeshStandardMaterial({
      color: 0x9ad9ea,
      transparent: true,
      opacity: 0.4,
      roughness: 0.14,
      metalness: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    whiteTrim: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.48,
      metalness: 0.08,
    }),
    grayFrame: new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.56,
      metalness: 0.24,
    }),
    goldAccent: new THREE.MeshStandardMaterial({
      color: 0xe6be68,
      roughness: 0.28,
      metalness: 0.75,
    }),
    darkWindowGlass: new THREE.MeshStandardMaterial({
      color: 0x1e3a5f,
      roughness: 0.14,
      metalness: 0.42,
    }),
    blackMetal: new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.42,
      metalness: 0.65,
    }),
    lampGlobe: new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xffedd5,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.0,
    }),
    wood: new THREE.MeshStandardMaterial({
      color: 0xb4692e,
      roughness: 0.76,
      metalness: 0.04,
    }),
    brownBin: new THREE.MeshStandardMaterial({
      color: 0x6b4423,
      roughness: 0.8,
      metalness: 0.05,
    }),
    drywall: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.85,
      metalness: 0.02,
    }),
    foliageLight: new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      roughness: 0.78,
      metalness: 0.02,
    }),
    foliageDark: new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      roughness: 0.82,
      metalness: 0.02,
    }),
    blossomPink: new THREE.MeshStandardMaterial({
      color: 0xf9a8d4,
      roughness: 0.6,
      metalness: 0.04,
    }),
  };

  // 0. Suelo exterior lejano para evitar vacío bajo el horizonte
  const exteriorGround = new THREE.Mesh(
    new THREE.PlaneGeometry(280, 280),
    new THREE.MeshStandardMaterial({
      color: 0x9bd278,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );
  exteriorGround.rotation.x = -Math.PI / 2;
  exteriorGround.position.y = -0.06;
  exteriorGround.receiveShadow = true;
  mallGroup.add(exteriorGround);

  // 1. Suelo del pasillo del centro comercial (22m ancho x 90m largo)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 90), materials.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0);
  floor.receiveShadow = true;
  mallGroup.add(floor);

  // Franja decorativa central sutil en el suelo
  const centerGuideMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee6,
    roughness: 0.45,
    metalness: 0.08,
  });
  [-2.6, 2.6].forEach((gx) => {
    const guide = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 86), centerGuideMat);
    guide.rotation.x = -Math.PI / 2;
    guide.position.set(gx, 0.004, 0);
    guide.receiveShadow = true;
    mallGroup.add(guide);
  });

  // 2. Techo acristalado angular (skylight) con cerchas diagonales y lámparas colgantes
  const roofGroup = new THREE.Group();
  const roofBaseY = 9.4;
  const roofPeakY = 13.0;
  const halfSpan = 11.2;
  const roofRise = roofPeakY - roofBaseY;
  const slopeLen = Math.hypot(halfSpan, roofRise);
  const slopeAngle = Math.atan2(roofRise, halfSpan);

  const leftGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(slopeLen, 90),
    materials.skylightGlass,
  );
  leftGlass.rotation.x = -Math.PI / 2;
  leftGlass.rotation.y = slopeAngle;
  leftGlass.position.set(-halfSpan / 2, roofBaseY + roofRise / 2, 0);
  leftGlass.renderOrder = 2;
  roofGroup.add(leftGlass);

  const rightGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(slopeLen, 90),
    materials.skylightGlass,
  );
  rightGlass.rotation.x = -Math.PI / 2;
  rightGlass.rotation.y = -slopeAngle;
  rightGlass.position.set(halfSpan / 2, roofBaseY + roofRise / 2, 0);
  rightGlass.renderOrder = 2;
  roofGroup.add(rightGlass);

  const ridgeBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.48, 90.4),
    materials.whiteTrim,
  );
  ridgeBeam.position.set(0, roofPeakY, 0);
  roofGroup.add(ridgeBeam);

  [-11, 11].forEach((edgeX) => {
    const eaveBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.5, 90.4),
      materials.whiteTrim,
    );
    eaveBeam.position.set(edgeX, roofBaseY, 0);
    roofGroup.add(eaveBeam);
  });

  // Correas longitudinales intermedias a media altura del tragaluz
  [-5.6, 5.6].forEach((purlinX) => {
    const purlin = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 90),
      materials.whiteTrim,
    );
    purlin.position.set(purlinX, roofBaseY + roofRise * 0.5, 0);
    roofGroup.add(purlin);
  });

  const braceGeo = new THREE.BoxGeometry(0.16, 0.16, 11.4);
  const braceYaw = Math.atan2(5.5, 10);

  for (let z = -40; z <= 40; z += 10) {
    const tieBeam = new THREE.Mesh(
      new THREE.BoxGeometry(22.4, 0.38, 0.42),
      materials.whiteTrim,
    );
    tieBeam.position.set(0, roofBaseY, z);
    roofGroup.add(tieBeam);

    const rafterLeft = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen, 0.34, 0.36),
      materials.whiteTrim,
    );
    rafterLeft.position.set(-halfSpan / 2, roofBaseY + roofRise / 2, z);
    rafterLeft.rotation.z = slopeAngle;
    roofGroup.add(rafterLeft);

    const rafterRight = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen, 0.34, 0.36),
      materials.whiteTrim,
    );
    rafterRight.position.set(halfSpan / 2, roofBaseY + roofRise / 2, z);
    rafterRight.rotation.z = -slopeAngle;
    roofGroup.add(rafterRight);

    const kingPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, roofRise, 0.28),
      materials.whiteTrim,
    );
    kingPost.position.set(0, roofBaseY + roofRise / 2, z);
    roofGroup.add(kingPost);

    // Arriostramientos diagonales de celosía entre tramos de 10m
    if (z < 40) {
      [-5.5, 5.5].forEach((bx, idx) => {
        const diagA = new THREE.Mesh(braceGeo, materials.whiteTrim);
        diagA.position.set(bx, roofBaseY + 0.08, z + 5);
        diagA.rotation.y = idx === 0 ? braceYaw : -braceYaw;
        roofGroup.add(diagA);
      });
    }
  }

  // Lámparas colgantes a lo largo de los pasillos laterales (altas, sin estorbar tránsito)
  [-35, -20, -5, 10, 25, 38].forEach((pz) => {
    [-6.6, 6.6].forEach((px) => {
      const pendant = createHangingPendantLight(materials, pendantGlows);
      pendant.position.set(px, 7.05, pz);
      roofGroup.add(pendant);
    });
  });

  mallGroup.add(roofGroup);

  // 3. Locales vecinos lado izquierdo (x = -11 hacia -23)
  const leftStores = [
    { z: -37.5, color: 0xf97316, title: 'GLOW CAFE', bg1: '#ea580c', bg2: '#c2410c', awning: '#fb923c', neon: 0xfdba74 },
    { z: -22.5, color: 0x84cc16, title: 'FRESH MART', bg1: '#65a30d', bg2: '#3f6212', awning: '#4ade80', neon: 0x86efac },
    { z: -7.5, color: 0xef4444, title: 'ARCADE+', bg1: '#dc2626', bg2: '#991b1b', awning: '#f43f5e', neon: 0xfda4af },
    { z: 7.5, color: 0x8b5cf6, title: 'LUXE WEAR', bg1: '#7c3aed', bg2: '#5b21b6', awning: '#c084fc', neon: 0xe9d5ff },
    { z: 22.5, color: 0xf97316, title: 'SNEAKERS', bg1: '#f97316', bg2: '#c2410c', awning: '#fb7185', neon: 0xfecdd3 },
    { z: 37.5, color: 0x84cc16, title: 'TECH HUB', bg1: '#84cc16', bg2: '#4d7c0f', awning: '#38bdf8', neon: 0xbae6fd },
  ];

  leftStores.forEach((cfg) => {
    const store = createStoreBuilding({
      width: 15,
      depth: 12,
      height: 9.2,
      facadeColor: cfg.color,
      signTitle: cfg.title,
      signBgTop: cfg.bg1,
      signBgBottom: cfg.bg2,
      awningColor: cfg.awning,
      neonColor: cfg.neon,
      materials,
    });
    store.rotation.y = Math.PI / 2;
    store.position.set(-17, 0, cfg.z);
    mallGroup.add(store);
  });
  addCollider(-25, -11, -45, 45, 'Locales izquierdos');

  // 4. Local destacado del fondo (z = -45, mirando hacia +Z) con cartel panorámico "Stay Tuned / Under renovation..."
  const endStoreNorth = createStoreBuilding({
    width: 22,
    depth: 12,
    height: 9.2,
    facadeColor: 0x8b5cf6,
    signTitle: 'GRAND ATRIUM',
    signBgTop: '#a21caf',
    signBgBottom: '#581c87',
    awningColor: '#d946ef',
    neonColor: 0xf0abfc,
    materials,
  });
  endStoreNorth.position.set(0, 0, -51);
  mallGroup.add(endStoreNorth);
  addCollider(-12, 12, -58, -45, 'Local Stay Tuned');

  const renovationBannerTex = createRenovationShowcaseTexture();
  const renovationBanner = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 4.15, 0.34),
    new THREE.MeshStandardMaterial({
      ...(renovationBannerTex ? { map: renovationBannerTex } : { color: 0x7e22ce }),
      roughness: 0.36,
      metalness: 0.08,
    }),
  );
  renovationBanner.position.set(0, 2.36, -44.62);
  renovationBanner.castShadow = true;
  mallGroup.add(renovationBanner);
  markInteractive(renovationBanner, 'stay-tuned-store', 'Local en remodelación: Stay Tuned');

  // Cierre trasero opuesto (z = +45, mirando hacia -Z)
  const endStoreSouth = createStoreBuilding({
    width: 22,
    depth: 12,
    height: 9.2,
    facadeColor: 0xef4444,
    signTitle: 'MALL PLAZA',
    signBgTop: '#e11d48',
    signBgBottom: '#881337',
    awningColor: '#fb7185',
    neonColor: 0xfda4af,
    materials,
  });
  endStoreSouth.rotation.y = Math.PI;
  endStoreSouth.position.set(0, 0, 51);
  mallGroup.add(endStoreSouth);
  addCollider(-12, 12, 45, 58, 'Salida sur');

  // 5. Locales vecinos lado derecho (flanqueando sin solapar el hueco de 16m en z = [-8, +8])
  const rightStores = [
    { z: -36.0, width: 18.0, color: 0xef4444, title: 'CANDY LAB', bg1: '#dc2626', bg2: '#7f1d1d', awning: '#f472b6', neon: 0xfbcfe8 },
    { z: -17.75, width: 18.3, color: 0x8b5cf6, title: 'OPTICS 3D', bg1: '#7c3aed', bg2: '#4c1d95', awning: '#60a5fa', neon: 0xbfdbfe },
    { z: 17.75, width: 18.3, color: 0xf97316, title: 'JUICE BAR', bg1: '#ea580c', bg2: '#9a3412', awning: '#facc15', neon: 0xfef08a },
    { z: 36.0, width: 18.0, color: 0x84cc16, title: 'PET PALACE', bg1: '#65a30d', bg2: '#365314', awning: '#34d399', neon: 0xa7f3d0 },
  ];

  rightStores.forEach((cfg) => {
    const store = createStoreBuilding({
      width: cfg.width,
      depth: 12,
      height: 9.2,
      facadeColor: cfg.color,
      signTitle: cfg.title,
      signBgTop: cfg.bg1,
      signBgBottom: cfg.bg2,
      awningColor: cfg.awning,
      neonColor: cfg.neon,
      materials,
    });
    store.rotation.y = -Math.PI / 2;
    store.position.set(17, 0, cfg.z);
    mallGroup.add(store);
  });
  addCollider(11, 25, -45, -8, 'Locales derechos norte');
  addCollider(11, 25, 8, 45, 'Locales derechos sur');

  // 6. ESPACIO RESERVADO PARA NUESTRA TIENDA (lado derecho, en x = 11, z = 0)
  const reservedBay = new THREE.Group();
  reservedBay.name = 'ReservedMakeupStoreBay';

  const baySlab = new THREE.Mesh(new THREE.BoxGeometry(14, 0.08, 16), materials.neutralSlab);
  baySlab.position.set(18, -0.02, 0);
  baySlab.receiveShadow = true;
  reservedBay.add(baySlab);

  const thresholdStrip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 16), materials.grayFrame);
  thresholdStrip.position.set(11, 0.01, 0);
  thresholdStrip.receiveShadow = true;
  reservedBay.add(thresholdStrip);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 9.2, 16.4), materials.drywall);
  backWall.position.set(25.3, 4.6, 0);
  backWall.receiveShadow = true;
  reservedBay.add(backWall);

  const sideWallNorth = new THREE.Mesh(new THREE.BoxGeometry(14.4, 9.2, 0.5), materials.drywall);
  sideWallNorth.position.set(18, 4.6, -8.25);
  sideWallNorth.receiveShadow = true;
  reservedBay.add(sideWallNorth);

  const sideWallSouth = new THREE.Mesh(new THREE.BoxGeometry(14.4, 9.2, 0.5), materials.drywall);
  sideWallSouth.position.set(18, 4.6, 8.25);
  sideWallSouth.receiveShadow = true;
  reservedBay.add(sideWallSouth);

  const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.8, 16.4), materials.whiteTrim);
  portalHeader.position.set(11.1, 7.3, 0);
  portalHeader.castShadow = true;
  reservedBay.add(portalHeader);

  [-7.85, 7.85].forEach((pz) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.4, 0.5), materials.whiteTrim);
    pillar.position.set(11.1, 2.7, pz);
    pillar.castShadow = true;
    reservedBay.add(pillar);
  });

  const bayCeiling = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.4, 16.4), materials.whiteTrim);
  bayCeiling.position.set(18, 9.2, 0);
  reservedBay.add(bayCeiling);

  mallGroup.add(reservedBay);

  addCollider(24.9, 26.2, -8.6, 8.6, 'Fondo local Makeup Store');
  addCollider(10.8, 25.6, -8.7, -7.95, 'Pared norte Makeup Store');
  addCollider(10.8, 25.6, 7.95, 8.7, 'Pared sur Makeup Store');

  const siteSign = createStoreSiteSign(materials);
  siteSign.position.set(10.1, 0, -6.2);
  siteSign.rotation.y = -Math.PI * 0.42;
  mallGroup.add(siteSign);
  addCollider(9.55, 10.65, -6.75, -5.65, 'Cartel Makeup Store');
  markInteractive(siteSign, 'makeup-store-slot', 'Espacio reservado: MAKEUP STORE');

  // 7. Mobiliario urbano del pasillo: farolas dobles, bancas, basureros y macetas ornamentales
  const lampPositions = [
    { x: -8.6, z: -30 },
    { x: -8.6, z: -15 },
    { x: -8.6, z: 0 },
    { x: -8.6, z: 15 },
    { x: -8.6, z: 30 },
    { x: 8.6, z: -30 },
    { x: 8.6, z: -15 },
    { x: 8.6, z: 15 },
    { x: 8.6, z: 30 },
  ];

  lampPositions.forEach((pos) => {
    const lamp = createDoubleLampPost(materials, lampGlows);
    lamp.position.set(pos.x, 0, pos.z);
    mallGroup.add(lamp);
    addCollider(pos.x - 0.45, pos.x + 0.45, pos.z - 0.45, pos.z + 0.45, 'Farola');
  });

  const benchSpecs = [
    { x: -7.8, z: -22, rotY: Math.PI / 2, id: 'bench-1' },
    { x: -7.8, z: 0, rotY: Math.PI / 2, id: 'bench-2' },
    { x: -7.8, z: 22, rotY: Math.PI / 2, id: 'bench-3' },
    { x: 7.8, z: -22, rotY: -Math.PI / 2, id: 'bench-4' },
    { x: 7.8, z: 22, rotY: -Math.PI / 2, id: 'bench-5' },
  ];

  benchSpecs.forEach((cfg) => {
    const bench = createBench(materials);
    bench.position.set(cfg.x, 0, cfg.z);
    bench.rotation.y = cfg.rotY;
    mallGroup.add(bench);
    addCollider(cfg.x - 0.42, cfg.x + 0.42, cfg.z - 1.15, cfg.z + 1.15, 'Banca');
    markInteractive(bench, cfg.id, 'Banca del centro comercial');

    const binZ = cfg.z + 1.9;
    const bin = createTrashBin(materials);
    bin.position.set(cfg.x, 0, binZ);
    mallGroup.add(bin);
    addCollider(cfg.x - 0.34, cfg.x + 0.34, binZ - 0.34, binZ + 0.34, 'Basurero');
  });

  // Macetas geométricas con árboles ornamentales (despejando por completo la entrada de MAKEUP STORE)
  const planterSpecs = [
    { x: -7.2, z: -11 },
    { x: -7.2, z: 11 },
    { x: 7.2, z: -11 },
    { x: 7.2, z: 11 },
  ];
  planterSpecs.forEach((pos) => {
    const planter = createOrnamentalPlanter(materials);
    planter.position.set(pos.x, 0, pos.z);
    mallGroup.add(planter);
    addCollider(pos.x - 0.72, pos.x + 0.72, pos.z - 0.72, pos.z + 0.72, 'Maceta ornamental');
  });

  // 8. Visitantes ambientales caminando por el pasillo central (sin colisionar con mobiliario ni fachada)
  const walkerGeos = {
    leg: new THREE.BoxGeometry(0.22, 0.72, 0.24),
    torso: new THREE.BoxGeometry(0.5, 0.68, 0.28),
    arm: new THREE.BoxGeometry(0.18, 0.58, 0.2),
    head: new THREE.BoxGeometry(0.42, 0.42, 0.42),
    eye: new THREE.BoxGeometry(0.055, 0.075, 0.04),
    hairCap: new THREE.BoxGeometry(0.46, 0.14, 0.46),
    bun: new THREE.SphereGeometry(0.14, 8, 6),
  };

  const walkerConfigs = [
    { id: '1', laneX: -4.4, minZ: -36, maxZ: 34, startZ: -14, dir: 1, speed: 1.55, phase: 0.2, skin: 0xf4c7a1, shirt: 0xec4899, pants: 0x1e293b, hair: 0x3b2214, hasPonytail: true },
    { id: '2', laneX: -1.8, minZ: -34, maxZ: 36, startZ: 18, dir: -1, speed: 1.38, phase: 1.4, skin: 0xd99b66, shirt: 0x38bdf8, pants: 0x334155, hair: 0x18181b, hasPonytail: false },
    { id: '3', laneX: -0.2, minZ: -36, maxZ: 34, startZ: -8, dir: 1, speed: 1.45, phase: 2.3, skin: 0xfde2c8, shirt: 0xa855f7, pants: 0xf1f5f9, hair: 0xd97706, hasPonytail: true },
    { id: '4', laneX: 4.1, minZ: -35, maxZ: 35, startZ: -18, dir: 1, speed: 1.62, phase: 0.8, skin: 0x8d5524, shirt: 0xf97316, pants: 0x0f172a, hair: 0x111827, hasPonytail: false },
    { id: '5', laneX: 5.2, minZ: -34, maxZ: 34, startZ: 22, dir: -1, speed: 1.42, phase: 3.1, skin: 0xf1c27d, shirt: 0x22c55e, pants: 0x1e3a8a, hair: 0x6b3a1e, hasPonytail: true },
    { id: '6', laneX: -3.2, minZ: -34, maxZ: 34, startZ: 28, dir: -1, speed: 1.5, phase: 4.0, skin: 0xe0ac69, shirt: 0xf43f5e, pants: 0x475569, hair: 0x27272a, hasPonytail: false },
  ];

  const mallWalkers = walkerConfigs.map((cfg) => {
    const walker = createAmbientWalker(cfg, walkerGeos, materials);
    walker.root.position.set(walker.laneX, 0, walker.z);
    walker.root.rotation.y = walker.dir > 0 ? 0 : Math.PI;
    mallGroup.add(walker.root);
    return walker;
  });

  function updateMallWalkers(delta = 0) {
    const dt = Math.min(Math.max(Number(delta) || 0, 0), 0.1);
    if (dt <= 0) return;

    for (let i = 0; i < mallWalkers.length; i++) {
      const w = mallWalkers[i];
      w.z += w.dir * w.speed * dt;
      if (w.z >= w.maxZ) {
        w.z = w.maxZ;
        w.dir = -1;
        w.root.rotation.y = Math.PI;
      } else if (w.z <= w.minZ) {
        w.z = w.minZ;
        w.dir = 1;
        w.root.rotation.y = 0;
      }
      w.root.position.z = w.z;

      w.phase += dt * w.speed * 4.4;
      const swing = Math.sin(w.phase) * 0.46;
      w.leftLegPivot.rotation.x = swing;
      w.rightLegPivot.rotation.x = -swing;
      w.leftArmPivot.rotation.x = -swing * 0.72;
      w.rightArmPivot.rotation.x = swing * 0.72;
    }
  }

  const skylightDay = new THREE.Color(0x9ad9ea);
  const skylightSunset = new THREE.Color(0xfdba74);
  const skylightNight = new THREE.Color(0x162045);

  function updateTimeOfDay(sunsetFactor = 0, nightFactor = 0) {
    const s = Math.max(0, Math.min(1, Number(sunsetFactor) || 0));
    const n = Math.max(0, Math.min(1, Number(nightFactor) || 0));
    materials.skylightGlass.color.copy(skylightDay);
    if (s > 0) materials.skylightGlass.color.lerp(skylightSunset, s);
    if (n > 0) materials.skylightGlass.color.lerp(skylightNight, n);
    materials.skylightGlass.opacity = 0.4 + n * 0.28;
    materials.lampGlobe.emissiveIntensity = 0.8 + s * 0.65 + n * 1.45;

    for (let i = 0; i < lampGlows.length; i++) {
      const sp = lampGlows[i];
      const base = sp.userData.baseOpacity ?? 0.34;
      sp.material.opacity = Math.min(0.92, base + s * 0.22 + n * 0.42);
    }
    for (let i = 0; i < pendantGlows.length; i++) {
      const sp = pendantGlows[i];
      const base = sp.userData.baseOpacity ?? 0.3;
      sp.material.opacity = Math.min(0.85, base + s * 0.18 + n * 0.36);
    }
  }

  scene.add(mallGroup);

  return {
    colliders,
    interactiveObjects,
    updateTimeOfDay,
    updateMallWalkers,
  };
}
