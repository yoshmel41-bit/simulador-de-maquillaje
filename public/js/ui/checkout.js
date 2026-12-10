import * as THREE from 'three';
import {
  GameState,
  recordCustomerSale,
  addStoreLike,
  addStoreXP,
  formatMoney,
} from '../core/state.js';
import { showToast } from './hud.js';

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

/**
 * Calcula un billete realista con el que paga el cliente en efectivo.
 */
export function pickCashTender(total) {
  const amount = roundCurrency(Math.max(0.5, Number(total) || 0));
  const bills = [5, 10, 20, 50, 100];
  for (let i = 0; i < bills.length; i++) {
    if (bills[i] >= amount) {
      return bills[i];
    }
  }
  return Math.ceil(amount / 10) * 10;
}

/**
 * Selecciona una frase de diálogo contextual para el cliente en caja.
 */
export function pickCashierDialogue(
  {
    mood = 'neutral',
    waitTime = 0,
    hasExpensive = false,
    faceStyle = 'smiling',
    complaintReason = null,
  } = {},
  rng = Math.random,
) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];

  if (mood === 'impatient' || mood === 'annoyed' || waitTime > 12 || complaintReason) {
    if (hasExpensive || complaintReason === 'price') {
      return pick([
        'Está un poco caro todo hoy, pero ni modo, me urge llevarlo',
        'Por fin me atienden, llevo rato esperando en la fila',
        '¿Me cobras rápido por favor? Voy con mucho afán',
      ]);
    }
    return pick([
      'Por fin me atienden, llevo rato esperando en la fila',
      '¿Me cobras rápido por favor? Voy con mucho afán',
      'Está un poco caro todo hoy, pero ni modo, me urge llevarlo',
    ]);
  }

  if (mood === 'happy' && faceStyle !== 'serious' && rng() < 0.72) {
    return pick([
      '¡Buenas! Qué linda mañana, me encantó la tienda',
      'Hola, qué bonita atención tienen aquí hoy',
      '¡Por fin conseguí lo que buscaba! Qué lindo local',
    ]);
  }

  return pick([
    'Ten cuidado al pasar la paleta, que es súper frágil',
    '¿Me das bolsita por favor? No quiero llevar esto en la mano',
    'Revisa bien el cambio por favor',
  ]);
}

function getMoodMeta(mood = 'neutral') {
  switch (mood) {
    case 'happy':
      return { label: 'Amable', icon: '😊', cls: 'is-happy' };
    case 'impatient':
      return { label: 'Apurada', icon: '⏱️', cls: 'is-impatient' };
    case 'annoyed':
      return { label: 'Inconforme', icon: '😒', cls: 'is-annoyed' };
    default:
      return { label: 'Normal', icon: '🙂', cls: 'is-neutral' };
  }
}

let audioCtx = null;

function playScannerBeep() {
  if (typeof window === 'undefined' || GameState.soundMuted) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1950, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {
    // noop
  }
}

function playRegisterChaChing() {
  if (typeof window === 'undefined' || GameState.soundMuted) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});

    const now = audioCtx.currentTime;
    [1046.5, 1567.98].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.08 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.24);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.26);
    });
  } catch {
    // noop
  }
}

let callbacks = {};
let modalRoot = null;
let isOpenState = false;
let currentCustomer = null;
let beltMeshes = [];
let beltGroup = null;
let scannedIndices = new Set();
let scannedTotal = 0;
let paymentMethod = 'card'; // 'card' | 'cash'
let cashTendered = 0;
let cashGivenChange = 0;
let cardInputAmount = '';
let dialogueText = '';
let dialogueMood = 'neutral';
let dialogueFarewellType = ''; // '' | 'warm' | 'dry'
let checkoutOpenedAt = 0;
let hadCheckoutError = false;
let isCompletingPayment = false;
let farewellTimer = null;

const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
const CHECKOUT_CENTER = { x: 16.0, z: 5.6 };

function clearBeltItems() {
  if (beltGroup && beltGroup.parent) {
    beltGroup.parent.remove(beltGroup);
  }
  beltMeshes = [];
  beltGroup = null;
}

function spawnBeltItemsForCustomer(customer) {
  clearBeltItems();
  const scene = callbacks.scene;
  const furnitureRef = callbacks.furnitureRef;
  if (!scene || !furnitureRef || !customer) return;

  beltGroup = new THREE.Group();
  beltGroup.name = 'CheckoutConveyorItems';
  scene.add(beltGroup);

  const items = customer.items || [];
  const startX = CHECKOUT_CENTER.x;
  const stepX = items.length > 1 ? Math.min(0.25, 0.75 / (items.length - 1)) : 0;

  items.forEach((item, idx) => {
    const mesh = furnitureRef.createProductMesh(item.productId, idx);
    mesh.position.set(startX - idx * stepX, 0.968, CHECKOUT_CENTER.z);
    mesh.userData.checkoutItemIndex = idx;
    mesh.traverse((c) => {
      if (c.isMesh) c.userData.checkoutItemIndex = idx;
    });
    beltGroup.add(mesh);
    beltMeshes.push(mesh);
  });
}

function positionCheckoutCamera() {
  const camera = callbacks.camera;
  if (!camera) return;
  camera.position.set(16.0, 1.65, 6.75);
  camera.lookAt(16.0, 1.15, 4.2);
}

function scanItemAtIndex(idx) {
  if (!currentCustomer || scannedIndices.has(idx)) return;
  const item = currentCustomer.items?.[idx];
  if (!item) return;

  scannedIndices.add(idx);
  scannedTotal = roundCurrency(scannedTotal + item.price);
  playScannerBeep();

  const mesh = beltMeshes[idx];
  if (mesh) {
    mesh.visible = false;
  }

  callbacks.furnitureRef?.updateRegisterDisplay?.(formatMoney(scannedTotal));

  if (scannedIndices.size >= (currentCustomer.items?.length || 0)) {
    cardInputAmount = scannedTotal.toFixed(2);
  }
  renderCheckoutUI();
}

function scanAllRemaining() {
  if (!currentCustomer) return;
  const items = currentCustomer.items || [];
  let scannedAny = false;
  items.forEach((item, idx) => {
    if (!scannedIndices.has(idx)) {
      scannedIndices.add(idx);
      scannedTotal = roundCurrency(scannedTotal + item.price);
      if (beltMeshes[idx]) beltMeshes[idx].visible = false;
      scannedAny = true;
    }
  });
  if (scannedAny) {
    playScannerBeep();
    callbacks.furnitureRef?.updateRegisterDisplay?.(formatMoney(scannedTotal));
    cardInputAmount = scannedTotal.toFixed(2);
    renderCheckoutUI();
  }
}

function completeCurrentPayment() {
  if (!currentCustomer || isCompletingPayment) return;
  isCompletingPayment = true;

  const total = roundCurrency(currentCustomer.total);
  const elapsedSeconds = (Date.now() - checkoutOpenedAt) / 1000;
  const wasFast = elapsedSeconds < 10;
  const hadPriorComplaint =
    Boolean(currentCustomer.complaintReason) ||
    currentCustomer.mood === 'annoyed' ||
    currentCustomer.mood === 'impatient';
  const isWarmFarewell = wasFast && !hadCheckoutError && !hadPriorComplaint;

  const res = recordCustomerSale(total);
  playRegisterChaChing();

  if (isWarmFarewell) {
    const nextLikes = addStoreLike(1);
    addStoreXP(5);
    callbacks.onStoreLikeChanged?.(nextLikes);
    dialogueText = '¡Muchas gracias, todo excelente! Vuelvo pronto';
    dialogueMood = 'happy';
    dialogueFarewellType = 'warm';
    showToast(
      `Cobro completado +${formatMoney(total)} (+20 XP, +1 ♥ Me gusta)`,
      'money',
    );
  } else {
    dialogueText = 'Bueno, gracias... ojalá atiendan más rápido la próxima';
    dialogueMood = currentCustomer.mood === 'impatient' ? 'impatient' : 'annoyed';
    dialogueFarewellType = 'dry';
    showToast(
      `Cobro completado +${formatMoney(total)} (+15 XP)`,
      'money',
    );
  }

  callbacks.furnitureRef?.updateRegisterDisplay?.('$0.00');
  renderCheckoutUI();

  const finished = currentCustomer;
  const farewellInfo = {
    text: dialogueText,
    tone: isWarmFarewell ? 'positive' : 'warning',
  };

  if (farewellTimer) {
    window.clearTimeout(farewellTimer);
  }

  farewellTimer = window.setTimeout(() => {
    farewellTimer = null;
    isCompletingPayment = false;
    currentCustomer = null;
    clearBeltItems();

    if (typeof callbacks.onCompleteCustomer === 'function') {
      callbacks.onCompleteCustomer(finished, res, farewellInfo);
    }

    const next = typeof callbacks.onRequestNextCustomer === 'function'
      ? callbacks.onRequestNextCustomer()
      : null;

    if (next) {
      openCheckout(next);
    } else {
      closeCheckout();
    }
  }, 950);
}

function handleCardConfirm() {
  if (!currentCustomer || isCompletingPayment) return;
  const allScanned = scannedIndices.size >= (currentCustomer.items?.length || 0);
  if (!allScanned) {
    showToast('Escanea todos los productos primero', 'warning');
    return;
  }

  const entered = roundCurrency(Number(cardInputAmount));
  const expected = roundCurrency(currentCustomer.total);
  if (!Number.isFinite(entered) || Math.abs(entered - expected) > 0.01) {
    hadCheckoutError = true;
    showToast(`Ingresa el monto exacto: ${formatMoney(expected)}`, 'error');
    return;
  }
  completeCurrentPayment();
}

function handleCashConfirm() {
  if (!currentCustomer || isCompletingPayment) return;
  const allScanned = scannedIndices.size >= (currentCustomer.items?.length || 0);
  if (!allScanned) {
    showToast('Escanea todos los productos primero', 'warning');
    return;
  }

  const changeNeeded = roundCurrency(cashTendered - currentCustomer.total);
  if (Math.abs(cashGivenChange - changeNeeded) > 0.01) {
    hadCheckoutError = true;
    showToast(`El cambio exacto debe ser ${formatMoney(changeNeeded)}`, 'error');
    return;
  }
  completeCurrentPayment();
}

function renderCheckoutUI() {
  if (!modalRoot || !currentCustomer) return;

  const items = currentCustomer.items || [];
  const allScanned = scannedIndices.size >= items.length;
  const changeNeeded = roundCurrency(Math.max(0, cashTendered - currentCustomer.total));
  const profileName = currentCustomer.profile?.name || 'Cliente';
  const moodMeta = getMoodMeta(dialogueMood);
  const farewellClass = dialogueFarewellType === 'warm'
    ? 'is-farewell-warm'
    : dialogueFarewellType === 'dry'
      ? 'is-farewell-dry'
      : '';

  const chipsHtml = items
    .map((item, idx) => {
      const done = scannedIndices.has(idx);
      return `
        <button type="button" class="checkout-item-chip ${done ? 'is-scanned' : ''}" data-scan-idx="${idx}" ${done ? 'disabled' : ''}>
          ${item.name} · ${formatMoney(item.price)}
        </button>
      `;
    })
    .join('');

  let paymentHtml = '';
  if (!allScanned) {
    paymentHtml = `
      <div class="checkout-method-label">
        Haz clic en los productos sobre la cinta o pulsa "Escanear todo" para continuar al cobro.
      </div>
    `;
  } else if (paymentMethod === 'card') {
    paymentHtml = `
      <div class="checkout-card-row">
        <span class="checkout-method-label">Método: Tarjeta (toca el datáfono o confirma el total)</span>
        <div style="display:flex;align-items:center;gap:8px;">
          <input id="checkout-card-amount" class="checkout-card-input" type="number" step="0.01" min="0" value="${cardInputAmount}" aria-label="Monto a cobrar en datáfono" />
          <button id="checkout-card-pay-btn" type="button" class="checkout-pay-btn">Cobrar Tarjeta</button>
        </div>
      </div>
    `;
  } else {
    paymentHtml = `
      <div class="checkout-cash-info">
        <span>Método: Efectivo · Entrega: ${formatMoney(cashTendered)}</span>
        <span>Cambio necesario: <strong style="color:#fde047">${formatMoney(changeNeeded)}</strong></span>
        <span>Tu cambio: <strong style="color:#4ade80">${formatMoney(cashGivenChange)}</strong></span>
      </div>
      <div class="checkout-drawer-bills">
        <button type="button" class="cash-bill-btn" data-cash-add="1">$1</button>
        <button type="button" class="cash-bill-btn" data-cash-add="5">$5</button>
        <button type="button" class="cash-bill-btn" data-cash-add="10">$10</button>
        <button type="button" class="cash-bill-btn" data-cash-add="20">$20</button>
        <button type="button" class="cash-coin-btn" data-cash-add="0.50">$0.50</button>
        <button type="button" class="cash-coin-btn" data-cash-add="0.10">$0.10</button>
        <button type="button" class="cash-coin-btn" data-cash-add="0.05">$0.05</button>
        <button type="button" class="cash-coin-btn" data-cash-add="0.01">$0.01</button>
        <button id="checkout-cash-reset-btn" type="button" class="cash-reset-btn">Reiniciar</button>
        <button id="checkout-cash-pay-btn" type="button" class="checkout-pay-btn" style="margin-left:auto;">Entregar cambio</button>
      </div>
    `;
  }

  modalRoot.innerHTML = `
    <div class="checkout-speech-card ${moodMeta.cls} ${farewellClass}" role="status" aria-live="polite">
      <div class="checkout-speech-header">
        <span class="checkout-customer-tag">${profileName}</span>
        <span class="checkout-mood-pill ${moodMeta.cls}">${moodMeta.icon} ${moodMeta.label}</span>
      </div>
      <p class="checkout-dialogue-text">“${dialogueText}”</p>
    </div>

    <button id="checkout-exit-btn" type="button" aria-label="Salir de la caja registradora">SALIR</button>

    <div class="checkout-panel" role="dialog" aria-label="Caja registradora">
      <div class="checkout-status-bar">
        <span class="checkout-total-readout">TOTAL ${formatMoney(scannedTotal)}</span>
        <span class="checkout-method-label">
          Escaneados: ${scannedIndices.size}/${items.length} · ${paymentMethod === 'card' ? 'Método: Tarjeta' : `Entrega: ${formatMoney(cashTendered)}`}
        </span>
      </div>

      <div class="checkout-scan-tray">
        ${chipsHtml}
        ${!allScanned ? '<button id="checkout-scan-all-btn" type="button" class="checkout-scan-all-btn">Escanear todo</button>' : ''}
      </div>

      <div class="checkout-payment-area">
        ${paymentHtml}
      </div>
    </div>
  `;

  modalRoot.querySelector('#checkout-exit-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeCheckout();
  });

  modalRoot.querySelectorAll('[data-scan-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      scanItemAtIndex(Number(btn.dataset.scanIdx));
    });
  });

  modalRoot.querySelector('#checkout-scan-all-btn')?.addEventListener('click', scanAllRemaining);

  const cardInput = modalRoot.querySelector('#checkout-card-amount');
  cardInput?.addEventListener('input', (e) => {
    cardInputAmount = e.target.value;
  });
  cardInput?.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') handleCardConfirm();
  });

  modalRoot.querySelector('#checkout-card-pay-btn')?.addEventListener('click', handleCardConfirm);

  modalRoot.querySelectorAll('[data-cash-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      cashGivenChange = roundCurrency(cashGivenChange + Number(btn.dataset.cashAdd || 0));
      renderCheckoutUI();
    });
  });

  modalRoot.querySelector('#checkout-cash-reset-btn')?.addEventListener('click', () => {
    cashGivenChange = 0;
    renderCheckoutUI();
  });

  modalRoot.querySelector('#checkout-cash-pay-btn')?.addEventListener('click', handleCashConfirm);
}

function handleCanvasPointerDown(e) {
  if (!isOpenState || !currentCustomer || !callbacks.camera || !callbacks.domElement) return;
  const rect = callbacks.domElement.getBoundingClientRect();
  pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointerNdc, callbacks.camera);

  // 1. Revisar productos en la cinta transportadora
  if (beltMeshes.length > 0) {
    const visibleItems = beltMeshes.filter((m) => m.visible);
    const hits = raycaster.intersectObjects(visibleItems, true);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.checkoutItemIndex;
      if (Number.isInteger(idx)) {
        scanItemAtIndex(idx);
        return;
      }
    }
  }

  // 2. Revisar clic en el datáfono 3D
  const terminalGroup = callbacks.furnitureRef?.checkoutCounterInfo?.terminalGroup;
  if (terminalGroup && paymentMethod === 'card') {
    const termHits = raycaster.intersectObject(terminalGroup, true);
    if (termHits.length > 0) {
      const allScanned = scannedIndices.size >= (currentCustomer.items?.length || 0);
      if (allScanned) {
        cardInputAmount = roundCurrency(currentCustomer.total).toFixed(2);
        handleCardConfirm();
      } else {
        showToast('Escanea los productos de la cinta primero', 'info');
      }
    }
  }
}

export function openCheckout(customer) {
  if (!modalRoot || !customer) return false;
  if (farewellTimer) {
    window.clearTimeout(farewellTimer);
    farewellTimer = null;
  }
  isCompletingPayment = false;
  currentCustomer = customer;
  scannedIndices = new Set();
  scannedTotal = 0;
  paymentMethod = Math.random() < 0.5 ? 'card' : 'cash';
  cashTendered = paymentMethod === 'cash' ? pickCashTender(customer.total) : 0;
  cashGivenChange = 0;
  cardInputAmount = '';
  checkoutOpenedAt = Date.now();
  hadCheckoutError = false;
  dialogueFarewellType = '';

  const hasExpensive = (customer.items || []).some((it) => {
    const prod = GameState.products[it.productId];
    const marketPrice = prod?.marketPrice || (prod ? prod.unitCost * 2.4 : 0);
    return prod && prod.sellPrice > marketPrice * 1.15;
  });

  const resolvedMood = customer.mood && customer.mood !== 'neutral'
    ? customer.mood
    : (customer.waitTime || 0) > 12
      ? 'impatient'
      : 'happy';
  dialogueMood = resolvedMood;

  dialogueText = pickCashierDialogue({
    mood: resolvedMood,
    waitTime: customer.waitTime || 0,
    hasExpensive,
    faceStyle: customer.profile?.faceStyle || 'smiling',
    complaintReason: customer.complaintReason || null,
  });

  isOpenState = true;
  document.body.dataset.checkoutOpen = 'true';
  document.body.dataset.modalOpen = 'true';
  modalRoot.classList.add('is-open');

  callbacks.onEnterCheckout?.();
  callbacks.furnitureRef?.updateRegisterDisplay?.('$0.00');
  positionCheckoutCamera();
  spawnBeltItemsForCustomer(customer);
  renderCheckoutUI();
  return true;
}

export function closeCheckout() {
  if (!modalRoot) return;
  if (farewellTimer) {
    window.clearTimeout(farewellTimer);
    farewellTimer = null;
  }
  isCompletingPayment = false;
  isOpenState = false;
  currentCustomer = null;
  clearBeltItems();
  callbacks.furnitureRef?.updateRegisterDisplay?.('$0.00');
  modalRoot.classList.remove('is-open');
  modalRoot.innerHTML = '';
  document.body.dataset.checkoutOpen = 'false';
  const tabletEl = document.getElementById('tablet-modal');
  document.body.dataset.modalOpen = tabletEl?.classList.contains('is-open') ? 'true' : 'false';
  callbacks.onExitCheckout?.();
}

export function initCheckout(cb = {}) {
  callbacks = cb || {};
  const modalLayer = document.getElementById('modal-layer');
  if (!modalLayer) return () => {};

  const existing = document.getElementById('checkout-modal');
  if (existing) existing.remove();

  modalRoot = document.createElement('div');
  modalRoot.id = 'checkout-modal';
  modalLayer.appendChild(modalRoot);

  const canvasEl = callbacks.domElement;
  canvasEl?.addEventListener('pointerdown', handleCanvasPointerDown);

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && isOpenState) {
      closeCheckout();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  return () => {
    canvasEl?.removeEventListener('pointerdown', handleCanvasPointerDown);
    window.removeEventListener('keydown', onKeyDown);
    closeCheckout();
    if (modalRoot && modalRoot.parentNode) {
      modalRoot.parentNode.removeChild(modalRoot);
    }
    modalRoot = null;
  };
}
