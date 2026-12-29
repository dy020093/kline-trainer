"""Download minute/hour bars and collect Japanese candlestick cases."""

import json
import re
import time
import urllib.request
from datetime import date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "public" / "data"
CACHE_DIR = DATA / "intraday"
OUT = DATA / "intraday-cases.json"
UNIVERSE = DATA / "universe.json"
HEADERS = {"User-Agent": "Mozilla/5.0", "Referer": "https://finance.sina.com.cn"}
PER_PATTERN = 8
PERIODS = {
    "1m": {"label": "1分钟", "scale": 1, "datalen": 1500, "lead": 40, "future": 15, "lookback": 24, "floor": 0.003},
    "3m": {"label": "3分钟", "lead": 32, "future": 12, "lookback": 20, "floor": 0.004},
    "5m": {"label": "5分钟", "scale": 5, "datalen": 1500, "lead": 28, "future": 10, "lookback": 16, "floor": 0.005},
    "60m": {"label": "1小时", "scale": 60, "datalen": 1500, "lead": 24, "future": 8, "lookback": 12, "floor": 0.012},
}
PATTERN_RANK = [
    "早晨之星", "黄昏之星", "红三兵", "三只乌鸦",
    "看涨吞没", "看跌吞没", "刺透形态", "乌云盖顶",
    "看涨孕线", "看跌孕线", "平头顶部", "平头底部",
    "锤子线", "上吊线", "倒锤子线", "射击之星",
    "蜻蜓线", "墓碑线", "十字星", "大阳线", "大阴线",
]
PREFERRED = [
    "600519", "000001", "000333", "601318", "300750", "688981", "002594",
    "600036", "000858", "601012", "000651", "600276", "601888", "002415",
    "300059", "688041", "601398", "600900", "000568", "002475", "601166",
    "600030", "000063", "002371", "300760", "601899", "600887", "000725",
    "603259", "688111", "300124", "002230", "601288", "600000", "000002",
    "002714", "300015", "600309", "601668", "688012",
]


def get_bytes(url, retries=4):
    last_error = None
    for attempt in range(retries):
        try:
            request = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(request, timeout=25) as response:
                return response.read()
        except Exception as error:  # noqa: BLE001
            last_error = error
            time.sleep(0.4 * (attempt + 1))
    raise RuntimeError(f"request failed: {url}") from last_error


def sina_symbol(stock):
    market = stock.get("market") or ("sh" if stock["code"].startswith("6") else "sz")
    return f"{market}{stock['code']}"


def normalize_bar(stamp, open_, high, low, close, volume):
    if min(open_, high, low, close) <= 0:
        return None
    high = max(high, open_, close)
    low = min(low, open_, close)
    return [stamp, round(open_, 3), round(high, 3), round(low, 3), round(close, 3), float(volume or 0)]


def parse_sina(text):
    match = re.search(r"\((\[.*\])\)", text, re.S)
    if not match:
        return []
    bars = []
    for row in json.loads(match.group(1)):
        stamp = str(row.get("day") or "")
        if len(stamp) < 16:
            continue
        bar = normalize_bar(
            stamp[:16],
            float(row["open"]),
            float(row["high"]),
            float(row["low"]),
            float(row["close"]),
            row.get("volume") or 0,
        )
        if bar:
            bars.append(bar)
    bars.sort(key=lambda item: item[0])
    return bars


def fetch_sina(stock, scale, datalen):
    symbol = sina_symbol(stock)
    url = (
        "https://quotes.sina.cn/cn/api/jsonp_v2.php/var=/CN_MarketDataService.getKLineData"
        f"?symbol={symbol}&scale={scale}&ma=no&datalen={datalen}"
    )
    return parse_sina(get_bytes(url).decode("utf-8", "ignore"))


def parse_tencent_time(text):
    raw = str(text)
    if len(raw) >= 12 and raw.isdigit():
        return f"{raw[0:4]}-{raw[4:6]}-{raw[6:8]} {raw[8:10]}:{raw[10:12]}"
    return raw


def fetch_tencent(stock, period, count=320):
    symbol = sina_symbol(stock)
    url = f"https://ifzq.gtimg.cn/appstock/app/kline/mkline?param={symbol},{period},,{count}"
    payload = json.loads(get_bytes(url).decode("utf-8"))
    node = ((payload.get("data") or {}).get(symbol) or {})
    rows = node.get(period) or []
    bars = []
    for row in rows:
        if len(row) < 6:
            continue
        bar = normalize_bar(
            parse_tencent_time(row[0]),
            float(row[1]),
            float(row[3]),
            float(row[4]),
            float(row[2]),
            float(row[5]) * 100,
        )
        if bar:
            bars.append(bar)
    bars.sort(key=lambda item: item[0])
    return bars


def drop_live_bar(bars):
    if not bars:
        return bars
    now = datetime.now()
    last = bars[-1][0]
    if last[:10] == now.strftime("%Y-%m-%d") and now.strftime("%H:%M") < "15:00":
        return bars[:-1]
    return bars


def session_key(stamp):
    day, hm = stamp[:10], stamp[11:16]
    if hm <= "11:30":
        return day, "am"
    return day, "pm"


def aggregate_ohlc(chunk):
    return [
        chunk[-1][0],
        chunk[0][1],
        max(item[2] for item in chunk),
        min(item[3] for item in chunk),
        chunk[-1][4],
        sum(item[5] for item in chunk),
    ]


def to_3m(bars_1m):
    out = []
    bucket = []
    current = None
    for bar in bars_1m:
        key = session_key(bar[0])
        if current is None:
            current = key
        if key != current:
            out.extend(flush_3m(bucket))
            bucket = []
            current = key
        bucket.append(bar)
    out.extend(flush_3m(bucket))
    return out


def flush_3m(bucket):
    bars = []
    for index in range(0, len(bucket) - len(bucket) % 3, 3):
        bars.append(aggregate_ohlc(bucket[index:index + 3]))
    leftover = bucket[len(bucket) - len(bucket) % 3:]
    if leftover:
        bars.append(aggregate_ohlc(leftover))
    return bars


def load_universe():
    if not UNIVERSE.exists():
        return []
    payload = json.loads(UNIVERSE.read_text(encoding="utf-8"))
    return payload.get("stocks") or []


def pick_stocks():
    universe = {item["code"]: item for item in load_universe()}
    chosen = []
    for code in PREFERRED:
        item = universe.get(code)
        if item:
            chosen.append(item)
        else:
            market = "sh" if code.startswith("6") else "sz"
            chosen.append({"code": code, "name": code, "market": market})
    return chosen


def cache_path(code):
    return CACHE_DIR / f"{code}.json"


def load_cache(code):
    path = cache_path(code)
    if not path.exists():
        return None
    payload = json.loads(path.read_text(encoding="utf-8"))
    if payload.get("updated") != date.today().isoformat():
        return None
    return payload


def fetch_period(stock, period):
    spec = PERIODS[period]
    errors = []
    if period != "3m":
        try:
            bars = drop_live_bar(fetch_sina(stock, spec["scale"], spec["datalen"]))
            if len(bars) >= 80:
                return bars, "sina"
        except Exception as error:  # noqa: BLE001
            errors.append(f"sina: {error}")
        tencent_period = {"1m": "m1", "5m": "m5", "60m": "m60"}[period]
        try:
            bars = drop_live_bar(fetch_tencent(stock, tencent_period))
            if len(bars) >= 80:
                return bars, "tencent"
        except Exception as error:  # noqa: BLE001
            errors.append(f"tencent: {error}")
        raise RuntimeError("; ".join(errors) or f"{period} empty")
    raise RuntimeError("3m is aggregated")


def download_stock(stock):
    cached = load_cache(stock["code"])
    if cached:
        return cached
    record = {
        "code": stock["code"],
        "name": stock.get("name") or stock["code"],
        "market": stock.get("market") or ("sh" if stock["code"].startswith("6") else "sz"),
        "updated": date.today().isoformat(),
        "source": {},
        "periods": {},
    }
    bars_1m, source_1m = fetch_period(stock, "1m")
    record["periods"]["1m"] = bars_1m
    record["source"]["1m"] = source_1m
    record["periods"]["3m"] = to_3m(bars_1m)
    record["source"]["3m"] = f"{source_1m}-agg"
    time.sleep(0.16)
    for period in ("5m", "60m"):
        bars, source = fetch_period(stock, period)
        record["periods"][period] = bars
        record["source"][period] = source
        time.sleep(0.16)
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache_path(stock["code"]).write_text(json.dumps(record, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return record


def body(bar):
    return abs(bar[4] - bar[1])


def span(bar):
    return max(bar[2] - bar[3], 1e-9)


def upper(bar):
    return bar[2] - max(bar[1], bar[4])


def lower(bar):
    return min(bar[1], bar[4]) - bar[3]


def bull(bar):
    return bar[4] > bar[1]


def bear(bar):
    return bar[4] < bar[1]


def avg_body(bars, index, lookback=10):
    window = bars[max(0, index - lookback):index]
    if not window:
        return body(bars[index])
    return sum(body(item) for item in window) / len(window)


def avg_span(bars, index, lookback=10):
    window = bars[max(0, index - lookback):index]
    if not window:
        return span(bars[index])
    return sum(span(item) for item in window) / len(window)


def same_day(bars, index, count):
    if index < count - 1:
        return False
    day = bars[index][0][:10]
    return all(bars[index - offset][0][:10] == day for offset in range(count))


def prior_trend(bars, index, period):
    spec = PERIODS[period]
    start = max(0, index - spec["lookback"])
    if index - start < 6:
        return "震荡"
    change = (bars[index - 1][4] - bars[start][4]) / max(bars[start][4], 1e-9)
    window = bars[start:index]
    typical = sum(span(item) / max(item[4], 1e-9) for item in window) / len(window)
    thresh = max(spec["floor"], typical * 2.2)
    if change > thresh:
        return "上涨"
    if change < -thresh:
        return "下跌"
    return "震荡"


def detect_at(bars, index, period):
    found = []
    bar = bars[index]
    trend = prior_trend(bars, index, period)
    typical = max(avg_body(bars, index), span(bar) * 0.15)
    typical_span = max(avg_span(bars, index), span(bar) * 0.2)
    if bull(bar) and body(bar) >= typical * 1.6 and body(bar) / span(bar) >= 0.65:
        found.append("大阳线")
    if bear(bar) and body(bar) >= typical * 1.6 and body(bar) / span(bar) >= 0.65:
        found.append("大阴线")
    if body(bar) / span(bar) <= 0.12 and span(bar) >= typical:
        found.append("十字星")
    if (
        body(bar) / span(bar) <= 0.35
        and lower(bar) >= body(bar) * 2
        and upper(bar) <= max(body(bar), span(bar) * 0.15)
    ):
        if trend == "下跌":
            found.append("锤子线")
        elif trend == "上涨":
            found.append("上吊线")
    if (
        body(bar) / span(bar) <= 0.35
        and upper(bar) >= body(bar) * 2
        and lower(bar) <= max(body(bar), span(bar) * 0.15)
    ):
        if trend == "下跌":
            found.append("倒锤子线")
        elif trend == "上涨":
            found.append("射击之星")
    if lower(bar) >= span(bar) * 0.6 and max(bar[1], bar[4]) >= bar[2] - span(bar) * 0.15:
        found.append("蜻蜓线")
    if upper(bar) >= span(bar) * 0.6 and min(bar[1], bar[4]) <= bar[3] + span(bar) * 0.15:
        found.append("墓碑线")

    if same_day(bars, index, 2):
        prev = bars[index - 1]
        if trend == "下跌" and bear(prev) and bull(bar) and bar[1] <= prev[4] and bar[4] >= prev[1]:
            found.append("看涨吞没")
        if trend == "上涨" and bull(prev) and bear(bar) and bar[1] >= prev[4] and bar[4] <= prev[1]:
            found.append("看跌吞没")
        mid = (prev[1] + prev[4]) / 2
        if trend == "下跌" and bear(prev) and bull(bar) and bar[1] < prev[4] and mid < bar[4] < prev[1]:
            found.append("刺透形态")
        if trend == "上涨" and bull(prev) and bear(bar) and bar[1] > prev[4] and prev[4] > bar[4] > mid:
            found.append("乌云盖顶")
        if trend == "下跌" and bear(prev) and body(prev) >= typical * 1.3 and max(bar[1], bar[4]) < prev[1] and min(bar[1], bar[4]) > prev[4]:
            found.append("看涨孕线")
        if trend == "上涨" and bull(prev) and body(prev) >= typical * 1.3 and max(bar[1], bar[4]) < prev[4] and min(bar[1], bar[4]) > prev[1]:
            found.append("看跌孕线")
        tol = max(prev[2] * 0.0015, typical_span * 0.18)
        if trend == "上涨" and abs(bar[2] - prev[2]) <= tol and bar[4] < bar[1]:
            found.append("平头顶部")
        if trend == "下跌" and abs(bar[3] - prev[3]) <= tol and bar[4] > bar[1]:
            found.append("平头底部")

    if same_day(bars, index, 3):
        a, b, c = bars[index - 2], bars[index - 1], bars[index]
        if trend == "下跌" and bear(a) and body(a) >= typical and body(b) <= body(a) * 0.45 and bull(c) and c[4] >= (a[1] + a[4]) / 2:
            found.append("早晨之星")
        if trend == "上涨" and bull(a) and body(a) >= typical and body(b) <= body(a) * 0.45 and bear(c) and c[4] <= (a[1] + a[4]) / 2:
            found.append("黄昏之星")
        if all(bull(item) for item in (a, b, c)) and a[4] < b[4] < c[4] and all(body(item) / span(item) >= 0.5 for item in (a, b, c)):
            found.append("红三兵")
        if all(bear(item) for item in (a, b, c)) and a[4] > b[4] > c[4] and all(body(item) / span(item) >= 0.5 for item in (a, b, c)):
            found.append("三只乌鸦")
    return found, trend


def primary_pattern(patterns):
    ranked = [name for name in PATTERN_RANK if name in patterns]
    return ranked[0] if ranked else (patterns[0] if patterns else "")


def make_case(stock, bars, index, pattern, trend, period):
    spec = PERIODS[period]
    start = max(0, index - spec["lead"])
    end = min(len(bars), index + 1 + spec["future"])
    if index - start < 12 or end - index < 4:
        return None
    future = bars[index + 1:end]
    change = None
    if future:
        change = round((future[-1][4] - bars[index][4]) / bars[index][4] * 100, 2)
    stamp = bars[index][0]
    return {
        "id": f"{stock['code']}-{period}-{pattern}-{stamp}",
        "market": "A股",
        "code": stock["code"],
        "name": stock["name"],
        "period": period,
        "periodLabel": spec["label"],
        "pattern": pattern,
        "date": stamp,
        "prior": trend,
        "patternIndex": index - start,
        "futureChange": change,
        "bars": bars[start:end],
    }


def scan_stock(bucket, stock, bars, period):
    spec = PERIODS[period]
    if len(bars) < spec["lead"] + spec["future"] + 5:
        return
    for index in range(12, len(bars) - 3):
        patterns, trend = detect_at(bars, index, period)
        pattern = primary_pattern(patterns)
        if not pattern:
            continue
        case = make_case(stock, bars, index, pattern, trend, period)
        if case:
            bucket.setdefault((period, pattern), []).append(case)


def pick_cases(items, limit):
    if len(items) <= limit:
        return items
    ordered = sorted(items, key=lambda item: (item["date"], item["code"]))
    chosen = []
    used_ids = set()
    code_count = {}
    last_index = len(ordered) - 1
    for slot in range(limit):
        target = round(slot * last_index / max(limit - 1, 1))
        ranked = sorted(
            range(len(ordered)),
            key=lambda index: (
                code_count.get(ordered[index]["code"], 0),
                abs(index - target),
            ),
        )
        picked = None
        for index in ranked:
            item = ordered[index]
            if item["id"] in used_ids:
                continue
            picked = item
            break
        if not picked:
            break
        chosen.append(picked)
        used_ids.add(picked["id"])
        code_count[picked["code"]] = code_count.get(picked["code"], 0) + 1
    return chosen


def main():
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    stocks = pick_stocks()
    print(f"downloading {len(stocks)} stocks", flush=True)
    records = []
    failed = []
    for stock in stocks:
        try:
            record = download_stock(stock)
            records.append(record)
            counts = {period: len(record["periods"].get(period) or []) for period in PERIODS}
            print(f"ready {stock['code']} {stock.get('name')} {counts}", flush=True)
        except Exception as error:  # noqa: BLE001
            failed.append(f"{stock['code']}: {error}")
            print(f"failed {stock['code']}: {error}", flush=True)
        time.sleep(0.12)

    bucket = {}
    for record in records:
        stock = {"code": record["code"], "name": record["name"]}
        for period in PERIODS:
            scan_stock(bucket, stock, record["periods"].get(period) or [], period)

    cases = []
    coverage = {}
    for period in PERIODS:
        coverage[period] = {}
        for pattern in PATTERN_RANK:
            picked = pick_cases(bucket.get((period, pattern), []), PER_PATTERN)
            coverage[period][pattern] = len(picked)
            cases.extend(picked)
    cases.sort(key=lambda item: (item["period"], item["pattern"], item["date"]))
    periods = [period for period in PERIODS if any(item["period"] == period for item in cases)]
    patterns = [pattern for pattern in PATTERN_RANK if any(item["pattern"] == pattern for item in cases)]
    OUT.write_text(json.dumps({
        "updated": date.today().isoformat(),
        "count": len(cases),
        "stocks": len(records),
        "periods": periods,
        "periodLabels": {period: PERIODS[period]["label"] for period in PERIODS},
        "patterns": patterns,
        "coverage": coverage,
        "failed": failed,
        "note": "案例来自真实1分钟、3分钟、5分钟和1小时K线扫描。3分钟由1分钟合成。只用于训练，不构成投资建议。",
        "cases": cases,
    }, ensure_ascii=False), encoding="utf-8")
    print(f"wrote {len(cases)} cases from {len(records)} stocks", flush=True)
    for period in PERIODS:
        total = sum(coverage[period].values())
        missing = [pattern for pattern, count in coverage[period].items() if count == 0]
        print(f"{period} {PERIODS[period]['label']}: {total} cases, missing {missing or 'none'}", flush=True)
    if failed:
        print("failed:", "; ".join(failed), flush=True)


if __name__ == "__main__":
    main()
