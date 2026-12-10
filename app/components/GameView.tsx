'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Hand, PackageOpen, PackageMinus } from 'lucide-react';
import { buildMall } from '@/lib/game/mall.js';
import { buildStore } from '@/lib/game/store.js';
import { buildInitialFurniture, FURNITURE_SPECS } from '@/lib/game/furniture.js';
import { PlayerController } from '@/lib/game/controls.js';
import { CustomerManager } from '@/lib/game/customers.js';
import { StaffManager } from '@/lib/game/staff.js';
import {
  setupEnhancedGraphics,
  setGraphicsQuality,
  setLightingPreset,
  updateDayNightLighting,
  createSkyDome,
  updateSky,
  isSoftwareWebGL,
} from '@/lib/game/graphics.js';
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
} from '@/lib/game/state.js';
import { initHUD, showToast } from '@/lib/game/hud.js';
import {
  initTablet,
  openTablet,
  closeTablet,
  openShelfPriceEditor,
} from '@/lib/game/tablet.js';
import { initCheckout, openCheckout, closeCheckout } from '@/lib/game/checkout.js';
import {
  initDecorationUI,
  openDecorationKiosk,
  closeDecorationKiosk,
} from '@/lib/game/decoration.js';
import {
  initDaySummary,
  openDailySummary,
  isDailySummaryOpen,
} from '@/lib/game/daySummary.js';

type GameInteractDetail = {
  object?: THREE.Object3D;
  id?: string;
  type?: string;
  label?: string;
  userData?: Record<string, unknown>;
};

const QUALITY_LABELS: Record<string, string> = {
  low: 'Bajo',
  medium: 'Medio',
  high: 'Alto',
};

const PLACEMENT_REASON_LABELS: Record<string, string> = {
  ok: 'Posición válida · Pulsa E o "Colocar aquí"',
  out_of_bounds: 'Mueve dentro de los límites de la tienda',
  doorway_blocked: 'No bloquees la entrada principal',
  overlap: 'Choca con otro mueble o pared',
};

function playCleanSparkleSound() {
  if (typeof window === 'undefined' || isSoundMuted()) return;
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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

export default function GameView() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    document.body.dataset.state = 'playing';
    document.body.dataset.modalOpen = 'false';
    document.body.dataset.checkoutOpen = 'false';
    document.body.dataset.placementActive = 'false';
    initState();

    const isSoftwareGl = isSoftwareWebGL();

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

    const gfx = setupEnhancedGraphics(renderer, scene);
    const skyDome = createSkyDome(scene);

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

    const buildPriceSig = (prods: Record<string, { sellPrice?: number }>) =>
      Object.keys(prods || {})
        .map((k) => `${k}:${prods[k]?.sellPrice}`)
        .join('|');
    let lastPriceSig = buildPriceSig(GameState.products);
    const unsubscribePriceTags = subscribeState((state: typeof GameState) => {
      const nextSig = buildPriceSig(state.products);
      if (nextSig !== lastPriceSig) {
        lastPriceSig = nextSig;
        furniture.refreshAllPriceTags(state.products);
      }
    });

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
    savedDirt.forEach((spot: { x: number; z: number }) => {
      if (spot && Number.isFinite(spot.x) && Number.isFinite(spot.z)) {
        store.spawnDirtSpot({ x: spot.x, z: spot.z });
      }
    });

    const syncDirtSpotsToState = () => {
      const activeSpots = store
        .getDirtSpots()
        .map((mesh: THREE.Object3D) => ({ x: mesh.position.x, z: mesh.position.z }));
      setSavedDirtSpots(activeSpots);
    };

    const syncTimeOfDayLighting = (force = false) => {
      const cycle = updateDayNightLighting(GameState.timeMinutes, force);
      updateSky(0, GameState.timeMinutes);
      if (typeof mall.updateTimeOfDay === 'function') {
        mall.updateTimeOfDay(cycle.sunsetFactor, cycle.nightFactor);
      }
    };
    syncTimeOfDayLighting(true);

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

    const syncAllColliders = () => {
      colliders.length = 0;
      colliders.push(
        ...mall.colliders,
        ...store.colliders,
        ...furniture.colliders,
        ...staffManager.getColliders(),
      );
    };
    syncAllColliders();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const disposeHUD = initHUD({
      onStoreToggle: (isOpen: boolean) => {
        store.setStoreOpen(isOpen);
      },
      onOpenMenu: (tab: string) => {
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

    const gfxButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('#hud-graphics-selector .gfx-btn'),
    );
    const syncGraphicsButtons = (activeLevel: string) => {
      gfxButtons.forEach((btn) => {
        const isMatch = btn.dataset.quality === activeLevel;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });
    };
    syncGraphicsButtons(gfx.quality);

    const gfxHandlers = gfxButtons.map((btn) => {
      const handler = () => {
        const target = btn.dataset.quality || 'medium';
        const applied = setGraphicsQuality(target);
        syncGraphicsButtons(applied);
        showToast(`Gráficos: ${QUALITY_LABELS[applied] || applied}`, 'info');
        btn.blur();
      };
      btn.addEventListener('click', handler);
      return { btn, handler };
    });

    // Barra flotante de Modo de Colocación 3D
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
    const placementRotateBtn = placementBar.querySelector<HTMLButtonElement>('#placement-rotate-btn');
    const placementConfirmBtn = placementBar.querySelector<HTMLButtonElement>('#placement-confirm-btn');
    const placementCancelBtn = placementBar.querySelector<HTMLButtonElement>('#placement-cancel-btn');

    const onRotateClick = (e: Event) => {
      e.stopPropagation();
      furniture.rotatePlacement();
    };
    const onConfirmClick = (e: Event) => {
      e.stopPropagation();
      const res = furniture.confirmPlacement();
      if (!res.ok) {
        showToast(PLACEMENT_REASON_LABELS[res.reason || ''] || 'Posición inválida', 'warning');
      }
    };
    const onCancelClick = (e: Event) => {
      e.stopPropagation();
      furniture.cancelPlacement();
    };
    placementRotateBtn?.addEventListener('click', onRotateClick);
    placementConfirmBtn?.addEventListener('click', onConfirmClick);
    placementCancelBtn?.addEventListener('click', onCancelClick);

    furniture.bindPlacementCallbacks({
      onStateChange: (state: {
        active: boolean;
        label: string;
        mode: string;
        remaining: number;
        valid: boolean;
        reason: string;
      }) => {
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
          placementStatusEl.className = `placement-status ${
            state.valid ? 'is-valid' : 'is-invalid'
          }`;
        }
        if (placementConfirmBtn) {
          placementConfirmBtn.disabled = !state.valid;
        }
      },
      onItemPlaced: (record: {
        id: string;
        type: string;
        x: number;
        y: number;
        z: number;
        rotY: number;
      }) => {
        addPlacedItem(record);
        syncAllColliders();
        const spec = FURNITURE_SPECS[record.type as keyof typeof FURNITURE_SPECS];
        if (spec?.decorPoints) {
          addDecorScore(spec.decorPoints);
        }
        addStoreXP(5);
        showToast(`¡${spec?.label || 'Objeto'} colocado! (M para mover)`, 'success');
      },
      onItemRelocated: (record: {
        id: string;
        x: number;
        y?: number;
        z: number;
        rotY: number;
      }) => {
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

    const disposeTablet = initTablet({
      onPurchaseBoxes: (
        purchasedItems: Array<{ productId: string; boxes: number; unitsPerBox?: number }>,
      ) => {
        const useAutoStorage = Boolean(GameState.upgrades?.autoStorage);
        let autoAddedTotal = 0;
        let overflowBoxes = 0;

        purchasedItems.forEach((item) => {
          const perBox = item.unitsPerBox || 8;
          for (let i = 0; i < item.boxes; i++) {
            if (useAutoStorage) {
              const dist = furniture.autoDistributeSupplyBox(item.productId, perBox);
              dist.distributed.forEach((entry: { shelfId: string; added: number }) => {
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
      onPurchaseFurniture: (
        furnitureList: Array<{ itemType: string; name: string; qty: number; unitPrice: number }>,
      ) => {
        const queue: Array<{ itemType: string; onCancel: () => void }> = [];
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
      onPurchaseExpansion: (res: { level: number }) => {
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

    const disposeDecoration = initDecorationUI({
      onUpdateBranding: () => {
        store.updateMarqueeBanner();
      },
      onApplyExterior: () => {
        store.applyExteriorConfig();
      },
      onApplyDecorStyle: (action: string, value: string | boolean) => {
        if (action === 'floor') store.setFloorStyle(String(value));
        else if (action === 'wall') store.setWallStyle(String(value));
        else if (action === 'windows') store.setWindowFinish(String(value));
        else if (action === 'door') store.upgradeDoorFrame(Boolean(value));
        else if (action === 'lights') {
          setLightingPreset(String(value));
          store.setDecorLightVisual(String(value));
        }
      },
      onPurchasePlaceable: (itemType: string, cost: number) => {
        furniture.startPlacementMode([
          {
            itemType,
            onCancel: () => {
              if (cost > 0) {
                addMoney(cost);
                showToast(
                  `Colocación cancelada · Reembolsado ${formatMoney(cost)}`,
                  'info',
                );
              }
            },
          },
        ]);
      },
    });

    const disposeCheckout = initCheckout({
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
      onCompleteCustomer: (customer: unknown) => {
        customerManager.completeCheckoutForCurrentCustomer(customer);
      },
      onRequestNextCustomer: () => {
        return customerManager.getNextCustomerInLine();
      },
    });

    const disposeDaySummary = initDaySummary({
      onStartNextDay: (res: { day: number }) => {
        store.setStoreOpen(false);
        store.updateLikesDisplay(GameState.likes ?? 12);
        customerManager.clearAll();
        syncTimeOfDayLighting(true);
        syncDirtSpotsToState();
        saveGame();
        showToast(`¡Buenos días! Comienza el Día ${res.day}`, 'success');
      },
    });

    const handleDayClosed = () => {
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
    };

    const onDayEnded = () => {
      handleDayClosed();
    };
    window.addEventListener('day:ended', onDayEnded);

    if (GameState.dayEnded) {
      handleDayClosed();
    }

    const onCanvasPointerMove = (e: MouseEvent) => {
      if (!furniture.isPlacementActive()) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      furniture.setPlacementPointerNdc(ndcX, ndcY);
    };
    renderer.domElement.addEventListener('mousemove', onCanvasPointerMove);

    const onPlacementKeyDown = (e: KeyboardEvent) => {
      if (document.body.dataset.modalOpen === 'true') return;

      if (furniture.isPlacementActive()) {
        if (e.code === 'KeyR' && !e.repeat) {
          furniture.rotatePlacement();
          return;
        }
        if (e.code === 'Enter' && !e.repeat) {
          const res = furniture.confirmPlacement();
          if (!res.ok) {
            showToast(PLACEMENT_REASON_LABELS[res.reason || ''] || 'Posición inválida', 'warning');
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
        const target = player.currentInteractTarget as THREE.Object3D | null;
        if (target?.userData?.isPlaced && typeof target.userData.id === 'string') {
          furniture.startRelocatePlacedItem(target.userData.id);
        }
      }
    };
    window.addEventListener('keydown', onPlacementKeyDown);

    const onInteract = (event: Event) => {
      if (furniture.isPlacementActive()) {
        const res = furniture.confirmPlacement();
        if (!res.ok) {
          showToast(PLACEMENT_REASON_LABELS[res.reason || ''] || 'Posición inválida', 'warning');
        }
        return;
      }

      const custom = event as CustomEvent<GameInteractDetail>;
      const detail = custom.detail || {};
      const data = detail.userData || detail.object?.userData || {};
      const id = detail.id || (typeof data.id === 'string' ? data.id : undefined);
      const type = detail.type || (typeof data.type === 'string' ? data.type : undefined);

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
          const count = typeof picked.userData.count === 'number' ? picked.userData.count : 8;
          showToast(`Caja recogida (${count} uds). Usa [F] para abrir solapas y llévala al estante`, 'info');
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
    };
    window.addEventListener('game:interact', onInteract);

    const onBoxOpen = (event: Event) => {
      if (furniture.isPlacementActive()) return;
      const custom = event as CustomEvent<GameInteractDetail>;
      const detail = custom.detail || {};
      const data = detail.userData || detail.object?.userData || {};
      const id = detail.id || (typeof data.id === 'string' ? data.id : undefined);
      const type = detail.type || (typeof data.type === 'string' ? data.type : undefined);
      const targetBoxId = !furniture.getCarriedBox() && type === 'box' ? id : undefined;
      const res = furniture.toggleBoxOpen(targetBoxId || null);
      if (!res.ok) {
        showToast('Lleva o apunta a una caja primero', 'info');
        return;
      }
      showToast(
        res.isOpen ? 'Solapas abiertas · Listo para surtir' : 'Solapas cerradas',
        'info',
      );
    };
    window.addEventListener('game:box-open', onBoxOpen);

    const onUnstock = (event: Event) => {
      if (furniture.isPlacementActive()) return;
      const custom = event as CustomEvent<GameInteractDetail>;
      const detail = custom.detail || {};
      const data = detail.userData || detail.object?.userData || {};
      const type = detail.type || (typeof data.type === 'string' ? data.type : undefined);
      const shelfId =
        type === 'shelf_price' && typeof data.shelfId === 'string'
          ? data.shelfId
          : type === 'shelf'
            ? detail.id || (typeof data.id === 'string' ? data.id : undefined)
            : undefined;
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
        const prodMap = GameState.products as Record<string, { name?: string }>;
        const prodName = prodMap?.[String(res.productId)]?.name || 'producto';
        showToast(`Caja abierta creada con 1 ${prodName}`, 'success');
      }
    };
    window.addEventListener('game:unstock', onUnstock);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      setGraphicsQuality(gfx.quality);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const animate = () => {
      if (disposed) return;
      const delta = clock.getDelta();
      if (!isDailySummaryOpen()) {
        advanceGameTime(delta);
      }
      syncTimeOfDayLighting(false);
      updateSky(delta, GameState.timeMinutes);
      store.update(delta, player.position);
      store.updateStoreAnimations(clock.elapsedTime);
      mall.updateMallWalkers(delta);
      customerManager.update(delta);
      staffManager.update(delta);
      player.update(delta);
      furniture.update(delta);
      furniture.updatePlacement(camera);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        frameId = window.requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      unsubscribePriceTags();
      window.removeEventListener('day:ended', onDayEnded);
      window.removeEventListener('game:interact', onInteract);
      window.removeEventListener('game:box-open', onBoxOpen);
      window.removeEventListener('game:unstock', onUnstock);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onPlacementKeyDown);
      renderer.domElement.removeEventListener('mousemove', onCanvasPointerMove);
      placementRotateBtn?.removeEventListener('click', onRotateClick);
      placementConfirmBtn?.removeEventListener('click', onConfirmClick);
      placementCancelBtn?.removeEventListener('click', onCancelClick);
      if (placementBar && placementBar.parentNode) {
        placementBar.parentNode.removeChild(placementBar);
      }
      gfxHandlers.forEach(({ btn, handler }) => btn.removeEventListener('click', handler));
      staffManager.dispose();
      customerManager.clearAll();
      disposeDaySummary();
      disposeCheckout();
      disposeDecoration();
      disposeTablet();
      disposeHUD();
      player.dispose();
      skyDome.dispose();
      gfx.dispose();
      renderer.dispose();
      document.body.dataset.placementActive = 'false';
    };
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden">
      <canvas id="game-canvas" ref={canvasRef} data-testid="game-canvas" />
      <div id="crosshair" aria-hidden="true" />
      <div id="hud-layer" />
      <div id="modal-layer" />

      <div id="joystick-zone" role="region" aria-label="Joystick de movimiento">
        <div id="joystick-knob" />
      </div>

      <button
        id="btn-interact"
        type="button"
        aria-label="Interactuar"
        title="Interactuar (E)"
      >
        <Hand className="h-9 w-9 text-white" aria-hidden="true" />
        <span className="interact-key">E</span>
      </button>

      <button
        id="btn-box-open"
        type="button"
        aria-label="Abrir o cerrar solapas"
        title="Abrir / cerrar solapas (F)"
      >
        <PackageOpen className="h-6 w-6 text-white" aria-hidden="true" />
        <span className="interact-key">F</span>
      </button>

      <button
        id="btn-unstock"
        type="button"
        aria-label="Guardar producto en caja"
        title="Guardar producto en caja (Q)"
      >
        <PackageMinus className="h-6 w-6 text-white" aria-hidden="true" />
        <span className="interact-key">Q</span>
      </button>

      <button
        id="btn-camera-toggle"
        type="button"
        aria-label="Cambiar cámara entre tercera y primera persona"
      >
        <span id="camera-mode-label">3ª Persona</span>
        <kbd>V</kbd>
      </button>

      <div id="hud-graphics-selector" role="group" aria-label="Calidad gráfica">
        <span className="gfx-label">Gráficos:</span>
        <button type="button" className="gfx-btn" data-quality="low">
          Bajo
        </button>
        <button type="button" className="gfx-btn is-active" data-quality="medium">
          Medio
        </button>
        <button type="button" className="gfx-btn" data-quality="high">
          Alto
        </button>
      </div>

      <div className="controls-hint" aria-hidden="true">
        WASD Mover · Arrastrar ratón Cámara · V Vista · E Interactuar · F Solapas · Q Recoger · M Mover
      </div>
    </main>
  );
}
