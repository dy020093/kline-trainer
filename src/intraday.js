import { allLessons, similarGroups } from "./lessons.js";
import { barsToCandles, normalizeQuery } from "./market.js";

export const PERIODS = [
  { id: "全部", label: "全部周期" },
  { id: "1m", label: "1分钟" },
  { id: "3m", label: "3分钟" },
  { id: "5m", label: "5分钟" },
  { id: "60m", label: "1小时" }
];

export const PERIOD_NOTES = {
  "1m": "1分钟K线更新最快，同一形态出现得更密。先看它落在开盘后、午盘还是尾盘，再比较实体和影线。",
  "3m": "3分钟K线由连续1分钟合成，能滤掉一部分跳动，仍适合观察短线多空转换。",
  "5m": "5分钟是常用短线周期。形态要放回当天已经走完的这一段里看，单根K线只说明这一小段谁更强。",
  "60m": "A股1小时K线按交易时段划分，常见时点是10:30、11:30、14:00、15:00。它比分钟线更接近一段完整的多空较量。"
};

export function periodLabel(period) {
  return PERIODS.find((item) => item.id === period)?.label || period;
}

export function periodNote(period) {
  return PERIOD_NOTES[period] || "同一套日本蜡烛图读法可以放到不同周期上练，先看位置，再看形态。";
}

export function lessonByName(name) {
  return allLessons.find((item) => item.name === name) || null;
}

export function similarNames(name) {
  const group = similarGroups.find((names) => names.includes(name)) || [];
  const pool = group.filter((item) => item !== name);
  const fallback = allLessons.map((item) => item.name).filter((item) => item !== name && !pool.includes(item));
  return shuffle([...pool, ...fallback]).slice(0, 3);
}

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function emptyIntradayState() {
  return {
    data: { cases: [], periods: [], patterns: [], count: 0, periodLabels: {} },
    period: "全部",
    pattern: "全部",
    query: "",
    id: "",
    page: 0,
    hideFuture: true,
    loading: false,
    error: "",
    focusSearch: false,
    view: "home",
    drill: null
  };
}

export function matchedIntradayCases(store) {
  const query = normalizeQuery(store.query);
  return (store.data.cases || []).filter((item) => {
    if (store.period !== "全部" && item.period !== store.period) return false;
    if (store.pattern !== "全部" && item.pattern !== store.pattern) return false;
    if (!query) return true;
    return [item.code, item.name, item.pattern, item.periodLabel, item.date].some((value) => normalizeQuery(value).includes(query));
  });
}

export function currentIntradayCase(store) {
  const list = matchedIntradayCases(store);
  return list.find((item) => item.id === store.id) || list[0] || null;
}

export function pagedIntradayCases(store) {
  const start = store.page * 40;
  return matchedIntradayCases(store).slice(start, start + 40);
}

export function caseCandles(item, hideFuture) {
  const candles = barsToCandles(item.bars || []);
  if (!hideFuture) return candles;
  return candles.slice(0, (item.patternIndex || 0) + 1);
}

export function buildIntradayDrill(store) {
  const pool = matchedIntradayCases({ ...store, pattern: "全部", query: "" });
  if (!pool.length) return null;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const visible = caseCandles(item, true);
  const future = barsToCandles(item.bars || []).slice((item.patternIndex || 0) + 1);
  return {
    item,
    visible,
    future,
    choices: shuffle([item.pattern, ...similarNames(item.pattern)]),
    picked: "",
    revealed: false,
    shownFuture: 0
  };
}

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function periodButtons(store) {
  return `
    <div class="actions period-bar">
      ${PERIODS.map((item) => `
        <button class="btn ${store.period === item.id ? "primary" : ""}" data-intraday-period="${item.id}">${item.label}</button>
      `).join("")}
    </div>
  `;
}

export function renderIntraday(store, scoreboardHtml) {
  if (store.drill) return renderIntradayDrill(store, scoreboardHtml);
  if (store.view === "browse") return renderIntradayBrowse(store);
  const data = store.data || { count: 0 };
  return `
    ${scoreboardHtml}
    <section class="drill">
      <h2>分时形态练习</h2>
      <p>把日本蜡烛图的单根和组合形态，放到真实的1分钟、3分钟、5分钟和1小时K线上练。名称、时间和后市先藏起来，先判断这组K线最接近哪种形态。</p>
      <p class="note">同一形态在不同周期上读法相同：先看出现前是上涨、下跌还是震荡，再看实体和影线。短周期噪音更多，1小时线更接近一段完整较量。练习只用于训练，不构成投资建议。</p>
      ${periodButtons(store)}
      <div class="meta">
        <span class="pill">案例 ${data.count || 0}</span>
        <span class="pill">当前周期 ${periodLabel(store.period)}</span>
        <span class="pill">覆盖 ${matchedIntradayCases({ ...store, pattern: "全部", query: "" }).length} 题</span>
      </div>
      <div class="actions">
        <button class="btn primary" data-start-intraday="1">开始认形态</button>
        <button class="btn" data-intraday-view="browse">浏览分时案例</button>
      </div>
      ${store.loading ? `<p class="note">正在读取分时案例…</p>` : ""}
      ${store.error ? `<p class="form-error">${escapeHtml(store.error)}</p>` : ""}
    </section>
    <div class="guides">
      ${["1m", "3m", "5m", "60m"].map((period) => `
        <article class="guide">
          <h2>${periodLabel(period)}</h2>
          <ul><li>${periodNote(period)}</li></ul>
        </article>
      `).join("")}
    </div>
  `;
}

function renderIntradayDrill(store, scoreboardHtml) {
  const drill = store.drill;
  const item = drill.item;
  const lesson = lessonByName(item.pattern);
  const revealed = drill.revealed;
  const shown = drill.shownFuture || 0;
  const fully = revealed && shown >= drill.future.length;
  return `
    ${scoreboardHtml}
    <div class="drill-grid">
      <section class="drill">
        <div class="hidden-meta">
          <span>标的：${fully ? `${item.code} ${escapeHtml(item.name)}` : "已隐藏"}</span>
          <span>时间：${fully ? escapeHtml(item.date) : "已隐藏"}</span>
          <span>周期：${escapeHtml(item.periodLabel || periodLabel(item.period))}</span>
        </div>
        <h2>这组${escapeHtml(item.periodLabel || periodLabel(item.period))}K线最接近哪种形态？</h2>
        <div class="chart-wrap tall"><canvas id="intraday-chart"></canvas></div>
        ${fully
          ? `<p>揭晓：${escapeHtml(item.pattern)}。出现前更接近${escapeHtml(item.prior)}。${lesson ? escapeHtml(lesson.summary) : ""}</p>
             <p class="note">${lesson ? escapeHtml(lesson.context) : ""} ${periodNote(item.period)}</p>
             <p class="note">虚线右侧是随后 ${drill.future.length} 根真实${escapeHtml(item.periodLabel)}K线${item.futureChange == null ? "" : `，收盘变动 ${item.futureChange > 0 ? "+" : ""}${item.futureChange}%`}。后市只作对照，形态不保证随后涨跌。</p>`
          : revealed
            ? `<p>本题形态：${escapeHtml(item.pattern)}。${lesson ? escapeHtml(lesson.meaning) : ""}</p>
               <p class="note">后市正在逐根揭晓，已显示 ${shown} / ${drill.future.length} 根。名称和时间仍隐藏。</p>`
            : `<p class="note">先看它出现在上涨还是下跌里，再比较实体和影线。周期已经标出，名称和时间先藏着。可用键盘 1 到 4 作答。</p>`}
      </section>
      <section class="drill">
        <h2>作答</h2>
        <div class="choices">
          ${drill.choices.map((choice) => {
            let cls = "choice";
            if (revealed && choice === item.pattern) cls += " correct";
            if (revealed && choice === drill.picked && choice !== item.pattern) cls += " wrong";
            return `<button class="${cls}" data-intraday-answer="${escapeHtml(choice)}" ${revealed ? "disabled" : ""}>${escapeHtml(choice)}</button>`;
          }).join("")}
        </div>
        ${revealed ? `<p>本题形态：${escapeHtml(item.pattern)}。</p>` : ""}
        <div class="actions">
          ${revealed && !fully ? `
            <button class="btn primary" data-intraday-replay="1">下一根</button>
            <button class="btn" data-intraday-replay-all="1">看完后市</button>
          ` : ""}
          <button class="btn primary" data-next-intraday="1" ${fully ? "" : "disabled"}>下一题</button>
          <button class="btn" data-reset-intraday="1">返回练习首页</button>
        </div>
      </section>
    </div>
  `;
}

function renderIntradayBrowse(store) {
  const data = store.data || { cases: [], patterns: [], count: 0 };
  const list = matchedIntradayCases(store);
  const item = currentIntradayCase(store);
  const hideFuture = store.hideFuture;
  const patterns = ["全部", ...(data.patterns || [])];
  return `
    <div class="scoreboard library-meta">
      分时案例 <strong>${data.count || 0}</strong> 条，来自真实1分钟、3分钟、5分钟和1小时K线。
      3分钟由1分钟合成。随后涨跌只作对照，不构成投资建议。
    </div>
    ${periodButtons(store)}
    <div class="layout">
      <aside class="list">
        <div class="filters">
          <select id="intraday-pattern">
            ${patterns.map((name) => `<option value="${escapeHtml(name)}" ${name === store.pattern ? "selected" : ""}>${escapeHtml(name)}</option>`).join("")}
          </select>
        </div>
        <input class="search" id="intraday-search" value="${escapeHtml(store.query)}" placeholder="搜索代码、名称或形态" />
        <p class="note">当前 ${list.length} 条，第 ${store.page + 1} 页</p>
        ${pagedIntradayCases(store).map((entry, index) => `
          <button data-intraday-case="${escapeHtml(entry.id)}" class="${item && entry.id === item.id ? "active" : ""}">${escapeHtml(entry.pattern)} · ${escapeHtml(entry.periodLabel)} · ${hideFuture ? `案例 ${store.page * 40 + index + 1}` : `${escapeHtml(entry.code)} ${escapeHtml(entry.name)}`}</button>
        `).join("") || `<p class="note">${store.loading ? "正在读取案例…" : "没有符合条件的案例。"}</p>`}
        <div class="actions">
          <button class="btn" data-intraday-page="-1" ${store.page <= 0 ? "disabled" : ""}>上一页</button>
          <button class="btn" data-intraday-page="1" ${(store.page + 1) * 40 >= list.length ? "disabled" : ""}>下一页</button>
        </div>
      </aside>
      <section class="detail">
        ${item ? `
          <h2>${escapeHtml(item.pattern)}</h2>
          <div class="meta">
            <span class="pill">${escapeHtml(item.periodLabel)}</span>
            <span class="pill">形态前走势 ${escapeHtml(item.prior)}</span>
            <span class="pill">${hideFuture ? "名称和后市已隐藏" : `${escapeHtml(item.code)} ${escapeHtml(item.name)}`}</span>
            <span class="pill">${hideFuture ? "时间已隐藏" : escapeHtml(item.date)}</span>
            ${hideFuture || item.futureChange == null ? "" : `<span class="pill ${item.futureChange > 0 ? "up" : item.futureChange < 0 ? "down" : "flat"}">随后 ${item.futureChange > 0 ? "+" : ""}${item.futureChange}%</span>`}
          </div>
          <div class="actions">
            <button class="btn ${hideFuture ? "primary" : ""}" data-intraday-hide="1">先藏后市</button>
            <button class="btn ${hideFuture ? "" : "primary"}" data-intraday-hide="0">揭晓名称和后市</button>
            <button class="btn" data-intraday-view="home">返回练习首页</button>
          </div>
          <div class="chart-wrap tall"><canvas id="intraday-chart"></canvas></div>
          <p>先看形态出现前是上涨、下跌还是震荡，再看这根或这组K线的实体和影线。名称、时间和随后走势可以先藏起来，自己判断后再揭晓。</p>
          <p class="note">${periodNote(item.period)}</p>
        ` : `
          <h2>分时案例</h2>
          <p>这里收录从真实分钟线和小时线里扫出的日本蜡烛图形态。可按周期和形态筛选。</p>
          <div class="actions"><button class="btn" data-intraday-view="home">返回练习首页</button></div>
          ${store.loading ? `<p class="note">正在读取案例…</p>` : ""}
          ${store.error ? `<p class="form-error">${escapeHtml(store.error)}</p>` : ""}
        `}
      </section>
    </div>
  `;
}
