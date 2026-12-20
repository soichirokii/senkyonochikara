#!/usr/bin/env python3
"""
せんきょのちから ― オープンデータから「地区ごとの困り度」を計算して opendata.js を作るスクリプト

追加インストール不要（Python 3.9+ の標準ライブラリだけで動きます）。

入力（すべて任意。あるものだけ使います）
  --areas      地区の境界（GeoJSON, Polygon/MultiPolygon）。例: e-Stat 境界データ（町丁・字等）、
               国土数値情報 小学校区(A27)。地区名のプロパティ名は --area-name-prop で指定。
  --gtfs       バスの時刻表（GTFS / GTFS-JP の zip）。平日1日の便数をバス停ごとに数えます。
  --facility   施設の位置（種類=ファイル）。GeoJSON の Point か、緯度/経度 列を持つ CSV。
               自治体標準オープンデータセット（公共施設一覧・子育て施設一覧・医療機関一覧）の
               CSV がそのまま読めます。何度でも指定可。
               例: --facility library=公共施設.csv:図書館  （:の後ろは名称/種別に含まれる文字で絞り込み）
  --area-csv   地区ごとの数値（指標名=ファイル:地区名列:値列）。例: 町丁目別の犯罪件数、街灯数など。
  --city-stat  市全体の数値（キー=値=説明=出典）。地区差のない悩み（奨学金・物価など）の根拠に使います。

出力
  --out        opendata.js（ブラウザで読み込む JS。OPEN_DATA という定数を定義）

使い方の例
  python3 tools/build_opendata.py \
    --city "○○市" \
    --areas data/areas.geojson --area-name-prop S_NAME \
    --gtfs data/bus_gtfs.zip \
    --facility library=data/public_facilities.csv:図書館 \
    --facility nursery=data/childcare.csv \
    --facility clinic=data/medical.csv \
    --area-csv crime=data/crime.csv:町丁目:件数 \
    --out opendata.js
"""

import argparse
import csv
import io
import json
import math
import sys
import zipfile
from collections import defaultdict
from datetime import date

# -------------------------------------------------------------------
# 悩み（data.js の issue id）と指標の対応。ここを書き換えれば別の悩みにも使えます。
#   higher_is_worse: 値が大きいほど困っている（距離など）なら True
# -------------------------------------------------------------------
INDICATORS = {
    "bus_trips": {
        "issueId": "issue_bus",
        "label": "近くのバス停・電停の平日便数（上下合計）",
        "unit": "便/日",
        "higher_is_worse": False,
        "source": "GTFS-JP（バス時刻表オープンデータ）",
    },
    "library_dist": {
        "issueId": "issue_library",
        "label": "いちばん近い図書館までの距離",
        "unit": "m",
        "higher_is_worse": True,
        "source": "公共施設一覧（自治体標準オープンデータセット）",
    },
    "nursery_dist": {
        "issueId": "issue_childcare",
        "label": "いちばん近い保育施設までの距離",
        "unit": "m",
        "higher_is_worse": True,
        "source": "子育て施設一覧（自治体標準オープンデータセット）",
    },
    "clinic_dist": {
        "issueId": "issue_medical",
        "label": "いちばん近い医療機関までの距離",
        "unit": "m",
        "higher_is_worse": True,
        "source": "医療機関一覧（自治体標準オープンデータセット）",
    },
    "crime": {
        "issueId": "issue_safety",
        "label": "犯罪の発生件数（年間）",
        "unit": "件",
        "higher_is_worse": True,
        "source": "都道府県警察 犯罪発生オープンデータ",
    },
}

FACILITY_TO_INDICATOR = {
    "library": "library_dist",
    "nursery": "nursery_dist",
    "clinic": "clinic_dist",
}

BUS_RADIUS_M = 400  # 徒歩5分圏
GRID_STEP_M = 150  # 地区内のサンプル点の間隔


# ==================== 地理計算（標準ライブラリのみ） ====================
def haversine_m(lat1, lon1, lat2, lon2):
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = p2 - p1
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def point_in_ring(lon, lat, ring):
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if (yi > lat) != (yj > lat):
            x_cross = (xj - xi) * (lat - yi) / (yj - yi) + xi
            if lon < x_cross:
                inside = not inside
        j = i
    return inside


def point_in_polygon(lon, lat, polygons):
    """polygons: [[outer_ring, hole1, ...], ...]"""
    for rings in polygons:
        if rings and point_in_ring(lon, lat, rings[0]):
            if not any(point_in_ring(lon, lat, h) for h in rings[1:]):
                return True
    return False


def sample_points(polygons, step_m=GRID_STEP_M, max_points=60):
    """地区の中に格子状のサンプル点を置く（住民がいそうな場所の代わり）"""
    xs = [p[0] for rings in polygons for p in rings[0]]
    ys = [p[1] for rings in polygons for p in rings[0]]
    min_x, max_x, min_y, max_y = min(xs), max(xs), min(ys), max(ys)
    lat0 = (min_y + max_y) / 2
    dy = step_m / 111320.0
    dx = step_m / (111320.0 * math.cos(math.radians(lat0)))
    # 大きすぎる地区は間隔を広げる
    nx = max(1, int((max_x - min_x) / dx))
    ny = max(1, int((max_y - min_y) / dy))
    while nx * ny > max_points * 4:
        dx *= 1.5
        dy *= 1.5
        nx = max(1, int((max_x - min_x) / dx))
        ny = max(1, int((max_y - min_y) / dy))
    pts = []
    y = min_y + dy / 2
    while y < max_y:
        x = min_x + dx / 2
        while x < max_x:
            if point_in_polygon(x, y, polygons):
                pts.append((y, x))
            x += dx
        y += dy
    if not pts:  # 小さい地区は重心1点
        pts.append((sum(ys) / len(ys), sum(xs) / len(xs)))
    return pts[:max_points] if len(pts) <= max_points else pts[:: max(1, len(pts) // max_points)]


# ==================== 入力の読み込み ====================
def load_areas(path, name_prop, pop_prop=None):
    """地区名 -> (ポリゴン群, 人口)。人口0の地区（山林など）は除く"""
    merged = defaultdict(list)
    pops = defaultdict(int)
    for props, geom in iter_features(path):
        name = str(props.get(name_prop) or "").strip()
        if not name or not geom:
            continue
        if pop_prop:
            try:
                pops[name] += int(props.get(pop_prop) or 0)
            except (TypeError, ValueError):
                pass
        if geom["type"] == "Polygon":
            merged[name].append(geom["coordinates"])
        elif geom["type"] == "MultiPolygon":
            merged[name].extend(geom["coordinates"])
    if pop_prop:
        merged = {k: v for k, v in merged.items() if pops.get(k, 0) > 0}
    return dict(merged), dict(pops)


def read_csv_any(path):
    raw = open(path, "rb").read()
    for enc in ("utf-8-sig", "cp932", "utf-8"):
        try:
            text = raw.decode(enc)
            return list(csv.DictReader(io.StringIO(text)))
        except UnicodeDecodeError:
            continue
    raise ValueError(f"文字コードを判定できません: {path}")


LAT_KEYS = ("緯度", "lat", "latitude", "Latitude", "LAT", "Y")
LON_KEYS = ("経度", "lon", "lng", "longitude", "Longitude", "LON", "X")


def make_filter(spec):
    """「図書館」→ どこかの列に含む / 「P04_001=1|2」→ その列が値のどれか"""
    if not spec:
        return lambda props: True
    if "=" in spec:
        key, _, vals = spec.partition("=")
        allowed = set(vals.split("|"))
        return lambda props: str(props.get(key)) in allowed
    return lambda props: spec in " ".join(str(v) for v in props.values())


def iter_shapefile(path):
    try:
        import shapefile  # pyshp（.shp を読むときだけ必要: pip install pyshp）
    except ImportError:
        sys.exit(".shp を読むには pyshp が必要です: pip install pyshp")
    for enc in ("cp932", "utf-8"):
        try:
            r = shapefile.Reader(path, encoding=enc)
            return [(rec.as_dict(), shp.__geo_interface__) for rec, shp in zip(r.records(), r.shapes())]
        except UnicodeDecodeError:
            continue
    sys.exit(f"文字コードを判定できません: {path}")


def iter_features(path):
    if path.lower().endswith(".shp"):
        return iter_shapefile(path)
    with open(path, encoding="utf-8-sig") as f:
        gj = json.load(f)
    return [((feat.get("properties") or {}), (feat.get("geometry") or {})) for feat in gj.get("features", [])]


def load_points(path, keyword=None):
    """施設の位置を [(lat, lon, name)] で返す"""
    pts = []
    match = make_filter(keyword)
    if path.lower().endswith((".geojson", ".json", ".shp")):
        for props, geom in iter_features(path):
            if geom.get("type") != "Point" or not match(props):
                continue
            lon, lat = geom["coordinates"][:2]
            name = next((str(v) for v in props.values() if isinstance(v, str) and len(v) > 2), "")
            pts.append((float(lat), float(lon), name))
        return pts
    for row in read_csv_any(path):
        lat = next((row[k] for k in LAT_KEYS if row.get(k)), None)
        lon = next((row[k] for k in LON_KEYS if row.get(k)), None)
        if not lat or not lon or not match(row):
            continue
        try:
            pts.append((float(lat), float(lon), row.get("名称") or row.get("name") or ""))
        except ValueError:
            continue
    return pts


def load_gtfs_trips_per_stop(path):
    """平日1日の、バス停ごとの発車便数（同じ便は1回だけ数える）"""
    z = zipfile.ZipFile(path)

    def rows(name):
        if name not in z.namelist():
            return []
        return list(csv.DictReader(io.TextIOWrapper(z.open(name), encoding="utf-8-sig")))

    stops = {r["stop_id"]: (float(r["stop_lat"]), float(r["stop_lon"]), r.get("stop_name", ""))
             for r in rows("stops.txt") if r.get("stop_lat") and r.get("stop_lon")}
    # 親駅（location_type=1）に子の便をまとめなくても、半径で拾うので問題ない

    # 平日の運行日を決める：calendar.txt の水曜運行 → なければ calendar_dates で最多のサービス日
    weekday_services = set()
    cal = rows("calendar.txt")
    if cal:
        today = date.today().strftime("%Y%m%d")
        valid = [r for r in cal if r.get("wednesday") == "1"]
        current = [r for r in valid if r.get("start_date", "0") <= today <= r.get("end_date", "99999999")]
        weekday_services = {r["service_id"] for r in (current or valid)}
    else:
        by_date = defaultdict(set)
        for r in rows("calendar_dates.txt"):
            if r.get("exception_type") == "1":
                by_date[r["date"]].add(r["service_id"])
        if by_date:
            weekday_services = max(by_date.values(), key=len)

    trips = {r["trip_id"] for r in rows("trips.txt")
             if not weekday_services or r["service_id"] in weekday_services}
    count = defaultdict(set)
    for r in rows("stop_times.txt"):
        if r["trip_id"] in trips:
            count[r["stop_id"]].add(r["trip_id"])
    return [(lat, lon, name, len(count.get(sid, ()))) for sid, (lat, lon, name) in stops.items()]


# ==================== 指標の計算 ====================
class GridIndex:
    """近い点だけを調べるための簡単な格子インデックス（約1km四方）"""

    CELL = 0.01

    def __init__(self, items):
        self.cells = defaultdict(list)
        for it in items:
            self.cells[(int(it[0] / self.CELL), int(it[1] / self.CELL))].append(it)

    def near(self, lat, lon, rings):
        ci, cj = int(lat / self.CELL), int(lon / self.CELL)
        for di in range(-rings, rings + 1):
            for dj in range(-rings, rings + 1):
                yield from self.cells.get((ci + di, cj + dj), ())


def nearest_dist(pt, facilities, index):
    if not facilities:
        return None
    lat, lon = pt
    # 近くから順に探す範囲を広げ、見つかったら1つ外側まで見て確定
    for rings in (1, 3, 8, 20, 60):
        cands = list(index.near(lat, lon, rings))
        if cands:
            more = list(index.near(lat, lon, rings + 1))
            return min(haversine_m(lat, lon, f[0], f[1]) for f in more)
    return min(haversine_m(lat, lon, f[0], f[1]) for f in facilities)


def bus_trips_near(pt, stop_index, radius=BUS_RADIUS_M):
    lat, lon = pt
    # 半径内のバス停のうち、いちばん便が多いバス停の便数（「使えるバスがどれだけあるか」）
    best = 0
    for s in stop_index.near(lat, lon, 1):
        if s[3] > best and haversine_m(lat, lon, s[0], s[1]) <= radius:
            best = s[3]
    return best


def percentile_rank(values, v, higher_is_worse):
    """市内でどれくらい困っている側か（0=いちばん恵まれている, 1=いちばん困っている）"""
    vals = sorted(x for x in values if x is not None)
    if not vals or v is None:
        return None
    below = sum(1 for x in vals if x < v)
    equal = sum(1 for x in vals if x == v)
    p = (below + 0.5 * equal) / len(vals)
    return p if higher_is_worse else 1 - p


def stars_from_rank(p):
    if p is None:
        return None
    return max(1, min(5, 1 + int(p * 5)))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--city", required=True)
    ap.add_argument("--areas", required=True)
    ap.add_argument("--area-name-prop", default="S_NAME")
    ap.add_argument("--area-source", default="", help="地区境界・人口の出典表示")
    ap.add_argument("--area-pop-prop", help="人口の列（例: e-Stat の JINKO）。人口0の地区を除く")
    ap.add_argument("--gtfs", action="append", default=[], help="何度でも指定可（複数の事業者をまとめる）")
    ap.add_argument("--facility", action="append", default=[])
    ap.add_argument("--area-csv", action="append", default=[])
    ap.add_argument("--city-stat", action="append", default=[])
    ap.add_argument("--source-label", action="append", default=[],
                    help="出典の表示を上書き（指標名=表示）。例: library_dist=国土数値情報 文化施設（2013）")
    ap.add_argument("--out", default="opendata.js")
    args = ap.parse_args()

    for spec in args.source_label:
        key, _, label = spec.partition("=")
        if key in INDICATORS:
            INDICATORS[key]["source"] = label
    areas, pops = load_areas(args.areas, args.area_name_prop, args.area_pop_prop)
    if not areas:
        sys.exit(f"地区が読めませんでした。--area-name-prop（今: {args.area_name_prop}）を確認してください。")
    print(f"地区: {len(areas)}件", file=sys.stderr)

    samples = {name: sample_points(polys) for name, polys in areas.items()}
    values = defaultdict(dict)  # indicator -> area -> value
    used = set()
    sources_used = []

    if args.gtfs:
        stops = [s for g in args.gtfs for s in load_gtfs_trips_per_stop(g)]
        print(f"バス停: {len(stops)}件", file=sys.stderr)
        stop_index = GridIndex(stops)
        for name, pts in samples.items():
            vals = [bus_trips_near(p, stop_index) for p in pts]
            values["bus_trips"][name] = round(sum(vals) / len(vals), 1)
        used.add("bus_trips")
        sources_used.append({"name": "GTFS（バス時刻表）", "file": ", ".join(g.split("/")[-1] for g in args.gtfs)})

    for spec in args.facility:
        kind, _, rest = spec.partition("=")
        path, _, keyword = rest.partition(":")
        ind = FACILITY_TO_INDICATOR.get(kind)
        if not ind:
            sys.exit(f"--facility の種類は {list(FACILITY_TO_INDICATOR)} のどれかにしてください: {kind}")
        fac = load_points(path, keyword or None)
        print(f"{kind}: {len(fac)}件", file=sys.stderr)
        fac_index = GridIndex(fac)
        for name, pts in samples.items():
            ds = [nearest_dist(p, fac, fac_index) for p in pts]
            ds = [d for d in ds if d is not None]
            values[ind][name] = round(sum(ds) / len(ds)) if ds else None
        used.add(ind)
        sources_used.append({"name": f"施設位置（{kind}）", "file": path.split("/")[-1]})

    for spec in args.area_csv:
        ind, _, rest = spec.partition("=")
        path, name_col, val_col = rest.split(":")
        if ind not in INDICATORS:
            sys.exit(f"--area-csv の指標名は {list(INDICATORS)} のどれかにしてください: {ind}")
        table = defaultdict(float)
        for row in read_csv_any(path):
            try:
                table[row[name_col].strip()] += float(str(row[val_col]).replace(",", ""))
            except (KeyError, ValueError):
                continue
        for name in areas:
            # 「○○一丁目」などの表記ゆれに備えて前方一致でも拾う
            v = table.get(name)
            if v is None:
                hits = [val for k, val in table.items() if k.startswith(name)]
                v = sum(hits) if hits else None
            values[ind][name] = v
        used.add(ind)
        sources_used.append({"name": INDICATORS[ind]["label"], "file": path.split("/")[-1]})

    # 地区ごとの困り度（★1〜5）と市の平均
    out_areas = []
    for name in sorted(areas):
        pts = samples[name]
        lat = sum(p[0] for p in pts) / len(pts)
        lon = sum(p[1] for p in pts) / len(pts)
        metrics = {}
        for ind in used:
            v = values[ind].get(name)
            rank = percentile_rank(values[ind].values(), v, INDICATORS[ind]["higher_is_worse"])
            metrics[INDICATORS[ind]["issueId"]] = {
                "indicator": ind,
                "value": v,
                "rank": None if rank is None else round(rank, 3),
                "stars": stars_from_rank(rank),
            }
        entry = {"id": name, "name": name, "center": [round(lat, 6), round(lon, 6)], "metrics": metrics}
        if pops.get(name):
            entry["population"] = pops[name]
        out_areas.append(entry)

    city_avg = {}
    for ind in used:
        vs = [v for v in values[ind].values() if v is not None]
        if vs:
            city_avg[INDICATORS[ind]["issueId"]] = round(sum(vs) / len(vs), 1)

    city_stats = []
    for spec in args.city_stat:
        parts = spec.split("=")
        if len(parts) >= 3:
            city_stats.append({"issueId": parts[0], "value": parts[1], "label": parts[2],
                               "source": parts[3] if len(parts) > 3 else ""})

    payload = {
        "city": args.city,
        "areaSource": args.area_source,
        "generatedAt": date.today().isoformat(),
        "indicators": {INDICATORS[i]["issueId"]: {k: v for k, v in INDICATORS[i].items() if k != "issueId"} | {"key": i}
                       for i in used},
        "cityAverage": city_avg,
        "cityStats": city_stats,
        "areas": out_areas,
        "sources": sources_used,
    }
    with open(args.out, "w", encoding="utf-8") as f:
        f.write("/* tools/build_opendata.py で自動生成。手で編集しないでください。 */\n")
        f.write("const OPEN_DATA = ")
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print(f"書き出し: {args.out}（{len(out_areas)}地区・指標{len(used)}種）", file=sys.stderr)


if __name__ == "__main__":
    main()
