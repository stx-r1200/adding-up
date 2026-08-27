'use strict';

const STORAGE_KEYS = {
  history: 'usdjpy_quiz_history_v1',
  daily: 'usdjpy_quiz_daily_v1',
  survival: 'usdjpy_quiz_survival_best_v1',
};

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || '[]');
  } catch (e) {
    return [];
  }
}

function appendHistory(entry) {
  const hist = loadHistory();
  hist.push(entry);
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(hist));
}

function getDailyRecord(dateStr) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.daily) || '{}');
    return all[dateStr] || null;
  } catch (e) {
    return null;
  }
}

function setDailyRecord(dateStr, record) {
  let all = {};
  try {
    all = JSON.parse(localStorage.getItem(STORAGE_KEYS.daily) || '{}');
  } catch (e) {}
  all[dateStr] = record;
  localStorage.setItem(STORAGE_KEYS.daily, JSON.stringify(all));
}

function getSurvivalBest() {
  return Number(localStorage.getItem(STORAGE_KEYS.survival) || 0);
}

function setSurvivalBestIfHigher(value) {
  if (value > getSurvivalBest()) {
    localStorage.setItem(STORAGE_KEYS.survival, String(value));
  }
}
