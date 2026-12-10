const STORAGE_KEY = 'makeup_store_save_v1';

export const DAY_START_MINUTES = 510; // 08:30
export const DAY_EARLY_CLOSE_MINUTES = 1140; // 19:00
export const DAY_END_MINUTES = 1260; // 21:00
export const MINUTES_PER_REAL_SECOND = 1.5;
export const GIFT_REWARD_AMOUNT = 25.0;
export const GIFT_COOLDOWN_MS = 180000; // 3 minutos
export const MARKETING_DURATION_MS = 180000; // 3 minutos
export const MARKETING_CAMPAIGN_COST = 150;
export const BASE_MAX_CUSTOMERS = 5;
export const MAX_CUSTOMERS_CAP = 10;
export const MAX_STAFF_SPEED_LEVEL = 5;

export const LICENSE_DEFINITIONS = [
  {
    id: 'extra_1',
    name: 'Licencia adicional_1',
    tier: 'additional',
    reqLevel: 1,
    cost: 450,
    theme: 'red_white',
    subtitle: 'Línea Skincare Roja y Blanca',
    products: ['sk_essence', 'sk_cream'],
  },
  {
    id: 'extra_2',
    name: 'Licencia adicional_2',
    tier: 'additional',
    reqLevel: 2,
    cost: 650,
    theme: 'gold',
    subtitle: 'Línea Dorada Luxury',
    products: ['luxury_serum', 'gold_eye_cream'],
  },
  {
    id: 'extra_3',
    name: 'Licencia adicional_3',
    tier: 'additional',
    reqLevel: 3,
    cost: 850,
    theme: 'botanical',
    subtitle: 'Línea Botánica Verde',
    products: ['herbal_lotion', 'botanical_mist'],
  },
  {
    id: 'lic_1',
    name: 'Licencia_1',
    tier: 'standard',
    reqLevel: 2,
    cost: 250,
    theme: 'blue',
    subtitle: 'Maquillaje Profesional Base',
    products: ['foundation', 'eyeshadow_pro'],
  },
  {
    id: 'lic_2',
    name: 'Licencia_2',
    tier: 'standard',
    reqLevel: 4,
    cost: 600,
    theme: 'blue',
    subtitle: 'Fragancias y Correctores HD',
    products: ['perfume_floral', 'concealer'],
  },
  {
    id: 'lic_3',
    name: 'Licencia_3',
    tier: 'standard',
    reqLevel: 6,
    cost: 1200,
    theme: 'blue',
    subtitle: 'Mirada y Acabado Sedoso',
    products: ['mascara_vol', 'setting_powder'],
  },
  {
    id: 'lic_4',
    name: 'Licencia_4',
    tier: 'standard',
    reqLevel: 8,
    cost: 2500,
    theme: 'blue',
    subtitle: 'Accesorios Glam e Iluminación',
    products: ['brush_set', 'liquid_highlighter'],
  },
  {
    id: 'lic_5',
    name: 'Licencia_5',
    tier: 'standard',
    reqLevel: 10,
    cost: 5000,
    theme: 'blue',
    subtitle: 'Colección Exclusiva VIP',
    products: ['led_mirror', 'vip_perfume'],
  },
];

export const LICENSE_MAP = Object.fromEntries(
  LICENSE_DEFINITIONS.map((lic) => [lic.id, lic]),
);

export const EXPANSION_DEFINITIONS = [
  {
    level: 1,
    id: 'expand_1',
    name: 'Expandir_1',
    reqLevel: 2,
    cost: 400,
    floor: 1,
    summary: 'Planta baja +2m fondo y ancho',
  },
  {
    level: 2,
    id: 'expand_2',
    name: 'Expandir_2',
    reqLevel: 4,
    cost: 900,
    floor: 1,
    summary: 'Salón ampliado para nuevos estantes',
  },
  {
    level: 3,
    id: 'expand_3',
    name: 'Expandir_3',
    reqLevel: 6,
    cost: 1800,
    floor: 1,
    summary: 'Boutique gran formato planta baja',
  },
  {
    level: 4,
    id: 'expand_4',
    name: 'Expandir_4',
    reqLevel: 8,
    cost: 3200,
    floor: 1,
    summary: 'Planta baja máxima capacidad',
  },
  {
    level: 5,
    id: 'expand_5',
    name: 'Expandir_5',
    reqLevel: 10,
    cost: 5500,
    floor: 2,
    summary: 'Escalera eléctrica + 2º Piso inicial',
  },
  {
    level: 6,
    id: 'expand_6',
    name: 'Expandir_6',
    reqLevel: 12,
    cost: 8000,
    floor: 2,
    summary: 'Amplía la galería del 2º Piso',
  },
  {
    level: 7,
    id: 'expand_7',
    name: 'Expandir_7',
    reqLevel: 14,
    cost: 12000,
    floor: 2,
    summary: 'Salón VIP panorámico en 2º Piso',
  },
  {
    level: 8,
    id: 'expand_8',
    name: 'Expandir_8',
    reqLevel: 16,
    cost: 18000,
    floor: 2,
    summary: 'Boutique insignia completa de 2 plantas',
  },
];

export const STAFF_DEFINITIONS = [
  {
    id: 'cashier',
    kind: 'staff',
    name: 'Cajero',
    cost: 850,
    badge: 'Auto-cobro en caja',
    description:
      'Se posiciona tras el mostrador y cobra automáticamente a los clientes en fila cuando no operas la caja.',
  },
  {
    id: 'courier',
    kind: 'staff',
    name: 'Mensajero',
    cost: 650,
    badge: 'Reabastecimiento',
    description:
      'Recoge las cajas entregadas en la entrada y coloca los productos en los estantes con espacio libre.',
  },
  {
    id: 'autoStorage',
    kind: 'upgrade',
    name: 'Almacenamiento de reabastecimiento automático',
    cost: 1100,
    badge: 'Rack de almacén',
    description:
      'Instala una estantería metálica de almacén que distribuye tus pedidos directo a estantes sin acumular cajas.',
  },
  {
    id: 'makeupArtist',
    kind: 'staff',
    name: 'Artista de maquillaje',
    cost: 950,
    badge: 'Servicio +$18.00',
    description:
      'Instala un tocador LED, invita a los clientes a maquillarse en tienda y genera +$18.00 por servicio.',
  },
];

export const STAFF_SPEED_COSTS = [0, 0, 450, 900, 1600, 2600];
export const CUSTOMER_CAPACITY_COSTS = [400, 750, 1200, 1800, 2500];

function createDefaultProducts() {
  return {
    blush: {
      id: 'blush',
      name: 'Rubor Terra Soul Samy',
      boxSize: 8,
      unitCost: 1.81,
      boxCost: 14.48,
      marketPrice: 4.5,
      sellPrice: 4.5,
      unlocked: true,
      shelfStock: 0,
    },
    eyeliner: {
      id: 'eyeliner',
      name: 'Delineador de ojos 1',
      boxSize: 8,
      unitCost: 2.31,
      boxCost: 18.48,
      marketPrice: 5.5,
      sellPrice: 5.5,
      unlocked: true,
      shelfStock: 0,
    },
    comb: {
      id: 'comb',
      name: 'Peine portátil',
      boxSize: 8,
      unitCost: 1.8,
      boxCost: 14.4,
      marketPrice: 4.2,
      sellPrice: 4.2,
      unlocked: true,
      shelfStock: 0,
    },
    lipbalm: {
      id: 'lipbalm',
      name: 'Bálsamo labial 1',
      boxSize: 8,
      unitCost: 3.96,
      boxCost: 31.68,
      marketPrice: 8.9,
      sellPrice: 8.9,
      unlocked: true,
      shelfStock: 0,
    },
    spray: {
      id: 'spray',
      name: 'Spray hidratante',
      boxSize: 8,
      unitCost: 4.34,
      boxCost: 34.72,
      marketPrice: 9.8,
      sellPrice: 9.8,
      unlocked: true,
      shelfStock: 0,
    },
    lashes: {
      id: 'lashes',
      name: 'Pestañas 1',
      boxSize: 8,
      unitCost: 2.73,
      boxCost: 21.84,
      marketPrice: 6.5,
      sellPrice: 6.5,
      unlocked: true,
      shelfStock: 0,
    },
    // Marcas colombianas icónicas (desbloqueadas desde el inicio)
    nailen_powder: {
      id: 'nailen_powder',
      name: 'Polvo Compacto Nailen',
      boxSize: 8,
      unitCost: 2.1,
      boxCost: 16.8,
      marketPrice: 5.0,
      sellPrice: 5.0,
      unlocked: true,
      shelfStock: 0,
    },
    vogue_resist: {
      id: 'vogue_resist',
      name: 'Base Líquida Vogue Resist',
      boxSize: 8,
      unitCost: 3.4,
      boxCost: 27.2,
      marketPrice: 8.5,
      sellPrice: 8.5,
      unlocked: true,
      shelfStock: 0,
    },
    vogue_colorissimo: {
      id: 'vogue_colorissimo',
      name: 'Labial Vogue Coloríssimo',
      boxSize: 8,
      unitCost: 2.2,
      boxCost: 17.6,
      marketPrice: 5.5,
      sellPrice: 5.5,
      unlocked: true,
      shelfStock: 0,
    },
    bardot_legend: {
      id: 'bardot_legend',
      name: 'Pestañina Bardot Legend',
      boxSize: 8,
      unitCost: 2.4,
      boxCost: 19.2,
      marketPrice: 6.0,
      sellPrice: 6.0,
      unlocked: true,
      shelfStock: 0,
    },
    atenea_palette: {
      id: 'atenea_palette',
      name: 'Paleta Atenea Atemporal',
      boxSize: 8,
      unitCost: 5.2,
      boxCost: 41.6,
      marketPrice: 13.0,
      sellPrice: 13.0,
      unlocked: true,
      shelfStock: 0,
    },
    // Licencia adicional_1 (Skincare Roja/Blanca)
    sk_essence: {
      id: 'sk_essence',
      name: 'Esencia Facial SK',
      boxSize: 8,
      unitCost: 4.5,
      boxCost: 36.0,
      marketPrice: 10.5,
      sellPrice: 10.5,
      unlocked: false,
      shelfStock: 0,
    },
    sk_cream: {
      id: 'sk_cream',
      name: 'Crema Facial SK',
      boxSize: 8,
      unitCost: 5.2,
      boxCost: 41.6,
      marketPrice: 12.0,
      sellPrice: 12.0,
      unlocked: false,
      shelfStock: 0,
    },
    // Licencia adicional_2 (Línea Dorada)
    luxury_serum: {
      id: 'luxury_serum',
      name: 'Sérum Dorado Luxury',
      boxSize: 8,
      unitCost: 6.4,
      boxCost: 51.2,
      marketPrice: 14.9,
      sellPrice: 14.9,
      unlocked: false,
      shelfStock: 0,
    },
    gold_eye_cream: {
      id: 'gold_eye_cream',
      name: 'Contorno de Ojos Oro',
      boxSize: 8,
      unitCost: 5.9,
      boxCost: 47.2,
      marketPrice: 13.8,
      sellPrice: 13.8,
      unlocked: false,
      shelfStock: 0,
    },
    // Licencia adicional_3 (Línea Botánica Verde)
    herbal_lotion: {
      id: 'herbal_lotion',
      name: 'Loción Botánica Verde',
      boxSize: 8,
      unitCost: 4.8,
      boxCost: 38.4,
      marketPrice: 11.2,
      sellPrice: 11.2,
      unlocked: false,
      shelfStock: 0,
    },
    botanical_mist: {
      id: 'botanical_mist',
      name: 'Bruma Botánica Natural',
      boxSize: 8,
      unitCost: 5.1,
      boxCost: 40.8,
      marketPrice: 11.9,
      sellPrice: 11.9,
      unlocked: false,
      shelfStock: 0,
    },
    // Licencia_1
    foundation: {
      id: 'foundation',
      name: 'Base Líquida Pro',
      boxSize: 8,
      unitCost: 3.8,
      boxCost: 30.4,
      marketPrice: 8.9,
      sellPrice: 8.9,
      unlocked: false,
      shelfStock: 0,
    },
    eyeshadow_pro: {
      id: 'eyeshadow_pro',
      name: 'Paleta de Sombras Pro',
      boxSize: 8,
      unitCost: 4.6,
      boxCost: 36.8,
      marketPrice: 10.8,
      sellPrice: 10.8,
      unlocked: false,
      shelfStock: 0,
    },
    // Licencia_2
    perfume_floral: {
      id: 'perfume_floral',
      name: 'Perfume Floral Chic',
      boxSize: 8,
      unitCost: 6.2,
      boxCost: 49.6,
      marketPrice: 14.5,
      sellPrice: 14.5,
      unlocked: false,
      shelfStock: 0,
    },
    concealer: {
      id: 'concealer',
      name: 'Corrector HD',
      boxSize: 8,
      unitCost: 3.4,
      boxCost: 27.2,
      marketPrice: 7.9,
      sellPrice: 7.9,
      unlocked: false,
      shelfStock: 0,
    },
    // Licencia_3
    mascara_vol: {
      id: 'mascara_vol',
      name: 'Máscara Volumen Extremo',
      boxSize: 8,
      unitCost: 4.1,
      boxCost: 32.8,
      marketPrice: 9.6,
      sellPrice: 9.6,
      unlocked: false,
      shelfStock: 0,
    },
    setting_powder: {
      id: 'setting_powder',
      name: 'Polvo Fijador Sedoso',
      boxSize: 8,
      unitCost: 4.9,
      boxCost: 39.2,
      marketPrice: 11.5,
      sellPrice: 11.5,
      unlocked: false,
      shelfStock: 0,
    },
    // Licencia_4
    brush_set: {
      id: 'brush_set',
      name: 'Set de Brochas Glam',
      boxSize: 8,
      unitCost: 7.2,
      boxCost: 57.6,
      marketPrice: 16.9,
      sellPrice: 16.9,
      unlocked: false,
      shelfStock: 0,
    },
    liquid_highlighter: {
      id: 'liquid_highlighter',
      name: 'Iluminador Líquido Glow',
      boxSize: 8,
      unitCost: 5.5,
      boxCost: 44.0,
      marketPrice: 12.9,
      sellPrice: 12.9,
      unlocked: false,
      shelfStock: 0,
    },
    // Licencia_5
    led_mirror: {
      id: 'led_mirror',
      name: 'Espejo LED Portátil',
      boxSize: 8,
      unitCost: 9.5,
      boxCost: 76.0,
      marketPrice: 22.5,
      sellPrice: 22.5,
      unlocked: false,
      shelfStock: 0,
    },
    vip_perfume: {
      id: 'vip_perfume',
      name: 'Perfume VIP Royal',
      boxSize: 8,
      unitCost: 11.5,
      boxCost: 92.0,
      marketPrice: 27.9,
      sellPrice: 27.9,
      unlocked: false,
      shelfStock: 0,
    },
  };
}

function createDefaultLicenses() {
  const result = {};
  LICENSE_DEFINITIONS.forEach((def) => {
    result[def.id] = {
      unlocked: false,
      reqLevel: def.reqLevel,
      cost: def.cost,
      products: [...def.products],
    };
  });
  return result;
}

function createDefaultStaff() {
  return {
    cashier: false,
    courier: false,
    makeupArtist: false,
  };
}

function createDefaultUpgrades() {
  return {
    autoStorage: false,
    staffSpeedLevel: 1,
    maxCustomersBonus: 0,
    marketingActive: false,
    marketingEndsAt: 0,
  };
}

function createDefaultDailyStats() {
  return {
    customers: 0,
    storePoints: 0,
    revenue: 0,
    supplyCosts: 0,
    upgradeCosts: 0,
  };
}

function createDefaultTasks() {
  return [
    {
      id: 'open_store',
      title: 'Abre tu tienda',
      progress: 0,
      target: 1,
      completed: false,
      claimed: false,
      rewardMoney: 15.0,
      rewardXP: 20,
    },
    {
      id: 'restock_shelf',
      title: 'Reabastece un estante',
      progress: 0,
      target: 1,
      completed: false,
      claimed: false,
      rewardMoney: 20.0,
      rewardXP: 25,
    },
    {
      id: 'serve_customers',
      title: 'Atiende a 3 clientes',
      progress: 0,
      target: 3,
      completed: false,
      claimed: false,
      rewardMoney: 35.0,
      rewardXP: 40,
    },
  ];
}

function createDefaultDecorSettings() {
  return {
    lights: 'warm',
    wall: 'classic',
    floor: 'checkered',
    windowFinish: 'dark',
    doorUpgraded: false,
  };
}

function createDefaultExteriorConfig() {
  return {
    marqueeStyle: 'classic_yellow',
    marqueeBorderLED: true,
    facadeColor: '#d8a7d8',
    frameColor: '#2f3640',
    awningStyle: 'none',
    lanternStyle: 'copper',
    planterStyle: 'classic_shrub',
    carpetStyle: 'pink_gold',
    promoSignText: '¡Cosméticos originales y precios justos!',
  };
}

function createInitialStateData() {
  return {
    day: 1,
    timeMinutes: DAY_START_MINUTES,
    dayEnded: false,
    money: 150.0,
    storeLevel: 1,
    storeXP: 20,
    xpToNextLevel: 100,
    isOpen: false,
    friendBoost: 0,
    likes: 12,
    cleanliness: 100,
    decorScore: 0,
    storeName: 'MAKEUP STORE',
    ownerName: 'josh',
    exterior: createDefaultExteriorConfig(),
    decorSettings: createDefaultDecorSettings(),
    placedItems: [],
    worldData: {
      floorStyle: 'checkered',
      wallColor: 'classic',
      lightPreset: 'warm',
      placedItems: [],
      dirtSpots: [],
    },
    licenses: createDefaultLicenses(),
    expansionLevel: 0,
    staff: createDefaultStaff(),
    upgrades: createDefaultUpgrades(),
    soundMuted: false,
    version: 'v15.4',
    lastGiftClaimAt: 0,
    products: createDefaultProducts(),
    dailyStats: createDefaultDailyStats(),
    tasks: createDefaultTasks(),
  };
}

export const GameState = createInitialStateData();

const listeners = new Set();

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function getStorage() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function notifyListeners() {
  listeners.forEach((listener) => {
    try {
      listener(GameState);
    } catch (err) {
      console.error('[GameState] Error in subscriber:', err);
    }
  });
}

function sanitizePlacedItems(rawList) {
  if (!Array.isArray(rawList)) return [];
  const valid = [];
  rawList.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    if (typeof item.id !== 'string' || typeof item.type !== 'string') return;
    if (!Number.isFinite(item.x) || !Number.isFinite(item.z)) return;
    const stockByProduct = {};
    if (item.stockByProduct && typeof item.stockByProduct === 'object') {
      Object.entries(item.stockByProduct).forEach(([pid, qty]) => {
        const count = Math.max(0, Math.floor(Number(qty) || 0));
        if (count > 0) stockByProduct[pid] = count;
      });
    }
    const rawRotY = Number.isFinite(item.rotY)
      ? Number(item.rotY)
      : Number.isFinite(item.rotationY)
        ? Number(item.rotationY)
        : 0;
    valid.push({
      id: item.id,
      type: item.type,
      x: roundCurrency(item.x),
      y: Number.isFinite(item.y) ? roundCurrency(item.y) : 0,
      z: roundCurrency(item.z),
      rotY: rawRotY,
      rotationY: rawRotY,
      priceMultiplier:
        Number.isFinite(item.priceMultiplier) && item.priceMultiplier > 0
          ? Number(item.priceMultiplier)
          : 1,
      stockByProduct,
    });
  });
  return valid;
}

function sanitizeDirtSpots(rawList) {
  if (!Array.isArray(rawList)) return [];
  const valid = [];
  rawList.forEach((spot) => {
    if (!spot || typeof spot !== 'object') return;
    const x = Number(spot.x);
    const z = Number(spot.z);
    if (!Number.isFinite(x) || !Number.isFinite(z)) return;
    valid.push({ x: roundCurrency(x), z: roundCurrency(z) });
  });
  return valid.slice(0, 12);
}

function syncWorldDataSnapshot() {
  const ds = GameState.decorSettings || createDefaultDecorSettings();
  const existingDirt = sanitizeDirtSpots(GameState.worldData?.dirtSpots);
  GameState.worldData = {
    floorStyle: ds.floor || 'checkered',
    wallColor: ds.wall || 'classic',
    lightPreset: ds.lights || 'warm',
    placedItems: GameState.placedItems.map((item) => ({
      ...item,
      stockByProduct: item.stockByProduct ? { ...item.stockByProduct } : {},
    })),
    dirtSpots: existingDirt,
  };
}

function syncProductUnlocksFromLicenses() {
  Object.values(GameState.licenses || {}).forEach((lic) => {
    if (!lic || !lic.unlocked || !Array.isArray(lic.products)) return;
    lic.products.forEach((pid) => {
      if (GameState.products[pid]) {
        GameState.products[pid].unlocked = true;
      }
    });
  });
}

function applySavedData(raw) {
  const defaults = createInitialStateData();
  if (!raw || typeof raw !== 'object') {
    Object.assign(GameState, defaults);
    return;
  }

  GameState.day = Number.isFinite(raw.day) && raw.day >= 1 ? Math.floor(raw.day) : defaults.day;
  GameState.timeMinutes = Number.isFinite(raw.timeMinutes)
    ? Math.max(DAY_START_MINUTES, Math.min(DAY_END_MINUTES, raw.timeMinutes))
    : defaults.timeMinutes;
  GameState.dayEnded = Boolean(raw.dayEnded) || GameState.timeMinutes >= DAY_END_MINUTES;
  GameState.money = Number.isFinite(raw.money) && raw.money >= 0 ? roundCurrency(raw.money) : defaults.money;
  GameState.storeLevel =
    Number.isFinite(raw.storeLevel) && raw.storeLevel >= 1 ? Math.floor(raw.storeLevel) : defaults.storeLevel;
  GameState.storeXP = Number.isFinite(raw.storeXP) && raw.storeXP >= 0 ? Math.round(raw.storeXP) : defaults.storeXP;
  GameState.xpToNextLevel =
    Number.isFinite(raw.xpToNextLevel) && raw.xpToNextLevel > 0
      ? Math.round(raw.xpToNextLevel)
      : defaults.xpToNextLevel;
  GameState.isOpen = Boolean(raw.isOpen);
  GameState.friendBoost = Number.isFinite(raw.friendBoost) ? raw.friendBoost : defaults.friendBoost;
  GameState.likes =
    Number.isFinite(raw.likes) && raw.likes >= 0 ? Math.floor(raw.likes) : defaults.likes;
  GameState.cleanliness = Number.isFinite(raw.cleanliness)
    ? Math.max(0, Math.min(100, Math.round(raw.cleanliness)))
    : defaults.cleanliness;
  GameState.decorScore = Number.isFinite(raw.decorScore) && raw.decorScore >= 0 ? Math.round(raw.decorScore) : 0;

  const defaultDecor = createDefaultDecorSettings();
  const rawWorld = raw.worldData && typeof raw.worldData === 'object' ? raw.worldData : {};
  const defaultExt = createDefaultExteriorConfig();
  const rawExt = raw.exterior && typeof raw.exterior === 'object' ? raw.exterior : {};
  GameState.storeName =
    typeof raw.storeName === 'string' && raw.storeName.trim()
      ? raw.storeName.trim().slice(0, 22)
      : defaults.storeName;
  GameState.ownerName =
    typeof raw.ownerName === 'string' && raw.ownerName.trim()
      ? raw.ownerName.trim().slice(0, 16)
      : defaults.ownerName;
  GameState.exterior = {
    marqueeStyle: typeof rawExt.marqueeStyle === 'string' ? rawExt.marqueeStyle : defaultExt.marqueeStyle,
    marqueeBorderLED:
      typeof rawExt.marqueeBorderLED === 'boolean' ? rawExt.marqueeBorderLED : defaultExt.marqueeBorderLED,
    facadeColor: typeof rawExt.facadeColor === 'string' ? rawExt.facadeColor : defaultExt.facadeColor,
    frameColor: typeof rawExt.frameColor === 'string' ? rawExt.frameColor : defaultExt.frameColor,
    awningStyle: typeof rawExt.awningStyle === 'string' ? rawExt.awningStyle : defaultExt.awningStyle,
    lanternStyle: typeof rawExt.lanternStyle === 'string' ? rawExt.lanternStyle : defaultExt.lanternStyle,
    planterStyle: typeof rawExt.planterStyle === 'string' ? rawExt.planterStyle : defaultExt.planterStyle,
    carpetStyle: typeof rawExt.carpetStyle === 'string' ? rawExt.carpetStyle : defaultExt.carpetStyle,
    promoSignText:
      typeof rawExt.promoSignText === 'string' && rawExt.promoSignText.trim()
        ? rawExt.promoSignText.trim().slice(0, 60)
        : defaultExt.promoSignText,
  };

  const savedLights = raw.decorSettings?.lights ?? rawWorld.lightPreset;
  const savedWall = raw.decorSettings?.wall ?? rawWorld.wallColor;
  const savedFloor = raw.decorSettings?.floor ?? rawWorld.floorStyle;

  GameState.decorSettings = {
    lights: ['warm', 'glamour', 'bright'].includes(savedLights) ? savedLights : defaultDecor.lights,
    wall: ['classic', 'cream', 'pink', 'lilac', 'wood_slats_led'].includes(savedWall)
      ? savedWall
      : defaultDecor.wall,
    floor: ['checkered', 'wood', 'marble_gold', 'terrazzo_pastel'].includes(savedFloor)
      ? savedFloor
      : defaultDecor.floor,
    windowFinish: ['dark', 'gold', 'white'].includes(raw.decorSettings?.windowFinish)
      ? raw.decorSettings.windowFinish
      : defaultDecor.windowFinish,
    doorUpgraded: Boolean(raw.decorSettings?.doorUpgraded),
  };
  const savedPlaced =
    Array.isArray(raw.placedItems) && raw.placedItems.length > 0
      ? raw.placedItems
      : Array.isArray(rawWorld.placedItems)
        ? rawWorld.placedItems
        : [];
  GameState.placedItems = sanitizePlacedItems(savedPlaced);
  GameState.worldData = {
    floorStyle: GameState.decorSettings.floor,
    wallColor: GameState.decorSettings.wall,
    lightPreset: GameState.decorSettings.lights,
    placedItems: GameState.placedItems,
    dirtSpots: sanitizeDirtSpots(rawWorld.dirtSpots),
  };
  GameState.soundMuted = Boolean(raw.soundMuted);

  const defaultLicenses = createDefaultLicenses();
  if (raw.licenses && typeof raw.licenses === 'object') {
    Object.keys(defaultLicenses).forEach((licId) => {
      const savedLic = raw.licenses[licId];
      if (savedLic && typeof savedLic === 'object') {
        defaultLicenses[licId].unlocked = Boolean(savedLic.unlocked);
      }
    });
  }
  GameState.licenses = defaultLicenses;

  GameState.expansionLevel = Number.isFinite(raw.expansionLevel)
    ? Math.max(0, Math.min(8, Math.floor(raw.expansionLevel)))
    : 0;

  GameState.staff = {
    cashier: Boolean(raw.staff?.cashier),
    courier: Boolean(raw.staff?.courier),
    makeupArtist: Boolean(raw.staff?.makeupArtist),
  };

  const savedMarketingEndsAt = Number.isFinite(raw.upgrades?.marketingEndsAt)
    ? Number(raw.upgrades.marketingEndsAt)
    : 0;
  const now = Date.now();
  const marketingStillValid = Boolean(raw.upgrades?.marketingActive) && savedMarketingEndsAt > now;

  GameState.upgrades = {
    autoStorage: Boolean(raw.upgrades?.autoStorage),
    staffSpeedLevel: Number.isFinite(raw.upgrades?.staffSpeedLevel)
      ? Math.max(1, Math.min(MAX_STAFF_SPEED_LEVEL, Math.floor(raw.upgrades.staffSpeedLevel)))
      : 1,
    maxCustomersBonus: Number.isFinite(raw.upgrades?.maxCustomersBonus)
      ? Math.max(
          0,
          Math.min(MAX_CUSTOMERS_CAP - BASE_MAX_CUSTOMERS, Math.floor(raw.upgrades.maxCustomersBonus)),
        )
      : 0,
    marketingActive: marketingStillValid,
    marketingEndsAt: marketingStillValid ? savedMarketingEndsAt : 0,
  };

  GameState.version = typeof raw.version === 'string' && raw.version ? raw.version : defaults.version;
  GameState.lastGiftClaimAt = Number.isFinite(raw.lastGiftClaimAt) ? raw.lastGiftClaimAt : 0;

  const mergedProducts = createDefaultProducts();
  if (raw.products && typeof raw.products === 'object') {
    Object.keys(mergedProducts).forEach((key) => {
      const savedProd = raw.products[key];
      if (savedProd && typeof savedProd === 'object') {
        mergedProducts[key] = {
          ...mergedProducts[key],
          marketPrice:
            Number.isFinite(savedProd.marketPrice) && savedProd.marketPrice > 0
              ? roundCurrency(savedProd.marketPrice)
              : mergedProducts[key].marketPrice,
          sellPrice:
            Number.isFinite(savedProd.sellPrice) && savedProd.sellPrice > 0
              ? roundCurrency(savedProd.sellPrice)
              : mergedProducts[key].sellPrice,
          unlocked:
            typeof savedProd.unlocked === 'boolean' ? savedProd.unlocked : mergedProducts[key].unlocked,
          shelfStock:
            Number.isFinite(savedProd.shelfStock) && savedProd.shelfStock >= 0
              ? Math.floor(savedProd.shelfStock)
              : mergedProducts[key].shelfStock,
        };
      }
    });
  }
  GameState.products = mergedProducts;
  syncProductUnlocksFromLicenses();

  const defaultStats = createDefaultDailyStats();
  GameState.dailyStats = {
    customers: Number(raw.dailyStats?.customers) || defaultStats.customers,
    storePoints: Number(raw.dailyStats?.storePoints) || defaultStats.storePoints,
    revenue: roundCurrency(Number(raw.dailyStats?.revenue) || defaultStats.revenue),
    supplyCosts: roundCurrency(Number(raw.dailyStats?.supplyCosts) || defaultStats.supplyCosts),
    upgradeCosts: roundCurrency(Number(raw.dailyStats?.upgradeCosts) || defaultStats.upgradeCosts),
  };

  const defaultTasks = createDefaultTasks();
  if (Array.isArray(raw.tasks) && raw.tasks.length > 0) {
    GameState.tasks = defaultTasks.map((def) => {
      const found = raw.tasks.find((t) => t && t.id === def.id);
      if (!found) return def;
      const progress = Math.max(0, Math.min(def.target, Math.floor(Number(found.progress) || 0)));
      return {
        ...def,
        progress,
        completed: Boolean(found.completed) || progress >= def.target,
        claimed: Boolean(found.claimed),
      };
    });
  } else {
    GameState.tasks = defaultTasks;
  }
}

export function saveGame() {
  syncWorldDataSnapshot();
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(GameState));
    return true;
  } catch (err) {
    console.warn('[GameState] No se pudo guardar en localStorage:', err);
    return false;
  }
}

export function initState() {
  const storage = getStorage();
  let parsed = null;
  if (storage) {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (raw) {
        parsed = JSON.parse(raw);
      }
    } catch (err) {
      console.warn('[GameState] Guardado corrupto, restaurando valores iniciales:', err);
    }
  }
  applySavedData(parsed);
  saveGame();
  notifyListeners();
  return GameState;
}

export function resetGame() {
  const defaults = createInitialStateData();
  Object.assign(GameState, defaults);
  saveGame();
  notifyListeners();
  return GameState;
}

export function hardResetGame(options = {}) {
  const storage = getStorage();
  if (storage) {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn('[GameState] No se pudo limpiar localStorage:', err);
    }
  }
  const defaults = createInitialStateData();
  Object.assign(GameState, defaults);
  notifyListeners();
  if (options.reload !== false && typeof window !== 'undefined' && window.location) {
    try {
      window.location.reload();
    } catch {
      // noop en entornos sin navegación
    }
  }
  return GameState;
}

export function isSoundMuted() {
  return Boolean(GameState.soundMuted);
}

export function setSoundMuted(muted) {
  GameState.soundMuted = Boolean(muted);
  saveGame();
  notifyListeners();
  return GameState.soundMuted;
}

export function toggleSoundMuted() {
  return setSoundMuted(!GameState.soundMuted);
}

export function setSavedDirtSpots(spots = []) {
  if (!GameState.worldData || typeof GameState.worldData !== 'object') {
    syncWorldDataSnapshot();
  }
  GameState.worldData.dirtSpots = sanitizeDirtSpots(spots);
  saveGame();
  return GameState.worldData.dirtSpots;
}

export function computeDailyProfit(stats = GameState.dailyStats) {
  const revenue = Number(stats?.revenue) || 0;
  const supplyCosts = Number(stats?.supplyCosts) || 0;
  const upgradeCosts = Number(stats?.upgradeCosts) || 0;
  return roundCurrency(revenue - supplyCosts - upgradeCosts);
}

export function subscribeState(listener) {
  if (typeof listener !== 'function') {
    return () => {};
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function addMoney(amount, options = {}) {
  const delta = Number(amount);
  if (!Number.isFinite(delta) || delta <= 0) return GameState.money;
  const multiplier = options.applyBoost ? 1 + GameState.friendBoost : 1;
  const finalAmount = roundCurrency(delta * multiplier);
  GameState.money = roundCurrency(GameState.money + finalAmount);
  if (options.countAsRevenue) {
    GameState.dailyStats.revenue = roundCurrency(GameState.dailyStats.revenue + finalAmount);
  }
  saveGame();
  notifyListeners();
  return GameState.money;
}

export function spendMoney(amount, category = '') {
  const cost = roundCurrency(Number(amount));
  if (!Number.isFinite(cost) || cost <= 0) return false;
  if (GameState.money < cost) return false;

  GameState.money = roundCurrency(GameState.money - cost);
  if (category === 'supply') {
    GameState.dailyStats.supplyCosts = roundCurrency(GameState.dailyStats.supplyCosts + cost);
  } else if (category === 'upgrade') {
    GameState.dailyStats.upgradeCosts = roundCurrency(GameState.dailyStats.upgradeCosts + cost);
  }
  saveGame();
  notifyListeners();
  return true;
}

export function addStoreXP(xp) {
  const gain = Math.round(Number(xp));
  if (!Number.isFinite(gain) || gain <= 0) return GameState.storeLevel;

  GameState.storeXP += gain;
  GameState.dailyStats.storePoints += gain;

  while (GameState.storeXP >= GameState.xpToNextLevel) {
    GameState.storeXP -= GameState.xpToNextLevel;
    GameState.storeLevel += 1;
    GameState.xpToNextLevel = Math.round(GameState.xpToNextLevel * 1.35);
  }

  saveGame();
  notifyListeners();
  return GameState.storeLevel;
}

export function advanceTaskProgress(taskId, increment = 1) {
  const task = GameState.tasks.find((t) => t.id === taskId);
  if (!task || task.completed) return false;

  task.progress = Math.min(task.target, task.progress + increment);
  if (task.progress >= task.target) {
    task.completed = true;
  }
  saveGame();
  notifyListeners();
  return task.completed;
}

export function claimTaskReward(taskId) {
  const task = GameState.tasks.find((t) => t.id === taskId);
  if (!task || !task.completed || task.claimed) return null;

  task.claimed = true;
  GameState.money = roundCurrency(GameState.money + task.rewardMoney);
  addStoreXP(task.rewardXP);
  saveGame();
  notifyListeners();
  return {
    money: task.rewardMoney,
    xp: task.rewardXP,
    title: task.title,
  };
}

export function toggleStoreOpen(forceOpen) {
  const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !GameState.isOpen;
  GameState.isOpen = nextOpen;
  if (nextOpen) {
    advanceTaskProgress('open_store', 1);
  } else {
    saveGame();
    notifyListeners();
  }
  return GameState.isOpen;
}

export function evaluatePriceFairness(product, overridePrice = null) {
  const unitCost = Math.max(0.05, Number(product?.unitCost) || 2);
  const marketPrice = Math.max(
    0.1,
    Number.isFinite(Number(product?.marketPrice)) && Number(product?.marketPrice) > 0
      ? Number(product.marketPrice)
      : roundCurrency(unitCost * 2.4),
  );
  const rawPrice = overridePrice !== null && overridePrice !== undefined ? overridePrice : product?.sellPrice;
  const sellPrice = Math.max(0.01, Number.isFinite(Number(rawPrice)) ? Number(rawPrice) : marketPrice);
  const ratio = sellPrice / marketPrice;

  if (ratio <= 0.9) {
    return {
      status: 'cheap',
      label: 'Barato (¡Ganga!)',
      color: '#18e028',
      npcBuyChance: 1.0,
      marketPrice,
      sellPrice,
      ratio,
    };
  }
  if (ratio <= 1.15) {
    return {
      status: 'fair',
      label: 'Precio justo de mercado',
      color: '#2ecc71',
      npcBuyChance: 0.92,
      marketPrice,
      sellPrice,
      ratio,
    };
  }
  if (ratio <= 1.4) {
    return {
      status: 'high',
      label: 'Un poco caro',
      color: '#f39c12',
      npcBuyChance: 0.55,
      marketPrice,
      sellPrice,
      ratio,
    };
  }
  return {
    status: 'expensive',
    label: 'Muy caro (NPCs se quejarán)',
    color: '#ff3b30',
    npcBuyChance: 0.18,
    marketPrice,
    sellPrice,
    ratio,
  };
}

export function updateProductPrice(productId, newPrice) {
  const product = GameState.products[productId];
  const parsed = roundCurrency(Number(newPrice));
  if (!product || !Number.isFinite(parsed) || parsed < 0.1) return null;

  product.sellPrice = parsed;
  saveGame();
  notifyListeners();
  return product.sellPrice;
}

export function purchaseLicense(licenseId) {
  const def = LICENSE_MAP[licenseId];
  const entry = GameState.licenses?.[licenseId];
  if (!def || !entry) {
    return { ok: false, reason: 'invalid' };
  }
  if (entry.unlocked) {
    return { ok: false, reason: 'already_unlocked' };
  }
  if (GameState.storeLevel < def.reqLevel) {
    return { ok: false, reason: 'level_locked', reqLevel: def.reqLevel };
  }
  if (GameState.money < def.cost) {
    return { ok: false, reason: 'insufficient_funds', cost: def.cost };
  }

  GameState.money = roundCurrency(GameState.money - def.cost);
  GameState.dailyStats.upgradeCosts = roundCurrency(GameState.dailyStats.upgradeCosts + def.cost);
  entry.unlocked = true;
  def.products.forEach((pid) => {
    if (GameState.products[pid]) {
      GameState.products[pid].unlocked = true;
    }
  });
  addStoreXP(35);
  saveGame();
  notifyListeners();
  return {
    ok: true,
    licenseId,
    name: def.name,
    unlockedProducts: [...def.products],
  };
}

export function purchaseExpansion(targetLevel) {
  const lvl = Math.floor(Number(targetLevel));
  const def = EXPANSION_DEFINITIONS.find((e) => e.level === lvl);
  if (!def) {
    return { ok: false, reason: 'invalid' };
  }
  if (GameState.expansionLevel >= lvl) {
    return { ok: false, reason: 'already_unlocked' };
  }
  if (lvl !== GameState.expansionLevel + 1) {
    return { ok: false, reason: 'previous_required', requiredExpansion: lvl - 1 };
  }
  if (GameState.storeLevel < def.reqLevel) {
    return { ok: false, reason: 'level_locked', reqLevel: def.reqLevel };
  }
  if (GameState.money < def.cost) {
    return { ok: false, reason: 'insufficient_funds', cost: def.cost };
  }

  GameState.money = roundCurrency(GameState.money - def.cost);
  GameState.dailyStats.upgradeCosts = roundCurrency(GameState.dailyStats.upgradeCosts + def.cost);
  GameState.expansionLevel = lvl;
  addStoreXP(60);
  saveGame();
  notifyListeners();
  return {
    ok: true,
    level: lvl,
    name: def.name,
    unlockedSecondFloor: lvl === 5,
  };
}

export function hireStaff(role) {
  const def = STAFF_DEFINITIONS.find((item) => item.id === role && item.kind === 'staff');
  if (!def) {
    return { ok: false, reason: 'invalid' };
  }
  if (GameState.staff[role]) {
    return { ok: false, reason: 'already_hired' };
  }
  if (GameState.money < def.cost) {
    return { ok: false, reason: 'insufficient_funds', cost: def.cost };
  }

  GameState.money = roundCurrency(GameState.money - def.cost);
  GameState.dailyStats.upgradeCosts = roundCurrency(GameState.dailyStats.upgradeCosts + def.cost);
  GameState.staff[role] = true;
  addStoreXP(30);
  saveGame();
  notifyListeners();
  return { ok: true, role, name: def.name };
}

export function purchaseAutoStorage() {
  const def = STAFF_DEFINITIONS.find((item) => item.id === 'autoStorage');
  if (!def) return { ok: false, reason: 'invalid' };
  if (GameState.upgrades.autoStorage) {
    return { ok: false, reason: 'already_owned' };
  }
  if (GameState.money < def.cost) {
    return { ok: false, reason: 'insufficient_funds', cost: def.cost };
  }

  GameState.money = roundCurrency(GameState.money - def.cost);
  GameState.dailyStats.upgradeCosts = roundCurrency(GameState.dailyStats.upgradeCosts + def.cost);
  GameState.upgrades.autoStorage = true;
  addStoreXP(40);
  saveGame();
  notifyListeners();
  return { ok: true, name: def.name };
}

export function getStaffSpeedMultiplier() {
  const level = Math.max(1, Math.min(MAX_STAFF_SPEED_LEVEL, GameState.upgrades?.staffSpeedLevel || 1));
  return Number((1 + (level - 1) * 0.2).toFixed(2));
}

export function getNextStaffSpeedCost() {
  const nextLevel = (GameState.upgrades?.staffSpeedLevel || 1) + 1;
  if (nextLevel > MAX_STAFF_SPEED_LEVEL) return null;
  return STAFF_SPEED_COSTS[nextLevel] || null;
}

export function upgradeStaffSpeed() {
  const current = GameState.upgrades.staffSpeedLevel || 1;
  if (current >= MAX_STAFF_SPEED_LEVEL) {
    return { ok: false, reason: 'max_level' };
  }
  const cost = STAFF_SPEED_COSTS[current + 1];
  if (!cost || GameState.money < cost) {
    return { ok: false, reason: 'insufficient_funds', cost };
  }

  GameState.money = roundCurrency(GameState.money - cost);
  GameState.dailyStats.upgradeCosts = roundCurrency(GameState.dailyStats.upgradeCosts + cost);
  GameState.upgrades.staffSpeedLevel = current + 1;
  addStoreXP(25);
  saveGame();
  notifyListeners();
  return {
    ok: true,
    level: GameState.upgrades.staffSpeedLevel,
    multiplier: getStaffSpeedMultiplier(),
  };
}

export function getMaxCustomerCapacity() {
  const bonus = Math.max(
    0,
    Math.min(MAX_CUSTOMERS_CAP - BASE_MAX_CUSTOMERS, GameState.upgrades?.maxCustomersBonus || 0),
  );
  return Math.min(MAX_CUSTOMERS_CAP, BASE_MAX_CUSTOMERS + bonus);
}

export function getNextCustomerCapacityCost() {
  const bonus = GameState.upgrades?.maxCustomersBonus || 0;
  if (BASE_MAX_CUSTOMERS + bonus >= MAX_CUSTOMERS_CAP) return null;
  return CUSTOMER_CAPACITY_COSTS[bonus] || null;
}

export function upgradeCustomerCapacity() {
  const bonus = GameState.upgrades.maxCustomersBonus || 0;
  if (BASE_MAX_CUSTOMERS + bonus >= MAX_CUSTOMERS_CAP) {
    return { ok: false, reason: 'max_level' };
  }
  const cost = CUSTOMER_CAPACITY_COSTS[bonus];
  if (!cost || GameState.money < cost) {
    return { ok: false, reason: 'insufficient_funds', cost };
  }

  GameState.money = roundCurrency(GameState.money - cost);
  GameState.dailyStats.upgradeCosts = roundCurrency(GameState.dailyStats.upgradeCosts + cost);
  GameState.upgrades.maxCustomersBonus = bonus + 1;
  addStoreXP(25);
  saveGame();
  notifyListeners();
  return {
    ok: true,
    maxCustomers: getMaxCustomerCapacity(),
  };
}

export function syncMarketingCampaign(now = Date.now()) {
  if (!GameState.upgrades.marketingActive) return false;
  if (now >= (GameState.upgrades.marketingEndsAt || 0)) {
    GameState.upgrades.marketingActive = false;
    GameState.upgrades.marketingEndsAt = 0;
    saveGame();
    notifyListeners();
    return false;
  }
  return true;
}

export function startFlyerCampaign(now = Date.now()) {
  syncMarketingCampaign(now);
  if (GameState.upgrades.marketingActive) {
    return {
      ok: false,
      reason: 'already_active',
      remainingMs: Math.max(0, GameState.upgrades.marketingEndsAt - now),
    };
  }
  if (GameState.money < MARKETING_CAMPAIGN_COST) {
    return { ok: false, reason: 'insufficient_funds', cost: MARKETING_CAMPAIGN_COST };
  }

  GameState.money = roundCurrency(GameState.money - MARKETING_CAMPAIGN_COST);
  GameState.dailyStats.upgradeCosts = roundCurrency(
    GameState.dailyStats.upgradeCosts + MARKETING_CAMPAIGN_COST,
  );
  GameState.upgrades.marketingActive = true;
  GameState.upgrades.marketingEndsAt = now + MARKETING_DURATION_MS;
  addStoreXP(20);
  saveGame();
  notifyListeners();
  return {
    ok: true,
    endsAt: GameState.upgrades.marketingEndsAt,
    durationMs: MARKETING_DURATION_MS,
  };
}

export function recordShelfRestock(productId, stockAdded, shelfId = 'shelf_1') {
  const product = GameState.products[productId];
  const qty = Math.max(0, Math.round(Number(stockAdded) || 0));
  if (product && qty > 0) {
    product.shelfStock += qty;
  }
  if (shelfId && shelfId !== 'shelf_1' && qty > 0) {
    const placed = GameState.placedItems.find((item) => item.id === shelfId);
    if (placed) {
      if (!placed.stockByProduct || typeof placed.stockByProduct !== 'object') {
        placed.stockByProduct = {};
      }
      placed.stockByProduct[productId] = (placed.stockByProduct[productId] || 0) + qty;
    }
  }
  advanceTaskProgress('restock_shelf', 1);
  addStoreXP(10);
  saveGame();
  notifyListeners();
}

export function consumeProductStock(productId, qty = 1, shelfId = 'shelf_1') {
  const product = GameState.products[productId];
  const amount = Math.max(0, Math.round(Number(qty) || 0));
  if (!product || amount <= 0) return 0;
  const taken = Math.min(product.shelfStock, amount);
  product.shelfStock = Math.max(0, product.shelfStock - taken);
  if (shelfId && shelfId !== 'shelf_1' && taken > 0) {
    const placed = GameState.placedItems.find((item) => item.id === shelfId);
    if (placed && placed.stockByProduct && placed.stockByProduct[productId]) {
      placed.stockByProduct[productId] = Math.max(0, placed.stockByProduct[productId] - taken);
    }
  }
  saveGame();
  notifyListeners();
  return taken;
}

export function addPlacedItem(item) {
  if (!item || typeof item.id !== 'string' || typeof item.type !== 'string') return null;
  const resolvedRotY = Number.isFinite(item.rotY)
    ? Number(item.rotY)
    : Number.isFinite(item.rotationY)
      ? Number(item.rotationY)
      : 0;
  const entry = {
    id: item.id,
    type: item.type,
    x: roundCurrency(Number(item.x) || 0),
    y: roundCurrency(Number(item.y) || 0),
    z: roundCurrency(Number(item.z) || 0),
    rotY: resolvedRotY,
    rotationY: resolvedRotY,
    priceMultiplier:
      Number.isFinite(item.priceMultiplier) && item.priceMultiplier > 0
        ? Number(item.priceMultiplier)
        : 1,
    stockByProduct: item.stockByProduct ? { ...item.stockByProduct } : {},
  };
  const existingIdx = GameState.placedItems.findIndex((p) => p.id === entry.id);
  if (existingIdx !== -1) {
    GameState.placedItems[existingIdx] = entry;
  } else {
    GameState.placedItems.push(entry);
  }
  saveGame();
  notifyListeners();
  return entry;
}

export function updatePlacedItem(id, patch = {}) {
  const target = GameState.placedItems.find((p) => p.id === id);
  if (!target) return null;
  if (Number.isFinite(patch.x)) target.x = roundCurrency(patch.x);
  if (Number.isFinite(patch.y)) target.y = roundCurrency(patch.y);
  if (Number.isFinite(patch.z)) target.z = roundCurrency(patch.z);
  if (Number.isFinite(patch.rotY)) {
    target.rotY = Number(patch.rotY);
    target.rotationY = Number(patch.rotY);
  } else if (Number.isFinite(patch.rotationY)) {
    target.rotY = Number(patch.rotationY);
    target.rotationY = Number(patch.rotationY);
  }
  if (Number.isFinite(patch.priceMultiplier) && patch.priceMultiplier > 0) {
    target.priceMultiplier = Number(patch.priceMultiplier);
  }
  if (patch.stockByProduct && typeof patch.stockByProduct === 'object') {
    target.stockByProduct = { ...patch.stockByProduct };
  }
  saveGame();
  notifyListeners();
  return target;
}

export function removePlacedItem(id) {
  const idx = GameState.placedItems.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const [removed] = GameState.placedItems.splice(idx, 1);
  if (removed.stockByProduct) {
    Object.entries(removed.stockByProduct).forEach(([pid, qty]) => {
      const prod = GameState.products[pid];
      if (prod && qty > 0) {
        prod.shelfStock = Math.max(0, prod.shelfStock - qty);
      }
    });
  }
  saveGame();
  notifyListeners();
  return removed;
}

export function addDecorScore(points) {
  const gain = Math.round(Number(points) || 0);
  if (gain === 0) return GameState.decorScore;
  GameState.decorScore = Math.max(0, GameState.decorScore + gain);
  saveGame();
  notifyListeners();
  return GameState.decorScore;
}

export function updateDecorSettings(patch = {}, decorPoints = 0) {
  if (patch && typeof patch === 'object') {
    if (['warm', 'glamour', 'bright'].includes(patch.lights)) {
      GameState.decorSettings.lights = patch.lights;
    }
    if (['classic', 'cream', 'pink', 'lilac', 'wood_slats_led'].includes(patch.wall)) {
      GameState.decorSettings.wall = patch.wall;
    }
    if (['checkered', 'wood', 'marble_gold', 'terrazzo_pastel'].includes(patch.floor)) {
      GameState.decorSettings.floor = patch.floor;
    }
    if (['dark', 'gold', 'white'].includes(patch.windowFinish)) {
      GameState.decorSettings.windowFinish = patch.windowFinish;
    }
    if (typeof patch.doorUpgraded === 'boolean') {
      GameState.decorSettings.doorUpgraded = patch.doorUpgraded;
    }
  }
  const gain = Math.max(0, Math.round(Number(decorPoints) || 0));
  if (gain > 0) {
    GameState.decorScore += gain;
  }
  saveGame();
  notifyListeners();
  return {
    decorScore: GameState.decorScore,
    decorSettings: { ...GameState.decorSettings },
  };
}

export function adjustCleanliness(delta) {
  const change = Math.round(Number(delta) || 0);
  GameState.cleanliness = Math.max(0, Math.min(100, GameState.cleanliness + change));
  saveGame();
  notifyListeners();
  return GameState.cleanliness;
}

export function addStoreLike(delta = 1) {
  const gain = Math.max(1, Math.round(Number(delta) || 1));
  GameState.likes = Math.max(0, Math.floor(Number(GameState.likes) || 0) + gain);
  saveGame();
  notifyListeners();
  return GameState.likes;
}

export function recordCustomerSale(baseTotal) {
  const total = Number(baseTotal) || 0;
  if (total > 0) {
    addMoney(total, { applyBoost: true, countAsRevenue: true });
  }
  GameState.dailyStats.customers += 1;
  advanceTaskProgress('serve_customers', 1);
  addStoreXP(15);
  saveGame();
  notifyListeners();
  return {
    money: GameState.money,
    customers: GameState.dailyStats.customers,
    storeLevel: GameState.storeLevel,
  };
}

export function claimGiftReward(now = Date.now()) {
  const elapsed = now - (GameState.lastGiftClaimAt || 0);
  if (GameState.lastGiftClaimAt > 0 && elapsed < GIFT_COOLDOWN_MS) {
    return {
      ok: false,
      remainingMs: GIFT_COOLDOWN_MS - elapsed,
      amount: 0,
    };
  }
  GameState.lastGiftClaimAt = now;
  GameState.money = roundCurrency(GameState.money + GIFT_REWARD_AMOUNT);
  saveGame();
  notifyListeners();
  return {
    ok: true,
    remainingMs: 0,
    amount: GIFT_REWARD_AMOUNT,
  };
}

export function advanceGameTime(deltaSeconds) {
  if (GameState.dayEnded) return false;
  const dt = Math.max(0, Math.min(Number(deltaSeconds) || 0, 0.25));
  if (dt === 0) return false;

  syncMarketingCampaign(Date.now());

  const prevWholeMinute = Math.floor(GameState.timeMinutes);
  GameState.timeMinutes += dt * MINUTES_PER_REAL_SECOND;

  if (GameState.timeMinutes >= DAY_END_MINUTES) {
    GameState.timeMinutes = DAY_END_MINUTES;
    GameState.dayEnded = true;
    saveGame();
    notifyListeners();
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(
        new CustomEvent('day:ended', {
          detail: {
            day: GameState.day,
            dailyStats: { ...GameState.dailyStats },
          },
        }),
      );
    }
    return true;
  }

  const nextWholeMinute = Math.floor(GameState.timeMinutes);
  if (nextWholeMinute !== prevWholeMinute) {
    if (nextWholeMinute % 15 === 0) {
      saveGame();
    }
    notifyListeners();
  }
  return false;
}

export function finishDayEarly() {
  if (GameState.dayEnded) return false;
  GameState.timeMinutes = DAY_END_MINUTES;
  GameState.isOpen = false;
  GameState.dayEnded = true;
  saveGame();
  notifyListeners();
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(
      new CustomEvent('day:ended', {
        detail: {
          day: GameState.day,
          early: true,
          dailyStats: { ...GameState.dailyStats },
        },
      }),
    );
  }
  return true;
}

export function startNextDay() {
  GameState.day += 1;
  GameState.timeMinutes = DAY_START_MINUTES;
  GameState.isOpen = false;
  GameState.dayEnded = false;
  GameState.dailyStats = createDefaultDailyStats();
  GameState.tasks = createDefaultTasks();
  saveGame();
  notifyListeners();
  return {
    day: GameState.day,
    timeMinutes: GameState.timeMinutes,
  };
}

export function formatGameTime(minutes = GameState.timeMinutes) {
  const clamped = Math.max(0, Math.floor(Number(minutes) || 0));
  const hh = String(Math.floor(clamped / 60) % 24).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatMoney(amount = GameState.money) {
  return `$${roundCurrency(Number(amount) || 0).toFixed(2)}`;
}

export function updateStoreBranding({ storeName, ownerName } = {}) {
  if (typeof storeName === 'string') {
    const clean = storeName.trim().slice(0, 22);
    GameState.storeName = clean || 'MAKEUP STORE';
  }
  if (typeof ownerName === 'string') {
    const cleanOwner = ownerName.trim().slice(0, 16);
    GameState.ownerName = cleanOwner || 'josh';
  }
  saveGame();
  notifyListeners();
  return { storeName: GameState.storeName, ownerName: GameState.ownerName };
}

export function updateExteriorConfig(partialConfig = {}) {
  if (!partialConfig || typeof partialConfig !== 'object') return GameState.exterior;
  const current = GameState.exterior || createDefaultExteriorConfig();
  const next = { ...current };

  const stringKeys = [
    'marqueeStyle',
    'facadeColor',
    'frameColor',
    'awningStyle',
    'lanternStyle',
    'planterStyle',
    'carpetStyle',
  ];
  stringKeys.forEach((k) => {
    if (typeof partialConfig[k] === 'string' && partialConfig[k].trim()) {
      next[k] = partialConfig[k].trim();
    }
  });
  if (typeof partialConfig.marqueeBorderLED === 'boolean') {
    next.marqueeBorderLED = partialConfig.marqueeBorderLED;
  }
  if (typeof partialConfig.promoSignText === 'string') {
    next.promoSignText = partialConfig.promoSignText.trim().slice(0, 60) || createDefaultExteriorConfig().promoSignText;
  }

  GameState.exterior = next;
  saveGame();
  notifyListeners();
  return GameState.exterior;
}
