import { comboLessons, singleLessons, allLessons, similarGroups } from "./lessons.js";
import { guides } from "./guides.js";
import { drawChart, displayCandles, scalePattern } from "./chart.js";
import { barsToCandles, classifyTrend, loadCases, loadIntradayCases, loadStatus, loadStock, loadUniverse, normalizeQuery, toWeekly, trendText, volumeAccepted, volumeReadings } from "./market.js";
import {
  buildIntradayDrill,
  caseCandles as intradayCaseCandles,
  currentIntradayCase,
  emptyIntradayState,
  matchedIntradayCases,
  renderIntraday
} from "./intraday.js";

const HISTORY_VERSION = "cleared-2026-12-22";
if (localStorage.getItem("kline-trainer-history-version") !== HISTORY_VERSION) {
  localStorage.removeItem("kline-trainer-score");
  localStorage.removeItem("kline-trainer-mistakes");
  localStorage.setItem("kline-trainer-history-version", HISTORY_VERSION);
}

const state = {
  tab: "single",
  lessonId: singleLessons[0].id,
  lessonByTab: { single: singleLessons[0].id, combo: comboLessons[0].id },
  drill: null,
  drillTheme: "综合",
  ruleBreaks: 0,
  longDrill: null,
  library: {
    status: null,
    universe: { stocks: [], count: 0 },
    query: "",
    page: 0,
    code: "",
    stock: null,
    range: "1y",
    error: "",
    loading: false
  },
  cases: {
    data: { cases: [], markets: [], patterns: [], count: 0 },
    market: "全部",
    pattern: "全部",
    query: "",
    id: "",
    page: 0,
    hideFuture: true,
    loading: false,
    error: ""
  },
  intraday: emptyIntradayState(),
  score: loadScore(),
  mistakes: loadJson("kline-trainer-mistakes", [])
};

let libraryTimer = 0;

const app = document.querySelector("#app");

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function loadScore() {
  const raw = loadJson("kline-trainer-score", null);
  if (raw?.pattern && raw?.decision) {
    if (!raw.long) raw.long = { asked: 0, correct: 0 };
    if (!raw.real) raw.real = { asked: 0, correct: 0 };
    if (!raw.intraday) raw.intraday = { asked: 0, correct: 0 };
    return raw;
  }
  return {
    pattern: { asked: raw?.asked || 0, correct: raw?.correct || 0 },
    decision: { asked: 0, correct: 0 },
    long: { asked: 0, correct: 0 },
    real: { asked: 0, correct: 0 },
    intraday: { asked: 0, correct: 0 }
  };
}

if (!state.score.long) state.score.long = { asked: 0, correct: 0 };
if (!state.score.real) state.score.real = { asked: 0, correct: 0 };
if (!state.score.intraday) state.score.intraday = { asked: 0, correct: 0 };

function saveScore() {
  localStorage.setItem("kline-trainer-score", JSON.stringify(state.score));
}

function saveMistakes() {
  localStorage.setItem("kline-trainer-mistakes", JSON.stringify(state.mistakes.slice(0, 30)));
}

function biasClass(bias) {
  if (bias === "up") return "up";
  if (bias === "down") return "down";
  return "flat";
}

function currentLessons() {
  return state.tab === "combo" ? comboLessons : singleLessons;
}

function currentLesson() {
  const list = currentLessons();
  return list.find((item) => item.id === state.lessonId) || list[0];
}

function contextCandles(seed, count, bias) {
  const candles = [];
  let price = 52;
  const direction = bias === "up" ? -1 : bias === "down" ? 1 : 0;
  for (let i = 0; i < count; i += 1) {
    const pullback = i % 3 === 2;
    const drift = direction === 0
      ? ((seed + i) % 2 === 0 ? 1.3 : -1.2)
      : pullback
        ? -direction * (1.2 + ((seed + i) % 2) * 0.4)
        : direction * (1.7 + ((seed + i) % 3) * 0.35);
    const open = price;
    const close = open + drift;
    candles.push({
      o: open,
      c: close,
      h: Math.max(open, close) + 0.8 + ((seed + i) % 3) * 0.45,
      l: Math.min(open, close) - 0.7 - ((seed + i * 2) % 3) * 0.4
    });
    price = close;
  }
  return candles;
}

function attachPattern(lead, pattern) {
  const shift = lead[lead.length - 1].c - pattern[0].o;
  return pattern.map((candle) => ({
    o: candle.o + shift,
    h: candle.h + shift,
    l: candle.l + shift,
    c: candle.c + shift
  }));
}

function visibleTrend(candles) {
  const start = candles[0].o;
  const end = candles[candles.length - 1].c;
  if (end - start > 4) return "上涨";
  if (start - end > 4) return "下跌";
  return "震荡";
}

function similarNames(lesson) {
  const group = similarGroups.find((names) => names.includes(lesson.name)) || [];
  const pool = group.filter((name) => name !== lesson.name);
  const fallback = allLessons.map((item) => item.name).filter((name) => name !== lesson.name && !pool.includes(name));
  return shuffle([...pool, ...fallback]).slice(0, 3);
}

function buildFuture(lastClose, bias, failed) {
  const direction = bias === "up" ? 1 : bias === "down" ? -1 : 0;
  const signed = failed ? -direction : direction;
  return [0, 1, 2, 3, 4].map((index) => {
    const step = signed === 0 ? (index % 2 === 0 ? 1.1 : -1.3) : signed * (2.2 + (index % 2) * 0.6);
    const pull = index === 2 ? -Math.sign(step || 1) * 0.8 : 0;
    const open = lastClose + step * index;
    const close = open + step + pull;
    return {
      o: open,
      c: close,
      h: Math.max(open, close) + 1.1,
      l: Math.min(open, close) - 1.1
    };
  });
}

function startDrill(mode) {
  const pool = mode === "combo" ? comboLessons : allLessons;
  const lesson = pool[Math.floor(Math.random() * pool.length)];
  const lead = contextCandles(lesson.name.length * 7 + state.score.pattern.asked + state.score.decision.asked, 8, lesson.bias);
  const pattern = attachPattern(lead, scalePattern(lesson.candles.map((item) => ({ ...item }))));
  const failed = Math.random() < 0.35;
  const future = buildFuture(pattern[pattern.length - 1].c, lesson.bias, failed);
  const visible = [...lead, ...pattern];
  state.drill = {
    mode,
    lesson,
    prior: visibleTrend(lead),
    visible,
    future,
    failed,
    choices: shuffle([lesson.name, ...similarNames(lesson)]),
    picked: "",
    decision: emptyDecision(),
    formError: "",
    review: [],
    revealed: false,
    shownFuture: 0
  };
  render();
}

function emptyDecision() {
  return { trend: "", location: "", volume: "", action: "", size: "", stop: "", reason: "" };
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function answerDrill(choice) {
  if (!state.drill || state.drill.revealed || state.drill.mode === "decision") return;
  const drill = state.drill;
  drill.picked = choice;
  drill.revealed = true;
  state.score.pattern.asked += 1;
  if (choice === drill.lesson.name) state.score.pattern.correct += 1;
  else addMistake("形态看错", `把${drill.lesson.name}认成了${choice}`, "下一题先看它出现在上涨还是下跌里，再比较相近形态的实体和影线。");
  saveScore();
  render();
}

function requiredStop(action) {
  if (action === "买入") return "跌破最近低点";
  if (action === "卖出或减仓") return "升破最近高点";
  return "";
}

function readDecisionForm() {
  const form = document.querySelector("#decision-form");
  if (!form || !state.drill) return state.drill?.decision || emptyDecision();
  const data = new FormData(form);
  const decision = {
    trend: String(data.get("trend") || ""),
    location: String(data.get("location") || ""),
    volume: String(data.get("volume") || ""),
    action: String(data.get("action") || ""),
    size: String(data.get("size") || ""),
    stop: String(data.get("stop") || ""),
    reason: String(data.get("reason") || "").trim()
  };
  state.drill.decision = decision;
  return decision;
}

function locationOf(candles) {
  const window = candles.slice(-20);
  const high = Math.max(...window.map((item) => item.h));
  const low = Math.min(...window.map((item) => item.l));
  const close = candles[candles.length - 1].c;
  const pos = (close - low) / Math.max(high - low, 0.0001);
  if (pos <= 0.4) return "靠近支撑";
  if (pos >= 0.6) return "靠近压力";
  return "中间位置";
}

function volumeOf(candles) {
  return volumeReadings(candles).label;
}

function volumeSentence(candles) {
  const reading = volumeReadings(candles);
  if (reading.lastRatio == null) return "这段没有可对照的成交量";
  const last = reading.lastRatio.toFixed(2);
  const recent = reading.recentRatio == null ? "看不清" : `${reading.recentRatio.toFixed(2)} 倍`;
  return `最后一根是前10根的 ${last} 倍，最近3根是再往前一段的 ${recent}`;
}

function visibleChangeText(candles) {
  const change = ((candles[candles.length - 1].c - candles[0].c) / candles[0].c) * 100;
  return `${change > 0 ? "+" : ""}${change.toFixed(1)}%`;
}

function stopLevel(visible, stop) {
  const window = visible.slice(-10);
  if (stop === "跌破最近低点") return Math.min(...window.map((item) => item.l));
  if (stop === "升破最近高点") return Math.max(...window.map((item) => item.h));
  return null;
}

function matchesTheme(visible, theme) {
  const prior = trendText(visible, { minChange: 0.06, structure: true });
  if (theme === "底部反转") return prior === "下跌" && recentRebound(visible);
  if (theme === "突破确认") {
    const base = visible.slice(-21, -1);
    const high = Math.max(...base.map((item) => item.h));
    return visible[visible.length - 1].c >= high;
  }
  return true;
}

function moodOf(type) {
  const map = {
    追涨: "怕错过这一段",
    没有止损: "觉得这次不会错",
    止损位置不对: "随手写了一个位置",
    冲动交易: "方向不清也想动手",
    下跌中买入: "想抄在更低的位置",
    卖早: "有一点利润就想走",
    形态看错: "只看了相近的形状",
    分时形态看错: "只看了相近的形状",
    长期趋势看偏: "被最近几根带着走",
    逆势动作: "想逆着当前结构做",
    读图不完整: "还没看完位置和量能就下结论",
    理由不足: "当时只有感觉，没有写下依据"
  };
  return map[type] || "当时没有把理由写清楚";
}

function fullyRevealed(drill) {
  if (!drill?.revealed) return false;
  if (drill.mode !== "decision" && drill.mode !== "real") return true;
  return (drill.shownFuture || 0) >= drill.future.length;
}

function outcomeNotes(drill) {
  const action = drill.decision.action;
  const shown = drill.future.slice(0, drill.shownFuture || 0);
  if (!shown.length) return ["后市还没揭晓。先一根一根看，不要提前解释涨跌。"];
  if (action === "观望") {
    const change = (((shown[shown.length - 1].c - drill.visible[drill.visible.length - 1].c) / drill.visible[drill.visible.length - 1].c) * 100).toFixed(1);
    return [`已揭晓 ${shown.length} 根，这段收盘变动 ${change}%。观望题看的是当时不交易是否说得通，不看有没有错过涨跌。`];
  }
  const entry = drill.visible[drill.visible.length - 1].c;
  const needStop = requiredStop(action);
  const level = stopLevel(drill.visible, needStop);
  const hit = shown.findIndex((bar) => (
    action === "买入" ? level != null && bar.l < level : level != null && bar.h > level
  ));
  const change = (((shown[shown.length - 1].c - entry) / entry) * 100).toFixed(1);
  const notes = [`已揭晓 ${shown.length} 根，相对决策时收盘变动 ${change}%。后市涨跌不改判这题对错。`];
  if (needStop && drill.decision.stop !== needStop) {
    notes.push(`你写的是“${drill.decision.stop}”。${action}要按“${needStop}”检查是否看错。`);
  }
  if (level == null) notes.push("当时没有写出和动作对应的失效位置，后市无法按结构检查。");
  else if (hit >= 0) {
    notes.push(`第 ${hit + 1} 根后市已经碰到${needStop} ${level.toFixed(2)}。`);
    if (action === "买入" && hit === 0) notes.push("买入后的第一天不能卖出。这一根如果已经跌破，说明隔夜风险当时就要算进去。");
  } else notes.push(`到目前为止，${needStop} ${level.toFixed(2)} 还没有被打到。`);
  notes.push("要复盘的是揭晓前有没有把失效条件写清楚，不是事后看方向有没有走对。");
  return notes;
}

function recentRebound(candles) {
  if (!candles || candles.length < 2) return false;
  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2];
  const range = Math.max(last.h - last.l, 0.0001);
  const lowerShadow = Math.min(last.o, last.c) - last.l;
  return last.c > prev.c || lowerShadow >= range * 0.45;
}

function recentWeakness(candles) {
  if (!candles || candles.length < 2) return false;
  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2];
  const range = Math.max(last.h - last.l, 0.0001);
  const upperShadow = last.h - Math.max(last.o, last.c);
  return last.c < prev.c || upperShadow >= range * 0.45;
}

function submitDecision() {
  const drill = state.drill;
  if (!drill || drill.revealed || (drill.mode !== "decision" && drill.mode !== "real")) return;
  const { trend, location, volume, action, size, stop, reason } = readDecisionForm();
  if (!trend || !location || !volume || !action || !size || !stop) {
    drill.formError = "趋势、位置、量能、动作、仓位和失效位置都选完，再提交。";
    render();
    return;
  }
  if (reason.length < 6) {
    drill.formError = "先写下理由：为什么这样判断，错了怎么办。";
    render();
    return;
  }
  if (action === "观望" && size !== "不建仓") {
    drill.formError = "选择观望时，仓位应选不建仓。";
    render();
    return;
  }
  if (action !== "观望" && size === "不建仓") {
    drill.formError = "已经选择动手时，仓位不能选不建仓。";
    render();
    return;
  }
  const label = drill.mode === "real" ? drill.stock.code : drill.lesson.name;
  const review = [`你的选择：${trend}，${location}，量能${volume}，${action}，${size}，${stop}。`];
  if (trend !== drill.prior) {
    review.push(`趋势和可见段对不上：起点到这段最后收盘变动 ${visibleChangeText(drill.visible)}，更接近${drill.prior}。看的是揭晓前已经走完的这一段，不是虚线后面的涨跌。`);
  }
  const expectLocation = locationOf(drill.visible);
  if (location !== expectLocation) {
    review.push(`位置和可见段对不上：收盘更接近${expectLocation}。`);
    addMistake("读图不完整", `${label}的位置被判断成${location}`, "下一题先看最近一段的前低和前高，再决定靠近支撑还是压力。");
  }
  const expectVolume = drill.mode === "real" ? volumeOf(drill.visible) : "看不清";
  const volumeOk = drill.mode === "real" ? volumeAccepted(volume, drill.visible) : volume === "看不清";
  if (!volumeOk) {
    review.push(`量能和可见段对不上：${volumeSentence(drill.visible)}。按最后一根和最近3根一起看，更接近${expectVolume}。`);
    addMistake("读图不完整", `${label}的量能被判断成${volume}`, "下一题同时看最后一根和最近3根，再和前面的成交量比。");
  }
  if (!alignedAction(drill, action, stop)) review.push(actionMistake(drill, action));
  const needStop = requiredStop(action);
  if (needStop && stop !== needStop) {
    review.push(stop === "没写止损"
      ? "动手前没有写失效位置。T+1 当天不能卖出，这条要先写下来。"
      : `失效位置和动作不一致。${action}时应先看“${needStop}”。`);
    addMistake(stop === "没写止损" ? "没有止损" : "止损位置不对", `${label}出现时选择了${action}`, `下一笔${action}前，先写明${needStop}就承认看错。`);
  }
  drill.review = review;
  drill.formError = "";
  drill.revealed = true;
  drill.shownFuture = 0;
  drill.passed = review.length === 1;
  if (drill.passed) state.ruleBreaks = 0;
  else state.ruleBreaks += 1;
  const bucket = drill.mode === "real" ? state.score.real : state.score.decision;
  bucket.asked += 1;
  if (drill.passed) bucket.correct += 1;
  saveScore();
  render();
}

function advanceReplay(all = false) {
  const drill = state.drill;
  if (!drill?.revealed || fullyRevealed(drill)) return;
  drill.shownFuture = all ? drill.future.length : Math.min(drill.future.length, (drill.shownFuture || 0) + 1);
  render();
}

function alignedAction(drill, action, stop) {
  if (action === "观望") return true;
  if (drill.mode !== "real") {
    const bias = drill.lesson.bias;
    if (bias === "up") return action === "买入";
    if (bias === "down") return action === "卖出或减仓";
    if (action === "买入") return stop === "跌破最近低点";
    if (action === "卖出或减仓") return stop === "升破最近高点";
    return false;
  }
  if (drill.prior === "上涨") {
    return action === "买入" || (action === "卖出或减仓" && recentWeakness(drill.visible));
  }
  if (drill.prior === "下跌") {
    return action === "卖出或减仓" || (action === "买入" && recentRebound(drill.visible));
  }
  return action === "买入" || action === "卖出或减仓";
}

function actionMistake(drill, action) {
  const label = drill.mode === "real" ? drill.stock.code : drill.lesson.name;
  if (drill.mode !== "real" && drill.lesson.bias === "down" && action === "买入") {
    addMistake("追涨", `${label}出现时选择了买入`, "下一次遇到连续上攻后的转弱形态，先等它是否跌回前高。");
    return `你选择了买入。这个位置更像追在冲高之后，宜观望或等转弱确认后再考虑卖出或减仓。`;
  }
  if (drill.mode !== "real" && drill.lesson.bias === "up" && action === "卖出或减仓") {
    addMistake("卖早", `${label}出现时选择了卖出或减仓`, "先看随后K线有没有跌破这根K线低点，再决定是否离场。");
    return "你选择了卖出或减仓。下跌后的转强结构里卖出，可能卖得过早。";
  }
  if (drill.prior === "震荡" && action === "买入") {
    addMistake("冲动交易", "方向不清时买入且失效位置不完整", "震荡里可以观望；若买入，先写明跌破最近低点就承认看错。");
    return "你选择了买入。方向不清时，买入前要先写明跌破最近低点。";
  }
  if (drill.prior === "下跌" && action === "买入") {
    addMistake("下跌中买入", `${label}的可见段仍接近下跌时买入`, "下跌里买入要看到收回，并写明跌破最近低点就承认看错。");
    return "你选择了买入。这段可见行情仍接近下跌，最后几根还没有收回，先观望或等止跌结构更清楚。";
  }
  if (drill.prior === "上涨" && action === "卖出或减仓") {
    addMistake("卖早", `${label}的可见段仍接近上涨时卖出`, "上涨里减仓要看到转弱，并写明升破最近高点就承认看错。");
    return "你选择了卖出或减仓。这段可见行情仍接近上涨，还没看到转弱。";
  }
  addMistake("逆势动作", `${label}出现时选择了${action}`, "动作要和形态出现前的趋势位置对得上。");
  return `你选择了${action}。这个动作和形态出现的位置对不上。`;
}

function clearHistory() {
  state.score = {
    pattern: { asked: 0, correct: 0 },
    decision: { asked: 0, correct: 0 },
    long: { asked: 0, correct: 0 },
    real: { asked: 0, correct: 0 },
    intraday: { asked: 0, correct: 0 }
  };
  state.mistakes = [];
  state.ruleBreaks = 0;
  saveScore();
  saveMistakes();
  render();
}

function addMistake(type, trigger, next) {
  state.mistakes.unshift({
    type,
    trigger,
    mood: moodOf(type),
    next,
    time: new Date().toLocaleString("zh-CN", { hour12: false })
  });
  saveMistakes();
}

function rateOf(bucket) {
  return bucket.asked ? Math.round((bucket.correct / bucket.asked) * 100) : 0;
}

function scoreboard() {
  const pattern = state.score.pattern;
  const decision = state.score.decision;
  const long = state.score.long;
  const real = state.score.real;
  const intraday = state.score.intraday;
  return `<div class="scoreboard"><span>认形态 <strong>${pattern.correct}/${pattern.asked}</strong>，通过率 <strong>${rateOf(pattern)}%</strong>。决策 <strong>${decision.correct}/${decision.asked}</strong>，通过率 <strong>${rateOf(decision)}%</strong>。真实日K <strong>${real.correct}/${real.asked}</strong>，通过率 <strong>${rateOf(real)}%</strong>。分时形态 <strong>${intraday.correct}/${intraday.asked}</strong>，通过率 <strong>${rateOf(intraday)}%</strong>。长期走势 <strong>${long.correct}/${long.asked}</strong>，通过率 <strong>${rateOf(long)}%</strong>。</span><button class="btn" data-clear-history="1">清空练习记录</button></div>`;
}

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderLearn() {
  const lessons = currentLessons();
  const lesson = currentLesson();
  return `
    <div class="layout">
      <aside class="list">
        ${lessons.map((item) => `
          <button data-lesson="${item.id}" class="${item.id === lesson.id ? "active" : ""}">${item.name}</button>
        `).join("")}
      </aside>
      <section class="detail">
        <h2>${lesson.name}</h2>
        <div class="meta">
          <span class="pill ${biasClass(lesson.bias)}">${lesson.biasText}</span>
          <span class="pill">${state.tab === "combo" ? "组合形态" : "单根K线"}</span>
        </div>
        <div class="chart-wrap"><canvas id="lesson-chart"></canvas></div>
        <p>${lesson.summary}</p>
        <p>${lesson.meaning}</p>
        <p class="note">位置：${lesson.context}</p>
        <p class="note">同一形态也可以放到1分钟、3分钟、5分钟和1小时K线上练。先看出现前的位置，再比较实体和影线。</p>
      </section>
    </div>
  `;
}

function renderGuides() {
  return `
    <div class="guides">
      ${guides.map((guide) => `
        <article class="guide">
          <h2>${guide.title}</h2>
          <ul>${guide.points.map((point) => `<li>${point}</li>`).join("")}</ul>
        </article>
      `).join("")}
    </div>
  `;
}

function renderMistakes() {
  if (!state.mistakes.length) {
    return `<section class="drill"><h2>错题本</h2><p>还没有记录。双盲练习里看错形态、追涨、没写止损，以及长期走势看偏，都会记到这里，用来决定下一轮练什么。</p><div class="actions"><button class="btn" data-clear-history="1">清空练习记录</button></div></section>`;
  }
  const counts = {};
  state.mistakes.forEach((item) => {
    counts[item.type] = (counts[item.type] || 0) + 1;
  });
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const summary = ranked.map(([type, count]) => `<span class="pill">${type} ${count}</span>`).join("");
  const top = ranked[0];
  const nextTheme = top?.[0] === "没有止损" || top?.[0] === "止损位置不对" ? "止损纪律" : top?.[0] === "下跌中买入" ? "底部反转" : "综合";
  return `
    <div class="scoreboard meta">${summary}<button class="btn" data-clear-history="1">清空练习记录</button></div>
    <p class="note">出现最多的是“${top[0]}”，共 ${top[1]} 次。下一轮可以先练${nextTheme}，只改这一条。</p>
    <div class="actions"><button class="btn primary" data-start-real="${nextTheme}">按这个重点开始真实日K</button></div>
    <div class="mistake-list">
      ${state.mistakes.map((item) => `
        <article class="mistake">
          <h3>${item.type}</h3>
          <p>触发：${item.trigger}</p>
          <p>当时容易出现的想法：${item.mood || moodOf(item.type)}</p>
          <p>下次：${item.next}</p>
          <p class="note">${item.time}</p>
        </article>
      `).join("")}
    </div>
  `;
}

function renderDrill() {
  const drill = state.drill;
  if (!drill) {
    return `
      ${scoreboard()}
      <section class="drill">
        <h2>双盲练习</h2>
        <p>一场训练分四步：先按趋势、位置、量能读图，再写下动作、仓位、失效位置和理由，然后一根一根揭晓后市，最后复盘过程。名称和日期在后市看完前都藏着。后市涨跌不直接算对错。</p>
        ${state.ruleBreaks >= 2 ? `<p class="form-error">已经连续 ${state.ruleBreaks} 笔过程不完整。先停一轮，去错题本看重复出现的那一条。</p>` : ""}
        <div class="actions">
          <button class="btn primary" data-start-real="综合">真实日K双盲</button>
          <button class="btn" data-start-real="底部反转">底部反转</button>
          <button class="btn" data-start-real="突破确认">突破确认</button>
          <button class="btn" data-start-real="止损纪律">止损纪律</button>
        </div>
        <div class="actions">
          <button class="btn" data-start="decision">示意决策训练</button>
          <button class="btn" data-start="mixed">只认形态</button>
          <button class="btn" data-start="combo">只练组合</button>
        </div>
        ${state.library.error ? `<p class="form-error">${escapeHtml(state.library.error)}</p>` : ""}
      </section>
    `;
  }

  const answer = drill.lesson?.name || "";
  const decisionBlock = drill.mode === "decision" || drill.mode === "real" ? renderDecision(drill) : `
    <div class="choices">
      ${drill.choices.map((choice) => {
        let cls = "choice";
        if (drill.revealed && choice === answer) cls += " correct";
        if (drill.revealed && choice === drill.picked && choice !== answer) cls += " wrong";
        return `<button class="${cls}" data-answer="${choice}" ${drill.revealed ? "disabled" : ""}>${choice}</button>`;
      }).join("")}
    </div>
    ${drill.revealed ? `<p>本题形态：${answer}。</p>` : ""}
  `;

  return `
    ${scoreboard()}
    <div class="drill-grid">
      <section class="drill">
        <div class="hidden-meta">
          <span>标的：${fullyRevealed(drill) && drill.mode === "real" ? `${drill.stock.code} ${escapeHtml(drill.stock.name)}` : "已隐藏"}</span>
          <span>日期：${fullyRevealed(drill) && drill.mode === "real" ? `${drill.visible[0].date} 至 ${drill.future.at(-1).date}` : "已隐藏"}</span>
          <span>周期：${drill.mode === "real" ? "真实日K" : "日K示意"}</span>
          ${drill.theme ? `<span>主题：${drill.theme}</span>` : ""}
        </div>
        ${drill.themeNote ? `<p class="note">${drill.themeNote}</p>` : ""}
        <h2>${drill.mode === "decision" || drill.mode === "real" ? "只根据已走出的K线做决定" : "这组K线最接近哪种形态？"}</h2>
        <div class="chart-wrap tall"><canvas id="drill-chart"></canvas></div>
        ${fullyRevealed(drill)
          ? drill.mode === "real"
            ? `<p>揭晓：${drill.stock.code} ${escapeHtml(drill.stock.name)}。可见段从 ${drill.visible[0].date} 到 ${drill.visible.at(-1).date}，这段更接近${drill.prior}。</p>
               <p class="note">虚线右侧是随后 ${drill.future.length} 个交易日的真实走势，收盘变动 ${drill.futureChange}%。先复盘当时的判断，再看后面有没有延续。</p>`
            : `<p>${drill.lesson.summary}</p><p class="note">${drill.lesson.context}</p>${drill.mode === "decision" ? `<p class="note">${drill.failed ? "这段示意后市没有顺着形态的常见方向走，形态失败也要算进复盘。" : "这段示意后市顺着形态的常见方向走，仍不代表实盘一定如此。"}</p>` : `<p>本题形态：${answer}。</p>`}`
          : drill.revealed
            ? `<p class="note">后市正在逐根揭晓，已显示 ${drill.shownFuture || 0} / ${drill.future.length} 根。名称和日期仍隐藏。</p>`
            : `<p class="note">${drill.mode === "decision" || drill.mode === "real" ? "揭晓前不要猜名称。按趋势、位置、量能、K线的顺序看。提交后按 N 或“下一根”逐根揭晓。" : "先看它出现在上涨还是下跌里，再比较实体和影线。可用键盘 1 到 4 作答。"}</p>`}
      </section>
      <section class="drill">
        <h2>${drill.mode === "decision" || drill.mode === "real" ? "决策" : "作答"}</h2>
        ${decisionBlock}
        <div class="actions">
          ${drill.revealed && (drill.mode === "decision" || drill.mode === "real") && !fullyRevealed(drill) ? `
            <button class="btn primary" data-replay="1">下一根</button>
            <button class="btn" data-replay-all="1">看完后市</button>
          ` : ""}
          <button class="btn primary" data-next="1" ${fullyRevealed(drill) ? "" : "disabled"}>下一题</button>
          <button class="btn" data-reset-drill="1">返回练习首页</button>
        </div>
      </section>
    </div>
  `;
}

function optionList(options, selected) {
  return [`<option value="">请选择</option>`, ...options.map((item) => (
    `<option ${item === selected ? "selected" : ""}>${item}</option>`
  ))].join("");
}

function renderDecision(drill) {
  if (!drill.revealed) {
    return `
      <form class="fields" id="decision-form">
        <label>这段行情更接近
          <select name="trend">
            ${optionList(["上涨", "下跌", "震荡"], drill.decision.trend)}
          </select>
        </label>
        <label>收盘位置
          <select name="location">
            ${optionList(["靠近支撑", "靠近压力", "中间位置"], drill.decision.location)}
          </select>
        </label>
        <label>近期量能
          <select name="volume">
            ${optionList(["放大", "缩小", "平稳", "看不清"], drill.decision.volume)}
          </select>
        </label>
        <label>动作
          <select name="action">
            ${optionList(["观望", "买入", "卖出或减仓"], drill.decision.action)}
          </select>
        </label>
        <label>仓位
          <select name="size">
            ${optionList(["不建仓", "轻仓", "半仓"], drill.decision.size)}
          </select>
        </label>
        <label>失效位置
          <select name="stop">
            ${optionList(["跌破最近低点", "升破最近高点", "没写止损"], drill.decision.stop)}
          </select>
        </label>
        <label>理由
          <textarea name="reason" rows="3" placeholder="为什么这样判断，错了怎么办">${escapeHtml(drill.decision.reason)}</textarea>
        </label>
        ${drill.formError ? `<p class="form-error">${drill.formError}</p>` : ""}
        <button class="btn primary" type="submit">提交并开始揭晓</button>
      </form>
    `;
  }
  const notes = drill.review.map((item) => `<li>${item}</li>`).join("") + (drill.passed ? "<li>读图、动作、仓位和失效位置都说得通。</li>" : "<li>计分只看揭晓前已经走完的这段，后市涨跌不改过程分。</li>");
  const replay = outcomeNotes(drill).map((item) => `<li>${item}</li>`).join("");
  const pause = state.ruleBreaks >= 2 ? "<li>连续两笔过程不完整。先停一轮，回看错题本里重复出现的那一条。</li>" : "";
  const head = fullyRevealed(drill)
    ? drill.mode === "real"
      ? `<p>揭晓后对照：可见段收盘变动 ${visibleChangeText(drill.visible)}，更接近${drill.prior}。位置更接近${locationOf(drill.visible)}。${volumeSentence(drill.visible)}。</p>`
      : `<p>揭晓形态：${drill.lesson.name}。形态出现前：${drill.prior}。</p>`
    : `<p>决策已记下。后市还在逐根揭晓，先看失效位置有没有被打到。</p>`;
  return `<div class="report">${head}<h3>过程复盘</h3><ul>${notes}${pause}</ul><h3>后市对照</h3><ul>${replay}</ul><p class="note">当时理由：${escapeHtml(drill.decision.reason)}</p></div>`;
}

function marketName(market) {
  if (market === "sh") return "沪市";
  if (market === "sz") return "深市";
  if (market === "bj") return "北交所";
  return "A股";
}

function libraryProgress() {
  const status = state.library.status;
  const ready = state.library.universe.count || 0;
  if (!status) {
    return `<div class="scoreboard library-meta" id="library-status">练习库还在准备。下载完成后，这里会列出近十年A股前复权日K。</div>`;
  }
  const pct = status.total ? Math.round((status.done / status.total) * 100) : 0;
  const finished = status.done >= status.total && status.total > 0;
  return `
    <div class="scoreboard library-meta" id="library-status">
      近十年A股库：已入库 <strong>${ready}</strong> / ${status.total}，
      下载进度 <strong>${status.done}/${status.total}</strong>，
      ${finished ? "本轮下载已结束" : "正在下载"}。
      区间 ${status.beg} 至 ${status.end}，${status.adjust}。
      <div class="progress"><span style="width:${pct}%"></span></div>
    </div>
  `;
}

function matchedStocks() {
  const query = state.library.query.trim();
  const stocks = state.library.universe.stocks || [];
  if (!query) return stocks;
  const needle = normalizeQuery(query);
  return stocks.filter((item) => normalizeQuery(item.code).includes(needle) || normalizeQuery(item.name).includes(needle));
}

function filteredStocks() {
  const start = state.library.page * 80;
  return matchedStocks().slice(start, start + 80);
}

function rangeCandles(candles) {
  if (state.library.range === "1y") return candles.slice(-250);
  if (state.library.range === "3y") return candles.slice(-750);
  return candles;
}

function renderLibrary() {
  const stocks = filteredStocks();
  const stock = state.library.stock;
  const candles = stock ? rangeCandles(barsToCandles(stock.bars || [])) : [];
  return `
    ${libraryProgress()}
    <div class="layout">
      <aside class="list">
        <input class="search" id="library-search" value="${escapeHtml(state.library.query)}" placeholder="搜索代码或名称，例如 万科" />
        <p class="note">共 ${matchedStocks().length} 只，当前第 ${state.library.page + 1} 页</p>
        ${stocks.map((item) => `
          <button data-stock="${item.code}" class="${item.code === state.library.code ? "active" : ""}">${item.code} ${escapeHtml(item.name)}</button>
        `).join("") || `<p class="note">还没有可浏览的股票。下载进行中时可稍后刷新。</p>`}
        <div class="actions">
          <button class="btn" data-page="-1" ${state.library.page <= 0 ? "disabled" : ""}>上一页</button>
          <button class="btn" data-page="1" ${(state.library.page + 1) * 80 >= matchedStocks().length ? "disabled" : ""}>下一页</button>
        </div>
      </aside>
      <section class="detail">
        ${stock ? `
          <h2>${stock.code} ${escapeHtml(stock.name)}</h2>
          <div class="meta">
            <span class="pill">${marketName(stock.symbol?.slice(0, 2))}</span>
            <span class="pill">${stock.adjust || "前复权"}</span>
            <span class="pill">${(stock.bars || []).length} 根日K</span>
            <span class="pill">${stock.bars?.[0]?.[0] || ""} 至 ${stock.bars?.at(-1)?.[0] || ""}</span>
          </div>
          <div class="actions">
            <button class="btn ${state.library.range === "1y" ? "primary" : ""}" data-range="1y">近1年</button>
            <button class="btn ${state.library.range === "3y" ? "primary" : ""}" data-range="3y">近3年</button>
            <button class="btn ${state.library.range === "10y" ? "primary" : ""}" data-range="10y">近10年</button>
          </div>
          <div class="chart-wrap tall"><canvas id="library-chart"></canvas></div>
          <p class="note">把鼠标移到K线上，可以看开高低收和成交量。这里展示真实前复权日K，只用于看结构和复盘练习，不构成投资建议。</p>
        ` : `
          <h2>练习库</h2>
          <p>从左侧选择一只A股，查看近十年前复权日K。库按当前上市股票收录，已退市股票不在当前名单里。</p>
          ${state.library.loading ? `<p class="note">正在读取K线…</p>` : ""}
          ${state.library.error ? `<p class="form-error">${state.library.error}</p>` : ""}
        `}
        ${stock && candles.length === 0 ? `<p class="form-error">这只股票暂时没有可画的K线。</p>` : ""}
      </section>
    </div>
  `;
}

function matchedCases() {
  const data = state.cases.data || { cases: [] };
  const query = normalizeQuery(state.cases.query);
  return (data.cases || []).filter((item) => {
    if (state.cases.market !== "全部" && item.market !== state.cases.market) return false;
    if (state.cases.pattern !== "全部" && item.pattern !== state.cases.pattern) return false;
    if (!query) return true;
    return [item.code, item.name, item.pattern, item.market, item.date].some((value) => normalizeQuery(value).includes(query));
  });
}

function currentCase() {
  const list = matchedCases();
  return list.find((item) => item.id === state.cases.id) || list[0] || null;
}

function pagedCases() {
  const start = state.cases.page * 40;
  return matchedCases().slice(start, start + 40);
}

function caseCandles(item, hideFuture) {
  const candles = barsToCandles(item.bars || []);
  if (!hideFuture) return candles;
  return candles.slice(0, (item.patternIndex || 0) + 1);
}

async function refreshCases() {
  state.cases.loading = true;
  state.cases.error = "";
  try {
    state.cases.data = await loadCases();
    if (!state.cases.data.count) state.cases.error = "案例库还没生成。先在项目目录运行 npm run cases。";
  } catch {
    state.cases.data = { cases: [], markets: [], patterns: [], count: 0 };
    state.cases.error = "案例库读取失败。";
  }
  state.cases.loading = false;
}

function renderCases() {
  const data = state.cases.data || { cases: [], markets: [], patterns: [], count: 0 };
  const list = matchedCases();
  const item = currentCase();
  const hideFuture = state.cases.hideFuture;
  const markets = ["全部", ...(data.markets || [])];
  const patterns = ["全部", ...(data.patterns || [])];
  return `
    <div class="scoreboard library-meta">
      真实案例 <strong>${data.count || 0}</strong> 条，覆盖 ${(data.markets || []).join("、") || "多个市场"}。
      形态由规则从真实日K里扫出，随后涨跌只作对照，不构成投资建议。
    </div>
    <div class="layout">
      <aside class="list">
        <div class="filters">
          <select id="case-market">
            ${markets.map((name) => `<option value="${escapeHtml(name)}" ${name === state.cases.market ? "selected" : ""}>${escapeHtml(name)}</option>`).join("")}
          </select>
          <select id="case-pattern">
            ${patterns.map((name) => `<option value="${escapeHtml(name)}" ${name === state.cases.pattern ? "selected" : ""}>${escapeHtml(name)}</option>`).join("")}
          </select>
        </div>
        <input class="search" id="case-search" value="${escapeHtml(state.cases.query)}" placeholder="搜索市场、代码、名称或形态" />
        <p class="note">当前 ${list.length} 条，第 ${state.cases.page + 1} 页</p>
        ${pagedCases().map((entry, index) => `
          <button data-case="${escapeHtml(entry.id)}" class="${item && entry.id === item.id ? "active" : ""}">${escapeHtml(entry.pattern)} · ${escapeHtml(entry.market)} · ${hideFuture ? `案例 ${state.cases.page * 40 + index + 1}` : `${escapeHtml(entry.code)} ${escapeHtml(entry.name)}`}</button>
        `).join("") || `<p class="note">${state.cases.loading ? "正在读取案例…" : "没有符合条件的案例。"}</p>`}
        <div class="actions">
          <button class="btn" data-case-page="-1" ${state.cases.page <= 0 ? "disabled" : ""}>上一页</button>
          <button class="btn" data-case-page="1" ${(state.cases.page + 1) * 40 >= list.length ? "disabled" : ""}>下一页</button>
        </div>
      </aside>
      <section class="detail">
        ${item ? `
          <h2>${escapeHtml(item.pattern)}</h2>
          <div class="meta">
            <span class="pill">${escapeHtml(item.market)}</span>
            <span class="pill">形态前走势 ${escapeHtml(item.prior)}</span>
            <span class="pill">${hideFuture ? "名称和后市已隐藏" : `${escapeHtml(item.code)} ${escapeHtml(item.name)}`}</span>
            <span class="pill">${hideFuture ? "日期已隐藏" : escapeHtml(item.date)}</span>
            ${hideFuture || item.futureChange == null ? "" : `<span class="pill ${item.futureChange > 0 ? "up" : item.futureChange < 0 ? "down" : "flat"}">随后约8日 ${item.futureChange > 0 ? "+" : ""}${item.futureChange}%</span>`}
          </div>
          <div class="actions">
            <button class="btn ${hideFuture ? "primary" : ""}" data-case-hide="1">先藏后市</button>
            <button class="btn ${hideFuture ? "" : "primary"}" data-case-hide="0">揭晓名称和后市</button>
          </div>
          <div class="chart-wrap tall"><canvas id="case-chart"></canvas></div>
          <p>先看形态出现前是上涨、下跌还是震荡，再看这根或这组K线的实体和影线。名称、日期和随后走势可以先藏起来，自己判断后再揭晓。</p>
          <p class="note">这是扫描到的真实历史片段。形态说明多空力量，不保证随后涨跌。只用于训练，不构成投资建议。</p>
        ` : `
          <h2>案例库</h2>
          <p>这里收录从真实日K里扫出的形态案例，覆盖A股和其他市场。可按市场和形态筛选。</p>
          ${state.cases.loading ? `<p class="note">正在读取案例…</p>` : ""}
          ${state.cases.error ? `<p class="form-error">${state.cases.error}</p>` : ""}
        `}
      </section>
    </div>
  `;
}

function renderLong() {
  const drill = state.longDrill;
  if (!drill) {
    return `
      ${scoreboard()}
      ${libraryProgress()}
      <section class="drill">
        <h2>长期走势练习</h2>
        <p>从近十年A股库里随机抽出一段周K。名称、代码、日期和后面还没走完的周线都会先藏起来。上升要同时看到区间收高，且后半段高点、低点没有明显走坏；下降相反；其余算震荡。可用键盘 1 上升、2 下降、3 震荡。</p>
        <div class="actions">
          <button class="btn primary" data-start-long="1">开始长期练习</button>
        </div>
        ${state.library.error ? `<p class="form-error">${state.library.error}</p>` : ""}
      </section>
    `;
  }
  const change = ((drill.visible.at(-1).c - drill.visible[0].c) / drill.visible[0].c) * 100;
  return `
    ${scoreboard()}
    <div class="drill-grid">
      <section class="drill">
        <div class="hidden-meta">
          <span>标的：${drill.revealed ? `${drill.stock.code} ${drill.stock.name}` : "已隐藏"}</span>
          <span>日期：${drill.revealed ? `${drill.visible[0].date} 至 ${drill.future.at(-1).date}` : "已隐藏"}</span>
          <span>周期：周K</span>
        </div>
        <h2>这段长期走势更接近哪一种？</h2>
        <div class="chart-wrap tall"><canvas id="long-chart"></canvas></div>
        ${drill.revealed
          ? `<p>揭晓：${drill.stock.code} ${drill.stock.name}。练习段从 ${drill.visible[0].date} 到 ${drill.visible.at(-1).date}，收盘变动 ${change.toFixed(1)}%。</p>
             <p class="note">虚线右侧是随后 ${drill.future.length} 周。先看自己当时对结构的判断，再看后面有没有延续或转折。</p>`
          : `<p class="note">先看高低点是否抬高或降低，再决定是上升、下降还是震荡。不要猜股票名称。</p>`}
      </section>
      <section class="drill">
        <h2>作答</h2>
        <div class="choices">
          ${["上升", "下降", "震荡"].map((choice) => {
            let cls = "choice";
            if (drill.revealed && choice === drill.answer) cls += " correct";
            if (drill.revealed && choice === drill.picked && choice !== drill.answer) cls += " wrong";
            return `<button class="${cls}" data-long-answer="${choice}" ${drill.revealed ? "disabled" : ""}>${choice}</button>`;
          }).join("")}
        </div>
        ${drill.revealed ? `<p>这段可见周K更接近${drill.answer}。判断时同时看了区间涨跌，以及后半段高低点有没有抬高或降低。</p>` : ""}
        <div class="actions">
          <button class="btn primary" data-next-long="1" ${drill.revealed ? "" : "disabled"}>下一题</button>
          <button class="btn" data-reset-long="1">返回练习首页</button>
        </div>
      </section>
    </div>
  `;
}

async function refreshLibrary() {
  const [status, universe] = await Promise.all([loadStatus(), loadUniverse()]);
  state.library.status = status;
  state.library.universe = universe;
}

async function openStock(code) {
  state.library.code = code;
  state.library.loading = true;
  state.library.error = "";
  render();
  try {
    state.library.stock = await loadStock(code);
  } catch {
    state.library.stock = null;
    state.library.error = "这只股票的K线还没下载完成。";
  }
  state.library.loading = false;
  render();
}

async function startRealDrill(theme = state.drillTheme || "综合") {
  state.drillTheme = theme || "综合";
  state.library.error = "";
  state.tab = "drill";
  await refreshLibrary();
  const pool = (state.library.universe.stocks || []).filter((item) => item.bars >= 80);
  if (!pool.length) {
    state.library.error = "练习库里还没有足够的日K。";
    render();
    return;
  }
  let fallback = null;
  for (let attempt = 0; attempt < 36; attempt += 1) {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    try {
      const stock = await loadStock(pick.code);
      const candles = barsToCandles(stock.bars || []);
      const visibleLen = 50;
      const futureLen = 10;
      if (candles.length < visibleLen + futureLen) continue;
      const maxStart = candles.length - visibleLen - futureLen;
      const start = Math.floor(Math.random() * (maxStart + 1));
      const visible = candles.slice(start, start + visibleLen);
      const future = candles.slice(start + visibleLen, start + visibleLen + futureLen);
      const sample = { stock, visible, future };
      if (!fallback) fallback = sample;
      if (!matchesTheme(visible, state.drillTheme)) continue;
      fallback = sample;
      break;
    } catch {
      continue;
    }
  }
  if (!fallback) {
    state.library.error = "暂时抽不出一段完整的真实日K，请稍后再试。";
    render();
    return;
  }
  const { stock, visible, future } = fallback;
  const futureChange = (((future.at(-1).c - visible.at(-1).c) / visible.at(-1).c) * 100).toFixed(1);
  state.drill = {
    mode: "real",
    theme: state.drillTheme,
    themeNote: matchesTheme(visible, state.drillTheme) ? "" : "这一题没有抽到对应结构，先按综合题练。",
    stock,
    prior: trendText(visible, { minChange: 0.06, structure: true }),
    visible,
    future,
    futureChange,
    decision: emptyDecision(),
    formError: "",
    review: [],
    revealed: false,
    shownFuture: 0,
    passed: false
  };
  render();
}

async function startLongDrill() {
  state.library.error = "";
  await refreshLibrary();
  const pool = (state.library.universe.stocks || []).filter((item) => item.bars >= 240);
  if (!pool.length) {
    state.library.error = "练习库里还没有足够长的K线。等下载完成一部分后再开始。";
    render();
    return;
  }
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    try {
      const stock = await loadStock(pick.code);
      const weekly = toWeekly(barsToCandles(stock.bars || []));
      const visibleLen = 72;
      const futureLen = 16;
      if (weekly.length < visibleLen + futureLen) continue;
      const maxStart = weekly.length - visibleLen - futureLen;
      const start = Math.floor(Math.random() * (maxStart + 1));
      const visible = weekly.slice(start, start + visibleLen);
      const future = weekly.slice(start + visibleLen, start + visibleLen + futureLen);
      state.longDrill = {
        stock,
        visible,
        future,
        answer: classifyTrend(visible),
        picked: "",
        revealed: false
      };
      render();
      return;
    } catch {
      continue;
    }
  }
  state.library.error = "暂时抽不出一段完整的长期走势，请稍后再试。";
  render();
}

function answerLong(choice) {
  const drill = state.longDrill;
  if (!drill || drill.revealed) return;
  drill.picked = choice;
  drill.revealed = true;
  state.score.long.asked += 1;
  if (choice === drill.answer) state.score.long.correct += 1;
  else addMistake("长期趋势看偏", `${drill.stock.code} 的周K被判断成${choice}`, `下次先看高低点是否连续抬高或降低，再判断上升、下降或震荡。`);
  saveScore();
  render();
}

function watchLibrary() {
  const watching = state.tab === "library" || state.tab === "long";
  if (!watching) {
    if (libraryTimer) {
      clearInterval(libraryTimer);
      libraryTimer = 0;
    }
    return;
  }
  if (libraryTimer) return;
  const status = state.library.status;
  if (status && status.total > 0 && status.done >= status.total) return;
  libraryTimer = setInterval(async () => {
    const previous = `${state.library.status?.done || 0}-${state.library.universe.count || 0}`;
    await refreshLibrary();
    const current = `${state.library.status?.done || 0}-${state.library.universe.count || 0}`;
    const latest = state.library.status;
    if (latest && latest.total > 0 && latest.done >= latest.total) {
      clearInterval(libraryTimer);
      libraryTimer = 0;
    }
    if ((state.tab === "library" || state.tab === "long") && previous !== current) render();
  }, 3000);
}

function drawVisibleCharts() {
  const lessonCanvas = document.querySelector("#lesson-chart");
  if (lessonCanvas) drawChart(lessonCanvas, displayCandles(currentLesson()), { caption: "前面几根用来交代位置，最后对照形态本身" });
  const drillCanvas = document.querySelector("#drill-chart");
  if (drillCanvas && state.drill) {
    const decisionMode = state.drill.mode === "decision" || state.drill.mode === "real";
    const shown = decisionMode ? (state.drill.shownFuture || 0) : (state.drill.revealed ? state.drill.future.length : 0);
    const candles = shown ? [...state.drill.visible, ...state.drill.future.slice(0, shown)] : state.drill.visible;
    drawChart(drillCanvas, candles, {
      caption: shown
        ? state.drill.mode === "real" ? "虚线右侧是正在揭晓的真实后市" : "虚线右侧是正在揭晓的示意后市"
        : "标的、日期和后市已隐藏",
      revealFrom: shown ? state.drill.visible.length : null,
      volume: state.drill.mode === "real",
      showDates: fullyRevealed(state.drill) && state.drill.mode === "real"
    });
  }
  const libraryCanvas = document.querySelector("#library-chart");
  if (libraryCanvas && state.library.stock) {
    const candles = rangeCandles(barsToCandles(state.library.stock.bars || []));
    const first = candles[0]?.date || "";
    const last = candles.at(-1)?.date || "";
    drawChart(libraryCanvas, candles, { caption: `${first} 至 ${last}，前复权日K`, volume: true, showDates: true });
  }
  const caseCanvas = document.querySelector("#case-chart");
  if (caseCanvas) {
    const item = currentCase();
    if (item) {
      const hideFuture = state.cases.hideFuture;
      const candles = caseCandles(item, hideFuture);
      drawChart(caseCanvas, candles, {
        caption: hideFuture ? "名称、日期和后市已隐藏" : `${item.bars[0][0]} 至 ${item.bars.at(-1)[0]}，真实日K`,
        revealFrom: hideFuture ? null : (item.patternIndex || 0) + 1,
        volume: candles.some((candle) => candle.v),
        showDates: !hideFuture
      });
    }
  }
  const intradayCanvas = document.querySelector("#intraday-chart");
  if (intradayCanvas) {
    const drill = state.intraday.drill;
    if (drill) {
      const shown = drill.revealed ? (drill.shownFuture || 0) : 0;
      const candles = shown ? [...drill.visible, ...drill.future.slice(0, shown)] : drill.visible;
      drawChart(intradayCanvas, candles, {
        caption: shown ? `虚线右侧是正在揭晓的随后${drill.item.periodLabel}K线` : `${drill.item.periodLabel}K线，名称、时间和后市已隐藏`,
        revealFrom: shown ? drill.visible.length : null,
        volume: candles.some((candle) => candle.v),
        showDates: fullyIntradayRevealed(drill)
      });
    } else {
      const item = currentIntradayCase(state.intraday);
      if (item) {
        const hideFuture = state.intraday.hideFuture;
        const candles = intradayCaseCandles(item, hideFuture);
        drawChart(intradayCanvas, candles, {
          caption: hideFuture ? `${item.periodLabel}K线，名称、时间和后市已隐藏` : `真实${item.periodLabel}K线`,
          revealFrom: hideFuture ? null : (item.patternIndex || 0) + 1,
          volume: candles.some((candle) => candle.v),
          showDates: !hideFuture
        });
      }
    }
  }
  const longCanvas = document.querySelector("#long-chart");
  if (longCanvas && state.longDrill) {
    const revealed = state.longDrill.revealed;
    const candles = revealed ? [...state.longDrill.visible, ...state.longDrill.future] : state.longDrill.visible;
    drawChart(longCanvas, candles, {
      caption: revealed ? "虚线右侧是揭晓后的随后周K" : "名称、日期和后市已隐藏",
      revealFrom: revealed ? state.longDrill.visible.length : null,
      volume: true,
      showDates: revealed
    });
  }
}

async function refreshIntraday() {
  state.intraday.loading = true;
  state.intraday.error = "";
  try {
    state.intraday.data = await loadIntradayCases();
    if (!state.intraday.data.count) state.intraday.error = "分时案例还没生成。先在项目目录运行 npm run intraday。";
  } catch {
    state.intraday.data = { cases: [], periods: [], patterns: [], count: 0, periodLabels: {} };
    state.intraday.error = "分时案例读取失败。";
  }
  state.intraday.loading = false;
}

function startIntradayDrill() {
  const drill = buildIntradayDrill(state.intraday);
  if (!drill) {
    state.intraday.error = "当前周期还没有可练习的分时案例。";
    state.intraday.drill = null;
    render();
    return;
  }
  state.intraday.error = "";
  state.intraday.view = "home";
  state.intraday.drill = drill;
  render();
}

function answerIntraday(choice) {
  const drill = state.intraday.drill;
  if (!drill || drill.revealed) return;
  drill.picked = choice;
  drill.revealed = true;
  drill.shownFuture = 0;
  state.score.intraday.asked += 1;
  if (choice === drill.item.pattern) state.score.intraday.correct += 1;
  else addMistake("分时形态看错", `把${drill.item.periodLabel}${drill.item.pattern}认成了${choice}`, "下一题先看它出现在上涨还是下跌里，再比较相近形态的实体和影线。");
  saveScore();
  render();
}

function advanceIntradayReplay(all = false) {
  const drill = state.intraday.drill;
  if (!drill?.revealed) return;
  if ((drill.shownFuture || 0) >= drill.future.length) return;
  drill.shownFuture = all ? drill.future.length : Math.min(drill.future.length, (drill.shownFuture || 0) + 1);
  render();
}

function fullyIntradayRevealed(drill) {
  return Boolean(drill?.revealed && (drill.shownFuture || 0) >= drill.future.length);
}

function render() {
  const body = state.tab === "drill"
    ? renderDrill()
    : state.tab === "method"
      ? renderGuides()
      : state.tab === "mistakes"
        ? renderMistakes()
        : state.tab === "library"
          ? renderLibrary()
          : state.tab === "long"
            ? renderLong()
            : state.tab === "cases"
              ? renderCases()
              : state.tab === "intraday"
                ? renderIntraday(state.intraday, scoreboard())
                : renderLearn();
  app.innerHTML = `
    <header class="top">
      <div class="brand">
        <h1>K线训练</h1>
        <p>先认单根和组合，再用双盲做决策：藏起标的和后市，按顺序读图并写下理由后再揭晓。红涨绿跌。</p>
      </div>
      <nav class="tabs">
        <button class="tab ${state.tab === "single" ? "active" : ""}" data-tab="single">单根K线</button>
        <button class="tab ${state.tab === "combo" ? "active" : ""}" data-tab="combo">组合形态</button>
        <button class="tab ${state.tab === "intraday" ? "active" : ""}" data-tab="intraday">分时形态</button>
        <button class="tab ${state.tab === "method" ? "active" : ""}" data-tab="method">训练方法</button>
        <button class="tab ${state.tab === "drill" ? "active" : ""}" data-tab="drill">双盲练习</button>
        <button class="tab ${state.tab === "library" ? "active" : ""}" data-tab="library">练习库</button>
        <button class="tab ${state.tab === "cases" ? "active" : ""}" data-tab="cases">案例库</button>
        <button class="tab ${state.tab === "long" ? "active" : ""}" data-tab="long">长期走势</button>
        <button class="tab ${state.tab === "mistakes" ? "active" : ""}" data-tab="mistakes">错题本</button>
      </nav>
    </header>
    ${body}
    <p class="note">训练方法参考公开的双盲训练流程整理，不构成投资建议。形态只说明多空力量，不保证随后涨跌。练习库使用近十年A股前复权行情。案例库使用A股及其他市场的真实日K。分时形态使用真实1分钟、3分钟、5分钟和1小时K线。</p>
  `;
  drawVisibleCharts();
  watchLibrary();
  const search = document.querySelector("#library-search");
  if (search && state.library.focusSearch) {
    search.focus();
    search.setSelectionRange(search.value.length, search.value.length);
    state.library.focusSearch = false;
  }
  const caseSearch = document.querySelector("#case-search");
  if (caseSearch && state.cases.focusSearch) {
    caseSearch.focus();
    caseSearch.setSelectionRange(caseSearch.value.length, caseSearch.value.length);
    state.cases.focusSearch = false;
  }
  const intradaySearch = document.querySelector("#intraday-search");
  if (intradaySearch && state.intraday.focusSearch) {
    intradaySearch.focus();
    intradaySearch.setSelectionRange(intradaySearch.value.length, intradaySearch.value.length);
    state.intraday.focusSearch = false;
  }
}

app.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-tab]");
  if (tab) {
    if (state.tab === "single" || state.tab === "combo") state.lessonByTab[state.tab] = state.lessonId;
    state.tab = tab.dataset.tab;
    if (state.tab === "single" || state.tab === "combo") state.lessonId = state.lessonByTab[state.tab];
    if (state.tab === "library" || state.tab === "long") {
      refreshLibrary().then(() => render());
      return;
    }
    if (state.tab === "cases") {
      refreshCases().then(() => render());
      return;
    }
    if (state.tab === "intraday") {
      refreshIntraday().then(() => render());
      return;
    }
    render();
    return;
  }
  const intraPeriod = event.target.closest("[data-intraday-period]");
  if (intraPeriod) {
    state.intraday.period = intraPeriod.dataset.intradayPeriod;
    state.intraday.id = "";
    state.intraday.page = 0;
    if (state.intraday.drill) state.intraday.drill = null;
    render();
    return;
  }
  const intraView = event.target.closest("[data-intraday-view]");
  if (intraView) {
    state.intraday.view = intraView.dataset.intradayView;
    state.intraday.drill = null;
    render();
    return;
  }
  if (event.target.closest("[data-start-intraday]")) {
    startIntradayDrill();
    return;
  }
  const intraAnswer = event.target.closest("[data-intraday-answer]");
  if (intraAnswer) {
    answerIntraday(intraAnswer.dataset.intradayAnswer);
    return;
  }
  if (event.target.closest("[data-intraday-replay]")) {
    advanceIntradayReplay(false);
    return;
  }
  if (event.target.closest("[data-intraday-replay-all]")) {
    advanceIntradayReplay(true);
    return;
  }
  if (event.target.closest("[data-next-intraday]")) {
    if (!fullyIntradayRevealed(state.intraday.drill)) return;
    startIntradayDrill();
    return;
  }
  if (event.target.closest("[data-reset-intraday]")) {
    state.intraday.drill = null;
    state.intraday.view = "home";
    render();
    return;
  }
  const intraPage = event.target.closest("[data-intraday-page]");
  if (intraPage) {
    const next = state.intraday.page + Number(intraPage.dataset.intradayPage);
    const maxPage = Math.max(0, Math.ceil(matchedIntradayCases(state.intraday).length / 40) - 1);
    state.intraday.page = Math.min(maxPage, Math.max(0, next));
    state.intraday.id = "";
    render();
    return;
  }
  const intraCase = event.target.closest("[data-intraday-case]");
  if (intraCase) {
    state.intraday.id = intraCase.dataset.intradayCase;
    render();
    return;
  }
  const intraHide = event.target.closest("[data-intraday-hide]");
  if (intraHide) {
    state.intraday.hideFuture = intraHide.dataset.intradayHide === "1";
    render();
    return;
  }
  const casePage = event.target.closest("[data-case-page]");
  if (casePage) {
    const next = state.cases.page + Number(casePage.dataset.casePage);
    const maxPage = Math.max(0, Math.ceil(matchedCases().length / 40) - 1);
    state.cases.page = Math.min(maxPage, Math.max(0, next));
    state.cases.id = "";
    render();
    return;
  }
  const caseBtn = event.target.closest("[data-case]");
  if (caseBtn) {
    state.cases.id = caseBtn.dataset.case;
    render();
    return;
  }
  const caseHide = event.target.closest("[data-case-hide]");
  if (caseHide) {
    state.cases.hideFuture = caseHide.dataset.caseHide === "1";
    render();
    return;
  }
  const pageBtn = event.target.closest("[data-page]");
  if (pageBtn) {
    const next = state.library.page + Number(pageBtn.dataset.page);
    const maxPage = Math.max(0, Math.ceil(matchedStocks().length / 80) - 1);
    state.library.page = Math.min(maxPage, Math.max(0, next));
    render();
    return;
  }
  const stockBtn = event.target.closest("[data-stock]");
  if (stockBtn) {
    openStock(stockBtn.dataset.stock);
    return;
  }
  const rangeBtn = event.target.closest("[data-range]");
  if (rangeBtn) {
    state.library.range = rangeBtn.dataset.range;
    render();
    return;
  }
  const realStart = event.target.closest("[data-start-real]");
  if (realStart) {
    startRealDrill(realStart.dataset.startReal || "综合");
    return;
  }
  if (event.target.closest("[data-replay]")) {
    advanceReplay(false);
    return;
  }
  if (event.target.closest("[data-replay-all]")) {
    advanceReplay(true);
    return;
  }
  if (event.target.closest("[data-start-long]")) {
    startLongDrill();
    return;
  }
  const longAnswer = event.target.closest("[data-long-answer]");
  if (longAnswer) {
    answerLong(longAnswer.dataset.longAnswer);
    return;
  }
  if (event.target.closest("[data-next-long]")) {
    if (!state.longDrill?.revealed) return;
    startLongDrill();
    return;
  }
  if (event.target.closest("[data-reset-long]")) {
    state.longDrill = null;
    render();
    return;
  }
  const lessonBtn = event.target.closest("[data-lesson]");
  if (lessonBtn) {
    state.lessonId = lessonBtn.dataset.lesson;
    if (state.tab === "single" || state.tab === "combo") state.lessonByTab[state.tab] = state.lessonId;
    render();
    return;
  }
  const start = event.target.closest("[data-start]");
  if (start) {
    startDrill(start.dataset.start);
    return;
  }
  const answer = event.target.closest("[data-answer]");
  if (answer) {
    answerDrill(answer.dataset.answer);
    return;
  }
  if (event.target.closest("[data-next]")) {
    if (!fullyRevealed(state.drill)) return;
    if (state.drill.mode === "real") startRealDrill(state.drill.theme || "综合");
    else startDrill(state.drill.mode || "decision");
    return;
  }
  if (event.target.closest("[data-reset-drill]")) {
    state.drill = null;
    render();
    return;
  }
  if (event.target.closest("[data-clear-history]")) {
    clearHistory();
  }
});

app.addEventListener("change", (event) => {
  if (event.target.id === "case-market") {
    state.cases.market = event.target.value;
    state.cases.id = "";
    state.cases.page = 0;
    render();
    return;
  }
  if (event.target.id === "case-pattern") {
    state.cases.pattern = event.target.value;
    state.cases.id = "";
    state.cases.page = 0;
    render();
    return;
  }
  if (event.target.id === "intraday-pattern") {
    state.intraday.pattern = event.target.value;
    state.intraday.id = "";
    state.intraday.page = 0;
    render();
    return;
  }
  const field = event.target.closest("select");
  if (!field || !state.drill) return;
  state.drill.decision[field.name] = field.value;
});

app.addEventListener("input", (event) => {
  if (event.target.name === "reason" && state.drill) {
    state.drill.decision.reason = event.target.value;
    return;
  }
  if (event.target.id === "case-search") {
    state.cases.query = event.target.value;
    state.cases.id = "";
    state.cases.page = 0;
    state.cases.focusSearch = true;
    render();
    return;
  }
  if (event.target.id === "intraday-search") {
    state.intraday.query = event.target.value;
    state.intraday.id = "";
    state.intraday.page = 0;
    state.intraday.focusSearch = true;
    render();
    return;
  }
  if (event.target.id !== "library-search") return;
  state.library.query = event.target.value;
  state.library.page = 0;
  state.library.focusSearch = true;
  render();
});

app.addEventListener("submit", (event) => {
  if (event.target.id !== "decision-form") return;
  event.preventDefault();
  submitDecision();
});

window.addEventListener("resize", () => drawVisibleCharts());

window.addEventListener("keydown", (event) => {
  if (event.target instanceof Element && event.target.closest("input, select, textarea")) return;
  const key = event.key.toLowerCase();
  if (state.tab === "drill" && state.drill && !state.drill.revealed && state.drill.mode !== "decision" && state.drill.mode !== "real") {
    const index = Number(key) - 1;
    if (index >= 0 && index < state.drill.choices.length) {
      answerDrill(state.drill.choices[index]);
    }
  }
  if (state.tab === "intraday" && state.intraday.drill && !state.intraday.drill.revealed) {
    const index = Number(key) - 1;
    if (index >= 0 && index < state.intraday.drill.choices.length) {
      answerIntraday(state.intraday.drill.choices[index]);
    }
  }
  if (state.tab === "long" && state.longDrill && !state.longDrill.revealed) {
    const map = { 1: "上升", 2: "下降", 3: "震荡" };
    if (map[key]) answerLong(map[key]);
  }
  if ((key === "n" || key === "enter") && state.tab === "drill" && state.drill?.revealed) {
    if ((state.drill.mode === "decision" || state.drill.mode === "real") && !fullyRevealed(state.drill)) {
      advanceReplay(false);
      return;
    }
    if (!fullyRevealed(state.drill)) return;
    if (state.drill.mode === "real") startRealDrill(state.drill.theme || "综合");
    else startDrill(state.drill.mode || "decision");
  }
  if ((key === "n" || key === "enter") && state.tab === "long" && state.longDrill?.revealed) {
    startLongDrill();
  }
  if ((key === "n" || key === "enter") && state.tab === "intraday" && state.intraday.drill?.revealed) {
    if (!fullyIntradayRevealed(state.intraday.drill)) {
      advanceIntradayReplay(false);
      return;
    }
    startIntradayDrill();
  }
});

render();
