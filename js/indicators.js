'use strict';

// All indicator functions take an array of candle objects ({o,h,l,c}) and
// return an array the same length as input, with `null` where the window
// isn't full yet (so the chart can skip drawing those points).

function smaSeries(candles, period) {
  const out = new Array(candles.length).fill(null);
  let sum = 0;
  for (let i = 0; i < candles.length; i++) {
    sum += candles[i].c;
    if (i >= period) sum -= candles[i - period].c;
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

function emaSeries(candles, period) {
  const out = new Array(candles.length).fill(null);
  const k = 2 / (period + 1);
  let prev = null;
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i].c;
    if (prev === null) {
      if (i === period - 1) {
        let sum = 0;
        for (let j = 0; j <= i; j++) sum += candles[j].c;
        prev = sum / period;
        out[i] = prev;
      }
    } else {
      prev = c * k + prev * (1 - k);
      out[i] = prev;
    }
  }
  return out;
}

function bollingerBands(candles, period, mult) {
  const mid = smaSeries(candles, period);
  const upper = new Array(candles.length).fill(null);
  const lower = new Array(candles.length).fill(null);
  for (let i = 0; i < candles.length; i++) {
    if (mid[i] === null) continue;
    let sumSq = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sumSq += Math.pow(candles[j].c - mid[i], 2);
    }
    const sd = Math.sqrt(sumSq / period);
    upper[i] = mid[i] + mult * sd;
    lower[i] = mid[i] - mult * sd;
  }
  return { mid, upper, lower };
}

function rsiSeries(candles, period) {
  const out = new Array(candles.length).fill(null);
  let gainSum = 0, lossSum = 0;
  for (let i = 1; i < candles.length; i++) {
    const change = candles[i].c - candles[i - 1].c;
    const gain = Math.max(change, 0);
    const loss = Math.max(-change, 0);
    if (i <= period) {
      gainSum += gain;
      lossSum += loss;
      if (i === period) {
        const avgGain = gainSum / period;
        const avgLoss = lossSum / period;
        out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
        out._avgGain = avgGain;
        out._avgLoss = avgLoss;
      }
    } else {
      const prevAvgGain = out._avgGain;
      const prevAvgLoss = out._avgLoss;
      const avgGain = (prevAvgGain * (period - 1) + gain) / period;
      const avgLoss = (prevAvgLoss * (period - 1) + loss) / period;
      out._avgGain = avgGain;
      out._avgLoss = avgLoss;
      out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    }
  }
  return out;
}

function macdSeries(candles, fast, slow, signal) {
  const emaFast = emaSeries(candles, fast);
  const emaSlow = emaSeries(candles, slow);
  const macdLine = candles.map((_, i) =>
    emaFast[i] !== null && emaSlow[i] !== null ? emaFast[i] - emaSlow[i] : null
  );
  const macdCandles = macdLine.map((v) => ({ c: v === null ? 0 : v }));
  const firstValid = macdLine.findIndex((v) => v !== null);
  const signalLine = new Array(candles.length).fill(null);
  if (firstValid >= 0) {
    const k = 2 / (signal + 1);
    let prev = null;
    let count = 0;
    for (let i = firstValid; i < candles.length; i++) {
      count++;
      if (prev === null) {
        if (count === signal) {
          let sum = 0;
          for (let j = i - signal + 1; j <= i; j++) sum += macdLine[j];
          prev = sum / signal;
          signalLine[i] = prev;
        }
      } else {
        prev = macdLine[i] * k + prev * (1 - k);
        signalLine[i] = prev;
      }
    }
  }
  const hist = candles.map((_, i) =>
    macdLine[i] !== null && signalLine[i] !== null ? macdLine[i] - signalLine[i] : null
  );
  return { macdLine, signalLine, hist };
}
