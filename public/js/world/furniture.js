import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createTerraSoulBlushMesh } from './terraSoulBlush.js';
import {
  COLOMBIAN_PRODUCT_DEFS,
  createColombianProductMesh,
  drawColombianProductIcon,
  isColombianProduct,
} from './colombianBrands.js';
import {
  GameState,
  evaluatePriceFairness,
  addMoney,
  addDecorScore,
  removePlacedItem,
  formatMoney,
} from '../core/state.js';

const PRODUCT_DISPLAY_CONFIG = {
  blush: { name: 'Rubor Terra Soul', color: '#9e4756', dark: '#8c2432', hex: 0x9e4756 },
  eyeliner: { name: 'Delineador de ojos 1', color: '#334155', dark: '#0f172a', hex: 0x1e293b },
  comb: { name: 'Peine portátil', color: '#c084fc', dark: '#7e22ce', hex: 0xc084fc },
  lipbalm: { name: 'Bálsamo labial 1', color: '#fb7185', dark: '#e11d48', hex: 0xfb7185 },
  spray: { name: 'Spray hidratante', color: '#38bdf8', dark: '#0284c7', hex: 0x38bdf8 },
  lashes: { name: 'Pestañas 1', color: '#fb923c', dark: '#ea580c', hex: 0xf97316 },
  sk_essence: { name: 'Esencia Facial SK', color: '#ef4444', dark: '#991b1b', hex: 0xdc2626 },
  sk_cream: { name: 'Crema Facial SK', color: '#f87171', dark: '#b91c1c', hex: 0xef4444 },
  luxury_serum: { name: 'Sérum Dorado Luxury', color: '#f59e0b', dark: '#b45309', hex: 0xd97706 },
  gold_eye_cream: { name: 'Contorno de Ojos Oro', color: '#fbbf24', dark: '#92400e', hex: 0xeab308 },
  herbal_lotion: { name: 'Loción Botánica Verde', color: '#22c55e', dark: '#15803d', hex: 0x16a34a },
  botanical_mist: { name: 'Bruma Botánica', color: '#34d399', dark: '#047857', hex: 0x10b981 },
  foundation: { name: 'Base Líquida Pro', color: '#d6a57c', dark: '#92400e', hex: 0xd6a57c },
  eyeshadow_pro: { name: 'Paleta de Sombras Pro', color: '#ec4899', dark: '#831843', hex: 0xdb2777 },
  perfume_floral: { name: 'Perfume Floral Chic', color: '#f472b6', dark: '#be185d', hex: 0xf472b6 },
  concealer: { name: 'Corrector HD', color: '#fde68a', dark: '#a16207', hex: 0xfde68a },
  mascara_vol: { name: 'Máscara Volumen', color: '#be185d', dark: '#500724', hex: 0x9d174d },
  setting_powder: { name: 'Polvo Fijador', color: '#fbcfe8', dark: '#9d174d', hex: 0xfbcfe8 },
  brush_set: { name: 'Set de Brochas Glam', color: '#f9a8d4', dark: '#9d174d', hex: 0xf472b6 },
  liquid_highlighter: { name: 'Iluminador Glow', color: '#fcd34d', dark: '#b45309', hex: 0xfcd34d },
  led_mirror: { name: 'Espejo LED Portátil', color: '#e0f2fe', dark: '#0284c7', hex: 0xbae6fd },
  vip_perfume: { name: 'Perfume VIP Royal', color: '#a855f7', dark: '#581c87', hex: 0x9333ea },
  ...Object.fromEntries(
    Object.values(COLOMBIAN_PRODUCT_DEFS).map((def) => [
      def.id,
      { name: def.name, color: def.color, dark: def.dark, hex: def.hex },
    ]),
  ),
};

const SHELF_CAPACITY = 24;
const SUPER_SHELF_CAPACITY = 32;

export const FURNITURE_SPECS = {
  shelf_basic: {
    type: 'shelf_basic',
    label: 'Estante_1',
    category: 'shelf',
    footprintX: 0.78,
    footprintZ: 2.44,
    capacity: SHELF_CAPACITY,
    priceMultiplier: 1.0,
    hasCollider: true,
    decorPoints: 4,
  },
  shelf_super: {
    type: 'shelf_super',
    label: 'Estante Súper',
    category: 'shelf',
    footprintX: 0.86,
    footprintZ: 2.86,
    capacity: SUPER_SHELF_CAPACITY,
    priceMultiplier: 1.35,
    hasCollider: true,
    decorPoints: 10,
  },
  self_checkout: {
    type: 'self_checkout',
    label: 'Auto-caja',
    category: 'machine',
    footprintX: 0.82,
    footprintZ: 0.76,
    hasCollider: true,
    decorPoints: 8,
  },
  aesthetic_device: {
    type: 'aesthetic_device',
    label: 'Dispositivos estéticos',
    category: 'machine',
    footprintX: 0.96,
    footprintZ: 0.96,
    hasCollider: true,
    decorPoints: 12,
  },
  health_pod: {
    type: 'health_pod',
    label: 'Cápsula de salud',
    category: 'machine',
    footprintX: 1.4,
    footprintZ: 1.08,
    hasCollider: true,
    decorPoints: 12,
  },
  beauty_vending: {
    type: 'beauty_vending',
    label: 'Tienda de belleza',
    category: 'machine',
    footprintX: 1.24,
    footprintZ: 0.84,
    hasCollider: true,
    decorPoints: 15,
  },
  glass_showcase: {
    type: 'glass_showcase',
    label: 'Vitrina de cristal',
    category: 'prop',
    footprintX: 0.98,
    footprintZ: 1.54,
    hasCollider: true,
    decorPoints: 12,
  },
  vanity_mirror: {
    type: 'vanity_mirror',
    label: 'Espejo Hollywood LED',
    category: 'prop',
    footprintX: 0.72,
    footprintZ: 1.38,
    hasCollider: true,
    decorPoints: 14,
  },
  plant_pot: {
    type: 'plant_pot',
    label: 'Planta decorativa',
    category: 'prop',
    footprintX: 0.64,
    footprintZ: 0.64,
    hasCollider: true,
    decorPoints: 8,
  },
  waiting_chair: {
    type: 'waiting_chair',
    label: 'Silla de espera',
    category: 'prop',
    footprintX: 0.72,
    footprintZ: 0.72,
    hasCollider: true,
    decorPoints: 6,
  },
  side_table: {
    type: 'side_table',
    label: 'Mesa de exhibición',
    category: 'prop',
    footprintX: 0.84,
    footprintZ: 0.84,
    hasCollider: true,
    decorPoints: 7,
  },
  decor_rug: {
    type: 'decor_rug',
    label: 'Alfombra glamour',
    category: 'rug',
    footprintX: 2.1,
    footprintZ: 2.6,
    hasCollider: false,
    decorPoints: 9,
    cost: 220,
  },
  // --- Catálogo ampliado de Decoraciones (9 categorías) ---
  decor_pendant_gold: {
    type: 'decor_pendant_gold',
    label: 'Lámpara Aro Dorado LED',
    category: 'prop',
    footprintX: 0.72,
    footprintZ: 0.72,
    hasCollider: false,
    decorPoints: 10,
    cost: 220,
  },
  decor_ring_light: {
    type: 'decor_ring_light',
    label: 'Ring Light con Trípode Selfie',
    category: 'prop',
    footprintX: 0.68,
    footprintZ: 0.68,
    hasCollider: true,
    decorPoints: 14,
    cost: 280,
  },
  decor_neon_glow: {
    type: 'decor_neon_glow',
    label: 'Letrero Neón "GLOW UP"',
    category: 'prop',
    footprintX: 0.36,
    footprintZ: 1.38,
    hasCollider: true,
    decorPoints: 18,
    cost: 350,
  },
  decor_crystal_lamp: {
    type: 'decor_crystal_lamp',
    label: 'Plafón Cristal Glam',
    category: 'prop',
    footprintX: 0.68,
    footprintZ: 0.68,
    hasCollider: false,
    decorPoints: 8,
    cost: 190,
  },
  decor_hollywood_vanity: {
    type: 'decor_hollywood_vanity',
    label: 'Tocador Hollywood LED',
    category: 'prop',
    footprintX: 0.78,
    footprintZ: 1.44,
    hasCollider: true,
    decorPoints: 25,
    cost: 600,
  },
  decor_glass_showcase: {
    type: 'decor_glass_showcase',
    label: 'Vitrina Cristal y Oro',
    category: 'prop',
    footprintX: 0.98,
    footprintZ: 1.54,
    hasCollider: true,
    decorPoints: 20,
    cost: 450,
  },
  decor_perfume_island: {
    type: 'decor_perfume_island',
    label: 'Isla Probador de Perfumes',
    category: 'prop',
    footprintX: 1.18,
    footprintZ: 1.18,
    hasCollider: true,
    decorPoints: 22,
    cost: 520,
  },
  decor_floating_console: {
    type: 'decor_floating_console',
    label: 'Consola Boutique Rosa/Oro',
    category: 'prop',
    footprintX: 0.62,
    footprintZ: 1.42,
    hasCollider: true,
    decorPoints: 16,
    cost: 380,
  },
  decor_monstera: {
    type: 'decor_monstera',
    label: 'Maceta Alta Monstera',
    category: 'prop',
    footprintX: 0.66,
    footprintZ: 0.66,
    hasCollider: true,
    decorPoints: 9,
    cost: 140,
  },
  decor_rose_planter: {
    type: 'decor_rose_planter',
    label: 'Jardinera Rosas Pastel',
    category: 'prop',
    footprintX: 0.62,
    footprintZ: 1.24,
    hasCollider: true,
    decorPoints: 12,
    cost: 180,
  },
  decor_cherry_blossom: {
    type: 'decor_cherry_blossom',
    label: 'Árbol de Cerezo Dorado',
    category: 'prop',
    footprintX: 0.88,
    footprintZ: 0.88,
    hasCollider: true,
    decorPoints: 18,
    cost: 320,
  },
  decor_cactus_white: {
    type: 'decor_cactus_white',
    label: 'Cactus Cerámico Blanco',
    category: 'prop',
    footprintX: 0.56,
    footprintZ: 0.56,
    hasCollider: true,
    decorPoints: 6,
    cost: 95,
  },
  decor_boucle_chair: {
    type: 'decor_boucle_chair',
    label: 'Sillón Curvo Bouclé Blanco',
    category: 'prop',
    footprintX: 0.82,
    footprintZ: 0.82,
    hasCollider: true,
    decorPoints: 10,
    cost: 180,
  },
  decor_velvet_sofa: {
    type: 'decor_velvet_sofa',
    label: 'Sofá Loveseat Terciopelo',
    category: 'prop',
    footprintX: 0.86,
    footprintZ: 1.56,
    hasCollider: true,
    decorPoints: 20,
    cost: 360,
  },
  decor_gold_pouf: {
    type: 'decor_gold_pouf',
    label: 'Puf Redondo Rosa/Oro',
    category: 'prop',
    footprintX: 0.62,
    footprintZ: 0.62,
    hasCollider: true,
    decorPoints: 8,
    cost: 130,
  },
  decor_makeup_stool: {
    type: 'decor_makeup_stool',
    label: 'Taburete Giratorio Maquillaje',
    category: 'prop',
    footprintX: 0.58,
    footprintZ: 0.58,
    hasCollider: true,
    decorPoints: 9,
    cost: 160,
  },
  decor_marble_table: {
    type: 'decor_marble_table',
    label: 'Mesa Auxiliar Mármol y Oro',
    category: 'prop',
    footprintX: 0.78,
    footprintZ: 0.78,
    hasCollider: true,
    decorPoints: 11,
    cost: 200,
  },
  decor_light_pedestal: {
    type: 'decor_light_pedestal',
    label: 'Pedestal Exhibidor con Luz',
    category: 'prop',
    footprintX: 0.72,
    footprintZ: 0.72,
    hasCollider: true,
    decorPoints: 14,
    cost: 240,
  },
  decor_gold_cart: {
    type: 'decor_gold_cart',
    label: 'Carrito Cosmético Dorado',
    category: 'prop',
    footprintX: 0.64,
    footprintZ: 0.96,
    hasCollider: true,
    decorPoints: 16,
    cost: 290,
  },
  decor_acrylic_table: {
    type: 'decor_acrylic_table',
    label: 'Mesa Baja Acrílica',
    category: 'prop',
    footprintX: 0.76,
    footprintZ: 1.14,
    hasCollider: true,
    decorPoints: 9,
    cost: 175,
  },
  decor_selfie_mirror: {
    type: 'decor_selfie_mirror',
    label: 'Espejo Arco Dorado',
    category: 'prop',
    footprintX: 0.56,
    footprintZ: 0.92,
    hasCollider: true,
    decorPoints: 19,
    cost: 340,
  },
  decor_art_triptych: {
    type: 'decor_art_triptych',
    label: 'Tríptico Cuadros Fashion',
    category: 'prop',
    footprintX: 0.34,
    footprintZ: 1.56,
    hasCollider: true,
    decorPoints: 12,
    cost: 210,
  },
  decor_flower_arch: {
    type: 'decor_flower_arch',
    label: 'Arco de Flores Pastel',
    category: 'prop',
    footprintX: 0.62,
    footprintZ: 2.15,
    hasCollider: false,
    decorPoints: 24,
    cost: 420,
  },
  decor_led_curtain: {
    type: 'decor_led_curtain',
    label: 'Cortina Luces LED Escaparate',
    category: 'prop',
    footprintX: 0.32,
    footprintZ: 2.0,
    hasCollider: false,
    decorPoints: 15,
    cost: 260,
  },
  decor_fluffy_rug: {
    type: 'decor_fluffy_rug',
    label: 'Alfombra Redonda Peluda Rosa',
    category: 'rug',
    footprintX: 1.95,
    footprintZ: 1.95,
    hasCollider: false,
    decorPoints: 10,
    cost: 180,
  },
  decor_vip_carpet: {
    type: 'decor_vip_carpet',
    label: 'Alfombra VIP Pasarela',
    category: 'rug',
    footprintX: 1.6,
    footprintZ: 3.1,
    hasCollider: false,
    decorPoints: 14,
    cost: 260,
  },
  decor_velvet_stanchion: {
    type: 'decor_velvet_stanchion',
    label: 'Separadores Terciopelo VIP',
    category: 'prop',
    footprintX: 0.42,
    footprintZ: 1.52,
    hasCollider: true,
    decorPoints: 12,
    cost: 220,
  },
  decor_boutique_bags: {
    type: 'decor_boutique_bags',
    label: 'Set Bolsas Boutique',
    category: 'prop',
    footprintX: 0.66,
    footprintZ: 0.84,
    hasCollider: true,
    decorPoints: 9,
    cost: 150,
  },
};

export const STORE_PLACEMENT_BOUNDS = {
  minX: 11.75,
  maxX: 24.25,
  minZ: -7.25,
  maxZ: 7.25,
};

export function snapAndValidatePlacement({
  x,
  y = 0,
  z,
  rotY = 0,
  itemType = 'shelf_basic',
  existingBoxes = [],
  storeBounds = null,
}) {
  const spec = FURNITURE_SPECS[itemType] || FURNITURE_SPECS.shelf_basic;
  const snappedX = Math.round((Number(x) || 18) * 2) / 2;
  const snappedZ = Math.round((Number(z) || 0) * 2) / 2;
  const floorY = Number.isFinite(y) && y >= 2.2 ? 4.6 : 0;

  const quarterTurns = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2;
  const halfX = (quarterTurns === 1 ? spec.footprintZ : spec.footprintX) / 2;
  const halfZ = (quarterTurns === 1 ? spec.footprintX : spec.footprintZ) / 2;

  const minX = snappedX - halfX;
  const maxX = snappedX + halfX;
  const minZ = snappedZ - halfZ;
  const maxZ = snappedZ + halfZ;

  let activeBounds = STORE_PLACEMENT_BOUNDS;
  if (floorY >= 2.2) {
    if (!storeBounds?.hasSecondFloor || !storeBounds?.floor2) {
      return { x: snappedX, y: floorY, z: snappedZ, valid: false, reason: 'out_of_bounds' };
    }
    const f2 = storeBounds.floor2;
    activeBounds = {
      minX: f2.minX + 0.55,
      maxX: f2.maxX - 0.65,
      minZ: f2.minZ + 0.55,
      maxZ: f2.maxZ - 0.55,
    };
  } else if (storeBounds) {
    activeBounds = {
      minX: (storeBounds.minX ?? 11.1) + 0.65,
      maxX: (storeBounds.maxX ?? 25.0) - 0.75,
      minZ: (storeBounds.minZ ?? -8.0) + 0.75,
      maxZ: (storeBounds.maxZ ?? 8.0) - 0.75,
    };
  }

  if (
    minX < activeBounds.minX ||
    maxX > activeBounds.maxX ||
    minZ < activeBounds.minZ ||
    maxZ > activeBounds.maxZ
  ) {
    return {
      x: snappedX,
      y: floorY,
      z: snappedZ,
      valid: false,
      reason: 'out_of_bounds',
    };
  }

  if (floorY < 2.2 && minX < 13.0 && maxZ > -1.75 && minZ < 1.75) {
    return {
      x: snappedX,
      y: floorY,
      z: snappedZ,
      valid: false,
      reason: 'doorway_blocked',
    };
  }

  // Evitar superponer el hueco / rampa de la escalera eléctrica
  if (storeBounds?.hasSecondFloor) {
    const overlapEscX = maxX > 20.1 && minX < 28.0;
    const overlapEscZ = maxZ > -6.8 && minZ < -4.2;
    if (overlapEscX && overlapEscZ) {
      return {
        x: snappedX,
        y: floorY,
        z: snappedZ,
        valid: false,
        reason: 'overlap',
      };
    }
  }

  if (spec.hasCollider && Array.isArray(existingBoxes)) {
    const pad = 0.04;
    const itemMinY = floorY + 0.05;
    const itemMaxY = floorY + 2.2;
    for (let i = 0; i < existingBoxes.length; i++) {
      const box = existingBoxes[i];
      if (!box) continue;
      if (box.min && box.max) {
        if (box.max.y <= itemMinY || box.min.y >= itemMaxY) continue;
      }
      const bMinX = box.min ? box.min.x : box.minX;
      const bMaxX = box.max ? box.max.x : box.maxX;
      const bMinZ = box.min ? box.min.z : box.minZ;
      const bMaxZ = box.max ? box.max.z : box.maxZ;
      const overlapX = maxX - pad > bMinX && minX + pad < bMaxX;
      const overlapZ = maxZ - pad > bMinZ && minZ + pad < bMaxZ;
      if (overlapX && overlapZ) {
        return {
          x: snappedX,
          y: floorY,
          z: snappedZ,
          valid: false,
          reason: 'overlap',
        };
      }
    }
  }

  return {
    x: snappedX,
    y: floorY,
    z: snappedZ,
    valid: true,
    reason: 'ok',
  };
}

let sharedGltfLoader = null;
let manifestPromise = null;

function getManifestAvailableSet() {
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return Promise.resolve(new Set());
  }
  if (!manifestPromise) {
    manifestPromise = fetch('./assets/models/manifest.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : { available: [] }))
      .then((data) => new Set(Array.isArray(data?.available) ? data.available : []))
      .catch(() => new Set());
  }
  return manifestPromise;
}

function getGltfLoader() {
  if (!sharedGltfLoader) {
    sharedGltfLoader = new GLTFLoader();
  }
  return sharedGltfLoader;
}

export function loadHeroAssetOrFallback(
  scene,
  assetName,
  targetPosition,
  fallbackBuilder,
  options = {},
) {
  const {
    rotationY = 0,
    targetHeight = null,
    parent = scene,
  } = options;

  const anchor = new THREE.Group();
  anchor.name = assetName ? `HeroAsset_${assetName}` : 'HeroAsset';
  if (targetPosition) {
    anchor.position.copy(targetPosition);
  }
  anchor.rotation.y = rotationY;

  const fallbackMesh = typeof fallbackBuilder === 'function' ? fallbackBuilder() : null;
  if (fallbackMesh) {
    anchor.add(fallbackMesh);
  }
  if (parent) {
    parent.add(anchor);
  }

  if (typeof window === 'undefined' || !assetName) {
    return anchor;
  }

  const loader = getGltfLoader();
  getManifestAvailableSet().then((availableSet) => {
    if (!availableSet.has(assetName)) {
      return;
    }
    loader.load(
      `./assets/models/${assetName}`,
      (gltf) => {
        const model = gltf?.scene;
        if (!model) return;

        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        if (targetHeight && size.y > 0.01) {
          const factor = targetHeight / size.y;
          model.scale.multiplyScalar(factor);
        }

        const scaledBox = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= scaledBox.min.y;

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        if (fallbackMesh && fallbackMesh.parent === anchor) {
          anchor.remove(fallbackMesh);
        }
        anchor.add(model);
      },
      undefined,
      () => {},
    );
  });

  return anchor;
}

function createRegisterScreenTexture(amountText = '$0.00') {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 320);
  grad.addColorStop(0, '#1d4ed8');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 296);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#bfdbfe';
  ctx.font = '800 52px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('TOTAL', 256, 98);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 94px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(amountText, 256, 206, 440);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createDesktopScreenTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#38bdf8');
  grad.addColorStop(1, '#1e40af');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(0, 282, 512, 38);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(24, 301, 10, 0, Math.PI * 2);
  ctx.fill();

  const icons = [
    { x: 26, y: 24, color: '#f472b6', label: 'Tienda' },
    { x: 26, y: 102, color: '#facc15', label: 'Stock' },
    { x: 26, y: 180, color: '#4ade80', label: 'Ventas' },
  ];
  icons.forEach((ic) => {
    ctx.fillStyle = ic.color;
    ctx.beginPath();
    ctx.roundRect(ic.x, ic.y, 44, 44, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ic.label, ic.x + 22, ic.y + 60);
  });

  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.beginPath();
  ctx.roundRect(128, 42, 344, 212, 12);
  ctx.fill();

  ctx.fillStyle = '#db2777';
  ctx.beginPath();
  ctx.roundRect(128, 42, 344, 38, [12, 12, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MAKEUP STORE OS', 144, 66);

  ctx.fillStyle = '#334155';
  ctx.font = '700 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Panel de Gestión', 148, 114);
  ctx.fillStyle = '#64748b';
  ctx.font = '600 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Pedidos · Precios · Estantes', 148, 148);

  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.roundRect(148, 178, 150, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ABRIR PANEL', 223, 204);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createDecorationScreenTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d1d5db';
  ctx.fillRect(0, 0, 384, 512);

  ctx.fillStyle = '#1de9d8';
  ctx.beginPath();
  ctx.roundRect(18, 18, 348, 476, 22);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(30, 84, 324, 396, 18);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.font = '900 36px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Decoration', 192, 52);

  const labels = [
    ['Luces', '#fef08a'],
    ['Muebles', '#fbcfe8'],
    ['Plantas', '#bbf7d0'],
    ['Sillas', '#bfdbfe'],
    ['Mesas', '#fde68a'],
    ['Ventanas', '#bae6fd'],
    ['Puertas', '#e9d5ff'],
    ['Pisos', '#fecdd3'],
    ['Alfombras', '#ddd6fe'],
  ];

  const padX = 48;
  const padY = 104;
  const cell = 88;
  const gap = 12;

  labels.forEach(([title, bg], idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = padX + col * (cell + gap);
    const y = padY + row * (cell + 26);

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x, y, cell, cell, 16);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#94a3b8';
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(x + cell / 2, y + cell / 2, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(title, x + cell / 2, y + cell + 14);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawProductLabelIcon(ctx, productId, cfg, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#fff5f7';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = cfg.color;
  ctx.stroke();

  // Productos colombianos: ilustración propia de la marca en la etiqueta de la caja
  if (isColombianProduct(productId) && drawColombianProductIcon(ctx, productId, x + 2, y + 2, w - 4, h - 4)) {
    ctx.restore();
    return;
  }

  const cx = x + w / 2;
  const cy = y + h / 2;

  if (productId === 'blush' || productId === 'setting_powder' || productId === 'sk_cream' || productId === 'gold_eye_cream') {
    ctx.fillStyle = '#9e4756';
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e5c17d';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#e5c17d';
    ctx.stroke();
    ctx.fillStyle = '#f9c5d1';
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 22, 0, Math.PI * 2);
    ctx.fill();
  } else if (productId === 'eyeliner' || productId === 'concealer' || productId === 'mascara_vol') {
    ctx.translate(cx, cy);
    ctx.rotate(-0.45);
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.roundRect(-10, -40, 20, 80, 6);
    ctx.fill();
    ctx.fillStyle = '#e5c17d';
    ctx.fillRect(-10, -10, 20, 12);
    ctx.fillStyle = cfg.color;
    ctx.fillRect(-10, 10, 20, 26);
  } else if (productId === 'lipbalm') {
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.roundRect(cx - 14, cy - 36, 28, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#e5c17d';
    ctx.fillRect(cx - 16, cy - 4, 32, 16);
    ctx.fillStyle = cfg.color;
    ctx.fillRect(cx - 16, cy + 12, 32, 28);
  } else if (productId === 'spray' || productId === 'botanical_mist' || productId === 'herbal_lotion' || productId === 'luxury_serum' || productId === 'liquid_highlighter') {
    ctx.fillStyle = cfg.color;
    ctx.beginPath();
    ctx.roundRect(cx - 20, cy - 12, 40, 52, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 14, cy + 2, 28, 24);
    ctx.fillStyle = '#e5c17d';
    ctx.fillRect(cx - 10, cy - 28, 20, 16);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - 8, cy - 42, 16, 14);
  } else if (productId === 'lashes' || productId === 'eyeshadow_pro') {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(cx - 38, cy - 26, 76, 52, 8);
    ctx.fill();
    ctx.fillStyle = cfg.color;
    ctx.beginPath();
    ctx.roundRect(cx - 30, cy - 18, 26, 36, 4);
    ctx.roundRect(cx + 4, cy - 18, 26, 36, 4);
    ctx.fill();
  } else if (productId === 'led_mirror') {
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.fillStyle = '#e5c17d';
    ctx.fillRect(cx - 4, cy + 20, 8, 22);
    ctx.fillRect(cx - 20, cy + 38, 40, 8);
  } else if (productId === 'brush_set') {
    [-16, 0, 16].forEach((dx) => {
      ctx.fillStyle = '#e5c17d';
      ctx.fillRect(cx + dx - 3, cy - 6, 6, 44);
      ctx.fillStyle = '#4a3531';
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 16, 9, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    ctx.fillStyle = cfg.color;
    ctx.beginPath();
    ctx.roundRect(cx - 24, cy - 24, 48, 48, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function createBoxLabelTexture(productId = 'blush', count = 8, maxCount = 8) {
  if (typeof document === 'undefined') return null;
  const cfg = PRODUCT_DISPLAY_CONFIG[productId] || PRODUCT_DISPLAY_CONFIG.blush;
  const fullName = GameState?.products?.[productId]?.name || cfg.name;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 512, 256);

  // Franjas superior e inferior con el color del cosmético
  ctx.fillStyle = cfg.dark;
  ctx.fillRect(0, 0, 512, 24);
  ctx.fillStyle = cfg.color;
  ctx.fillRect(0, 232, 512, 24);

  ctx.strokeStyle = cfg.dark;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 236);

  drawProductLabelIcon(ctx, productId, cfg, 28, 46, 134, 164);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#64748b';
  ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('MAKEUP STORE · LOTE X8', 180, 62, 305);

  ctx.fillStyle = '#0f172a';
  ctx.font = '900 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(fullName, 180, 108, 308);

  // Badge de unidades
  ctx.fillStyle = count > 0 ? cfg.dark : '#64748b';
  ctx.beginPath();
  ctx.roundRect(180, 146, 224, 54, 14);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${count}/${maxCount} uds`, 204, 174, 184);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createShelfPriceTagTexture(product, fairness) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fffdf9';
  ctx.fillRect(0, 0, 256, 112);

  const badgeColor = fairness?.color || '#2ecc71';
  ctx.fillStyle = badgeColor;
  ctx.fillRect(0, 0, 256, 24);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 106);

  const statusText =
    fairness?.status === 'cheap'
      ? '¡OFERTA!'
      : fairness?.status === 'fair'
        ? 'PRECIO JUSTO'
        : fairness?.status === 'high'
          ? 'UN POCO CARO'
          : 'MUY CARO';

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(statusText, 128, 12, 236);

  const rawName = String(product?.name || 'Cosmético');
  const shortName = rawName.length > 20 ? `${rawName.slice(0, 19)}…` : rawName;
  ctx.fillStyle = '#334155';
  ctx.font = '800 19px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(shortName, 128, 46, 232);

  const sellVal = Number(product?.sellPrice) || 0;
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 38px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`$${sellVal.toFixed(2)}`, 128, 84, 226);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createProductMesh(productId = 'blush', variantOrOptions = {}) {
  const isOptionsObj = typeof variantOrOptions === 'object' && variantOrOptions !== null;
  const variantIndex = isOptionsObj
    ? Number(variantOrOptions.variantIndex || 0)
    : Number(variantOrOptions || 0);
  const blushMode = isOptionsObj ? (variantOrOptions.mode || 'shelf') : 'closed';

  if (isColombianProduct(productId)) {
    const colombianMesh = createColombianProductMesh(productId, {
      mode: blushMode,
      scale: blushMode === 'shelf' ? 1.1 : 1.0,
    });
    if (colombianMesh) {
      if (blushMode === 'closed') {
        colombianMesh.rotation.y = -Math.PI * 0.56;
      }
      return colombianMesh;
    }
  }

  if (productId === 'blush') {
    const scale = blushMode === 'shelf' ? 1.18 : 1.08;
    const blushGroup = createTerraSoulBlushMesh({ mode: blushMode, scale });
    if (blushMode === 'closed') {
      blushGroup.rotation.y = -Math.PI * 0.56;
    }
    return blushGroup;
  }

  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe5c17d,
    roughness: 0.24,
    metalness: 0.84,
  });

  if (productId === 'eyeliner') {
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.28,
      metalness: 0.35,
    });
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.22, 12), bodyMat);
    barrel.position.y = 0.11;
    barrel.castShadow = true;
    g.add(barrel);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 12), goldMat);
    band.position.y = 0.16;
    g.add(band);

    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.02, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.2 }),
    );
    tip.position.y = 0.25;
    g.add(tip);
    return g;
  }

  if (productId === 'comb') {
    const combColors = [0xc084fc, 0x5eead4, 0xf9a8d4, 0x93c5fd];
    const combMat = new THREE.MeshStandardMaterial({
      color: combColors[variantIndex % combColors.length],
      roughness: 0.32,
      metalness: 0.12,
    });
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.035), combMat);
    spine.position.y = 0.13;
    spine.castShadow = true;
    g.add(spine);

    for (let t = -3; t <= 3; t++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.1, 0.022), combMat);
      tooth.position.set(t * 0.028, 0.06, 0);
      g.add(tooth);
    }
    return g;
  }

  if (productId === 'lipbalm') {
    const lipColors = [0xfb7185, 0xe11d48, 0xf97316, 0xe879f9];
    const tubeMat = new THREE.MeshStandardMaterial({
      color: lipColors[variantIndex % lipColors.length],
      roughness: 0.28,
      metalness: 0.18,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.04, 0.14, 12), tubeMat);
    base.position.y = 0.07;
    base.castShadow = true;
    g.add(base);

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 12), goldMat);
    ring.position.y = 0.16;
    g.add(ring);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 }),
    );
    cap.position.y = 0.19;
    g.add(cap);
    return g;
  }

  if (productId === 'spray') {
    const bottleMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    const whiteCap = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.3,
      metalness: 0.08,
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.19, 14), bottleMat);
    body.position.y = 0.095;
    body.castShadow = true;
    g.add(body);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.04, 12), goldMat);
    collar.position.y = 0.205;
    g.add(collar);

    const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 0.065), whiteCap);
    nozzle.position.set(0, 0.24, 0.01);
    g.add(nozzle);
    return g;
  }

  if (productId === 'lashes') {
    const boxMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      roughness: 0.38,
      metalness: 0.08,
    });
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.14), boxMat);
    tray.position.y = 0.028;
    tray.castShadow = true;
    g.add(tray);

    const windowMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.012, 0.09),
      new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.18 }),
    );
    windowMesh.position.y = 0.056;
    g.add(windowMesh);

    const lashArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.008, 6, 12, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4 }),
    );
    lashArc.rotation.x = -Math.PI / 2;
    lashArc.position.set(0, 0.064, 0.01);
    g.add(lashArc);
    return g;
  }

  const whiteGloss = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.08 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 });

  // Licencia adicional_1: Skincare Roja y Blanca
  if (productId === 'sk_essence') {
    const redMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.18, clearcoat: 0.85 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.2, 14), redMat);
    body.position.y = 0.1;
    g.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.055, 14), whiteGloss);
    band.position.y = 0.11;
    g.add(band);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.055, 12), silverMat);
    cap.position.y = 0.225;
    g.add(cap);
    return g;
  }

  if (productId === 'sk_cream') {
    const redJarMat = new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.2, clearcoat: 0.8 });
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.066, 0.085, 16), redJarMat);
    jar.position.y = 0.043;
    g.add(jar);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.038, 16), whiteGloss);
    lid.position.y = 0.104;
    g.add(lid);
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.073, 0.005, 6, 18), silverMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.086;
    g.add(trim);
    return g;
  }

  // Licencia adicional_2: Línea Dorada
  if (productId === 'luxury_serum') {
    const amberGlass = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, roughness: 0.12, metalness: 0.25, clearcoat: 1.0 });
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.15, 14), amberGlass);
    bottle.position.y = 0.075;
    g.add(bottle);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.04, 12), goldMat);
    collar.position.y = 0.17;
    g.add(collar);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), whiteGloss);
    bulb.position.y = 0.215;
    g.add(bulb);
    return g;
  }

  if (productId === 'gold_eye_cream') {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.075, 16), goldMat);
    jar.position.y = 0.038;
    g.add(jar);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.034, 16), new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.18, metalness: 0.72 }));
    cap.position.y = 0.092;
    g.add(cap);
    return g;
  }

  // Licencia adicional_3: Línea Botánica Verde
  if (productId === 'herbal_lotion') {
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.34, metalness: 0.06 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.18, 14), greenMat);
    body.position.y = 0.09;
    g.add(body);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.07, 14), whiteGloss);
    label.position.y = 0.095;
    g.add(label);
    const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.05, 10), new THREE.MeshStandardMaterial({ color: 0xd6b588, roughness: 0.55 }));
    pump.position.y = 0.205;
    g.add(pump);
    return g;
  }

  if (productId === 'botanical_mist') {
    const mistMat = new THREE.MeshPhysicalMaterial({ color: 0x34d399, roughness: 0.18, clearcoat: 0.9 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.05, 0.21, 14), mistMat);
    body.position.y = 0.105;
    g.add(body);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.05, 12), whiteGloss);
    cap.position.y = 0.235;
    g.add(cap);
    return g;
  }

  // Licencia_1: Base Líquida & Paleta de Sombras Pro
  if (productId === 'foundation') {
    const beigeMat = new THREE.MeshPhysicalMaterial({ color: 0xd6a57c, roughness: 0.18, clearcoat: 0.85 });
    const bottle = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.17, 0.075), beigeMat);
    bottle.position.y = 0.085;
    g.add(bottle);
    const blackPump = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.055, 12), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.3 }));
    blackPump.position.y = 0.198;
    g.add(blackPump);
    return g;
  }

  if (productId === 'eyeshadow_pro') {
    const caseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.25 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.14), caseMat);
    base.position.y = 0.016;
    g.add(base);
    const panColors = [0xf472b6, 0xc084fc, 0xfbbf24, 0xfb7185, 0x38bdf8, 0xa855f7];
    panColors.forEach((col, i) => {
      const pan = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.048), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }));
      pan.position.set(-0.065 + (i % 3) * 0.065, 0.033, i < 3 ? -0.032 : 0.032);
      g.add(pan);
    });
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 0.135), caseMat);
    lid.position.set(0, 0.085, -0.065);
    lid.rotation.x = -1.1;
    g.add(lid);
    return g;
  }

  // Licencia_2: Perfume Floral & Corrector HD
  if (productId === 'perfume_floral') {
    const glassPink = new THREE.MeshPhysicalMaterial({ color: 0xf472b6, roughness: 0.1, clearcoat: 1.0, metalness: 0.12 });
    const flacon = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.075), glassPink);
    flacon.position.y = 0.07;
    g.add(flacon);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.038, 12), goldMat);
    neck.position.y = 0.158;
    g.add(neck);
    const topper = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), new THREE.MeshPhysicalMaterial({ color: 0xfce7f3, roughness: 0.08, clearcoat: 1.0 }));
    topper.position.y = 0.205;
    g.add(topper);
    return g;
  }

  if (productId === 'concealer') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.15, 12), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.25 }));
    tube.position.y = 0.075;
    g.add(tube);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.07, 12), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 }));
    cap.position.y = 0.185;
    g.add(cap);
    return g;
  }

  // Licencia_3: Máscara Volumen & Polvo Fijador
  if (productId === 'mascara_vol') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.17, 12), new THREE.MeshStandardMaterial({ color: 0x9d174d, roughness: 0.22, metalness: 0.45 }));
    tube.position.y = 0.085;
    g.add(tube);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.025, 12), goldMat);
    band.position.y = 0.14;
    g.add(band);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.2 }));
    cap.position.y = 0.195;
    g.add(cap);
    return g;
  }

  if (productId === 'setting_powder') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.074, 0.065, 18), new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.32 }));
    base.position.y = 0.033;
    g.add(base);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.028, 18), new THREE.MeshStandardMaterial({ color: 0xd89b7c, roughness: 0.2, metalness: 0.78 }));
    lid.position.y = 0.078;
    g.add(lid);
    return g;
  }

  // Licencia_4: Set de Brochas & Iluminador Glow
  if (productId === 'brush_set') {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.11, 14), new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.3 }));
    cup.position.y = 0.055;
    g.add(cup);
    const offsets = [[-0.02, -0.02], [0.02, -0.015], [-0.015, 0.02], [0.02, 0.02]];
    offsets.forEach(([bx, bz]) => {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), goldMat);
      handle.position.set(bx, 0.13, bz);
      g.add(handle);
      const bristle = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), new THREE.MeshStandardMaterial({ color: 0x3b2f2f, roughness: 0.8 }));
      bristle.scale.set(1, 1.35, 1);
      bristle.position.set(bx, 0.22, bz);
      g.add(bristle);
    });
    return g;
  }

  if (productId === 'liquid_highlighter') {
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.14, 14), new THREE.MeshPhysicalMaterial({ color: 0xfcd34d, roughness: 0.12, metalness: 0.35, clearcoat: 1.0 }));
    bottle.position.y = 0.07;
    g.add(bottle);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.055, 12), whiteGloss);
    cap.position.y = 0.168;
    g.add(cap);
    return g;
  }

  // Licencia_5: Espejo LED Portátil & Perfume VIP Royal
  if (productId === 'led_mirror') {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.016, 16), whiteGloss);
    stand.position.y = 0.008;
    g.add(stand);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.12, 10), goldMat);
    post.position.y = 0.068;
    g.add(post);
    const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.018, 18), whiteGloss);
    frame.rotation.z = Math.PI / 2;
    frame.position.set(0, 0.17, 0);
    g.add(frame);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.009, 8, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 1.4 }));
    ring.rotation.y = Math.PI / 2;
    ring.position.set(-0.01, 0.17, 0);
    g.add(ring);
    return g;
  }

  if (productId === 'vip_perfume') {
    const royalGlass = new THREE.MeshPhysicalMaterial({ color: 0x9333ea, roughness: 0.08, metalness: 0.2, clearcoat: 1.0 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.05, 0.15, 8), royalGlass);
    body.position.y = 0.075;
    g.add(body);
    const goldCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.038, 12), goldMat);
    goldCollar.position.y = 0.168;
    g.add(goldCollar);
    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.044, 0), goldMat);
    diamond.position.y = 0.22;
    g.add(diamond);
    return g;
  }

  return g;
}

export function createArchedShelf({
  name = 'Estante_1',
  whiteGlossMat,
  goldTrimMat,
  ledMat,
} = {}) {
  const shelfGroup = new THREE.Group();
  shelfGroup.name = name;

  const bodyMat =
    whiteGlossMat ||
    new THREE.MeshStandardMaterial({
      color: 0xfcfcfd,
      roughness: 0.25,
      metalness: 0.08,
      envMapIntensity: 1.0,
    });
  const goldMat =
    goldTrimMat ||
    new THREE.MeshStandardMaterial({
      color: 0xe5c17d,
      roughness: 0.26,
      metalness: 0.58,
      emissive: 0x3b2808,
      emissiveIntensity: 0.18,
      envMapIntensity: 1.25,
    });
  const warmLedMat =
    ledMat ||
    new THREE.MeshStandardMaterial({
      color: 0xfff9ee,
      emissive: 0xffecc2,
      emissiveIntensity: 1.55,
      roughness: 0.15,
    });
  const nicheMat = new THREE.MeshStandardMaterial({
    color: 0xfaf5f7,
    roughness: 0.42,
    metalness: 0.04,
  });

  const shelfW = 2.4;
  const shelfD = 0.72;
  const springY = 1.66;
  const outerR = shelfW / 2;
  const innerR = outerR - 0.12;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(shelfD + 0.04, 0.22, shelfW + 0.04),
    bodyMat,
  );
  plinth.position.set(0, 0.11, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  shelfGroup.add(plinth);

  const plinthGoldRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.045, shelfW + 0.05),
    goldMat,
  );
  plinthGoldRim.position.set(-shelfD / 2 - 0.015, 0.024, 0);
  shelfGroup.add(plinthGoldRim);

  [-0.74, 0, 0.74].forEach((mz) => {
    const medallion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.02, 22),
      goldMat,
    );
    medallion.rotation.z = Math.PI / 2;
    medallion.position.set(-shelfD / 2 - 0.022, 0.125, mz);
    shelfGroup.add(medallion);

    const innerDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.026, 20),
      bodyMat,
    );
    innerDisk.rotation.z = Math.PI / 2;
    innerDisk.position.set(-shelfD / 2 - 0.024, 0.125, mz);
    shelfGroup.add(innerDisk);
  });

  const backShape = new THREE.Shape();
  backShape.moveTo(-outerR, 0.2);
  backShape.lineTo(outerR, 0.2);
  backShape.lineTo(outerR, springY);
  backShape.absarc(0, springY, outerR, 0, Math.PI, false);
  backShape.closePath();

  const backGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.08,
    bevelEnabled: false,
    curveSegments: 24,
  });
  const backWall = new THREE.Mesh(backGeo, nicheMat);
  backWall.rotation.y = -Math.PI / 2;
  backWall.position.set(shelfD / 2, 0, 0);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  shelfGroup.add(backWall);

  const archFrameShape = new THREE.Shape();
  archFrameShape.moveTo(-outerR, 0.2);
  archFrameShape.lineTo(outerR, 0.2);
  archFrameShape.lineTo(outerR, springY);
  archFrameShape.absarc(0, springY, outerR, 0, Math.PI, false);
  archFrameShape.closePath();

  const archHole = new THREE.Path();
  archHole.moveTo(-innerR, 0.22);
  archHole.lineTo(innerR, 0.22);
  archHole.lineTo(innerR, springY);
  archHole.absarc(0, springY, innerR, 0, Math.PI, false);
  archHole.closePath();
  archFrameShape.holes.push(archHole);

  const archFrameGeo = new THREE.ExtrudeGeometry(archFrameShape, {
    depth: shelfD - 0.08,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 28,
  });
  const archFrame = new THREE.Mesh(archFrameGeo, bodyMat);
  archFrame.rotation.y = -Math.PI / 2;
  archFrame.position.set(shelfD / 2 - 0.08, 0, 0);
  archFrame.castShadow = true;
  archFrame.receiveShadow = true;
  shelfGroup.add(archFrame);

  const goldArchShape = new THREE.Shape();
  goldArchShape.moveTo(-outerR - 0.01, 0.2);
  goldArchShape.lineTo(-innerR + 0.02, 0.2);
  goldArchShape.lineTo(-innerR + 0.02, springY);
  goldArchShape.absarc(0, springY, innerR - 0.02, Math.PI, 0, true);
  goldArchShape.lineTo(outerR + 0.01, 0.2);
  goldArchShape.lineTo(outerR + 0.01, springY);
  goldArchShape.absarc(0, springY, outerR + 0.01, 0, Math.PI, false);
  goldArchShape.closePath();

  const goldArchGeo = new THREE.ExtrudeGeometry(goldArchShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 28,
  });
  const goldArchTrim = new THREE.Mesh(goldArchGeo, goldMat);
  goldArchTrim.rotation.y = -Math.PI / 2;
  goldArchTrim.position.set(-shelfD / 2 + 0.02, 0, 0);
  goldArchTrim.castShadow = true;
  shelfGroup.add(goldArchTrim);

  const ledArch = new THREE.Mesh(
    new THREE.TorusGeometry(innerR - 0.015, 0.016, 8, 32, Math.PI),
    warmLedMat,
  );
  ledArch.rotation.y = -Math.PI / 2;
  ledArch.position.set(-shelfD / 2 + 0.14, springY, 0);
  shelfGroup.add(ledArch);

  const tierHeights = [0.24, 0.78, 1.32, 1.86];
  const slotZCoords = [-0.86, -0.52, -0.18, 0.18, 0.52, 0.86];
  const shelfSlots = [];
  const priceTags = [];

  tierHeights.forEach((ty, tierIdx) => {
    const boardW = tierIdx === 3 ? innerR * 1.9 : innerR * 1.98;
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(shelfD - 0.1, 0.056, boardW),
      bodyMat,
    );
    board.position.set(-0.02, ty, 0);
    board.castShadow = true;
    board.receiveShadow = true;
    shelfGroup.add(board);

    const goldEdge = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.062, boardW),
      goldMat,
    );
    goldEdge.position.set(-shelfD / 2 + 0.02, ty, 0);
    shelfGroup.add(goldEdge);

    // Etiqueta interactiva 3D en el borde frontal de cada nivel del estante
    const tagGroup = new THREE.Group();
    tagGroup.name = `${name}_PriceTag_${tierIdx}`;
    tagGroup.position.set(-shelfD / 2 - 0.004, ty, 0);
    tagGroup.visible = false;

    const tagBacking = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.17, 0.4), goldMat);
    tagGroup.add(tagBacking);

    const tagFaceMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const tagFace = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.155), tagFaceMat);
    tagFace.rotation.y = -Math.PI / 2;
    tagFace.position.set(-0.01, 0, 0);
    tagGroup.add(tagFace);

    const tagHit = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.28, 0.54),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    tagHit.position.set(-0.015, 0, 0);
    tagGroup.add(tagHit);

    shelfGroup.add(tagGroup);
    priceTags.push({
      tierIdx,
      tagGroup,
      mat: tagFaceMat,
      productId: null,
      colsPerTier: slotZCoords.length,
    });

    if (tierIdx > 0) {
      const underLed = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, 0.014, boardW - 0.14),
        warmLedMat,
      );
      underLed.position.set(-shelfD / 2 + 0.11, ty - 0.034, 0);
      shelfGroup.add(underLed);
    }

    slotZCoords.forEach((pz, colIdx) => {
      const slotAnchor = new THREE.Group();
      slotAnchor.position.set(-0.12, ty + 0.028, pz);
      slotAnchor.rotation.y = -Math.PI / 2;
      shelfGroup.add(slotAnchor);
      shelfSlots.push({
        anchor: slotAnchor,
        index: tierIdx * slotZCoords.length + colIdx,
        productId: null,
        mesh: null,
      });
    });
  });

  shelfGroup.userData.priceTags = priceTags;
  return { group: shelfGroup, slots: shelfSlots, priceTags };
}

export function createSuperShelf({
  name = 'Estante_Super',
  whiteGlossMat,
  goldTrimMat,
  ledMat,
} = {}) {
  const shelfGroup = new THREE.Group();
  shelfGroup.name = name;

  const marbleMat =
    whiteGlossMat ||
    new THREE.MeshStandardMaterial({
      color: 0xfffdfd,
      roughness: 0.18,
      metalness: 0.12,
      envMapIntensity: 1.15,
    });
  const goldMat =
    goldTrimMat ||
    new THREE.MeshStandardMaterial({
      color: 0xf4c462,
      roughness: 0.2,
      metalness: 0.85,
      emissive: 0x452b05,
      emissiveIntensity: 0.22,
      envMapIntensity: 1.35,
    });
  const warmLedMat =
    ledMat ||
    new THREE.MeshStandardMaterial({
      color: 0xfff9ee,
      emissive: 0xffdf9e,
      emissiveIntensity: 1.65,
      roughness: 0.15,
    });
  const velvetBackMat = new THREE.MeshStandardMaterial({
    color: 0xfdf2f8,
    roughness: 0.55,
    metalness: 0.05,
  });

  const shelfW = 2.82;
  const shelfD = 0.78;
  const totalH = 2.52;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(shelfD + 0.06, 0.24, shelfW + 0.06), marbleMat);
  plinth.position.set(0, 0.12, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  shelfGroup.add(plinth);

  const plinthGold = new THREE.Mesh(new THREE.BoxGeometry(shelfD + 0.08, 0.055, shelfW + 0.08), goldMat);
  plinthGold.position.set(0, 0.03, 0);
  shelfGroup.add(plinthGold);

  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, totalH - 0.22, shelfW - 0.08), velvetBackMat);
  backPanel.position.set(shelfD / 2 - 0.04, 0.22 + (totalH - 0.22) / 2, 0);
  backPanel.castShadow = true;
  backPanel.receiveShadow = true;
  shelfGroup.add(backPanel);

  [-shelfW / 2 + 0.05, shelfW / 2 - 0.05].forEach((pz) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(shelfD, totalH - 0.24, 0.1), marbleMat);
    pillar.position.set(0, 0.24 + (totalH - 0.24) / 2, pz);
    pillar.castShadow = true;
    shelfGroup.add(pillar);

    const goldStrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, totalH - 0.22, 0.06), goldMat);
    goldStrip.position.set(-shelfD / 2, 0.24 + (totalH - 0.22) / 2, pz);
    shelfGroup.add(goldStrip);
  });

  const crown = new THREE.Mesh(new THREE.BoxGeometry(shelfD + 0.08, 0.14, shelfW + 0.1), goldMat);
  crown.position.set(0, totalH + 0.06, 0);
  crown.castShadow = true;
  shelfGroup.add(crown);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 10, 28, Math.PI), goldMat);
  halo.rotation.y = -Math.PI / 2;
  halo.position.set(-shelfD / 2 + 0.06, totalH + 0.12, 0);
  shelfGroup.add(halo);

  const tierHeights = [0.27, 0.84, 1.42, 2.0];
  const slotZCoords = [-1.05, -0.75, -0.45, -0.15, 0.15, 0.45, 0.75, 1.05];
  const shelfSlots = [];
  const priceTags = [];

  tierHeights.forEach((ty, tierIdx) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(shelfD - 0.08, 0.056, shelfW - 0.18), marbleMat);
    board.position.set(-0.02, ty, 0);
    board.castShadow = true;
    board.receiveShadow = true;
    shelfGroup.add(board);

    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.062, shelfW - 0.18), goldMat);
    edge.position.set(-shelfD / 2 + 0.02, ty, 0);
    shelfGroup.add(edge);

    const tagGroup = new THREE.Group();
    tagGroup.name = `${name}_PriceTag_${tierIdx}`;
    tagGroup.position.set(-shelfD / 2 - 0.004, ty, 0);
    tagGroup.visible = false;

    const tagBacking = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.17, 0.4), goldMat);
    tagGroup.add(tagBacking);

    const tagFaceMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const tagFace = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.155), tagFaceMat);
    tagFace.rotation.y = -Math.PI / 2;
    tagFace.position.set(-0.01, 0, 0);
    tagGroup.add(tagFace);

    const tagHit = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.28, 0.54),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    tagHit.position.set(-0.015, 0, 0);
    tagGroup.add(tagHit);

    shelfGroup.add(tagGroup);
    priceTags.push({
      tierIdx,
      tagGroup,
      mat: tagFaceMat,
      productId: null,
      colsPerTier: slotZCoords.length,
    });

    if (tierIdx > 0) {
      const underLed = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.015, shelfW - 0.26), warmLedMat);
      underLed.position.set(-shelfD / 2 + 0.12, ty - 0.034, 0);
      shelfGroup.add(underLed);
    }

    slotZCoords.forEach((pz, colIdx) => {
      const slotAnchor = new THREE.Group();
      slotAnchor.position.set(-0.12, ty + 0.028, pz);
      slotAnchor.rotation.y = -Math.PI / 2;
      shelfGroup.add(slotAnchor);
      shelfSlots.push({
        anchor: slotAnchor,
        index: tierIdx * slotZCoords.length + colIdx,
        productId: null,
        mesh: null,
      });
    });
  });

  shelfGroup.userData.priceTags = priceTags;
  return { group: shelfGroup, slots: shelfSlots, priceTags };
}

export function createGlassShowcase({
  name = 'Vitrina_1',
  whiteGlossMat,
  goldTrimMat,
  ledMat,
} = {}) {
  const showcase = new THREE.Group();
  showcase.name = name;

  const bodyMat =
    whiteGlossMat ||
    new THREE.MeshStandardMaterial({
      color: 0xfcfcfd,
      roughness: 0.25,
      metalness: 0.08,
      envMapIntensity: 1.0,
    });
  const goldMat =
    goldTrimMat ||
    new THREE.MeshStandardMaterial({
      color: 0xe5c17d,
      roughness: 0.24,
      metalness: 0.58,
      emissive: 0x3b2808,
      emissiveIntensity: 0.18,
      envMapIntensity: 1.25,
    });
  const warmLedMat =
    ledMat ||
    new THREE.MeshStandardMaterial({
      color: 0xfff9ee,
      emissive: 0xffecc2,
      emissiveIntensity: 1.5,
      roughness: 0.15,
    });
  const crystalGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1faff,
    transparent: true,
    opacity: 0.32,
    roughness: 0.08,
    metalness: 0.08,
    reflectivity: 0.92,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const width = 0.92;
  const depth = 1.48;
  const baseH = 0.56;
  const glassH = 1.24;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width, baseH, depth), bodyMat);
  plinth.position.y = baseH / 2;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  showcase.add(plinth);

  const kickplate = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, 0.06, depth + 0.02), goldMat);
  kickplate.position.y = 0.03;
  showcase.add(kickplate);

  const counterRim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.04, depth + 0.04), goldMat);
  counterRim.position.y = baseH + 0.02;
  showcase.add(counterRim);

  [-width / 2 - 0.01, width / 2 + 0.01].forEach((mx) => {
    [-0.36, 0.36].forEach((mz) => {
      const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.018, 20), goldMat);
      rosette.rotation.z = Math.PI / 2;
      rosette.position.set(mx, 0.3, mz);
      showcase.add(rosette);
    });
  });

  const glassCenterY = baseH + 0.04 + glassH / 2;
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, glassH, depth - 0.04), crystalGlassMat);
  glassBox.position.y = glassCenterY;
  showcase.add(glassBox);

  [
    [-width / 2 + 0.02, -depth / 2 + 0.02],
    [width / 2 - 0.02, -depth / 2 + 0.02],
    [-width / 2 + 0.02, depth / 2 - 0.02],
    [width / 2 - 0.02, depth / 2 - 0.02],
  ].forEach(([cx, cz]) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.032, glassH + 0.02, 0.032), goldMat);
    mullion.position.set(cx, glassCenterY, cz);
    mullion.castShadow = true;
    showcase.add(mullion);
  });

  const topCap = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.08, depth + 0.04), bodyMat);
  topCap.position.y = baseH + 0.04 + glassH + 0.04;
  topCap.castShadow = true;
  showcase.add(topCap);

  const topGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.05, 0.026, depth + 0.05), goldMat);
  topGoldTrim.position.y = baseH + 0.04 + glassH + 0.01;
  showcase.add(topGoldTrim);

  const innerLed = new THREE.Mesh(new THREE.BoxGeometry(width - 0.24, 0.018, depth - 0.24), warmLedMat);
  innerLed.position.y = baseH + 0.04 + glassH - 0.01;
  showcase.add(innerLed);

  const tiers = [
    { y: baseH + 0.16, w: width - 0.22, d: depth - 0.24 },
    { y: baseH + 0.56, w: width - 0.28, d: depth - 0.34 },
    { y: baseH + 0.96, w: width - 0.36, d: depth - 0.48 },
  ];

  tiers.forEach((tier, idx) => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(tier.w, 0.03, tier.d), bodyMat);
    plate.position.y = tier.y;
    showcase.add(plate);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(tier.w + 0.01, 0.015, tier.d + 0.01), goldMat);
    trim.position.y = tier.y - 0.016;
    showcase.add(trim);

    if (idx === 0) {
      [-0.36, 0, 0.36].forEach((pz, j) => {
        const sample = createProductMesh(j === 1 ? 'spray' : 'lipbalm', { variantIndex: j });
        sample.position.set(0, tier.y + 0.015, pz);
        showcase.add(sample);
      });
    } else if (idx === 1) {
      [-0.26, 0.26].forEach((pz, j) => {
        const sample = createProductMesh(j === 0 ? 'lashes' : 'eyeliner', { variantIndex: j });
        sample.position.set(0, tier.y + 0.015, pz);
        showcase.add(sample);
      });
    } else {
      const heroBlush = createTerraSoulBlushMesh({ mode: 'shelf', scale: 1.32 });
      heroBlush.position.set(0, tier.y + 0.015, 0);
      heroBlush.rotation.y = -Math.PI / 2;
      showcase.add(heroBlush);
    }
  });

  return showcase;
}

function createBeautyVendingFallback() {
  const g = new THREE.Group();
  g.name = 'BeautyVendingFallback';

  const pastelMat = new THREE.MeshStandardMaterial({ color: 0xf7c5d8, roughness: 0.3, metalness: 0.08 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.06 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe5c17d, roughness: 0.24, metalness: 0.84 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf8ff,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.08, 0.72), pastelMat);
  body.position.y = 1.04;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.74, 24, 1, false, 0, Math.PI), goldMat);
  canopy.rotation.z = Math.PI / 2;
  canopy.rotation.y = Math.PI / 2;
  canopy.position.set(0, 2.08, 0);
  g.add(canopy);

  const windowBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.12, 0.08), whiteMat);
  windowBox.position.set(-0.14, 1.32, 0.33);
  g.add(windowBox);

  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.08, 0.02), glassMat);
  glassPane.position.set(-0.14, 1.32, 0.375);
  g.add(glassPane);

  [0.94, 1.24, 1.54].forEach((ry, ri) => {
    const shelfBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.025, 0.14), goldMat);
    shelfBar.position.set(-0.14, ry, 0.28);
    g.add(shelfBar);

    [-0.32, -0.14, 0.04].forEach((px, ci) => {
      const mini = createProductMesh(ci % 2 === 0 ? 'lipbalm' : 'spray', { variantIndex: ri + ci });
      mini.scale.setScalar(0.82);
      mini.position.set(px, ry + 0.015, 0.28);
      g.add(mini);
    });
  });

  const touchScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.34, 0.03),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.75,
      roughness: 0.18,
    }),
  );
  touchScreen.position.set(0.36, 1.32, 0.36);
  g.add(touchScreen);

  const dispenser = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.24, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }),
  );
  dispenser.position.set(-0.14, 0.44, 0.35);
  g.add(dispenser);

  return g;
}

function createAestheticDeviceFallback() {
  const g = new THREE.Group();
  g.name = 'AestheticDeviceFallback';

  const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfdf8fb, roughness: 0.22, metalness: 0.12 });
  const roseGoldMat = new THREE.MeshStandardMaterial({ color: 0xd89b7c, roughness: 0.2, metalness: 0.85 });

  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.1, 24), pearlMat);
  baseDisc.position.y = 0.05;
  baseDisc.castShadow = true;
  g.add(baseDisc);

  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 10, 28), roseGoldMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.1;
  g.add(baseRing);

  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.24, 20), pearlMat);
  column.position.y = 0.72;
  column.castShadow = true;
  g.add(column);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 20), roseGoldMat);
  collar.position.y = 1.34;
  g.add(collar);

  const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.05), pearlMat);
  monitor.position.set(0, 1.56, 0.06);
  monitor.rotation.x = -0.28;
  monitor.castShadow = true;
  g.add(monitor);

  const glowScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.26),
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.85,
      roughness: 0.15,
    }),
  );
  glowScreen.position.set(0, 1.56, 0.088);
  glowScreen.rotation.x = -0.28;
  g.add(glowScreen);

  const wandHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.22, 12), roseGoldMat);
  wandHolder.position.set(0.24, 1.18, 0.06);
  wandHolder.rotation.z = -0.3;
  g.add(wandHolder);

  return g;
}

function createHealthPodFallback() {
  const g = new THREE.Group();
  g.name = 'HealthPodFallback';

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.06 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe5c17d, roughness: 0.24, metalness: 0.84 });
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0xf4a3be, roughness: 0.72, metalness: 0.04 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.94, roughness: 0.05 });
  const ringLightMat = new THREE.MeshStandardMaterial({
    color: 0xfff8eb,
    emissive: 0xffe8b8,
    emissiveIntensity: 1.7,
    roughness: 0.15,
  });

  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 0.64), whiteMat);
  desk.position.set(0, 0.76, -0.08);
  desk.castShadow = true;
  desk.receiveShadow = true;
  g.add(desk);

  const deskGold = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.03, 0.66), goldMat);
  deskGold.position.set(0, 0.7, -0.08);
  g.add(deskGold);

  [-0.56, 0.56].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.72, 12), goldMat);
    leg.position.set(lx, 0.36, -0.08);
    leg.castShadow = true;
    g.add(leg);
  });

  const mirror = new THREE.Mesh(new THREE.CircleGeometry(0.42, 28), mirrorMat);
  mirror.position.set(0, 1.36, -0.28);
  g.add(mirror);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.028, 12, 32), ringLightMat);
  halo.position.set(0, 1.36, -0.27);
  g.add(halo);

  const goldBezel = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.018, 10, 32), goldMat);
  goldBezel.position.set(0, 1.36, -0.28);
  g.add(goldBezel);

  const stoolBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.04, 18), goldMat);
  stoolBase.position.set(0, 0.02, 0.42);
  g.add(stoolBase);

  const stoolStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), goldMat);
  stoolStem.position.set(0, 0.23, 0.42);
  g.add(stoolStem);

  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.14, 22), velvetMat);
  cushion.position.set(0, 0.48, 0.42);
  cushion.castShadow = true;
  g.add(cushion);

  return g;
}

function createSelfCheckoutFallback() {
  const g = new THREE.Group();
  g.name = 'SelfCheckoutFallback';

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.26, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe5c17d, roughness: 0.24, metalness: 0.84 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 });

  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.94, 0.56), whiteMat);
  pedestal.position.y = 0.47;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  g.add(pedestal);

  const kick = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.58), goldMat);
  kick.position.y = 0.03;
  g.add(kick);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.12), goldMat);
  stand.position.set(0, 1.18, -0.1);
  g.add(stand);

  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.05), whiteMat);
  screenFrame.position.set(0, 1.44, -0.02);
  screenFrame.rotation.x = -0.22;
  screenFrame.castShadow = true;
  g.add(screenFrame);

  const screenGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.32),
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xdb2777,
      emissiveIntensity: 0.6,
      roughness: 0.18,
    }),
  );
  screenGlass.position.set(0, 1.44, 0.008);
  screenGlass.rotation.x = -0.22;
  g.add(screenGlass);

  const scanner = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.22), darkMat);
  scanner.position.set(0, 0.95, 0.1);
  g.add(scanner);

  return g;
}

function createVanityMirrorStation() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.24, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe5c17d, roughness: 0.22, metalness: 0.85 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.94, roughness: 0.04 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef3c7,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });

  const desk = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.82, 1.24), whiteMat);
  desk.position.y = 0.41;
  desk.castShadow = true;
  desk.receiveShadow = true;
  g.add(desk);

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 1.28), goldMat);
  top.position.y = 0.84;
  g.add(top);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 1.08), whiteMat);
  frame.position.set(0.2, 1.34, 0);
  frame.castShadow = true;
  g.add(frame);

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.84), mirrorMat);
  glass.rotation.y = -Math.PI / 2;
  glass.position.set(0.155, 1.34, 0);
  g.add(glass);

  for (let bz = -0.44; bz <= 0.44; bz += 0.22) {
    const bulbTop = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), bulbMat);
    bulbTop.position.set(0.145, 1.78, bz);
    g.add(bulbTop);
  }
  [0.98, 1.24, 1.5].forEach((by) => {
    [-0.48, 0.48].forEach((bz) => {
      const bulbSide = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), bulbMat);
      bulbSide.position.set(0.145, by, bz);
      g.add(bulbSide);
    });
  });

  return g;
}

function createDecorativePlant() {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0xfdfdfd, roughness: 0.35, metalness: 0.06 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe5c17d, roughness: 0.25, metalness: 0.8 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.48, metalness: 0.04 });
  const darkLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.52, metalness: 0.04 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 18), potMat);
  pot.position.y = 0.21;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.018, 8, 20), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.41;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 16), soilMat);
  soil.position.y = 0.4;
  g.add(soil);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.85, 10), darkLeafMat);
  stem.position.y = 0.82;
  g.add(stem);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const h = 0.65 + (i % 3) * 0.22;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), i % 2 === 0 ? leafMat : darkLeafMat);
    leaf.scale.set(1.2, 0.35, 0.85);
    leaf.position.set(Math.cos(angle) * 0.2, h, Math.sin(angle) * 0.2);
    leaf.rotation.y = -angle;
    leaf.rotation.z = 0.45;
    leaf.castShadow = true;
    g.add(leaf);
  }

  return g;
}

function createWaitingChair() {
  const g = new THREE.Group();
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.7, metalness: 0.04 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe5c17d, roughness: 0.24, metalness: 0.84 });

  [
    [-0.22, -0.22],
    [0.22, -0.22],
    [-0.22, 0.22],
    [0.22, 0.22],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.42, 10), goldMat);
    leg.position.set(lx, 0.21, lz);
    leg.castShadow = true;
    g.add(leg);
  });

  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.12, 20), velvetMat);
  seat.position.y = 0.44;
  seat.castShadow = true;
  g.add(seat);

  const backrest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.38, 20, 1, false, Math.PI * 0.65, Math.PI * 0.7),
    velvetMat,
  );
  backrest.position.y = 0.65;
  backrest.castShadow = true;
  g.add(backrest);

  return g;
}

function createDisplaySideTable() {
  const g = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe5c17d, roughness: 0.22, metalness: 0.86 });

  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.05, 22), goldMat);
  baseRing.position.y = 0.025;
  g.add(baseRing);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.74, 14), goldMat);
  stem.position.y = 0.4;
  stem.castShadow = true;
  g.add(stem);

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 24), marbleMat);
  top.position.y = 0.78;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.015, 8, 28), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.78;
  g.add(rim);

  const spraySample = createProductMesh('spray', { variantIndex: 0 });
  spraySample.position.set(0, 0.805, 0);
  g.add(spraySample);

  return g;
}

function createDecorRug() {
  const g = new THREE.Group();
  const rugMat = new THREE.MeshStandardMaterial({
    color: 0xfce7f3,
    roughness: 0.92,
    metalness: 0.02,
  });
  const borderMat = new THREE.MeshStandardMaterial({
    color: 0xe5c17d,
    roughness: 0.45,
    metalness: 0.35,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.02, 2.5), rugMat);
  base.position.y = 0.055;
  base.receiveShadow = true;
  g.add(base);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.024, 2.36), borderMat);
  trim.position.y = 0.056;
  g.add(trim);

  const center = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.027, 2.24), rugMat);
  center.position.y = 0.057;
  center.receiveShadow = true;
  g.add(center);

  return g;
}

function createDecorationKioskMesh() {
  const kiosk = new THREE.Group();
  kiosk.name = 'DecorationKiosk';

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.38, metalness: 0.14 });
  const turquoiseMat = new THREE.MeshStandardMaterial({ color: 0x1de9d8, roughness: 0.28, metalness: 0.1 });
  const screenTex = createDecorationScreenTexture();
  const screenMat = new THREE.MeshBasicMaterial({
    ...(screenTex ? { map: screenTex } : {}),
    color: 0xffffff,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.72), turquoiseMat);
  base.position.y = 0.08;
  base.castShadow = true;
  base.receiveShadow = true;
  kiosk.add(base);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.96, 0.42), bodyMat);
  stand.position.y = 0.64;
  stand.castShadow = true;
  kiosk.add(stand);

  const screenCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.04, 0.24), bodyMat);
  screenCabinet.position.set(0, 1.56, 0);
  screenCabinet.rotation.x = -0.14;
  screenCabinet.castShadow = true;
  kiosk.add(screenCabinet);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.96, 0.04), turquoiseMat);
  frame.position.set(0, 1.56, -0.12);
  frame.rotation.x = -0.14;
  kiosk.add(frame);

  const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.84), screenMat);
  screenFace.rotation.y = Math.PI;
  screenFace.rotation.x = 0.14;
  screenFace.position.set(0, 1.56, -0.145);
  kiosk.add(screenFace);

  return kiosk;
}

let decorMatCache = null;

function getDecorMatCache() {
  if (decorMatCache) return decorMatCache;
  decorMatCache = {
    gold: new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.22,
      metalness: 0.85,
      envMapIntensity: 1.3,
    }),
    whiteGloss: new THREE.MeshStandardMaterial({
      color: 0xfcfcfd,
      roughness: 0.22,
      metalness: 0.08,
      envMapIntensity: 1.0,
    }),
    cream: new THREE.MeshStandardMaterial({
      color: 0xfaf5eb,
      roughness: 0.55,
      metalness: 0.04,
    }),
    marble: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.18,
      metalness: 0.1,
      envMapIntensity: 1.1,
    }),
    mirror: new THREE.MeshStandardMaterial({
      color: 0xe6f6ff,
      metalness: 0.92,
      roughness: 0.08,
      envMapIntensity: 1.5,
    }),
    acrylic: new THREE.MeshPhysicalMaterial({
      color: 0xeaf8ff,
      transparent: true,
      opacity: 0.36,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      depthWrite: false,
    }),
    ledWarm: new THREE.MeshStandardMaterial({
      color: 0xfffdf2,
      emissive: 0xffe8a3,
      emissiveIntensity: 1.65,
      roughness: 0.15,
    }),
    neonPink: new THREE.MeshStandardMaterial({
      color: 0xffc6ec,
      emissive: 0xff2e93,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
    velvetPink: new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      roughness: 0.88,
      metalness: 0.04,
    }),
    velvetRose: new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      roughness: 0.88,
      metalness: 0.04,
    }),
    boucleWhite: new THREE.MeshStandardMaterial({
      color: 0xf8f6f2,
      roughness: 0.92,
      metalness: 0.02,
    }),
    pastelPink: new THREE.MeshStandardMaterial({
      color: 0xfbcfe8,
      roughness: 0.52,
      metalness: 0.04,
    }),
    leafGreen: new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      roughness: 0.62,
      metalness: 0.04,
    }),
    leafDark: new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.65,
      metalness: 0.04,
    }),
    blossomPink: new THREE.MeshStandardMaterial({
      color: 0xf9a8d4,
      roughness: 0.65,
      metalness: 0.03,
    }),
    woodDark: new THREE.MeshStandardMaterial({
      color: 0x6b4226,
      roughness: 0.68,
      metalness: 0.05,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.72,
    }),
    mint: new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      roughness: 0.55,
      metalness: 0.05,
    }),
  };
  return decorMatCache;
}

/**
 * Generador estilizado low-poly PBR para todas las piezas decorativas colocables.
 */
export function createDecorationMesh(decorId) {
  const m = getDecorMatCache();
  const g = new THREE.Group();
  g.name = `Decor_${decorId}`;

  const addShadowBox = (w, h, d, mat, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };

  switch (decorId) {
    case 'decor_pendant_gold': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 16), m.gold);
      base.position.y = 0.03;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 2.1, 10), m.gold);
      pole.position.y = 1.08;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.032, 10, 24), m.gold);
      ring.position.y = 2.28;
      const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.02, 8, 24), m.ledWarm);
      ledRing.position.y = 2.28;
      g.add(base, pole, ring, ledRing);
      break;
    }

    case 'decor_ring_light': {
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), m.darkMetal);
        leg.position.set(Math.cos(ang) * 0.16, 0.26, Math.sin(ang) * 0.16);
        leg.rotation.z = Math.cos(ang) * 0.42;
        leg.rotation.x = -Math.sin(ang) * 0.42;
        g.add(leg);
      }
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.35, 10), m.darkMetal);
      mast.position.y = 1.1;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 10, 24), m.ledWarm);
      ring.position.y = 1.98;
      const phone = addShadowBox(0.08, 0.14, 0.02, m.darkMetal, 0, 1.98, 0.02);
      phone.castShadow = false;
      g.add(mast, ring);
      break;
    }

    case 'decor_neon_glow': {
      addShadowBox(0.16, 0.12, 1.24, m.darkMetal, 0, 0.06, 0);
      addShadowBox(0.08, 1.45, 1.18, m.whiteGloss, 0, 0.85, 0);
      addShadowBox(0.1, 1.35, 1.08, m.darkMetal, 0, 0.85, 0);
      const topBar = addShadowBox(0.12, 0.08, 0.92, m.neonPink, 0, 1.18, 0);
      const midBar = addShadowBox(0.12, 0.08, 0.72, m.neonPink, 0, 0.88, 0);
      const botBar = addShadowBox(0.12, 0.08, 0.84, m.ledWarm, 0, 0.58, 0);
      topBar.castShadow = midBar.castShadow = botBar.castShadow = false;
      break;
    }

    case 'decor_crystal_lamp': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.06, 16), m.gold);
      base.position.y = 2.55;
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.24, 12), m.ledWarm);
      core.position.y = 2.4;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), m.acrylic);
        drop.position.set(Math.cos(a) * 0.24, 2.34, Math.sin(a) * 0.24);
        g.add(drop);
      }
      g.add(base, core);
      break;
    }

    case 'decor_hollywood_vanity':
    case 'vanity_mirror': {
      addShadowBox(0.64, 0.76, 1.32, m.whiteGloss, 0, 0.38, 0);
      addShadowBox(0.68, 0.05, 1.36, m.gold, 0, 0.77, 0);
      addShadowBox(0.08, 0.94, 1.18, m.gold, -0.24, 1.26, 0);
      addShadowBox(0.04, 0.84, 1.08, m.mirror, -0.2, 1.26, 0);
      for (let i = 0; i < 5; i++) {
        const z = -0.46 + i * 0.23;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), m.ledWarm);
        bulb.position.set(-0.18, 1.7, z);
        g.add(bulb);
      }
      [-0.45, 0.45].forEach((z) => {
        const bulbL = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), m.ledWarm);
        bulbL.position.set(-0.18, 1.28, z);
        g.add(bulbL);
      });
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 14), m.velvetPink);
      stool.position.set(0.55, 0.21, 0);
      stool.castShadow = true;
      g.add(stool);
      break;
    }

    case 'decor_glass_showcase':
    case 'glass_showcase': {
      return createGlassShowcase({ name: `Decor_${decorId}`, whiteGlossMat: m.whiteGloss, goldTrimMat: m.gold, ledMat: m.ledWarm });
    }

    case 'decor_perfume_island': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 0.74, 18), m.whiteGloss);
      base.position.y = 0.37;
      base.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.05, 18), m.gold);
      rim.position.y = 0.76;
      const topTier = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.16, 16), m.gold);
      topTier.position.y = 0.86;
      g.add(base, rim, topTier);
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2;
        const bottle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.11), i % 2 === 0 ? m.pastelPink : m.mint);
        bottle.position.set(Math.cos(ang) * 0.4, 0.87, Math.sin(ang) * 0.4);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), m.gold);
        cap.position.set(Math.cos(ang) * 0.4, 0.97, Math.sin(ang) * 0.4);
        g.add(bottle, cap);
      }
      break;
    }

    case 'decor_floating_console': {
      [-0.56, 0.56].forEach((z) => {
        const leg = addShadowBox(0.06, 0.78, 0.06, m.gold, 0, 0.39, z);
        leg.castShadow = true;
      });
      addShadowBox(0.52, 0.24, 1.32, m.pastelPink, 0, 0.76, 0);
      addShadowBox(0.54, 0.04, 1.34, m.marble, 0, 0.9, 0);
      addShadowBox(0.04, 0.05, 0.3, m.gold, 0.27, 0.76, -0.3);
      addShadowBox(0.04, 0.05, 0.3, m.gold, 0.27, 0.76, 0.3);
      break;
    }

    case 'decor_monstera':
    case 'plant_pot': {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.48, 14), m.cream);
      pot.position.y = 0.24;
      pot.castShadow = true;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 18), m.gold);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.46;
      g.add(pot, ring);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), i % 2 === 0 ? m.leafGreen : m.leafDark);
        leaf.scale.set(1.25, 0.28, 0.85);
        leaf.position.set(Math.cos(ang) * 0.18, 0.65 + (i % 2) * 0.16, Math.sin(ang) * 0.18);
        leaf.rotation.y = -ang;
        leaf.rotation.z = 0.35;
        g.add(leaf);
      }
      break;
    }

    case 'decor_rose_planter': {
      addShadowBox(0.48, 0.44, 1.12, m.whiteGloss, 0, 0.22, 0);
      addShadowBox(0.5, 0.04, 1.14, m.gold, 0, 0.44, 0);
      const bush = addShadowBox(0.4, 0.24, 1.0, m.leafDark, 0, 0.54, 0);
      bush.castShadow = false;
      for (let i = 0; i < 5; i++) {
        const rose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), i % 2 === 0 ? m.blossomPink : m.velvetPink);
        rose.position.set((i % 2 === 0 ? 0.08 : -0.08), 0.7, -0.38 + i * 0.19);
        g.add(rose);
      }
      break;
    }

    case 'decor_cherry_blossom': {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.44, 14), m.gold);
      pot.position.y = 0.22;
      pot.castShadow = true;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.15, 10), m.woodDark);
      trunk.position.y = 0.96;
      trunk.castShadow = true;
      g.add(pot, trunk);
      [
        [0, 1.62, 0, 0.38],
        [-0.22, 1.46, 0.18, 0.28],
        [0.24, 1.48, -0.16, 0.28],
        [0.05, 1.42, -0.24, 0.24],
      ].forEach(([cx, cy, cz, r], idx) => {
        const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), idx % 2 === 0 ? m.blossomPink : m.pastelPink);
        canopy.position.set(cx, cy, cz);
        canopy.castShadow = true;
        g.add(canopy);
      });
      break;
    }

    case 'decor_cactus_white': {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.28, 12), m.whiteGloss);
      pot.position.y = 0.14;
      pot.castShadow = true;
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.44, 6, 10), m.leafGreen);
      body.position.y = 0.56;
      body.castShadow = true;
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.18, 4, 8), m.leafGreen);
      arm.position.set(0.15, 0.58, 0);
      arm.rotation.z = -0.6;
      g.add(pot, body, arm);
      break;
    }

    case 'decor_boucle_chair':
    case 'waiting_chair': {
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 16), m.boucleWhite);
      seat.position.y = 0.38;
      seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.42, 16, 1, false, Math.PI * 0.25, Math.PI * 1.5), m.boucleWhite);
      back.position.y = 0.62;
      back.castShadow = true;
      g.add(seat, back);
      [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.28, 8), m.gold);
        leg.position.set(lx, 0.14, lz);
        g.add(leg);
      });
      break;
    }

    case 'decor_velvet_sofa': {
      addShadowBox(0.68, 0.26, 1.38, m.velvetPink, 0, 0.32, 0);
      addShadowBox(0.18, 0.5, 1.38, m.velvetPink, -0.26, 0.68, 0);
      addShadowBox(0.68, 0.36, 0.16, m.velvetPink, 0, 0.52, -0.64);
      addShadowBox(0.68, 0.36, 0.16, m.velvetPink, 0, 0.52, 0.64);
      [[-0.26, -0.6], [0.26, -0.6], [-0.26, 0.6], [0.26, 0.6]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.2, 8), m.gold);
        leg.position.set(lx, 0.1, lz);
        g.add(leg);
      });
      break;
    }

    case 'decor_gold_pouf': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.12, 16), m.gold);
      base.position.y = 0.06;
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 18), m.velvetPink);
      cushion.position.y = 0.27;
      cushion.castShadow = true;
      g.add(base, cushion);
      break;
    }

    case 'decor_makeup_stool': {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 16), m.gold);
      foot.position.y = 0.02;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.52, 10), m.gold);
      stem.position.y = 0.28;
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.12, 16), m.boucleWhite);
      cushion.position.y = 0.58;
      cushion.castShadow = true;
      g.add(foot, stem, cushion);
      break;
    }

    case 'decor_marble_table':
    case 'side_table': {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.05, 16), m.gold);
      foot.position.y = 0.025;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.66, 10), m.gold);
      stem.position.y = 0.36;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 18), m.marble);
      top.position.y = 0.72;
      top.castShadow = true;
      g.add(foot, stem, top);
      break;
    }

    case 'decor_light_pedestal': {
      addShadowBox(0.56, 0.92, 0.56, m.whiteGloss, 0, 0.46, 0);
      addShadowBox(0.58, 0.04, 0.58, m.ledWarm, 0, 0.94, 0);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), m.neonPink);
      gem.position.y = 1.16;
      g.add(gem);
      break;
    }

    case 'decor_gold_cart': {
      [-0.4, 0.4].forEach((z) => {
        [-0.24, 0.24].forEach((x) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.86, 8), m.gold);
          post.position.set(x, 0.46, z);
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10), m.darkMetal);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(x, 0.045, z);
          g.add(post, wheel);
        });
      });
      addShadowBox(0.52, 0.04, 0.84, m.mirror, 0, 0.28, 0);
      addShadowBox(0.52, 0.04, 0.84, m.mirror, 0, 0.78, 0);
      break;
    }

    case 'decor_acrylic_table': {
      addShadowBox(0.68, 0.05, 1.04, m.acrylic, 0, 0.44, 0);
      addShadowBox(0.05, 0.42, 1.04, m.acrylic, -0.31, 0.21, 0);
      addShadowBox(0.05, 0.42, 1.04, m.acrylic, 0.31, 0.21, 0);
      break;
    }

    case 'decor_selfie_mirror': {
      addShadowBox(0.4, 0.06, 0.78, m.gold, 0, 0.03, 0);
      addShadowBox(0.08, 1.65, 0.76, m.gold, -0.1, 0.88, 0);
      addShadowBox(0.04, 1.54, 0.66, m.mirror, -0.07, 0.88, 0);
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 18, 1, false, 0, Math.PI), m.gold);
      arch.rotation.z = Math.PI / 2;
      arch.rotation.y = Math.PI / 2;
      arch.position.set(-0.1, 1.7, 0);
      g.add(arch);
      break;
    }

    case 'decor_art_triptych': {
      [-0.48, 0, 0.48].forEach((z, idx) => {
        addShadowBox(0.08, 0.92, 0.38, m.gold, 0, 1.35, z);
        const canvasMat = idx === 0 ? m.pastelPink : idx === 1 ? m.cream : m.blossomPink;
        addShadowBox(0.09, 0.82, 0.3, canvasMat, 0.01, 1.35, z);
      });
      addShadowBox(0.24, 0.06, 1.44, m.whiteGloss, 0, 0.03, 0);
      break;
    }

    case 'decor_flower_arch': {
      [-0.95, 0.95].forEach((z) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.1, 10), m.gold);
        col.position.set(0, 1.05, z);
        col.castShadow = true;
        g.add(col);
      });
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 10, 24, Math.PI), m.gold);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(0, 2.1, 0);
      g.add(arch);
      for (let i = 0; i <= 8; i++) {
        const ang = (i / 8) * Math.PI;
        const flower = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.14, 0),
          i % 2 === 0 ? m.blossomPink : m.pastelPink,
        );
        flower.position.set(0.06, 2.1 + Math.sin(ang) * 0.95, Math.cos(ang) * 0.95);
        g.add(flower);
      }
      break;
    }

    case 'decor_led_curtain': {
      addShadowBox(0.1, 0.08, 1.88, m.gold, 0, 2.38, 0);
      for (let i = 0; i < 7; i++) {
        const z = -0.84 + i * 0.28;
        const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.9, 6), m.ledWarm);
        strand.position.set(0, 1.42, z);
        const drop = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), m.ledWarm);
        drop.position.set(0, 0.48 + (i % 2) * 0.16, z);
        g.add(strand, drop);
      }
      break;
    }

    case 'decor_fluffy_rug': {
      const rug = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.94, 0.03, 24), m.pastelPink);
      rug.position.y = 0.015;
      rug.receiveShadow = true;
      const trim = new THREE.Mesh(new THREE.RingGeometry(0.84, 0.92, 24), m.gold);
      trim.rotation.x = -Math.PI / 2;
      trim.position.y = 0.032;
      g.add(rug, trim);
      break;
    }

    case 'decor_vip_carpet': {
      const carpet = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.028, 2.95), m.velvetRose);
      carpet.position.y = 0.014;
      carpet.receiveShadow = true;
      const border = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.018, 3.03), m.gold);
      border.position.y = 0.009;
      g.add(border, carpet);
      break;
    }

    case 'decor_velvet_stanchion': {
      [-0.62, 0.62].forEach((z) => {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 14), m.gold);
        base.position.set(0, 0.02, z);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.88, 10), m.gold);
        post.position.set(0, 0.46, z);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), m.gold);
        ball.position.set(0, 0.92, z);
        g.add(base, post, ball);
      });
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.24, 8), m.velvetRose);
      rope.rotation.x = Math.PI / 2;
      rope.position.set(0, 0.72, 0);
      g.add(rope);
      break;
    }

    case 'decor_boutique_bags': {
      addShadowBox(0.28, 0.36, 0.16, m.pastelPink, -0.1, 0.18, -0.16);
      addShadowBox(0.22, 0.28, 0.14, m.velvetPink, 0.12, 0.14, 0.12);
      addShadowBox(0.24, 0.18, 0.24, m.whiteGloss, -0.02, 0.09, 0.2);
      addShadowBox(0.25, 0.04, 0.25, m.gold, -0.02, 0.19, 0.2);
      break;
    }

    default: {
      return createDecorRug();
    }
  }

  return g;
}

function registerInteractive(root, userData, interactiveObjects) {
  root.userData = { ...userData, interactive: true };
  root.traverse((child) => {
    if (child.isMesh) {
      child.userData.interactiveRoot = root;
    }
  });
  if (!interactiveObjects.includes(root)) {
    interactiveObjects.push(root);
  }
}

function unregisterInteractive(root, interactiveObjects) {
  const idx = interactiveObjects.indexOf(root);
  if (idx !== -1) {
    interactiveObjects.splice(idx, 1);
  }
}

export function buildInitialFurniture(scene) {
  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = 'InitialStoreFurniture';

  let colliders = [];
  let interactiveObjects = [];

  const whiteGlossMat = new THREE.MeshStandardMaterial({
    color: 0xfcfcfd,
    roughness: 0.26,
    metalness: 0.08,
    envMapIntensity: 1.0,
  });
  const beltDarkMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.68,
    metalness: 0.14,
  });
  const blackPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.42,
    metalness: 0.25,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe5c17d,
    roughness: 0.26,
    metalness: 0.58,
    emissive: 0x3b2808,
    emissiveIntensity: 0.18,
    envMapIntensity: 1.25,
  });
  const warmLedMat = new THREE.MeshStandardMaterial({
    color: 0xfff9ee,
    emissive: 0xffecc2,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });
  const lightWoodMat = new THREE.MeshStandardMaterial({
    color: 0xdeb887,
    roughness: 0.62,
    metalness: 0.04,
  });
  const redBasketMat = new THREE.MeshStandardMaterial({
    color: 0xd92626,
    roughness: 0.44,
    metalness: 0.08,
  });
  const cardboardMat = new THREE.MeshStandardMaterial({
    color: 0xb8864b,
    roughness: 0.85,
    metalness: 0.02,
  });
  const tapeMat = new THREE.MeshStandardMaterial({
    color: 0xdfc092,
    roughness: 0.55,
  });

  // 1. Mostrador de caja registradora
  const checkoutGroup = new THREE.Group();
  checkoutGroup.position.set(16.0, 0, 5.6);
  checkoutGroup.rotation.y = -Math.PI / 2;

  const counterBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.92, 2.4), whiteGlossMat);
  counterBody.position.set(0, 0.46, 0);
  counterBody.castShadow = true;
  counterBody.receiveShadow = true;
  checkoutGroup.add(counterBody);

  const counterKickplate = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.07, 2.43), goldTrimMat);
  counterKickplate.position.set(0, 0.035, 0);
  checkoutGroup.add(counterKickplate);

  const counterTopGold = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.035, 2.44), goldTrimMat);
  counterTopGold.position.set(0, 0.905, 0);
  checkoutGroup.add(counterTopGold);

  const counterLed = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 2.24), warmLedMat);
  counterLed.position.set(0.485, 0.86, 0);
  checkoutGroup.add(counterLed);

  const conveyorBelt = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 1.25), beltDarkMat);
  conveyorBelt.position.set(0, 0.94, 0.48);
  checkoutGroup.add(conveyorBelt);

  const registerDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.52), blackPlasticMat);
  registerDrawer.position.set(-0.06, 0.99, -0.56);
  registerDrawer.castShadow = true;
  checkoutGroup.add(registerDrawer);

  const terminalGroup = new THREE.Group();
  terminalGroup.position.set(-0.26, 0.96, -0.14);
  const terminal = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.24), blackPlasticMat);
  terminal.rotation.x = -0.25;
  terminalGroup.add(terminal);

  const terminalScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.09),
    new THREE.MeshBasicMaterial({ color: 0x4ade80 }),
  );
  terminalScreen.rotation.x = -Math.PI / 2 - 0.25;
  terminalScreen.position.set(0, 0.05, -0.02);
  terminalGroup.add(terminalScreen);
  checkoutGroup.add(terminalGroup);

  const monitorStand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.26, 12), goldTrimMat);
  monitorStand.position.set(0.05, 1.18, -0.56);
  checkoutGroup.add(monitorStand);

  const monitorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.64), whiteGlossMat);
  monitorFrame.position.set(0.05, 1.44, -0.56);
  monitorFrame.castShadow = true;
  checkoutGroup.add(monitorFrame);

  let registerScreenTex = createRegisterScreenTexture('$0.00');
  const registerScreenMat = new THREE.MeshBasicMaterial({
    ...(registerScreenTex ? { map: registerScreenTex } : {}),
    color: 0xffffff,
  });
  const screenBack = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), registerScreenMat);
  screenBack.rotation.y = Math.PI / 2;
  screenBack.position.set(0.095, 1.44, -0.56);
  checkoutGroup.add(screenBack);

  const screenFront = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), registerScreenMat);
  screenFront.rotation.y = -Math.PI / 2;
  screenFront.position.set(0.005, 1.44, -0.56);
  checkoutGroup.add(screenFront);

  const cashierMat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.02, 1.8), beltDarkMat);
  cashierMat.position.set(1.02, 0.058, -0.2);
  cashierMat.receiveShadow = true;
  checkoutGroup.add(cashierMat);

  registerInteractive(
    checkoutGroup,
    { id: 'checkout_1', type: 'checkout', label: 'Usar caja registradora' },
    interactiveObjects,
  );
  furnitureGroup.add(checkoutGroup);

  const checkoutBox = new THREE.Box3().setFromObject(checkoutGroup);
  colliders.push(checkoutBox);

  // 2. Estanterías iniciales contra las paredes izquierda y del fondo
  const shelvesRegistry = new Map();
  const starterShelfIds = [];
  const starterShelfPlacements = [
    { id: 'shelf_1', name: 'Estante_1', x: 14.5, z: -6.8, rotY: Math.PI / 2 },
    { id: 'shelf_2', name: 'Estante_2', x: 18.0, z: -6.8, rotY: Math.PI / 2 },
    { id: 'shelf_3', name: 'Estante_3', x: 21.5, z: -6.8, rotY: Math.PI / 2 },
    { id: 'shelf_4', name: 'Estante_4', x: 23.6, z: -3.0, rotY: 0 },
    { id: 'shelf_5', name: 'Estante_5', x: 23.6, z: 0.8, rotY: 0 },
  ];

  starterShelfPlacements.forEach(({ id, name, x, z, rotY }) => {
    const { group, slots, priceTags } = createArchedShelf({
      name,
      whiteGlossMat,
      goldTrimMat,
      ledMat: warmLedMat,
    });
    group.position.set(x, 0, z);
    group.rotation.y = rotY;

    registerInteractive(
      group,
      {
        id,
        type: 'shelf',
        stock: 0,
        maxStock: SHELF_CAPACITY,
        priceMultiplier: 1.0,
        label: 'Reabastecer estante',
      },
      interactiveObjects,
    );
    priceTags.forEach((tagEntry) => {
      registerInteractive(
        tagEntry.tagGroup,
        {
          id: `${id}_price_${tagEntry.tierIdx}`,
          type: 'shelf_price',
          shelfId: id,
          tierIdx: tagEntry.tierIdx,
          productId: null,
          label: 'Cambiar precio en estante',
        },
        interactiveObjects,
      );
    });

    furnitureGroup.add(group);
    colliders.push(new THREE.Box3().setFromObject(group));
    shelvesRegistry.set(id, {
      id,
      type: 'shelf_basic',
      group,
      slots,
      priceTags,
      capacity: SHELF_CAPACITY,
      priceMultiplier: 1.0,
    });
    starterShelfIds.push(id);
  });

  // 3. Vitrina de cristal en el lateral izquierdo
  const vitrinaGroup = createGlassShowcase({
    name: 'Vitrina_1',
    whiteGlossMat,
    goldTrimMat,
    ledMat: warmLedMat,
  });
  vitrinaGroup.position.set(17.5, 0, -4.2);
  vitrinaGroup.rotation.y = -Math.PI / 2;
  furnitureGroup.add(vitrinaGroup);
  colliders.push(new THREE.Box3().setFromObject(vitrinaGroup));

  // Escaparates frontales junto al vidrio de entrada
  [
    { name: 'Escaparate_entrada_izquierdo', x: 11.7, z: -5.2 },
    { name: 'Escaparate_entrada_derecho', x: 11.7, z: 5.0 },
  ].forEach(({ name, x, z }) => {
    const showcase = createGlassShowcase({
      name,
      whiteGlossMat,
      goldTrimMat,
      ledMat: warmLedMat,
    });
    showcase.position.set(x, 0, z);
    furnitureGroup.add(showcase);
    colliders.push(new THREE.Box3().setFromObject(showcase));
  });

  // 4. Kiosco físico "Decoration"
  const decorationKiosk = createDecorationKioskMesh();
  decorationKiosk.position.set(19.4, 0, 6.9);
  registerInteractive(
    decorationKiosk,
    { id: 'decoration_kiosk', type: 'decoration', label: 'Abrir Decoration' },
    interactiveObjects,
  );
  furnitureGroup.add(decorationKiosk);
  colliders.push(new THREE.Box3().setFromObject(decorationKiosk));

  // 5. Canastas rojas junto al ventanal derecho de entrada
  const basketsGroup = new THREE.Group();
  basketsGroup.position.set(12.0, 0, 2.6);

  for (let i = 0; i < 4; i++) {
    const basket = new THREE.Group();
    basket.position.y = 0.05 + i * 0.14;

    const tub = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.62), redBasketMat);
    tub.position.y = 0.12;
    tub.castShadow = true;
    tub.receiveShadow = true;
    basket.add(tub);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.66), redBasketMat);
    rim.position.y = 0.24;
    basket.add(rim);

    [-0.23, 0.23].forEach((hx) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.34), blackPlasticMat);
      handle.position.set(hx, 0.27, 0);
      basket.add(handle);
    });

    basketsGroup.add(basket);
  }

  furnitureGroup.add(basketsGroup);
  colliders.push(new THREE.Box3().setFromObject(basketsGroup));

  // 6. Escritorio con PC orientado hacia el interior
  const pcGroup = new THREE.Group();
  pcGroup.position.set(12.8, 0, 6.8);
  pcGroup.rotation.y = Math.PI / 2;

  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 1.55), lightWoodMat);
  tabletop.position.set(0, 0.78, 0);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  pcGroup.add(tabletop);

  [-0.64, 0.64].forEach((lz) => {
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.76, lz),
      new THREE.Vector3(-0.4, 0.38, lz),
      new THREE.Vector3(-0.28, 0.04, lz),
      new THREE.Vector3(0.28, 0.04, lz),
      new THREE.Vector3(0.4, 0.38, lz),
      new THREE.Vector3(0.34, 0.76, lz),
    ]);
    const legMesh = new THREE.Mesh(
      new THREE.TubeGeometry(legCurve, 20, 0.032, 10, false),
      goldTrimMat,
    );
    legMesh.castShadow = true;
    pcGroup.add(legMesh);
  });

  const pcStand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.2, 12), goldTrimMat);
  pcStand.position.set(-0.22, 0.91, 0);
  pcGroup.add(pcStand);

  const pcMonitor = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.68), whiteGlossMat);
  pcMonitor.position.set(-0.22, 1.16, 0);
  pcMonitor.castShadow = true;
  pcGroup.add(pcMonitor);

  const desktopScreenTex = createDesktopScreenTexture();
  const pcScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.36),
    new THREE.MeshBasicMaterial({
      ...(desktopScreenTex ? { map: desktopScreenTex } : {}),
      color: 0xffffff,
    }),
  );
  pcScreen.rotation.y = Math.PI / 2;
  pcScreen.position.set(-0.185, 1.16, 0);
  pcGroup.add(pcScreen);

  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.44), blackPlasticMat);
  keyboard.position.set(0.12, 0.83, -0.06);
  pcGroup.add(keyboard);

  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.07), whiteGlossMat);
  mouse.position.set(0.12, 0.83, 0.3);
  pcGroup.add(mouse);

  registerInteractive(
    pcGroup,
    { id: 'pc_1', type: 'pc', label: 'Abrir panel de gestión' },
    interactiveObjects,
  );
  furnitureGroup.add(pcGroup);
  colliders.push(new THREE.Box3().setFromObject(pcGroup));

  // 7. Gestión dinámica de muebles y máquinas colocadas
  const placedItemsMap = new Map();
  let placedSeq = 1;

  function buildDynamicItemVisual(itemType, id, pos, rotY) {
    const spec = FURNITURE_SPECS[itemType] || FURNITURE_SPECS.shelf_basic;

    if (itemType === 'shelf_basic') {
      const { group, slots, priceTags } = createArchedShelf({
        name: id,
        whiteGlossMat,
        goldTrimMat,
        ledMat: warmLedMat,
      });
      group.position.copy(pos);
      group.rotation.y = rotY;
      return { node: group, slots, priceTags, capacity: SHELF_CAPACITY, priceMultiplier: 1.0 };
    }

    if (itemType === 'shelf_super') {
      const { group, slots, priceTags } = createSuperShelf({
        name: id,
        whiteGlossMat,
        goldTrimMat,
        ledMat: warmLedMat,
      });
      group.position.copy(pos);
      group.rotation.y = rotY;
      return { node: group, slots, priceTags, capacity: SUPER_SHELF_CAPACITY, priceMultiplier: 1.35 };
    }

    if (itemType === 'self_checkout') {
      const node = loadHeroAssetOrFallback(scene, 'self_checkout.glb', pos, createSelfCheckoutFallback, {
        rotationY: rotY,
        targetHeight: 1.65,
        parent: null,
      });
      return { node, slots: null, capacity: 0, priceMultiplier: 1.0 };
    }

    if (itemType === 'aesthetic_device') {
      const node = loadHeroAssetOrFallback(scene, 'aesthetic_device.glb', pos, createAestheticDeviceFallback, {
        rotationY: rotY,
        targetHeight: 1.72,
        parent: null,
      });
      return { node, slots: null, capacity: 0, priceMultiplier: 1.0 };
    }

    if (itemType === 'health_pod') {
      const node = loadHeroAssetOrFallback(scene, 'health_pod.glb', pos, createHealthPodFallback, {
        rotationY: rotY,
        targetHeight: 1.85,
        parent: null,
      });
      return { node, slots: null, capacity: 0, priceMultiplier: 1.0 };
    }

    if (itemType === 'beauty_vending') {
      const node = loadHeroAssetOrFallback(scene, 'beauty_vending.glb', pos, createBeautyVendingFallback, {
        rotationY: rotY,
        targetHeight: 2.35,
        parent: null,
      });
      return { node, slots: null, capacity: 0, priceMultiplier: 1.0 };
    }

    let node = null;
    if (itemType.startsWith('decor_') && itemType !== 'decor_rug') {
      node = createDecorationMesh(itemType);
    } else if (itemType === 'glass_showcase') {
      node = createGlassShowcase({ name: id, whiteGlossMat, goldTrimMat, ledMat: warmLedMat });
    } else if (itemType === 'vanity_mirror') {
      node = createVanityMirrorStation();
    } else if (itemType === 'plant_pot') {
      node = createDecorativePlant();
    } else if (itemType === 'waiting_chair') {
      node = createWaitingChair();
    } else if (itemType === 'side_table') {
      node = createDisplaySideTable();
    } else if (itemType === 'decor_rug') {
      node = createDecorRug();
    } else {
      node = createDecorativePlant();
    }

    node.name = `${spec.label}_${id}`;
    node.position.copy(pos);
    node.rotation.y = rotY;
    return { node, slots: null, priceTags: null, capacity: 0, priceMultiplier: 1.0 };
  }

  function spawnPlacedItem({
    id,
    type,
    x = 18,
    y = 0,
    z = 0,
    rotY = 0,
    stockByProduct = null,
  }) {
    const spec = FURNITURE_SPECS[type];
    if (!spec) return null;

    const itemId = id || `${type}_${placedSeq++}`;
    const existingNumMatch = /_(\d+)$/.exec(itemId);
    if (existingNumMatch) {
      placedSeq = Math.max(placedSeq, Number(existingNumMatch[1]) + 1);
    }

    if (placedItemsMap.has(itemId)) {
      removePlacedItemVisual(itemId);
    }

    const pos = new THREE.Vector3(x, y, z);
    const built = buildDynamicItemVisual(type, itemId, pos, rotY);
    const { node, slots, priceTags, capacity, priceMultiplier } = built;

    furnitureGroup.add(node);

    let colliderBox = null;
    if (spec.hasCollider) {
      colliderBox = new THREE.Box3().setFromObject(node);
      colliders.push(colliderBox);
    }

    const isShelf = spec.category === 'shelf';
    const isMachine = spec.category === 'machine';

    registerInteractive(
      node,
      {
        id: itemId,
        type: isShelf ? 'shelf' : isMachine ? 'machine' : 'placed_prop',
        itemType: type,
        isPlaced: true,
        stock: 0,
        maxStock: capacity || 0,
        priceMultiplier,
        label: isShelf
          ? `Reabastecer ${spec.label}`
          : `${spec.label} (M para mover)`,
      },
      interactiveObjects,
    );

    if (isShelf && Array.isArray(priceTags)) {
      priceTags.forEach((tagEntry) => {
        registerInteractive(
          tagEntry.tagGroup,
          {
            id: `${itemId}_price_${tagEntry.tierIdx}`,
            type: 'shelf_price',
            shelfId: itemId,
            tierIdx: tagEntry.tierIdx,
            productId: null,
            label: 'Cambiar precio en estante',
          },
          interactiveObjects,
        );
      });
    }

    const record = {
      id: itemId,
      type,
      category: spec.category,
      node,
      colliderBox,
      slots,
      priceTags: priceTags || [],
      capacity,
      priceMultiplier,
      inUseBy: null,
    };
    placedItemsMap.set(itemId, record);

    if (isShelf && Array.isArray(slots)) {
      shelvesRegistry.set(itemId, {
        id: itemId,
        type,
        group: node,
        slots,
        priceTags: priceTags || [],
        capacity,
        priceMultiplier,
      });

      if (stockByProduct && typeof stockByProduct === 'object') {
        Object.entries(stockByProduct).forEach(([pid, qty]) => {
          const count = Math.max(0, Math.floor(Number(qty) || 0));
          for (let u = 0; u < count; u++) {
            addUnitToShelfSlot(pid, itemId);
          }
        });
      }
      refreshShelfPriceTags(itemId);
    }

    return {
      id: itemId,
      type,
      x: pos.x,
      y: pos.y,
      z: pos.z,
      rotY,
      priceMultiplier,
      stockByProduct: stockByProduct ? { ...stockByProduct } : {},
    };
  }

  function removePlacedItemVisual(itemId) {
    const rec = placedItemsMap.get(itemId);
    if (!rec) return false;
    placedItemsMap.delete(itemId);
    shelvesRegistry.delete(itemId);
    if (Array.isArray(rec.priceTags)) {
      rec.priceTags.forEach((t) => {
        unregisterInteractive(t.tagGroup, interactiveObjects);
        if (t.mat?.map) t.mat.map.dispose();
      });
    }
    unregisterInteractive(rec.node, interactiveObjects);

    if (rec.colliderBox) {
      const cIdx = colliders.indexOf(rec.colliderBox);
      if (cIdx !== -1) {
        colliders.splice(cIdx, 1);
      }
    }
    if (rec.node.parent) {
      rec.node.parent.remove(rec.node);
    }
    return true;
  }

  function relocateExistingItem(itemId, x, z, rotY, y = 0) {
    const rec = placedItemsMap.get(itemId);
    if (!rec) return null;
    const floorY = Number.isFinite(y) ? y : 0;
    rec.node.position.set(x, floorY, z);
    rec.node.rotation.y = rotY;

    if (rec.colliderBox) {
      rec.colliderBox.setFromObject(rec.node);
    }
    return {
      id: itemId,
      type: rec.type,
      x,
      y: floorY,
      z,
      rotY,
      priceMultiplier: rec.priceMultiplier,
    };
  }

  function spawnSavedPlacedItems(savedList = []) {
    if (!Array.isArray(savedList)) return;
    savedList.forEach((item) => {
      if (!item || !item.id || !item.type || !FURNITURE_SPECS[item.type]) return;
      spawnPlacedItem({
        ...item,
        rotY: Number.isFinite(item.rotY)
          ? Number(item.rotY)
          : Number.isFinite(item.rotationY)
            ? Number(item.rotationY)
            : 0,
      });
    });
  }

  function getMachinesByType(machineType) {
    const result = [];
    placedItemsMap.forEach((rec) => {
      if (rec.type === machineType) {
        result.push({
          id: rec.id,
          type: rec.type,
          node: rec.node,
          worldPos: rec.node.position.clone(),
          rotY: rec.node.rotation.y,
          get inUseBy() {
            return rec.inUseBy;
          },
          set inUseBy(val) {
            rec.inUseBy = val;
          },
        });
      }
    });
    return result;
  }

  function getAllShelves() {
    const list = [];
    shelvesRegistry.forEach((entry) => {
      list.push({
        id: entry.id,
        type: entry.type,
        group: entry.group,
        worldPos: entry.group.position.clone(),
        rotY: entry.group.rotation.y,
        capacity: entry.capacity,
        priceMultiplier: entry.priceMultiplier,
      });
    });
    return list;
  }

  // 8. Modo de Colocación 3D (soporta Planta Baja y 2º Piso)
  let activeStoreBounds = null;
  const placementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const placementPlaneFloor2 = new THREE.Plane(new THREE.Vector3(0, 1, 0), -4.6);
  const placementRaycaster = new THREE.Raycaster();
  const placementPointerNdc = new THREE.Vector2(0, -0.15);
  const placementHitPoint = new THREE.Vector3();
  const placementForward = new THREE.Vector3();

  const ghostValidMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const ghostInvalidMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });

  const placementState = {
    active: false,
    queue: [],
    current: null,
    ghostRoot: null,
    x: 18.5,
    y: 0,
    z: 2.5,
    rotY: 0,
    valid: false,
    reason: 'ok',
    pointerMoved: false,
    callbacks: null,
  };

  function setStoreBounds(bounds) {
    activeStoreBounds = bounds || null;
    updateAutoStorageRackPosition();
  }

  function bindPlacementCallbacks(callbacks = {}) {
    placementState.callbacks = callbacks;
  }

  function buildGhostPreview(itemType) {
    const built = buildDynamicItemVisual(itemType, 'ghost_preview', new THREE.Vector3(18.5, 0, 2.5), 0);
    const root = built.node;
    root.name = 'PlacementGhost';
    root.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false;
        child.receiveShadow = false;
        child.material = ghostValidMat;
      }
    });
    scene.add(root);
    return root;
  }

  function clearGhostPreview() {
    if (placementState.ghostRoot) {
      if (placementState.ghostRoot.parent) {
        placementState.ghostRoot.parent.remove(placementState.ghostRoot);
      }
      placementState.ghostRoot = null;
    }
  }

  function syncSellPlacementButton() {
    if (typeof document === 'undefined') return;
    const bar = document.getElementById('placement-bar');
    if (!bar) return;
    const actionsEl = bar.querySelector('.placement-actions');
    if (!actionsEl) return;

    let sellBtn = document.getElementById('placement-sell-btn');
    const current = placementState.current;
    const spec = current ? FURNITURE_SPECS[current.itemType] : null;
    const canSell = Boolean(
      placementState.active &&
        current?.mode === 'relocate' &&
        current?.existingId &&
        spec &&
        (spec.category === 'prop' || spec.category === 'rug') &&
        (spec.cost || 0) > 0,
    );

    if (!canSell) {
      if (sellBtn) sellBtn.style.display = 'none';
      return;
    }

    const refund = Math.round((spec.cost * 0.5) * 100) / 100;
    if (!sellBtn) {
      sellBtn = document.createElement('button');
      sellBtn.id = 'placement-sell-btn';
      sellBtn.type = 'button';
      sellBtn.className = 'placement-sell-btn';
      sellBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sellActiveRelocatedItem();
      });
      actionsEl.appendChild(sellBtn);
    }
    sellBtn.textContent = `Guardar/Vender (${formatMoney(refund)})`;
    sellBtn.style.display = 'inline-flex';
  }

  function sellPlacedItem(itemId) {
    const rec = placedItemsMap.get(itemId);
    if (!rec) return { ok: false, reason: 'not_found' };
    const spec = FURNITURE_SPECS[rec.type];
    const refund = Math.round((((spec?.cost || 150) * 0.5) + Number.EPSILON) * 100) / 100;
    const points = spec?.decorPoints || 0;

    removePlacedItemVisual(itemId);
    removePlacedItem(itemId);
    if (refund > 0) addMoney(refund);
    if (points > 0) addDecorScore(-points);

    return { ok: true, id: itemId, refund, pointsLost: points };
  }

  function sellActiveRelocatedItem() {
    if (!placementState.active || !placementState.current) return { ok: false };
    const current = placementState.current;
    if (current.mode !== 'relocate' || !current.existingId) return { ok: false };

    const res = sellPlacedItem(current.existingId);
    if (res.ok) {
      clearGhostPreview();
      placementState.active = false;
      placementState.current = null;
      activateNextInQueue();
    }
    return res;
  }

  function notifyPlacementChange() {
    syncSellPlacementButton();
    if (typeof placementState.callbacks?.onStateChange === 'function') {
      const spec = placementState.current ? FURNITURE_SPECS[placementState.current.itemType] : null;
      const canSell = Boolean(
        placementState.active &&
          placementState.current?.mode === 'relocate' &&
          spec &&
          (spec.category === 'prop' || spec.category === 'rug') &&
          (spec.cost || 0) > 0,
      );
      placementState.callbacks.onStateChange({
        active: placementState.active,
        itemType: placementState.current?.itemType || null,
        label: placementState.current
          ? (spec?.label || placementState.current.itemType)
          : '',
        mode: placementState.current?.mode || 'new',
        existingId: placementState.current?.existingId || null,
        canSell,
        sellRefund: canSell ? Math.round((spec.cost * 0.5) * 100) / 100 : 0,
        remaining: placementState.queue.length + (placementState.current ? 1 : 0),
        valid: placementState.valid,
        reason: placementState.reason,
        x: placementState.x,
        z: placementState.z,
      });
    }
  }

  function getActiveColliderBoxes(excludeId = null) {
    const excludeRec = excludeId ? placedItemsMap.get(excludeId) : null;
    return colliders.filter((box) => box && (!excludeRec || box !== excludeRec.colliderBox));
  }

  function findInitialValidSpot(itemType, rotY = 0, excludeId = null) {
    const boxes = getActiveColliderBoxes(excludeId);
    const preferred = [
      [21.5, 3.5],
      [16.5, 4.5],
      [20.0, 0.5],
      [18.5, -5.0],
      [16.0, 2.0],
      [18.5, 2.5],
      [21.5, -0.5],
      [15.5, 5.0],
    ];
    const rot90 = (rotY + Math.PI / 2) % (Math.PI * 2);
    for (let i = 0; i < preferred.length; i++) {
      const [px, pz] = preferred[i];
      const checkA = snapAndValidatePlacement({
        x: px,
        y: 0,
        z: pz,
        rotY,
        itemType,
        existingBoxes: boxes,
        storeBounds: activeStoreBounds,
      });
      if (!checkA.valid) continue;
      const checkB = snapAndValidatePlacement({
        x: px,
        y: 0,
        z: pz,
        rotY: rot90,
        itemType,
        existingBoxes: boxes,
        storeBounds: activeStoreBounds,
      });
      if (checkB.valid) return { x: checkA.x, y: 0, z: checkA.z };
    }
    for (let i = 0; i < preferred.length; i++) {
      const [px, pz] = preferred[i];
      const check = snapAndValidatePlacement({
        x: px,
        y: 0,
        z: pz,
        rotY,
        itemType,
        existingBoxes: boxes,
        storeBounds: activeStoreBounds,
      });
      if (check.valid) return { x: check.x, y: 0, z: check.z };
    }
    const maxScanX = Math.min(31.5, (activeStoreBounds?.maxX ?? 25.0) - 1.5);
    const minScanZ = Math.max(-10.5, (activeStoreBounds?.minZ ?? -8.0) + 1.5);
    const maxScanZ = Math.min(10.5, (activeStoreBounds?.maxZ ?? 8.0) - 1.5);
    for (let x = 14.0; x <= maxScanX; x += 1.0) {
      for (let z = minScanZ; z <= maxScanZ; z += 1.0) {
        const check = snapAndValidatePlacement({
          x,
          y: 0,
          z,
          rotY,
          itemType,
          existingBoxes: boxes,
          storeBounds: activeStoreBounds,
        });
        if (check.valid) return { x: check.x, y: 0, z: check.z };
      }
    }
    return { x: 18.5, y: 0, z: 2.5 };
  }

  function activateNextInQueue() {
    clearGhostPreview();
    const next = placementState.queue.shift();
    if (!next) {
      placementState.active = false;
      placementState.current = null;
      placementState.pointerMoved = false;
      document.body.dataset.placementActive = 'false';
      notifyPlacementChange();
      return false;
    }

    placementState.active = true;
    placementState.current = next;
    placementState.pointerMoved = false;
    placementState.rotY = Number.isFinite(next.initialRotY) ? next.initialRotY : 0;

    if (Number.isFinite(next.initialX) && Number.isFinite(next.initialZ)) {
      placementState.x = next.initialX;
      placementState.y = Number.isFinite(next.initialY) ? next.initialY : 0;
      placementState.z = next.initialZ;
    } else {
      const spot = findInitialValidSpot(next.itemType, placementState.rotY, next.existingId || null);
      placementState.x = spot.x;
      placementState.y = spot.y || 0;
      placementState.z = spot.z;
    }

    placementState.ghostRoot = buildGhostPreview(next.itemType);
    placementState.ghostRoot.position.set(placementState.x, placementState.y, placementState.z);
    placementState.ghostRoot.rotation.y = placementState.rotY;
    document.body.dataset.placementActive = 'true';
    validateCurrentGhost();
    notifyPlacementChange();
    return true;
  }

  function validateCurrentGhost() {
    if (!placementState.active || !placementState.current || !placementState.ghostRoot) return;
    const boxes = getActiveColliderBoxes(placementState.current.existingId || null);
    const check = snapAndValidatePlacement({
      x: placementState.x,
      y: placementState.y,
      z: placementState.z,
      rotY: placementState.rotY,
      itemType: placementState.current.itemType,
      existingBoxes: boxes,
      storeBounds: activeStoreBounds,
    });
    placementState.x = check.x;
    placementState.y = check.y;
    placementState.z = check.z;
    placementState.valid = check.valid;
    placementState.reason = check.reason;

    placementState.ghostRoot.position.set(check.x, check.y, check.z);
    placementState.ghostRoot.rotation.y = placementState.rotY;

    const targetMat = check.valid ? ghostValidMat : ghostInvalidMat;
    placementState.ghostRoot.traverse((child) => {
      if (child.isMesh) {
        child.material = targetMat;
      }
    });
  }

  function startPlacementMode(itemTypeOrList, options = {}) {
    const list = Array.isArray(itemTypeOrList) ? itemTypeOrList : [itemTypeOrList];
    list.forEach((entry) => {
      if (!entry) return;
      const itemType = typeof entry === 'string' ? entry : entry.itemType;
      if (!FURNITURE_SPECS[itemType]) return;
      placementState.queue.push({
        itemType,
        mode: 'new',
        onConfirm: typeof entry === 'object' ? entry.onConfirm : options.onConfirm,
        onCancel: typeof entry === 'object' ? entry.onCancel : options.onCancel,
      });
    });

    if (!placementState.active) {
      activateNextInQueue();
    } else {
      notifyPlacementChange();
    }
  }

  function startRelocatePlacedItem(itemId) {
    const rec = placedItemsMap.get(itemId);
    if (!rec) return false;
    if (placementState.active) return false;

    const origPos = { x: rec.node.position.x, y: rec.node.position.y, z: rec.node.position.z };
    const origRotY = rec.node.rotation.y;
    rec.node.visible = false;

    placementState.queue.unshift({
      itemType: rec.type,
      mode: 'relocate',
      existingId: itemId,
      origPos,
      origRotY,
      initialX: origPos.x,
      initialY: origPos.y,
      initialZ: origPos.z,
      initialRotY: origRotY,
    });
    activateNextInQueue();
    return true;
  }

  function setPlacementPointerNdc(ndcX, ndcY) {
    placementPointerNdc.set(
      THREE.MathUtils.clamp(ndcX, -0.95, 0.95),
      THREE.MathUtils.clamp(ndcY, -0.95, 0.95),
    );
    if (placementState.active) {
      placementState.pointerMoved = true;
    }
  }

  function updatePlacement(camera) {
    if (!placementState.active || !placementState.current || !camera) return;

    const onFloor2 = Boolean(activeStoreBounds?.hasSecondFloor && camera.position.y > 3.2);
    const activePlane = onFloor2 ? placementPlaneFloor2 : placementPlane;
    const targetY = onFloor2 ? 4.6 : 0;
    const minXBound = onFloor2 ? (activeStoreBounds?.floor2?.minX ?? 18.0) : 11.2;
    const maxXBound = onFloor2
      ? (activeStoreBounds?.floor2?.maxX ?? 33.0)
      : (activeStoreBounds?.maxX ?? 24.8);
    const minZBound = onFloor2
      ? (activeStoreBounds?.floor2?.minZ ?? -10.5)
      : (activeStoreBounds?.minZ ?? -7.6);
    const maxZBound = onFloor2
      ? (activeStoreBounds?.floor2?.maxZ ?? 4.5)
      : (activeStoreBounds?.maxZ ?? 7.6);

    const insideStore = camera.position.x >= 11.5;
    let moved = false;

    if (placementState.pointerMoved || insideStore) {
      placementRaycaster.setFromCamera(placementPointerNdc, camera);
      const hit = placementRaycaster.ray.intersectPlane(activePlane, placementHitPoint);
      if (hit) {
        const dist = camera.position.distanceTo(hit);
        if (
          dist <= 28 &&
          hit.x >= minXBound &&
          hit.x <= maxXBound &&
          hit.z >= minZBound &&
          hit.z <= maxZBound
        ) {
          placementState.x = hit.x;
          placementState.y = targetY;
          placementState.z = hit.z;
          moved = true;
        }
      }

      if (!moved && insideStore) {
        camera.getWorldDirection(placementForward);
        placementForward.y = 0;
        if (placementForward.lengthSq() > 0.001) {
          placementForward.normalize();
        } else {
          placementForward.set(1, 0, 0);
        }
        placementState.x = camera.position.x + placementForward.x * 3.0;
        placementState.y = targetY;
        placementState.z = camera.position.z + placementForward.z * 3.0;
        moved = true;
      }
    }

    if (moved) {
      placementState.x = THREE.MathUtils.clamp(placementState.x, minXBound + 0.6, maxXBound - 0.8);
      placementState.z = THREE.MathUtils.clamp(placementState.z, minZBound + 0.7, maxZBound - 0.7);
    }

    const prevValid = placementState.valid;
    const prevReason = placementState.reason;
    validateCurrentGhost();
    if (prevValid !== placementState.valid || prevReason !== placementState.reason) {
      notifyPlacementChange();
    }
  }

  function rotatePlacement() {
    if (!placementState.active) return false;
    placementState.rotY = (placementState.rotY + Math.PI / 2) % (Math.PI * 2);
    validateCurrentGhost();
    notifyPlacementChange();
    return true;
  }

  function confirmPlacement() {
    if (!placementState.active || !placementState.current) {
      return { ok: false, reason: 'inactive' };
    }
    validateCurrentGhost();
    if (!placementState.valid) {
      return { ok: false, reason: placementState.reason };
    }

    const current = placementState.current;
    let savedRecord = null;

    if (current.mode === 'relocate' && current.existingId) {
      const rec = placedItemsMap.get(current.existingId);
      if (rec) rec.node.visible = true;
      savedRecord = relocateExistingItem(
        current.existingId,
        placementState.x,
        placementState.z,
        placementState.rotY,
        placementState.y,
      );
      if (savedRecord && typeof placementState.callbacks?.onItemRelocated === 'function') {
        placementState.callbacks.onItemRelocated(savedRecord);
      }
    } else {
      savedRecord = spawnPlacedItem({
        type: current.itemType,
        x: placementState.x,
        y: placementState.y,
        z: placementState.z,
        rotY: placementState.rotY,
      });
      if (savedRecord && typeof current.onConfirm === 'function') {
        current.onConfirm(savedRecord);
      }
      if (savedRecord && typeof placementState.callbacks?.onItemPlaced === 'function') {
        placementState.callbacks.onItemPlaced(savedRecord);
      }
    }

    activateNextInQueue();
    return { ok: true, item: savedRecord };
  }

  function cancelPlacement() {
    if (!placementState.active || !placementState.current) return false;
    const current = placementState.current;
    if (current.mode === 'relocate' && current.existingId) {
      const rec = placedItemsMap.get(current.existingId);
      if (rec) {
        rec.node.visible = true;
      }
      activateNextInQueue();
      return true;
    }

    if (typeof current.onCancel === 'function') {
      current.onCancel(current);
    }
    if (typeof placementState.callbacks?.onItemCancelled === 'function') {
      placementState.callbacks.onItemCancelled(current);
    }
    activateNextInQueue();
    return true;
  }

  // 9. Gestión dinámica de cajas de suministros
  const boxesById = new Map();
  let carriedBox = null;
  let boxSeq = 1;

  const RECEPTION_XS = [21.8, 22.6, 23.4];
  const RECEPTION_ZS = [6.4];

  function findNextBoxPosition() {
    const activeBoxes = Array.from(boxesById.values()).filter(
      (b) => b !== carriedBox && b.visible && b.parent === furnitureGroup,
    );

    for (let layer = 0; layer < 4; layer++) {
      const targetY = 0.05 + layer * 0.47;
      for (let zi = 0; zi < RECEPTION_ZS.length; zi++) {
        for (let xi = 0; xi < RECEPTION_XS.length; xi++) {
          const cx = RECEPTION_XS[xi];
          const cz = RECEPTION_ZS[zi];
          const occupied = activeBoxes.some((b) => {
            return (
              Math.abs(b.position.x - cx) < 0.62 &&
              Math.abs(b.position.z - cz) < 0.62 &&
              Math.abs(b.position.y - targetY) < 0.35
            );
          });
          if (!occupied) {
            return { x: cx, y: targetY, z: cz };
          }
        }
      }
    }
    return { x: 22.6, y: 0.05, z: 6.4 };
  }

  const innerCardboardMat = new THREE.MeshStandardMaterial({
    color: 0x8f6234,
    roughness: 0.9,
    metalness: 0.02,
  });

  const activeTransfers = [];
  let audioCtx = null;

  function playSoftPopSound(reverse = false) {
    if (GameState?.soundMuted || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(reverse ? 560 : 390, now);
      osc.frequency.exponentialRampToValueAtTime(reverse ? 320 : 690, now + 0.09);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // Ignorar audio bloqueado antes de gesto de usuario
    }
  }

  function animateProductTransfer(fromPos, toPos, productId = 'blush', onComplete = null) {
    const startWorld = fromPos instanceof THREE.Vector3 ? fromPos.clone() : new THREE.Vector3(fromPos.x || 0, fromPos.y || 0, fromPos.z || 0);
    const endWorld = toPos instanceof THREE.Vector3 ? toPos.clone() : new THREE.Vector3(toPos.x || 0, toPos.y || 0, toPos.z || 0);

    if (typeof window === 'undefined') {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    const flyingMesh = createProductMesh(productId, { mode: 'shelf', variantIndex: 0 });
    flyingMesh.position.copy(startWorld);
    flyingMesh.scale.setScalar(0.88);
    furnitureGroup.add(flyingMesh);
    playSoftPopSound(false);

    activeTransfers.push({
      mesh: flyingMesh,
      from: startWorld,
      to: endWorld,
      elapsed: 0,
      duration: 0.32,
      onComplete,
    });
  }

  function updateBoxVisualLabel(boxGroup) {
    const { productId, count, maxCount, labelMat } = boxGroup.userData;
    if (!labelMat) return;
    const oldTex = labelMat.map;
    const nextTex = createBoxLabelTexture(productId, count, maxCount);
    if (nextTex) {
      labelMat.map = nextTex;
      labelMat.needsUpdate = true;
    }
    if (oldTex) oldTex.dispose();
  }

  function syncBoxInnerMeshes(boxGroup) {
    const count = Math.max(0, Number(boxGroup?.userData?.count) || 0);
    const innerMeshes = boxGroup?.userData?.innerMeshes;
    if (Array.isArray(innerMeshes)) {
      innerMeshes.forEach((mesh, idx) => {
        mesh.visible = idx < count;
      });
    }
    updateBoxVisualLabel(boxGroup);
  }

  function applyBoxFlapPose(boxGroup) {
    const progress = Number(boxGroup?.userData?.openProgress) || 0;
    const flaps = boxGroup?.userData?.flaps;
    const angle = THREE.MathUtils.degToRad(115) * progress;
    if (flaps) {
      if (flaps.left) flaps.left.rotation.z = angle;
      if (flaps.right) flaps.right.rotation.z = -angle;
      if (flaps.back) flaps.back.rotation.x = -angle;
      if (flaps.front) flaps.front.rotation.x = angle;
    }
    if (boxGroup?.userData?.tapeStrip) {
      boxGroup.userData.tapeStrip.visible = progress < 0.05;
    }
  }

  function createSupplyBoxMesh(boxId, productId, count, maxCount, pos, options = {}) {
    const boxGroup = new THREE.Group();
    boxGroup.name = `SupplyBox_${boxId}`;
    boxGroup.position.set(pos.x, pos.y, pos.z);

    const w = 0.56;
    const h = 0.44;
    const d = 0.56;
    const wallT = 0.024;
    const innerY = 0.045;
    const initialOpen = Boolean(options.isOpen);

    // Base + interior hueco + 4 paredes externas
    const bottom = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), cardboardMat);
    bottom.position.y = 0.02;
    bottom.castShadow = true;
    bottom.receiveShadow = true;
    boxGroup.add(bottom);

    const innerFloor = new THREE.Mesh(new THREE.BoxGeometry(w - wallT * 2, 0.012, d - wallT * 2), innerCardboardMat);
    innerFloor.position.y = 0.042;
    boxGroup.add(innerFloor);

    const wallDefs = [
      { size: [wallT, h - 0.02, d], pos: [-w / 2 + wallT / 2, h / 2 + 0.01, 0] },
      { size: [wallT, h - 0.02, d], pos: [w / 2 - wallT / 2, h / 2 + 0.01, 0] },
      { size: [w - wallT * 2, h - 0.02, wallT], pos: [0, h / 2 + 0.01, -d / 2 + wallT / 2] },
      { size: [w - wallT * 2, h - 0.02, wallT], pos: [0, h / 2 + 0.01, d / 2 - wallT / 2] },
    ];
    wallDefs.forEach((wd) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(...wd.size), cardboardMat);
      wall.position.set(...wd.pos);
      wall.castShadow = true;
      wall.receiveShadow = true;
      boxGroup.add(wall);
    });

    // 4 solapas articuladas en la parte superior
    const flapW = 0.27;
    const flapT = 0.014;
    const makeFlap = (hx, hy, hz, ox, oz, sx, sz) => {
      const hinge = new THREE.Group();
      hinge.position.set(hx, hy, hz);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(sx, flapT, sz), cardboardMat);
      leaf.position.set(ox, 0, oz);
      leaf.castShadow = true;
      hinge.add(leaf);
      boxGroup.add(hinge);
      return hinge;
    };

    const flaps = {
      left: makeFlap(-w / 2 + 0.01, h + 0.014, 0, flapW / 2, 0, flapW, d - 0.02),
      right: makeFlap(w / 2 - 0.01, h + 0.014, 0, -flapW / 2, 0, flapW, d - 0.02),
      back: makeFlap(0, h + 0.002, -d / 2 + 0.01, 0, flapW / 2, w - 0.04, flapW),
      front: makeFlap(0, h + 0.002, d / 2 - 0.01, 0, -flapW / 2, w - 0.04, flapW),
    };

    const tapeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.016, 0.095), tapeMat);
    tapeStrip.position.y = h + 0.026;
    boxGroup.add(tapeStrip);

    // 8 cosméticos 3D reales ordenados en cuadrícula 2x4 dentro de la caja
    const innerMeshes = [];
    const innerSlotLocalPositions = [];
    const innerXs = [-0.11, 0.11];
    const innerZs = [-0.165, -0.055, 0.055, 0.165];
    let slotIdx = 0;
    for (let xi = 0; xi < innerXs.length; xi++) {
      for (let zi = 0; zi < innerZs.length; zi++) {
        const localPos = new THREE.Vector3(innerXs[xi], innerY, innerZs[zi]);
        innerSlotLocalPositions.push(localPos);
        const itemMesh = createProductMesh(productId, { mode: 'closed', variantIndex: slotIdx });
        itemMesh.position.copy(localPos);
        itemMesh.scale.setScalar(0.62);
        itemMesh.visible = slotIdx < count;
        boxGroup.add(itemMesh);
        innerMeshes.push(itemMesh);
        slotIdx += 1;
      }
    }

    // Etiquetas exteriores nítidas en los 4 costados verticales de la caja
    const labelTex = createBoxLabelTexture(productId, count, maxCount);
    const labelMat = new THREE.MeshStandardMaterial({
      ...(labelTex ? { map: labelTex } : {}),
      roughness: 0.45,
    });

    const sideLabelSpecs = [
      { pos: [-w / 2 - 0.003, 0.22, 0], rotY: -Math.PI / 2 },
      { pos: [w / 2 + 0.003, 0.22, 0], rotY: Math.PI / 2 },
      { pos: [0, 0.22, -d / 2 - 0.003], rotY: Math.PI },
      { pos: [0, 0.22, d / 2 + 0.003], rotY: 0 },
    ];
    sideLabelSpecs.forEach((spec) => {
      const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.22), labelMat);
      labelPlane.rotation.y = spec.rotY;
      labelPlane.position.set(...spec.pos);
      boxGroup.add(labelPlane);
    });

    registerInteractive(
      boxGroup,
      {
        id: boxId,
        type: 'box',
        productId,
        count,
        maxCount,
        isOpen: initialOpen,
        openProgress: initialOpen ? 1 : 0,
        flaps,
        tapeStrip,
        innerMeshes,
        innerSlotLocalPositions,
        labelMat,
        label: initialOpen ? 'Recoger caja (Abierta)' : 'Recoger caja · [F] Abrir solapas',
      },
      interactiveObjects,
    );

    applyBoxFlapPose(boxGroup);
    furnitureGroup.add(boxGroup);
    boxesById.set(boxId, boxGroup);
    return boxGroup;
  }

  function spawnSupplyBox(productId = 'blush', count = 8, customPos = null, options = {}) {
    const id = `box_${boxSeq++}`;
    const pos = customPos || findNextBoxPosition();
    const qty = Math.max(0, Math.round(Number(count) || 8));
    const maxQty = Math.max(8, qty);
    return createSupplyBoxMesh(id, productId, qty, maxQty, pos, options);
  }

  createSupplyBoxMesh('box_starter', 'blush', 8, 8, { x: 21.8, y: 0.05, z: 6.4 });

  scene.add(furnitureGroup);

  function bindInteractiveList(sharedList) {
    if (!Array.isArray(sharedList)) return;
    interactiveObjects.forEach((item) => {
      if (!sharedList.includes(item)) {
        sharedList.push(item);
      }
    });
    interactiveObjects = sharedList;
  }

  function updateRegisterDisplay(text) {
    const nextTex = createRegisterScreenTexture(String(text || '$0.00'));
    if (nextTex) {
      registerScreenMat.map = nextTex;
      registerScreenMat.needsUpdate = true;
    }
    if (registerScreenTex) registerScreenTex.dispose();
    registerScreenTex = nextTex;
  }

  function refreshShelfPriceTags(shelfId = 'shelf_1', productsMap = GameState?.products) {
    const entry = shelvesRegistry.get(shelfId);
    if (!entry || !Array.isArray(entry.priceTags)) return;

    entry.priceTags.forEach((tagEntry) => {
      const start = tagEntry.tierIdx * tagEntry.colsPerTier;
      const end = start + tagEntry.colsPerTier;
      const tierCounts = {};
      let dominantPid = null;
      let maxFound = 0;

      for (let idx = start; idx < end && idx < entry.slots.length; idx++) {
        const pid = entry.slots[idx]?.productId;
        if (!pid) continue;
        tierCounts[pid] = (tierCounts[pid] || 0) + 1;
        if (tierCounts[pid] > maxFound) {
          maxFound = tierCounts[pid];
          dominantPid = pid;
        }
      }

      tagEntry.productId = dominantPid;
      if (!dominantPid) {
        tagEntry.tagGroup.visible = false;
        tagEntry.tagGroup.userData.productId = null;
        return;
      }

      const prod = productsMap?.[dominantPid] || { id: dominantPid, name: dominantPid, unitCost: 2, marketPrice: 4.5, sellPrice: 4.5 };
      const fairness = evaluatePriceFairness(prod);
      const oldTex = tagEntry.mat.map;
      const nextTex = createShelfPriceTagTexture(prod, fairness);
      if (nextTex) {
        tagEntry.mat.map = nextTex;
        tagEntry.mat.needsUpdate = true;
      }
      if (oldTex) oldTex.dispose();

      tagEntry.tagGroup.visible = true;
      tagEntry.tagGroup.userData.productId = dominantPid;
      tagEntry.tagGroup.userData.shelfId = shelfId;
      tagEntry.tagGroup.userData.label = `Cambiar precio: ${prod.name} ($${Number(prod.sellPrice).toFixed(2)})`;
    });
  }

  function refreshAllPriceTags(productsMap = GameState?.products) {
    shelvesRegistry.forEach((_, shelfId) => {
      refreshShelfPriceTags(shelfId, productsMap);
    });
  }

  function addUnitToShelfSlot(productId, shelfId = 'shelf_1') {
    const entry = shelvesRegistry.get(shelfId);
    if (!entry) return null;
    const emptySlot = entry.slots.find((s) => s.productId === null);
    if (!emptySlot) return null;
    const mesh = createProductMesh(productId, { mode: 'shelf', variantIndex: emptySlot.index });
    emptySlot.anchor.add(mesh);
    emptySlot.productId = productId;
    emptySlot.mesh = mesh;
    entry.group.userData.stock = entry.slots.filter((s) => s.productId !== null).length;
    return emptySlot;
  }

  function setShelfStock(shelfId, count, productId = 'blush') {
    const entry = shelvesRegistry.get(shelfId);
    if (!entry) return 0;
    const current = entry.slots.filter((s) => s.productId !== null).length;
    const target = Math.max(0, Math.min(entry.capacity, Math.round(count)));

    if (target > current) {
      for (let i = current; i < target; i++) {
        addUnitToShelfSlot(productId, shelfId);
      }
    } else if (target < current) {
      let toRemove = current - target;
      for (let i = entry.slots.length - 1; i >= 0 && toRemove > 0; i--) {
        if (entry.slots[i].productId !== null) {
          entry.slots[i].anchor.remove(entry.slots[i].mesh);
          entry.slots[i].mesh = null;
          entry.slots[i].productId = null;
          toRemove -= 1;
        }
      }
    }
    const finalCount = entry.slots.filter((s) => s.productId !== null).length;
    entry.group.userData.stock = finalCount;
    refreshShelfPriceTags(shelfId);
    return finalCount;
  }

  function populateShelfFromSavedState(productsMap, savedPlacedItems = []) {
    const placedTotalsByProduct = {};
    if (Array.isArray(savedPlacedItems)) {
      savedPlacedItems.forEach((item) => {
        if (!item?.stockByProduct) return;
        Object.entries(item.stockByProduct).forEach(([pid, qty]) => {
          placedTotalsByProduct[pid] = (placedTotalsByProduct[pid] || 0) + Math.max(0, Math.floor(Number(qty) || 0));
        });
      });
    }

    const starterShelves = starterShelfIds
      .map((shelfId) => shelvesRegistry.get(shelfId))
      .filter(Boolean);

    Object.values(productsMap || {}).forEach((prod) => {
      if (!prod || !prod.shelfStock) return;
      const totalSaved = Math.max(0, Math.floor(Number(prod.shelfStock) || 0));
      const alreadyInPlaced = placedTotalsByProduct[prod.id] || 0;
      const unitsForStarter = Math.max(0, totalSaved - alreadyInPlaced);
      for (let i = 0; i < unitsForStarter; i++) {
        const shelf = starterShelves
          .filter((entry) => entry.slots.some((slot) => slot.productId === null))
          .sort((a, b) => {
            const aFilled = a.slots.filter((slot) => slot.productId !== null).length / a.capacity;
            const bFilled = b.slots.filter((slot) => slot.productId !== null).length / b.capacity;
            return aFilled - bFilled;
          })[0];
        if (!shelf || !addUnitToShelfSlot(prod.id, shelf.id)) break;
      }
    });
    refreshAllPriceTags(productsMap);
  }

  function getShelfInventory(shelfId = 'shelf_1') {
    const entry = shelvesRegistry.get(shelfId);
    if (!entry) return { total: 0, capacity: SHELF_CAPACITY, counts: {}, priceMultiplier: 1.0 };
    const counts = {};
    let total = 0;
    entry.slots.forEach((slot) => {
      if (slot.productId) {
        counts[slot.productId] = (counts[slot.productId] || 0) + 1;
        total += 1;
      }
    });
    return {
      total,
      capacity: entry.capacity,
      counts,
      priceMultiplier: entry.priceMultiplier,
    };
  }

  function getTotalStoreInventory() {
    const counts = {};
    let total = 0;
    shelvesRegistry.forEach((entry) => {
      entry.slots.forEach((slot) => {
        if (slot.productId) {
          counts[slot.productId] = (counts[slot.productId] || 0) + 1;
          total += 1;
        }
      });
    });
    return { total, counts };
  }

  function consumeShelfItems(shelfId = 'shelf_1', requestedIds = []) {
    const entry = shelvesRegistry.get(shelfId);
    if (!entry) return [];
    const taken = [];
    requestedIds.forEach((pid) => {
      const slot = entry.slots.find((s) => s.productId === pid);
      if (slot) {
        slot.anchor.remove(slot.mesh);
        slot.mesh = null;
        slot.productId = null;
        taken.push(pid);
      }
    });
    entry.group.userData.stock = entry.slots.filter((s) => s.productId !== null).length;
    refreshShelfPriceTags(shelfId);
    return taken;
  }

  function pickupBox(boxId) {
    if (carriedBox) return null;
    const target = boxesById.get(boxId);
    if (!target || !target.visible) return null;

    carriedBox = target;
    unregisterInteractive(target, interactiveObjects);
    return target;
  }

  function dropCarriedBox() {
    if (!carriedBox) return null;
    const dropped = carriedBox;
    const boxId = dropped.userData?.id;
    const labelMat = dropped.userData?.labelMat;
    if (labelMat && labelMat.map) {
      labelMat.map.dispose();
    }
    if (dropped.parent) {
      dropped.parent.remove(dropped);
    }
    if (boxId) {
      boxesById.delete(boxId);
    }
    carriedBox = null;
    return dropped;
  }

  /** @param {string | null} [boxId] */
  function toggleBoxOpen(boxId = null) {
    const target = boxId ? boxesById.get(boxId) : carriedBox || null;
    if (!target) {
      return { ok: false, reason: 'no_box' };
    }
    target.userData.isOpen = !Boolean(target.userData.isOpen);
    target.userData.label = target.userData.isOpen
      ? 'Recoger caja (Abierta)'
      : 'Recoger caja · [F] Abrir solapas';
    playSoftPopSound(!target.userData.isOpen);
    return {
      ok: true,
      id: target.userData.id,
      isOpen: target.userData.isOpen,
      productId: target.userData.productId,
      count: target.userData.count,
    };
  }

  function getBoxSlotWorldPosition(boxGroup, slotIdx) {
    const worldPos = new THREE.Vector3();
    if (!boxGroup) return worldPos;
    boxGroup.updateMatrixWorld(true);
    const localPositions = boxGroup.userData?.innerSlotLocalPositions;
    const clampedIdx = Math.max(0, Math.min((localPositions?.length || 1) - 1, slotIdx));
    const localPos = localPositions?.[clampedIdx] || new THREE.Vector3(0, 0.2, 0);
    return worldPos.copy(localPos).applyMatrix4(boxGroup.matrixWorld);
  }

  function stockShelfFromCarriedBox(shelfId = 'shelf_1', options = {}) {
    const entry = shelvesRegistry.get(shelfId);
    if (!entry) {
      return { ok: false, reason: 'invalid_shelf' };
    }
    if (!carriedBox) {
      return { ok: false, reason: 'no_box' };
    }
    if (!carriedBox.userData.isOpen && !options.bypassLid) {
      return {
        ok: false,
        reason: 'box_closed',
        productId: carriedBox.userData.productId || 'blush',
        count: Math.max(0, Number(carriedBox.userData.count) || 0),
      };
    }

    const currentStock = entry.slots.filter((s) => s.productId !== null).length;
    const spaceLeft = entry.capacity - currentStock;
    if (spaceLeft <= 0) {
      return {
        ok: false,
        reason: 'full',
        shelfStock: currentStock,
        capacity: entry.capacity,
      };
    }

    const boxCount = Math.max(0, Number(carriedBox.userData.count) || 0);
    const productId = carriedBox.userData.productId || 'blush';
    const maxStep = Number.isFinite(options.count) ? Math.max(1, Math.floor(options.count)) : 1;
    const transfer = Math.min(boxCount, spaceLeft, maxStep);
    const shouldAnimate = !options.instant && typeof window !== 'undefined';

    let added = 0;
    for (let i = 0; i < transfer; i++) {
      const fromWorld = getBoxSlotWorldPosition(carriedBox, Math.max(0, boxCount - 1 - i));
      const placedSlot = addUnitToShelfSlot(productId, shelfId);
      if (!placedSlot) break;
      added += 1;

      if (shouldAnimate && placedSlot.mesh) {
        const targetMesh = placedSlot.mesh;
        targetMesh.visible = false;
        placedSlot.anchor.updateMatrixWorld(true);
        const toWorld = new THREE.Vector3();
        placedSlot.anchor.getWorldPosition(toWorld);
        animateProductTransfer(fromWorld, toWorld, productId, () => {
          targetMesh.visible = true;
        });
      }
    }

    const remaining = Math.max(0, boxCount - added);
    const newShelfStock = entry.slots.filter((s) => s.productId !== null).length;
    refreshShelfPriceTags(shelfId);

    if (remaining <= 0) {
      dropCarriedBox();
      return {
        ok: true,
        shelfId,
        productId,
        added,
        remainingInBox: 0,
        boxEmpty: true,
        shelfStock: newShelfStock,
        capacity: entry.capacity,
      };
    }

    carriedBox.userData.count = remaining;
    syncBoxInnerMeshes(carriedBox);
    return {
      ok: true,
      shelfId,
      productId,
      added,
      remainingInBox: remaining,
      boxEmpty: false,
      shelfStock: newShelfStock,
      capacity: entry.capacity,
    };
  }

  function unstockShelfToBox(shelfId = 'shelf_1', options = {}) {
    const entry = shelvesRegistry.get(shelfId);
    if (!entry) {
      return { ok: false, reason: 'invalid_shelf' };
    }

    const preferredPid = options.productId || carriedBox?.userData?.productId || null;

    if (carriedBox) {
      if (!carriedBox.userData.isOpen && !options.bypassLid) {
        return {
          ok: false,
          reason: 'box_closed',
          productId: carriedBox.userData.productId,
        };
      }
      const boxMax = Math.max(1, Number(carriedBox.userData.maxCount) || 8);
      const boxCount = Math.max(0, Number(carriedBox.userData.count) || 0);
      if (boxCount >= boxMax) {
        return { ok: false, reason: 'box_full', count: boxCount, maxCount: boxMax };
      }

      const matchingSlot = [...entry.slots].reverse().find((s) => s.productId === carriedBox.userData.productId);
      if (!matchingSlot) {
        const hasAnyOther = entry.slots.some((s) => s.productId !== null);
        return {
          ok: false,
          reason: hasAnyOther ? 'product_mismatch' : 'shelf_empty',
          expectedProductId: carriedBox.userData.productId,
        };
      }

      matchingSlot.anchor.updateMatrixWorld(true);
      const fromWorld = new THREE.Vector3();
      matchingSlot.anchor.getWorldPosition(fromWorld);

      const pid = matchingSlot.productId;
      matchingSlot.anchor.remove(matchingSlot.mesh);
      matchingSlot.mesh = null;
      matchingSlot.productId = null;
      entry.group.userData.stock = entry.slots.filter((s) => s.productId !== null).length;

      const nextCount = boxCount + 1;
      carriedBox.userData.count = nextCount;
      syncBoxInnerMeshes(carriedBox);
      refreshShelfPriceTags(shelfId);

      const targetWorld = getBoxSlotWorldPosition(carriedBox, nextCount - 1);
      const innerMesh = carriedBox.userData.innerMeshes?.[nextCount - 1];
      if (!options.instant && typeof window !== 'undefined' && innerMesh) {
        innerMesh.visible = false;
        animateProductTransfer(fromWorld, targetWorld, pid, () => {
          if (innerMesh) innerMesh.visible = true;
        });
        playSoftPopSound(true);
      }

      return {
        ok: true,
        shelfId,
        productId: pid,
        box: carriedBox,
        createdNewBox: false,
        boxCount: nextCount,
        maxCount: boxMax,
        shelfStock: entry.group.userData.stock,
      };
    }

    const slotToTake = preferredPid
      ? [...entry.slots].reverse().find((s) => s.productId === preferredPid)
      : [...entry.slots].reverse().find((s) => s.productId !== null);

    if (!slotToTake) {
      return { ok: false, reason: 'shelf_empty' };
    }

    slotToTake.anchor.updateMatrixWorld(true);
    const fromWorld = new THREE.Vector3();
    slotToTake.anchor.getWorldPosition(fromWorld);

    const pid = slotToTake.productId;
    slotToTake.anchor.remove(slotToTake.mesh);
    slotToTake.mesh = null;
    slotToTake.productId = null;
    entry.group.userData.stock = entry.slots.filter((s) => s.productId !== null).length;

    const newBox = spawnSupplyBox(
      pid,
      1,
      { x: fromWorld.x, y: 0.4, z: fromWorld.z },
      { isOpen: true },
    );
    carriedBox = newBox;
    unregisterInteractive(newBox, interactiveObjects);
    syncBoxInnerMeshes(newBox);
    refreshShelfPriceTags(shelfId);

    const innerMesh = newBox.userData.innerMeshes?.[0];
    if (!options.instant && typeof window !== 'undefined' && innerMesh) {
      innerMesh.visible = false;
      animateProductTransfer(fromWorld, fromWorld.clone().add(new THREE.Vector3(-0.35, 0.35, 0)), pid, () => {
        if (innerMesh) innerMesh.visible = true;
      });
      playSoftPopSound(true);
    }

    return {
      ok: true,
      shelfId,
      productId: pid,
      box: newBox,
      createdNewBox: true,
      boxCount: 1,
      maxCount: 8,
      shelfStock: entry.group.userData.stock,
    };
  }

  function update(delta = 0) {
    const dt = Math.max(0, Math.min(Number(delta) || 0, 0.1));
    if (dt <= 0) return;

    // Animar suavemente apertura/cierre de solapas en todas las cajas
    boxesById.forEach((boxGroup) => {
      const target = boxGroup?.userData?.isOpen ? 1 : 0;
      const cur = Number(boxGroup?.userData?.openProgress) || 0;
      if (Math.abs(target - cur) > 0.002) {
        const next = THREE.MathUtils.lerp(cur, target, Math.min(1, dt * 9));
        boxGroup.userData.openProgress = Math.abs(target - next) < 0.005 ? target : next;
        applyBoxFlapPose(boxGroup);
      }
    });

    // Animar vuelo parabólico de cosméticos ida y vuelta
    for (let i = activeTransfers.length - 1; i >= 0; i--) {
      const anim = activeTransfers[i];
      anim.elapsed += dt;
      const t = Math.min(1, anim.elapsed / anim.duration);
      const px = THREE.MathUtils.lerp(anim.from.x, anim.to.x, t);
      const pz = THREE.MathUtils.lerp(anim.from.z, anim.to.z, t);
      const py = THREE.MathUtils.lerp(anim.from.y, anim.to.y, t) + Math.sin(Math.PI * t) * 0.42;

      anim.mesh.position.set(px, py, pz);
      anim.mesh.rotation.y += dt * 5.2;

      if (t >= 1) {
        furnitureGroup.remove(anim.mesh);
        activeTransfers.splice(i, 1);
        if (typeof anim.onComplete === 'function') {
          anim.onComplete();
        }
      }
    }
  }

  // 10. Almacenamiento de reabastecimiento automático (rack metálico de almacén) y ayudas de personal
  let autoStorageRack = null;
  let autoStorageCollider = null;
  const rackToteVisuals = [];

  function updateAutoStorageRackPosition() {
    if (!autoStorageRack) return;
    autoStorageRack.position.set(20.65, 0, 6.7);
    if (autoStorageCollider) {
      autoStorageCollider.setFromObject(autoStorageRack);
    }
  }

  function ensureAutoStorageRack(enabled = false) {
    if (!enabled) {
      if (autoStorageRack) {
        furnitureGroup.remove(autoStorageRack);
        if (autoStorageCollider) {
          const idx = colliders.indexOf(autoStorageCollider);
          if (idx !== -1) colliders.splice(idx, 1);
        }
        autoStorageRack = null;
        autoStorageCollider = null;
        rackToteVisuals.length = 0;
      }
      return null;
    }

    if (autoStorageRack) {
      updateAutoStorageRackPosition();
      return autoStorageRack;
    }

    const rack = new THREE.Group();
    rack.name = 'AutoStorageRack';

    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.34,
      metalness: 0.78,
    });
    const shelfDeckMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.42,
      metalness: 0.55,
    });
    const statusLedMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.4,
    });

    const rackW = 0.85;
    const rackD = 2.45;
    const rackH = 2.35;

    [
      [-rackW / 2 + 0.04, -rackD / 2 + 0.04],
      [rackW / 2 - 0.04, -rackD / 2 + 0.04],
      [-rackW / 2 + 0.04, rackD / 2 - 0.04],
      [rackW / 2 - 0.04, rackD / 2 - 0.04],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, rackH, 0.06), steelMat);
      post.position.set(px, rackH / 2, pz);
      post.castShadow = true;
      rack.add(post);
    });

    const deckYs = [0.22, 0.86, 1.5, 2.12];
    deckYs.forEach((dy) => {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(rackW, 0.05, rackD), shelfDeckMat);
      deck.position.y = dy;
      deck.receiveShadow = true;
      rack.add(deck);
    });

    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, rackD), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }));
    headerBar.position.set(-rackW / 2 + 0.06, rackH + 0.08, 0);
    rack.add(headerBar);

    const statusBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, rackD - 0.35), statusLedMat);
    statusBar.position.set(-rackW / 2 - 0.01, rackH + 0.08, 0);
    rack.add(statusBar);

    // Cajas de reserva decorativas sobre el rack
    const toteColors = [0xd4a373, 0xf9a8d4, 0x93c5fd, 0xfde68a];
    for (let tier = 0; tier < 3; tier++) {
      for (let col = 0; col < 3; col++) {
        const tote = new THREE.Mesh(
          new THREE.BoxGeometry(0.54, 0.38, 0.56),
          new THREE.MeshStandardMaterial({
            color: toteColors[(tier + col) % toteColors.length],
            roughness: 0.65,
          }),
        );
        tote.position.set(0, deckYs[tier] + 0.215, -0.74 + col * 0.74);
        tote.castShadow = true;
        rack.add(tote);
        rackToteVisuals.push(tote);
      }
    }

    autoStorageRack = rack;
    furnitureGroup.add(rack);
    autoStorageCollider = new THREE.Box3();
    colliders.push(autoStorageCollider);
    updateAutoStorageRackPosition();
    return rack;
  }

  function findShelfWithSpace() {
    let best = null;
    shelvesRegistry.forEach((entry) => {
      const filled = entry.slots.filter((s) => s.productId !== null).length;
      const free = entry.capacity - filled;
      if (free > 0 && (!best || free > best.free)) {
        best = {
          id: entry.id,
          free,
          capacity: entry.capacity,
          worldPos: entry.group.position.clone(),
          rotY: entry.group.rotation.y,
        };
      }
    });
    return best;
  }

  function addUnitsToShelfDirect(shelfId, productId, count) {
    const entry = shelvesRegistry.get(shelfId);
    if (!entry) return 0;
    const qty = Math.max(0, Math.floor(Number(count) || 0));
    let added = 0;
    for (let i = 0; i < qty; i++) {
      if (addUnitToShelfSlot(productId, shelfId)) {
        added += 1;
      } else {
        break;
      }
    }
    if (added > 0) {
      refreshShelfPriceTags(shelfId);
    }
    return added;
  }

  function autoDistributeSupplyBox(productId, count = 8) {
    let remaining = Math.max(0, Math.floor(Number(count) || 0));
    const distributed = [];

    shelvesRegistry.forEach((entry) => {
      if (remaining <= 0) return;
      const added = addUnitsToShelfDirect(entry.id, productId, remaining);
      if (added > 0) {
        remaining -= added;
        distributed.push({ shelfId: entry.id, added });
      }
    });

    return {
      productId,
      distributed,
      totalAdded: distributed.reduce((sum, item) => sum + item.added, 0),
      remaining,
    };
  }

  function getSupplyBoxesOnFloor() {
    const list = [];
    boxesById.forEach((box, id) => {
      if (!box || box === carriedBox || !box.visible || box.parent !== furnitureGroup) return;
      if (box.userData?.claimedByStaff) return;
      list.push({
        id,
        box,
        productId: box.userData?.productId || 'blush',
        count: Number(box.userData?.count) || 0,
        position: box.position.clone(),
      });
    });
    return list;
  }

  function claimSupplyBoxForStaff(boxId) {
    const box = boxesById.get(boxId);
    if (!box || box === carriedBox || !box.visible || box.userData?.claimedByStaff) return null;
    box.userData.claimedByStaff = true;
    unregisterInteractive(box, interactiveObjects);
    return box;
  }

  function discardStaffBox(boxGroup) {
    if (!boxGroup) return;
    const boxId = boxGroup.userData?.id;
    const labelMat = boxGroup.userData?.labelMat;
    if (labelMat && labelMat.map) {
      labelMat.map.dispose();
    }
    if (boxGroup.parent) {
      boxGroup.parent.remove(boxGroup);
    }
    if (boxId) {
      boxesById.delete(boxId);
    }
  }

  return {
    furnitureGroup,
    colliders,
    interactiveObjects,
    bindInteractiveList,
    update,
    updateRegisterDisplay,
    spawnSupplyBox,
    pickupBox,
    dropCarriedBox,
    toggleBoxOpen,
    stockShelfFromCarriedBox,
    unstockShelfToBox,
    animateProductTransfer,
    refreshShelfPriceTags,
    refreshAllPriceTags,
    setShelfStock,
    populateShelfFromSavedState,
    getShelfInventory,
    getTotalStoreInventory,
    consumeShelfItems,
    createProductMesh,
    getCarriedBox: () => carriedBox,
    spawnPlacedItem,
    removePlacedItemVisual,
    spawnSavedPlacedItems,
    getAllShelves,
    getMachinesByType,
    setStoreBounds,
    ensureAutoStorageRack,
    getAutoStorageRack: () => autoStorageRack,
    findShelfWithSpace,
    addUnitsToShelfDirect,
    autoDistributeSupplyBox,
    getSupplyBoxesOnFloor,
    claimSupplyBoxForStaff,
    discardStaffBox,
    bindPlacementCallbacks,
    startPlacementMode,
    startRelocatePlacedItem,
    sellPlacedItem,
    sellActiveRelocatedItem,
    setPlacementPointerNdc,
    updatePlacement,
    rotatePlacement,
    confirmPlacement,
    cancelPlacement,
    isPlacementActive: () => placementState.active,
    checkoutCounterInfo: {
      conveyorWorldCenter: new THREE.Vector3(15.52, 0.965, 5.6),
      terminalGroup,
      checkoutGroup,
    },
  };
}
