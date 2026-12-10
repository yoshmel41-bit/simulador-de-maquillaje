import {
  GameState,
  startNextDay,
  computeDailyProfit,
  isSoundMuted,
} from '../core/state.js';

let summaryRoot = null;
let summaryCallbacks = {};
let isOpen = false;
let summaryAudioCtx = null;

function playNewDayChord() {
  if (typeof window === 'undefined' || isSoundMuted()) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!summaryAudioCtx) {
      summaryAudioCtx = new AudioCtor();
    }
    if (summaryAudioCtx.state === 'suspended') {
      summaryAudioCtx.resume().catch(() => {});
    }
    const now = summaryAudioCtx.currentTime;
    // Acorde alegre ascendente (Do5 - Mi5 - Sol5 - Do6)
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.065;
      const osc = summaryAudioCtx.createOscillator();
      const gain = summaryAudioCtx.createGain();
      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
      osc.connect(gain);
      gain.connect(summaryAudioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  } catch {
    // Silencioso si el navegador bloquea AudioContext
  }
}

export function buildDailySummaryModel(state = GameState) {
  const stats = state?.dailyStats || {};
  const customers = Math.max(0, Math.floor(Number(stats.customers) || 0));
  const storePoints = Math.max(0, Math.floor(Number(stats.storePoints) || 0));
  const revenue = Number(stats.revenue) || 0;
  const supplyCosts = Number(stats.supplyCosts) || 0;
  const upgradeCosts = Number(stats.upgradeCosts) || 0;
  const totalProfit = computeDailyProfit(stats);
  const balance = Number(state?.money) || 0;
  const currentDay = Math.max(1, Math.floor(Number(state?.day) || 1));

  return {
    day: currentDay,
    nextDay: currentDay + 1,
    customers,
    storePoints,
    revenueText: revenue.toFixed(2),
    supplyCostsText: supplyCosts.toFixed(2),
    upgradeCostsText: upgradeCosts.toFixed(2),
    totalProfit,
    totalProfitText: totalProfit.toFixed(2),
    isProfitPositive: totalProfit >= 0,
    balanceText: balance.toFixed(2),
  };
}

function renderSummaryCard() {
  if (!summaryRoot) return;
  const m = buildDailySummaryModel(GameState);
  const profitClass = m.isProfitPositive ? 'summary-profit-pos' : 'summary-profit-neg';

  summaryRoot.innerHTML = `
    <div class="daily-summary-card" role="dialog" aria-modal="true" aria-labelledby="daily-summary-heading">
      <div class="summary-header">
        <h2 id="daily-summary-heading" class="summary-outlined-text summary-main-title">Estadísticas diarias</h2>
        <div class="summary-day-subtitle">Día ${m.day}</div>
      </div>

      <div class="summary-section">
        <h3 class="summary-title-blue">Clientes</h3>
        <div class="summary-outlined-text summary-stat-line">Total de clientes: ${m.customers}</div>
      </div>

      <div class="summary-section">
        <h3 class="summary-title-blue">Nivel de la tienda</h3>
        <div class="summary-outlined-text summary-stat-line">Punto de tienda: ${m.storePoints}</div>
      </div>

      <div class="summary-section summary-section--earnings">
        <h3 class="summary-title-blue">Ganancias diarias</h3>
        <div class="summary-outlined-text summary-stat-line">Ingresos: ${m.revenueText}</div>
        <div class="summary-outlined-text summary-stat-line">Costos de suministros: ${m.supplyCostsText}</div>
        <div class="summary-outlined-text summary-stat-line">Costos de mejora: ${m.upgradeCostsText}</div>
        <div class="summary-outlined-text summary-profit-line">
          Ganancia total: <span class="${profitClass}">${m.totalProfitText}</span>
        </div>
      </div>

      <div class="summary-section summary-section--footer">
        <div class="summary-outlined-text summary-balance-line">Saldo total: ${m.balanceText}</div>
        <button id="summary-next-day-btn" type="button" class="summary-next-day-btn">
          Comenzar día ${m.nextDay}
        </button>
      </div>
    </div>
  `;

  const nextBtn = summaryRoot.querySelector('#summary-next-day-btn');
  nextBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    playNewDayChord();
    const res = startNextDay();
    closeDailySummary();
    if (typeof summaryCallbacks.onStartNextDay === 'function') {
      summaryCallbacks.onStartNextDay(res);
    }
  });
}

export function isDailySummaryOpen() {
  return isOpen;
}

export function openDailySummary() {
  if (!summaryRoot) return;
  isOpen = true;
  renderSummaryCard();
  summaryRoot.classList.add('is-open');
  document.body.dataset.daySummaryOpen = 'true';
  document.body.dataset.modalOpen = 'true';
}

export function closeDailySummary() {
  if (!summaryRoot) return;
  isOpen = false;
  summaryRoot.classList.remove('is-open');
  document.body.dataset.daySummaryOpen = 'false';
  if (
    document.body.dataset.checkoutOpen !== 'true' &&
    document.body.dataset.systemMenuOpen !== 'true'
  ) {
    document.body.dataset.modalOpen = 'false';
  }
}

export function initDaySummary(callbacks = {}) {
  summaryCallbacks = callbacks || {};
  const modalLayer = document.getElementById('modal-layer');
  if (!modalLayer) return () => {};

  const existing = document.getElementById('daily-summary-modal');
  if (existing) {
    existing.remove();
  }

  summaryRoot = document.createElement('div');
  summaryRoot.id = 'daily-summary-modal';
  modalLayer.appendChild(summaryRoot);
  isOpen = false;
  document.body.dataset.daySummaryOpen = 'false';

  return () => {
    isOpen = false;
    document.body.dataset.daySummaryOpen = 'false';
    if (summaryRoot && summaryRoot.parentNode) {
      summaryRoot.parentNode.removeChild(summaryRoot);
    }
    summaryRoot = null;
  };
}
