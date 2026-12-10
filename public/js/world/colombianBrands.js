import * as THREE from 'three';

/**
 * Productos inspirados en marcas colombianas icónicas:
 *  - nailen_powder      → Polvo Compacto Nailen
 *  - vogue_resist       → Base Líquida Vogue Resist
 *  - vogue_colorissimo  → Labial Vogue Coloríssimo
 *  - bardot_legend      → Pestañina Bardot Legend
 *  - atenea_palette     → Paleta Atenea Atemporal
 *
 * Modelos 3D procedurales + texturas Canvas 2D (512x512) cacheadas + miniaturas 2D.
 */

export const COLOMBIAN_PRODUCT_IDS = [
  'nailen_powder',
  'vogue_resist',
  'vogue_colorissimo',
  'bardot_legend',
  'atenea_palette',
];

export const COLOMBIAN_PRODUCT_DEFS = {
  nailen_powder: {
    id: 'nailen_powder',
    name: 'Polvo Compacto Nailen',
    unitCost: 2.1,
    boxCost: 16.8,
    marketPrice: 5.0,
    sellPrice: 5.0,
    color: '#d4af37',
    dark: '#7a5c14',
    hex: 0xd4af37,
    category: 'face',
    categoryLabel: 'Rostro',
  },
  vogue_resist: {
    id: 'vogue_resist',
    name: 'Base Líquida Vogue Resist',
    unitCost: 3.4,
    boxCost: 27.2,
    marketPrice: 8.5,
    sellPrice: 8.5,
    color: '#d8b08c',
    dark: '#7a4f2c',
    hex: 0xd8b08c,
    category: 'face',
    categoryLabel: 'Rostro',
  },
  vogue_colorissimo: {
    id: 'vogue_colorissimo',
    name: 'Labial Vogue Coloríssimo',
    unitCost: 2.2,
    boxCost: 17.6,
    marketPrice: 5.5,
    sellPrice: 5.5,
    color: '#b81d43',
    dark: '#6b0f27',
    hex: 0xb81d43,
    category: 'eyes_lips',
    categoryLabel: 'Ojos y Labios',
  },
  bardot_legend: {
    id: 'bardot_legend',
    name: 'Pestañina Bardot Legend',
    unitCost: 2.4,
    boxCost: 19.2,
    marketPrice: 6.0,
    sellPrice: 6.0,
    color: '#d81b7a',
    dark: '#18181a',
    hex: 0xd81b7a,
    category: 'eyes_lips',
    categoryLabel: 'Ojos y Labios',
  },
  atenea_palette: {
    id: 'atenea_palette',
    name: 'Paleta Atenea Atemporal',
    unitCost: 5.2,
    boxCost: 41.6,
    marketPrice: 13.0,
    sellPrice: 13.0,
    color: '#5c1d2e',
    dark: '#3a1220',
    hex: 0x5c1d2e,
    category: 'eyes_lips',
    categoryLabel: 'Ojos y Labios',
  },
};

export function isColombianProduct(productId) {
  return COLOMBIAN_PRODUCT_IDS.includes(productId);
}

/* ------------------------------------------------------------------ */
/* Utilidades de canvas y caché                                        */
/* ------------------------------------------------------------------ */

const FONT_SERIF = 'Georgia, "Times New Roman", serif';
const FONT_DIDONE = '"Didot", "Bodoni MT", "Playfair Display", Georgia, serif';
const FONT_SANS = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

const CANVAS_CACHE = new Map();
const TEXTURE_CACHE = new Map();
const THUMB_URL_CACHE = new Map();

function makeCanvas(w, h = w) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function getCachedCanvas(key, w, h, draw) {
  if (CANVAS_CACHE.has(key)) return CANVAS_CACHE.get(key);
  const canvas = makeCanvas(w, h);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  draw(ctx, w, h);
  CANVAS_CACHE.set(key, canvas);
  return canvas;
}

function getCachedTexture(key, draw, w = 512, h = 512) {
  if (TEXTURE_CACHE.has(key)) return TEXTURE_CACHE.get(key);
  const canvas = getCachedCanvas(`tex:${key}`, w, h, draw);
  if (!canvas) return null;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  TEXTURE_CACHE.set(key, tex);
  return tex;
}

function createSeededRng(seed = 4109) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function goldGradient(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#f6e08a');
  g.addColorStop(0.32, '#d4af37');
  g.addColorStop(0.58, '#9c7619');
  g.addColorStop(0.8, '#ebd073');
  g.addColorStop(1, '#b8901f');
  return g;
}

function measureSpaced(ctx, text, tracking) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  return widths.reduce((a, w) => a + w, 0) + Math.max(0, chars.length - 1) * tracking;
}

function drawSpacedText(ctx, text, centerX, y, tracking = 4) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, w) => a + w, 0) + Math.max(0, chars.length - 1) * tracking;
  let cursor = centerX - total / 2;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((ch, i) => {
    ctx.fillText(ch, cursor, y);
    cursor += widths[i] + tracking;
  });
  ctx.textAlign = prevAlign;
  return total;
}

/** Ajusta el tamaño de fuente para que el texto con espaciado quepa en maxWidth. */
function fitFont(ctx, text, weight, family, maxWidth, startSize, tracking = 0) {
  let size = startSize;
  while (size > 6) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (measureSpaced(ctx, text, tracking) <= maxWidth) break;
    size -= 1;
  }
  return size;
}

function drawVerticalText(ctx, text, cx, cy, font, color, tracking = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-Math.PI / 2);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawSpacedText(ctx, text, 0, 0, tracking);
  ctx.restore();
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
}

function std(color, roughness = 0.5, metalness = 0, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function shadowed(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

/* ------------------------------------------------------------------ */
/* NAILEN — emblema, caja, tapa y polvo                                */
/* ------------------------------------------------------------------ */

/** Emblema ovalado negro con silueta femenina y letras NAILEN. */
function drawNailenEmblem(ctx, cx, cy, rx, ry, withText = true) {
  ctx.save();

  // Aro dorado exterior
  ctx.fillStyle = goldGradient(ctx, cx - rx, cy - ry, cx + rx, cy + ry);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Óvalo negro
  const inR = 0.93;
  ctx.fillStyle = '#0d0d0f';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * inR, ry * inR, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * inR, ry * inR, 0, 0, Math.PI * 2);
  ctx.clip();

  const s = ry;
  const cream = '#f6eedc';

  // Hombros y cuello
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 0.84 * s, 0.62 * s, 0.34 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 0.075 * s, cy + 0.1 * s, 0.15 * s, 0.4 * s);

  // Rostro
  ctx.beginPath();
  ctx.ellipse(cx + 0.02 * s, cy - 0.2 * s, 0.235 * s, 0.31 * s, 0.05, 0, Math.PI * 2);
  ctx.fill();

  // Cabello dorado fluyendo + moño
  ctx.strokeStyle = goldGradient(ctx, cx - s * 0.4, cy - s * 0.6, cx + s * 0.3, cy + s * 0.4);
  ctx.lineCap = 'round';
  ctx.lineWidth = 0.05 * s;
  ctx.beginPath();
  ctx.moveTo(cx + 0.22 * s, cy - 0.38 * s);
  ctx.bezierCurveTo(cx + 0.02 * s, cy - 0.66 * s, cx - 0.3 * s, cy - 0.5 * s, cx - 0.3 * s, cy - 0.12 * s);
  ctx.bezierCurveTo(cx - 0.3 * s, cy + 0.14 * s, cx - 0.4 * s, cy + 0.3 * s, cx - 0.5 * s, cy + 0.44 * s);
  ctx.stroke();
  ctx.lineWidth = 0.035 * s;
  ctx.beginPath();
  ctx.moveTo(cx + 0.1 * s, cy - 0.5 * s);
  ctx.bezierCurveTo(cx - 0.12 * s, cy - 0.58 * s, cx - 0.22 * s, cy - 0.3 * s, cx - 0.2 * s, cy + 0.02 * s);
  ctx.stroke();
  ctx.lineWidth = 0.05 * s;
  ctx.beginPath();
  ctx.arc(cx - 0.26 * s, cy - 0.5 * s, 0.1 * s, 0, Math.PI * 2);
  ctx.stroke();

  // Pestaña y labio sutiles (trazos negros sobre el rostro)
  ctx.strokeStyle = '#0d0d0f';
  ctx.lineWidth = 0.02 * s;
  ctx.beginPath();
  ctx.moveTo(cx + 0.06 * s, cy - 0.2 * s);
  ctx.quadraticCurveTo(cx + 0.14 * s, cy - 0.24 * s, cx + 0.21 * s, cy - 0.2 * s);
  ctx.stroke();
  ctx.fillStyle = '#0d0d0f';
  ctx.beginPath();
  ctx.ellipse(cx + 0.14 * s, cy - 0.02 * s, 0.05 * s, 0.018 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  if (withText) {
    // Banda inferior negra con "NAILEN" en dorado
    ctx.fillStyle = '#0d0d0f';
    ctx.fillRect(cx - rx, cy + 0.5 * s, rx * 2, s);
    ctx.fillStyle = goldGradient(ctx, cx - rx, cy + 0.5 * s, cx + rx, cy + s);
    ctx.fillRect(cx - rx, cy + 0.5 * s, rx * 2, Math.max(1.5, 0.014 * s));

    const maxW = rx * 1.25;
    const fontSize = fitFont(ctx, 'NAILEN', '700', FONT_SERIF, maxW, Math.round(0.22 * s), 0.05 * s);
    ctx.font = `700 ${fontSize}px ${FONT_SERIF}`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = goldGradient(ctx, cx - maxW / 2, cy, cx + maxW / 2, cy + s);
    drawSpacedText(ctx, 'NAILEN', cx, cy + 0.74 * s, 0.05 * s);
  }

  ctx.restore();
}

function drawNailenBoxFront(ctx, size) {
  ctx.fillStyle = '#f6eedc';
  ctx.fillRect(0, 0, size, size);

  const glow = ctx.createRadialGradient(256, 230, 20, 256, 240, 320);
  glow.addColorStop(0, 'rgba(255,253,246,0.95)');
  glow.addColorStop(1, 'rgba(236,224,196,0.35)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Marco dorado fino doble
  ctx.strokeStyle = goldGradient(ctx, 0, 0, size, size);
  ctx.lineWidth = 9;
  ctx.strokeRect(24, 24, size - 48, size - 48);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(42, 42, size - 84, size - 84);

  // Rombos en las esquinas
  ctx.fillStyle = goldGradient(ctx, 0, 0, size, size);
  [
    [42, 42],
    [size - 42, 42],
    [42, size - 42],
    [size - 42, size - 42],
  ].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x, y - 12);
    ctx.lineTo(x + 12, y);
    ctx.lineTo(x, y + 12);
    ctx.lineTo(x - 12, y);
    ctx.closePath();
    ctx.fill();
  });

  drawNailenEmblem(ctx, 256, 196, 112, 138, true);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2a2116';
  ctx.font = `700 52px ${FONT_SERIF}`;
  drawSpacedText(ctx, 'NAILEN', 256, 380, 14);

  ctx.fillStyle = goldGradient(ctx, 150, 0, 360, 0);
  ctx.fillRect(150, 414, 212, 3);

  ctx.fillStyle = '#6b5a36';
  ctx.font = `700 25px ${FONT_SANS}`;
  drawSpacedText(ctx, 'POLVO COMPACTO', 256, 448, 6);
}

function getNailenBoxFrontTexture() {
  return getCachedTexture('nailen:boxFront', (ctx, w) => drawNailenBoxFront(ctx, w));
}

function getNailenLidTexture() {
  return getCachedTexture('nailen:lid', (ctx, size) => {
    ctx.fillStyle = '#f6eedc';
    ctx.fillRect(0, 0, size, size);

    const sat = ctx.createRadialGradient(200, 180, 20, 256, 256, 280);
    sat.addColorStop(0, 'rgba(255,255,255,0.55)');
    sat.addColorStop(0.6, 'rgba(246,238,220,0)');
    sat.addColorStop(1, 'rgba(190,170,130,0.3)');
    ctx.fillStyle = sat;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = goldGradient(ctx, 0, 0, size, size);
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(256, 256, 236, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 212, 0, Math.PI * 2);
    ctx.stroke();

    drawNailenEmblem(ctx, 256, 256, 120, 150, true);
  });
}

function getNailenPowderTexture() {
  return getCachedTexture('nailen:powder', (ctx, size) => {
    const grad = ctx.createRadialGradient(220, 210, 20, 256, 256, 270);
    grad.addColorStop(0, '#edc9a6');
    grad.addColorStop(0.55, '#e0b28c');
    grad.addColorStop(1, '#c99872');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const rng = createSeededRng(5521);
    for (let i = 0; i < 1800; i++) {
      const x = rng() * size;
      const y = rng() * size;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,240,224,0.18)' : 'rgba(150,100,70,0.12)';
      ctx.beginPath();
      ctx.arc(x, y, 0.7 + rng() * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grabado circular del polvo prensado
    ctx.strokeStyle = 'rgba(140,96,64,0.28)';
    ctx.lineWidth = 3;
    [60, 120, 180].forEach((r) => {
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(255,244,230,0.3)';
    ctx.lineWidth = 2;
    [64, 124, 184].forEach((r) => {
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  });
}

function buildNailenMesh(mode) {
  const root = new THREE.Group();
  const isShelf = mode === 'shelf';

  const frontTex = getNailenBoxFrontTexture();
  const lidTex = getNailenLidTexture();
  const powderTex = getNailenPowderTexture();

  const creamMat = std(0xf6eedc, 0.42, 0.04);
  const goldMat = std(0xd4af37, 0.22, 0.88);
  const boxFrontMat = std(frontTex ? 0xffffff : 0xf6eedc, 0.4, 0.03, frontTex ? { map: frontTex } : {});
  const boxSideMat = std(0xefe4c8, 0.5, 0.03);
  const mirrorMat = std(0xf8fafc, 0.05, 0.95);
  const powderMat = std(powderTex ? 0xffffff : 0xe0b28c, 0.78, 0.02, powderTex ? { map: powderTex } : {});
  const lidFaceMat = std(lidTex ? 0xffffff : 0xf6eedc, 0.38, 0.04, lidTex ? { map: lidTex } : {});

  // Caja cuadrada color crema con marco dorado
  const box = shadowed(
    new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.036), [
      boxSideMat,
      boxSideMat,
      boxSideMat,
      boxSideMat,
      boxFrontMat,
      boxSideMat,
    ]),
  );
  box.position.set(isShelf ? -0.055 : -0.058, 0.065, isShelf ? -0.045 : -0.02);
  box.rotation.y = isShelf ? 0.16 : 0.08;
  root.add(box);

  // Estuche compacto circular
  const compact = new THREE.Group();
  compact.position.set(isShelf ? 0.05 : 0.062, 0, isShelf ? 0.05 : 0.025);
  compact.rotation.y = isShelf ? -0.2 : -0.1;
  root.add(compact);

  const base = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.058, 0.022, 36), creamMat));
  base.position.y = 0.011;
  compact.add(base);

  const goldBand = new THREE.Mesh(new THREE.CylinderGeometry(0.0605, 0.0585, 0.005, 36), goldMat);
  goldBand.position.y = 0.0065;
  compact.add(goldBand);

  const baseRim = new THREE.Mesh(new THREE.TorusGeometry(0.0595, 0.0028, 10, 40), goldMat);
  baseRim.rotation.x = Math.PI / 2;
  baseRim.position.y = 0.0225;
  compact.add(baseRim);

  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.008, 0.007), goldMat);
  clasp.position.set(0, 0.016, 0.06);
  compact.add(clasp);

  if (isShelf) {
    // Plato dorado + pastilla de polvo tono piel
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.003, 36), goldMat);
    tray.position.y = 0.0225;
    compact.add(tray);

    const pan = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.007, 36), powderMat));
    pan.position.y = 0.0258;
    compact.add(pan);

    // Bisagra y tapa abierta ~110° con espejo
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.028, 10), goldMat);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, 0.022, -0.058);
    compact.add(hinge);

    const pivot = new THREE.Group();
    pivot.position.set(0, 0.022, -0.058);
    pivot.rotation.x = -(110 * Math.PI) / 180;
    compact.add(pivot);

    const shell = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.06, 0.01, 36), creamMat));
    shell.position.set(0, 0.005, 0.058);
    pivot.add(shell);

    const shellRim = new THREE.Mesh(new THREE.TorusGeometry(0.0585, 0.0026, 10, 40), goldMat);
    shellRim.rotation.x = Math.PI / 2;
    shellRim.position.set(0, 0.0, 0.058);
    pivot.add(shellRim);

    // Cara exterior de la tapa con emblema (visible desde atrás)
    const outer = new THREE.Mesh(new THREE.CircleGeometry(0.056, 40), lidFaceMat);
    outer.rotation.set(-Math.PI / 2, 0, Math.PI);
    outer.position.set(0, 0.0102, 0.058);
    pivot.add(outer);

    // Espejo hacia el comprador
    const mirrorFrame = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.003, 10, 36), goldMat);
    mirrorFrame.rotation.x = Math.PI / 2;
    mirrorFrame.position.set(0, -0.0002, 0.058);
    pivot.add(mirrorFrame);

    const mirror = new THREE.Mesh(new THREE.CircleGeometry(0.0495, 36), mirrorMat);
    mirror.rotation.x = Math.PI / 2;
    mirror.position.set(0, -0.0001, 0.058);
    pivot.add(mirror);
  } else {
    // Estuche cerrado con el emblema en la tapa
    const lid = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.0585, 0.06, 0.014, 36), creamMat));
    lid.position.y = 0.03;
    compact.add(lid);

    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.0598, 0.0026, 10, 40), goldMat);
    seam.rotation.x = Math.PI / 2;
    seam.position.y = 0.0235;
    compact.add(seam);

    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.056, 40), lidFaceMat);
    cap.rotation.x = -Math.PI / 2;
    cap.position.y = 0.0372;
    compact.add(cap);
  }

  return root;
}

/* ------------------------------------------------------------------ */
/* VOGUE RESIST — etiqueta del frasco                                  */
/* ------------------------------------------------------------------ */

function getVogueResistLabelTexture() {
  return getCachedTexture('vogue_resist:label', (ctx, size) => {
    ctx.clearRect(0, 0, size, size);

    // Reflejo de vidrio esmerilado (zona transparente)
    const streak = ctx.createLinearGradient(0, 0, size, 0);
    streak.addColorStop(0, 'rgba(255,255,255,0.0)');
    streak.addColorStop(0.1, 'rgba(255,255,255,0.28)');
    streak.addColorStop(0.18, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = streak;
    ctx.fillRect(0, 0, size, size);

    // Tarjeta de la etiqueta
    ctx.save();
    roundRectPath(ctx, 40, 46, 432, 420, 22);
    ctx.fillStyle = 'rgba(251,247,239,0.96)';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = goldGradient(ctx, 40, 46, 472, 466);
    ctx.stroke();
    ctx.restore();

    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(212,175,55,0.7)';
    roundRectPath(ctx, 56, 62, 400, 388, 14);
    ctx.stroke();

    ctx.textBaseline = 'middle';

    // VOGUE
    ctx.fillStyle = '#111114';
    const vs = fitFont(ctx, 'VOGUE', '900', FONT_DIDONE, 350, 112, 10);
    ctx.font = `900 ${vs}px ${FONT_DIDONE}`;
    drawSpacedText(ctx, 'VOGUE', 256, 148, 10);

    ctx.fillStyle = goldGradient(ctx, 120, 0, 392, 0);
    ctx.fillRect(120, 206, 272, 4);

    // RESIST
    ctx.fillStyle = '#2b2b30';
    ctx.font = `800 54px ${FONT_SANS}`;
    drawSpacedText(ctx, 'RESIST', 256, 262, 12);

    // 30H
    ctx.font = `900 96px ${FONT_SANS}`;
    ctx.fillStyle = goldGradient(ctx, 150, 290, 360, 400);
    drawSpacedText(ctx, '30H', 256, 350, 6);

    ctx.fillStyle = '#5a4a38';
    ctx.font = `700 24px ${FONT_SANS}`;
    drawSpacedText(ctx, 'BASE LÍQUIDA', 256, 424, 7);
  });
}

function buildVogueBottle() {
  const bottle = new THREE.Group();
  const labelTex = getVogueResistLabelTexture();

  const frostMat = std(0xf2eadf, 0.62, 0.02, {
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  });
  const fluidMat = std(0xd8b08c, 0.3, 0.04);
  const goldMat = std(0xd4af37, 0.22, 0.88);
  const capMat = std(0x1c1c1e, 0.78, 0.1);

  // Fluido beige cálido interior
  const fluid = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.11, 0.036), fluidMat);
  fluid.position.y = 0.065;
  bottle.add(fluid);

  const fluidShoulder = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.012, 0.026), fluidMat);
  fluidShoulder.position.y = 0.126;
  bottle.add(fluidShoulder);

  // Cuerpo rectangular de vidrio esmerilado
  const body = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.13, 0.044), frostMat), true, false);
  body.position.y = 0.07;
  bottle.add(body);

  const shoulder = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.014, 0.034), frostMat), true, false);
  shoulder.position.y = 0.142;
  bottle.add(shoulder);

  const neck = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.014, 20), frostMat), true, false);
  neck.position.y = 0.156;
  bottle.add(neck);

  // Base de vidrio grueso
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.008, 0.046), std(0xe8dccb, 0.5, 0.02));
  foot.position.y = 0.004;
  bottle.add(foot);

  // Anillo dorado metálico en el cuello
  const ring = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.0175, 0.0175, 0.008, 24), goldMat));
  ring.position.y = 0.167;
  bottle.add(ring);

  // Tapa dosificadora negra mate
  const cap = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0165, 0.026, 24), capMat));
  cap.position.y = 0.184;
  bottle.add(cap);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.016, 12), capMat);
  stem.position.y = 0.205;
  bottle.add(stem);

  const head = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.009, 0.012), capMat));
  head.position.set(0.004, 0.217, 0);
  bottle.add(head);

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.012, 8), capMat);
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(0.02, 0.217, 0);
  bottle.add(nozzle);

  // Etiqueta frontal VOGUE / RESIST 30H
  const labelMat = std(labelTex ? 0xffffff : 0xfaf5ea, 0.4, 0.04, {
    ...(labelTex ? { map: labelTex } : {}),
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.066), labelMat);
  label.position.set(0, 0.07, 0.0225);
  bottle.add(label);

  return bottle;
}

function buildVogueResistMesh(mode) {
  const root = new THREE.Group();
  if (mode === 'shelf') {
    const back = buildVogueBottle();
    back.position.set(-0.062, 0, -0.03);
    back.rotation.y = 0.2;
    root.add(back);

    const front = buildVogueBottle();
    front.position.set(0.055, 0, 0.025);
    front.rotation.y = -0.12;
    root.add(front);
  } else {
    const single = buildVogueBottle();
    single.scale.setScalar(0.9);
    root.add(single);
  }
  return root;
}

/* ------------------------------------------------------------------ */
/* VOGUE COLORÍSSIMO — tubo transparente con labial líquido            */
/* ------------------------------------------------------------------ */

function getColorissimoShellTexture() {
  return getCachedTexture('vogue_colorissimo:shell', (ctx, size) => {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, 0, size, size);

    // Brillo vertical del cristal
    const gloss = ctx.createLinearGradient(310, 0, 380, 0);
    gloss.addColorStop(0, 'rgba(255,255,255,0)');
    gloss.addColorStop(0.5, 'rgba(255,255,255,0.34)');
    gloss.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gloss;
    ctx.fillRect(310, 0, 70, size);

    // Tipografía vertical blanca nítida
    ctx.save();
    ctx.shadowColor = 'rgba(70,0,20,0.45)';
    ctx.shadowBlur = 3;
    ctx.textBaseline = 'middle';

    const s1 = fitFont(ctx, 'VOGUE', '900', FONT_DIDONE, 330, 62, 8);
    drawVerticalText(ctx, 'VOGUE', 236, 256, `900 ${s1}px ${FONT_DIDONE}`, '#ffffff', 8);

    const s2 = fitFont(ctx, 'COLORÍSSIMO', '800', FONT_SANS, 420, 40, 5);
    drawVerticalText(ctx, 'COLORÍSSIMO', 292, 256, `800 ${s2}px ${FONT_SANS}`, '#ffffff', 5);
    ctx.restore();
  });
}

function getColorissimoLiquidTexture() {
  return getCachedTexture('vogue_colorissimo:liquid', (ctx, size) => {
    const g = ctx.createLinearGradient(0, 0, size, 0);
    g.addColorStop(0, '#8e1232');
    g.addColorStop(0.35, '#c9254d');
    g.addColorStop(0.55, '#b81d43');
    g.addColorStop(1, '#7c0f2b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  });
}

function buildColorissimoTube() {
  const tube = new THREE.Group();
  const shellTex = getColorissimoShellTexture();
  const liquidTex = getColorissimoLiquidTexture();

  const blackGloss = std(0x0c0c0e, 0.1, 0.4);
  const silverMat = std(0xd8d8de, 0.2, 0.9);

  // Base negra
  const base = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.0225, 0.0225, 0.01, 32), blackGloss));
  base.position.y = 0.005;
  tube.add(base);

  // Labial líquido rojo frambuesa
  const liquid = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.0192, 0.0192, 0.112, 32),
      std(liquidTex ? 0xffffff : 0xb81d43, 0.22, 0.06, liquidTex ? { map: liquidTex } : {}),
    ),
  );
  liquid.position.y = 0.066;
  liquid.rotation.y = Math.PI;
  tube.add(liquid);

  // Carcasa transparente con tipografía vertical
  const shell = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.0225, 0.0225, 0.124, 32, 1, true),
      std(0xffffff, 0.12, 0.05, {
        ...(shellTex ? { map: shellTex } : {}),
        transparent: true,
        depthWrite: false,
      }),
    ),
    false,
    false,
  );
  shell.position.y = 0.072;
  shell.rotation.y = Math.PI;
  tube.add(shell);

  // Collar plateado y tapa negra brillante
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.0245, 0.0245, 0.005, 32), silverMat);
  collar.position.y = 0.136;
  tube.add(collar);

  const cap = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.0238, 0.0245, 0.058, 32), blackGloss));
  cap.position.y = 0.1675;
  tube.add(cap);

  const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.0238, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), blackGloss);
  capTop.scale.set(1, 0.3, 1);
  capTop.position.y = 0.1965;
  tube.add(capTop);

  return tube;
}

function buildVogueColorissimoMesh(mode) {
  const root = new THREE.Group();
  if (mode === 'shelf') {
    const a = buildColorissimoTube();
    a.position.set(-0.06, 0, -0.04);
    root.add(a);

    const b = buildColorissimoTube();
    b.position.set(0.0, 0, -0.045);
    b.rotation.y = 0.15;
    root.add(b);

    // Tubo acostado al frente para lucir el labial líquido (texto hacia +z)
    const lyingWrap = new THREE.Group();
    const lying = buildColorissimoTube();
    lying.rotation.z = -Math.PI / 2;
    lying.position.set(-0.1, 0.0245, 0);
    lyingWrap.add(lying);
    lyingWrap.rotation.y = -0.18;
    lyingWrap.position.set(0.0, 0, 0.055);
    root.add(lyingWrap);
  } else {
    root.add(buildColorissimoTube());
  }
  return root;
}

/* ------------------------------------------------------------------ */
/* BARDOT LEGEND — tubo cónico negro y tapa fucsia                     */
/* ------------------------------------------------------------------ */

function getBardotBodyTexture() {
  return getCachedTexture('bardot_legend:body', (ctx, size) => {
    ctx.fillStyle = '#18181a';
    ctx.fillRect(0, 0, size, size);

    // Satinado mate sutil
    const rng = createSeededRng(8801);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.arc(rng() * size, rng() * size, 0.8 + rng() * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textBaseline = 'middle';
    const s1 = fitFont(ctx, 'BARDOT', '900', FONT_SANS, 380, 74, 8);
    drawVerticalText(ctx, 'BARDOT', 226, 256, `900 ${s1}px ${FONT_SANS}`, '#d81b7a', 8);

    const s2 = fitFont(ctx, 'LEGEND', '700', FONT_SANS, 330, 52, 8);
    drawVerticalText(ctx, 'LEGEND', 298, 256, `700 ${s2}px ${FONT_SANS}`, '#ffffff', 8);

    // Filete fucsia en el borde superior del cuerpo
    ctx.fillStyle = '#d81b7a';
    ctx.fillRect(0, 0, size, 10);
  });
}

function getBardotCapTexture() {
  return getCachedTexture('bardot_legend:cap', (ctx, size) => {
    const g = ctx.createLinearGradient(0, 0, size, 0);
    g.addColorStop(0, '#a8125a');
    g.addColorStop(0.38, '#ec2f94');
    g.addColorStop(0.55, '#d81b7a');
    g.addColorStop(1, '#8d0f4b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Franja de brillo vertical
    const gloss = ctx.createLinearGradient(150, 0, 210, 0);
    gloss.addColorStop(0, 'rgba(255,255,255,0)');
    gloss.addColorStop(0.5, 'rgba(255,255,255,0.35)');
    gloss.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gloss;
    ctx.fillRect(150, 0, 60, size);
  });
}

function buildBardotTube() {
  const tube = new THREE.Group();
  const bodyTex = getBardotBodyTexture();
  const capTex = getBardotCapTexture();

  const bodyMat = std(bodyTex ? 0xffffff : 0x18181a, 0.82, 0.08, bodyTex ? { map: bodyTex } : {});
  const capMat = std(capTex ? 0xffffff : 0xd81b7a, 0.2, 0.18, capTex ? { map: capTex } : {});
  const ringMat = std(0x0e0e10, 0.5, 0.4);

  // Cuerpo cónico negro mate
  const body = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.0205, 0.0245, 0.09, 36), bodyMat));
  body.position.y = 0.045;
  body.rotation.y = Math.PI;
  tube.add(body);

  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.0212, 0.0212, 0.004, 36), ringMat);
  ring.position.y = 0.092;
  tube.add(ring);

  // Tapa fucsia alargada
  const cap = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.0172, 0.0204, 0.118, 36), capMat));
  cap.position.y = 0.153;
  cap.rotation.y = Math.PI;
  tube.add(cap);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0172, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), capMat);
  tip.position.y = 0.212;
  tube.add(tip);

  return tube;
}

function buildBardotLegendMesh(mode) {
  const root = new THREE.Group();
  if (mode === 'shelf') {
    const a = buildBardotTube();
    a.position.set(-0.06, 0, -0.04);
    root.add(a);

    const b = buildBardotTube();
    b.position.set(0.0, 0, -0.045);
    b.rotation.y = 0.15;
    root.add(b);

    // Pestañina acostada al frente
    const lyingWrap = new THREE.Group();
    const lying = buildBardotTube();
    lying.rotation.z = -Math.PI / 2;
    lying.position.set(-0.114, 0.0245, 0);
    lyingWrap.add(lying);
    lyingWrap.rotation.y = -0.2;
    lyingWrap.position.set(0.0, 0, 0.055);
    root.add(lyingWrap);
  } else {
    root.add(buildBardotTube());
  }
  return root;
}

/* ------------------------------------------------------------------ */
/* ATENEA ATEMPORAL — estuche libro Art Déco con pastillas             */
/* ------------------------------------------------------------------ */

const ATENEA_CASE_W = 0.19;
const ATENEA_CASE_D = 0.13;
const ATENEA_ASPECT = ATENEA_CASE_W / ATENEA_CASE_D;

/** Prepara un canvas 512x512 que se estirará a una cara rectangular (compensa la proporción). */
function setupAspectCanvas(ctx, size) {
  ctx.save();
  ctx.scale(1, ATENEA_ASPECT);
  return { W: size, H: size / ATENEA_ASPECT };
}

function drawDecoSunburst(ctx, cx, cy, radius, rays, color, lineWidth) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  for (let i = 0; i <= rays; i++) {
    const a = Math.PI + (i / rays) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * radius * 0.28, cy + Math.sin(a) * radius * 0.28);
    ctx.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    ctx.stroke();
  }
  [0.28, 0.5, 0.74, 1].forEach((k) => {
    ctx.beginPath();
    ctx.arc(cx, cy, radius * k, Math.PI, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();
}

function drawDecoFrame(ctx, W, H, inset) {
  const gold = goldGradient(ctx, 0, 0, W, H);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 7;
  ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(inset + 14, inset + 14, W - (inset + 14) * 2, H - (inset + 14) * 2);

  // Esquinas escalonadas
  const step = 22;
  const corners = [
    [inset + 14, inset + 14, 1, 1],
    [W - inset - 14, inset + 14, -1, 1],
    [inset + 14, H - inset - 14, 1, -1],
    [W - inset - 14, H - inset - 14, -1, -1],
  ];
  ctx.lineWidth = 3;
  corners.forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * step * 2);
    ctx.lineTo(x + dx * step, y + dy * step * 2);
    ctx.lineTo(x + dx * step, y + dy * step);
    ctx.lineTo(x + dx * step * 2, y + dy * step);
    ctx.lineTo(x + dx * step * 2, y);
    ctx.stroke();
  });
}

function getAteneaCoverTexture() {
  return getCachedTexture('atenea:cover', (ctx, size) => {
    const { W, H } = setupAspectCanvas(ctx, size);

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#6e2438');
    bg.addColorStop(0.5, '#5c1d2e');
    bg.addColorStop(1, '#431322');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Textura de cuero sutil
    const rng = createSeededRng(3141);
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,220,200,0.035)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(rng() * W, rng() * H, 1.5, 1.5);
    }

    drawDecoFrame(ctx, W, H, 18);

    // Abanico Art Déco en la parte superior
    drawDecoSunburst(ctx, W / 2, H * 0.5, H * 0.34, 14, goldGradient(ctx, 0, 0, W, H), 3);

    // Rombos laterales
    ctx.fillStyle = goldGradient(ctx, 0, 0, W, H);
    [-1, 1].forEach((side) => {
      for (let i = 0; i < 3; i++) {
        const x = W / 2 + side * (W * 0.3 + i * 26);
        const y = H * 0.5 - 24 + i * 0;
        ctx.beginPath();
        ctx.moveTo(x, y - 12);
        ctx.lineTo(x + 8, y);
        ctx.lineTo(x, y + 12);
        ctx.lineTo(x - 8, y);
        ctx.closePath();
        ctx.fill();
      }
    });

    // Título
    ctx.textBaseline = 'middle';
    ctx.fillStyle = goldGradient(ctx, W * 0.2, H * 0.55, W * 0.8, H * 0.75);
    const ts = fitFont(ctx, 'ATENEA', '700', FONT_SERIF, W * 0.66, 92, 14);
    ctx.font = `700 ${ts}px ${FONT_SERIF}`;
    drawSpacedText(ctx, 'ATENEA', W / 2, H * 0.62, 14);

    ctx.fillRect(W * 0.28, H * 0.72, W * 0.44, 2.5);

    ctx.fillStyle = '#ecd9a1';
    const ss = fitFont(ctx, 'ATEMPORAL', '600', FONT_SERIF, W * 0.5, 34, 10);
    ctx.font = `600 ${ss}px ${FONT_SERIF}`;
    drawSpacedText(ctx, 'ATEMPORAL', W / 2, H * 0.8, 10);

    ctx.restore();
  });
}

function getAteneaInnerTexture() {
  return getCachedTexture('atenea:inner', (ctx, size) => {
    const { W, H } = setupAspectCanvas(ctx, size);

    ctx.fillStyle = '#4a1424';
    ctx.fillRect(0, 0, W, H);

    drawDecoFrame(ctx, W, H, 14);

    // Título pequeño
    ctx.textBaseline = 'middle';
    ctx.fillStyle = goldGradient(ctx, W * 0.2, 0, W * 0.8, 0);
    const ts = fitFont(ctx, 'ATENEA ATEMPORAL', '700', FONT_SERIF, W * 0.62, 34, 8);
    ctx.font = `700 ${ts}px ${FONT_SERIF}`;
    drawSpacedText(ctx, 'ATENEA ATEMPORAL', W / 2, H * 0.14, 8);

    // Espejo
    const mx = W * 0.14;
    const my = H * 0.24;
    const mw = W * 0.72;
    const mh = H * 0.62;
    const mirror = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
    mirror.addColorStop(0, '#f4f7fb');
    mirror.addColorStop(0.3, '#c3cbd6');
    mirror.addColorStop(0.5, '#ffffff');
    mirror.addColorStop(0.72, '#aab4c2');
    mirror.addColorStop(1, '#e5eaf1');
    ctx.fillStyle = mirror;
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = goldGradient(ctx, mx, my, mx + mw, my + mh);
    ctx.lineWidth = 6;
    ctx.strokeRect(mx, my, mw, mh);

    ctx.restore();
  });
}

function getAteneaTrayTexture() {
  return getCachedTexture('atenea:tray', (ctx, size) => {
    const { W, H } = setupAspectCanvas(ctx, size);
    ctx.fillStyle = '#3a1220';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(212,175,55,0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.restore();
  });
}

function getShimmerTexture() {
  return getCachedTexture('atenea:shimmer', (ctx, size) => {
    ctx.fillStyle = '#d9d9d9';
    ctx.fillRect(0, 0, size, size);

    const diag = ctx.createLinearGradient(0, 0, size, size);
    diag.addColorStop(0, 'rgba(255,255,255,0.65)');
    diag.addColorStop(0.45, 'rgba(255,255,255,0)');
    diag.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = diag;
    ctx.fillRect(0, 0, size, size);

    const rng = createSeededRng(2718);
    for (let i = 0; i < 1500; i++) {
      const v = rng();
      ctx.fillStyle = v > 0.6 ? `rgba(255,255,255,${0.2 + rng() * 0.5})` : `rgba(90,90,90,${0.08 + rng() * 0.12})`;
      ctx.beginPath();
      ctx.arc(rng() * size, rng() * size, 0.8 + rng() * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

const ATENEA_PAN_COLORS = [
  0xd9b25f, 0xe8a5a0, 0xb9783f, 0xc4614a,
  0xecd3a0, 0xd28f7c, 0xa8553a, 0xb4727c,
  0xc9983a, 0xf0b9b0, 0x8a4e36, 0xe6c36e,
];

function buildAteneaMesh(mode) {
  const root = new THREE.Group();
  const isShelf = mode === 'shelf';

  const coverTex = getAteneaCoverTexture();
  const innerTex = getAteneaInnerTexture();
  const trayTex = getAteneaTrayTexture();
  const shimmerTex = getShimmerTexture();

  const wineMat = std(0x5c1d2e, 0.62, 0.05);
  const goldMat = std(0xd4af37, 0.22, 0.88);
  const darkGold = std(0x8f6d1c, 0.35, 0.75);
  const coverMat = std(coverTex ? 0xffffff : 0x5c1d2e, 0.55, 0.06, coverTex ? { map: coverTex } : {});
  const innerMat = std(innerTex ? 0xffffff : 0x4a1424, 0.35, 0.08, innerTex ? { map: innerTex } : {});
  const trayMat = std(trayTex ? 0xffffff : 0x3a1220, 0.7, 0.04, trayTex ? { map: trayTex } : {});

  const W = ATENEA_CASE_W;
  const D = ATENEA_CASE_D;
  const trayH = 0.016;
  const leafT = 0.014;

  const group = new THREE.Group();
  if (isShelf) group.rotation.y = 0.12;
  root.add(group);

  // Bandeja inferior
  const tray = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W, trayH, D), wineMat));
  tray.position.y = trayH / 2;
  group.add(tray);

  // Panel interior oscuro de las sombras
  const insetPanel = new THREE.Mesh(new THREE.BoxGeometry(W - 0.014, 0.004, D - 0.014), trayMat);
  insetPanel.position.y = trayH + 0.002;
  group.add(insetPanel);

  // Pastillas cuadradas de sombra (3 filas x 4 columnas = 12)
  const cols = 4;
  const rows = 3;
  const pan = 0.031;
  const gap = 0.007;
  const gridW = cols * pan + (cols - 1) * gap;
  const gridD = rows * pan + (rows - 1) * gap;
  const startX = -gridW / 2 + pan / 2;
  const startZ = -gridD / 2 + pan / 2 + 0.002;
  let colorIdx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const colorHex = ATENEA_PAN_COLORS[colorIdx % ATENEA_PAN_COLORS.length];
      colorIdx += 1;
      const px = startX + c * (pan + gap);
      const pz = startZ + r * (pan + gap);

      const holder = new THREE.Mesh(new THREE.BoxGeometry(pan + 0.004, 0.003, pan + 0.004), darkGold);
      holder.position.set(px, trayH + 0.0045, pz);
      group.add(holder);

      const shadow = shadowed(
        new THREE.Mesh(
          new THREE.BoxGeometry(pan, 0.004, pan),
          std(colorHex, 0.3, 0.3, {
            ...(shimmerTex ? { map: shimmerTex } : {}),
            emissive: new THREE.Color(colorHex),
            emissiveIntensity: 0.06,
          }),
        ),
        false,
        true,
      );
      shadow.position.set(px, trayH + 0.0085, pz);
      group.add(shadow);
    }
  }

  // Bisagra dorada y broche frontal
  const hingeBar = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, W - 0.03, 12), goldMat);
  hingeBar.rotation.z = Math.PI / 2;
  hingeBar.position.set(0, trayH + leafT / 2, -D / 2);
  group.add(hingeBar);

  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, 0.005), goldMat);
  clasp.position.set(0, trayH * 0.6, D / 2 + 0.002);
  group.add(clasp);

  // Tapa articulada
  const pivot = new THREE.Group();
  pivot.position.set(0, trayH + leafT / 2, -D / 2);
  pivot.rotation.x = isShelf ? -(105 * Math.PI) / 180 : 0;
  group.add(pivot);

  const leaf = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W, leafT, D), wineMat));
  leaf.position.set(0, 0, D / 2);
  pivot.add(leaf);

  // Cara exterior (título Art Déco)
  const outerFace = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.004, D - 0.004), coverMat);
  outerFace.rotation.x = -Math.PI / 2;
  outerFace.position.set(0, leafT / 2 + 0.0004, D / 2);
  pivot.add(outerFace);

  // Cara interior con espejo
  const innerFace = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.004, D - 0.004), innerMat);
  innerFace.rotation.x = Math.PI / 2;
  innerFace.position.set(0, -leafT / 2 - 0.0004, D / 2);
  pivot.add(innerFace);

  // Filo dorado de la tapa
  const edge = new THREE.Mesh(new THREE.BoxGeometry(W + 0.002, 0.003, 0.003), goldMat);
  edge.position.set(0, 0, D);
  pivot.add(edge);

  return root;
}

/* ------------------------------------------------------------------ */
/* API pública de modelos 3D                                           */
/* ------------------------------------------------------------------ */

/**
 * Crea el modelo 3D procedural de un producto colombiano.
 *
 * @param {string} productId
 * @param {object} [options]
 * @param {'shelf'|'closed'} [options.mode='shelf']
 * @param {number} [options.scale=1]
 * @returns {THREE.Group|null} null si el id no es un producto colombiano.
 */
export function createColombianProductMesh(productId, { mode = 'shelf', scale = 1 } = {}) {
  let root = null;
  switch (productId) {
    case 'nailen_powder':
      root = buildNailenMesh(mode);
      break;
    case 'vogue_resist':
      root = buildVogueResistMesh(mode);
      break;
    case 'vogue_colorissimo':
      root = buildVogueColorissimoMesh(mode);
      break;
    case 'bardot_legend':
      root = buildBardotLegendMesh(mode);
      break;
    case 'atenea_palette':
      root = buildAteneaMesh(mode);
      break;
    default:
      return null;
  }

  root.name = `Colombian_${productId}`;
  root.userData.productId = productId;
  root.scale.setScalar(scale);
  return root;
}

/* ------------------------------------------------------------------ */
/* Miniaturas 2D                                                       */
/* ------------------------------------------------------------------ */

const THUMB_SIZE = 192;

function thumbBackground(ctx, s, tint) {
  const bg = ctx.createRadialGradient(s * 0.5, s * 0.55, 10, s * 0.5, s * 0.55, s * 0.62);
  bg.addColorStop(0, tint);
  bg.addColorStop(1, '#ffffff');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  ctx.fillStyle = 'rgba(70,30,45,0.16)';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.88, s * 0.34, s * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawNailenThumb(ctx, s) {
  thumbBackground(ctx, s, '#fff8e8');

  // Caja trasera
  ctx.save();
  ctx.translate(18, 22);
  ctx.fillStyle = '#e4d6b4';
  ctx.beginPath();
  ctx.moveTo(86, 4);
  ctx.lineTo(98, 11);
  ctx.lineTo(98, 108);
  ctx.lineTo(86, 102);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6eedc';
  ctx.fillRect(0, 0, 86, 102);
  ctx.strokeStyle = goldGradient(ctx, 0, 0, 86, 102);
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 82, 98);
  ctx.lineWidth = 1;
  ctx.strokeRect(7, 7, 72, 88);
  drawNailenEmblem(ctx, 43, 42, 24, 30, true);
  ctx.fillStyle = '#2a2116';
  ctx.font = `700 9px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawSpacedText(ctx, 'NAILEN', 43, 83, 2.5);
  ctx.restore();

  // Tapa abierta del estuche (con espejo)
  ctx.fillStyle = '#f6eedc';
  ctx.strokeStyle = goldGradient(ctx, 80, 60, 180, 120);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(130, 84, 38, 27, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const mg = ctx.createLinearGradient(100, 66, 160, 102);
  mg.addColorStop(0, '#f8fafc');
  mg.addColorStop(0.5, '#c4ccd8');
  mg.addColorStop(1, '#ffffff');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.ellipse(130, 84, 30, 20, -0.12, 0, Math.PI * 2);
  ctx.fill();

  // Base del estuche
  const cx = 120;
  const cy = 136;
  ctx.fillStyle = '#d9c9a2';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 7, 44, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6eedc';
  ctx.strokeStyle = goldGradient(ctx, cx - 44, cy - 26, cx + 44, cy + 26);
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 44, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = goldGradient(ctx, cx - 36, cy - 20, cx + 36, cy + 20);
  ctx.beginPath();
  ctx.ellipse(cx, cy - 1, 36, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  const pg = ctx.createRadialGradient(cx - 8, cy - 8, 3, cx, cy - 2, 32);
  pg.addColorStop(0, '#f1d3b4');
  pg.addColorStop(0.6, '#e0b28c');
  pg.addColorStop(1, '#c99872');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, 31, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,96,64,0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, 18, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawVogueResistThumb(ctx, s) {
  thumbBackground(ctx, s, '#fbf1e6');

  const bx = 62;
  const by = 62;
  const bw = 68;
  const bh = 102;

  // Cuerpo con fluido beige
  const fluid = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  fluid.addColorStop(0, '#c49a74');
  fluid.addColorStop(0.45, '#e2bf9f');
  fluid.addColorStop(1, '#c39870');
  ctx.fillStyle = fluid;
  roundRectPath(ctx, bx, by, bw, bh, 8);
  ctx.fill();

  // Hombros y cuello
  ctx.fillStyle = '#e6dccd';
  roundRectPath(ctx, bx + 12, by - 12, bw - 24, 16, 5);
  ctx.fill();
  ctx.fillStyle = '#efe7da';
  ctx.fillRect(86, 38, 20, 16);

  // Velo esmerilado
  ctx.fillStyle = 'rgba(255,255,255,0.32)';
  roundRectPath(ctx, bx, by, bw, bh, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,130,100,0.7)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, bx, by, bw, bh, 8);
  ctx.stroke();

  // Anillo dorado, tapa y dosificador negros
  ctx.fillStyle = goldGradient(ctx, 82, 30, 110, 38);
  ctx.fillRect(82, 30, 28, 9);
  ctx.fillStyle = '#1c1c1e';
  roundRectPath(ctx, 83, 12, 26, 19, 3);
  ctx.fill();
  ctx.fillRect(93, 5, 6, 8);
  roundRectPath(ctx, 88, 1, 30, 7, 3);
  ctx.fill();

  // Etiqueta
  ctx.fillStyle = '#fbf7ef';
  roundRectPath(ctx, bx + 7, by + 22, bw - 14, 56, 4);
  ctx.fill();
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, bx + 7, by + 22, bw - 14, 56, 4);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#111114';
  ctx.font = `900 17px ${FONT_DIDONE}`;
  drawSpacedText(ctx, 'VOGUE', 96, by + 38, 2);
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(bx + 14, by + 48, bw - 28, 1.5);
  ctx.fillStyle = '#2b2b30';
  ctx.font = `800 8px ${FONT_SANS}`;
  drawSpacedText(ctx, 'RESIST', 96, by + 57, 2.5);
  ctx.fillStyle = '#a07a1e';
  ctx.font = `900 15px ${FONT_SANS}`;
  drawSpacedText(ctx, '30H', 96, by + 69, 1.5);

  // Brillo
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(bx + 5, by + 6, 4, bh - 12);
}

function drawColorissimoThumb(ctx, s) {
  thumbBackground(ctx, s, '#fff0f3');

  ctx.save();
  ctx.translate(96, 100);
  ctx.rotate(-0.2);

  // Base y labial
  ctx.fillStyle = '#0c0c0e';
  roundRectPath(ctx, -19, 56, 38, 9, 3);
  ctx.fill();
  const liq = ctx.createLinearGradient(-16, 0, 16, 0);
  liq.addColorStop(0, '#8e1232');
  liq.addColorStop(0.4, '#cf2a52');
  liq.addColorStop(1, '#7c0f2b');
  ctx.fillStyle = liq;
  ctx.fillRect(-16, -26, 32, 84);

  // Carcasa transparente
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundRectPath(ctx, -19, -30, 38, 90, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, -19, -30, 38, 90, 5);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(7, -24, 4, 78);

  // Texto vertical
  ctx.save();
  ctx.translate(-3, 14);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 9px ${FONT_SANS}`;
  drawSpacedText(ctx, 'VOGUE COLORÍSSIMO', 0, 0, 1);
  ctx.restore();

  // Collar y tapa
  ctx.fillStyle = '#d8d8de';
  ctx.fillRect(-21, -34, 42, 5);
  const cap = ctx.createLinearGradient(-20, 0, 20, 0);
  cap.addColorStop(0, '#050506');
  cap.addColorStop(0.35, '#2a2a30');
  cap.addColorStop(1, '#050506');
  ctx.fillStyle = cap;
  roundRectPath(ctx, -20, -86, 40, 54, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(-12, -80, 4, 42);
  ctx.restore();
}

function drawBardotThumb(ctx, s) {
  thumbBackground(ctx, s, '#fff0f8');

  ctx.save();
  ctx.translate(96, 108);
  ctx.rotate(0.12);

  // Cuerpo cónico negro
  ctx.fillStyle = '#18181a';
  ctx.beginPath();
  ctx.moveTo(-17, 6);
  ctx.lineTo(17, 6);
  ctx.lineTo(23, 56);
  ctx.lineTo(-23, 56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(-12, 8, 4, 46);

  ctx.fillStyle = '#d81b7a';
  ctx.fillRect(-17, 6, 34, 4);

  // Tapa fucsia alargada
  const capG = ctx.createLinearGradient(-16, 0, 16, 0);
  capG.addColorStop(0, '#a8125a');
  capG.addColorStop(0.35, '#ee3a98');
  capG.addColorStop(1, '#8d0f4b');
  ctx.fillStyle = capG;
  ctx.beginPath();
  ctx.moveTo(-17, 4);
  ctx.lineTo(-15, -78);
  ctx.quadraticCurveTo(0, -94, 15, -78);
  ctx.lineTo(17, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.32)';
  ctx.fillRect(-9, -76, 4, 74);

  // Texto vertical
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(-6, 31);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#d81b7a';
  ctx.font = `900 11px ${FONT_SANS}`;
  drawSpacedText(ctx, 'BARDOT', 0, 0, 1.5);
  ctx.restore();
  ctx.save();
  ctx.translate(8, 31);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 8px ${FONT_SANS}`;
  drawSpacedText(ctx, 'LEGEND', 0, 0, 1.5);
  ctx.restore();

  ctx.restore();
}

function drawAteneaThumb(ctx, s) {
  thumbBackground(ctx, s, '#fff1ee');

  // Tapa abierta (fondo)
  ctx.fillStyle = '#4a1424';
  roundRectPath(ctx, 36, 14, 124, 78, 5);
  ctx.fill();
  ctx.strokeStyle = goldGradient(ctx, 36, 14, 160, 92);
  ctx.lineWidth = 3;
  roundRectPath(ctx, 36, 14, 124, 78, 5);
  ctx.stroke();
  ctx.lineWidth = 1;
  roundRectPath(ctx, 42, 20, 112, 66, 3);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = goldGradient(ctx, 60, 0, 140, 0);
  ctx.font = `700 7px ${FONT_SERIF}`;
  drawSpacedText(ctx, 'ATENEA ATEMPORAL', 98, 28, 1.5);

  const mg = ctx.createLinearGradient(52, 36, 144, 82);
  mg.addColorStop(0, '#f4f7fb');
  mg.addColorStop(0.4, '#b9c2cf');
  mg.addColorStop(0.55, '#ffffff');
  mg.addColorStop(1, '#d8dee8');
  ctx.fillStyle = mg;
  ctx.fillRect(52, 36, 92, 44);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 36, 92, 44);

  // Bandeja en perspectiva
  const tl = [38, 100];
  const tr = [158, 100];
  const bl = [22, 156];
  const br = [174, 156];
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const point = (u, v) => {
    const top = lerp(tl, tr, u);
    const bottom = lerp(bl, br, u);
    return lerp(top, bottom, v);
  };

  ctx.fillStyle = '#5c1d2e';
  ctx.beginPath();
  ctx.moveTo(tl[0] - 4, tl[1] - 3);
  ctx.lineTo(tr[0] + 4, tr[1] - 3);
  ctx.lineTo(br[0] + 4, br[1] + 8);
  ctx.lineTo(bl[0] - 4, bl[1] + 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = goldGradient(ctx, 22, 100, 174, 164);
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#3a1220';
  ctx.beginPath();
  ctx.moveTo(...tl);
  ctx.lineTo(...tr);
  ctx.lineTo(...br);
  ctx.lineTo(...bl);
  ctx.closePath();
  ctx.fill();

  const hexToCss = (n) => `#${n.toString(16).padStart(6, '0')}`;
  let idx = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const u0 = 0.05 + c * 0.235;
      const u1 = u0 + 0.2;
      const v0 = 0.08 + r * 0.31;
      const v1 = v0 + 0.26;
      const p0 = point(u0, v0);
      const p1 = point(u1, v0);
      const p2 = point(u1, v1);
      const p3 = point(u0, v1);
      const base = hexToCss(ATENEA_PAN_COLORS[idx % ATENEA_PAN_COLORS.length]);
      idx += 1;
      const g = ctx.createLinearGradient(p0[0], p0[1], p2[0], p2[1]);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.25, base);
      g.addColorStop(1, base);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(...p0);
      ctx.lineTo(...p1);
      ctx.lineTo(...p2);
      ctx.lineTo(...p3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8f6d1c';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Broche dorado frontal
  ctx.fillStyle = goldGradient(ctx, 88, 156, 108, 166);
  ctx.fillRect(88, 158, 20, 7);
}

const THUMB_DRAWERS = {
  nailen_powder: drawNailenThumb,
  vogue_resist: drawVogueResistThumb,
  vogue_colorissimo: drawColorissimoThumb,
  bardot_legend: drawBardotThumb,
  atenea_palette: drawAteneaThumb,
};

/**
 * Canvas 2D cacheado (192x192) con la ilustración del producto.
 * @returns {HTMLCanvasElement|null}
 */
export function getColombianProductThumbnailCanvas(productId) {
  const drawer = THUMB_DRAWERS[productId];
  if (!drawer) return null;
  return getCachedCanvas(`thumb:${productId}`, THUMB_SIZE, THUMB_SIZE, (ctx, w) => {
    drawer(ctx, w);
  });
}

/**
 * Miniatura (data URL PNG) cacheada para el catálogo de la tablet.
 * @returns {string} cadena vacía si el id no es colombiano o no hay DOM.
 */
export function getColombianProductThumbnail(productId) {
  if (THUMB_URL_CACHE.has(productId)) return THUMB_URL_CACHE.get(productId);
  const canvas = getColombianProductThumbnailCanvas(productId);
  if (!canvas) return '';
  const url = canvas.toDataURL('image/png');
  THUMB_URL_CACHE.set(productId, url);
  return url;
}

/**
 * Dibuja la miniatura del producto dentro de un contexto 2D (p. ej. etiquetas de cajas).
 * @returns {boolean} true si se dibujó.
 */
export function drawColombianProductIcon(ctx, productId, x, y, w, h) {
  const canvas = getColombianProductThumbnailCanvas(productId);
  if (!canvas) return false;
  const side = Math.min(w, h);
  ctx.drawImage(canvas, x + (w - side) / 2, y + (h - side) / 2, side, side);
  return true;
}
