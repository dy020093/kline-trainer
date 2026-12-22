export function barsToCandles(bars) {
  return bars.map((bar) => ({
    date: bar[0],
    o: bar[1],
    h: bar[2],
    l: bar[3],
    c: bar[4],
    v: bar[5]
  }));
}

export function toWeekly(candles) {
  const weeks = [];
  let current = null;
  candles.forEach((candle) => {
    const key = weekKey(candle.date);
    if (!current || current.key !== key) {
      current = { key, date: candle.date, o: candle.o, h: candle.h, l: candle.l, c: candle.c, v: candle.v };
      weeks.push(current);
      return;
    }
    current.h = Math.max(current.h, candle.h);
    current.l = Math.min(current.l, candle.l);
    current.c = candle.c;
    current.v += candle.v;
    current.date = candle.date;
  });
  return weeks;
}

function weekKey(dateText) {
  const [year, month, day] = dateText.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = date.getDay() || 7;
  date.setDate(date.getDate() - weekday + 1);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function classifyTrend(candles, options = {}) {
  if (candles.length < 2) return "震荡";
  const minChange = options.minChange ?? 0.12;
  const start = candles[0].c;
  const end = candles[candles.length - 1].c;
  const change = (end - start) / start;
  const mid = Math.floor(candles.length / 2);
  const first = candles.slice(0, mid);
  const second = candles.slice(mid);
  const firstHigh = Math.max(...first.map((item) => item.h));
  const secondHigh = Math.max(...second.map((item) => item.h));
  const firstLow = Math.min(...first.map((item) => item.l));
  const secondLow = Math.min(...second.map((item) => item.l));
  const higherHigh = secondHigh >= firstHigh;
  const higherLow = secondLow >= firstLow * 0.98;
  const lowerLow = secondLow <= firstLow;
  const lowerHigh = secondHigh <= firstHigh * 1.02;
  if (change > minChange && higherHigh && higherLow) return "上升";
  if (change < -minChange && lowerLow && lowerHigh) return "下降";
  if (options.structure) {
    if (change > minChange * 0.5 && higherHigh && secondLow > firstLow) return "上升";
    if (change < -minChange * 0.5 && lowerLow && secondHigh < firstHigh) return "下降";
  }
  return "震荡";
}

export function trendText(candles, options) {
  const trend = classifyTrend(candles, options);
  if (trend === "上升") return "上涨";
  if (trend === "下降") return "下跌";
  return "震荡";
}

export function normalizeQuery(text) {
  return String(text || "")
    .replace(/\s+/g, "")
    .replace(/Ａ/g, "A")
    .replace(/Ｂ/g, "B")
    .toLowerCase();
}

export async function loadStatus() {
  const response = await fetch("/data/status.json", { cache: "no-store" });
  if (!response.ok) return null;
  return response.json();
}

export async function loadUniverse() {
  const response = await fetch("/data/universe.json", { cache: "no-store" });
  if (!response.ok) return { stocks: [], count: 0 };
  return response.json();
}

export async function loadStock(code) {
  const response = await fetch(`/data/klines/${code}.json`, { cache: "no-store" });
  if (!response.ok) throw new Error("missing");
  return response.json();
}
