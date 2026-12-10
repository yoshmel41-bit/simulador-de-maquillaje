import {
  GameState,
  subscribeState,
  spendMoney,
  updateProductPrice,
  formatMoney,
  LICENSE_DEFINITIONS,
  EXPANSION_DEFINITIONS,
  STAFF_DEFINITIONS,
  MAX_STAFF_SPEED_LEVEL,
  MAX_CUSTOMERS_CAP,
  MARKETING_CAMPAIGN_COST,
  purchaseLicense,
  purchaseExpansion,
  hireStaff,
  purchaseAutoStorage,
  getStaffSpeedMultiplier,
  getNextStaffSpeedCost,
  upgradeStaffSpeed,
  getMaxCustomerCapacity,
  getNextCustomerCapacityCost,
  upgradeCustomerCapacity,
  syncMarketingCampaign,
  startFlyerCampaign,
  evaluatePriceFairness,
} from '../core/state.js';
import { showToast } from './hud.js';
import { getTerraSoulBlushThumbnailDataURL } from '../world/terraSoulBlush.js';
import {
  COLOMBIAN_PRODUCT_DEFS,
  getColombianProductThumbnail,
  isColombianProduct,
} from '../world/colombianBrands.js';

export const PRODUCT_META = {
  blush: { category: 'face', categoryLabel: 'Rostro', color: '#9e4756', accent: '#8c2432' },
  eyeliner: { category: 'eyes_lips', categoryLabel: 'Ojos y Labios', color: '#334155', accent: '#0f172a' },
  comb: { category: 'accessories', categoryLabel: 'Accesorios', color: '#c084fc', accent: '#7e22ce' },
  lipbalm: { category: 'eyes_lips', categoryLabel: 'Ojos y Labios', color: '#fb7185', accent: '#e11d48' },
  spray: { category: 'face', categoryLabel: 'Rostro', color: '#38bdf8', accent: '#0284c7' },
  lashes: { category: 'eyes_lips', categoryLabel: 'Ojos y Labios', color: '#fb923c', accent: '#ea580c' },
  sk_essence: { category: 'skincare', categoryLabel: 'Skincare', color: '#ef4444', accent: '#991b1b' },
  sk_cream: { category: 'skincare', categoryLabel: 'Skincare', color: '#f87171', accent: '#b91c1c' },
  luxury_serum: { category: 'skincare', categoryLabel: 'Skincare', color: '#f59e0b', accent: '#b45309' },
  gold_eye_cream: { category: 'skincare', categoryLabel: 'Skincare', color: '#fbbf24', accent: '#92400e' },
  herbal_lotion: { category: 'skincare', categoryLabel: 'Skincare', color: '#22c55e', accent: '#15803d' },
  botanical_mist: { category: 'skincare', categoryLabel: 'Skincare', color: '#34d399', accent: '#047857' },
  foundation: { category: 'face', categoryLabel: 'Rostro', color: '#d6a57c', accent: '#92400e' },
  eyeshadow_pro: { category: 'eyes_lips', categoryLabel: 'Ojos y Labios', color: '#ec4899', accent: '#831843' },
  perfume_floral: { category: 'fragrance', categoryLabel: 'Perfumes', color: '#f472b6', accent: '#be185d' },
  concealer: { category: 'face', categoryLabel: 'Rostro', color: '#fde68a', accent: '#a16207' },
  mascara_vol: { category: 'eyes_lips', categoryLabel: 'Ojos y Labios', color: '#be185d', accent: '#500724' },
  setting_powder: { category: 'face', categoryLabel: 'Rostro', color: '#fbcfe8', accent: '#9d174d' },
  brush_set: { category: 'accessories', categoryLabel: 'Accesorios', color: '#f9a8d4', accent: '#9d174d' },
  liquid_highlighter: { category: 'face', categoryLabel: 'Rostro', color: '#fcd34d', accent: '#b45309' },
  led_mirror: { category: 'accessories', categoryLabel: 'Accesorios', color: '#38bdf8', accent: '#0284c7' },
  vip_perfume: { category: 'fragrance', categoryLabel: 'Perfumes', color: '#a855f7', accent: '#581c87' },
  nailen_powder: { category: 'face', categoryLabel: 'Rostro', color: '#d4af37', accent: '#7a5c14' },
  vogue_resist: { category: 'face', categoryLabel: 'Rostro', color: '#d8b08c', accent: '#7a4f2c' },
  vogue_colorissimo: { category: 'eyes_lips', categoryLabel: 'Ojos y Labios', color: '#b81d43', accent: '#6b0f27' },
  bardot_legend: { category: 'eyes_lips', categoryLabel: 'Ojos y Labios', color: '#d81b7a', accent: '#18181a' },
  atenea_palette: { category: 'eyes_lips', categoryLabel: 'Ojos y Labios', color: '#5c1d2e', accent: '#3a1220' },
};

export const SHELF_CATALOG = [
  {
    id: 'self_checkout',
    name: 'Auto-caja',
    price: 1200,
    subtitle: 'Cobro automático sin fila',
    badge: 'Auto-cobro',
    kind: 'furniture',
    svg: `<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">
      <rect x="16" y="28" width="32" height="28" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="2.5"/>
      <rect x="16" y="50" width="32" height="6" rx="2" fill="#e5c17d"/>
      <rect x="28" y="14" width="8" height="14" fill="#e5c17d"/>
      <rect x="18" y="6" width="28" height="14" rx="3" fill="#f472b6" stroke="#831843" stroke-width="2"/>
      <rect x="22" y="9" width="20" height="8" rx="1.5" fill="#fdf2f8"/>
      <rect x="24" y="30" width="16" height="5" rx="1" fill="#1e293b"/>
    </svg>`,
  },
  {
    id: 'aesthetic_device',
    name: 'Dispositivos estéticos',
    price: 9999,
    subtitle: 'Estación facial · +$25.00/uso',
    badge: 'Servicio +$25',
    kind: 'furniture',
    svg: `<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">
      <ellipse cx="32" cy="54" rx="18" ry="5" fill="#fdf8fb" stroke="#d89b7c" stroke-width="2.5"/>
      <rect x="26" y="24" width="12" height="28" rx="4" fill="#fdf8fb" stroke="#d89b7c" stroke-width="2"/>
      <rect x="16" y="8" width="32" height="20" rx="4" fill="#67e8f9" stroke="#0891b2" stroke-width="2.5"/>
      <line x1="22" y1="15" x2="42" y2="15" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="22" y1="21" x2="36" y2="21" stroke="#cffafe" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'health_pod',
    name: 'Cápsula de salud',
    price: 9999,
    subtitle: 'Tocador spa LED · +$25.00/uso',
    badge: 'Servicio +$25',
    kind: 'furniture',
    svg: `<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">
      <circle cx="32" cy="22" r="14" fill="#f8fafc" stroke="#fbbf24" stroke-width="3.5"/>
      <circle cx="32" cy="22" r="10" fill="#e0f2fe"/>
      <rect x="10" y="36" width="44" height="6" rx="2.5" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
      <line x1="16" y1="42" x2="16" y2="56" stroke="#d97706" stroke-width="3" stroke-linecap="round"/>
      <line x1="48" y1="42" x2="48" y2="56" stroke="#d97706" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="32" cy="51" rx="9" ry="4.5" fill="#f9a8d4" stroke="#be185d" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'beauty_vending',
    name: 'Tienda de belleza',
    price: 30000,
    subtitle: 'Expendedora automática 24h',
    badge: 'Automática',
    kind: 'furniture',
    svg: `<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">
      <path d="M14 16a18 12 0 0 1 36 0v40H14V16z" fill="#fbcfe8" stroke="#be185d" stroke-width="2.5"/>
      <rect x="18" y="18" width="20" height="24" rx="3" fill="#e0f2fe" stroke="#9d174d" stroke-width="2"/>
      <line x1="20" y1="26" x2="36" y2="26" stroke="#f59e0b" stroke-width="2"/>
      <line x1="20" y1="34" x2="36" y2="34" stroke="#f59e0b" stroke-width="2"/>
      <rect x="41" y="20" width="6" height="12" rx="1.5" fill="#38bdf8"/>
      <rect x="18" y="46" width="22" height="6" rx="1.5" fill="#1e293b"/>
    </svg>`,
  },
  {
    id: 'shelf_basic',
    name: 'Estante_1',
    price: 150,
    subtitle: 'Capacidad: 24 productos',
    badge: '24 uds',
    kind: 'furniture',
    svg: `<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">
      <rect x="14" y="10" width="36" height="46" rx="6" fill="#ffffff" stroke="#d97706" stroke-width="2.5"/>
      <line x1="17" y1="24" x2="47" y2="24" stroke="#f59e0b" stroke-width="2.5"/>
      <line x1="17" y1="36" x2="47" y2="36" stroke="#f59e0b" stroke-width="2.5"/>
      <line x1="17" y1="48" x2="47" y2="48" stroke="#f59e0b" stroke-width="2.5"/>
      <circle cx="24" cy="20" r="3" fill="#ec4899"/>
      <circle cx="32" cy="20" r="3" fill="#a855f7"/>
      <circle cx="40" cy="20" r="3" fill="#38bdf8"/>
    </svg>`,
  },
  {
    id: 'shelf_super',
    name: 'Estante Súper',
    price: 2500,
    subtitle: 'Capacidad: 32 uds · Venta x1.35',
    badge: '32 uds · x1.35',
    kind: 'furniture',
    svg: `<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">
      <rect x="10" y="8" width="44" height="48" rx="6" fill="#fffbeb" stroke="#d97706" stroke-width="3"/>
      <path d="M22 8a10 6 0 0 1 20 0" fill="none" stroke="#eab308" stroke-width="3"/>
      <line x1="14" y1="20" x2="50" y2="20" stroke="#eab308" stroke-width="2.5"/>
      <line x1="14" y1="31" x2="50" y2="31" stroke="#eab308" stroke-width="2.5"/>
      <line x1="14" y1="42" x2="50" y2="42" stroke="#eab308" stroke-width="2.5"/>
      <circle cx="22" cy="16" r="2.8" fill="#fb7185"/>
      <circle cx="32" cy="16" r="2.8" fill="#38bdf8"/>
      <circle cx="42" cy="16" r="2.8" fill="#c084fc"/>
    </svg>`,
  },
];

export const SHELF_CATALOG_MAP = Object.fromEntries(
  SHELF_CATALOG.map((item) => [item.id, item]),
);

const TAB_TITLES = {
  shop: 'Tienda de Suministros',
  licenses: 'Licencias y Expansión',
  staff: 'Servicio, Personal y Mejoras',
  finance: 'Finanzas y Precios',
};

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function formatDurationMs(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

/**
 * Calcula la percepción del cliente según el margen sobre el costo unitario.
 */
export function getPricePerception(sellPrice, unitCost) {
  const price = Number(sellPrice) || 0;
  const cost = Math.max(0.01, Number(unitCost) || 0.01);
  if (price > cost * 2.8) {
    return { label: 'Caro', level: 'expensive' };
  }
  if (price < cost * 1.9) {
    return { label: 'Barato', level: 'cheap' };
  }
  return { label: 'Justo', level: 'fair' };
}

/**
 * Filtra los productos del catálogo por texto y categoría.
 */
export function filterProducts(productsMap, query = '', category = 'all') {
  const q = String(query || '').trim().toLowerCase();
  const list = Object.values(productsMap || {});
  return list.filter((prod) => {
    if (!prod || prod.unlocked === false) return false;
    const meta = PRODUCT_META[prod.id] || { category: 'all' };
    if (category && category !== 'all' && meta.category !== category) {
      return false;
    }
    if (q && !String(prod.name || '').toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });
}

/**
 * Calcula las líneas del carrito (cajas de productos y muebles/máquinas) en tiempo real.
 */
export function calculateCartSummary(cart, productsMap, furnitureCatalogMap = SHELF_CATALOG_MAP) {
  const items = [];
  let total = 0;
  let totalBoxes = 0;

  Object.entries(cart || {}).forEach(([entryId, qty]) => {
    const count = Math.max(0, Math.floor(Number(qty) || 0));
    if (count <= 0) return;

    const product = productsMap?.[entryId];
    if (product) {
      const subtotal = roundCurrency(product.boxCost * count);
      total = roundCurrency(total + subtotal);
      totalBoxes += count;
      items.push({
        productId: entryId,
        kind: 'product',
        name: product.name,
        boxes: count,
        unitsPerBox: product.boxSize || 8,
        boxCost: product.boxCost,
        subtotal,
      });
      return;
    }

    const furnitureItem = furnitureCatalogMap?.[entryId];
    if (furnitureItem) {
      const subtotal = roundCurrency(furnitureItem.price * count);
      total = roundCurrency(total + subtotal);
      items.push({
        productId: entryId,
        kind: 'furniture',
        itemType: furnitureItem.id,
        name: furnitureItem.name,
        boxes: count,
        unitPrice: furnitureItem.price,
        subtotal,
      });
    }
  });

  return { items, total, totalBoxes };
}

let audioCtx = null;

function playPurchaseChime() {
  if (typeof window === 'undefined' || GameState.soundMuted) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) {
      audioCtx = new AudioCtor();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    const now = audioCtx.currentTime;
    const notes = [880, 1318.5];
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.08 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.2);
    });
  } catch {
    // Silencioso si el navegador bloquea AudioContext
  }
}

let tabletCallbacks = {};
let modalRoot = null;
let unsubscribeFn = null;
let marketingTickId = 0;
let isOpenState = false;
let activeTab = 'shop';
let activeShopSubtab = 'products';
let activeBlueSubtab = 'licenses';
let activeStaffSubtab = 'service';
let searchQuery = '';
let selectedCategory = 'all';
const draftQuantities = {};
const cart = {};

function clearMarketingTicker() {
  if (marketingTickId) {
    window.clearInterval(marketingTickId);
    marketingTickId = 0;
  }
}

function getDraftQty(itemId) {
  return Math.max(1, draftQuantities[itemId] || 1);
}

function addItemsToCart(itemId, countToAdd) {
  const count = Math.max(1, Math.floor(Number(countToAdd) || 1));
  cart[itemId] = (cart[itemId] || 0) + count;
  renderCartPanel();
}

function updateCartItemQty(itemId, delta) {
  const next = (cart[itemId] || 0) + delta;
  if (next <= 0) {
    delete cart[itemId];
  } else {
    cart[itemId] = next;
  }
  renderCartPanel();
}

function clearCart() {
  Object.keys(cart).forEach((k) => delete cart[k]);
  renderCartPanel();
}

function buildProductThumbSvg(productId) {
  const meta = PRODUCT_META[productId] || { color: '#f472b6', accent: '#db2777' };
  return `
    <svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
      <rect x="6" y="10" width="24" height="44" rx="4" fill="#f8fafc" stroke="#94a3b8" stroke-width="2" />
      <line x1="8" y1="24" x2="28" y2="24" stroke="#cbd5e1" stroke-width="2.5" />
      <line x1="8" y1="38" x2="28" y2="38" stroke="#cbd5e1" stroke-width="2.5" />
      <circle cx="18" cy="17" r="4.5" fill="${meta.color}" />
      <circle cx="18" cy="31" r="4.5" fill="${meta.accent}" />
      <rect x="26" y="24" width="30" height="28" rx="5" fill="#d99b52" stroke="#78350f" stroke-width="2.2" />
      <rect x="26" y="24" width="30" height="8" rx="3" fill="#eab676" stroke="#78350f" stroke-width="1.8" />
      <rect x="33" y="36" width="16" height="10" rx="2.5" fill="#ffffff" stroke="${meta.accent}" stroke-width="1.6" />
    </svg>
  `;
}

function buildProductThumbVisual(product) {
  if (product.id === 'blush') {
    const dataUrl = getTerraSoulBlushThumbnailDataURL();
    if (dataUrl) {
      return `<img class="product-thumb-img" src="${dataUrl}" alt="${product.name}" width="58" height="58" />`;
    }
  }
  if (isColombianProduct(product.id)) {
    const dataUrl = getColombianProductThumbnail(product.id);
    if (dataUrl) {
      const label = COLOMBIAN_PRODUCT_DEFS[product.id]?.name || product.name;
      return `<img class="product-thumb-img" src="${dataUrl}" alt="${label}" width="58" height="58" />`;
    }
  }
  return buildProductThumbSvg(product.id);
}

function buildLicensePreviewSvg(def, unlocked) {
  const p1 = PRODUCT_META[def.products[0]] || { color: '#60a5fa', accent: '#1d4ed8' };
  const p2 = PRODUCT_META[def.products[1]] || { color: '#93c5fd', accent: '#1e40af' };
  const fill1 = unlocked ? p1.color : '#334155';
  const fill2 = unlocked ? p2.color : '#475569';
  const capFill = unlocked ? '#f8fafc' : '#64748b';
  return `
    <svg viewBox="0 0 88 54" width="76" height="46" aria-hidden="true">
      <rect x="10" y="16" width="22" height="32" rx="5" fill="${fill1}" stroke="#0f172a" stroke-width="2"/>
      <rect x="14" y="8" width="14" height="9" rx="2.5" fill="${capFill}" stroke="#0f172a" stroke-width="1.8"/>
      <rect x="14" y="25" width="14" height="10" rx="2" fill="#ffffff" fill-opacity="0.82"/>
      <rect x="44" y="24" width="32" height="24" rx="6" fill="${fill2}" stroke="#0f172a" stroke-width="2"/>
      <rect x="46" y="18" width="28" height="7" rx="3" fill="${capFill}" stroke="#0f172a" stroke-width="1.8"/>
      <circle cx="60" cy="36" r="5" fill="#ffffff" fill-opacity="0.82"/>
    </svg>
  `;
}

function buildExpansionDiagramSvg(exp) {
  const isFloor2 = exp.floor === 2;
  const f1Scale = Math.min(4, exp.level);
  const f1W = 36 + f1Scale * 8;
  const f2Stage = Math.max(0, exp.level - 4);
  const f2W = 28 + f2Stage * 9;
  return `
    <svg viewBox="0 0 112 76" width="96" height="64" aria-hidden="true">
      <polygon points="10,60 56,72 102,54 56,42" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/>
      <rect x="${56 - f1W / 2}" y="38" width="${f1W}" height="20" rx="3" fill="#93c5fd" stroke="#1e3a8a" stroke-width="2"/>
      <rect x="${56 - f1W / 2 + 5}" y="44" width="${Math.max(12, f1W - 10)}" height="8" rx="1.5" fill="#ffffff" fill-opacity="0.85"/>
      ${
        isFloor2
          ? `
            <rect x="${56 - f2W / 2}" y="14" width="${f2W}" height="22" rx="3" fill="#60a5fa" stroke="#1e3a8a" stroke-width="2"/>
            <rect x="${56 - f2W / 2 + 4}" y="19" width="${Math.max(10, f2W - 8)}" height="11" rx="1.5" fill="#e0f2fe" stroke="#f59e0b" stroke-width="1.5"/>
            <line x1="74" y1="36" x2="88" y2="54" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
            <line x1="74" y1="36" x2="88" y2="54" stroke="#0f172a" stroke-width="1.6" stroke-dasharray="2 2"/>
            <text x="56" y="10" text-anchor="middle" font-size="9" font-weight="900" fill="#1d4ed8">2º PISO</text>
          `
          : `
            <path d="M56 14v16M49 23l7-9 7 9" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="56" y="10" text-anchor="middle" font-size="9" font-weight="900" fill="#1d4ed8">PLANTA +${exp.level}</text>
          `
      }
    </svg>
  `;
}

function buildStaffCardSvg(staffId) {
  if (staffId === 'autoStorage') {
    return `
      <svg viewBox="0 0 88 88" width="76" height="76" aria-hidden="true">
        <rect x="14" y="10" width="60" height="68" rx="5" fill="#e2e8f0" stroke="#334155" stroke-width="3"/>
        <line x1="16" y1="32" x2="72" y2="32" stroke="#475569" stroke-width="3.5"/>
        <line x1="16" y1="54" x2="72" y2="54" stroke="#475569" stroke-width="3.5"/>
        <rect x="20" y="16" width="18" height="14" rx="2.5" fill="#d99b52" stroke="#78350f" stroke-width="2"/>
        <rect x="44" y="16" width="22" height="14" rx="2.5" fill="#f9a8d4" stroke="#9d174d" stroke-width="2"/>
        <rect x="20" y="38" width="22" height="14" rx="2.5" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/>
        <rect x="48" y="38" width="18" height="14" rx="2.5" fill="#fde68a" stroke="#b45309" stroke-width="2"/>
        <rect x="24" y="59" width="40" height="13" rx="3" fill="#22c55e" stroke="#14532d" stroke-width="2"/>
        <text x="44" y="69" text-anchor="middle" font-size="9" font-weight="900" fill="#052e16">AUTO</text>
      </svg>
    `;
  }

  const accents = {
    cashier: { skin: '#f5cba7', badge: '#38bdf8', prop: 'scanner' },
    courier: { skin: '#d99b66', badge: '#fb923c', prop: 'box' },
    makeupArtist: { skin: '#f9d8b4', badge: '#ff2e93', prop: 'brush' },
  };
  const cfg = accents[staffId] || accents.cashier;

  return `
    <svg viewBox="0 0 88 88" width="76" height="76" aria-hidden="true">
      <rect x="28" y="10" width="32" height="9" rx="3" fill="#0f172a"/>
      <rect x="25" y="17" width="42" height="4" rx="2" fill="#0f172a"/>
      <rect x="30" y="21" width="28" height="22" rx="5" fill="${cfg.skin}" stroke="#1e293b" stroke-width="2.2"/>
      <circle cx="39" cy="30" r="2.2" fill="#0f172a"/>
      <circle cx="49" cy="30" r="2.2" fill="#0f172a"/>
      <path d="M39 36q5 4 10 0" fill="none" stroke="${staffId === 'makeupArtist' ? '#db2777' : '#0f172a'}" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="24" y="45" width="40" height="33" rx="6" fill="#1e3a8a" stroke="#0f172a" stroke-width="2.2"/>
      <rect x="30" y="50" width="28" height="28" rx="3" fill="#111827"/>
      <rect x="38" y="54" width="12" height="6" rx="2" fill="${cfg.badge}"/>
      ${
        cfg.prop === 'box'
          ? `<rect x="52" y="55" width="22" height="18" rx="3" fill="#d99b52" stroke="#78350f" stroke-width="2"/>`
          : cfg.prop === 'brush'
            ? `<line x1="65" y1="70" x2="76" y2="44" stroke="#eab308" stroke-width="3.5" stroke-linecap="round"/><circle cx="77" cy="41" r="5" fill="#ec4899" stroke="#831843" stroke-width="1.6"/>`
            : `<rect x="56" y="56" width="18" height="14" rx="3" fill="#60a5fa" stroke="#1e3a8a" stroke-width="2"/><line x1="60" y1="63" x2="70" y2="63" stroke="#ffffff" stroke-width="2"/>`
      }
    </svg>
  `;
}

function renderCatalogGrid() {
  const grid = document.getElementById('tablet-product-grid');
  if (!grid) return;

  const filtered = filterProducts(GameState.products, searchQuery, selectedCategory);
  if (filtered.length === 0) {
    grid.innerHTML = '<div class="product-empty-state">No hay productos que coincidan con tu búsqueda.</div>';
    return;
  }

  grid.innerHTML = '';
  filtered.forEach((product) => {
    const qty = getDraftQty(product.id);
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.productId = product.id;

    card.innerHTML = `
      <div class="product-card-title">${product.name}</div>
      <div class="product-card-body">
        <div class="product-thumb">
          ${buildProductThumbVisual(product)}
          <span class="product-thumb-qty">${product.boxSize || 8}</span>
        </div>
        <div class="product-card-meta">
          <div class="product-unit-price">Precio de la unidad: ${formatMoney(product.unitCost)}</div>
          <div class="product-qty-stepper">
            <button type="button" class="qty-step-btn" data-action="dec" aria-label="Disminuir cajas de ${product.name}">-</button>
            <span class="qty-step-value">${qty}</span>
            <button type="button" class="qty-step-btn" data-action="inc" aria-label="Aumentar cajas de ${product.name}">+</button>
          </div>
          <button type="button" class="product-add-btn" aria-label="Agregar ${product.name} al carrito">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="9" cy="20" r="1.5" />
              <circle cx="17" cy="20" r="1.5" />
              <path d="M3 4h2.5l2 10.5h10.5l2-7.5H6" />
            </svg>
            <span>${formatMoney(product.boxCost)}</span>
          </button>
        </div>
      </div>
    `;

    const qtyValEl = card.querySelector('.qty-step-value');
    card.querySelector('[data-action="dec"]')?.addEventListener('click', () => {
      const next = Math.max(1, getDraftQty(product.id) - 1);
      draftQuantities[product.id] = next;
      if (qtyValEl) qtyValEl.textContent = String(next);
    });
    card.querySelector('[data-action="inc"]')?.addEventListener('click', () => {
      const next = Math.min(20, getDraftQty(product.id) + 1);
      draftQuantities[product.id] = next;
      if (qtyValEl) qtyValEl.textContent = String(next);
    });
    card.querySelector('.product-add-btn')?.addEventListener('click', () => {
      addItemsToCart(product.id, getDraftQty(product.id));
    });

    grid.appendChild(card);
  });
}

function renderShelvesGrid() {
  const grid = document.getElementById('tablet-shelves-grid');
  if (!grid) return;

  const q = String(searchQuery || '').trim().toLowerCase();
  const list = SHELF_CATALOG.filter((item) => {
    if (!q) return true;
    return item.name.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
  });

  if (list.length === 0) {
    grid.innerHTML = '<div class="product-empty-state">No hay muebles que coincidan con tu búsqueda.</div>';
    return;
  }

  grid.innerHTML = '';
  list.forEach((item) => {
    const qty = getDraftQty(item.id);
    const card = document.createElement('article');
    card.className = 'product-card shelf-catalog-card';
    card.dataset.furnitureId = item.id;

    card.innerHTML = `
      <div class="product-card-head-row">
        <span class="product-card-title">${item.name}</span>
        <span class="shelf-bonus-badge">${item.badge}</span>
      </div>
      <div class="product-card-body">
        <div class="product-thumb">
          ${item.svg}
        </div>
        <div class="product-card-meta">
          <div class="product-unit-price">${item.subtitle}</div>
          <div class="product-qty-stepper">
            <button type="button" class="qty-step-btn" data-action="dec" aria-label="Disminuir cantidad de ${item.name}">-</button>
            <span class="qty-step-value">${qty}</span>
            <button type="button" class="qty-step-btn" data-action="inc" aria-label="Aumentar cantidad de ${item.name}">+</button>
          </div>
          <button type="button" class="product-add-btn" aria-label="Agregar ${item.name} al carrito">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="9" cy="20" r="1.5" />
              <circle cx="17" cy="20" r="1.5" />
              <path d="M3 4h2.5l2 10.5h10.5l2-7.5H6" />
            </svg>
            <span>${formatMoney(item.price)}</span>
          </button>
        </div>
      </div>
    `;

    const qtyValEl = card.querySelector('.qty-step-value');
    card.querySelector('[data-action="dec"]')?.addEventListener('click', () => {
      const next = Math.max(1, getDraftQty(item.id) - 1);
      draftQuantities[item.id] = next;
      if (qtyValEl) qtyValEl.textContent = String(next);
    });
    card.querySelector('[data-action="inc"]')?.addEventListener('click', () => {
      const next = Math.min(6, getDraftQty(item.id) + 1);
      draftQuantities[item.id] = next;
      if (qtyValEl) qtyValEl.textContent = String(next);
    });
    card.querySelector('.product-add-btn')?.addEventListener('click', () => {
      addItemsToCart(item.id, getDraftQty(item.id));
    });

    grid.appendChild(card);
  });
}

function renderCartPanel() {
  const listEl = document.getElementById('cart-items-list');
  const totalEl = document.getElementById('cart-total-value');
  if (!listEl || !totalEl) return;

  const summary = calculateCartSummary(cart, GameState.products);
  totalEl.textContent = formatMoney(summary.total);

  if (summary.items.length === 0) {
    listEl.innerHTML = '<div class="cart-empty">Tu carrito está vacío. Agrega productos o estanterías.</div>';
    return;
  }

  listEl.innerHTML = '';
  summary.items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'cart-item-row';
    row.dataset.productId = item.productId;
    row.innerHTML = `
      <span class="cart-item-name" title="${item.name}">${item.name}</span>
      <span class="cart-item-total">${formatMoney(item.subtotal)}</span>
      <div class="cart-item-qty-controls">
        <button type="button" class="cart-mini-btn" data-cart-act="dec" aria-label="Quitar ${item.name}">-</button>
        <span>${item.boxes}</span>
        <button type="button" class="cart-mini-btn" data-cart-act="inc" aria-label="Sumar ${item.name}">+</button>
      </div>
    `;
    row.querySelector('[data-cart-act="dec"]')?.addEventListener('click', () => {
      updateCartItemQty(item.productId, -1);
    });
    row.querySelector('[data-cart-act="inc"]')?.addEventListener('click', () => {
      updateCartItemQty(item.productId, 1);
    });
    listEl.appendChild(row);
  });
}

function renderLicensesPanel() {
  const grid = document.getElementById('tablet-licenses-grid');
  if (!grid) return;

  grid.innerHTML = '';
  LICENSE_DEFINITIONS.forEach((def) => {
    const stateEntry = GameState.licenses?.[def.id];
    const unlocked = Boolean(stateEntry?.unlocked);
    const levelLocked = GameState.storeLevel < def.reqLevel;
    const canAfford = GameState.money >= def.cost;
    const isAdditional = def.tier === 'additional';

    const productNames = def.products
      .map((pid) => GameState.products?.[pid]?.name || pid)
      .join(' · ');

    const card = document.createElement('article');
    card.className = `license-card ${isAdditional ? 'license-card--additional' : ''} ${unlocked ? 'is-unlocked' : ''}`;
    card.dataset.licenseId = def.id;

    card.innerHTML = `
      <div class="license-card-head">
        <span class="license-card-title">${def.name}</span>
        ${
          isAdditional
            ? '<span class="license-tier-tag">Adicional</span>'
            : `<span class="license-level-pill ${levelLocked ? 'is-locked' : ''}">Nivel de tienda: ${def.reqLevel}</span>`
        }
      </div>
      <div class="license-card-body">
        <div class="license-preview">${buildLicensePreviewSvg(def, unlocked)}</div>
        <div class="license-info">
          <div class="license-subtitle">${def.subtitle}</div>
          <div class="license-products-list">${productNames}</div>
          ${
            isAdditional && levelLocked
              ? `<span class="license-level-pill is-locked">Nivel de tienda: ${def.reqLevel}</span>`
              : ''
          }
        </div>
      </div>
      <button type="button" class="license-buy-btn ${unlocked ? 'is-owned' : ''}" ${unlocked || levelLocked ? 'disabled' : ''}>
        ${
          unlocked
            ? 'Desbloqueada ✓'
            : levelLocked
              ? `Requiere Nivel ${def.reqLevel}`
              : `Comprar (${formatMoney(def.cost)})`
        }
      </button>
    `;

    const btn = card.querySelector('.license-buy-btn');
    if (btn && !unlocked && !levelLocked) {
      if (!canAfford) {
        btn.classList.add('is-unaffordable');
      }
      btn.addEventListener('click', () => {
        const res = purchaseLicense(def.id);
        if (!res.ok) {
          if (res.reason === 'level_locked') {
            showToast(`Necesitas Nivel de tienda ${res.reqLevel}`, 'warning');
          } else if (res.reason === 'insufficient_funds') {
            showToast('Dinero insuficiente para esta licencia', 'error');
          }
          return;
        }
        playPurchaseChime();
        if (typeof tabletCallbacks.onPurchaseLicense === 'function') {
          tabletCallbacks.onPurchaseLicense(res);
        }
        showToast(`¡${def.name} desbloqueada! Nuevos productos en el catálogo.`, 'success');
        renderLicensesPanel();
      });
    }

    grid.appendChild(card);
  });
}

function renderExpansionPanel() {
  const grid = document.getElementById('tablet-expand-grid');
  if (!grid) return;

  grid.innerHTML = '';
  EXPANSION_DEFINITIONS.forEach((exp) => {
    const owned = GameState.expansionLevel >= exp.level;
    const isNext = exp.level === GameState.expansionLevel + 1;
    const levelLocked = GameState.storeLevel < exp.reqLevel;
    const prevLocked = !owned && !isNext;
    const canBuy = !owned && isNext && !levelLocked;
    const canAfford = GameState.money >= exp.cost;

    const card = document.createElement('article');
    card.className = `expand-card ${exp.floor === 2 ? 'expand-card--floor2' : ''} ${owned ? 'is-owned' : ''}`;
    card.dataset.expandLevel = String(exp.level);

    let btnLabel = `Comprar (${formatMoney(exp.cost)})`;
    if (owned) btnLabel = 'Expandida ✓';
    else if (prevLocked) btnLabel = `Requiere Expandir_${exp.level - 1}`;
    else if (levelLocked) btnLabel = `Nivel de tienda: ${exp.reqLevel}`;

    card.innerHTML = `
      <div class="license-card-head">
        <span class="license-card-title">${exp.name}</span>
        <span class="license-level-pill ${!owned && levelLocked ? 'is-locked' : ''}">Nivel de tienda: ${exp.reqLevel}</span>
      </div>
      <div class="expand-card-body">
        <div class="expand-diagram">${buildExpansionDiagramSvg(exp)}</div>
        <div class="expand-info">
          <div class="expand-floor-badge">${exp.floor === 2 ? 'Segundo Piso' : 'Planta Baja'}</div>
          <div class="expand-summary">${exp.summary}</div>
        </div>
      </div>
      <button type="button" class="license-buy-btn ${owned ? 'is-owned' : ''} ${canBuy && !canAfford ? 'is-unaffordable' : ''}" ${!canBuy ? 'disabled' : ''}>
        ${btnLabel}
      </button>
    `;

    const btn = card.querySelector('.license-buy-btn');
    if (btn && canBuy) {
      btn.addEventListener('click', () => {
        const res = purchaseExpansion(exp.level);
        if (!res.ok) {
          if (res.reason === 'level_locked') {
            showToast(`Necesitas Nivel de tienda ${res.reqLevel}`, 'warning');
          } else if (res.reason === 'insufficient_funds') {
            showToast('Dinero insuficiente para expandir el local', 'error');
          }
          return;
        }
        playPurchaseChime();
        if (typeof tabletCallbacks.onPurchaseExpansion === 'function') {
          tabletCallbacks.onPurchaseExpansion(res);
        }
        showToast(
          res.unlockedSecondFloor
            ? '¡Escalera eléctrica y 2º Piso construidos!'
            : `¡${exp.name} completada! Tu tienda es más grande.`,
          'success',
        );
        renderExpansionPanel();
      });
    }

    grid.appendChild(card);
  });
}

function renderServiceStaffPanel() {
  const grid = document.getElementById('tablet-service-grid');
  if (!grid) return;

  grid.innerHTML = '';
  STAFF_DEFINITIONS.forEach((def) => {
    const isOwned =
      def.kind === 'upgrade'
        ? Boolean(GameState.upgrades?.[def.id])
        : Boolean(GameState.staff?.[def.id]);
    const canAfford = GameState.money >= def.cost;

    const card = document.createElement('article');
    card.className = `service-worker-card ${isOwned ? 'is-hired' : ''}`;
    card.dataset.staffId = def.id;

    card.innerHTML = `
      <div class="service-worker-badge">${def.badge}</div>
      <div class="service-worker-art">${buildStaffCardSvg(def.id)}</div>
      <h4 class="service-worker-name">${def.name}</h4>
      <p class="service-worker-desc">${def.description}</p>
      <button type="button" class="service-hire-btn ${isOwned ? 'is-hired' : ''} ${!isOwned && !canAfford ? 'is-unaffordable' : ''}" ${isOwned ? 'disabled' : ''}>
        ${
          isOwned
            ? def.kind === 'upgrade'
              ? 'Instalado ✓'
              : 'Contratado ✓'
            : `${def.kind === 'upgrade' ? 'Instalar' : 'Contratar'} · ${formatMoney(def.cost)}`
        }
      </button>
    `;

    const btn = card.querySelector('.service-hire-btn');
    if (btn && !isOwned) {
      btn.addEventListener('click', () => {
        const res = def.kind === 'upgrade' ? purchaseAutoStorage() : hireStaff(def.id);
        if (!res.ok) {
          if (res.reason === 'insufficient_funds') {
            showToast('Dinero insuficiente', 'error');
          }
          return;
        }
        playPurchaseChime();
        if (def.kind === 'upgrade') {
          if (typeof tabletCallbacks.onPurchaseAutoStorage === 'function') {
            tabletCallbacks.onPurchaseAutoStorage(res);
          }
          showToast('¡Almacenamiento automático instalado en tu tienda!', 'success');
        } else {
          if (typeof tabletCallbacks.onHireStaff === 'function') {
            tabletCallbacks.onHireStaff(res);
          }
          showToast(`¡${def.name} contratado y listo para trabajar!`, 'success');
        }
        renderServiceStaffPanel();
      });
    }

    grid.appendChild(card);
  });
}

function renderUpgradesPanel() {
  const container = document.getElementById('tablet-upgrades-panel');
  if (!container) return;

  const speedLevel = GameState.upgrades?.staffSpeedLevel || 1;
  const speedMult = getStaffSpeedMultiplier();
  const nextSpeedCost = getNextStaffSpeedCost();
  const speedPct = Math.round((speedLevel / MAX_STAFF_SPEED_LEVEL) * 100);

  const maxCustomers = getMaxCustomerCapacity();
  const nextCapCost = getNextCustomerCapacityCost();
  const capPct = Math.round(((maxCustomers - 5) / (MAX_CUSTOMERS_CAP - 5)) * 100);

  container.innerHTML = `
    <article class="upgrade-card" data-upgrade="staffSpeed">
      <div class="upgrade-card-head">
        <h4>Velocidad del Personal</h4>
        <span class="upgrade-level-badge">Nv. ${speedLevel}/${MAX_STAFF_SPEED_LEVEL} · x${speedMult.toFixed(2)}</span>
      </div>
      <p class="upgrade-card-desc">Aumenta un +20% por nivel la velocidad de cobro del Cajero, caminata del Mensajero y servicio de Maquillaje.</p>
      <div class="upgrade-bar-track"><div class="upgrade-bar-fill" style="width:${speedPct}%"></div></div>
      <button id="btn-upgrade-speed" type="button" class="service-hire-btn ${nextSpeedCost === null ? 'is-hired' : ''}" ${nextSpeedCost === null ? 'disabled' : ''}>
        ${nextSpeedCost === null ? 'Nivel Máximo ✓' : `Mejorar (+20%) · ${formatMoney(nextSpeedCost)}`}
      </button>
    </article>

    <article class="upgrade-card" data-upgrade="customerCap">
      <div class="upgrade-card-head">
        <h4>Capacidad de Clientes Simultáneos</h4>
        <span class="upgrade-level-badge">${maxCustomers}/${MAX_CUSTOMERS_CAP} clientes</span>
      </div>
      <p class="upgrade-card-desc">Permite recibir más compradores simultáneos dentro de tu boutique para disparar tus ventas diarias.</p>
      <div class="upgrade-bar-track"><div class="upgrade-bar-fill" style="width:${Math.max(12, capPct)}%"></div></div>
      <button id="btn-upgrade-capacity" type="button" class="service-hire-btn ${nextCapCost === null ? 'is-hired' : ''}" ${nextCapCost === null ? 'disabled' : ''}>
        ${nextCapCost === null ? 'Capacidad Máxima ✓' : `Aumentar +1 Cliente · ${formatMoney(nextCapCost)}`}
      </button>
    </article>
  `;

  document.getElementById('btn-upgrade-speed')?.addEventListener('click', () => {
    const res = upgradeStaffSpeed();
    if (!res.ok) {
      if (res.reason === 'insufficient_funds') showToast('Dinero insuficiente', 'error');
      return;
    }
    playPurchaseChime();
    if (typeof tabletCallbacks.onUpgradeApplied === 'function') {
      tabletCallbacks.onUpgradeApplied({ type: 'staffSpeed', ...res });
    }
    showToast(`Velocidad del personal mejorada a x${res.multiplier.toFixed(2)}`, 'success');
    renderUpgradesPanel();
  });

  document.getElementById('btn-upgrade-capacity')?.addEventListener('click', () => {
    const res = upgradeCustomerCapacity();
    if (!res.ok) {
      if (res.reason === 'insufficient_funds') showToast('Dinero insuficiente', 'error');
      return;
    }
    playPurchaseChime();
    if (typeof tabletCallbacks.onUpgradeApplied === 'function') {
      tabletCallbacks.onUpgradeApplied({ type: 'customerCapacity', ...res });
    }
    showToast(`Capacidad ampliada a ${res.maxCustomers} clientes simultáneos`, 'success');
    renderUpgradesPanel();
  });
}

function renderActionsPanel() {
  const container = document.getElementById('tablet-actions-panel');
  if (!container) return;

  const isActive = syncMarketingCampaign(Date.now());
  const remainingMs = isActive ? Math.max(0, (GameState.upgrades?.marketingEndsAt || 0) - Date.now()) : 0;

  container.innerHTML = `
    <article class="marketing-action-card ${isActive ? 'is-active' : ''}">
      <div class="marketing-art">
        <svg viewBox="0 0 88 88" width="74" height="74" aria-hidden="true">
          <rect x="14" y="16" width="42" height="54" rx="6" fill="#fff1f2" stroke="#db2777" stroke-width="3"/>
          <rect x="20" y="24" width="30" height="12" rx="3" fill="#ff2e93"/>
          <line x1="21" y1="45" x2="49" y2="45" stroke="#be185d" stroke-width="3" stroke-linecap="round"/>
          <line x1="21" y1="54" x2="43" y2="54" stroke="#f472b6" stroke-width="3" stroke-linecap="round"/>
          <path d="M52 52l22-12v28L52 56z" fill="#fb923c" stroke="#9a3412" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="74" cy="40" r="4" fill="#facc15"/>
        </svg>
      </div>
      <div class="marketing-copy">
        <div class="marketing-head">
          <h4>Campaña de Volantes en el Centro Comercial</h4>
          <span id="marketing-status-pill" class="marketing-status-pill ${isActive ? 'is-running' : ''}">
            ${isActive ? `Activa · ${formatDurationMs(remainingMs)}` : 'Lista para lanzar'}
          </span>
        </div>
        <p>Reparte volantes promocionales por todo el pasillo para duplicar la velocidad de llegada de nuevos clientes durante 3 minutos.</p>
        <button id="btn-launch-flyers" type="button" class="service-hire-btn ${isActive ? 'is-hired' : ''}" ${isActive ? 'disabled' : ''}>
          ${isActive ? `Campaña en curso (${formatDurationMs(remainingMs)})` : `Lanzar Campaña · ${formatMoney(MARKETING_CAMPAIGN_COST)}`}
        </button>
      </div>
    </article>
  `;

  document.getElementById('btn-launch-flyers')?.addEventListener('click', () => {
    const res = startFlyerCampaign(Date.now());
    if (!res.ok) {
      if (res.reason === 'insufficient_funds') showToast('Dinero insuficiente', 'error');
      return;
    }
    playPurchaseChime();
    if (typeof tabletCallbacks.onMarketingStarted === 'function') {
      tabletCallbacks.onMarketingStarted(res);
    }
    showToast('¡Campaña de Volantes activa! Llegan el doble de clientes por 3 min.', 'success');
    renderActionsPanel();
  });

  clearMarketingTicker();
  if (isActive) {
    marketingTickId = window.setInterval(() => {
      if (!isOpenState || activeTab !== 'staff' || activeStaffSubtab !== 'actions') {
        clearMarketingTicker();
        return;
      }
      const stillActive = syncMarketingCampaign(Date.now());
      if (!stillActive) {
        clearMarketingTicker();
        renderActionsPanel();
        return;
      }
      const left = Math.max(0, (GameState.upgrades?.marketingEndsAt || 0) - Date.now());
      const pill = document.getElementById('marketing-status-pill');
      const btn = document.getElementById('btn-launch-flyers');
      if (pill) pill.textContent = `Activa · ${formatDurationMs(left)}`;
      if (btn) btn.textContent = `Campaña en curso (${formatDurationMs(left)})`;
    }, 1000);
  }
}

function renderFinancePanel() {
  const container = document.getElementById('tablet-finance-panel');
  if (!container) return;

  container.innerHTML = '';
  Object.values(GameState.products).forEach((product) => {
    if (!product.unlocked) return;
    const perception = getPricePerception(product.sellPrice, product.unitCost);
    const fairness = evaluatePriceFairness(product);
    const profit = roundCurrency(product.sellPrice - product.unitCost);
    const profitLabel = `${profit >= 0 ? '+' : ''}${formatMoney(profit)}`;

    const card = document.createElement('article');
    card.className = 'finance-card';
    card.dataset.productId = product.id;

    card.innerHTML = `
      <div class="finance-card-head">
        <span class="finance-card-title">${product.name}</span>
        <span class="perception-tag perception-tag--${perception.level}" style="background:${fairness.color}22;color:${fairness.color};border-color:${fairness.color}55">${fairness.label}</span>
      </div>
      <div class="finance-metrics">
        <span>Costo: ${formatMoney(product.unitCost)}</span>
        <span>Mercado: ${formatMoney(fairness.marketPrice)}</span>
        <span>Ganancia: ${profitLabel}</span>
      </div>
      <div class="finance-price-controls">
        <button type="button" class="price-step-btn" data-price-step="-0.5" aria-label="Bajar precio de ${product.name}">-$0.50</button>
        <span class="price-current-value">${formatMoney(product.sellPrice)}</span>
        <button type="button" class="price-step-btn" data-price-step="0.5" aria-label="Subir precio de ${product.name}">+$0.50</button>
      </div>
    `;

    card.querySelectorAll('.price-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const step = Number(btn.dataset.priceStep || 0);
        const minAllowed = Math.max(0.5, roundCurrency(product.unitCost));
        const nextPrice = Math.max(minAllowed, roundCurrency(product.sellPrice + step));
        updateProductPrice(product.id, nextPrice);
        if (typeof tabletCallbacks.onPriceChanged === 'function') {
          tabletCallbacks.onPriceChanged(product.id, nextPrice);
        }
        renderFinancePanel();
      });
    });

    container.appendChild(card);
  });
}

function handleBuyClick() {
  const summary = calculateCartSummary(cart, GameState.products);
  if (summary.items.length === 0) {
    showToast('Tu carrito está vacío', 'warning');
    return;
  }

  if (GameState.money < summary.total) {
    showToast('Dinero insuficiente', 'error');
    return;
  }

  const purchasedBoxes = [];
  const purchasedFurniture = [];

  summary.items.forEach((item) => {
    if (item.kind === 'furniture') {
      purchasedFurniture.push({
        itemType: item.itemType,
        name: item.name,
        qty: item.boxes,
        unitPrice: item.unitPrice,
      });
    } else {
      purchasedBoxes.push({
        productId: item.productId,
        name: item.name,
        boxes: item.boxes,
        unitsPerBox: item.unitsPerBox,
      });
    }
  });

  const reason = purchasedFurniture.length > 0 && purchasedBoxes.length === 0 ? 'upgrade' : 'supply';
  const paid = spendMoney(summary.total, reason);
  if (!paid) {
    showToast('Dinero insuficiente', 'error');
    return;
  }

  playPurchaseChime();
  clearCart();

  if (purchasedBoxes.length > 0 && typeof tabletCallbacks.onPurchaseBoxes === 'function') {
    tabletCallbacks.onPurchaseBoxes(purchasedBoxes, summary.total);
  }

  if (purchasedFurniture.length > 0) {
    closeTablet();
    if (typeof tabletCallbacks.onPurchaseFurniture === 'function') {
      tabletCallbacks.onPurchaseFurniture(purchasedFurniture, summary.total);
    }
    const totalUnits = purchasedFurniture.reduce((acc, f) => acc + f.qty, 0);
    showToast(
      `¡Mueble adquirido (${totalUnits})! Elige dónde colocarlo en tu tienda.`,
      'success',
    );
    return;
  }

  if (!GameState.upgrades?.autoStorage) {
    showToast(
      `Compra realizada (${summary.totalBoxes} ${summary.totalBoxes === 1 ? 'caja' : 'cajas'})`,
      'success',
    );
  }
}

function renderTabletContent() {
  if (!modalRoot) return;
  clearMarketingTicker();
  modalRoot.dataset.accent = activeTab;

  const titleEl = document.getElementById('tablet-window-title');
  const balanceEl = document.getElementById('tablet-balance-tag');
  const contentArea = document.getElementById('tablet-content-area');
  if (titleEl) titleEl.textContent = TAB_TITLES[activeTab] || 'Tablet de Gestión';
  if (balanceEl) balanceEl.textContent = `Saldo: ${formatMoney(GameState.money)}`;

  modalRoot.querySelectorAll('.tablet-side-tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === activeTab);
  });

  if (!contentArea) return;

  if (activeTab === 'shop') {
    const isProducts = activeShopSubtab === 'products';
    contentArea.innerHTML = `
      <div class="tablet-subtabs" role="tablist" aria-label="Categorías de tienda">
        <button type="button" class="tablet-subtab ${isProducts ? 'is-active' : ''}" data-subtab="products">Producto</button>
        <button type="button" class="tablet-subtab ${!isProducts ? 'is-active' : ''}" data-subtab="shelves">Estanterías</button>
      </div>
      <div class="tablet-shop-layout">
        <div class="tablet-catalog-col">
          <div class="tablet-filters">
            <input id="tablet-search-input" class="tablet-search-input" type="search" placeholder="${isProducts ? 'Buscar producto...' : 'Buscar mueble...'}" value="${searchQuery.replace(/"/g, '&quot;')}" aria-label="Buscar en catálogo" />
            ${
              isProducts
                ? `<select id="tablet-category-select" class="tablet-category-select" aria-label="Filtrar por categoría">
                    <option value="all" ${selectedCategory === 'all' ? 'selected' : ''}>Todos los artículos</option>
                    <option value="face" ${selectedCategory === 'face' ? 'selected' : ''}>Rostro</option>
                    <option value="eyes_lips" ${selectedCategory === 'eyes_lips' ? 'selected' : ''}>Ojos y Labios</option>
                    <option value="skincare" ${selectedCategory === 'skincare' ? 'selected' : ''}>Skincare</option>
                    <option value="fragrance" ${selectedCategory === 'fragrance' ? 'selected' : ''}>Perfumes</option>
                    <option value="accessories" ${selectedCategory === 'accessories' ? 'selected' : ''}>Accesorios</option>
                  </select>`
                : '<span class="tablet-shelves-hint">Coloca en la tienda · M para mover</span>'
            }
          </div>
          <div id="${isProducts ? 'tablet-product-grid' : 'tablet-shelves-grid'}" class="product-grid"></div>
        </div>
        <aside class="cart-panel" aria-label="Carrito de compras">
          <h3 class="cart-panel-title">Carrito de compras</h3>
          <div class="cart-table-head">
            <span>Objeto</span>
            <span>Total</span>
            <span style="text-align:right">Cantidad</span>
          </div>
          <div id="cart-items-list" class="cart-items-list"></div>
          <div class="cart-footer">
            <div class="cart-total-row">
              <span>Total</span>
              <span id="cart-total-value">$0.00</span>
            </div>
            <div class="cart-actions">
              <button id="cart-buy-btn" type="button">Comprar</button>
              <button id="cart-clear-btn" type="button" aria-label="Vaciar carrito" title="Vaciar carrito">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v6M14 11v6" />
                </svg>
              </button>
            </div>
          </div>
        </aside>
      </div>
    `;

    contentArea.querySelectorAll('.tablet-subtab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeShopSubtab = btn.dataset.subtab || 'products';
        searchQuery = '';
        renderTabletContent();
      });
    });

    const searchEl = document.getElementById('tablet-search-input');
    const selectEl = document.getElementById('tablet-category-select');
    const buyBtn = document.getElementById('cart-buy-btn');
    const clearBtn = document.getElementById('cart-clear-btn');

    searchEl?.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      if (isProducts) renderCatalogGrid();
      else renderShelvesGrid();
    });
    searchEl?.addEventListener('keydown', (e) => {
      e.stopPropagation();
    });
    selectEl?.addEventListener('change', (e) => {
      selectedCategory = e.target.value || 'all';
      renderCatalogGrid();
    });
    buyBtn?.addEventListener('click', handleBuyClick);
    clearBtn?.addEventListener('click', clearCart);

    if (isProducts) {
      renderCatalogGrid();
    } else {
      renderShelvesGrid();
    }
    renderCartPanel();
    return;
  }

  if (activeTab === 'licenses') {
    const isLic = activeBlueSubtab === 'licenses';
    contentArea.innerHTML = `
      <div class="tablet-subtabs-row">
        <div class="tablet-subtabs" role="tablist" aria-label="Licencias y expansión">
          <button type="button" class="tablet-subtab ${isLic ? 'is-active' : ''}" data-blue-subtab="licenses">Licencia</button>
          <button type="button" class="tablet-subtab ${!isLic ? 'is-active' : ''}" data-blue-subtab="expand">Expandir</button>
        </div>
        <span class="tablet-level-readout">Nivel de tienda: ${GameState.storeLevel} · Expansión ${GameState.expansionLevel}/8</span>
      </div>
      <div id="${isLic ? 'tablet-licenses-grid' : 'tablet-expand-grid'}" class="blue-cards-grid"></div>
    `;

    contentArea.querySelectorAll('[data-blue-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeBlueSubtab = btn.dataset.blueSubtab || 'licenses';
        renderTabletContent();
      });
    });

    if (isLic) renderLicensesPanel();
    else renderExpansionPanel();
    return;
  }

  if (activeTab === 'staff') {
    contentArea.innerHTML = `
      <div class="tablet-subtabs-row">
        <div class="tablet-subtabs" role="tablist" aria-label="Gestión de servicio y personal">
          <button type="button" class="tablet-subtab ${activeStaffSubtab === 'service' ? 'is-active' : ''}" data-staff-subtab="service">Servicio</button>
          <button type="button" class="tablet-subtab ${activeStaffSubtab === 'upgrades' ? 'is-active' : ''}" data-staff-subtab="upgrades">Mejora</button>
          <button type="button" class="tablet-subtab ${activeStaffSubtab === 'actions' ? 'is-active' : ''}" data-staff-subtab="actions">Acciones</button>
        </div>
        <span class="tablet-level-readout">Personal activo · Vel. x${getStaffSpeedMultiplier().toFixed(2)}</span>
      </div>
      ${
        activeStaffSubtab === 'service'
          ? '<div id="tablet-service-grid" class="service-cards-grid"></div>'
          : activeStaffSubtab === 'upgrades'
            ? '<div id="tablet-upgrades-panel" class="upgrades-panel"></div>'
            : '<div id="tablet-actions-panel" class="actions-panel"></div>'
      }
    `;

    contentArea.querySelectorAll('[data-staff-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStaffSubtab = btn.dataset.staffSubtab || 'service';
        renderTabletContent();
      });
    });

    if (activeStaffSubtab === 'service') renderServiceStaffPanel();
    else if (activeStaffSubtab === 'upgrades') renderUpgradesPanel();
    else renderActionsPanel();
    return;
  }

  if (activeTab === 'finance') {
    contentArea.innerHTML = '<div id="tablet-finance-panel" class="finance-panel"></div>';
    renderFinancePanel();
  }
}

function createTabletModalMarkup() {
  return `
    <div class="tablet-window" role="dialog" aria-modal="true" aria-labelledby="tablet-window-title">
      <button id="tablet-close-btn" type="button" aria-label="Cerrar tablet">✕</button>

      <div class="tablet-side-tabs" aria-label="Secciones de la tablet">
        <button type="button" class="tablet-side-tab is-active" data-tab="shop" aria-label="Catálogo y Carrito" title="Productos y Estanterías">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="9" cy="20" r="1.6" />
            <circle cx="18" cy="20" r="1.6" />
            <path d="M2.5 4h2.8l2.2 10.5h10.8l2-7.5H6.2" />
          </svg>
        </button>

        <button type="button" class="tablet-side-tab" data-tab="licenses" aria-label="Licencias y Expansión" title="Licencias y Expansión">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="5" y="4" width="14" height="17" rx="2.5" />
            <path d="M9 9h6M9 13h6M9 17h4" />
          </svg>
        </button>

        <button type="button" class="tablet-side-tab" data-tab="staff" aria-label="Servicio, Mejoras y Acciones" title="Servicio y Personal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 9l1.5-5h15L21 9" />
            <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
            <path d="M5 12v8h14v-8" />
          </svg>
        </button>

        <button type="button" class="tablet-side-tab" data-tab="finance" aria-label="Finanzas y Precios" title="Finanzas y Precios">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M8 4h8l-1.8 3.2h-4.4L8 4z" />
            <path d="M7 9.5C5 11.8 4.5 14.8 5.2 17.5A4.5 4.5 0 0 0 9.6 21h4.8a4.5 4.5 0 0 0 4.4-3.5c.7-2.7.2-5.7-1.8-8L14.5 7.2h-5L7 9.5z" />
            <path d="M12 11.5v6M10.3 13.3c0-.9.8-1.4 1.7-1.4s1.7.5 1.7 1.3c0 1.4-3.4 1-3.4 2.4 0 .8.8 1.3 1.7 1.3s1.7-.5 1.7-1.3" />
          </svg>
        </button>
      </div>

      <div class="tablet-body">
        <div class="tablet-header-row">
          <h2 id="tablet-window-title" class="tablet-title">Tienda de Suministros</h2>
          <div id="tablet-balance-tag" class="tablet-balance-tag">Saldo: $150.00</div>
        </div>
        <div id="tablet-content-area" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;"></div>
      </div>
    </div>
  `;
}

export function openTablet(tabName = 'shop', subtab = null) {
  if (!modalRoot) return;
  let normalized = tabName;
  if (tabName === 'expand') {
    normalized = 'licenses';
    activeBlueSubtab = 'expand';
  } else if (tabName === 'tablet' || !TAB_TITLES[tabName]) {
    normalized = 'shop';
  }
  activeTab = normalized;
  if (normalized === 'shop') {
    activeShopSubtab = subtab === 'shelves' ? 'shelves' : 'products';
  } else if (normalized === 'licenses' && (subtab === 'expand' || subtab === 'licenses')) {
    activeBlueSubtab = subtab;
  } else if (normalized === 'staff' && ['service', 'upgrades', 'actions'].includes(subtab)) {
    activeStaffSubtab = subtab;
  }
  isOpenState = true;
  modalRoot.classList.add('is-open');
  document.body.dataset.modalOpen = 'true';
  renderTabletContent();
}

export function closeTablet() {
  if (!modalRoot) return;
  clearMarketingTicker();
  isOpenState = false;
  modalRoot.classList.remove('is-open');
  if (document.body.dataset.checkoutOpen !== 'true') {
    document.body.dataset.modalOpen = 'false';
  }
}

let shelfPriceModalEl = null;
let shelfPriceEscapeFn = null;

export function closeShelfPriceEditor() {
  if (shelfPriceEscapeFn && typeof window !== 'undefined') {
    window.removeEventListener('keydown', shelfPriceEscapeFn);
    shelfPriceEscapeFn = null;
  }
  if (shelfPriceModalEl && shelfPriceModalEl.parentNode) {
    shelfPriceModalEl.parentNode.removeChild(shelfPriceModalEl);
  }
  shelfPriceModalEl = null;
  if (
    !isOpenState &&
    typeof document !== 'undefined' &&
    document.body.dataset.checkoutOpen !== 'true'
  ) {
    document.body.dataset.modalOpen = 'false';
  }
}

export function openShelfPriceEditor(productId, options = {}) {
  const product = GameState.products?.[productId];
  if (!product || typeof document === 'undefined') return null;

  const modalLayer = document.getElementById('modal-layer');
  if (!modalLayer) return null;

  closeShelfPriceEditor();

  const onPriceChanged = options.onPriceChanged || tabletCallbacks.onPriceChanged;
  const minAllowed = 0.1;

  const overlay = document.createElement('div');
  overlay.id = 'shelf-price-modal';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', `Precio de ${product.name}`);

  const initialFairness = evaluatePriceFairness(product);
  const fairRounded = roundCurrency(initialFairness.marketPrice);

  overlay.innerHTML = `
    <div class="shelf-price-card">
      <div class="shelf-price-header">
        <div class="shelf-price-thumb">${buildProductThumbVisual(product)}</div>
        <div class="shelf-price-title-wrap">
          <div class="shelf-price-kicker">Etiqueta de estante</div>
          <h3 class="shelf-price-title">${product.name}</h3>
        </div>
        <button id="shelf-price-close-btn" type="button" class="shelf-price-close" aria-label="Cerrar editor">×</button>
      </div>

      <div class="shelf-price-meta">
        <span>Costo unidad: <strong>${formatMoney(product.unitCost)}</strong></span>
        <span>Mercado: <strong>${formatMoney(initialFairness.marketPrice)}</strong></span>
      </div>

      <div id="shelf-price-fairness-badge" class="shelf-fairness-pill">${initialFairness.label}</div>

      <div class="shelf-price-stepper">
        <button id="shelf-price-minus" type="button" class="shelf-step-btn" aria-label="Bajar precio -$0.50">-$0.50</button>
        <div class="shelf-price-input-wrap">
          <span class="shelf-currency">$</span>
          <input id="shelf-price-input" type="number" step="0.10" min="0.10" value="${Number(product.sellPrice).toFixed(2)}" aria-label="Precio de venta" />
        </div>
        <button id="shelf-price-plus" type="button" class="shelf-step-btn" aria-label="Subir precio +$0.50">+$0.50</button>
      </div>

      <div class="shelf-price-actions">
        <button id="shelf-price-fair-btn" type="button" class="shelf-price-fair-btn">
          Poner precio justo (${formatMoney(fairRounded)})
        </button>
        <button id="shelf-price-done-btn" type="button" class="shelf-price-done-btn">Listo</button>
      </div>
    </div>
  `;

  modalLayer.appendChild(overlay);
  shelfPriceModalEl = overlay;
  document.body.dataset.modalOpen = 'true';

  const inputEl = overlay.querySelector('#shelf-price-input');
  const badgeEl = overlay.querySelector('#shelf-price-fairness-badge');

  const syncVisuals = (priceVal) => {
    const prodNow = GameState.products?.[productId] || product;
    const evalRes = evaluatePriceFairness(prodNow, priceVal);
    if (badgeEl) {
      badgeEl.textContent = evalRes.label;
      badgeEl.style.background = `${evalRes.color}20`;
      badgeEl.style.borderColor = evalRes.color;
      badgeEl.style.color = evalRes.color;
    }
    if (inputEl && document.activeElement !== inputEl) {
      inputEl.value = Number(priceVal).toFixed(2);
    }
  };

  syncVisuals(product.sellPrice);

  const commitPrice = (targetPrice) => {
    const clamped = Math.max(minAllowed, roundCurrency(targetPrice));
    const updated = updateProductPrice(productId, clamped);
    if (updated === null) return;
    if (inputEl) inputEl.value = Number(updated).toFixed(2);
    syncVisuals(updated);
    if (typeof onPriceChanged === 'function') {
      onPriceChanged(productId, updated);
    }
  };

  overlay.querySelector('#shelf-price-minus')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const cur = Number(GameState.products?.[productId]?.sellPrice) || product.sellPrice;
    commitPrice(cur - 0.5);
  });

  overlay.querySelector('#shelf-price-plus')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const cur = Number(GameState.products?.[productId]?.sellPrice) || product.sellPrice;
    commitPrice(cur + 0.5);
  });

  overlay.querySelector('#shelf-price-fair-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    commitPrice(fairRounded);
    showToast(`Precio ajustado al mercado (${formatMoney(fairRounded)})`, 'success');
  });

  inputEl?.addEventListener('change', () => {
    const val = Number(inputEl.value);
    if (Number.isFinite(val) && val >= minAllowed) {
      commitPrice(val);
    } else {
      inputEl.value = Number(GameState.products?.[productId]?.sellPrice || product.sellPrice).toFixed(2);
    }
  });

  overlay.querySelector('#shelf-price-close-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeShelfPriceEditor();
  });

  overlay.querySelector('#shelf-price-done-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeShelfPriceEditor();
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeShelfPriceEditor();
    }
  });

  shelfPriceEscapeFn = (e) => {
    if (e.key === 'Escape') {
      closeShelfPriceEditor();
    }
  };
  window.addEventListener('keydown', shelfPriceEscapeFn);

  return overlay;
}

export function initTablet(callbacks = {}) {
  tabletCallbacks = callbacks || {};
  const modalLayer = document.getElementById('modal-layer');
  if (!modalLayer) return () => {};

  if (unsubscribeFn) {
    unsubscribeFn();
    unsubscribeFn = null;
  }
  clearMarketingTicker();
  closeShelfPriceEditor();

  const existing = document.getElementById('tablet-modal');
  if (existing) {
    existing.remove();
  }

  modalRoot = document.createElement('div');
  modalRoot.id = 'tablet-modal';
  modalRoot.dataset.accent = activeTab;
  modalRoot.innerHTML = createTabletModalMarkup();
  modalLayer.appendChild(modalRoot);

  modalRoot.querySelector('#tablet-close-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeTablet();
  });

  modalRoot.addEventListener('click', (e) => {
    if (e.target === modalRoot) {
      closeTablet();
    }
  });

  modalRoot.querySelectorAll('.tablet-side-tab').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = btn.dataset.tab || 'shop';
      activeTab = next;
      renderTabletContent();
    });
  });

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && isOpenState) {
      closeTablet();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  unsubscribeFn = subscribeState((state) => {
    if (!isOpenState) return;
    const balanceEl = document.getElementById('tablet-balance-tag');
    if (balanceEl) {
      balanceEl.textContent = `Saldo: ${formatMoney(state.money)}`;
    }
    const readoutEl = modalRoot?.querySelector('.tablet-level-readout');
    if (readoutEl) {
      if (activeTab === 'licenses') {
        readoutEl.textContent = `Nivel de tienda: ${state.storeLevel} · Expansión ${state.expansionLevel || 0}/8`;
      } else if (activeTab === 'staff') {
        readoutEl.textContent = `Personal activo · Vel. x${getStaffSpeedMultiplier().toFixed(2)}`;
      }
    }
  });

  return () => {
    clearMarketingTicker();
    closeShelfPriceEditor();
    window.removeEventListener('keydown', onKeyDown);
    if (unsubscribeFn) {
      unsubscribeFn();
      unsubscribeFn = null;
    }
    if (modalRoot && modalRoot.parentNode) {
      modalRoot.parentNode.removeChild(modalRoot);
    }
    modalRoot = null;
    isOpenState = false;
  };
}
