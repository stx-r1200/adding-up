'use strict';

// Canvas candlestick chart with optional overlay/sub-panel indicators and a
// simple "grow" reveal animation for appending future candles one at a time.
class CandleChart {
  constructor(canvas, rsiCanvas, macdCanvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rsiCanvas = rsiCanvas;
    this.rsiCtx = rsiCanvas.getContext('2d');
    this.macdCanvas = macdCanvas;
    this.macdCtx = macdCanvas.getContext('2d');
    this.candles = [];
    this.lead = [];
    this.indicators = { sma20: false, sma200: false, boll: false, rsi: false, macd: false };
    this.decisionIndex = null; // vertical marker separating context from reveal
  }

  setIndicator(name, on) {
    this.indicators[name] = on;
    this.rsiCanvas.classList.toggle('hidden', !this.indicators.rsi);
    this.macdCanvas.classList.toggle('hidden', !this.indicators.macd);
    this.render(this.candles, this.decisionIndex, this.lead);
  }

  resize() {
    for (const cv of [this.canvas, this.rsiCanvas, this.macdCanvas]) {
      const rect = cv.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      cv.width = Math.max(1, rect.width * dpr);
      cv.height = Math.max(1, rect.height * dpr);
    }
  }

  render(candles, decisionIndex, lead = []) {
    this.candles = candles;
    this.decisionIndex = decisionIndex;
    this.lead = lead;
    this.resize();
    this._drawPrice();
    if (this.indicators.rsi) this._drawRSI();
    if (this.indicators.macd) this._drawMACD();
  }

  _scales(candles, ctx, canvas, padding) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width, h = canvas.height;
    const n = candles.length;
    const slot = (w - padding.left - padding.right) / n;
    const x = (i) => padding.left + i * slot + slot / 2;
    return { w, h, n, slot, x, dpr };
  }

  _drawPrice() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const candles = this.candles;
    if (!candles.length) return;
    const padding = { left: 8, right: 60, top: 16, bottom: 24 };
    const { w, h, n, slot, x } = this._scales(candles, ctx, canvas, padding);

    let lo = Infinity, hi = -Infinity;
    for (const c of candles) { lo = Math.min(lo, c.l); hi = Math.max(hi, c.h); }

    // Long-lookback indicators (SMA200) need candles before the visible
    // window to be populated from the very first bar shown, so compute
    // over lead+candles and slice the lead portion back off before drawing.
    const combined = this.lead.concat(candles);
    const offset = this.lead.length;
    const sliceVisible = (series) => series.slice(offset);
    const sma20 = this.indicators.sma20 ? sliceVisible(smaSeries(combined, 20)) : null;
    const sma200 = this.indicators.sma200 ? sliceVisible(smaSeries(combined, 200)) : null;
    const bollFull = this.indicators.boll ? bollingerBands(combined, 20, 2) : null;
    const boll = bollFull
      ? { mid: sliceVisible(bollFull.mid), upper: sliceVisible(bollFull.upper), lower: sliceVisible(bollFull.lower) }
      : null;
    if (boll) {
      for (const v of boll.upper) if (v !== null) hi = Math.max(hi, v);
      for (const v of boll.lower) if (v !== null) lo = Math.min(lo, v);
    }
    const pad = (hi - lo) * 0.08;
    lo -= pad; hi += pad;
    const y = (price) => padding.top + (h - padding.top - padding.bottom) * (1 - (price - lo) / (hi - lo));

    // grid + price labels
    ctx.strokeStyle = 'rgba(120,130,150,0.18)';
    ctx.fillStyle = 'rgba(150,160,180,0.9)';
    ctx.font = `${11 * (window.devicePixelRatio || 1)}px sans-serif`;
    ctx.lineWidth = 1;
    const steps = 5;
    for (let i = 0; i <= steps; i++) {
      const price = lo + ((hi - lo) * i) / steps;
      const yy = y(price);
      ctx.beginPath();
      ctx.moveTo(padding.left, yy);
      ctx.lineTo(w - padding.right, yy);
      ctx.stroke();
      ctx.fillText(price.toFixed(2), w - padding.right + 6, yy + 4);
    }

    // decision marker
    if (this.decisionIndex !== null && this.decisionIndex < n) {
      const xm = x(this.decisionIndex) - slot / 2;
      ctx.strokeStyle = 'rgba(230,180,60,0.9)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(xm, padding.top);
      ctx.lineTo(xm, h - padding.bottom);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // candles
    const bodyW = Math.max(1, slot * 0.6);
    for (let i = 0; i < n; i++) {
      const c = candles[i];
      const up = c.c >= c.o;
      ctx.strokeStyle = ctx.fillStyle = up ? '#2fbf71' : '#e5484d';
      const cx = x(i);
      ctx.beginPath();
      ctx.moveTo(cx, y(c.h));
      ctx.lineTo(cx, y(c.l));
      ctx.stroke();
      const yOpen = y(c.o), yClose = y(c.c);
      const top = Math.min(yOpen, yClose);
      const bh = Math.max(1, Math.abs(yClose - yOpen));
      ctx.fillRect(cx - bodyW / 2, top, bodyW, bh);
    }

    const drawLine = (series, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5 * (window.devicePixelRatio || 1);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < n; i++) {
        if (series[i] === null) continue;
        const cx = x(i), cy = y(series[i]);
        if (!started) { ctx.moveTo(cx, cy); started = true; } else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    };
    if (boll) {
      drawLine(boll.upper, 'rgba(120,150,255,0.55)');
      drawLine(boll.lower, 'rgba(120,150,255,0.55)');
      drawLine(boll.mid, 'rgba(120,150,255,0.85)');
    }
    if (sma20) drawLine(sma20, '#f5a623');
    if (sma200) drawLine(sma200, '#7b61ff');
  }

  _drawRSI() {
    const { ctx: c, canvas } = { ctx: this.rsiCtx, canvas: this.rsiCanvas };
    c.clearRect(0, 0, canvas.width, canvas.height);
    const candles = this.candles;
    if (candles.length < 15) return;
    const padding = { left: 8, right: 60, top: 8, bottom: 8 };
    const { h, n, slot, x } = this._scales(candles, c, canvas, padding);
    const rsi = rsiSeries(candles, 14);
    const y = (v) => padding.top + (h - padding.top - padding.bottom) * (1 - v / 100);
    c.strokeStyle = 'rgba(120,130,150,0.18)';
    [30, 50, 70].forEach((lvl) => {
      c.beginPath(); c.moveTo(padding.left, y(lvl)); c.lineTo(canvas.width - padding.right, y(lvl)); c.stroke();
    });
    c.fillStyle = 'rgba(150,160,180,0.9)';
    c.font = `${11 * (window.devicePixelRatio || 1)}px sans-serif`;
    c.fillText('RSI(14)', 8, 14);
    c.strokeStyle = '#00b8d9';
    c.lineWidth = 1.5 * (window.devicePixelRatio || 1);
    c.beginPath();
    let started = false;
    for (let i = 0; i < n; i++) {
      if (rsi[i] === null || rsi[i] === undefined) continue;
      const cx = x(i), cy = y(rsi[i]);
      if (!started) { c.moveTo(cx, cy); started = true; } else c.lineTo(cx, cy);
    }
    c.stroke();
  }

  _drawMACD() {
    const c = this.macdCtx, canvas = this.macdCanvas;
    c.clearRect(0, 0, canvas.width, canvas.height);
    const candles = this.candles;
    if (candles.length < 35) return;
    const padding = { left: 8, right: 60, top: 8, bottom: 8 };
    const { h, n, slot, x } = this._scales(candles, c, canvas, padding);
    const { macdLine, signalLine, hist } = macdSeries(candles, 12, 26, 9);
    let lo = 0, hi = 0;
    for (const v of macdLine) if (v !== null) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (const v of hist) if (v !== null) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    if (lo === hi) { lo -= 1; hi += 1; }
    const pad = (hi - lo) * 0.1;
    lo -= pad; hi += pad;
    const y = (v) => padding.top + (h - padding.top - padding.bottom) * (1 - (v - lo) / (hi - lo));
    c.fillStyle = 'rgba(150,160,180,0.9)';
    c.font = `${11 * (window.devicePixelRatio || 1)}px sans-serif`;
    c.fillText('MACD(12,26,9)', 8, 14);
    const bodyW = Math.max(1, slot * 0.6);
    for (let i = 0; i < n; i++) {
      if (hist[i] === null) continue;
      c.fillStyle = hist[i] >= 0 ? 'rgba(47,191,113,0.6)' : 'rgba(229,72,77,0.6)';
      const yz = y(0), yv = y(hist[i]);
      c.fillRect(x(i) - bodyW / 2, Math.min(yz, yv), bodyW, Math.max(1, Math.abs(yv - yz)));
    }
    const drawLine = (series, color) => {
      c.strokeStyle = color;
      c.lineWidth = 1.5 * (window.devicePixelRatio || 1);
      c.beginPath();
      let started = false;
      for (let i = 0; i < n; i++) {
        if (series[i] === null) continue;
        const cx = x(i), cy = y(series[i]);
        if (!started) { c.moveTo(cx, cy); started = true; } else c.lineTo(cx, cy);
      }
      c.stroke();
    };
    drawLine(macdLine, '#f5a623');
    drawLine(signalLine, '#7b61ff');
  }
}
