"""Download the last 10 years of forward-adjusted daily bars for listed A-shares."""

import json
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "public" / "data"
KLINE_DIR = DATA / "klines"
BEG = "2016-12-22"
END = date.today().isoformat()
WORKERS = 3
HEADERS = {"User-Agent": "Mozilla/5.0"}


def get_bytes(url, retries=4, referer=None):
    last_error = None
    headers = dict(HEADERS)
    if referer:
        headers["Referer"] = referer
    for attempt in range(retries):
        try:
            request = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(request, timeout=30) as response:
                return response.read()
        except Exception as error:  # noqa: BLE001
            last_error = error
            time.sleep(0.4 * (attempt + 1))
    raise RuntimeError(f"request failed: {url}") from last_error


def get_json(url, retries=4):
    return json.loads(get_bytes(url, retries=retries).decode("utf-8"))


def fetch_universe():
    stocks = []
    offset = 0
    total = None
    while True:
        url = (
            "https://proxy.finance.qq.com/cgi/cgi-bin/rank/hs/getBoardRankList"
            f"?_appver=11.17.0&board_code=aStock&sort_type=price&direct=down&offset={offset}&count=200"
        )
        payload = get_json(url)
        data = payload.get("data") or {}
        total = data.get("total") or 0
        rows = data.get("rank_list") or []
        if not rows:
            break
        for row in rows:
            symbol = str(row.get("code") or "")
            name = row.get("name") or symbol
            if len(symbol) < 8:
                continue
            market, code = symbol[:2], symbol[2:]
            if market not in {"sh", "sz", "bj"} or not code.isdigit():
                continue
            stocks.append({"code": code, "name": name, "symbol": symbol, "market": market})
        offset += len(rows)
        if offset >= total:
            break
        time.sleep(0.05)
    unique = {item["code"]: item for item in stocks}
    return list(unique.values())


def normalize_bar(day, open_, high, low, close, volume):
    if min(open_, high, low, close) <= 0:
        return None
    high = max(high, open_, close)
    low = min(low, open_, close)
    return [day, round(open_, 3), round(high, 3), round(low, 3), round(close, 3), float(volume)]


def fetch_raw_bars(stock):
    secid = f"{'1' if stock['market'] == 'sh' else '0'}.{stock['code']}"
    query = urllib.parse.urlencode({
        "secid": secid,
        "fields1": "f1,f2,f3,f4,f5,f6",
        "fields2": "f51,f52,f53,f54,f55,f56",
        "klt": 101,
        "fqt": 0,
        "beg": BEG.replace("-", ""),
        "end": END.replace("-", ""),
    })
    payload = get_json(f"https://push2his.eastmoney.com/api/qt/stock/kline/get?{query}")
    bars = []
    for line in (payload.get("data") or {}).get("klines") or []:
        parts = line.split(",")
        if len(parts) < 6:
            continue
        bars.append([
            parts[0],
            float(parts[1]),
            float(parts[3]),
            float(parts[4]),
            float(parts[2]),
            float(parts[5]),
        ])
    return bars


def fetch_factors(symbol):
    url = f"https://finance.sina.com.cn/realstock/company/{symbol}/qfq.js"
    text = get_bytes(url, referer="https://finance.sina.com.cn").decode("utf-8", errors="ignore")
    if "=" not in text:
        return [("1900-01-01", 1.0)]
    payload, _ = json.JSONDecoder().raw_decode(text.split("=", 1)[1].strip())
    rows = [(item["d"], float(item["f"])) for item in payload.get("data") or [] if item.get("d") and item.get("f")]
    rows.sort()
    return rows or [("1900-01-01", 1.0)]


def factor_asof(factors, day):
    current = factors[0][1]
    for event_day, factor in factors:
        if event_day <= day:
            current = factor
        else:
            break
    return current or 1.0


def fetch_bars(stock):
    raw = fetch_raw_bars(stock)
    factors = fetch_factors(stock["symbol"])
    bars = []
    for day, open_, high, low, close, volume in raw:
        if day < BEG or day > END:
            continue
        factor = factor_asof(factors, day)
        bar = normalize_bar(day, open_ / factor, high / factor, low / factor, close / factor, volume)
        if bar:
            bars.append(bar)
    return bars


def write_status(done, total, failed, ready):
    DATA.mkdir(parents=True, exist_ok=True)
    (DATA / "status.json").write_text(json.dumps({
        "done": done,
        "total": total,
        "failed": failed,
        "ready": ready,
        "beg": BEG.replace("-", ""),
        "end": END.replace("-", ""),
        "adjust": "前复权",
        "updated": time.strftime("%Y-%m-%d %H:%M:%S"),
    }, ensure_ascii=False), encoding="utf-8")


def write_universe(catalog):
    catalog.sort(key=lambda item: item["code"])
    (DATA / "universe.json").write_text(json.dumps({
        "beg": BEG.replace("-", ""),
        "end": END.replace("-", ""),
        "adjust": "前复权",
        "count": len(catalog),
        "stocks": catalog,
    }, ensure_ascii=False), encoding="utf-8")


def catalog_item(stock, bars):
    return {
        "code": stock["code"],
        "name": stock["name"],
        "market": stock["market"],
        "bars": len(bars),
        "from": bars[0][0],
        "to": bars[-1][0],
    }


def load_existing(stock):
    path = KLINE_DIR / f"{stock['code']}.json"
    if not path.exists():
        return None
    saved = json.loads(path.read_text(encoding="utf-8"))
    bars = saved.get("bars") or []
    if not bars or min(min(bar[1:5]) for bar in bars) <= 0:
        return None
    return bars


def download_one(stock):
    existing = load_existing(stock)
    if existing:
        return stock, existing, None
    try:
        bars = fetch_bars(stock)
        if not bars:
            return stock, [], "empty"
        path = KLINE_DIR / f"{stock['code']}.json"
        path.write_text(json.dumps({
            "code": stock["code"],
            "name": stock["name"],
            "symbol": stock["symbol"],
            "adjust": "前复权",
            "bars": bars,
        }, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        return stock, bars, None
    except Exception as error:  # noqa: BLE001
        return stock, [], str(error)


def main():
    KLINE_DIR.mkdir(parents=True, exist_ok=True)
    stocks = fetch_universe()
    stocks.sort(key=lambda item: item["code"])
    total = len(stocks)
    print(f"universe {total}", flush=True)

    catalog = []
    pending = []
    for stock in stocks:
        existing = load_existing(stock)
        if existing:
            catalog.append(catalog_item(stock, existing))
        else:
            pending.append(stock)
    done = len(catalog)
    failed = []
    write_universe(catalog)
    write_status(done, total, 0, len(catalog))
    print(f"resume ready {done} pending {len(pending)}", flush=True)

    if pending:
        with ThreadPoolExecutor(max_workers=WORKERS) as pool:
            futures = [pool.submit(download_one, stock) for stock in pending]
            for future in as_completed(futures):
                stock, bars, error = future.result()
                done += 1
                if error or not bars:
                    failed.append(stock["code"])
                else:
                    catalog.append(catalog_item(stock, bars))
                if done % 20 == 0 or done == total:
                    write_universe(catalog)
                    write_status(done, total, len(failed), len(catalog))
                    print(f"progress {done}/{total} ready {len(catalog)} failed {len(failed)}", flush=True)

    if failed:
        retry = [stock for stock in pending if stock["code"] in set(failed)]
        failed = []
        print(f"retry {len(retry)}", flush=True)
        for stock in retry:
            stock, bars, error = download_one(stock)
            if error or not bars:
                failed.append(stock["code"])
            elif not any(item["code"] == stock["code"] for item in catalog):
                catalog.append(catalog_item(stock, bars))
            time.sleep(0.2)
        write_universe(catalog)
        write_status(total, total, len(failed), len(catalog))

    (DATA / "failed.json").write_text(json.dumps(failed, ensure_ascii=False), encoding="utf-8")
    print(f"finished {len(catalog)}/{total}", flush=True)


if __name__ == "__main__":
    main()
