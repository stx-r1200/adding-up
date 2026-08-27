'use strict';

// Scores a single quiz round: did price move the direction the player
// predicted by the time `horizonBars` future candles have elapsed?
function scoreAnswer(payload, direction, horizonBars) {
  const decisionPrice = payload.context[payload.context.length - 1].c;
  const targetCandle = payload.future[horizonBars - 1];
  const targetPrice = targetCandle.c;
  const actualDirection = targetPrice >= decisionPrice ? 'UP' : 'DOWN';
  const correct = direction === actualDirection;
  const rawReturnPct = ((targetPrice - decisionPrice) / decisionPrice) * 100;
  const pnlPct = direction === 'UP' ? rawReturnPct : -rawReturnPct;
  return { correct, decisionPrice, targetPrice, actualDirection, pnlPct };
}

function newRandomSeed() {
  return Math.floor(Math.random() * 0xffffffff);
}

function todaySeed() {
  const today = new Date().toISOString().slice(0, 10);
  return { seed: hashSeed('daily-' + today), dateStr: today };
}
