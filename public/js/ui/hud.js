import {
  GameState,
  subscribeState,
  toggleStoreOpen,
  claimGiftReward,
  claimTaskReward,
  saveGame,
  hardResetGame,
  toggleSoundMuted,
  isSoundMuted,
  finishDayEarly,
  formatGameTime,
  formatMoney,
  GIFT_COOLDOWN_MS,
  DAY_EARLY_CLOSE_MINUTES,
} from '../core/state.js';

let hudRoot = null;
let systemModalRoot = null;
let toastsContainer = null;
let hudCallbacks = {};
let unsubscribeFn = null;
let giftCooldownTimer = 0;
let systemMenuOpen = false;
let resetConfirmArmed = false;

function formatCooldown(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = String(totalSec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function showToast(message, type = 'info') {
  if (!toastsContainer) {
    const hudLayer = document.getElementById('hud-layer');
    if (!hudLayer) return;
    toastsContainer = document.createElement('div');
    toastsContainer.id = 'hud-toasts';
    hudLayer.appendChild(toastsContainer);
  }

  const toast = document.createElement('div');
  toast.className = `hud-toast hud-toast--${type}`;
  toast.textContent = String(message || '');
  toastsContainer.appendChild(toast);

  while (toastsContainer.children.length > 3) {
    toastsContainer.removeChild(toastsContainer.firstElementChild);
  }

  window.setTimeout(() => {
    if (toast.parentNode === toastsContainer) {
      toastsContainer.removeChild(toast);
    }
  }, 2600);
}

function buildHUDMarkup() {
  return `
    <button id="hud-system-btn" type="button" aria-label="Menú de partida y opciones" title="Opciones de partida (≡)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">
        <line x1="4" y1="6.5" x2="20" y2="6.5" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="4" y1="17.5" x2="20" y2="17.5" />
      </svg>
    </button>

    <div id="hud-top-bar">
      <div id="hud-clock" aria-label="Día y hora de la tienda">
        <span id="hud-day-text">El 1 día</span>
        <span id="hud-time-text">08:30</span>
      </div>

      <button id="hud-end-day-btn" type="button" aria-label="Finalizar día y ver estadísticas" title="Cerrar jornada ahora">
        Finalizar día
      </button>

      <div id="hud-level" aria-label="Nivel de tienda">
        <span id="hud-level-text">Nivel de tienda: 1</span>
        <div class="hud-xp-track">
          <div id="hud-xp-fill"></div>
        </div>
      </div>

      <div id="hud-money" aria-label="Dinero disponible">
        <svg class="hud-cash-icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="3" fill="#22c55e" stroke="#14532d" stroke-width="2" />
          <circle cx="12" cy="12" r="3.5" fill="#bbf7d0" />
          <path d="M5.5 8.5h1M17.5 15.5h1" stroke="#14532d" stroke-width="2" stroke-linecap="round" />
        </svg>
        <span id="hud-money-value">$150.00</span>
      </div>

      <button id="hud-store-toggle" type="button" aria-label="Abrir o cerrar tienda">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 9l1.5-5h15L21 9" />
          <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M5 12v7h14v-7" />
        </svg>
        <span id="hud-store-toggle-label">Cerrado</span>
      </button>

      <button id="hud-gift-btn" class="hud-top-icon-btn is-ready" type="button" aria-label="Recompensa diaria" title="Recompensa diaria (+$25.00)">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="10" width="16" height="10" rx="2" fill="#fee2e2" stroke="#7f1d1d" stroke-width="1.8" />
          <rect x="3" y="7" width="18" height="4" rx="1.2" fill="#fde047" stroke="#7f1d1d" stroke-width="1.8" />
          <path d="M12 7v13" stroke="#dc2626" stroke-width="2.6" />
          <path d="M12 7c-2-2.8-5-2.2-4.2 0 .6 1.6 4.2 0 4.2 0zm0 0c2-2.8 5-2.2 4.2 0-.6 1.6-4.2 0-4.2 0z" fill="#fde047" stroke="#7f1d1d" stroke-width="1.4" />
        </svg>
        <span id="hud-gift-badge" class="hud-btn-badge">+$25</span>
      </button>

      <button id="hud-tasks-btn" class="hud-top-icon-btn" type="button" aria-label="Tareas diarias" title="Tareas diarias">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="5" y="4" width="14" height="17" rx="2.5" fill="#ffffff" stroke="#3b0764" stroke-width="1.8" />
          <rect x="8.5" y="2" width="7" height="3.5" rx="1" fill="#fde047" stroke="#3b0764" stroke-width="1.5" />
          <path d="M8.5 10h7M8.5 14h7M8.5 18h4.5" stroke="#6d28d9" stroke-width="2" stroke-linecap="round" />
        </svg>
        <span id="hud-tasks-badge" class="hud-btn-badge">0/3</span>
      </button>
    </div>

    <div id="hud-left-rail" aria-label="Accesos rápidos">
      <button class="hud-rail-btn" type="button" data-tab="tablet" aria-label="Abrir Tablet" title="Tablet de gestión">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
          <line x1="12" y1="18" x2="12.01" y2="18" stroke-width="2.5" />
        </svg>
      </button>

      <button class="hud-rail-btn" type="button" data-tab="shop" aria-label="Abrir Tienda de Suministros" title="Suministros">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="9" cy="20" r="1.5" />
          <circle cx="18" cy="20" r="1.5" />
          <path d="M2.5 4h2.8l2.2 10.5h10.8l2-7.5H6.2" />
        </svg>
      </button>

      <button class="hud-rail-btn" type="button" data-tab="licenses" aria-label="Abrir Licencias y Mejoras" title="Licencias">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 9l1.5-5h15L21 9" />
          <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M5 12v8h14v-8" />
        </svg>
      </button>

      <button class="hud-rail-btn" type="button" data-tab="finance" aria-label="Abrir Finanzas y Precios" title="Precios y Finanzas">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 4h8l-1.8 3.2h-4.4L8 4z" />
          <path d="M7 9.5C5 11.8 4.5 14.8 5.2 17.5A4.5 4.5 0 0 0 9.6 21h4.8a4.5 4.5 0 0 0 4.4-3.5c.7-2.7.2-5.7-1.8-8L14.5 7.2h-5L7 9.5z" />
          <path d="M12 11.5v6M10.3 13.3c0-.9.8-1.4 1.7-1.4s1.7.5 1.7 1.3c0 1.4-3.4 1-3.4 2.4 0 .8.8 1.3 1.7 1.3s1.7-.5 1.7-1.3" />
        </svg>
      </button>
    </div>

    <div id="hud-version">v15.4</div>
    <div id="hud-toasts" aria-live="polite"></div>

    <div id="hud-tasks-popover" role="dialog" aria-label="Tareas diarias">
      <div class="hud-tasks-header">
        <h3>Tareas Diarias</h3>
        <button id="hud-tasks-close" class="hud-tasks-close" type="button" aria-label="Cerrar tareas">✕</button>
      </div>
      <div id="hud-tasks-list" class="hud-tasks-list"></div>
    </div>
  `;
}

function renderSystemMenuContent() {
  if (!systemModalRoot) return;
  const muted = isSoundMuted();

  systemModalRoot.innerHTML = `
    <div class="system-menu-card" role="dialog" aria-modal="true" aria-labelledby="system-menu-title">
      <div class="system-menu-header">
        <h2 id="system-menu-title">Opciones de Partida</h2>
        <button id="sys-close-btn" type="button" aria-label="Cerrar opciones">✕</button>
      </div>

      <div class="system-menu-body">
        <div class="system-menu-actions">
          <button id="sys-save-btn" type="button" class="sys-action-btn sys-action-btn--save">
            <span>Guardar partida ahora</span>
            <span id="sys-save-status" class="sys-badge">Día ${GameState.day}</span>
          </button>

          <button id="sys-sound-btn" type="button" class="sys-action-btn ${muted ? 'sys-action-btn--muted' : 'sys-action-btn--sound'}">
            <span>Efectos de audio</span>
            <span class="sys-badge">${muted ? 'Sonido: OFF' : 'Sonido: ON'}</span>
          </button>
        </div>

        <div class="system-controls-box">
          <h3>Controles rápidos</h3>
          <div class="system-controls-grid">
            <div class="sys-ctrl-col">
              <div class="sys-ctrl-heading">Teclado y Ratón</div>
              <div><strong>WASD</strong> · Caminar</div>
              <div><strong>Arrastrar</strong> · Girar cámara</div>
              <div><strong>E</strong> · Interactuar / Colocar</div>
              <div><strong>V / R / M</strong> · Vista / Rotar / Mover</div>
            </div>
            <div class="sys-ctrl-col">
              <div class="sys-ctrl-heading">Móvil / Táctil</div>
              <div><strong>Joystick</strong> · Desplazarse</div>
              <div><strong>Deslizar derecha</strong> · Cámara</div>
              <div><strong>Botón Mano</strong> · Interactuar</div>
              <div><strong>Iconos izq.</strong> · Tablet y Finanzas</div>
            </div>
          </div>
        </div>

        <div class="system-reset-zone">
          ${
            resetConfirmArmed
              ? `<div class="system-reset-confirm">
                  <p>¿Seguro que quieres borrar todo tu progreso, dinero, muebles y licencias?</p>
                  <div class="system-reset-confirm-btns">
                    <button id="sys-reset-cancel-btn" type="button" class="sys-confirm-cancel">Cancelar</button>
                    <button id="sys-reset-confirm-btn" type="button" class="sys-confirm-danger">Sí, reiniciar todo</button>
                  </div>
                </div>`
              : `<button id="sys-reset-btn" type="button" class="sys-action-btn sys-action-btn--danger">
                  <span>Reiniciar partida (Borrar progreso)</span>
                </button>`
          }
        </div>
      </div>
    </div>
  `;

  systemModalRoot.querySelector('#sys-close-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeSystemMenu();
  });

  systemModalRoot.querySelector('#sys-save-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (typeof hudCallbacks.onSaveGame === 'function') {
      hudCallbacks.onSaveGame();
    } else {
      saveGame();
    }
    const statusEl = systemModalRoot?.querySelector('#sys-save-status');
    if (statusEl) {
      statusEl.textContent = 'Guardado ✓';
    }
    showToast('¡Partida guardada!', 'success');
  });

  systemModalRoot.querySelector('#sys-sound-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const nowMuted = toggleSoundMuted();
    showToast(nowMuted ? 'Audio silenciado' : 'Audio activado', 'info');
    renderSystemMenuContent();
  });

  systemModalRoot.querySelector('#sys-reset-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    resetConfirmArmed = true;
    renderSystemMenuContent();
  });

  systemModalRoot.querySelector('#sys-reset-cancel-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    resetConfirmArmed = false;
    renderSystemMenuContent();
  });

  systemModalRoot.querySelector('#sys-reset-confirm-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    resetConfirmArmed = false;
    closeSystemMenu();
    if (typeof hudCallbacks.onHardReset === 'function') {
      hudCallbacks.onHardReset();
    } else {
      hardResetGame();
    }
  });
}

export function openSystemMenu() {
  if (!systemModalRoot) return;
  resetConfirmArmed = false;
  systemMenuOpen = true;
  renderSystemMenuContent();
  systemModalRoot.classList.add('is-open');
  document.body.dataset.systemMenuOpen = 'true';
  document.body.dataset.modalOpen = 'true';
}

export function closeSystemMenu() {
  if (!systemModalRoot) return;
  resetConfirmArmed = false;
  systemMenuOpen = false;
  systemModalRoot.classList.remove('is-open');
  document.body.dataset.systemMenuOpen = 'false';
  if (
    document.body.dataset.checkoutOpen !== 'true' &&
    document.body.dataset.daySummaryOpen !== 'true'
  ) {
    document.body.dataset.modalOpen = 'false';
  }
}

function renderTasksPopover(state) {
  const listEl = document.getElementById('hud-tasks-list');
  if (!listEl) return;

  listEl.innerHTML = '';
  state.tasks.forEach((task) => {
    const item = document.createElement('div');
    item.className = 'hud-task-item';

    const info = document.createElement('div');
    info.className = 'hud-task-info';

    const title = document.createElement('div');
    title.className = 'hud-task-title';
    title.textContent = task.title;

    const meta = document.createElement('div');
    meta.className = 'hud-task-meta';
    meta.textContent = `Progreso: ${task.progress}/${task.target} · +$${task.rewardMoney.toFixed(0)} · +${task.rewardXP} XP`;

    info.appendChild(title);
    info.appendChild(meta);

    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'hud-task-claim';
    if (task.claimed) {
      action.textContent = 'Reclamada';
      action.disabled = true;
    } else if (task.completed) {
      action.textContent = 'Reclamar';
      action.addEventListener('click', () => {
        const reward = claimTaskReward(task.id);
        if (reward) {
          showToast(`¡Tarea completada! +$${reward.money.toFixed(2)} y +${reward.xp} XP`, 'success');
        }
      });
    } else {
      action.textContent = `${task.progress}/${task.target}`;
      action.disabled = true;
    }

    item.appendChild(info);
    item.appendChild(action);
    listEl.appendChild(item);
  });
}

function updateGiftButtonVisuals(state) {
  const giftBtn = document.getElementById('hud-gift-btn');
  const giftBadge = document.getElementById('hud-gift-badge');
  if (!giftBtn || !giftBadge) return;

  const elapsed = Date.now() - (state.lastGiftClaimAt || 0);
  const ready = !state.lastGiftClaimAt || elapsed >= GIFT_COOLDOWN_MS;
  giftBtn.classList.toggle('is-ready', ready);
  giftBtn.classList.toggle('is-cooldown', !ready);
  giftBadge.textContent = ready ? '+$25' : formatCooldown(GIFT_COOLDOWN_MS - elapsed);
}

function syncHUDFromState(state) {
  const dayText = document.getElementById('hud-day-text');
  const timeText = document.getElementById('hud-time-text');
  const endDayBtn = document.getElementById('hud-end-day-btn');
  const levelText = document.getElementById('hud-level-text');
  const xpFill = document.getElementById('hud-xp-fill');
  const moneyValue = document.getElementById('hud-money-value');
  const storeToggleBtn = document.getElementById('hud-store-toggle');
  const storeToggleLabel = document.getElementById('hud-store-toggle-label');
  const tasksBadge = document.getElementById('hud-tasks-badge');
  const versionEl = document.getElementById('hud-version');

  if (dayText) dayText.textContent = `El ${state.day} día`;
  if (timeText) timeText.textContent = formatGameTime(state.timeMinutes);
  if (endDayBtn) {
    const canFinishEarly =
      !state.dayEnded && Number(state.timeMinutes) >= DAY_EARLY_CLOSE_MINUTES;
    endDayBtn.classList.toggle('is-visible', canFinishEarly);
  }
  if (levelText) levelText.textContent = `Nivel de tienda: ${state.storeLevel}`;
  if (xpFill) {
    const pct = Math.max(0, Math.min(100, (state.storeXP / Math.max(1, state.xpToNextLevel)) * 100));
    xpFill.style.width = `${pct.toFixed(1)}%`;
  }
  if (moneyValue) moneyValue.textContent = formatMoney(state.money);

  if (storeToggleBtn && storeToggleLabel) {
    storeToggleBtn.classList.toggle('is-open', Boolean(state.isOpen));
    storeToggleLabel.textContent = state.isOpen ? 'Abierto' : 'Cerrado';
  }
  document.body.dataset.storeOpen = state.isOpen ? 'true' : 'false';

  if (tasksBadge) {
    const doneCount = state.tasks.filter((t) => t.completed).length;
    tasksBadge.textContent = `${doneCount}/${state.tasks.length}`;
  }
  if (versionEl) {
    versionEl.textContent = state.version || 'v15.4';
  }

  updateGiftButtonVisuals(state);
  renderTasksPopover(state);
}

export function initHUD(callbacks = {}) {
  hudCallbacks = callbacks || {};
  const hudLayer = document.getElementById('hud-layer');
  const modalLayer = document.getElementById('modal-layer');
  if (!hudLayer) return () => {};

  if (unsubscribeFn) {
    unsubscribeFn();
    unsubscribeFn = null;
  }
  window.clearInterval(giftCooldownTimer);

  hudLayer.innerHTML = buildHUDMarkup();
  hudRoot = hudLayer;
  toastsContainer = document.getElementById('hud-toasts');

  const existingSys = document.getElementById('system-menu-modal');
  if (existingSys) existingSys.remove();
  if (modalLayer) {
    systemModalRoot = document.createElement('div');
    systemModalRoot.id = 'system-menu-modal';
    modalLayer.appendChild(systemModalRoot);
    systemModalRoot.addEventListener('click', (e) => {
      if (e.target === systemModalRoot) {
        closeSystemMenu();
      }
    });
  }
  systemMenuOpen = false;
  document.body.dataset.systemMenuOpen = 'false';

  const systemBtn = document.getElementById('hud-system-btn');
  const endDayBtn = document.getElementById('hud-end-day-btn');
  const storeToggleBtn = document.getElementById('hud-store-toggle');
  const giftBtn = document.getElementById('hud-gift-btn');
  const tasksBtn = document.getElementById('hud-tasks-btn');
  const tasksPopover = document.getElementById('hud-tasks-popover');
  const tasksClose = document.getElementById('hud-tasks-close');

  systemBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (systemMenuOpen) closeSystemMenu();
    else openSystemMenu();
    systemBtn.blur();
  });

  endDayBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (typeof hudCallbacks.onFinishDayEarly === 'function') {
      hudCallbacks.onFinishDayEarly();
    } else {
      finishDayEarly();
    }
    endDayBtn.blur();
  });

  storeToggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const nextOpen = toggleStoreOpen();
    if (typeof hudCallbacks.onStoreToggle === 'function') {
      hudCallbacks.onStoreToggle(nextOpen);
    }
    showToast(
      nextOpen ? 'Tienda abierta al público' : 'Tienda cerrada',
      nextOpen ? 'success' : 'info',
    );
    storeToggleBtn.blur();
  });

  giftBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const res = claimGiftReward();
    if (res.ok) {
      showToast(`¡Recompensa diaria +$${res.amount.toFixed(2)}!`, 'money');
    } else {
      showToast(`Regalo disponible en ${formatCooldown(res.remainingMs)}`, 'warning');
    }
    giftBtn.blur();
  });

  tasksBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    tasksPopover?.classList.toggle('is-open');
    tasksBtn.blur();
  });

  tasksClose?.addEventListener('click', (e) => {
    e.stopPropagation();
    tasksPopover?.classList.remove('is-open');
  });

  const railBtns = hudLayer.querySelectorAll('.hud-rail-btn');
  railBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const tab = btn.dataset.tab || 'tablet';
      window.dispatchEvent(
        new CustomEvent('hud:open-menu', {
          detail: { tab },
        }),
      );
      if (typeof hudCallbacks.onOpenMenu === 'function') {
        hudCallbacks.onOpenMenu(tab);
      }
      btn.blur();
    });
  });

  const onOutsideClick = (e) => {
    if (
      tasksPopover?.classList.contains('is-open') &&
      !tasksPopover.contains(e.target) &&
      e.target !== tasksBtn &&
      !tasksBtn?.contains(e.target)
    ) {
      tasksPopover.classList.remove('is-open');
    }
  };
  document.addEventListener('pointerdown', onOutsideClick);

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && systemMenuOpen) {
      closeSystemMenu();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  unsubscribeFn = subscribeState(syncHUDFromState);
  syncHUDFromState(GameState);

  giftCooldownTimer = window.setInterval(() => {
    updateGiftButtonVisuals(GameState);
  }, 1000);

  return () => {
    if (unsubscribeFn) {
      unsubscribeFn();
      unsubscribeFn = null;
    }
    window.clearInterval(giftCooldownTimer);
    document.removeEventListener('pointerdown', onOutsideClick);
    window.removeEventListener('keydown', onKeyDown);
    if (systemModalRoot && systemModalRoot.parentNode) {
      systemModalRoot.parentNode.removeChild(systemModalRoot);
    }
    systemModalRoot = null;
    systemMenuOpen = false;
    document.body.dataset.systemMenuOpen = 'false';
    if (hudRoot) {
      hudRoot.innerHTML = '';
    }
  };
}
