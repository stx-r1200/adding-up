'use strict';

const REGIME_LABELS = {
  trend_up: 'トレンド(上昇)',
  trend_down: 'トレンド(下降)',
  range: 'レンジ',
  crisis: '急変動',
};

function computeStats(history) {
  const total = history.length;
  const wins = history.filter((h) => h.correct).length;
  const winRate = total ? (wins / total) * 100 : 0;

  const grossProfit = history.filter((h) => h.pnlPct > 0).reduce((s, h) => s + h.pnlPct, 0);
  const grossLossAbs = Math.abs(history.filter((h) => h.pnlPct < 0).reduce((s, h) => s + h.pnlPct, 0));
  const profitFactor = grossLossAbs > 0 ? grossProfit / grossLossAbs : total ? Infinity : 0;

  const byRegime = {};
  for (const h of history) {
    const key = h.regime || 'unknown';
    byRegime[key] = byRegime[key] || { total: 0, wins: 0 };
    byRegime[key].total++;
    if (h.correct) byRegime[key].wins++;
  }

  let bestStreak = 0, curStreak = 0;
  for (const h of history) {
    curStreak = h.correct ? curStreak + 1 : 0;
    bestStreak = Math.max(bestStreak, curStreak);
  }

  return { total, wins, winRate, profitFactor, byRegime, bestStreak };
}

function renderDashboard(container) {
  const history = loadHistory();
  const stats = computeStats(history);

  const fmtPF = Number.isFinite(stats.profitFactor) ? stats.profitFactor.toFixed(2) : '∞';

  let regimeRows = Object.keys(stats.byRegime)
    .map((key) => {
      const r = stats.byRegime[key];
      const wr = r.total ? ((r.wins / r.total) * 100).toFixed(1) : '0.0';
      return `<tr><td>${REGIME_LABELS[key] || key}</td><td>${r.total}</td><td>${wr}%</td></tr>`;
    })
    .join('');
  if (!regimeRows) regimeRows = `<tr><td colspan="3" class="muted">まだプレイ記録がありません</td></tr>`;

  container.innerHTML = `
    <div class="stat-grid">
      <div class="stat-card"><div class="stat-value">${stats.total}</div><div class="stat-label">プレイ回数</div></div>
      <div class="stat-card"><div class="stat-value">${stats.winRate.toFixed(1)}%</div><div class="stat-label">勝率</div></div>
      <div class="stat-card"><div class="stat-value">${fmtPF}</div><div class="stat-label">プロフィットファクター</div></div>
      <div class="stat-card"><div class="stat-value">${stats.bestStreak}</div><div class="stat-label">最大連勝</div></div>
    </div>
    <h3>相場パターン別 成績</h3>
    <table class="stat-table">
      <thead><tr><th>パターン</th><th>回数</th><th>勝率</th></tr></thead>
      <tbody>${regimeRows}</tbody>
    </table>
  `;
}
