'use strict';

/* ===========================================================
   アプリ本体: ナビゲーション・ホーム画面・トースト通知
   =========================================================== */

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

function renderHome(container) {
  container.innerHTML = '';

  const { current, next, ratio, remaining } = levelProgress(AppState.xp);

  const hero = document.createElement('div');
  hero.className = 'card home-hero';
  hero.innerHTML = `
    <div class="home-level">${current.badge}</div>
    <div>
      <h2>${current.title}</h2>
      <p class="muted">累計XP: ${AppState.xp} ${next ? `(次の称号「${next.title}」まであと ${remaining} XP)` : '(最高称号に到達しています！)'}</p>
      <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(ratio * 100)}%"></div></div>
    </div>
  `;
  container.appendChild(hero);

  const statsRow = document.createElement('div');
  statsRow.className = 'stats-row';
  const clearedStages = Object.values(AppState.stageResults).filter((r) => r.cleared).length;
  const stats = [
    { label: '最高連続正解数', value: `${AppState.bestStreak}問` },
    { label: 'クリア済みステージ', value: `${clearedStages} / ${QUIZ_STAGES.length}` },
    { label: 'デモ口座残高', value: `${Math.round(AppState.balance).toLocaleString()}円` },
    { label: '取引履歴件数', value: `${AppState.tradeHistory.length}件` },
  ];
  stats.forEach((s) => {
    const box = document.createElement('div');
    box.className = 'card stat-box';
    box.innerHTML = `<div class="stat-value">${s.value}</div><div class="muted">${s.label}</div>`;
    statsRow.appendChild(box);
  });
  container.appendChild(statsRow);

  const introCard = document.createElement('div');
  introCard.className = 'card';
  introCard.innerHTML = `
    <h3>このアプリについて</h3>
    <p>基礎用語からテクニカル分析まで段階別クイズで学び、学んだ知識をリアルタイム風のデモトレードで試せるFX学習アプリです。正解を積み重ねてXPを貯め、称号レベルアップを目指しましょう。</p>
  `;
  container.appendChild(introCard);

  const linkRow = document.createElement('div');
  linkRow.className = 'btn-row';
  const quizBtn = document.createElement('button');
  quizBtn.className = 'btn';
  quizBtn.textContent = 'クイズに挑戦する';
  quizBtn.addEventListener('click', () => switchView('quiz'));
  const simBtn = document.createElement('button');
  simBtn.className = 'btn btn-secondary';
  simBtn.textContent = 'デモトレードを試す';
  simBtn.addEventListener('click', () => switchView('sim'));
  linkRow.appendChild(quizBtn);
  linkRow.appendChild(simBtn);
  container.appendChild(linkRow);
}

const views = {
  home: { label: 'ホーム', render: renderHome },
  quiz: { label: 'クイズ', render: (c) => QuizModule.renderStageList(c) },
  sim: { label: 'デモトレード', render: (c) => SimModule.render(c) },
  ranking: { label: 'ランキング', render: (c) => RankingModule.render(c) },
};

let currentView = 'home';

function switchView(viewId) {
  currentView = viewId;
  SimModule.stop();

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewId);
  });

  const container = document.getElementById('view-container');
  views[viewId].render(container);
}

function initNav() {
  const nav = document.getElementById('nav');
  Object.entries(views).forEach(([id, view]) => {
    const btn = document.createElement('button');
    btn.className = 'nav-btn' + (id === currentView ? ' active' : '');
    btn.dataset.view = id;
    btn.textContent = view.label;
    btn.addEventListener('click', () => switchView(id));
    nav.appendChild(btn);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  switchView('home');
});
