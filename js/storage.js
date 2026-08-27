'use strict';

/* ===========================================================
   状態の永続化(localStorage)
   =========================================================== */

const STORAGE_KEY = 'fxlearn_state_v1';

function defaultState() {
  return {
    xp: 0,
    bestStreak: 0,
    stageResults: {},     // { stageId: { cleared: bool, bestScore: number, total: number } }
    balance: TRADING_CONFIG.initialBalance,
    positions: [],         // 保有ポジション
    tradeHistory: [],      // 決済済み履歴
    playerName: 'あなた',
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return Object.assign(defaultState(), parsed);
  } catch (e) {
    console.warn('状態の読み込みに失敗したため初期化します', e);
    return defaultState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('状態の保存に失敗しました', e);
  }
}

// アプリ全体で共有する状態(シングルトン)
const AppState = loadState();

function persist() {
  saveState(AppState);
}
