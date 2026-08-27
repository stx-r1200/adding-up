'use strict';

/* ===========================================================
   デモトレード(バーチャルシミュレーション)
   =========================================================== */

const SimModule = (() => {
  let rates = {};           // symbol -> { mid, history: [] }
  let selectedSymbol = CURRENCY_PAIRS[0].symbol;
  let intervalId = null;
  let els = {};              // DOM要素キャッシュ
  let positionIdSeq = 1;

  function pairConfig(symbol) {
    return CURRENCY_PAIRS.find((p) => p.symbol === symbol);
  }

  function initRates() {
    CURRENCY_PAIRS.forEach((p) => {
      if (!rates[p.symbol]) {
        rates[p.symbol] = { mid: p.base, history: Array(40).fill(p.base) };
      }
    });
  }

  function tick() {
    CURRENCY_PAIRS.forEach((p) => {
      const r = rates[p.symbol];
      const randomStep = (Math.random() - 0.5) * 2 * p.volatility;
      const reversion = (p.base - r.mid) * 0.03;
      let next = r.mid + randomStep + reversion;
      next = Math.max(p.base * 0.9, Math.min(p.base * 1.1, next));
      r.mid = next;
      r.history.push(next);
      if (r.history.length > 60) r.history.shift();
    });
    checkMarginCall();
    renderPrices();
    renderChart();
    renderPositions();
    renderAccountSummary();
  }

  function bidAsk(symbol) {
    const p = pairConfig(symbol);
    const r = rates[symbol];
    const half = p.spread / 2;
    return { bid: r.mid - half, ask: r.mid + half };
  }

  function unrealizedPl(pos) {
    const { bid, ask } = bidAsk(pos.symbol);
    const closeRate = pos.direction === 'buy' ? bid : ask;
    const diff = pos.direction === 'buy' ? (closeRate - pos.entryRate) : (pos.entryRate - closeRate);
    return diff * pos.lots * TRADING_CONFIG.unitSize;
  }

  function marginUsed(pos) {
    return (pos.entryRate * pos.lots * TRADING_CONFIG.unitSize) / TRADING_CONFIG.leverage;
  }

  function totals() {
    let totalMargin = 0;
    let totalUnrealized = 0;
    AppState.positions.forEach((pos) => {
      totalMargin += marginUsed(pos);
      totalUnrealized += unrealizedPl(pos);
    });
    const equity = AppState.balance + totalUnrealized;
    const marginLevel = totalMargin > 0 ? (equity / totalMargin) * 100 : null;
    return { totalMargin, totalUnrealized, equity, marginLevel };
  }

  function checkMarginCall() {
    if (AppState.positions.length === 0) return;
    const { marginLevel } = totals();
    if (marginLevel !== null && marginLevel < TRADING_CONFIG.maintenanceMarginLevel) {
      const closedCount = AppState.positions.length;
      [...AppState.positions].forEach((pos) => closePosition(pos.id, true));
      showToast(`⚠️ 証拠金維持率が${TRADING_CONFIG.maintenanceMarginLevel}%を下回ったためロスカットが発生し、${closedCount}件のポジションが強制決済されました。`);
    }
  }

  function openPosition(symbol, direction, lots) {
    const { bid, ask } = bidAsk(symbol);
    const entryRate = direction === 'buy' ? ask : bid;
    const pos = {
      id: positionIdSeq++,
      symbol,
      direction,
      lots,
      entryRate,
      openedAt: Date.now(),
    };
    AppState.positions.push(pos);
    persist();
    renderPositions();
    renderAccountSummary();
    showToast(`${direction === 'buy' ? '買い' : '売り'}ポジションを${lots}ロット建てました (${symbol} @ ${entryRate.toFixed(3)})`);
  }

  function closePosition(id, isForced) {
    const idx = AppState.positions.findIndex((p) => p.id === id);
    if (idx === -1) return;
    const pos = AppState.positions[idx];
    const pl = unrealizedPl(pos);
    AppState.balance += pl;
    AppState.positions.splice(idx, 1);

    AppState.tradeHistory.unshift({
      symbol: pos.symbol,
      direction: pos.direction,
      lots: pos.lots,
      entryRate: pos.entryRate,
      closeRate: pos.direction === 'buy' ? bidAsk(pos.symbol).bid : bidAsk(pos.symbol).ask,
      pl,
      closedAt: Date.now(),
      forced: !!isForced,
    });
    if (AppState.tradeHistory.length > 30) AppState.tradeHistory.pop();

    let xpGain = XP_RULES.tradeCloseXp;
    if (pl > 0) xpGain += XP_RULES.profitableTradeBonusXp;
    const xpResult = addXp(xpGain);
    persist();

    if (!isForced) {
      showToast(`ポジションを決済しました。損益: ${pl >= 0 ? '+' : ''}${Math.round(pl)}円 (+${xpGain} XP)`);
    }
    if (xpResult.leveledUp) {
      showToast(`🎉 レベルアップ！「${xpResult.after.badge} ${xpResult.after.title}」になりました！`);
    }

    renderPositions();
    renderAccountSummary();
    renderHistory();
  }

  function renderPrices() {
    if (!els.priceBox) return;
    const { bid, ask } = bidAsk(selectedSymbol);
    els.bid.textContent = bid.toFixed(3);
    els.ask.textContent = ask.toFixed(3);
  }

  function renderChart() {
    if (!els.canvas) return;
    const ctx = els.canvas.getContext('2d');
    const w = els.canvas.width;
    const h = els.canvas.height;
    ctx.clearRect(0, 0, w, h);

    const history = rates[selectedSymbol].history;
    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = max - min || 0.001;

    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent') || '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    history.forEach((v, i) => {
      const x = (i / (history.length - 1)) * (w - 10) + 5;
      const y = h - ((v - min) / range) * (h - 20) - 10;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  function renderPositions() {
    if (!els.positionsBody) return;
    els.positionsBody.innerHTML = '';
    if (AppState.positions.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="6" class="muted">保有ポジションはありません</td>';
      els.positionsBody.appendChild(tr);
      return;
    }
    AppState.positions.forEach((pos) => {
      const pl = unrealizedPl(pos);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${pairConfig(pos.symbol).label}</td>
        <td>${pos.direction === 'buy' ? '買い' : '売り'}</td>
        <td>${pos.lots}</td>
        <td>${pos.entryRate.toFixed(3)}</td>
        <td class="${pl >= 0 ? 'pl-pos' : 'pl-neg'}">${pl >= 0 ? '+' : ''}${Math.round(pl)}円</td>
        <td></td>
      `;
      const closeBtn = document.createElement('button');
      closeBtn.className = 'btn btn-small';
      closeBtn.textContent = '決済';
      closeBtn.addEventListener('click', () => closePosition(pos.id, false));
      tr.lastElementChild.appendChild(closeBtn);
      els.positionsBody.appendChild(tr);
    });
  }

  function renderHistory() {
    if (!els.historyBody) return;
    els.historyBody.innerHTML = '';
    if (AppState.tradeHistory.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="5" class="muted">取引履歴はありません</td>';
      els.historyBody.appendChild(tr);
      return;
    }
    AppState.tradeHistory.forEach((h) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${pairConfig(h.symbol).label}${h.forced ? ' (ロスカット)' : ''}</td>
        <td>${h.direction === 'buy' ? '買い' : '売り'}</td>
        <td>${h.entryRate.toFixed(3)} → ${h.closeRate.toFixed(3)}</td>
        <td class="${h.pl >= 0 ? 'pl-pos' : 'pl-neg'}">${h.pl >= 0 ? '+' : ''}${Math.round(h.pl)}円</td>
        <td class="muted">${new Date(h.closedAt).toLocaleTimeString('ja-JP')}</td>
      `;
      els.historyBody.appendChild(tr);
    });
  }

  function renderAccountSummary() {
    if (!els.balance) return;
    const { totalMargin, totalUnrealized, equity, marginLevel } = totals();
    els.balance.textContent = `${Math.round(AppState.balance).toLocaleString()}円`;
    els.equity.textContent = `${Math.round(equity).toLocaleString()}円`;
    els.marginUsed.textContent = `${Math.round(totalMargin).toLocaleString()}円`;
    els.marginLevel.textContent = marginLevel === null ? '-' : `${marginLevel.toFixed(0)}%`;
    els.marginLevel.className = marginLevel !== null && marginLevel < TRADING_CONFIG.maintenanceMarginLevel * 1.5 ? 'pl-neg' : '';
  }

  function render(container) {
    initRates();
    container.innerHTML = '';

    const heading = document.createElement('h2');
    heading.textContent = 'ミニ・デモトレード';
    container.appendChild(heading);

    const lead = document.createElement('p');
    lead.className = 'lead';
    lead.textContent = 'クイズで学んだ知識を、リアルタイム風に変動する仮想レートで試してみましょう。実際の資金は使用しません。';
    container.appendChild(lead);

    const layout = document.createElement('div');
    layout.className = 'sim-layout';

    // 左: 取引パネル
    const panel = document.createElement('div');
    panel.className = 'card sim-panel';

    const pairSelect = document.createElement('select');
    pairSelect.className = 'select';
    CURRENCY_PAIRS.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.symbol;
      opt.textContent = p.label;
      pairSelect.appendChild(opt);
    });
    pairSelect.value = selectedSymbol;
    pairSelect.addEventListener('change', () => {
      selectedSymbol = pairSelect.value;
      renderPrices();
      renderChart();
    });
    panel.appendChild(pairSelect);

    const priceBox = document.createElement('div');
    priceBox.className = 'price-box';
    priceBox.innerHTML = `
      <div><span class="muted">Bid(売値)</span><div id="sim-bid" class="price">-</div></div>
      <div><span class="muted">Ask(買値)</span><div id="sim-ask" class="price">-</div></div>
    `;
    panel.appendChild(priceBox);
    els.priceBox = priceBox;

    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 140;
    canvas.className = 'chart-canvas';
    panel.appendChild(canvas);
    els.canvas = canvas;

    const lotsRow = document.createElement('div');
    lotsRow.className = 'lots-row';
    const lotsLabel = document.createElement('label');
    lotsLabel.textContent = 'ロット数(1ロット=1,000通貨): ';
    const lotsInput = document.createElement('input');
    lotsInput.type = 'number';
    lotsInput.min = '1';
    lotsInput.max = '50';
    lotsInput.value = '1';
    lotsInput.className = 'lots-input';
    lotsLabel.appendChild(lotsInput);
    lotsRow.appendChild(lotsLabel);
    panel.appendChild(lotsRow);

    const btnRow = document.createElement('div');
    btnRow.className = 'btn-row';
    const buyBtn = document.createElement('button');
    buyBtn.className = 'btn btn-buy';
    buyBtn.textContent = '買い(ロング)';
    buyBtn.addEventListener('click', () => {
      const lots = Math.max(1, parseInt(lotsInput.value, 10) || 1);
      openPosition(selectedSymbol, 'buy', lots);
    });
    const sellBtn = document.createElement('button');
    sellBtn.className = 'btn btn-sell';
    sellBtn.textContent = '売り(ショート)';
    sellBtn.addEventListener('click', () => {
      const lots = Math.max(1, parseInt(lotsInput.value, 10) || 1);
      openPosition(selectedSymbol, 'sell', lots);
    });
    btnRow.appendChild(buyBtn);
    btnRow.appendChild(sellBtn);
    panel.appendChild(btnRow);

    layout.appendChild(panel);

    // 右: 口座状況
    const accountPanel = document.createElement('div');
    accountPanel.className = 'card sim-account';
    accountPanel.innerHTML = `
      <h3>口座状況</h3>
      <table class="account-table">
        <tr><td>残高</td><td id="sim-balance">-</td></tr>
        <tr><td>有効証拠金(評価額)</td><td id="sim-equity">-</td></tr>
        <tr><td>必要証拠金</td><td id="sim-margin-used">-</td></tr>
        <tr><td>証拠金維持率</td><td id="sim-margin-level">-</td></tr>
      </table>
      <p class="muted small">維持率が${TRADING_CONFIG.maintenanceMarginLevel}%を下回るとロスカット(強制決済)されます。</p>
    `;
    layout.appendChild(accountPanel);

    container.appendChild(layout);

    // 保有ポジション
    const posCard = document.createElement('div');
    posCard.className = 'card';
    posCard.innerHTML = `
      <h3>保有ポジション</h3>
      <table class="data-table">
        <thead><tr><th>通貨ペア</th><th>方向</th><th>ロット</th><th>建値</th><th>評価損益</th><th></th></tr></thead>
        <tbody id="sim-positions-body"></tbody>
      </table>
    `;
    container.appendChild(posCard);

    // 取引履歴
    const histCard = document.createElement('div');
    histCard.className = 'card';
    histCard.innerHTML = `
      <h3>取引履歴</h3>
      <table class="data-table">
        <thead><tr><th>通貨ペア</th><th>方向</th><th>レート推移</th><th>損益</th><th>時刻</th></tr></thead>
        <tbody id="sim-history-body"></tbody>
      </table>
    `;
    container.appendChild(histCard);

    els.bid = document.getElementById('sim-bid');
    els.ask = document.getElementById('sim-ask');
    els.balance = document.getElementById('sim-balance');
    els.equity = document.getElementById('sim-equity');
    els.marginUsed = document.getElementById('sim-margin-used');
    els.marginLevel = document.getElementById('sim-margin-level');
    els.positionsBody = document.getElementById('sim-positions-body');
    els.historyBody = document.getElementById('sim-history-body');

    renderPrices();
    renderChart();
    renderPositions();
    renderHistory();
    renderAccountSummary();

    start();
  }

  function start() {
    stop();
    intervalId = setInterval(tick, TRADING_CONFIG.tickIntervalMs);
  }

  function stop() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  return { render, stop };
})();
