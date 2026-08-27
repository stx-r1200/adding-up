'use strict';

/* ===========================================================
   ゲーミフィケーション(XP・称号・連続正解ボーナス)
   =========================================================== */

function getCurrentLevel(xp) {
  let current = LEVEL_TITLES[0];
  for (const lvl of LEVEL_TITLES) {
    if (xp >= lvl.min) current = lvl;
  }
  return current;
}

function getNextLevel(xp) {
  return LEVEL_TITLES.find((lvl) => lvl.min > xp) || null;
}

function levelProgress(xp) {
  const current = getCurrentLevel(xp);
  const next = getNextLevel(xp);
  if (!next) return { current, next: null, ratio: 1, remaining: 0 };
  const ratio = (xp - current.min) / (next.min - current.min);
  return { current, next, ratio: Math.max(0, Math.min(1, ratio)), remaining: next.min - xp };
}

// XPを加算し、レベルアップが発生したかどうかを返す
function addXp(amount) {
  const before = getCurrentLevel(AppState.xp);
  AppState.xp = Math.max(0, AppState.xp + amount);
  const after = getCurrentLevel(AppState.xp);
  persist();
  return { leveledUp: after.title !== before.title, before, after, amount };
}

function updateBestStreak(streak) {
  if (streak > AppState.bestStreak) {
    AppState.bestStreak = streak;
    persist();
  }
}
