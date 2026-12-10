import * as THREE from 'three';

const TEXTURE_CACHE = {
  boxFront: null,
  boxSide: null,
  compactLid: null,
  bakedPowder: null,
  thumbnailDataUrl: null,
};

function createSeededRng(seed = 4109) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function drawSpacedText(ctx, text, centerX, y, tracking = 4) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * tracking;

  let cursorX = centerX - totalWidth / 2;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cursorX, y);
    cursorX += widths[idx] + tracking;
  });
  ctx.textAlign = prevAlign;
  return totalWidth;
}

/**
 * Textura frontal 512x512 de la caja Terra Soul Samy (en caché).
 */
export function createBoxFrontTexture() {
  if (TEXTURE_CACHE.boxFront) return TEXTURE_CACHE.boxFront;
  if (typeof document === 'undefined') return null;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Fondo crema cálido con rayas verticales sutiles color arena/beige
  ctx.fillStyle = '#f5ebd6';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#e6d5b8';
  for (let x = 0; x < size; x += 32) {
    ctx.fillRect(x, 0, 14, size);
  }

  // Destello radial suave detrás del texto
  const glow = ctx.createRadialGradient(256, 266, 20, 256, 266, 224);
  glow.addColorStop(0, 'rgba(255, 252, 245, 0.88)');
  glow.addColorStop(0.55, 'rgba(245, 235, 214, 0.45)');
  glow.addColorStop(1, 'rgba(245, 235, 214, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Franja superior horizontal rosa terracota (#9e4756) + "01 ETHEREAL"
  ctx.fillStyle = '#9e4756';
  ctx.fillRect(0, 0, size, 58);
  ctx.fillStyle = '#7c323f';
  ctx.fillRect(0, 56, size, 3);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px "Segoe UI", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  drawSpacedText(ctx, '01 ETHEREAL', 256, 30, 5);

  // Marca "SAMY®" en tipografía sans-serif fina color café oscuro con espaciado amplio
  ctx.fillStyle = '#2b1e1c';
  ctx.font = '400 32px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  const samyWidth = drawSpacedText(ctx, 'SAMY', 250, 108, 12);
  ctx.font = '700 15px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('®', 250 + samyWidth / 2 + 4, 98);

  // Título central "TERRA" / "SOUL" en serif robusta burdeos (#8c2432) con extrusión 3D
  ctx.textAlign = 'center';
  ctx.font = '900 84px Georgia, "Times New Roman", serif';
  const drawExtrudedTitle = (word, y) => {
    const layers = [
      { dx: 6, dy: 6, color: '#3b0c14' },
      { dx: 4.5, dy: 4.5, color: '#4f121b' },
      { dx: 3, dy: 3, color: '#641723' },
      { dx: 1.5, dy: 1.5, color: '#781d2b' },
    ];
    layers.forEach((step) => {
      ctx.fillStyle = step.color;
      ctx.fillText(word, 256 + step.dx, y + step.dy);
    });
    ctx.fillStyle = '#8c2432';
    ctx.fillText(word, 256, y);
  };

  drawExtrudedTitle('TERRA', 208);
  ctx.font = '900 88px Georgia, "Times New Roman", serif';
  drawExtrudedTitle('SOUL', 298);

  // Subtítulos inferiores
  ctx.fillStyle = '#9e4756';
  ctx.font = '800 25px "Segoe UI", system-ui, sans-serif';
  drawSpacedText(ctx, 'BAKED BLUSHLIGHTER', 256, 384, 2.5);

  ctx.fillStyle = 'rgba(158, 71, 86, 0.45)';
  ctx.fillRect(146, 412, 220, 2);

  ctx.fillStyle = '#2b1e1c';
  ctx.font = '700 20px "Segoe UI", system-ui, sans-serif';
  drawSpacedText(ctx, 'RUBOR COMPACTO', 256, 442, 3.5);

  // Borde sutil de cartulina
  ctx.strokeStyle = 'rgba(158, 71, 86, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, size - 4, size - 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  TEXTURE_CACHE.boxFront = tex;
  return tex;
}

function createBoxSideTexture() {
  if (TEXTURE_CACHE.boxSide) return TEXTURE_CACHE.boxSide;
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f5ebd6';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#e6d5b8';
  for (let x = 0; x < size; x += 24) {
    ctx.fillRect(x, 0, 10, size);
  }

  ctx.fillStyle = '#9e4756';
  ctx.fillRect(0, 0, size, 29);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  TEXTURE_CACHE.boxSide = tex;
  return tex;
}

/**
 * Textura 512x512 de la tapa cerrada terracota/palo de rosa con marca SAMY® (en caché).
 */
export function createCompactLidTexture() {
  if (TEXTURE_CACHE.compactLid) return TEXTURE_CACHE.compactLid;
  if (typeof document === 'undefined') return null;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#9e4756';
  ctx.fillRect(0, 0, size, size);

  // Gradiente satinado suave
  const satin = ctx.createRadialGradient(210, 190, 28, 256, 256, 265);
  satin.addColorStop(0, 'rgba(229, 152, 166, 0.28)');
  satin.addColorStop(0.55, 'rgba(158, 71, 86, 0)');
  satin.addColorStop(1, 'rgba(92, 31, 43, 0.24)');
  ctx.fillStyle = satin;
  ctx.fillRect(0, 0, size, size);

  // Granulado satinado sutil y determinista
  const rng = createSeededRng(7319);
  for (let i = 0; i < 1400; i++) {
    const gx = rng() * size;
    const gy = rng() * size;
    const gr = 0.7 + rng() * 1.1;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 240, 244, 0.04)' : 'rgba(60, 16, 26, 0.045)';
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Aro interior delicado
  ctx.strokeStyle = 'rgba(243, 223, 211, 0.26)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  // Texto "SAMY®" centrado en crema/oro rosado claro (#f3dfd3)
  ctx.fillStyle = '#f3dfd3';
  ctx.font = '600 54px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  const w = drawSpacedText(ctx, 'SAMY', 248, 256, 15);
  ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('®', 248 + w / 2 + 6, 238);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  TEXTURE_CACHE.compactLid = tex;
  return tex;
}

/**
 * Textura 512x512 del polvo horneado nacarado (#f28da8 -> #d96684) con micro-destellos (en caché).
 */
export function createBakedPowderTexture() {
  if (TEXTURE_CACHE.bakedPowder) return TEXTURE_CACHE.bakedPowder;
  if (typeof document === 'undefined') return null;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Degradado radial rosa luminoso
  const grad = ctx.createRadialGradient(236, 224, 18, 256, 256, 256);
  grad.addColorStop(0, '#f8a8be');
  grad.addColorStop(0.28, '#f28da8');
  grad.addColorStop(0.72, '#e37492');
  grad.addColorStop(1, '#d96684');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Vetas sutiles de polvo horneado (baked blushlighter)
  const rng = createSeededRng(9127);
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 228, 238, 0.16)' : 'rgba(182, 68, 98, 0.12)';
    ctx.lineWidth = 8 + rng() * 14;
    const startX = 40 + rng() * 180;
    const startY = 60 + rng() * 380;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(
      180 + rng() * 160,
      90 + rng() * 320,
      300 + rng() * 180,
      60 + rng() * 380,
    );
    ctx.stroke();
  }

  // Cientos de micro-destellos nacarados blancos y dorados (#fff5f8, #ffd9e6)
  const sparkleColors = ['#fff5f8', '#ffd9e6', '#fffbeb', '#ffe4e6'];
  for (let i = 0; i < 560; i++) {
    const sx = rng() * size;
    const sy = rng() * size;
    const sr = 0.7 + rng() * 1.9;
    ctx.fillStyle = sparkleColors[i % sparkleColors.length];
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();

    // Algunos brillos en cruz de estrella para el efecto luminoso
    if (i % 19 === 0) {
      ctx.fillRect(sx - sr * 2.2, sy - 0.5, sr * 4.4, 1);
      ctx.fillRect(sx - 0.5, sy - sr * 2.2, 1, sr * 4.4);
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  TEXTURE_CACHE.bakedPowder = tex;
  return tex;
}

/**
 * Construye el set 3D del Rubor Compacto Terra Soul Samy (Baked Blushlighter).
 *
 * @param {object} [options]
 * @param {'shelf'|'closed'} [options.mode='shelf']
 * @param {number} [options.scale=1]
 */
export function createTerraSoulBlushMesh({ mode = 'shelf', scale = 1 } = {}) {
  const root = new THREE.Group();
  root.name = 'TerraSoulBlush';

  const boxFrontTex = createBoxFrontTexture();
  const boxSideTex = createBoxSideTexture();
  const lidTex = createCompactLidTexture();
  const powderTex = createBakedPowderTexture();

  const boxFrontMat = new THREE.MeshStandardMaterial({
    ...(boxFrontTex ? { map: boxFrontTex } : {}),
    color: boxFrontTex ? 0xffffff : 0xf5ebd6,
    roughness: 0.45,
    metalness: 0.04,
  });
  const boxSideMat = new THREE.MeshStandardMaterial({
    ...(boxSideTex ? { map: boxSideTex } : {}),
    color: boxSideTex ? 0xffffff : 0xe6d5b8,
    roughness: 0.55,
    metalness: 0.02,
  });
  const boxTopMat = new THREE.MeshStandardMaterial({
    color: 0x9e4756,
    roughness: 0.48,
    metalness: 0.05,
  });
  const boxBottomMat = new THREE.MeshStandardMaterial({
    color: 0xf5ebd6,
    roughness: 0.65,
  });

  const terracottaMat = new THREE.MeshStandardMaterial({
    color: 0x9e4756,
    roughness: 0.42,
    metalness: 0.08,
  });
  const lidTopMat = new THREE.MeshStandardMaterial({
    ...(lidTex ? { map: lidTex } : {}),
    color: lidTex ? 0xffffff : 0x9e4756,
    roughness: 0.44,
    metalness: 0.08,
  });
  const roseGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd89b7c,
    metalness: 0.85,
    roughness: 0.2,
  });
  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.95,
    roughness: 0.05,
  });
  const bakedPowderMat = new THREE.MeshStandardMaterial({
    ...(powderTex ? { map: powderTex } : {}),
    color: powderTex ? 0xffffff : 0xf28da8,
    roughness: 0.34,
    metalness: 0.08,
    emissive: new THREE.Color(0x4a1020),
    emissiveIntensity: 0.08,
  });

  // 1. Caja cuadrada trasera a la izquierda con textura TERRA SOUL SAMY
  const boxGeo = new THREE.BoxGeometry(0.145, 0.145, 0.048);
  const boxMesh = new THREE.Mesh(boxGeo, [
    boxSideMat,
    boxSideMat,
    boxTopMat,
    boxBottomMat,
    boxFrontMat,
    boxSideMat,
  ]);
  boxMesh.position.set(mode === 'shelf' ? -0.042 : -0.038, 0.0725, mode === 'shelf' ? -0.042 : -0.024);
  boxMesh.rotation.y = mode === 'shelf' ? 0.14 : 0.08;
  boxMesh.castShadow = true;
  boxMesh.receiveShadow = true;
  root.add(boxMesh);

  // 2. Estuche compacto redondo delantero a la derecha
  const compactGroup = new THREE.Group();
  compactGroup.position.set(mode === 'shelf' ? 0.045 : 0.046, 0, mode === 'shelf' ? 0.045 : 0.03);
  compactGroup.rotation.y = mode === 'shelf' ? -0.18 : -0.1;
  root.add(compactGroup);

  const baseMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.064, 0.06, 0.022, 28),
    terracottaMat,
  );
  baseMesh.position.y = 0.011;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  compactGroup.add(baseMesh);

  // Cierre frontal oro rosado
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.008, 0.008), roseGoldMat);
  clasp.position.set(0, 0.014, 0.063);
  compactGroup.add(clasp);

  if (mode === 'shelf') {
    // Anillo interior metálico oro rosado + plato contenedor
    const roseGoldTray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.059, 0.059, 0.004, 28),
      roseGoldMat,
    );
    roseGoldTray.position.y = 0.022;
    compactGroup.add(roseGoldTray);

    const roseGoldBezel = new THREE.Mesh(
      new THREE.TorusGeometry(0.056, 0.0055, 12, 32),
      roseGoldMat,
    );
    roseGoldBezel.rotation.x = Math.PI / 2;
    roseGoldBezel.position.y = 0.024;
    compactGroup.add(roseGoldBezel);

    // Cúpula abombada del rubor horneado rosa brillante
    const domeGeo = new THREE.SphereGeometry(0.049, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const powderDome = new THREE.Mesh(domeGeo, bakedPowderMat);
    powderDome.scale.set(1, 0.45, 1);
    powderDome.position.y = 0.021;
    powderDome.castShadow = true;
    compactGroup.add(powderDome);

    // Bisagra y tapa superior abierta a 110° con espejo circular interior
    const hingePin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.005, 0.028, 10),
      roseGoldMat,
    );
    hingePin.rotation.z = Math.PI / 2;
    hingePin.position.set(0, 0.022, -0.062);
    compactGroup.add(hingePin);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.022, -0.062);
    lidPivot.rotation.x = -(110 * Math.PI) / 180;
    compactGroup.add(lidPivot);

    const lidShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.064, 0.012, 28),
      [terracottaMat, lidTopMat, terracottaMat],
    );
    lidShell.position.set(0, 0.006, 0.062);
    lidShell.castShadow = true;
    lidPivot.add(lidShell);

    const lidInnerFrame = new THREE.Mesh(
      new THREE.TorusGeometry(0.053, 0.0035, 10, 28),
      roseGoldMat,
    );
    lidInnerFrame.rotation.x = Math.PI / 2;
    lidInnerFrame.position.set(0, 0.0, 0.062);
    lidPivot.add(lidInnerFrame);

    // Disco espejo circular mirando hacia el comprador
    const mirrorMesh = new THREE.Mesh(new THREE.CircleGeometry(0.051, 28), mirrorMat);
    mirrorMesh.rotation.x = Math.PI / 2;
    mirrorMesh.position.set(0, -0.0008, 0.062);
    lidPivot.add(mirrorMesh);
  } else {
    // Modo 'closed': estuche compacto cerrado con tapa SAMY® encima
    const seamRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0645, 0.0645, 0.004, 28),
      roseGoldMat,
    );
    seamRing.position.y = 0.022;
    compactGroup.add(seamRing);

    const closedLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.061, 0.064, 0.014, 28),
      terracottaMat,
    );
    closedLid.position.y = 0.03;
    closedLid.castShadow = true;
    compactGroup.add(closedLid);

    const closedLidCap = new THREE.Mesh(new THREE.CircleGeometry(0.059, 28), lidTopMat);
    closedLidCap.rotation.x = -Math.PI / 2;
    closedLidCap.position.y = 0.0376;
    compactGroup.add(closedLidCap);
  }

  root.scale.setScalar(scale);
  return root;
}

/**
 * Genera y cachea la miniatura 2D (160x160) para la tarjeta del catálogo en la tablet.
 */
export function getTerraSoulBlushThumbnailDataURL() {
  if (TEXTURE_CACHE.thumbnailDataUrl) return TEXTURE_CACHE.thumbnailDataUrl;
  if (typeof document === 'undefined') return '';

  const size = 160;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Fondo blanco limpio con halo rosado suave
  const bgGlow = ctx.createRadialGradient(80, 86, 12, 80, 86, 76);
  bgGlow.addColorStop(0, '#fff5f8');
  bgGlow.addColorStop(1, '#ffffff');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, size, size);

  // Sombra de contacto en piso
  ctx.fillStyle = 'rgba(131, 24, 67, 0.14)';
  ctx.beginPath();
  ctx.ellipse(82, 138, 60, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. Caja trasera rayada SAMY TERRA SOUL (izquierda)
  const bx = 16;
  const by = 18;
  const bw = 74;
  const bh = 96;

  // Costado 3D sutil de la caja
  ctx.fillStyle = '#d9c6a5';
  ctx.beginPath();
  ctx.moveTo(bx + bw, by + 3);
  ctx.lineTo(bx + bw + 12, by + 10);
  ctx.lineTo(bx + bw + 12, by + bh + 6);
  ctx.lineTo(bx + bw, by + bh);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7c323f';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Cara frontal crema rayada
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 4);
  ctx.clip();

  ctx.fillStyle = '#f5ebd6';
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = '#e6d5b8';
  for (let x = bx + 4; x < bx + bw; x += 9) {
    ctx.fillRect(x, by, 4, bh);
  }

  // Franja superior terracota
  ctx.fillStyle = '#9e4756';
  ctx.fillRect(bx, by, bw, 13);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 6.5px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('01 ETHEREAL', bx + bw / 2, by + 8.5);

  ctx.fillStyle = '#2b1e1c';
  ctx.font = '700 7.5px "Segoe UI", sans-serif';
  ctx.fillText('S A M Y ®', bx + bw / 2, by + 25);

  ctx.fillStyle = '#4f121b';
  ctx.font = '900 16px Georgia, serif';
  ctx.fillText('TERRA', bx + bw / 2 + 1.5, by + 48 + 1.5);
  ctx.fillText('SOUL', bx + bw / 2 + 1.5, by + 66 + 1.5);
  ctx.fillStyle = '#8c2432';
  ctx.fillText('TERRA', bx + bw / 2, by + 48);
  ctx.fillText('SOUL', bx + bw / 2, by + 66);

  ctx.fillStyle = '#9e4756';
  ctx.font = '800 5.6px "Segoe UI", sans-serif';
  ctx.fillText('BAKED BLUSHLIGHTER', bx + bw / 2, by + 81);
  ctx.fillStyle = '#2b1e1c';
  ctx.font = '700 5px "Segoe UI", sans-serif';
  ctx.fillText('RUBOR COMPACTO', bx + bw / 2, by + 90);
  ctx.restore();

  ctx.strokeStyle = '#7c323f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 4);
  ctx.stroke();

  // 2. Estuche compacto abierto adelante a la derecha
  // Tapa superior abierta con espejo
  ctx.save();
  ctx.translate(107, 68);
  ctx.rotate(-0.14);

  ctx.fillStyle = '#9e4756';
  ctx.strokeStyle = '#6e2532';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const mirrorGrad = ctx.createLinearGradient(-24, -18, 26, 18);
  mirrorGrad.addColorStop(0, '#f8fafc');
  mirrorGrad.addColorStop(0.45, '#cbd5e1');
  mirrorGrad.addColorStop(0.65, '#ffffff');
  mirrorGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = mirrorGrad;
  ctx.strokeStyle = '#d89b7c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 27, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Base terracota del estuche abierto
  const cx = 104;
  const cy = 113;

  ctx.fillStyle = '#7c323f';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 7, 38, 25, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#9e4756';
  ctx.strokeStyle = '#6e2532';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 38, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Borde oro rosado metálico
  const goldGrad = ctx.createLinearGradient(cx - 34, cy - 22, cx + 34, cy + 22);
  goldGrad.addColorStop(0, '#f3cbb4');
  goldGrad.addColorStop(0.5, '#d89b7c');
  goldGrad.addColorStop(1, '#a9684b');
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 1, 33, 21, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cúpula rubor horneado rosa luminoso
  const blushGrad = ctx.createRadialGradient(cx - 6, cy - 7, 3, cx, cy - 2, 29);
  blushGrad.addColorStop(0, '#ffc2d4');
  blushGrad.addColorStop(0.42, '#f28da8');
  blushGrad.addColorStop(1, '#d96684');
  ctx.fillStyle = blushGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, 28, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Micro-destellos en la miniatura
  const dots = [
    [-12, -6],
    [-4, -10],
    [6, -7],
    [14, -2],
    [-8, 3],
    [2, 2],
    [10, 5],
    [-16, 1],
  ];
  ctx.fillStyle = '#fff5f8';
  dots.forEach(([dx, dy], i) => {
    ctx.beginPath();
    ctx.arc(cx + dx, cy - 2 + dy, i % 2 === 0 ? 1.5 : 1.1, 0, Math.PI * 2);
    ctx.fill();
  });

  TEXTURE_CACHE.thumbnailDataUrl = canvas.toDataURL('image/png');
  return TEXTURE_CACHE.thumbnailDataUrl;
}
