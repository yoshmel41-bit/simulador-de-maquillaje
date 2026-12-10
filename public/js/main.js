import * as THREE from 'three';
import { buildMall } from './world/mall.js';
import { buildStore } from './world/store.js';
import { buildInitialFurniture, FURNITURE_SPECS } from './world/furniture.js';
import { PlayerController } from './core/controls.js';
import { CustomerManager } from './entities/customers.js';
import { StaffManager } from './entities/staff.js';
import {
  setupEnhancedGraphics,
  setGraphicsQuality,
  setLightingPreset,
  updateDayNightLighting,
  createSkyDome,
  updateSky,
  isSoftwareWebGL,
} from './core/graphics.js';
import {
  GameState,
  initState,
  saveGame,
  toggleStoreOpen,
  advanceGameTime,
  finishDayEarly,
  recordShelfRestock,
  consumeProductStock,
  adjustCleanliness,
  addStoreXP,
  addStoreLike,
  addMoney,
  addPlacedItem,
  updatePlacedItem,
  addDecorScore,
  setSavedDirtSpots,
  isSoundMuted,
  formatMoney,
  subscribeState,
} from './core/state.js';
import { initHUD, showToast } from './ui/hud.js';
import { initTablet, openTablet, closeTablet, openShelfPriceEditor } from './ui/tablet.js';
import { initCheckout, openCheckout, closeCheckout } from './ui/checkout.js';
import {
  initDecorationUI,
  openDecorationKiosk,
  closeDecorationKiosk,
} from './ui/decoration.js';
import {
  initDaySummary,
  openDailySummary,
  isDailySummaryOpen,
} from './ui/daySummary.js';

const PLACEMENT_REASON_LABELS = {
  ok: 'Posición válida · Pulsa E o "Colocar aquí"',
  out_of_bounds: 'Mueve dentro de los límites de la tienda',
  doorway_blocked: 'No bloquees la entrada principal',
  overlap: 'Choca con otro mueble o pared',
};

function playCleanSparkleSound() {
  if (typeof window === 'undefined' || isSoundMuted()) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  } catch {
    // noop
  }
}

const canvas = document.getElementById('game-canvas');
const isSoftwareGl = isSoftwareWebGL();
document.body.dataset.placementActive = 'false';

// 1. Inicializar estado global persistente
initState();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fd3f4);
scene.fog = new THREE.Fog(0xb8e4f9, 45, 130);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  260,
);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !isSoftwareGl,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);

// Configurar motor gráfico PBR, entorno de reflejos, iluminación comercial y preset guardado
const gfx = setupEnhancedGraphics(renderer, scene);
createSkyDome(scene);

// 2. Construir centro comercial, tienda MAKEUP STORE, expansiones, decoración y mobiliario
const mall = buildMall(scene);
const store = buildStore(scene);
store.applyExpansion(GameState.expansionLevel || 0);

const furniture = buildInitialFurniture(scene);
furniture.setStoreBounds(store.getStoreBounds());

store.setStoreOpen(GameState.isOpen, true);
store.updateLikesDisplay(GameState.likes ?? 12);
store.applyDecorSettings(GameState.decorSettings);
store.updateMarqueeBanner();
store.applyExteriorConfig();
setLightingPreset(GameState.decorSettings?.lights || 'warm');

furniture.spawnSavedPlacedItems(GameState.placedItems);
furniture.populateShelfFromSavedState(GameState.products, GameState.placedItems);
furniture.refreshAllPriceTags(GameState.products);

const buildPriceSig = (prods) =>
  Object.keys(prods || {})
    .map((k) => `${k}:${prods[k]?.sellPrice}`)
    .join('|');
let lastPriceSig = buildPriceSig(GameState.products);
subscribeState((state) => {
  const nextSig = buildPriceSig(state.products);
  if (nextSig !== lastPriceSig) {
    lastPriceSig = nextSig;
    furniture.refreshAllPriceTags(state.products);
  }
});

// 3. Unificar colisiones e interactivos compartidos
const colliders = [
  ...mall.colliders,
  ...store.colliders,
  ...furniture.colliders,
];

const interactiveObjects = [
  ...mall.interactiveObjects,
  ...store.interactiveObjects,
  ...furniture.interactiveObjects,
];
store.bindInteractiveList(interactiveObjects);
furniture.bindInteractiveList(interactiveObjects);

// Restaurar manchas de suciedad persistidas en worldData
const savedDirt = Array.isArray(GameState.worldData?.dirtSpots)
  ? GameState.worldData.dirtSpots
  : [];
savedDirt.forEach((spot) => {
  if (spot && Number.isFinite(spot.x) && Number.isFinite(spot.z)) {
    store.spawnDirtSpot({ x: spot.x, z: spot.z });
  }
});

function syncDirtSpotsToState() {
  const activeSpots = store
    .getDirtSpots()
    .map((mesh) => ({ x: mesh.position.x, z: mesh.position.z }));
  setSavedDirtSpots(activeSpots);
}

function syncTimeOfDayLighting(force = false) {
  const cycle = updateDayNightLighting(GameState.timeMinutes, force);
  updateSky(0, GameState.timeMinutes);
  if (typeof mall.updateTimeOfDay === 'function') {
    mall.updateTimeOfDay(cycle.sunsetFactor, cycle.nightFactor);
  }
}
syncTimeOfDayLighting(true);

// 4. Instanciar jugador, IA de clientes y personal contratado
const player = new PlayerController(
  camera,
  scene,
  renderer.domElement,
  colliders,
  interactiveObjects,
);
player.storeRef = store;
player.setPosition(2, 0, 4);

const customerManager = new CustomerManager(scene, camera, store, furniture);
const staffManager = new StaffManager(scene, store, furniture, customerManager);

function syncAllColliders() {
  colliders.length = 0;
  colliders.push(
    ...mall.colliders,
    ...store.colliders,
    ...furniture.colliders,
    ...staffManager.getColliders(),
  );
}
syncAllColliders();

// 5. Inicializar HUD, selector gráfico, barra de colocación, Tablet, Decoration y Caja Registradora
initHUD({
  onStoreToggle: (isOpen) => {
    store.setStoreOpen(isOpen);
  },
  onOpenMenu: (tab) => {
    openTablet(tab);
  },
  onSaveGame: () => {
    syncDirtSpotsToState();
    saveGame();
  },
  onFinishDayEarly: () => {
    finishDayEarly();
  },
});

const QUALITY_LABELS = { low: 'Bajo', medium: 'Medio', high: 'Alto' };
const gfxButtons = Array.from(document.querySelectorAll('#hud-graphics-selector .gfx-btn'));

function syncGraphicsButtons(activeLevel) {
  gfxButtons.forEach((btn) => {
    const isMatch = btn.dataset.quality === activeLevel;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
  });
}

syncGraphicsButtons(gfx.quality);
gfxButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.quality || 'medium';
    const applied = setGraphicsQuality(target);
    syncGraphicsButtons(applied);
    showToast(`Gráficos: ${QUALITY_LABELS[applied] || applied}`, 'info');
    btn.blur();
  });
});

// Barra flotante del Modo de Colocación 3D
const modalLayer = document.getElementById('modal-layer');
let placementBar = document.getElementById('placement-bar');
if (placementBar) placementBar.remove();
placementBar = document.createElement('div');
placementBar.id = 'placement-bar';
placementBar.innerHTML = `
  <div class="placement-info">
    <div id="placement-bar-title" class="placement-title">Colocando mueble</div>
    <div id="placement-bar-status" class="placement-status is-valid">Posición válida</div>
  </div>
  <div class="placement-actions">
    <button id="placement-rotate-btn" type="button" class="placement-btn placement-btn--rotate">Rotar 90° (R)</button>
    <button id="placement-confirm-btn" type="button" class="placement-btn placement-btn--confirm">Colocar aquí (E)</button>
    <button id="placement-cancel-btn" type="button" class="placement-btn placement-btn--cancel">Cancelar (Esc)</button>
  </div>
`;
modalLayer?.appendChild(placementBar);

const placementTitleEl = placementBar.querySelector('#placement-bar-title');
const placementStatusEl = placementBar.querySelector('#placement-bar-status');
const placementRotateBtn = placementBar.querySelector('#placement-rotate-btn');
const placementConfirmBtn = placementBar.querySelector('#placement-confirm-btn');
const placementCancelBtn = placementBar.querySelector('#placement-cancel-btn');

placementRotateBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  furniture.rotatePlacement();
});
placementConfirmBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  const res = furniture.confirmPlacement();
  if (!res.ok) {
    showToast(PLACEMENT_REASON_LABELS[res.reason] || 'Posición inválida', 'warning');
  }
});
placementCancelBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  furniture.cancelPlacement();
});

furniture.bindPlacementCallbacks({
  onStateChange: (state) => {
    placementBar?.classList.toggle('is-active', Boolean(state.active));
    if (!state.active) return;

    const verb = state.mode === 'relocate' ? 'Moviendo' : 'Colocando';
    const extra = state.remaining > 1 ? ` (${state.remaining} pendientes)` : '';
    if (placementTitleEl) {
      placementTitleEl.textContent = `${verb}: ${state.label}${extra}`;
    }
    if (placementStatusEl) {
      placementStatusEl.textContent =
        PLACEMENT_REASON_LABELS[state.reason] || PLACEMENT_REASON_LABELS.ok;
      placementStatusEl.className = `placement-status ${state.valid ? 'is-valid' : 'is-invalid'}`;
    }
    if (placementConfirmBtn) {
      placementConfirmBtn.disabled = !state.valid;
    }
  },
  onItemPlaced: (record) => {
    addPlacedItem(record);
    syncAllColliders();
    const spec = FURNITURE_SPECS[record.type];
    if (spec?.decorPoints) {
      addDecorScore(spec.decorPoints);
    }
    addStoreXP(5);
    showToast(`¡${spec?.label || 'Objeto'} colocado! (M para mover)`, 'success');
  },
  onItemRelocated: (record) => {
    updatePlacedItem(record.id, {
      x: record.x,
      y: record.y ?? 0,
      z: record.z,
      rotY: record.rotY,
    });
    syncAllColliders();
    showToast('Mueble reubicado', 'success');
  },
});

initTablet({
  onPurchaseBoxes: (purchasedItems) => {
    const useAutoStorage = Boolean(GameState.upgrades?.autoStorage);
    let autoAddedTotal = 0;
    let overflowBoxes = 0;

    purchasedItems.forEach((item) => {
      const perBox = item.unitsPerBox || 8;
      for (let i = 0; i < item.boxes; i++) {
        if (useAutoStorage) {
          const dist = furniture.autoDistributeSupplyBox(item.productId, perBox);
          dist.distributed.forEach((entry) => {
            recordShelfRestock(item.productId, entry.added, entry.shelfId);
          });
          autoAddedTotal += dist.totalAdded;
          if (dist.remaining > 0) {
            furniture.spawnSupplyBox(item.productId, dist.remaining);
            overflowBoxes += 1;
          }
        } else {
          furniture.spawnSupplyBox(item.productId, perBox);
        }
      }
    });

    if (useAutoStorage) {
      if (overflowBoxes > 0) {
        showToast(
          `Auto-almacén colocó ${autoAddedTotal} uds (${overflowBoxes} cajas excedentes en recepción)`,
          'info',
        );
      } else {
        showToast(`¡Auto-almacén reabasteció ${autoAddedTotal} uds en estantes!`, 'success');
      }
    }
  },
  onPurchaseFurniture: (furnitureList) => {
    const queue = [];
    furnitureList.forEach((entry) => {
      for (let i = 0; i < entry.qty; i++) {
        queue.push({
          itemType: entry.itemType,
          onCancel: () => {
            if (entry.unitPrice > 0) {
              addMoney(entry.unitPrice);
              showToast(
                `Colocación cancelada · Reembolsado ${formatMoney(entry.unitPrice)}`,
                'info',
              );
            }
          },
        });
      }
    });
    furniture.startPlacementMode(queue);
  },
  onPurchaseExpansion: (res) => {
    store.applyExpansion(res.level);
    furniture.setStoreBounds(store.getStoreBounds());
    furniture.ensureAutoStorageRack(Boolean(GameState.upgrades?.autoStorage));
    syncAllColliders();
  },
  onHireStaff: () => {
    staffManager.syncHiredStaff();
    syncAllColliders();
  },
  onPurchaseAutoStorage: () => {
    staffManager.syncHiredStaff();
    syncAllColliders();
  },
  onPriceChanged: () => {
    furniture.refreshAllPriceTags(GameState.products);
  },
});

initDecorationUI({
  onUpdateBranding: () => {
    store.updateMarqueeBanner();
  },
  onApplyExterior: () => {
    store.applyExteriorConfig();
  },
  onApplyDecorStyle: (action, value) => {
    if (action === 'floor') store.setFloorStyle(String(value));
    else if (action === 'wall') store.setWallStyle(String(value));
    else if (action === 'windows') store.setWindowFinish(String(value));
    else if (action === 'door') store.upgradeDoorFrame(Boolean(value));
    else if (action === 'lights') {
      setLightingPreset(String(value));
      store.setDecorLightVisual(String(value));
    }
  },
  onPurchasePlaceable: (itemType, cost) => {
    furniture.startPlacementMode([
      {
        itemType,
        onCancel: () => {
          if (cost > 0) {
            addMoney(cost);
            showToast(`Colocación cancelada · Reembolsado ${formatMoney(cost)}`, 'info');
          }
        },
      },
    ]);
  },
});

initCheckout({
  scene,
  camera,
  domElement: renderer.domElement,
  furnitureRef: furniture,
  onEnterCheckout: () => {
    player.setExternalCameraActive(true);
  },
  onExitCheckout: () => {
    player.setExternalCameraActive(false);
  },
  onCompleteCustomer: (customer, _saleRes, farewellInfo) => {
    customerManager.completeCheckoutForCurrentCustomer(customer, farewellInfo);
  },
  onStoreLikeChanged: (nextLikes) => {
    store.updateLikesDisplay(nextLikes);
  },
  onRequestNextCustomer: () => {
    return customerManager.getNextCustomerInLine();
  },
});

initDaySummary({
  onStartNextDay: (res) => {
    store.setStoreOpen(false);
    store.updateLikesDisplay(GameState.likes ?? 12);
    customerManager.clearAll();
    syncTimeOfDayLighting(true);
    syncDirtSpotsToState();
    saveGame();
    showToast(`¡Buenos días! Comienza el Día ${res.day}`, 'success');
  },
});

function handleDayClosed() {
  closeTablet();
  closeDecorationKiosk();
  closeCheckout();
  if (furniture.isPlacementActive()) {
    furniture.cancelPlacement();
  }
  if (GameState.isOpen) {
    toggleStoreOpen(false);
  }
  store.setStoreOpen(false);
  customerManager.clearAll();
  syncDirtSpotsToState();
  syncTimeOfDayLighting(true);
  saveGame();
  openDailySummary();
}

window.addEventListener('day:ended', () => {
  handleDayClosed();
});

if (GameState.dayEnded) {
  handleDayClosed();
}

renderer.domElement.addEventListener('mousemove', (e) => {
  if (!furniture.isPlacementActive()) return;
  const rect = renderer.domElement.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  const ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  furniture.setPlacementPointerNdc(ndcX, ndcY);
});

window.addEventListener('keydown', (e) => {
  if (document.body.dataset.modalOpen === 'true') return;

  if (furniture.isPlacementActive()) {
    if (e.code === 'KeyR' && !e.repeat) {
      furniture.rotatePlacement();
      return;
    }
    if (e.code === 'Enter' && !e.repeat) {
      const res = furniture.confirmPlacement();
      if (!res.ok) {
        showToast(PLACEMENT_REASON_LABELS[res.reason] || 'Posición inválida', 'warning');
      }
      return;
    }
    if (e.code === 'Escape' && !e.repeat) {
      furniture.cancelPlacement();
      return;
    }
    return;
  }

  if (e.code === 'KeyM' && !e.repeat) {
    const target = player.currentInteractTarget;
    if (target?.userData?.isPlaced && typeof target.userData.id === 'string') {
      furniture.startRelocatePlacedItem(target.userData.id);
    }
  }
});

// 6. Manejo de interacciones 3D (cartel, Decoration, cajas, estantes, suciedad, caja, PC)
window.addEventListener('game:interact', (event) => {
  if (furniture.isPlacementActive()) {
    const res = furniture.confirmPlacement();
    if (!res.ok) {
      showToast(PLACEMENT_REASON_LABELS[res.reason] || 'Posición inválida', 'warning');
    }
    return;
  }

  const detail = event.detail || {};
  const data = detail.userData || detail.object?.userData || {};
  const id = detail.id || data.id;
  const type = detail.type || data.type;

  if (type === 'toggle_store' || id === 'neon_sign') {
    const nextOpen = toggleStoreOpen();
    store.setStoreOpen(nextOpen);
    showToast(
      nextOpen ? 'Tienda abierta al público' : 'Tienda cerrada',
      nextOpen ? 'success' : 'info',
    );
    return;
  }

  if (type === 'like_sign' || id === 'like_sign') {
    const nextLikes = addStoreLike(1);
    store.updateLikesDisplay(nextLikes);
    showToast(`¡Nuevo Me gusta en tu tienda! (♥ ${nextLikes})`, 'success');
    return;
  }

  if (type === 'decoration') {
    openDecorationKiosk();
    return;
  }

  if (type === 'exterior_editor') {
    openDecorationKiosk(null, 'exterior');
    return;
  }

  if (type === 'box' && id) {
    if (furniture.getCarriedBox()) {
      showToast('Ya llevas una caja en las manos. Llévala al estante.', 'warning');
      return;
    }
    const picked = furniture.pickupBox(id);
    if (picked) {
      player.setCarriedObject(picked);
      showToast(
        `Caja recogida (${picked.userData.count || 8} uds). Usa [F] para abrir solapas y llévala al estante`,
        'info',
      );
    }
    return;
  }

  if (type === 'shelf' && id) {
    const res = furniture.stockShelfFromCarriedBox(id);
    if (!res.ok && res.reason === 'no_box') {
      const inv = furniture.getShelfInventory(id);
      showToast(`Estante (${inv.total}/${inv.capacity}). Recoge una caja primero.`, 'info');
      return;
    }
    if (!res.ok && res.reason === 'box_closed') {
      showToast('Abre primero las solapas de la caja con [F] o el botón Abrir', 'warning');
      return;
    }
    if (!res.ok && res.reason === 'full') {
      showToast(`El estante está lleno (${res.shelfStock}/${res.capacity}).`, 'warning');
      return;
    }
    if (res.ok) {
      recordShelfRestock(res.productId, res.added, res.shelfId || id);
      if (res.boxEmpty) {
        player.clearCarriedObject();
        showToast(`Estante reabastecido (${res.shelfStock}/${res.capacity})`, 'success');
      }
    }
    return;
  }

  if (type === 'shelf_price') {
    const pid = typeof data.productId === 'string' ? data.productId : undefined;
    if (pid) {
      openShelfPriceEditor(pid, {
        onPriceChanged: () => {
          furniture.refreshAllPriceTags(GameState.products);
        },
      });
    }
    return;
  }

  if (type === 'dirt' && id) {
    const cleaned = store.cleanDirtSpot(id);
    if (cleaned.ok) {
      playCleanSparkleSound();
      adjustCleanliness(8);
      addStoreXP(3);
      syncDirtSpotsToState();
      showToast('¡Piso limpio! (+3 XP)', 'success');
    }
    return;
  }

  if (type === 'checkout') {
    const nextCustomer = customerManager.getNextCustomerInLine();
    if (!nextCustomer) {
      showToast('No hay clientes esperando frente a la caja.', 'info');
      return;
    }
    openCheckout(nextCustomer);
    return;
  }

  if (type === 'pc') {
    openTablet('shop');
    return;
  }

  showToast(detail.label || 'Objeto interactivo', 'info');
});

window.addEventListener('game:box-open', (event) => {
  if (furniture.isPlacementActive()) return;
  const detail = event.detail || {};
  const data = detail.userData || detail.object?.userData || {};
  const id = detail.id || data.id;
  const type = detail.type || data.type;
  const targetBoxId = !furniture.getCarriedBox() && type === 'box' ? id : null;
  const res = furniture.toggleBoxOpen(targetBoxId);
  if (!res.ok) {
    showToast('Lleva o apunta a una caja primero', 'info');
    return;
  }
  showToast(
    res.isOpen ? 'Solapas abiertas · Listo para surtir' : 'Solapas cerradas',
    'info',
  );
});

window.addEventListener('game:unstock', (event) => {
  if (furniture.isPlacementActive()) return;
  const detail = event.detail || {};
  const data = detail.userData || detail.object?.userData || {};
  const type = detail.type || data.type;
  const shelfId =
    type === 'shelf_price' && typeof data.shelfId === 'string'
      ? data.shelfId
      : type === 'shelf'
        ? detail.id || data.id
        : null;
  if (!shelfId) {
    showToast('Apunta a un estante para recoger productos en tu caja', 'info');
    return;
  }

  const preferredPid = typeof data.productId === 'string' ? data.productId : undefined;
  const res = furniture.unstockShelfToBox(
    shelfId,
    preferredPid ? { productId: preferredPid } : {},
  );
  if (!res.ok) {
    if (res.reason === 'box_closed') {
      showToast('Abre primero las solapas de la caja con [F] para guardar productos', 'warning');
    } else if (res.reason === 'product_mismatch') {
      showToast('Tu caja es de otro producto', 'warning');
    } else if (res.reason === 'box_full') {
      showToast('La caja ya está llena (8/8)', 'warning');
    } else if (res.reason === 'shelf_empty') {
      showToast('No hay productos en este estante para recoger', 'info');
    }
    return;
  }

  consumeProductStock(res.productId, 1, res.shelfId || shelfId);
  if (res.createdNewBox && res.box) {
    player.setCarriedObject(res.box);
    const prodName = GameState.products?.[res.productId]?.name || 'producto';
    showToast(`Caja abierta creada con 1 ${prodName}`, 'success');
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  setGraphicsQuality(gfx.quality);
});

const clock = new THREE.Clock();

function afterDraw(cb) {
  const gl = renderer.getContext();
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      window.setTimeout(poll, 5);
    } else {
      gl.deleteSync(sync);
      window.setTimeout(cb, 80);
    }
  };
  window.setTimeout(poll, 5);
}

function isAnyModalBlockingBubbles() {
  if (document.body.dataset.modalOpen === 'true' || isDailySummaryOpen()) {
    return true;
  }
  const tabletOpen = document.getElementById('tablet-modal')?.classList.contains('is-open');
  const decorOpen = document.getElementById('decoration-modal')?.classList.contains('is-open');
  const summaryOpen = document.getElementById('day-summary-modal')?.classList.contains('is-open');
  const checkoutOpen = document.getElementById('checkout-modal')?.classList.contains('is-open');
  const systemOpen = document.getElementById('system-modal')?.classList.contains('is-open');
  return Boolean(tabletOpen || decorOpen || summaryOpen || checkoutOpen || systemOpen);
}

function animate() {
  const delta = clock.getDelta();
  if (!isDailySummaryOpen()) {
    advanceGameTime(delta);
  }
  syncTimeOfDayLighting(false);
  updateSky(delta, GameState.timeMinutes);
  store.update(delta, player.position);
  store.updateStoreAnimations(clock.elapsedTime);
  mall.updateMallWalkers(delta);
  customerManager.setBubblesHidden(isAnyModalBlockingBubbles());
  customerManager.update(delta);
  staffManager.update(delta);
  player.update(delta);
  furniture.update(delta);
  furniture.updatePlacement(camera);
  renderer.render(scene, camera);

  if (isSoftwareGl) {
    afterDraw(animate);
  } else {
    requestAnimationFrame(animate);
  }
}

animate();
