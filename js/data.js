'use strict';

/*
 * Historical USD/JPY data source
 * --------------------------------
 * This demo environment has no outbound network access to market-data
 * providers, so real tick/OHLC history cannot be downloaded here. Instead
 * we generate a seeded, deterministic pseudo-history that follows the
 * broad shape of the real USD/JPY chart (levels and turning points below
 * are illustrative, not exact) so the quiz mechanics, chart, and
 * indicators can be built and tested end-to-end.
 *
 * To go to production with real data: replace `buildFullHistory()` with a
 * loader that fetches pre-baked OHLC JSON (one file per year, e.g.
 * `/data/usdjpy/2013.json`) matching the `{t, o, h, l, c}` shape produced
 * here (t = sequential day index, NOT a calendar date — dates must stay
 * server-side only, see ERAS below for why).
 */

const ERAS = [
  { id: 'dotcom', label: '2000年代前半', start: '2000-01-01', end: '2001-12-31', startPrice: 102, endPrice: 132, vol: 0.006, regime: 'trend_up' },
  { id: 'yen_strength_1', label: '円高進行期', start: '2002-01-01', end: '2004-12-31', startPrice: 132, endPrice: 104, vol: 0.006, regime: 'trend_down' },
  { id: 'mid2000s_range', label: '2000年代中盤レンジ', start: '2005-01-01', end: '2007-06-30', startPrice: 104, endPrice: 123, vol: 0.005, regime: 'range' },
  { id: 'lehman', label: 'リーマンショック期', start: '2007-07-01', end: '2008-12-31', startPrice: 123, endPrice: 90, vol: 0.013, regime: 'crisis' },
  { id: 'yen_strength_2', label: '歴史的円高期', start: '2009-01-01', end: '2011-12-31', startPrice: 90, endPrice: 77, vol: 0.007, regime: 'trend_down' },
  { id: 'pre_abenomics', label: 'アベノミクス前夜', start: '2012-01-01', end: '2012-12-31', startPrice: 77, endPrice: 86, vol: 0.006, regime: 'range' },
  { id: 'abenomics', label: 'アベノミクス期', start: '2013-01-01', end: '2015-06-30', startPrice: 86, endPrice: 125, vol: 0.008, regime: 'trend_up' },
  { id: 'range_2015_2020', label: '2015〜2020レンジ期', start: '2015-07-01', end: '2020-12-31', startPrice: 125, endPrice: 103, vol: 0.006, regime: 'range' },
  { id: 'recovery_2021', label: '2021年反発期', start: '2021-01-01', end: '2021-12-31', startPrice: 103, endPrice: 115, vol: 0.005, regime: 'trend_up' },
  { id: 'great_weak_yen', label: '歴史的円安期', start: '2022-01-01', end: '2024-12-31', startPrice: 115, endPrice: 158, vol: 0.009, regime: 'trend_up' },
];

function daysBetween(a, b) {
  return Math.round((new Date(b) - new Date(a)) / 86400000);
}

function isWeekend(date) {
  const d = date.getDay();
  return d === 0 || d === 6;
}

// Builds the full deterministic candle history once, tagging each candle
// with its era id/regime for era-mode selection and dashboard breakdowns.
function buildFullHistory() {
  const rng = mulberry32(hashSeed('usdjpy-history-v1'));
  const candles = [];
  let price = ERAS[0].startPrice;
  let cursor = new Date(ERAS[0].start + 'T00:00:00Z');

  for (const era of ERAS) {
    const eraEnd = new Date(era.end + 'T00:00:00Z');
    const totalDays = Math.max(1, daysBetween(era.start, era.end));
    const logStart = Math.log(era.startPrice);
    const logEnd = Math.log(era.endPrice);

    while (cursor <= eraEnd) {
      if (!isWeekend(cursor)) {
        const elapsed = daysBetween(era.start, cursor.toISOString().slice(0, 10));
        const progress = Math.min(1, Math.max(0, elapsed / totalDays));
        const centerLog = logStart + (logEnd - logStart) * progress;
        // Pull price gently back toward the era's center path (mean
        // reversion) so multi-year drift doesn't wander off illustrative
        // levels, then add daily noise on top.
        const pull = (centerLog - Math.log(price)) * 0.03;
        const noise = gaussian(rng) * era.vol;
        const logReturn = pull + noise;
        const open = price;
        const close = open * Math.exp(logReturn);
        const intraVol = era.vol * 0.6;
        const high = Math.max(open, close) * (1 + Math.abs(gaussian(rng)) * intraVol);
        const low = Math.min(open, close) * (1 - Math.abs(gaussian(rng)) * intraVol);
        candles.push({
          t: candles.length,
          date: cursor.toISOString().slice(0, 10), // server-side only, never sent to the client quiz payload
          o: Math.round(open * 1000) / 1000,
          h: Math.round(high * 1000) / 1000,
          l: Math.round(low * 1000) / 1000,
          c: Math.round(close * 1000) / 1000,
          eraId: era.id,
          regime: era.regime,
        });
        price = close;
      }
      cursor = new Date(cursor.getTime() + 86400000);
    }
  }
  return candles;
}

let _fullHistoryCache = null;
function getFullHistory() {
  if (!_fullHistoryCache) _fullHistoryCache = buildFullHistory();
  return _fullHistoryCache;
}

/*
 * Builds a lightweight quiz payload: only the candles a given quiz needs
 * (context window + reveal horizon, ~120 candles total), with dates
 * stripped and replaced by a sequential index so no timestamp is ever
 * shown to the player. This mirrors what a real backend endpoint would
 * return over the network instead of shipping the entire history.
 */
function buildQuizPayload({ seed, contextLen = 100, maxHorizon = 20, eraId = null, leadLen = 200 } = {}) {
  const history = getFullHistory();
  const rng = mulberry32(seed >>> 0);
  const pool = eraId ? history.filter((c) => c.eraId === eraId) : history;

  const minStart = 0;
  const maxStart = pool.length - (contextLen + maxHorizon) - 1;
  if (maxStart <= minStart) throw new Error('Not enough candles for this era/window size.');
  const startIdx = minStart + Math.floor(rng() * (maxStart - minStart));

  // Extra candles before the visible window, sent only so long-lookback
  // indicators (e.g. SMA200) can be computed correctly from the very first
  // visible candle. Never rendered and never exposed with an idx/date.
  const leadStart = Math.max(0, startIdx - leadLen);
  const lead = pool.slice(leadStart, startIdx).map((c) => ({ o: c.o, h: c.h, l: c.l, c: c.c }));

  const window = pool.slice(startIdx, startIdx + contextLen + maxHorizon);
  const payload = window.map((c, i) => ({
    idx: i + 1, // 1-based sequential index shown on the X axis, never a real date
    o: c.o,
    h: c.h,
    l: c.l,
    c: c.c,
  }));

  return {
    context: payload.slice(0, contextLen),
    future: payload.slice(contextLen), // withheld from the UI until reveal
    lead,
    meta: {
      eraId: window[0].eraId,
      regime: window[0].regime,
      contextLen,
      maxHorizon,
    },
  };
}
