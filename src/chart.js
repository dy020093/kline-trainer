const UP = "#e24d4d";
const DOWN = "#2f9d6a";

export function drawChart(canvas, candles, options = {}) {
  canvas._chartCandles = candles;
  canvas._chartOptions = options;
  paintChart(canvas, candles, options, null);
  bindHover(canvas);
}

function paintChart(canvas, candles, options, hoverIndex) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 640;
  const height = canvas.clientHeight || 280;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  if (!candles.length) return;

  const showVolume = options.volume !== false && candles.some((item) => item.v);
  const showDates = Boolean(options.showDates && candles[0]?.date);
  const pad = { top: 18, right: 16, bottom: showDates ? 54 : 28, left: 58 };
  const volumeH = showVolume ? Math.round((height - pad.top - pad.bottom) * 0.22) : 0;
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom - volumeH - (showVolume ? 8 : 0);
  const highs = candles.map((item) => item.h);
  const lows = candles.map((item) => item.l);
  const max = Math.max(...highs);
  const min = Math.min(...lows);
  const span = Math.max(max - min, Math.abs(max) * 0.002, 0.01);
  const slot = plotW / candles.length;
  const bodyW = Math.max(1, Math.min(16, slot * 0.56));
  const yOf = (price) => pad.top + ((max - price) / span) * plotH;
  const formatPrice = (price) => (Math.abs(price) >= 100 ? price.toFixed(1) : price.toFixed(2));

  ctx.strokeStyle = "rgba(154, 173, 162, 0.18)";
  ctx.fillStyle = "#9aada2";
  ctx.font = "11px Segoe UI, Microsoft YaHei, sans-serif";
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    const price = max - (span / 3) * i;
    const y = pad.top + (plotH / 3) * i;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(formatPrice(price), 4, y + 4);
  }

  if (Number.isInteger(options.revealFrom) && options.revealFrom > 0 && options.revealFrom < candles.length) {
    const x = pad.left + slot * options.revealFrom;
    ctx.save();
    ctx.strokeStyle = "rgba(215, 177, 90, 0.8)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, pad.top + plotH + (showVolume ? volumeH + 8 : 0));
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#d7b15a";
    ctx.fillText("揭晓", Math.min(x + 4, width - 42), pad.top + 12);
  }

  candles.forEach((candle, index) => {
    const x = pad.left + slot * index + slot / 2;
    const up = candle.c >= candle.o;
    const color = up ? UP : DOWN;
    const top = yOf(Math.max(candle.o, candle.c));
    const bottom = yOf(Math.min(candle.o, candle.c));
    const bodyH = Math.max(bottom - top, 1.5);

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, yOf(candle.h));
    ctx.lineTo(x, yOf(candle.l));
    ctx.stroke();
    ctx.fillRect(x - bodyW / 2, top, bodyW, bodyH);
  });

  if (showVolume) {
    const maxVol = Math.max(...candles.map((item) => item.v || 0), 1);
    const volTop = pad.top + plotH + 8;
    candles.forEach((candle, index) => {
      const x = pad.left + slot * index + slot / 2;
      const h = ((candle.v || 0) / maxVol) * volumeH;
      ctx.fillStyle = candle.c >= candle.o ? "rgba(226, 77, 77, 0.7)" : "rgba(47, 157, 106, 0.7)";
      ctx.fillRect(x - bodyW / 2, volTop + volumeH - h, bodyW, Math.max(h, 1));
    });
  }

  if (showDates) {
    ctx.fillStyle = "#9aada2";
    ctx.font = "11px Segoe UI, Microsoft YaHei, sans-serif";
    const marks = [0, Math.floor((candles.length - 1) / 2), candles.length - 1];
    marks.forEach((index) => {
      const label = shortDateLabel(candles[index].date);
      const x = pad.left + slot * index + slot / 2;
      const labelW = Math.max(56, label.length * 7);
      ctx.fillText(label, Math.min(Math.max(x - labelW / 2, pad.left), width - labelW - 8), height - 30);
    });
  }

  if (Number.isInteger(hoverIndex) && candles[hoverIndex]) {
    const candle = candles[hoverIndex];
    const x = pad.left + slot * hoverIndex + slot / 2;
    ctx.save();
    ctx.strokeStyle = "rgba(215, 177, 90, 0.7)";
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, pad.top + plotH);
    ctx.stroke();
    ctx.restore();
    const bits = [
      candle.date || "",
      `开 ${formatPrice(candle.o)}`,
      `高 ${formatPrice(candle.h)}`,
      `低 ${formatPrice(candle.l)}`,
      `收 ${formatPrice(candle.c)}`
    ];
    if (candle.v) bits.push(`量 ${Math.round(candle.v)}`);
    const text = bits.filter(Boolean).join("  ");
    ctx.fillStyle = "rgba(16, 21, 18, 0.88)";
    ctx.fillRect(pad.left, 2, Math.min(width - pad.left - 8, text.length * 7.2 + 12), 16);
    ctx.fillStyle = "#e7efe9";
    ctx.fillText(text, pad.left + 6, 14);
  }

  if (options.caption) {
    ctx.fillStyle = "#9aada2";
    ctx.font = "12px Segoe UI, Microsoft YaHei, sans-serif";
    ctx.fillText(options.caption, pad.left, height - 8);
  }

  canvas._chartLayout = { pad, slot, count: candles.length };
}

function shortDateLabel(date) {
  const text = String(date || "");
  if (text.length >= 16) return text.slice(5, 16);
  return text;
}

function bindHover(canvas) {
  if (canvas._hoverBound) return;
  canvas._hoverBound = true;
  canvas.addEventListener("mousemove", (event) => {
    const layout = canvas._chartLayout;
    const candles = canvas._chartCandles || [];
    if (!layout || !candles.length) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const index = Math.floor((x - layout.pad.left) / layout.slot);
    if (index < 0 || index >= candles.length) {
      paintChart(canvas, candles, canvas._chartOptions || {}, null);
      return;
    }
    paintChart(canvas, candles, canvas._chartOptions || {}, index);
  });
  canvas.addEventListener("mouseleave", () => {
    paintChart(canvas, canvas._chartCandles || [], canvas._chartOptions || {}, null);
  });
}

export function lessonCandles(lesson) {
  return lesson.candles.map((item) => ({ ...item }));
}

export function scalePattern(pattern, targetRange = 16) {
  const max = Math.max(...pattern.map((item) => item.h));
  const min = Math.min(...pattern.map((item) => item.l));
  const factor = targetRange / Math.max(max - min, 1);
  const anchor = pattern[0].o;
  return pattern.map((candle) => ({
    o: anchor + (candle.o - anchor) * factor,
    h: anchor + (candle.h - anchor) * factor,
    l: anchor + (candle.l - anchor) * factor,
    c: anchor + (candle.c - anchor) * factor
  }));
}

export function displayCandles(lesson) {
  const core = scalePattern(lessonCandles(lesson), 18);
  if (lesson.candles.length > 1) return core;
  const lead = [];
  let price = lesson.bias === "down" ? 36 : lesson.bias === "up" ? 68 : 50;
  const step = lesson.bias === "down" ? 6 : lesson.bias === "up" ? -6 : 0;
  for (let i = 0; i < 4; i += 1) {
    const pullback = i === 2;
    const drift = step === 0 ? (i % 2 === 0 ? 2 : -2) : pullback ? -step * 0.45 : step;
    const open = price;
    const close = open + drift;
    lead.push({
      o: open,
      c: close,
      h: Math.max(open, close) + 2,
      l: Math.min(open, close) - 2
    });
    price = close;
  }
  const shift = lead[lead.length - 1].c - core[0].o;
  return [
    ...lead,
    {
      o: core[0].o + shift,
      h: core[0].h + shift,
      l: core[0].l + shift,
      c: core[0].c + shift
    }
  ];
}
