import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GameState,
  initState,
  resetGame,
  addMoney,
  spendMoney,
  addStoreXP,
  toggleStoreOpen,
  updateProductPrice,
  recordShelfRestock,
  claimGiftReward,
  advanceGameTime,
  formatGameTime,
  formatMoney,
} from './state.js';

test('initState initializes Roblox store defaults and 6 makeup products', () => {
  const state = resetGame();
  assert.equal(state.day, 1);
  assert.equal(state.timeMinutes, 510);
  assert.equal(formatGameTime(state.timeMinutes), '08:30');
  assert.equal(state.money, 150);
  assert.equal(formatMoney(state.money), '$150.00');
  assert.equal(state.storeLevel, 1);
  assert.equal(state.storeXP, 20);
  assert.equal(state.xpToNextLevel, 100);
  assert.equal(state.isOpen, false);
  assert.equal(state.cleanliness, 100);
  assert.equal(state.version, 'v15.4');
  assert.equal(Object.keys(state.products).length, 22);
  const unlockedStarter = Object.values(state.products).filter((p: { unlocked?: boolean }) => p.unlocked !== false);
  assert.equal(unlockedStarter.length, 6);
  assert.equal(state.products.blush.sellPrice, 4.5);
  assert.equal(state.tasks.length, 3);
});

test('addMoney and spendMoney preserve currency precision and prevent negative balance', () => {
  resetGame();
  addMoney(14.48);
  assert.equal(GameState.money, 164.48);

  const denied = spendMoney(500);
  assert.equal(denied, false);
  assert.equal(GameState.money, 164.48);

  const paid = spendMoney(14.48, 'supply');
  assert.equal(paid, true);
  assert.equal(GameState.money, 150);
  assert.equal(GameState.dailyStats.supplyCosts, 14.48);
});

test('addStoreXP levels up store and scales xpToNextLevel', () => {
  resetGame();
  addStoreXP(90); // 20 + 90 = 110 >= 100 -> Level 2, 10 XP
  assert.equal(GameState.storeLevel, 2);
  assert.equal(GameState.storeXP, 10);
  assert.equal(GameState.xpToNextLevel, 135);
  assert.equal(GameState.dailyStats.storePoints, 90);
});

test('toggleStoreOpen and recordShelfRestock advance daily tasks', () => {
  initState();
  resetGame();
  assert.equal(toggleStoreOpen(), true);
  assert.equal(GameState.isOpen, true);
  assert.equal(GameState.tasks[0].completed, true);

  recordShelfRestock('blush', 8);
  assert.equal(GameState.products.blush.shelfStock, 8);
  assert.equal(GameState.tasks[1].completed, true);
});

test('updateProductPrice and claimGiftReward enforce constraints and cooldown', () => {
  resetGame();
  const updated = updateProductPrice('eyeliner', 6.25);
  assert.equal(updated, 6.25);
  assert.equal(GameState.products.eyeliner.sellPrice, 6.25);
  assert.equal(updateProductPrice('eyeliner', 0), null);

  const first = claimGiftReward(100000);
  assert.equal(first.ok, true);
  assert.equal(GameState.money, 175);

  const second = claimGiftReward(120000);
  assert.equal(second.ok, false);
  assert.ok(second.remainingMs > 0);
});

test('advanceGameTime advances 1.5 game minutes per second and stops cleanly at 21:00', () => {
  resetGame();
  // Advance 10 real seconds in 0.25s steps -> +15 game minutes (08:30 -> 08:45)
  for (let i = 0; i < 40; i++) {
    advanceGameTime(0.25);
  }
  assert.equal(formatGameTime(GameState.timeMinutes), '08:45');
  assert.equal(GameState.dayEnded, false);

  // Advance until 21:00 (1260)
  let ended = false;
  for (let i = 0; i < 2500; i++) {
    if (advanceGameTime(0.25)) {
      ended = true;
      break;
    }
  }
  assert.equal(ended, true);
  assert.equal(GameState.timeMinutes, 1260);
  assert.equal(formatGameTime(GameState.timeMinutes), '21:00');
  assert.equal(GameState.dayEnded, true);
});
