import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const GRAPHICS_STORAGE_KEY = 'makeup_store_graphics_quality_v1';
const VALID_QUALITIES = new Set(['low', 'medium', 'high']);

const TEXTURE_CACHE = {
  tilePBR: null,
  woodPBR: null,
  wallpaper: null,
  contactShadow: null,
  lightGlow: null,
  cloudDome: null,
};

let SHARED_SHADOW_PLANE_GEO = null;

let activeEngine = null;
let activeSkyDome = null;
let currentQuality = 'medium';

function getStorage() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

export function isSoftwareWebGL() {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) return true;
    const ext = probe.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
    const gpu = String(probe.getParameter(param) || '');
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function getSavedGraphicsQuality() {
  const storage = getStorage();
  if (!storage) return 'medium';
  try {
    const raw = storage.getItem(GRAPHICS_STORAGE_KEY);
    return VALID_QUALITIES.has(raw) ? raw : 'medium';
  } catch {
    return 'medium';
  }
}

export function getGraphicsQuality() {
  return currentQuality;
}

export function setupEnhancedGraphics(renderer, scene) {
  const softwareGl = isSoftwareWebGL();

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  const envTexture = envTarget.texture;
  pmremGenerator.dispose();

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xf3e6dc, 1.1);
  hemiLight.position.set(0, 32, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffaf2, 1.25);
  sunLight.position.set(20, 36, 16);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 96;
  sunLight.shadow.camera.left = -28;
  sunLight.shadow.camera.right = 28;
  sunLight.shadow.camera.top = 28;
  sunLight.shadow.camera.bottom = -28;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const storeLights = [
    { pos: [14.6, 4.15, -2.2], intensity: 1.35, distance: 14 },
    { pos: [19.2, 4.15, 1.6], intensity: 1.45, distance: 15 },
    { pos: [22.2, 4.15, -2.6], intensity: 1.5, distance: 13 },
  ].map((cfg) => {
    const pt = new THREE.PointLight(0xfff4e0, cfg.intensity, cfg.distance, 1.6);
    pt.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    scene.add(pt);
    return pt;
  });

  activeEngine = {
    renderer,
    scene,
    envTexture,
    hemiLight,
    sunLight,
    storeLights,
    softwareGl,
  };

  const initialQuality = getSavedGraphicsQuality();
  setGraphicsQuality(initialQuality);

  return {
    get quality() {
      return currentQuality;
    },
    isSoftwareGl: softwareGl,
    setQuality: setGraphicsQuality,
    dispose: () => {
      envTarget.dispose();
      if (activeEngine && activeEngine.renderer === renderer) {
        activeEngine = null;
      }
    },
  };
}

const LIGHTING_PRESETS = {
  warm: {
    hemiSky: 0xffffff,
    hemiGround: 0xf3e6dc,
    sunColor: 0xfffaf2,
    pointColor: 0xfff4e0,
    mult: 1.0,
    exposureOffset: 0.0,
  },
  glamour: {
    hemiSky: 0xfff0f7,
    hemiGround: 0xf5d0e6,
    sunColor: 0xffe4f2,
    pointColor: 0xffb3d9,
    mult: 1.15,
    exposureOffset: 0.04,
  },
  bright: {
    hemiSky: 0xffffff,
    hemiGround: 0xf8fafc,
    sunColor: 0xffffff,
    pointColor: 0xf8fdff,
    mult: 1.25,
    exposureOffset: 0.08,
  },
};

let currentLightingPreset = 'warm';
let currentTimeMinutes = 510;
let lastLightingTimeMinutes = -999;

const SKY_DAY = new THREE.Color(0x69bfff);
const SKY_SUNSET = new THREE.Color(0xf4976c);
const SKY_NIGHT = new THREE.Color(0x131b36);

const DOME_TOP_DAY = new THREE.Color(0x4facfe);
const DOME_TOP_SUNSET = new THREE.Color(0x7c3aed);
const DOME_TOP_NIGHT = new THREE.Color(0x090f24);

const DOME_BOT_DAY = new THREE.Color(0xbce6ff);
const DOME_BOT_SUNSET = new THREE.Color(0xfda47e);
const DOME_BOT_NIGHT = new THREE.Color(0x1b2952);

const CLOUD_DAY = new THREE.Color(0xffffff);
const CLOUD_SUNSET = new THREE.Color(0xffd2be);
const CLOUD_NIGHT = new THREE.Color(0x4a5d8e);

const FOG_DAY = new THREE.Color(0xb8e4f9);
const FOG_SUNSET = new THREE.Color(0xf6b98e);
const FOG_NIGHT = new THREE.Color(0x1c274d);

const SUN_SUNSET = new THREE.Color(0xffa95e);
const SUN_NIGHT = new THREE.Color(0x6b82cf);

const HEMI_SKY_SUNSET = new THREE.Color(0xffd7b5);
const HEMI_SKY_NIGHT = new THREE.Color(0x4a5e99);

const HEMI_GROUND_SUNSET = new THREE.Color(0xb88976);
const HEMI_GROUND_NIGHT = new THREE.Color(0x232a42);

const SCRATCH_BASE_COLOR = new THREE.Color();
const SCRATCH_TARGET_COLOR = new THREE.Color();

function smoothstep01(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Calcula los factores de iluminación de día (08:30-16:30), atardecer (16:30-19:00) y noche (19:00-21:00).
 */
export function computeDayNightPalette(timeMinutes = 510) {
  const m = Math.max(510, Math.min(1260, Number(timeMinutes) || 510));
  const sunsetFactor = smoothstep01((m - 990) / (1140 - 990));
  const nightFactor = smoothstep01((m - 1140) / (1260 - 1140));

  const phase = m < 990 ? 'day' : m < 1140 ? 'sunset' : 'night';
  const sunIntensityMult = 1 - sunsetFactor * 0.24 - nightFactor * 0.46;
  const hemiIntensityMult = 1 - sunsetFactor * 0.14 - nightFactor * 0.36;
  const storeLightBoost = 1 + sunsetFactor * 0.22 + nightFactor * 0.42;
  const sunY = 36 - sunsetFactor * 16 - nightFactor * 6;
  const sunZ = 16 - sunsetFactor * 10 - nightFactor * 8;

  return {
    phase,
    sunsetFactor,
    nightFactor,
    sunIntensityMult,
    hemiIntensityMult,
    storeLightBoost,
    sunY,
    sunZ,
  };
}

export function getLightingPreset() {
  return currentLightingPreset;
}

function getCloudDomeTexture() {
  if (TEXTURE_CACHE.cloudDome) return TEXTURE_CACHE.cloudDome;
  if (typeof document === 'undefined') return null;

  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  const cloudClusters = [
    { x: 95, y: 155, s: 1.05 },
    { x: 245, y: 120, s: 0.85 },
    { x: 405, y: 170, s: 1.2 },
    { x: 565, y: 132, s: 0.92 },
    { x: 720, y: 162, s: 1.1 },
    { x: 895, y: 128, s: 0.96 },
    { x: 175, y: 215, s: 0.78 },
    { x: 645, y: 218, s: 0.82 },
    { x: 965, y: 205, s: 0.74 },
  ];

  cloudClusters.forEach((cluster) => {
    const { x, y, s } = cluster;
    const puffs = [
      { dx: -44 * s, dy: 8 * s, rx: 38 * s, ry: 22 * s, a: 0.76 },
      { dx: -14 * s, dy: -6 * s, rx: 46 * s, ry: 28 * s, a: 0.88 },
      { dx: 24 * s, dy: -2 * s, rx: 42 * s, ry: 25 * s, a: 0.84 },
      { dx: 52 * s, dy: 10 * s, rx: 32 * s, ry: 19 * s, a: 0.72 },
      { dx: 4 * s, dy: 14 * s, rx: 64 * s, ry: 18 * s, a: 0.78 },
    ];
    puffs.forEach((puff) => {
      const cx = (x + puff.dx + width) % width;
      const cy = y + puff.dy;
      const grad = ctx.createRadialGradient(cx, cy - puff.ry * 0.15, puff.rx * 0.12, cx, cy, puff.rx);
      grad.addColorStop(0, `rgba(255, 255, 255, ${puff.a})`);
      grad.addColorStop(0.62, `rgba(248, 252, 255, ${puff.a * 0.72})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, puff.rx, puff.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  TEXTURE_CACHE.cloudDome = tex;
  return tex;
}

/**
 * Crea la bóveda celeste procedural con degradado atmosférico y capa de nubes dinámicas.
 * @param {THREE.Scene} scene
 */
export function createSkyDome(scene) {
  const skyGroup = new THREE.Group();
  skyGroup.name = 'SkyDomeGroup';

  const skyGeo = new THREE.SphereGeometry(185, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uTopColor: { value: DOME_TOP_DAY.clone() },
      uBottomColor: { value: DOME_BOT_DAY.clone() },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uBottomColor;
      varying vec3 vWorldDir;
      void main() {
        float h = clamp(vWorldDir.y * 1.15 + 0.08, 0.0, 1.0);
        float curve = pow(h, 0.78);
        vec3 col = mix(uBottomColor, uTopColor, curve);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });

  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.renderOrder = -12;
  skyGroup.add(skyMesh);

  const cloudTex = getCloudDomeTexture();
  const cloudGeo = new THREE.SphereGeometry(176, 28, 16);
  const cloudMat = new THREE.MeshBasicMaterial({
    ...(cloudTex ? { map: cloudTex } : {}),
    color: CLOUD_DAY.clone(),
    transparent: true,
    opacity: 0.88,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });

  const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
  cloudMesh.renderOrder = -11;
  skyGroup.add(cloudMesh);

  if (scene && typeof scene.add === 'function') {
    scene.add(skyGroup);
  }

  activeSkyDome = {
    group: skyGroup,
    skyMesh,
    skyMat,
    cloudMesh,
    cloudMat,
  };

  updateSky(0, currentTimeMinutes);

  return {
    group: skyGroup,
    skyMesh,
    cloudMesh,
    update: (delta = 0, timeMinutes = currentTimeMinutes) => updateSky(delta, timeMinutes),
    dispose: () => {
      skyGeo.dispose();
      skyMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      if (activeSkyDome && activeSkyDome.group === skyGroup) {
        activeSkyDome = null;
      }
    },
  };
}

/**
 * Actualiza suavemente los colores del cielo y la rotación de las nubes según la hora del día.
 * Sin asignaciones de memoria por frame.
 */
export function updateSky(delta = 0, timeMinutes = currentTimeMinutes) {
  if (!activeSkyDome) return;
  const dt = Math.max(0, Math.min(Number(delta) || 0, 0.25));
  activeSkyDome.cloudMesh.rotation.y = (activeSkyDome.cloudMesh.rotation.y + dt * 0.009) % (Math.PI * 2);

  const cycle = computeDayNightPalette(timeMinutes);
  const { skyMat, cloudMat } = activeSkyDome;

  skyMat.uniforms.uTopColor.value.copy(DOME_TOP_DAY);
  if (cycle.sunsetFactor > 0) skyMat.uniforms.uTopColor.value.lerp(DOME_TOP_SUNSET, cycle.sunsetFactor);
  if (cycle.nightFactor > 0) skyMat.uniforms.uTopColor.value.lerp(DOME_TOP_NIGHT, cycle.nightFactor);

  skyMat.uniforms.uBottomColor.value.copy(DOME_BOT_DAY);
  if (cycle.sunsetFactor > 0) skyMat.uniforms.uBottomColor.value.lerp(DOME_BOT_SUNSET, cycle.sunsetFactor);
  if (cycle.nightFactor > 0) skyMat.uniforms.uBottomColor.value.lerp(DOME_BOT_NIGHT, cycle.nightFactor);

  cloudMat.color.copy(CLOUD_DAY);
  if (cycle.sunsetFactor > 0) cloudMat.color.lerp(CLOUD_SUNSET, cycle.sunsetFactor);
  if (cycle.nightFactor > 0) cloudMat.color.lerp(CLOUD_NIGHT, cycle.nightFactor);
  cloudMat.opacity = 0.88 - cycle.nightFactor * 0.44;
}

function getContactShadowTexture() {
  if (TEXTURE_CACHE.contactShadow) return TEXTURE_CACHE.contactShadow;
  if (typeof document === 'undefined') return null;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(10, 15, 28, 0.92)');
  grad.addColorStop(0.48, 'rgba(12, 18, 32, 0.56)');
  grad.addColorStop(0.82, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  TEXTURE_CACHE.contactShadow = tex;
  return tex;
}

/**
 * Crea un plano de sombra de contacto suave con textura radial reutilizable.
 * Funciona en todas las calidades gráficas (incluida 'low').
 */
export function createContactShadow(width = 1.0, depth = 1.0, opacity = 0.28) {
  if (!SHARED_SHADOW_PLANE_GEO) {
    SHARED_SHADOW_PLANE_GEO = new THREE.PlaneGeometry(1, 1);
  }
  const shadowTex = getContactShadowTexture();
  const mat = new THREE.MeshBasicMaterial({
    ...(shadowTex ? { map: shadowTex } : { color: 0x0f172a }),
    transparent: true,
    opacity: Math.max(0.04, Math.min(0.85, Number(opacity) || 0.28)),
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const mesh = new THREE.Mesh(SHARED_SHADOW_PLANE_GEO, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.scale.set(Math.max(0.2, width), Math.max(0.2, depth), 1);
  mesh.position.y = 0.008;
  mesh.renderOrder = 1;
  mesh.name = 'ContactShadow';
  return mesh;
}

function getLightGlowTexture() {
  if (TEXTURE_CACHE.lightGlow) return TEXTURE_CACHE.lightGlow;
  if (typeof document === 'undefined') return null;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.56)');
  grad.addColorStop(0.64, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  TEXTURE_CACHE.lightGlow = tex;
  return tex;
}

/**
 * Crea un sprite de halo luminoso aditivo ultra ligero (sin post-procesado).
 */
export function createLightGlowSprite(colorHex = 0xffebc2, size = 1.9, opacity = 0.55) {
  const glowTex = getLightGlowTexture();
  const mat = new THREE.SpriteMaterial({
    ...(glowTex ? { map: glowTex } : {}),
    color: colorHex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  sprite.userData.baseOpacity = opacity;
  sprite.renderOrder = 5;
  return sprite;
}

function applyLightingToEngine() {
  if (!activeEngine) return;
  const preset = LIGHTING_PRESETS[currentLightingPreset] || LIGHTING_PRESETS.warm;
  const { renderer, scene, hemiLight, sunLight, storeLights } = activeEngine;
  const cycle = computeDayNightPalette(currentTimeMinutes);

  if (scene.background && scene.background.isColor) {
    scene.background.copy(SKY_DAY);
    if (cycle.sunsetFactor > 0) scene.background.lerp(SKY_SUNSET, cycle.sunsetFactor);
    if (cycle.nightFactor > 0) scene.background.lerp(SKY_NIGHT, cycle.nightFactor);
  }
  if (scene.fog && scene.fog.color) {
    scene.fog.color.copy(FOG_DAY);
    if (cycle.sunsetFactor > 0) scene.fog.color.lerp(FOG_SUNSET, cycle.sunsetFactor);
    if (cycle.nightFactor > 0) scene.fog.color.lerp(FOG_NIGHT, cycle.nightFactor);
  }

  SCRATCH_BASE_COLOR.setHex(preset.hemiSky);
  if (cycle.sunsetFactor > 0) SCRATCH_BASE_COLOR.lerp(HEMI_SKY_SUNSET, cycle.sunsetFactor * 0.85);
  if (cycle.nightFactor > 0) SCRATCH_BASE_COLOR.lerp(HEMI_SKY_NIGHT, cycle.nightFactor * 0.9);
  hemiLight.color.copy(SCRATCH_BASE_COLOR);

  SCRATCH_TARGET_COLOR.setHex(preset.hemiGround);
  if (cycle.sunsetFactor > 0) SCRATCH_TARGET_COLOR.lerp(HEMI_GROUND_SUNSET, cycle.sunsetFactor * 0.8);
  if (cycle.nightFactor > 0) SCRATCH_TARGET_COLOR.lerp(HEMI_GROUND_NIGHT, cycle.nightFactor * 0.88);
  hemiLight.groundColor.copy(SCRATCH_TARGET_COLOR);

  SCRATCH_BASE_COLOR.setHex(preset.sunColor);
  if (cycle.sunsetFactor > 0) SCRATCH_BASE_COLOR.lerp(SUN_SUNSET, cycle.sunsetFactor * 0.9);
  if (cycle.nightFactor > 0) SCRATCH_BASE_COLOR.lerp(SUN_NIGHT, cycle.nightFactor * 0.92);
  sunLight.color.copy(SCRATCH_BASE_COLOR);
  sunLight.position.set(20, cycle.sunY, cycle.sunZ);

  const baseHemiInt = currentQuality === 'low' ? 1.18 : 1.1;
  const baseSunInt = currentQuality === 'low' ? 1.05 : currentQuality === 'high' ? 1.3 : 1.25;
  hemiLight.intensity = baseHemiInt * cycle.hemiIntensityMult;
  sunLight.intensity = baseSunInt * cycle.sunIntensityMult;

  const baseExposure = currentQuality === 'low' ? 1.08 : currentQuality === 'high' ? 1.15 : 1.12;
  renderer.toneMappingExposure =
    baseExposure + preset.exposureOffset - cycle.nightFactor * 0.08;

  storeLights.forEach((pt, idx) => {
    pt.color.setHex(preset.pointColor);
    const baseInt =
      currentQuality === 'low'
        ? 1.1
        : currentQuality === 'high'
          ? idx === 2
            ? 1.7
            : 1.5
          : idx === 2
            ? 1.5
            : 1.35;
    pt.intensity = baseInt * preset.mult * cycle.storeLightBoost;
  });

  if (activeSkyDome) {
    updateSky(0, currentTimeMinutes);
  }
}

export function updateDayNightLighting(timeMinutes = 510, force = false) {
  const m = Math.max(510, Math.min(1260, Number(timeMinutes) || 510));
  currentTimeMinutes = m;
  if (!force && Math.abs(m - lastLightingTimeMinutes) < 0.35) {
    return computeDayNightPalette(m);
  }
  lastLightingTimeMinutes = m;
  applyLightingToEngine();
  return computeDayNightPalette(m);
}

export function setLightingPreset(presetName = 'warm') {
  const normalized = LIGHTING_PRESETS[presetName] ? presetName : 'warm';
  currentLightingPreset = normalized;
  applyLightingToEngine();
  return normalized;
}

export function setGraphicsQuality(level = 'medium') {
  const normalized = VALID_QUALITIES.has(level) ? level : 'medium';
  currentQuality = normalized;

  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(GRAPHICS_STORAGE_KEY, normalized);
    } catch {
      // noop
    }
  }

  if (!activeEngine) return normalized;

  const { renderer, scene, envTexture, hemiLight, sunLight, storeLights, softwareGl } = activeEngine;
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

  if (normalized === 'low') {
    renderer.setPixelRatio(Math.min(dpr, 1));
    renderer.shadowMap.enabled = false;
    sunLight.castShadow = false;
    hemiLight.intensity = 1.18;
    sunLight.intensity = 1.05;
    scene.environment = null;
    storeLights.forEach((pt, idx) => {
      pt.visible = idx === 1;
    });
  } else if (normalized === 'high') {
    renderer.setPixelRatio(softwareGl ? 1 : Math.min(dpr, 2));
    renderer.shadowMap.enabled = !softwareGl;
    sunLight.castShadow = !softwareGl;
    if (!softwareGl && sunLight.shadow.mapSize.width !== 2048) {
      sunLight.shadow.mapSize.set(2048, 2048);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
    }
    hemiLight.intensity = 1.1;
    sunLight.intensity = 1.3;
    scene.environment = envTexture;
    storeLights.forEach((pt) => {
      pt.visible = true;
    });
  } else {
    renderer.setPixelRatio(softwareGl ? 1 : Math.min(dpr, 1.5));
    renderer.shadowMap.enabled = !softwareGl;
    sunLight.castShadow = !softwareGl;
    if (!softwareGl && sunLight.shadow.mapSize.width !== 1024) {
      sunLight.shadow.mapSize.set(1024, 1024);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
    }
    hemiLight.intensity = 1.1;
    sunLight.intensity = 1.25;
    scene.environment = envTexture;
    storeLights.forEach((pt) => {
      pt.visible = true;
    });
  }

  applyLightingToEngine();
  return normalized;
}

export function createTilePBRTextures() {
  if (TEXTURE_CACHE.tilePBR) return TEXTURE_CACHE.tilePBR;
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null, roughnessMap: null };
  }

  const size = 512;
  const grid = 4;
  const cell = size / grid;

  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  cCtx.fillStyle = '#94a3b8';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#242424';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e8e8e8';
  rCtx.fillRect(0, 0, size, size);

  for (let row = 0; row < grid; row++) {
    for (let col = 0; col < grid; col++) {
      const x = col * cell;
      const y = row * cell;
      const isPink = (row + col) % 2 === 0;
      const pad = 4;
      const tw = cell - pad * 2;

      const tileGrad = cCtx.createLinearGradient(x, y, x + cell, y + cell);
      if (isPink) {
        tileGrad.addColorStop(0, '#fde5ee');
        tileGrad.addColorStop(0.5, '#f7d5e2');
        tileGrad.addColorStop(1, '#ecc1d1');
      } else {
        tileGrad.addColorStop(0, '#ffffff');
        tileGrad.addColorStop(0.6, '#fcfdff');
        tileGrad.addColorStop(1, '#eef2f7');
      }
      cCtx.fillStyle = tileGrad;
      cCtx.fillRect(x + pad, y + pad, tw, tw);

      // Brillo biselado nítido en bordes superior/izquierdo
      cCtx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      cCtx.fillRect(x + pad, y + pad, tw, 3);
      cCtx.fillRect(x + pad, y + pad, 3, tw);
      cCtx.fillStyle = 'rgba(100, 116, 139, 0.16)';
      cCtx.fillRect(x + pad, y + pad + tw - 3, tw, 3);
      cCtx.fillRect(x + pad + tw - 3, y + pad, 3, tw);

      bCtx.fillStyle = '#a4a4a4';
      bCtx.fillRect(x + pad, y + pad, tw, tw);
      bCtx.fillStyle = '#f6f6f6';
      bCtx.fillRect(x + pad + 4, y + pad + 4, tw - 8, tw - 8);

      const rGrad = rCtx.createRadialGradient(
        x + cell / 2,
        y + cell / 2,
        10,
        x + cell / 2,
        y + cell / 2,
        cell * 0.68,
      );
      rGrad.addColorStop(0, '#1c1c1c');
      rGrad.addColorStop(0.82, '#343434');
      rGrad.addColorStop(1, '#787878');
      rCtx.fillStyle = rGrad;
      rCtx.fillRect(x + pad, y + pad, tw, tw);
    }
  }

  const configure = (canvas, isSrgb) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 8);
    tex.anisotropy = 8;
    return tex;
  };

  TEXTURE_CACHE.tilePBR = {
    map: configure(colorCanvas, true),
    bumpMap: configure(bumpCanvas, false),
    roughnessMap: configure(roughCanvas, false),
  };
  return TEXTURE_CACHE.tilePBR;
}

export function createWoodPBRTextures() {
  if (TEXTURE_CACHE.woodPBR) return TEXTURE_CACHE.woodPBR;
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null, roughnessMap: null };
  }

  const size = 512;
  const rows = 8;
  const plankH = size / rows;
  const plankPalette = ['#c9935b', '#be844d', '#d39f67', '#b67c46', '#cc965f'];

  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  cCtx.fillStyle = '#4e2f15';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#1e1e1e';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dcdcdc';
  rCtx.fillRect(0, 0, size, size);

  for (let r = 0; r < rows; r++) {
    const y = r * plankH;
    const offset = (r % 2) * (size * 0.35);
    const cols = 2;
    const plankW = size / cols;

    for (let c = -1; c <= cols; c++) {
      const x = c * plankW + offset;
      const baseColor = plankPalette[(r * 3 + c + 5) % plankPalette.length];

      cCtx.fillStyle = baseColor;
      cCtx.fillRect(x + 2, y + 2, plankW - 4, plankH - 4);
      cCtx.fillStyle = 'rgba(255, 240, 214, 0.14)';
      cCtx.fillRect(x + 2, y + 2, plankW - 4, 2);

      bCtx.fillStyle = '#cccccc';
      bCtx.fillRect(x + 2, y + 2, plankW - 4, plankH - 4);

      rCtx.fillStyle = '#383838';
      rCtx.fillRect(x + 2, y + 2, plankW - 4, plankH - 4);

      for (let g = 0; g < 9; g++) {
        const gy = y + 6 + g * ((plankH - 12) / 9);
        cCtx.strokeStyle = g % 2 === 0 ? 'rgba(92, 54, 24, 0.22)' : 'rgba(255, 224, 184, 0.18)';
        cCtx.lineWidth = 1.6;
        cCtx.beginPath();
        cCtx.moveTo(x + 3, gy);
        cCtx.bezierCurveTo(
          x + plankW * 0.33,
          gy + (g % 2 === 0 ? 3 : -3),
          x + plankW * 0.66,
          gy + (g % 2 === 0 ? -3 : 3),
          x + plankW - 3,
          gy,
        );
        cCtx.stroke();

        bCtx.strokeStyle = g % 2 === 0 ? '#9e9e9e' : '#e6e6e6';
        bCtx.lineWidth = 1.2;
        bCtx.beginPath();
        bCtx.moveTo(x + 3, gy);
        bCtx.lineTo(x + plankW - 3, gy);
        bCtx.stroke();
      }
    }
  }

  const configure = (canvas, isSrgb) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 6);
    tex.anisotropy = 8;
    return tex;
  };

  TEXTURE_CACHE.woodPBR = {
    map: configure(colorCanvas, true),
    bumpMap: configure(bumpCanvas, false),
    roughnessMap: configure(roughCanvas, false),
  };
  return TEXTURE_CACHE.woodPBR;
}

export function createWallpaperTexture() {
  if (TEXTURE_CACHE.wallpaper) return TEXTURE_CACHE.wallpaper;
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

  cCtx.fillStyle = '#fcf8fa';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#b0b0b0';
  bCtx.fillRect(0, 0, size, size);

  const step = 64;
  cCtx.strokeStyle = '#efe2ea';
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = '#e8e8e8';
  bCtx.lineWidth = 2;

  for (let y = 0; y <= size; y += step) {
    for (let x = 0; x <= size; x += step) {
      [cCtx, bCtx].forEach((ctx) => {
        ctx.beginPath();
        ctx.moveTo(x + step / 2, y);
        ctx.lineTo(x + step, y + step / 2);
        ctx.lineTo(x + step / 2, y + step);
        ctx.lineTo(x, y + step / 2);
        ctx.closePath();
        ctx.stroke();
      });

      cCtx.fillStyle = '#e7cfbe';
      cCtx.beginPath();
      cCtx.arc(x + step / 2, y, 2.5, 0, Math.PI * 2);
      cCtx.arc(x + step / 2, y + step / 2, 2, 0, Math.PI * 2);
      cCtx.fill();
    }
  }

  const configure = (canvas, isSrgb) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 3);
    tex.anisotropy = 4;
    return tex;
  };

  TEXTURE_CACHE.wallpaper = {
    map: configure(colorCanvas, true),
    bumpMap: configure(bumpCanvas, false),
  };
  return TEXTURE_CACHE.wallpaper;
}
