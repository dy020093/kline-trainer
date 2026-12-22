import { comboLessons, singleLessons, allLessons, similarGroups } from "./lessons.js";
import { guides } from "./guides.js";
import { drawChart, displayCandles, scalePattern } from "./chart.js";
import { barsToCandles, classifyTrend, loadStatus, loadStock, loadUniverse, normalizeQuery, toWeekly, trendText } from "./market.js";

const state = {
  tab: "single",
  lessonId: singleLessons[0].id,
  lessonByTab: { single: singleLessons[0].id, combo: comboLessons[0].id },
  drill: null,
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
    return raw;
  }
  return {
    pattern: { asked: raw?.asked || 0, correct: raw?.correct || 0 },
    decision: { asked: 0, correct: 0 },
    long: { asked: 0, correct: 0 },
    real: { asked: 0, correct: 0 }
  };
}

if (!state.score.long) state.score.long = { asked: 0, correct: 0 };
if (!state.score.real) state.score.real = { asked: 0, correct: 0 };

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
    decision: { trend: "", action: "", stop: "" },
    formError: "",
    review: [],
    revealed: false
  };
  render();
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

function submitDecision() {
  const drill = state.drill;
  if (!drill || drill.revealed || (drill.mode !== "decision" && drill.mode !== "real")) return;
  const { trend, action, stop } = drill.decision;
  if (!trend || !action || !stop) {
    drill.formError = "趋势、动作和失效位置都选完，再揭晓。";
    render();
    return;
  }
  const review = [];
  if (trend !== drill.prior) review.push(`趋势看偏了：这段可见行情更接近${drill.prior}。`);
  const bias = drill.mode === "real" ? realBias(drill.prior) : drill.lesson.bias;
  if (!alignedAction(bias, action)) review.push(actionMistake(bias, action));
  const needStop = requiredStop(action);
  if (needStop && stop !== needStop) {
    review.push(stop === "没写止损"
      ? "动手前没有写失效位置。T+1 当天不能卖出，这条要先写下来。"
      : `失效位置和动作不一致。${action}时应先看“${needStop}”。`);
    addMistake(stop === "没写止损" ? "没有止损" : "止损位置不对", `${drill.mode === "real" ? drill.stock.code : drill.lesson.name}出现时选择了${action}`, `下一笔${action}前，先写明${needStop}就承认看错。`);
  }
  drill.review = review;
  drill.formError = "";
  drill.revealed = true;
  const bucket = drill.mode === "real" ? state.score.real : state.score.decision;
  bucket.asked += 1;
  if (review.length === 0) bucket.correct += 1;
  saveScore();
  render();
}

function realBias(trend) {
  if (trend === "上涨") return "up";
  if (trend === "下跌") return "down";
  return "flat";
}

function alignedAction(bias, action) {
  if (bias === "up") return action === "买入" || action === "观望";
  if (bias === "down") return action === "卖出或减仓" || action === "观望";
  return action === "观望";
}

function actionMistake(bias, action) {
  if (bias === "down" && action === "买入") {
    addMistake("追涨", "上涨末端或冲高回落时买入", "下一次遇到连续上攻，先等它是否跌回前高。");
    return "这个位置买入，更像追在冲高之后。";
  }
  if (bias === "flat" && action === "买入") {
    addMistake("冲动交易", "方向不清时仍买入", "震荡里默认观望，除非失效位置和目标都写得清。");
    return "方向不清时买入，属于冲动单。";
  }
  if (bias === "up" && action === "卖出或减仓") {
    addMistake("卖早", "下跌后的转强结构里卖出", "先看随后K线有没有跌破这根K线低点，再决定是否离场。");
    return "下跌后的转强结构里卖出，可能卖得过早。";
  }
  addMistake("逆势动作", `这段行情里选择了${action}`, "动作要和形态出现前的趋势位置对得上。");
  return "这个动作和形态出现的位置对不上。";
}

function addMistake(type, trigger, next) {
  state.mistakes.unshift({
    type,
    trigger,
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
  return `<div class="scoreboard">认形态 <strong>${pattern.correct}/${pattern.asked}</strong>，通过率 <strong>${rateOf(pattern)}%</strong>。决策 <strong>${decision.correct}/${decision.asked}</strong>，通过率 <strong>${rateOf(decision)}%</strong>。真实日K <strong>${real.correct}/${real.asked}</strong>，通过率 <strong>${rateOf(real)}%</strong>。长期走势 <strong>${long.correct}/${long.asked}</strong>，通过率 <strong>${rateOf(long)}%</strong>。</div>`;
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
    return `<section class="drill"><h2>错题本</h2><p>还没有记录。双盲练习里看错形态、追涨、没写止损，以及长期走势看偏，都会记到这里，用来决定下一轮练什么。</p></section>`;
  }
  const counts = {};
  state.mistakes.forEach((item) => {
    counts[item.type] = (counts[item.type] || 0) + 1;
  });
  const summary = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([type, count]) => `<span class="pill">${type} ${count}</span>`)
    .join("");
  return `
    <div class="scoreboard meta">${summary}</div>
    <div class="mistake-list">
      ${state.mistakes.map((item) => `
        <article class="mistake">
          <h3>${item.type}</h3>
          <p>触发：${item.trigger}</p>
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
        <p>标的和还没走出的K线都会藏起来。可以只认形态，也可以按实盘顺序做决策：先看形态出现前的趋势，再写动作和失效位置，最后才揭晓。揭晓后的走势是示意，不一定顺着形态方向。真实日K双盲会从近十年A股库抽一段真实行情。</p>
        <div class="actions">
          <button class="btn primary" data-start="decision">开始决策训练</button>
          <button class="btn" data-start="mixed">只认形态</button>
          <button class="btn" data-start="combo">只练组合</button>
          <button class="btn" data-start-real="1">真实日K双盲</button>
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
          <span>标的：${drill.revealed && drill.mode === "real" ? `${drill.stock.code} ${escapeHtml(drill.stock.name)}` : "已隐藏"}</span>
          <span>日期：${drill.revealed && drill.mode === "real" ? `${drill.visible[0].date} 至 ${drill.future.at(-1).date}` : "已隐藏"}</span>
          <span>周期：${drill.mode === "real" ? "真实日K" : "日K示意"}</span>
        </div>
        <h2>${drill.mode === "decision" || drill.mode === "real" ? "只根据已走出的K线做决定" : "这组K线最接近哪种形态？"}</h2>
        <div class="chart-wrap tall"><canvas id="drill-chart"></canvas></div>
        ${drill.revealed
          ? drill.mode === "real"
            ? `<p>揭晓：${drill.stock.code} ${escapeHtml(drill.stock.name)}。可见段从 ${drill.visible[0].date} 到 ${drill.visible.at(-1).date}，这段更接近${drill.prior}。</p>
               <p class="note">虚线右侧是随后 ${drill.future.length} 个交易日的真实走势，收盘变动 ${drill.futureChange}%。先复盘当时的判断，再看后面有没有延续。</p>`
            : `<p>${drill.lesson.summary}</p><p class="note">${drill.lesson.context}</p><p class="note">${drill.failed ? "这段示意后市没有顺着形态的常见方向走，形态失败也要算进复盘。" : "这段示意后市顺着形态的常见方向走，仍不代表实盘一定如此。"}</p>`
          : `<p class="note">揭晓前不要猜名称。先看这段是涨是跌，再看最后几根有没有收回关键价位。可用键盘 1 到 4 作答，揭晓后按 N 进入下一题。</p>`}
      </section>
      <section class="drill">
        <h2>${drill.mode === "decision" || drill.mode === "real" ? "决策" : "作答"}</h2>
        ${decisionBlock}
        <div class="actions">
          <button class="btn primary" data-next="1" ${drill.revealed ? "" : "disabled"}>下一题</button>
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
        <label>形态出现前，这段行情更接近
          <select name="trend">
            ${optionList(["上涨", "下跌", "震荡"], drill.decision.trend)}
          </select>
        </label>
        <label>动作
          <select name="action">
            ${optionList(["观望", "买入", "卖出或减仓"], drill.decision.action)}
          </select>
        </label>
        <label>失效位置
          <select name="stop">
            ${optionList(["跌破最近低点", "升破最近高点", "没写止损"], drill.decision.stop)}
          </select>
        </label>
        ${drill.formError ? `<p class="form-error">${drill.formError}</p>` : ""}
        <button class="btn primary" type="submit">揭晓并复盘</button>
      </form>
    `;
  }
  const notes = drill.review.length ? drill.review.map((item) => `<li>${item}</li>`).join("") : "<li>趋势、动作和失效位置都说得通。观望也算通过，只要没有逆着位置动手。</li>";
  if (drill.mode === "real") {
    return `<p>揭晓后对照：可见段更接近${drill.prior}。</p><ul>${notes}</ul>`;
  }
  return `<p>揭晓形态：${drill.lesson.name}。形态出现前：${drill.prior}。</p><ul>${notes}</ul>`;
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

async function startRealDrill() {
  state.library.error = "";
  await refreshLibrary();
  const pool = (state.library.universe.stocks || []).filter((item) => item.bars >= 80);
  if (!pool.length) {
    state.library.error = "练习库里还没有足够的日K。";
    render();
    return;
  }
  for (let attempt = 0; attempt < 8; attempt += 1) {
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
      const futureChange = (((future.at(-1).c - visible.at(-1).c) / visible.at(-1).c) * 100).toFixed(1);
      state.drill = {
        mode: "real",
        stock,
        prior: trendText(visible),
        visible,
        future,
        futureChange,
        decision: { trend: "", action: "", stop: "" },
        formError: "",
        review: [],
        revealed: false
      };
      render();
      return;
    } catch {
      continue;
    }
  }
  state.library.error = "暂时抽不出一段完整的真实日K，请稍后再试。";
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
    const revealed = state.drill.revealed;
    const candles = revealed ? [...state.drill.visible, ...state.drill.future] : state.drill.visible;
    drawChart(drillCanvas, candles, {
      caption: revealed
        ? state.drill.mode === "real" ? "虚线右侧是揭晓后的真实后市" : "虚线右侧是揭晓后的示意后市"
        : "标的、日期和后市已隐藏",
      revealFrom: revealed ? state.drill.visible.length : null,
      volume: state.drill.mode === "real",
      showDates: revealed && state.drill.mode === "real"
    });
  }
  const libraryCanvas = document.querySelector("#library-chart");
  if (libraryCanvas && state.library.stock) {
    const candles = rangeCandles(barsToCandles(state.library.stock.bars || []));
    const first = candles[0]?.date || "";
    const last = candles.at(-1)?.date || "";
    drawChart(libraryCanvas, candles, { caption: `${first} 至 ${last}，前复权日K`, volume: true, showDates: true });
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
            : renderLearn();
  app.innerHTML = `
    <header class="top">
      <div class="brand">
        <h1>K线训练</h1>
        <p>先认单根和组合，再用双盲做决策：藏起标的和后市，写下动作与失效位置后再揭晓。红涨绿跌。</p>
      </div>
      <nav class="tabs">
        <button class="tab ${state.tab === "single" ? "active" : ""}" data-tab="single">单根K线</button>
        <button class="tab ${state.tab === "combo" ? "active" : ""}" data-tab="combo">组合形态</button>
        <button class="tab ${state.tab === "method" ? "active" : ""}" data-tab="method">训练方法</button>
        <button class="tab ${state.tab === "drill" ? "active" : ""}" data-tab="drill">双盲练习</button>
        <button class="tab ${state.tab === "library" ? "active" : ""}" data-tab="library">练习库</button>
        <button class="tab ${state.tab === "long" ? "active" : ""}" data-tab="long">长期走势</button>
        <button class="tab ${state.tab === "mistakes" ? "active" : ""}" data-tab="mistakes">错题本</button>
      </nav>
    </header>
    ${body}
    <p class="note">训练方法参考公开的双盲训练流程整理，不构成投资建议。形态只说明多空力量，不保证随后涨跌。练习库使用近十年A股前复权行情。</p>
  `;
  drawVisibleCharts();
  watchLibrary();
  const search = document.querySelector("#library-search");
  if (search && state.library.focusSearch) {
    search.focus();
    search.setSelectionRange(search.value.length, search.value.length);
    state.library.focusSearch = false;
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
  if (event.target.closest("[data-start-real]")) {
    startRealDrill();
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
    if (!state.drill?.revealed) return;
    if (state.drill.mode === "real") startRealDrill();
    else startDrill(state.drill.mode || "decision");
    return;
  }
  if (event.target.closest("[data-reset-drill]")) {
    state.drill = null;
    render();
  }
});

app.addEventListener("change", (event) => {
  const field = event.target.closest("select");
  if (!field || !state.drill) return;
  state.drill.decision[field.name] = field.value;
});

app.addEventListener("input", (event) => {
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
  if (state.tab === "long" && state.longDrill && !state.longDrill.revealed) {
    const map = { 1: "上升", 2: "下降", 3: "震荡" };
    if (map[key]) answerLong(map[key]);
  }
  if ((key === "n" || key === "enter") && state.tab === "drill" && state.drill?.revealed) {
    if (state.drill.mode === "real") startRealDrill();
    else startDrill(state.drill.mode || "decision");
  }
  if ((key === "n" || key === "enter") && state.tab === "long" && state.longDrill?.revealed) {
    startLongDrill();
  }
});

render();
