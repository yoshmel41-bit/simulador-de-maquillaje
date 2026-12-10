import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GameState,
  resetGame,
  adjustCleanliness,
  recordCustomerSale,
  addPlacedItem,
  updatePlacedItem,
  addDecorScore,
  updateDecorSettings,
  recordShelfRestock,
  consumeProductStock,
  LICENSE_DEFINITIONS,
  EXPANSION_DEFINITIONS,
  STAFF_DEFINITIONS,
  purchaseLicense,
  purchaseExpansion,
  hireStaff,
  purchaseAutoStorage,
  getStaffSpeedMultiplier,
  upgradeStaffSpeed,
  getMaxCustomerCapacity,
  upgradeCustomerCapacity,
  startFlyerCampaign,
  syncMarketingCampaign,
  MARKETING_DURATION_MS,
  DAY_START_MINUTES,
  DAY_EARLY_CLOSE_MINUTES,
  DAY_END_MINUTES,
  computeDailyProfit,
  finishDayEarly,
  startNextDay,
  hardResetGame,
  isSoundMuted,
  toggleSoundMuted,
  setSavedDirtSpots,
  saveGame,
  addStoreLike,
  evaluatePriceFairness,
  updateProductPrice,
} from './state.js';
import {
  getPricePerception,
  filterProducts,
  calculateCartSummary,
  SHELF_CATALOG,
  PRODUCT_META,
} from './tablet.js';
import { DECORATION_CATEGORIES } from './decoration.js';
import {
  generateCustomerProfile,
  selectCustomerFeedback,
} from './customers.js';
import {
  pickCashTender,
  pickCashierDialogue,
} from './checkout.js';
import { createTerraSoulBlushMesh } from './terraSoulBlush.js';
import {
  buildInitialFurniture,
  createProductMesh,
  createArchedShelf,
  createSuperShelf,
  createGlassShowcase,
  loadHeroAssetOrFallback,
  FURNITURE_SPECS,
  snapAndValidatePlacement,
} from './furniture.js';
import {
  setGraphicsQuality,
  getGraphicsQuality,
  getSavedGraphicsQuality,
  computeDayNightPalette,
  createSkyDome,
  updateSky,
  createContactShadow,
  createLightGlowSprite,
} from './graphics.js';
import {
  computeFloorHeightAt,
  ESCALATOR_SPEC,
  getExpansionLayout,
  DOOR_OPEN_ANGLE,
  computeDoorTargetState,
  updateDoorLeafColliders,
  buildStore,
} from './store.js';
import { buildMall } from './mall.js';
import { resolveCircleAABBCollisions } from './physics';
import { StaffManager } from './staff.js';
import { buildDailySummaryModel } from './daySummary.js';
import * as THREE from 'three';

test('getPricePerception classifies Barato, Justo, and Caro accurately', () => {
  assert.deepEqual(getPricePerception(2.5, 1.81), { label: 'Barato', level: 'cheap' });
  assert.deepEqual(getPricePerception(4.5, 1.81), { label: 'Justo', level: 'fair' });
  assert.deepEqual(getPricePerception(5.5, 1.81), { label: 'Caro', level: 'expensive' });
});

test('filterProducts and calculateCartSummary handle search, categories, and cart math', () => {
  resetGame();
  assert.equal(GameState.products.blush.name, 'Rubor Terra Soul Samy');
  assert.equal(GameState.products.blush.boxSize, 8);
  assert.equal(GameState.products.blush.unitCost, 1.81);
  assert.equal(GameState.products.blush.boxCost, 14.48);
  assert.equal(GameState.products.blush.sellPrice, 4.5);

  const faceItems = filterProducts(GameState.products, '', 'face');
  assert.equal(faceItems.length, 2);

  const searchItems = filterProducts(GameState.products, 'delineador', 'all');
  assert.equal(searchItems.length, 1);
  assert.equal(searchItems[0].id, 'eyeliner');

  const summary = calculateCartSummary({ blush: 2, comb: 1 }, GameState.products);
  assert.equal(summary.totalBoxes, 3);
  assert.equal(summary.total, 43.36);

  const mixedSummary = calculateCartSummary(
    { blush: 1, shelf_basic: 2, self_checkout: 1 },
    GameState.products,
  );
  assert.equal(mixedSummary.totalBoxes, 1);
  assert.equal(mixedSummary.total, 1514.48);
});

test('Terra Soul Blush 3D builds distinct shelf and closed variants without DOM', () => {
  const shelfBlush = createTerraSoulBlushMesh({ mode: 'shelf', scale: 1.18 });
  assert.equal(shelfBlush.name, 'TerraSoulBlush');
  assert.ok(shelfBlush.children.length === 2);

  const closedFromFactory = createProductMesh('blush', 0);
  assert.equal(closedFromFactory.name, 'TerraSoulBlush');

  const shelfFromFactory = createProductMesh('blush', { mode: 'shelf', variantIndex: 1 });
  assert.equal(shelfFromFactory.name, 'TerraSoulBlush');
});

test('Arched shelf, Super shelf, glass showcase, GLB fallback, and graphics presets work cleanly', () => {
  const shelf = createArchedShelf({ name: 'Estante_Test' });
  assert.equal(shelf.group.name, 'Estante_Test');
  assert.equal(shelf.slots.length, 24);

  const superShelf = createSuperShelf({ name: 'Estante_Super_Test' });
  assert.equal(superShelf.group.name, 'Estante_Super_Test');
  assert.equal(superShelf.slots.length, 32);
  assert.equal(FURNITURE_SPECS.shelf_super.priceMultiplier, 1.35);

  const showcase = createGlassShowcase({ name: 'Vitrina_Test' });
  assert.equal(showcase.name, 'Vitrina_Test');
  assert.ok(showcase.children.length > 8);

  const tempScene = new THREE.Scene();
  const anchor = loadHeroAssetOrFallback(
    tempScene,
    'beauty_vending.glb',
    new THREE.Vector3(24.1, 0, 5.6),
    () => new THREE.Group(),
    { rotationY: -Math.PI / 2 },
  );
  assert.equal(anchor.name, 'HeroAsset_beauty_vending.glb');
  assert.equal(anchor.children.length, 1);

  assert.equal(getSavedGraphicsQuality(), 'medium');
  assert.equal(setGraphicsQuality('high'), 'high');
  assert.equal(getGraphicsQuality(), 'high');
  assert.equal(setGraphicsQuality('invalid_value'), 'medium');
  assert.equal(getGraphicsQuality(), 'medium');
});

test('snapAndValidatePlacement enforces 0.5m grid, doorway clearance, bounds, and overlap', () => {
  const validSpot = snapAndValidatePlacement({
    x: 18.23,
    z: 2.31,
    rotY: 0,
    itemType: 'shelf_basic',
    existingBoxes: [],
  });
  assert.equal(validSpot.x, 18);
  assert.equal(validSpot.z, 2.5);
  assert.equal(validSpot.valid, true);

  const doorwayBlocked = snapAndValidatePlacement({
    x: 12.5,
    z: 0.1,
    rotY: 0,
    itemType: 'shelf_basic',
    existingBoxes: [],
  });
  assert.equal(doorwayBlocked.valid, false);
  assert.equal(doorwayBlocked.reason, 'doorway_blocked');

  const outOfBounds = snapAndValidatePlacement({
    x: 24.4,
    z: 0,
    rotY: 0,
    itemType: 'shelf_super',
    existingBoxes: [],
  });
  assert.equal(outOfBounds.valid, false);
  assert.equal(outOfBounds.reason, 'out_of_bounds');

  const obstacle = new THREE.Box3(
    new THREE.Vector3(17.5, 0, 1.5),
    new THREE.Vector3(18.5, 2, 3.5),
  );
  const overlap = snapAndValidatePlacement({
    x: 18.0,
    z: 2.5,
    rotY: 0,
    itemType: 'shelf_basic',
    existingBoxes: [obstacle],
  });
  assert.equal(overlap.valid, false);
  assert.equal(overlap.reason, 'overlap');

  const rugAllowed = snapAndValidatePlacement({
    x: 18.0,
    z: 2.5,
    rotY: 0,
    itemType: 'decor_rug',
    existingBoxes: [obstacle],
  });
  assert.equal(rugAllowed.valid, true);
});

test('SHELF_CATALOG and DECORATION_CATEGORIES expose expected items and 9 categories', () => {
  assert.equal(SHELF_CATALOG.length, 6);
  const catalogIds = SHELF_CATALOG.map((i) => i.id);
  for (const req of [
    'self_checkout',
    'aesthetic_device',
    'health_pod',
    'beauty_vending',
    'shelf_basic',
    'shelf_super',
  ]) {
    assert.ok(catalogIds.includes(req), `Missing catalog item: ${req}`);
  }

  assert.equal(DECORATION_CATEGORIES.length, 9);
  const catIds = DECORATION_CATEGORIES.map((c) => c.id);
  for (const req of [
    'lights',
    'furniture',
    'plants',
    'chairs',
    'tables',
    'windows',
    'doors',
    'floors_walls',
    'rugs',
  ]) {
    assert.ok(catIds.includes(req), `Missing decoration category: ${req}`);
  }
});

test('GameState tracks placedItems, multi-shelf stock, decorSettings, and decorScore', () => {
  resetGame();
  addPlacedItem({ id: 'shelf_super_1', type: 'shelf_super', x: 20, y: 0, z: 2, rotY: 0 });
  assert.equal(GameState.placedItems.length, 1);

  recordShelfRestock('blush', 6, 'shelf_super_1');
  assert.equal(GameState.products.blush.shelfStock, 6);
  assert.equal(GameState.placedItems[0].stockByProduct.blush, 6);

  consumeProductStock('blush', 2, 'shelf_super_1');
  assert.equal(GameState.products.blush.shelfStock, 4);
  assert.equal(GameState.placedItems[0].stockByProduct.blush, 4);

  updatePlacedItem('shelf_super_1', { x: 21, z: 3, rotY: Math.PI / 2 });
  assert.equal(GameState.placedItems[0].x, 21);

  updateDecorSettings({ floor: 'wood', lights: 'glamour' });
  assert.equal(GameState.decorSettings.floor, 'wood');
  assert.equal(GameState.decorSettings.lights, 'glamour');

  assert.equal(addDecorScore(15), 15);
});

test('generateCustomerProfile produces visually diverse NPC profiles', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 6; i++) {
    const p = generateCustomerProfile(i);
    seen.add(`${p.skinIdx}-${p.faceStyle}-${p.hairStyle}-${p.shirtPattern}-${p.lowerType}`);
  }
  assert.ok(seen.size >= 4);
});

test('selectCustomerFeedback prioritizes dirt, empty shelves, expensive prices, cheap deals, and clean store', () => {
  assert.equal(selectCustomerFeedback({ cleanliness: 60, shelfTotal: 8 }).tone, 'warning');
  assert.equal(selectCustomerFeedback({ cleanliness: 100, nearDirt: true, shelfTotal: 8 }).tone, 'warning');
  assert.equal(selectCustomerFeedback({ cleanliness: 100, shelfTotal: 0 }).tone, 'warning');
  assert.equal(selectCustomerFeedback({ cleanliness: 100, shelfTotal: 8, hasExpensive: true }).tone, 'warning');
  assert.equal(selectCustomerFeedback({ cleanliness: 100, shelfTotal: 8, hasCheap: true }).tone, 'positive');
  assert.equal(selectCustomerFeedback({ cleanliness: 100, shelfTotal: 8, usingSuperShelf: true }).tone, 'positive');
  assert.equal(selectCustomerFeedback({ cleanliness: 100, shelfTotal: 8 }).tone, 'positive');
});

test('pickCashTender, pickCashierDialogue, adjustCleanliness, and recordCustomerSale behave accurately', () => {
  resetGame();
  assert.equal(pickCashTender(4.5), 5);
  assert.equal(pickCashTender(8.9), 10);
  assert.equal(pickCashTender(16.4), 20);

  const impatient = pickCashierDialogue({ waitTime: 20 });
  assert.ok(impatient.length > 0);

  assert.equal(adjustCleanliness(-16), 84);
  assert.equal(adjustCleanliness(30), 100);

  const sale = recordCustomerSale(10);
  // $150 + $10 exact revenue = $160.00
  assert.equal(sale.money, 160);
  assert.equal(sale.customers, 1);
  assert.equal(GameState.dailyStats.revenue, 10);
  assert.equal(GameState.tasks[2].progress, 1);
});

test('Section 7 licenses enforce level/funds and unlock all 16 cosmetic products', () => {
  resetGame();
  assert.equal(LICENSE_DEFINITIONS.length, 8);
  assert.equal(GameState.products.sk_essence.unlocked, false);

  const blockedByFunds = purchaseLicense('extra_1');
  assert.equal(blockedByFunds.ok, false);
  assert.equal(blockedByFunds.reason, 'insufficient_funds');

  const blockedByLevel = purchaseLicense('lic_1');
  assert.equal(blockedByLevel.ok, false);
  assert.equal(blockedByLevel.reason, 'level_locked');

  GameState.storeLevel = 12;
  GameState.money = 20000;
  for (const def of LICENSE_DEFINITIONS) {
    const res = purchaseLicense(def.id);
    assert.equal(res.ok, true, `Failed to purchase license ${def.id}`);
    for (const pid of def.products) {
      assert.equal(GameState.products[pid].unlocked, true);
      assert.ok(PRODUCT_META[pid], `Missing PRODUCT_META for ${pid}`);
      const mesh = createProductMesh(pid, { mode: 'shelf' });
      assert.ok(mesh.children.length > 0, `Empty 3D mesh for ${pid}`);
    }
  }
  assert.equal(filterProducts(GameState.products, '', 'all').length, 22);
});

test('Section 7 expansions enforce sequential unlock, 2nd floor escalator height, and 2nd floor placement', () => {
  resetGame();
  assert.equal(EXPANSION_DEFINITIONS.length, 8);

  GameState.storeLevel = 16;
  GameState.money = 80000;

  const skipped = purchaseExpansion(2);
  assert.equal(skipped.ok, false);
  assert.equal(skipped.reason, 'previous_required');

  for (let lvl = 1; lvl <= 5; lvl++) {
    const res = purchaseExpansion(lvl);
    assert.equal(res.ok, true);
    assert.equal(res.unlockedSecondFloor, lvl === 5);
  }
  assert.equal(GameState.expansionLevel, 5);

  const layout5 = getExpansionLayout(5);
  const midEscX = (ESCALATOR_SPEC.startX + ESCALATOR_SPEC.endX) / 2;
  const hMid = computeFloorHeightAt(midEscX, ESCALATOR_SPEC.centerZ, 0, layout5);
  assert.ok(hMid > 2.0 && hMid < 2.6, `Expected mid-escalator height ~2.3, got ${hMid}`);

  const hFloor2 = computeFloorHeightAt(24, 1, 4.6, layout5);
  assert.equal(hFloor2, 4.6);

  const floor2Bounds = {
    minX: 11.1,
    maxX: 33.0,
    minZ: -11.0,
    maxZ: 11.0,
    hasSecondFloor: true,
    floor2: { minX: 18.0, maxX: 33.0, minZ: -11.0, maxZ: 4.5 },
  };
  const validF2 = snapAndValidatePlacement({
    x: 24.0,
    y: 4.6,
    z: 1.0,
    rotY: 0,
    itemType: 'shelf_basic',
    existingBoxes: [],
    storeBounds: floor2Bounds,
  });
  assert.equal(validF2.valid, true);
  assert.equal(validF2.y, 4.6);

  const blockedStairwell = snapAndValidatePlacement({
    x: 24.0,
    y: 4.6,
    z: -5.5,
    rotY: 0,
    itemType: 'shelf_basic',
    existingBoxes: [],
    storeBounds: floor2Bounds,
  });
  assert.equal(blockedStairwell.valid, false);
  assert.equal(blockedStairwell.reason, 'overlap');
});

test('Section 7 staff hiring, auto-storage, upgrades, marketing campaign, and StaffManager work cleanly', () => {
  resetGame();
  assert.equal(STAFF_DEFINITIONS.length, 4);
  GameState.money = 25000;

  assert.equal(hireStaff('cashier').ok, true);
  assert.equal(hireStaff('courier').ok, true);
  assert.equal(hireStaff('makeupArtist').ok, true);
  assert.equal(purchaseAutoStorage().ok, true);

  assert.equal(getStaffSpeedMultiplier(), 1);
  assert.equal(upgradeStaffSpeed().ok, true);
  assert.equal(getStaffSpeedMultiplier(), 1.2);

  assert.equal(getMaxCustomerCapacity(), 5);
  assert.equal(upgradeCustomerCapacity().ok, true);
  assert.equal(getMaxCustomerCapacity(), 6);

  const t0 = 1_700_000_000_000;
  const camp = startFlyerCampaign(t0);
  assert.equal(camp.ok, true);
  assert.equal(syncMarketingCampaign(t0 + 1000), true);
  assert.equal(syncMarketingCampaign(t0 + MARKETING_DURATION_MS + 100), false);

  const tempScene = new THREE.Scene();
  const mgr = new StaffManager(tempScene, null, null, null);
  assert.ok(mgr.cashier);
  assert.ok(mgr.courier);
  assert.ok(mgr.makeupArtist);
  assert.equal(mgr.getColliders().length, 1);
  mgr.update(0.016);
  mgr.dispose();
});

test('Section 8 daily summary calculation, startNextDay, finishDayEarly, and hardResetGame work accurately', () => {
  resetGame();
  GameState.day = 3;
  GameState.money = 420.5;
  GameState.isOpen = true;
  GameState.timeMinutes = DAY_EARLY_CLOSE_MINUTES + 15;
  GameState.dailyStats = {
    customers: 14,
    storePoints: 240,
    revenue: 185.75,
    supplyCosts: 62.25,
    upgradeCosts: 40.0,
  };

  assert.equal(computeDailyProfit(GameState.dailyStats), 83.5);
  const posModel = buildDailySummaryModel(GameState);
  assert.equal(posModel.day, 3);
  assert.equal(posModel.nextDay, 4);
  assert.equal(posModel.customers, 14);
  assert.equal(posModel.storePoints, 240);
  assert.equal(posModel.revenueText, '185.75');
  assert.equal(posModel.supplyCostsText, '62.25');
  assert.equal(posModel.upgradeCostsText, '40.00');
  assert.equal(posModel.totalProfitText, '83.50');
  assert.equal(posModel.isProfitPositive, true);
  assert.equal(posModel.balanceText, '420.50');

  // Negative profit day
  GameState.dailyStats.upgradeCosts = 300;
  const negModel = buildDailySummaryModel(GameState);
  assert.equal(negModel.totalProfit, -176.5);
  assert.equal(negModel.isProfitPositive, false);

  assert.equal(finishDayEarly(), true);
  assert.equal(GameState.timeMinutes, DAY_END_MINUTES);
  assert.equal(GameState.isOpen, false);
  assert.equal(GameState.dayEnded, true);

  const next = startNextDay();
  assert.equal(next.day, 4);
  assert.equal(GameState.day, 4);
  assert.equal(GameState.timeMinutes, DAY_START_MINUTES);
  assert.equal(GameState.isOpen, false);
  assert.equal(GameState.dayEnded, false);
  assert.equal(GameState.dailyStats.customers, 0);
  assert.equal(GameState.dailyStats.revenue, 0);
  assert.equal(GameState.tasks.length, 3);

  // Unified worldData, dirtSpots, sound mute, and hardResetGame
  updateDecorSettings({ floor: 'wood', wall: 'pink', lights: 'glamour' }, 15);
  setSavedDirtSpots([{ x: 16.5, z: 1.2 }]);
  saveGame();
  assert.equal(GameState.worldData.floorStyle, 'wood');
  assert.equal(GameState.worldData.wallColor, 'pink');
  assert.equal(GameState.worldData.lightPreset, 'glamour');
  assert.equal(GameState.worldData.dirtSpots.length, 1);

  assert.equal(isSoundMuted(), false);
  assert.equal(toggleSoundMuted(), true);
  assert.equal(isSoundMuted(), true);

  hardResetGame({ reload: false });
  assert.equal(GameState.day, 1);
  assert.equal(GameState.money, 150);
  assert.equal(GameState.soundMuted, false);
  assert.equal(GameState.worldData.dirtSpots.length, 0);
});

test('Section 8 dynamic day/sunset/night lighting curve transitions smoothly across 08:30 to 21:00', () => {
  const morning = computeDayNightPalette(540); // 09:00
  const sunset = computeDayNightPalette(1080); // 18:00
  const night = computeDayNightPalette(1245); // 20:45

  assert.equal(morning.phase, 'day');
  assert.equal(morning.sunsetFactor, 0);
  assert.equal(morning.nightFactor, 0);
  assert.equal(morning.storeLightBoost, 1);

  assert.equal(sunset.phase, 'sunset');
  assert.ok(sunset.sunsetFactor > 0.4 && sunset.sunsetFactor < 0.9);
  assert.equal(sunset.nightFactor, 0);
  assert.ok(sunset.sunIntensityMult < morning.sunIntensityMult);
  assert.ok(sunset.storeLightBoost > morning.storeLightBoost);

  assert.equal(night.phase, 'night');
  assert.equal(night.sunsetFactor, 1);
  assert.ok(night.nightFactor > 0.85);
  assert.ok(night.sunIntensityMult < sunset.sunIntensityMult);
  assert.ok(night.storeLightBoost > sunset.storeLightBoost);
});

test('Store glass doors block passage when closed, open only for nearby player when closed, and stay open when store is open', () => {
  // Store open -> always open even when player is far away
  const openFar = computeDoorTargetState({
    isStoreOpen: true,
    playerPos: { x: 2, y: 0, z: 4 },
  });
  assert.equal(openFar.shouldOpen, true);
  assert.equal(openFar.targetAngle, DOOR_OPEN_ANGLE);

  // Store closed + player far -> closed
  const closedFar = computeDoorTargetState({
    isStoreOpen: false,
    playerPos: { x: 2, y: 0, z: 4 },
    wasPlayerNear: false,
  });
  assert.equal(closedFar.shouldOpen, false);
  assert.equal(closedFar.targetAngle, 0);

  // Store closed + no playerPos (e.g. NPC only) -> stays closed
  const closedNoPlayer = computeDoorTargetState({
    isStoreOpen: false,
    playerPos: null,
  });
  assert.equal(closedNoPlayer.shouldOpen, false);
  assert.equal(closedNoPlayer.targetAngle, 0);

  // Store closed + player approaching doorway from outside or inside -> opens
  const closedNearOut = computeDoorTargetState({
    isStoreOpen: false,
    playerPos: { x: 9.2, y: 0, z: 0.4 },
    wasPlayerNear: false,
  });
  assert.equal(closedNearOut.shouldOpen, true);
  assert.equal(closedNearOut.targetAngle, DOOR_OPEN_ANGLE);

  const closedNearIn = computeDoorTargetState({
    isStoreOpen: false,
    playerPos: { x: 12.9, y: 0, z: -0.6 },
    wasPlayerNear: false,
  });
  assert.equal(closedNearIn.shouldOpen, true);

  // Store closed + player on 2nd floor directly above doorway -> stays closed
  const closedSecondFloor = computeDoorTargetState({
    isStoreOpen: false,
    playerPos: { x: 11.1, y: 4.7, z: 0 },
    wasPlayerNear: false,
  });
  assert.equal(closedSecondFloor.shouldOpen, false);

  // Hysteresis: player at dx = 3.2 stays open if already near, closes beyond 3.45
  const hysteresisHold = computeDoorTargetState({
    isStoreOpen: false,
    playerPos: { x: 7.9, y: 0, z: 0 },
    wasPlayerNear: true,
  });
  assert.equal(hysteresisHold.shouldOpen, true);

  const hysteresisClose = computeDoorTargetState({
    isStoreOpen: false,
    playerPos: { x: 7.4, y: 0, z: 0 },
    wasPlayerNear: true,
  });
  assert.equal(hysteresisClose.shouldOpen, false);

  // Physical door leaf colliders: closed door blocks player solidly at x = 11.1, z = 0
  const leftDoorBox = new THREE.Box3();
  const rightDoorBox = new THREE.Box3();
  updateDoorLeafColliders(0, leftDoorBox, rightDoorBox);
  const blocked = resolveCircleAABBCollisions(10.85, 0, 0.45, [leftDoorBox, rightDoorBox]);
  assert.ok(blocked.x <= 10.6, `Closed door must push player out, got x=${blocked.x}`);

  // Open door allows free passage through z = 0 while still blocking open glass leaves at z = +-1.5
  updateDoorLeafColliders(DOOR_OPEN_ANGLE, leftDoorBox, rightDoorBox);
  const passThrough = resolveCircleAABBCollisions(11.1, 0, 0.45, [leftDoorBox, rightDoorBox]);
  assert.equal(passThrough.x, 11.1);
  assert.equal(passThrough.z, 0);

  const leafHit = resolveCircleAABBCollisions(11.8, -1.3, 0.45, [leftDoorBox, rightDoorBox]);
  assert.ok(leafHit.z > -1.0, `Open door leaf must still collide, got z=${leafHit.z}`);
});

test('Exterior redesign: likes counter, SkyDome, contact shadows, glow sprites, store animations, and mall walkers', () => {
  resetGame();
  assert.equal(GameState.likes, 12);
  assert.equal(addStoreLike(1), 13);
  assert.equal(GameState.likes, 13);

  const shadow = createContactShadow(1.6, 1.2, 0.3);
  assert.equal(shadow.position.y, 0.008);
  assert.equal((shadow.material as THREE.MeshBasicMaterial).depthWrite, false);

  const glow = createLightGlowSprite(0xffebc2, 2.0, 0.4);
  assert.equal(glow.userData.baseOpacity, 0.4);
  assert.equal((glow.material as THREE.SpriteMaterial).blending, THREE.AdditiveBlending);

  const scene = new THREE.Scene();
  const sky = createSkyDome(scene);
  assert.equal(sky.group.name, 'SkyDomeGroup');
  const initialCloudRot = sky.cloudMesh.rotation.y;
  updateSky(0.1, 1140);
  assert.ok(sky.cloudMesh.rotation.y > initialCloudRot);
  sky.dispose();

  const mall = buildMall(scene);
  assert.ok(mall.colliders.length > 0);
  assert.ok(typeof mall.updateMallWalkers === 'function');
  mall.updateMallWalkers(0.1);
  mall.updateTimeOfDay(0.6, 0.2);

  const store = buildStore(scene);
  assert.ok(typeof store.updateLikesDisplay === 'function');
  assert.ok(typeof store.updateStoreAnimations === 'function');
  store.updateLikesDisplay(25);
  store.updateStoreAnimations(1.25);
  assert.ok(store.interactiveObjects.some((obj: THREE.Object3D) => obj.userData?.type === 'like_sign'));
});

test('Market pricing fairness, 3D open/closed box flaps, 1-by-1 restocking, shelf price tags, and unstocking work end-to-end', () => {
  resetGame();

  // Every product must define marketPrice > 0
  const allProducts = Object.values(GameState.products);
  assert.equal(allProducts.length, 22);
  allProducts.forEach((prod) => {
    assert.ok(typeof prod.marketPrice === 'number' && prod.marketPrice > 0, `Missing marketPrice on ${prod.id}`);
  });

  // evaluatePriceFairness covers all 4 thresholds cleanly
  const blush = GameState.products.blush;
  assert.equal(evaluatePriceFairness(blush, 3.8).status, 'cheap');
  assert.equal(evaluatePriceFairness(blush, 4.5).status, 'fair');
  assert.equal(evaluatePriceFairness(blush, 5.8).status, 'high');
  assert.equal(evaluatePriceFairness(blush, 7.2).status, 'expensive');
  assert.ok(evaluatePriceFairness(blush, 3.8).npcBuyChance > evaluatePriceFairness(blush, 7.2).npcBuyChance);

  // Supply box starts closed with 8 inner 3D product meshes
  const scene = new THREE.Scene();
  const furniture = buildInitialFurniture(scene);
  const spawnedBox = furniture.spawnSupplyBox('blush', 4, { x: 14, y: 0, z: 4 });
  assert.equal(spawnedBox.userData.isOpen, false);
  assert.equal(spawnedBox.userData.innerMeshes.length, 8);
  assert.equal(spawnedBox.userData.innerMeshes.filter((m: THREE.Object3D) => m.visible).length, 4);

  // Closed box cannot stock shelf without opening flaps (unless bypassLid)
  const picked = furniture.pickupBox(spawnedBox.userData.id);
  assert.ok(picked);
  const rejectedClosed = furniture.stockShelfFromCarriedBox('shelf_1', { instant: true });
  assert.equal(rejectedClosed.ok, false);
  assert.equal(rejectedClosed.reason, 'box_closed');

  // Opening flaps allows 1-by-1 restocking & makes the shelf tier price tag visible
  const toggleRes = furniture.toggleBoxOpen();
  assert.equal(toggleRes.ok, true);
  assert.equal(toggleRes.isOpen, true);

  const stock1 = furniture.stockShelfFromCarriedBox('shelf_1', { instant: true });
  assert.equal(stock1.ok, true);
  assert.equal(stock1.added, 1);
  assert.equal(stock1.remainingInBox, 3);
  assert.equal(stock1.shelfStock, 1);

  const tier0Tag = furniture.interactiveObjects.find(
    (obj: THREE.Object3D) => obj.userData?.type === 'shelf_price' && obj.userData?.shelfId === 'shelf_1' && obj.userData?.tierIdx === 0,
  );
  assert.ok(tier0Tag);
  assert.equal(tier0Tag.visible, true);
  assert.equal(tier0Tag.userData.productId, 'blush');

  // Updating product price updates shelf price tag label
  updateProductPrice('blush', 6.5);
  furniture.refreshAllPriceTags(GameState.products);
  assert.ok(String(tier0Tag.userData.label).includes('$6.50'));

  // Carrying a different product box rejects unstocking blush with product_mismatch
  // Drop current carried blush box first by placing remaining units onto shelf
  for (let i = 0; i < 3; i++) {
    furniture.stockShelfFromCarriedBox('shelf_1', { instant: true });
  }
  assert.equal(furniture.getCarriedBox(), null);
  assert.equal(furniture.getShelfInventory('shelf_1').total, 4);

  const lipBox = furniture.spawnSupplyBox('lipbalm', 2, { x: 14, y: 0, z: 5 }, { isOpen: true });
  furniture.pickupBox(lipBox.userData.id);
  const mismatch = furniture.unstockShelfToBox('shelf_1', { instant: true });
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.reason, 'product_mismatch');

  // Drop lipbalm box and unstock empty-handed -> auto-creates open blush box with 1 unit
  furniture.dropCarriedBox();
  const unstockNew = furniture.unstockShelfToBox('shelf_1', { instant: true });
  assert.equal(unstockNew.ok, true);
  assert.equal(unstockNew.createdNewBox, true);
  assert.equal(unstockNew.productId, 'blush');
  assert.equal(unstockNew.boxCount, 1);
  assert.equal(unstockNew.shelfStock, 3);

  // Unstock a second time into the same open box -> count becomes 2
  const unstockMore = furniture.unstockShelfToBox('shelf_1', { instant: true });
  assert.equal(unstockMore.ok, true);
  assert.equal(unstockMore.createdNewBox, false);
  assert.equal(unstockMore.boxCount, 2);
  assert.equal(unstockMore.shelfStock, 2);
});

