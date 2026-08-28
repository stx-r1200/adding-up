'use strict';

const screens = {
  home: document.getElementById('screen-home'),
  quiz: document.getElementById('screen-quiz'),
  dashboard: document.getElementById('screen-dashboard'),
};

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.add('hidden'));
  screens[name].classList.remove('hidden');
  if (name === 'dashboard') renderDashboard(document.getElementById('dashboard-content'));
}

document.getElementById('nav-home').addEventListener('click', () => showScreen('home'));
document.getElementById('nav-dashboard').addEventListener('click', () => showScreen('dashboard'));

// --- populate era select -----------------------------------------------
const eraSelect = document.getElementById('era-select');
ERAS.forEach((era) => {
  const opt = document.createElement('option');
  opt.value = era.id;
  opt.textContent = era.label;
  eraSelect.appendChild(opt);
});

document.getElementById('survival-best').textContent = getSurvivalBest().toLocaleString();

// --- chart instance -------------------------------------------------------
const chart = new CandleChart(
  document.getElementById('price-canvas'),
  document.getElementById('rsi-canvas'),
  document.getElementById('macd-canvas')
);

['sma20', 'sma200', 'boll', 'rsi', 'macd'].forEach((key) => {
  document.getElementById('ind-' + key).addEventListener('change', (e) => {
    chart.setIndicator(key, e.target.checked);
  });
});
window.addEventListener('resize', () => chart.render(chart.candles, chart.decisionIndex));

// --- quiz state -------------------------------------------------------
const quizState = {
  mode: 'practice', // 'practice' | 'era' | 'survival' | 'daily'
  eraId: null,
  payload: null,
  answered: false,
  correctCount: 0,
  totalCount: 0,
  streak: 0,
  capital: 1000000,
  wager: 0,
  dailyDateStr: null,
};

const els = {
  modeLabel: document.getElementById('quiz-mode-label'),
  score: document.getElementById('quiz-score'),
  streak: document.getElementById('quiz-streak'),
  capital: document.getElementById('quiz-capital'),
  resultPanel: document.getElementById('result-panel'),
  btnUp: document.getElementById('btn-up'),
  btnDown: document.getElementById('btn-down'),
  btnNext: document.getElementById('btn-next'),
  btnBackHome: document.getElementById('btn-back-home'),
};

const MODE_LABELS = { practice: '練習', era: '年代別', survival: 'サバイバル', daily: 'デイリー' };

function selectedHorizon() {
  return Number(document.querySelector('input[name="horizon"]:checked').value);
}

function updateHeaderUI() {
  els.modeLabel.textContent = MODE_LABELS[quizState.mode];
  els.score.textContent = `スコア: ${quizState.correctCount}/${quizState.totalCount}`;
  els.streak.classList.toggle('hidden', quizState.mode !== 'era' && quizState.mode !== 'practice');
  els.streak.textContent = `連勝: ${quizState.streak}`;
  els.capital.classList.toggle('hidden', quizState.mode !== 'survival');
  els.capital.textContent = `資金: ${Math.max(0, Math.round(quizState.capital)).toLocaleString()}円`;
}

function loadNewQuiz() {
  quizState.answered = false;
  els.resultPanel.classList.add('hidden');
  els.resultPanel.innerHTML = '';
  els.btnNext.classList.add('hidden');
  els.btnBackHome.classList.add('hidden');
  els.btnUp.disabled = false;
  els.btnDown.disabled = false;

  const opts = { seed: newRandomSeed(), contextLen: 100, maxHorizon: 20 };
  if (quizState.mode === 'era') opts.eraId = quizState.eraId;
  if (quizState.mode === 'daily') {
    const d = todaySeed();
    opts.seed = d.seed;
    quizState.dailyDateStr = d.dateStr;
  }
  quizState.payload = buildQuizPayload(opts);
  chart.render(quizState.payload.context, null, quizState.payload.lead);
  updateHeaderUI();
}

function revealAndScore(direction) {
  if (quizState.answered) return;
  quizState.answered = true;
  els.btnUp.disabled = true;
  els.btnDown.disabled = true;

  const horizon = selectedHorizon();
  const payload = quizState.payload;
  const scored = scoreAnswer(payload, direction, horizon);

  let i = 0;
  const contextLen = payload.context.length;
  const timer = setInterval(() => {
    i++;
    const visible = payload.context.concat(payload.future.slice(0, i));
    chart.render(visible, contextLen, payload.lead);
    if (i >= horizon) {
      clearInterval(timer);
      finishRound(direction, horizon, scored);
    }
  }, 140);
}

function finishRound(direction, horizon, scored) {
  quizState.totalCount++;
  if (scored.correct) {
    quizState.correctCount++;
    quizState.streak++;
  } else {
    quizState.streak = 0;
  }

  appendHistory({
    ts: Date.now(),
    mode: quizState.mode,
    eraId: quizState.payload.meta.eraId,
    regime: quizState.payload.meta.regime,
    horizon,
    direction,
    correct: scored.correct,
    pnlPct: scored.pnlPct,
  });

  els.resultPanel.classList.remove('hidden');
  els.resultPanel.classList.toggle('correct', scored.correct);
  els.resultPanel.classList.toggle('incorrect', !scored.correct);
  let extra = '';

  if (quizState.mode === 'survival') {
    if (scored.correct) {
      quizState.capital += quizState.wager * 0.85;
    } else {
      quizState.capital -= quizState.wager;
    }
    if (quizState.capital <= 0) {
      quizState.capital = 0;
      setSurvivalBestIfHigher(0);
      extra = `<p><strong>資金が尽きました。ゲームオーバー。</strong></p>`;
      els.btnBackHome.classList.remove('hidden');
    } else {
      setSurvivalBestIfHigher(quizState.capital);
    }
    document.getElementById('survival-best').textContent = getSurvivalBest().toLocaleString();
  }

  if (quizState.mode === 'daily') {
    setDailyRecord(quizState.dailyDateStr, { correct: scored.correct, pnlPct: scored.pnlPct, horizon, direction });
    els.btnBackHome.classList.remove('hidden');
  }

  els.resultPanel.innerHTML = `
    <div class="result-title ${scored.correct ? 'correct' : 'incorrect'}">${scored.correct ? '正解！' : '不正解...'}</div>
    <div>判断時レート: ${scored.decisionPrice.toFixed(3)} → ${horizon}本後: ${scored.targetPrice.toFixed(3)}</div>
    <div>実際の方向: ${scored.actualDirection} / 損益: ${scored.pnlPct >= 0 ? '+' : ''}${scored.pnlPct.toFixed(2)}%</div>
    ${extra}
  `;
  updateHeaderUI();

  if (quizState.mode === 'survival' && quizState.capital > 0) {
    els.btnNext.classList.remove('hidden');
  } else if (quizState.mode !== 'survival' && quizState.mode !== 'daily') {
    els.btnNext.classList.remove('hidden');
  }
}

els.btnUp.addEventListener('click', () => revealAndScore('UP'));
els.btnDown.addEventListener('click', () => revealAndScore('DOWN'));
els.btnNext.addEventListener('click', () => {
  if (quizState.mode === 'survival') {
    quizState.wager = Math.round(quizState.capital * 0.1);
  }
  loadNewQuiz();
});
els.btnBackHome.addEventListener('click', () => showScreen('home'));

function startMode(mode, eraId) {
  quizState.mode = mode;
  quizState.eraId = eraId || null;
  quizState.correctCount = 0;
  quizState.totalCount = 0;
  quizState.streak = 0;
  if (mode === 'survival') {
    quizState.capital = 1000000;
    quizState.wager = Math.round(quizState.capital * 0.1);
  }
  showScreen('quiz');

  if (mode === 'daily') {
    const d = todaySeed();
    const existing = getDailyRecord(d.dateStr);
    if (existing) {
      els.resultPanel.classList.remove('hidden');
      els.resultPanel.classList.toggle('correct', existing.correct);
      els.resultPanel.classList.toggle('incorrect', !existing.correct);
      els.resultPanel.innerHTML = `
        <div class="result-title ${existing.correct ? 'correct' : 'incorrect'}">本日は挑戦済みです</div>
        <div>結果: ${existing.correct ? '正解' : '不正解'} (${existing.horizon}本後 / ${existing.direction}) 損益 ${existing.pnlPct >= 0 ? '+' : ''}${existing.pnlPct.toFixed(2)}%</div>
        <p>また明日挑戦してください。</p>
      `;
      els.btnUp.disabled = true;
      els.btnDown.disabled = true;
      els.btnBackHome.classList.remove('hidden');
      chart.render([], null);
      updateHeaderUI();
      return;
    }
  }
  loadNewQuiz();
}

document.getElementById('start-daily').addEventListener('click', () => startMode('daily'));
document.getElementById('start-era').addEventListener('click', () => startMode('era', eraSelect.value));
document.getElementById('start-survival').addEventListener('click', () => startMode('survival'));
document.getElementById('start-practice').addEventListener('click', () => startMode('practice'));

showScreen('home');
