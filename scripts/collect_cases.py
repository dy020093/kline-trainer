"""Collect real candlestick cases from A-shares and other markets."""

import json
import re
import time
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "public" / "data"
A_KLINES = DATA / "klines"
GLOBAL_DIR = DATA / "global"
OUT = DATA / "cases.json"
BEG = "20161222"
END = date.today().strftime("%Y%m%d")
HEADERS = {"User-Agent": "Mozilla/5.0", "Referer": "https://quote.eastmoney.com/"}
PER_PATTERN = 10
LEAD = 24
FUTURE = 8
A_SHARE_LIMIT = 180

GLOBAL_SYMBOLS = [
    {"market": "港股", "secid": "116.00700", "code": "00700", "name": "腾讯控股"},
    {"market": "港股", "secid": "116.09988", "code": "09988", "name": "阿里巴巴"},
    {"market": "港股", "secid": "116.03690", "code": "03690", "name": "美团"},
    {"market": "港股", "secid": "116.01810", "code": "01810", "name": "小米集团"},
    {"market": "港股", "secid": "116.00941", "code": "00941", "name": "中国移动"},
    {"market": "港股", "secid": "116.00005", "code": "00005", "name": "汇丰控股"},
    {"market": "港股", "secid": "116.00388", "code": "00388", "name": "香港交易所"},
    {"market": "港股", "secid": "116.01299", "code": "01299", "name": "友邦保险"},
    {"market": "港股", "secid": "116.02318", "code": "02318", "name": "中国平安"},
    {"market": "港股", "secid": "116.00883", "code": "00883", "name": "中国海洋石油"},
    {"market": "港股", "secid": "116.02020", "code": "02020", "name": "安踏体育"},
    {"market": "港股", "secid": "116.09618", "code": "09618", "name": "京东集团"},
    {"market": "港股", "secid": "116.09999", "code": "09999", "name": "网易"},
    {"market": "港股", "secid": "116.01024", "code": "01024", "name": "快手"},
    {"market": "港股", "secid": "116.00939", "code": "00939", "name": "建设银行"},
    {"market": "港股", "secid": "116.01398", "code": "01398", "name": "工商银行"},
    {"market": "港股", "secid": "116.00386", "code": "00386", "name": "中国石油化工"},
    {"market": "港股", "secid": "116.00857", "code": "00857", "name": "中国石油股份"},
    {"market": "美股", "secid": "105.AAPL", "code": "AAPL", "name": "苹果"},
    {"market": "美股", "secid": "105.MSFT", "code": "MSFT", "name": "微软"},
    {"market": "美股", "secid": "105.NVDA", "code": "NVDA", "name": "英伟达"},
    {"market": "美股", "secid": "105.AMZN", "code": "AMZN", "name": "亚马逊"},
    {"market": "美股", "secid": "105.GOOGL", "code": "GOOGL", "name": "谷歌"},
    {"market": "美股", "secid": "105.META", "code": "META", "name": "Meta"},
    {"market": "美股", "secid": "105.TSLA", "code": "TSLA", "name": "特斯拉"},
    {"market": "美股", "secid": "105.AVGO", "code": "AVGO", "name": "博通"},
    {"market": "美股", "secid": "105.NFLX", "code": "NFLX", "name": "奈飞"},
    {"market": "美股", "secid": "105.AMD", "code": "AMD", "name": "超威半导体"},
    {"market": "美股", "secid": "105.INTC", "code": "INTC", "name": "英特尔"},
    {"market": "美股", "secid": "105.ADBE", "code": "ADBE", "name": "奥多比"},
    {"market": "美股", "secid": "106.JPM", "code": "JPM", "name": "摩根大通"},
    {"market": "美股", "secid": "106.V", "code": "V", "name": "Visa"},
    {"market": "美股", "secid": "106.JNJ", "code": "JNJ", "name": "强生"},
    {"market": "美股", "secid": "106.XOM", "code": "XOM", "name": "埃克森美孚"},
    {"market": "美股", "secid": "106.BRK_B", "code": "BRK.B", "name": "伯克希尔"},
    {"market": "美股", "secid": "106.WMT", "code": "WMT", "name": "沃尔玛"},
    {"market": "美股", "secid": "106.PG", "code": "PG", "name": "宝洁"},
    {"market": "美股", "secid": "106.KO", "code": "KO", "name": "可口可乐"},
    {"market": "美股", "secid": "106.DIS", "code": "DIS", "name": "迪士尼"},
    {"market": "美股", "secid": "106.BA", "code": "BA", "name": "波音"},
    {"market": "美股", "secid": "106.GS", "code": "GS", "name": "高盛"},
    {"market": "美股", "secid": "106.UNH", "code": "UNH", "name": "联合健康"},
    {"market": "美股", "secid": "107.SPY", "code": "SPY", "name": "标普500ETF"},
    {"market": "日股", "secid": "176.7203", "code": "7203", "name": "丰田汽车"},
    {"market": "日股", "secid": "176.6758", "code": "6758", "name": "索尼"},
    {"market": "日股", "secid": "176.9984", "code": "9984", "name": "软银集团"},
    {"market": "日股", "secid": "176.8306", "code": "8306", "name": "三菱日联金融"},
    {"market": "日股", "secid": "176.6861", "code": "6861", "name": "基恩士"},
    {"market": "日股", "secid": "176.9432", "code": "9432", "name": "日本电报电话"},
    {"market": "日股", "secid": "176.4063", "code": "4063", "name": "信越化学"},
    {"market": "日股", "secid": "176.8035", "code": "8035", "name": "东京电子"},
    {"market": "日股", "secid": "176.7974", "code": "7974", "name": "任天堂"},
    {"market": "日股", "secid": "176.6501", "code": "6501", "name": "日立"},
    {"market": "韩股", "secid": "177.005930", "code": "005930", "name": "三星电子"},
    {"market": "韩股", "secid": "177.000660", "code": "000660", "name": "SK海力士"},
    {"market": "韩股", "secid": "177.035420", "code": "035420", "name": "Naver"},
    {"market": "韩股", "secid": "177.051910", "code": "051910", "name": "LG化学"},
    {"market": "韩股", "secid": "177.005380", "code": "005380", "name": "现代汽车"},
    {"market": "台股", "secid": "178.2330", "code": "2330", "name": "台积电"},
    {"market": "台股", "secid": "178.2317", "code": "2317", "name": "鸿海"},
    {"market": "台股", "secid": "178.2454", "code": "2454", "name": "联发科"},
    {"market": "台股", "secid": "178.2308", "code": "2308", "name": "台达电"},
    {"market": "台股", "secid": "178.2881", "code": "2881", "name": "富邦金"},
    {"market": "德股", "secid": "185.SAP", "code": "SAP", "name": "SAP"},
    {"market": "德股", "secid": "185.SIE", "code": "SIE", "name": "西门子"},
    {"market": "德股", "secid": "185.ALV", "code": "ALV", "name": "安联保险"},
    {"market": "德股", "secid": "185.BMW", "code": "BMW", "name": "宝马"},
    {"market": "德股", "secid": "185.BAS", "code": "BAS", "name": "巴斯夫"},
    {"market": "德股", "secid": "185.DTE", "code": "DTE", "name": "德国电信"},
    {"market": "法股", "secid": "186.MC", "code": "MC", "name": "路易威登"},
    {"market": "法股", "secid": "186.OR", "code": "OR", "name": "欧莱雅"},
    {"market": "法股", "secid": "186.TTE", "code": "TTE", "name": "道达尔能源"},
    {"market": "法股", "secid": "186.AIR", "code": "AIR", "name": "空中客车"},
    {"market": "法股", "secid": "186.SAN", "code": "SAN", "name": "赛诺菲"},
    {"market": "法股", "secid": "186.BNP", "code": "BNP", "name": "法国巴黎银行"},
    {"market": "全球指数", "secid": "100.HSI", "code": "HSI", "name": "恒生指数"},
    {"market": "全球指数", "secid": "100.N225", "code": "N225", "name": "日经225"},
    {"market": "全球指数", "secid": "100.TWII", "code": "TWII", "name": "台湾加权"},
    {"market": "全球指数", "secid": "100.KS11", "code": "KS11", "name": "韩国KOSPI"},
    {"market": "全球指数", "secid": "100.SPX", "code": "SPX", "name": "标普500"},
    {"market": "全球指数", "secid": "100.NDX", "code": "NDX", "name": "纳斯达克"},
    {"market": "全球指数", "secid": "100.FTSE", "code": "FTSE", "name": "英国富时100"},
    {"market": "全球指数", "secid": "100.GDAXI", "code": "GDAXI", "name": "德国DAX"},
    {"market": "全球指数", "secid": "100.FCHI", "code": "FCHI", "name": "法国CAC40"},
]


def get_bytes(url, headers=None, retries=3, timeout=15):
    last_error = None
    use_headers = headers or HEADERS
    for attempt in range(retries):
        try:
            request = urllib.request.Request(url, headers=use_headers)
            with urllib.request.urlopen(request, timeout=timeout) as response:
                return response.read()
        except Exception as error:  # noqa: BLE001
            last_error = error
            time.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"request failed: {url}") from last_error


def get_json(url, headers=None, retries=3):
    return json.loads(get_bytes(url, headers=headers, retries=retries).decode("utf-8"))


def cache_name(symbol):
    safe = symbol["code"].replace(".", "_")
    return GLOBAL_DIR / f"{symbol['market']}-{safe}.json"


def normalize_bar(day, open_, high, low, close, volume):
    if min(open_, high, low, close) <= 0:
        return None
    if day < "2016-12-22":
        return None
    return [
        day,
        round(open_, 3),
        round(max(high, open_, close), 3),
        round(min(low, open_, close), 3),
        round(close, 3),
        float(volume or 0),
    ]


def merge_bars(chunks):
    by_day = {}
    for bars in chunks:
        for bar in bars:
            by_day[bar[0]] = bar
    return [by_day[day] for day in sorted(by_day)]


def fetch_eastmoney(symbol):
    query = urllib.parse.urlencode({
        "secid": symbol["secid"],
        "fields1": "f1,f2,f3,f4,f5,f6",
        "fields2": "f51,f52,f53,f54,f55,f56",
        "klt": 101,
        "fqt": 1,
        "beg": BEG,
        "end": END,
    })
    payload = get_json(f"https://push2his.eastmoney.com/api/qt/stock/kline/get?{query}")
    data = payload.get("data") or {}
    bars = []
    for line in data.get("klines") or []:
        parts = line.split(",")
        if len(parts) < 6:
            continue
        bar = normalize_bar(parts[0], float(parts[1]), float(parts[3]), float(parts[4]), float(parts[2]), parts[5])
        if bar:
            bars.append(bar)
    return data.get("name") or symbol["name"], bars


def tencent_code(symbol):
    prefix, raw = symbol["secid"].split(".", 1)
    code = symbol["code"]
    if prefix == "116":
        return f"hk{code}"
    if prefix == "105":
        return f"us{code}.OQ"
    if prefix == "106":
        return f"us{code}.N"
    if prefix == "107":
        return f"us{code}.AM"
    return {
        "HSI": "hkHSI",
        "SPX": "us.INX",
        "NDX": "us.IXIC",
    }.get(code)


def date_windows():
    start = datetime.strptime("2016-12-22", "%Y-%m-%d").date()
    end = date.today()
    windows = []
    cursor = start
    while cursor <= end:
        stop = min(cursor + timedelta(days=700), end)
        windows.append((cursor.isoformat(), stop.isoformat()))
        cursor = stop + timedelta(days=1)
    return windows


def fetch_tencent(symbol):
    code = tencent_code(symbol)
    if not code:
        return symbol["name"], []
    headers = {"User-Agent": "Mozilla/5.0", "Referer": "https://finance.qq.com/"}
    chunks = []
    for start, stop in date_windows():
        query = urllib.parse.urlencode({"param": f"{code},day,{start},{stop},640,qfq"})
        payload = None
        last_error = None
        for host in (
            "https://proxy.finance.qq.com/ifzqgtimg/appstock/app/fqkline/get",
            "https://web.ifzq.gtimg.cn/appstock/app/fqkline/get",
        ):
            try:
                payload = get_json(f"{host}?{query}", headers=headers, retries=2)
                break
            except Exception as error:  # noqa: BLE001
                last_error = error
        if payload is None:
            raise RuntimeError(last_error)
        node = payload.get("data") or {}
        block = node.get(code) or (next(iter(node.values())) if node else {})
        rows = []
        if isinstance(block, dict):
            rows = block.get("qfqday") or block.get("day") or []
        bars = []
        for row in rows:
            if len(row) < 6:
                continue
            bar = normalize_bar(row[0], float(row[1]), float(row[3]), float(row[4]), float(row[2]), row[5])
            if bar:
                bars.append(bar)
        chunks.append(bars)
        time.sleep(0.12)
    return symbol["name"], merge_bars(chunks)


def fetch_sina_us(symbol):
    if symbol["market"] != "美股":
        return symbol["name"], []
    code = symbol["code"].lower()
    url = (
        "https://stock.finance.sina.com.cn/usstock/api/jsonp.php/var%20data=/"
        f"US_MinKService.getDailyK?symbol={urllib.parse.quote(code)}"
    )
    text = get_bytes(url, headers={"User-Agent": "Mozilla/5.0", "Referer": "https://finance.sina.com.cn"}).decode("utf-8", "ignore")
    match = re.search(r"\((\[.*\])\)", text, re.S)
    if not match:
        return symbol["name"], []
    bars = []
    for row in json.loads(match.group(1)):
        bar = normalize_bar(row["d"], float(row["o"]), float(row["h"]), float(row["l"]), float(row["c"]), row.get("v") or 0)
        if bar:
            bars.append(bar)
    return symbol["name"], bars


SINA_INDEX = {
    "TWII": "TWJQ",
    "FTSE": "UKX",
    "GDAXI": "DAX",
    "FCHI": "CAC",
    "N225": "NKY",
    "KS11": "KOSPI",
}


def fetch_sina_tw(symbol):
    if symbol["market"] != "台股":
        return symbol["name"], []
    url = f"https://gi.finance.sina.com.cn/hq/daily?symbol=TW{symbol['code']}&num=1000"
    payload = get_json(url, headers={"User-Agent": "Mozilla/5.0", "Referer": "https://finance.sina.com.cn"})
    rows = (((payload.get("result") or {}).get("data")) or [])
    if not isinstance(rows, list):
        return symbol["name"], []
    bars = []
    for row in rows:
        bar = normalize_bar(row["d"], float(row["o"]), float(row["h"]), float(row["l"]), float(row["c"]), row.get("v") or 0)
        if bar:
            bars.append(bar)
    bars.sort(key=lambda item: item[0])
    return symbol["name"], bars


def roc_to_iso(text):
    year, month, day = text.split("/")
    return f"{int(year) + 1911:04d}-{int(month):02d}-{int(day):02d}"


def fetch_twse(symbol):
    if symbol["market"] != "台股":
        return symbol["name"], []
    import ssl
    context = ssl._create_unverified_context()
    bars = []
    cursor = datetime.strptime("2016-12-01", "%Y-%m-%d").date()
    end = date.today()
    while cursor <= end:
        url = (
            "https://www.twse.com.tw/exchangeReport/STOCK_DAY"
            f"?response=json&date={cursor.strftime('%Y%m%d')}&stockNo={symbol['code']}"
        )
        request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(request, timeout=20, context=context) as response:
            payload = json.loads(response.read().decode("utf-8"))
        for row in payload.get("data") or []:
            if len(row) < 7:
                continue
            day = roc_to_iso(row[0])
            open_ = float(str(row[3]).replace(",", ""))
            high = float(str(row[4]).replace(",", ""))
            low = float(str(row[5]).replace(",", ""))
            close = float(str(row[6]).replace(",", ""))
            volume = float(str(row[1]).replace(",", "") or 0)
            bar = normalize_bar(day, open_, high, low, close, volume)
            if bar:
                bars.append(bar)
        if cursor.month == 12:
            cursor = cursor.replace(year=cursor.year + 1, month=1)
        else:
            cursor = cursor.replace(month=cursor.month + 1)
        time.sleep(0.18)
    bars.sort(key=lambda item: item[0])
    return symbol["name"], bars


def fetch_sina_index(symbol):
    code = SINA_INDEX.get(symbol["code"])
    if not code:
        return symbol["name"], []
    url = f"https://gi.finance.sina.com.cn/hq/daily?symbol={code}&num=1000"
    payload = get_json(url, headers={"User-Agent": "Mozilla/5.0", "Referer": "https://finance.sina.com.cn"})
    rows = (((payload.get("result") or {}).get("data")) or [])
    bars = []
    for row in rows:
        bar = normalize_bar(row["d"], float(row["o"]), float(row["h"]), float(row["l"]), float(row["c"]), row.get("v") or 0)
        if bar:
            bars.append(bar)
    bars.sort(key=lambda item: item[0])
    return symbol["name"], bars


def fetch_global(symbol):
    GLOBAL_DIR.mkdir(parents=True, exist_ok=True)
    cache = cache_name(symbol)
    if cache.exists():
        return json.loads(cache.read_text(encoding="utf-8"))
    errors = []
    name, bars = symbol["name"], []
    for fetcher in (fetch_eastmoney, fetch_tencent, fetch_sina_us, fetch_sina_tw, fetch_twse, fetch_sina_index):
        try:
            name, bars = fetcher(symbol)
            if len(bars) >= 80:
                break
        except Exception as error:  # noqa: BLE001
            errors.append(f"{fetcher.__name__}: {error}")
            bars = []
    if len(bars) < 80:
        raise RuntimeError("; ".join(errors) or f"too few bars: {len(bars)}")
    record = {
        "market": symbol["market"],
        "code": symbol["code"],
        "name": name or symbol["name"],
        "bars": bars,
    }
    cache.write_text(json.dumps(record, ensure_ascii=False), encoding="utf-8")
    time.sleep(0.45)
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


def prior_trend(bars, index):
    start = max(0, index - 12)
    if index - start < 6:
        return "震荡"
    change = (bars[index - 1][4] - bars[start][4]) / bars[start][4]
    if change > 0.04:
        return "上涨"
    if change < -0.04:
        return "下跌"
    return "震荡"


def avg_body(bars, index, lookback=10):
    window = bars[max(0, index - lookback):index]
    if not window:
        return body(bars[index])
    return sum(body(item) for item in window) / len(window)


def detect_at(bars, index):
    found = []
    bar = bars[index]
    trend = prior_trend(bars, index)
    typical = max(avg_body(bars, index), span(bar) * 0.15)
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

    if index >= 1:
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
        if trend == "上涨" and abs(bar[2] - prev[2]) / max(prev[2], 1e-9) <= 0.004 and bar[4] < bar[1]:
            found.append("平头顶部")
        if trend == "下跌" and abs(bar[3] - prev[3]) / max(prev[3], 1e-9) <= 0.004 and bar[4] > bar[1]:
            found.append("平头底部")

    if index >= 2:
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


def make_case(stock, bars, index, pattern, trend):
    start = max(0, index - LEAD)
    end = min(len(bars), index + 1 + FUTURE)
    if index - start < 12 or end - index < 4:
        return None
    future = bars[index + 1:end]
    change = None
    if future:
        change = round((future[-1][4] - bars[index][4]) / bars[index][4] * 100, 1)
    return {
        "id": f"{stock['market']}-{stock['code']}-{pattern}-{bars[index][0]}",
        "market": stock["market"],
        "code": stock["code"],
        "name": stock["name"],
        "pattern": pattern,
        "date": bars[index][0],
        "prior": trend,
        "patternIndex": index - start,
        "futureChange": change,
        "bars": bars[start:end],
    }


def scan_stock(bucket, stock, bars):
    if len(bars) < LEAD + FUTURE + 5:
        return
    for index in range(12, len(bars) - 3):
        patterns, trend = detect_at(bars, index)
        for pattern in patterns:
            case = make_case(stock, bars, index, pattern, trend)
            if case:
                bucket.setdefault((stock["market"], pattern), []).append(case)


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


def load_a_share_sample():
    universe_path = DATA / "universe.json"
    if not universe_path.exists():
        return []
    universe = json.loads(universe_path.read_text(encoding="utf-8"))
    stocks = universe.get("stocks") or []
    preferred = [
        "600519", "000001", "000333", "601318", "300750", "688981", "002594",
        "600036", "000858", "601012", "000651", "600276", "601888", "002415",
        "300059", "688041", "601398", "600900", "000568", "002475",
    ]
    chosen = []
    seen = set()
    by_code = {item["code"]: item for item in stocks}
    for code in preferred:
        if code in by_code:
            chosen.append(by_code[code])
            seen.add(code)
    step = max(1, len(stocks) // max(A_SHARE_LIMIT, 1))
    for item in stocks[::step]:
        if item["code"] not in seen:
            chosen.append(item)
            seen.add(item["code"])
        if len(chosen) >= A_SHARE_LIMIT:
            break
    records = []
    for item in chosen:
        path = A_KLINES / f"{item['code']}.json"
        if not path.exists():
            continue
        payload = json.loads(path.read_text(encoding="utf-8"))
        records.append({
            "market": "A股",
            "code": item["code"],
            "name": item.get("name") or payload.get("name") or item["code"],
            "bars": payload.get("bars") or [],
        })
    return records


def main():
    bucket = {}
    stocks = load_a_share_sample()
    print(f"scanning {len(stocks)} A-shares")
    failed = []
    pending = list(GLOBAL_SYMBOLS)
    for round_no in range(3):
        retry = []
        for symbol in pending:
            try:
                stocks.append(fetch_global(symbol))
                print(f"downloaded {symbol['market']} {symbol['code']}")
            except Exception as error:  # noqa: BLE001
                retry.append(symbol)
                print(f"failed {symbol['market']} {symbol['code']}: {error}")
        pending = retry
        if not pending:
            break
        print(f"retry round {round_no + 1}: {len(pending)} symbols")
        time.sleep(8)
    failed = [f"{symbol['market']} {symbol['code']}" for symbol in pending]
    for stock in stocks:
        scan_stock(bucket, stock, stock["bars"])
    cases = []
    for items in bucket.values():
        cases.extend(pick_cases(items, PER_PATTERN))
    cases.sort(key=lambda item: (item["market"], item["pattern"], item["date"]))
    markets = sorted({item["market"] for item in cases})
    patterns = sorted({item["pattern"] for item in cases})
    OUT.write_text(json.dumps({
        "updated": date.today().isoformat(),
        "count": len(cases),
        "markets": markets,
        "patterns": patterns,
        "failed": failed,
        "note": "案例来自真实日K扫描，只用于训练，不构成投资建议。",
        "cases": cases,
    }, ensure_ascii=False), encoding="utf-8")
    print(f"wrote {len(cases)} cases across {', '.join(markets)}")
    if failed:
        print("failed symbols:", ", ".join(failed))


if __name__ == "__main__":
    main()
