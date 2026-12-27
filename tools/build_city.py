#!/usr/bin/env python3
"""
全国どの市町村でも、オープンデータから町丁目ごとの「悩みの指標」を作る。
出力: cities/<市町村コード>/opendata.js（const OPEN_DATA = {...}）と areas.geojson（地図の塗り分け用）

使い方: tools/build_city.sh <市町村コード> <市町村名>（データの取得から実行まで）
  例: tools/build_city.sh 36201 徳島市
必要: python3, pyshp（pip install pyshp）
使うデータ（すべて全国で公開されているもの）:
  e-Stat 国勢調査2020 小地域（境界・人口・年齢）／国土数値情報（医療機関・福祉施設・学校・避難施設・津波浸水想定）／
  GTFSデータリポジトリ（その都道府県のバス・鉄道の時刻表）
"""
import csv
import glob
import io
import json
import math
import os
import re
import sys
from collections import defaultdict
from datetime import date

sys.path.insert(0, os.path.dirname(__file__))
from build_opendata import (  # noqa: E402
    GridIndex, haversine_m, iter_features, load_gtfs_trips_per_stop, load_points,
    point_in_polygon, sample_points, bus_trips_near, nearest_dist, percentile_rank, stars_from_rank,
)

if len(sys.argv) < 4:
    sys.exit("使い方: build_city.py <データのフォルダ> <市町村コード> <市町村名> [出力フォルダ]")
D, CODE, CITY_NAME = sys.argv[1], sys.argv[2], sys.argv[3]
OUT_DIR = sys.argv[4] if len(sys.argv) > 4 else f"cities/{CODE}"
PREF = CODE[:2]
OUT_JS = os.path.join(OUT_DIR, "opendata.js")
OUT_GEO = os.path.join(OUT_DIR, "areas.geojson")


# 境界データに名前がない地区の呼び名（KEY_CODE → 名前）
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "area_names.json"), encoding="utf-8") as _f:
    AREA_NAMES = json.load(_f)


def area_name(props):
    return (props.get("S_NAME") or "").strip() or AREA_NAMES.get(props.get("KEY_CODE"), "")


def find(pattern, required=True):
    """フォルダの中から、名前のパターンに合う最初のファイルを探す"""
    hits = sorted(glob.glob(os.path.join(D, "**", pattern), recursive=True))
    if not hits and required:
        sys.exit(f"見つかりません: {pattern}（{D} の中）")
    return hits[0] if hits else None


def gtfs_label():
    path = os.path.join(D, "gtfs", "feeds.json")
    try:
        names = [f["feed_name"] for f in json.load(open(path, encoding="utf-8"))]
        return "、".join(names[:6]) + (f" ほか{len(names) - 6}件" if len(names) > 6 else "")
    except (OSError, ValueError, KeyError):
        return "バス"

# 指標の定義（issueId は data.js の悩みモンスターと対応）
INDICATORS = {
    "issue_bus": {"label": "近くのバス停の平日の便数（上下合計）", "unit": "便/日", "higher_is_worse": False,
                  "source": "GTFSデータリポジトリ（CC BY 4.0）"},
    "issue_tsunami": {"label": "南海トラフ地震の津波で想定される浸水の深さ（地区の平均）", "unit": "m", "higher_is_worse": True,
                      "source": "国土数値情報 津波浸水想定（A40）"},
    "issue_shelter": {"label": "いちばん近い避難所までの距離", "unit": "m", "higher_is_worse": True,
                      "source": "国土数値情報 避難施設（P20, 2012年）"},
    "issue_school": {"label": "いちばん近い小学校までの距離", "unit": "m", "higher_is_worse": True,
                     "source": "国土数値情報 学校（P29, 2021年）"},
    "issue_childcare": {"label": "いちばん近い保育所・こども園までの距離", "unit": "m", "higher_is_worse": True,
                        "source": "国土数値情報 福祉施設（P14, 2021年）"},
    "issue_medical": {"label": "いちばん近い病院・診療所までの距離", "unit": "m", "higher_is_worse": True,
                      "source": "国土数値情報 医療機関（P04, 2020年）"},
}
AREA_SOURCE = "町丁目の境界・人口・年齢：e-Stat 国勢調査2020 小地域"


def tsunami_depth_value(label):
    """'1m以上 ～ 2m未満' → 区間の真ん中の値（m）。都道府県によって書き方がちがうので、数字から読む"""
    label = str(label).strip()
    table = {"0.01m以上 ～ 0.3m未満": 0.15, "0.3m以上 ～ 1m未満": 0.65, "1m以上 ～ 2m未満": 1.5,
             "2m以上 ～ 3m未満": 2.5, "3m以上 ～ 4m未満": 3.5, "4m以上 ～ 5m未満": 4.5,
             "5m以上 ～ 10m未満": 7.5, "10m以上": 10.0}
    if label in table:
        return table[label]
    nums = [float(x) for x in re.findall(r"\d+(?:\.\d+)?", label)]
    if len(nums) >= 2:
        return (nums[0] + nums[1]) / 2
    if len(nums) == 1:
        return nums[0]
    return 0.0


def load_age_table(path):
    """e-Stat 小地域 T001082（年齢5歳階級）→ KEY_CODE: {total, under15, over65, over75}"""
    raw = open(path, "rb").read().decode("cp932")
    rows = list(csv.reader(io.StringIO(raw)))
    head = rows[0]
    idx = {k: head.index(k) for k in head}

    def num(r, k):
        try:
            return int(r[idx[k]])
        except (ValueError, KeyError, IndexError):
            return None

    out = {}
    for r in rows[2:]:
        if not r or not r[0]:
            continue
        out[r[0]] = {"total": num(r, "T001082001"), "under15": num(r, "T001082017"),
                     "over65": num(r, "T001082019"), "over75": num(r, "T001082020")}
    return out


def simplify(ring, tol):
    """Douglas-Peucker（地図表示用に形を軽くする）"""
    if len(ring) < 5:
        return ring

    def rec(pts):
        if len(pts) < 3:
            return pts
        (x1, y1), (x2, y2) = pts[0], pts[-1]
        dx, dy = x2 - x1, y2 - y1
        norm = math.hypot(dx, dy) or 1e-12
        best, bi = -1, 0
        for i in range(1, len(pts) - 1):
            d = abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / norm
            if d > best:
                best, bi = d, i
        if best > tol:
            return rec(pts[: bi + 1])[:-1] + rec(pts[bi:])
        return [pts[0], pts[-1]]

    out = rec([tuple(p[:2]) for p in ring])
    return out if len(out) >= 4 else [tuple(p[:2]) for p in ring]


def main():
    # ---- 町丁目（S_NAME 単位でまとめる。人口0は除く）----
    feats = iter_features(find(f"r2ka{CODE}.shp"))
    t82 = find(f"tblT001082C{CODE}.txt", required=False)
    ages = load_age_table(t82) if t82 else {}
    polys = defaultdict(list)
    pop = defaultdict(int)
    age = defaultdict(lambda: {"under15": 0, "over65": 0, "over75": 0, "total": 0})
    seen_keys = set()
    for props, geom in feats:
        name = area_name(props)
        if not name and int(props.get("JINKO") or 0) > 0:
            print(f"名前がない地区（人口{props['JINKO']}）: {props.get('KEY_CODE')} → tools/area_names.json に足してください", file=sys.stderr)
        if not name or not geom:
            continue
        polys[name].extend([geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"])
        pop[name] += int(props.get("JINKO") or 0)
        # 島などで1つの地区が複数の形に分かれていても、年齢の数は1回だけ足す
        a = ages.get(props.get("KEY_CODE")) if props.get("KEY_CODE") not in seen_keys else None
        seen_keys.add(props.get("KEY_CODE"))
        if a:
            for k in age[name]:
                age[name][k] += a[k] or 0
    names = sorted(n for n in polys if pop[n] > 0)
    print(f"町丁目: {len(names)}（人口あり）", file=sys.stderr)

    # ---- 施設・バス ----
    stops = []
    for z in sorted(glob.glob(os.path.join(D, "gtfs", "*.zip"))):
        try:
            stops += load_gtfs_trips_per_stop(z)
        except Exception as e:  # noqa: BLE001 こわれたフィードは飛ばす
            print(f"GTFS をとばしました: {z} ({e})", file=sys.stderr)
    INDICATORS["issue_bus"]["source"] = f"GTFSデータリポジトリ：{gtfs_label()}（CC BY 4.0）"
    stop_index = GridIndex(stops)
    fac = {
        "issue_shelter": load_points(find(f"P20-12_{PREF}.shp")),
        "issue_school": load_points(find(f"P29-21_{PREF}.geojson"), "P29_003=16001"),
        "issue_childcare": load_points(find(f"P14-21_{PREF}.geojson"), "P14_006=0504|0505"),
        "issue_medical": load_points(find(f"P04-20_{PREF}.geojson"), "P04_001=1|2"),
    }
    # 全国データ（P20）に避難所がない市町村は、都道府県の「緊急避難場所（地震）」のCSVで補う（data/<コード>/shelter.csv）
    sup = os.path.join(D, "shelter.csv")
    if os.path.exists(sup):
        with open(sup, encoding="cp932", errors="replace", newline="") as f:
            add = [(float(r["緯度"]), float(r["経度"]), r["タイトル"]) for r in csv.DictReader(f) if CITY_NAME in (r["所在地"] or "") and r["緯度"]]
        print(f"緊急避難場所で補った数: {len(add)}", file=sys.stderr)
        fac["issue_shelter"] += add
        INDICATORS["issue_shelter"]["label"] = "いちばん近い緊急避難場所（地震）までの距離"
        INDICATORS["issue_shelter"]["source"] = "徳島県オープンデータポータル 緊急避難場所（CC BY、2026年12月取得）"
    fac_index = {k: GridIndex(v) for k, v in fac.items()}
    for k, v in fac.items():
        print(f"{k}: {len(v)} 件", file=sys.stderr)

    # ---- 津波（市の範囲だけ読み込む）----
    allx = [p[0] for n in names for rings in polys[n] for p in rings[0]]
    ally = [p[1] for n in names for rings in polys[n] for p in rings[0]]
    bb = (min(allx) - 0.01, min(ally) - 0.01, max(allx) + 0.01, max(ally) + 0.01)
    import shapefile
    tcell = defaultdict(list)
    C = 0.005
    a40 = find(f"A40-*_{PREF}*.shp", required=False)
    if not a40:
        print("津波浸水想定がない都道府県です（津波の指標はつくりません）", file=sys.stderr)
        INDICATORS.pop("issue_tsunami")
    elif PREF == "12":
        INDICATORS["issue_tsunami"]["label"] = "千葉県が想定した最大クラスの津波の浸水の深さ（地区の平均）"
        INDICATORS["issue_tsunami"]["source"] = "国土数値情報 津波浸水想定（A40, 2018年）"
    r = shapefile.Reader(a40, encoding="cp932") if a40 else None
    depth_col = None
    if r:
        for j, fld in enumerate(r.fields[1:]):
            sample = str(r.record(0)[j]) if len(r) else ""
            if "m" in sample and ("以上" in sample or "未満" in sample):
                depth_col = j
                break
        if depth_col is None:
            depth_col = 2
    for i, sh in enumerate(r.iterShapes() if r else []):
        x0, y0, x1, y1 = sh.bbox
        if x1 < bb[0] or x0 > bb[2] or y1 < bb[1] or y0 > bb[3]:
            continue
        depth = tsunami_depth_value(r.record(i)[depth_col])
        parts = list(sh.parts) + [len(sh.points)]
        rings = [sh.points[parts[j]:parts[j + 1]] for j in range(len(parts) - 1)]
        item = (depth, (x0, y0, x1, y1), [[rings[0]] + rings[1:]])
        for cx in range(int(x0 / C), int(x1 / C) + 1):
            for cy in range(int(y0 / C), int(y1 / C) + 1):
                tcell[(cx, cy)].append(item)

    def tsunami_at(lat, lon):
        best = 0.0
        for depth, (x0, y0, x1, y1), pg in tcell.get((int(lon / C), int(lat / C)), ()):
            if depth > best and x0 <= lon <= x1 and y0 <= lat <= y1 and point_in_polygon(lon, lat, pg):
                best = depth
        return best

    # ---- 町丁目ごとに計算 ----
    values = {k: {} for k in INDICATORS}  # 津波データがない県では issue_tsunami を持たない
    extra = {}
    centers = {}
    for n in names:
        pts = sample_points(polys[n])
        centers[n] = [round(sum(p[0] for p in pts) / len(pts), 5), round(sum(p[1] for p in pts) / len(pts), 5)]
        bus = [bus_trips_near(p, stop_index) for p in pts]
        values["issue_bus"][n] = round(sum(bus) / len(bus), 1)
        ts = [tsunami_at(p[0], p[1]) for p in pts] if r else [0.0]
        if r:
            values["issue_tsunami"][n] = round(sum(ts) / len(ts), 2)
        extra[n] = {"floodShare": round(sum(1 for t in ts if t > 0) / len(ts), 2), "floodMax": max(ts)}
        for k in fac:
            ds = [nearest_dist(p, fac[k], fac_index[k]) for p in pts]
            values[k][n] = round(sum(ds) / len(ds))

    areas = []
    for i, n in enumerate(names):
        metrics = {}
        for k, meta in INDICATORS.items():
            v = values[k][n]
            rank = percentile_rank(values[k].values(), v, meta["higher_is_worse"])
            if k == "issue_tsunami" and v == 0:
                rank = 0.0  # 浸水しない地区は困り度なし
            metrics[k] = {"value": v, "rank": round(rank, 3), "stars": stars_from_rank(rank)}
        a = age[n]
        areas.append({
            "id": f"a{i}", "name": n, "center": centers[n], "population": pop[n],
            "kids": a["under15"], "elderly": a["over65"], "over75": a["over75"],
            "elderlyRate": round(a["over65"] / a["total"], 3) if a["total"] else None,
            "flood": extra[n],
            "metrics": metrics,
        })

    total_pop = sum(pop[n] for n in names)
    city_avg = {}
    for k in INDICATORS:
        city_avg[k] = round(sum(values[k][n] * pop[n] for n in names) / total_pop, 1)
    tk = sum(age[n]["under15"] for n in names)
    te = sum(age[n]["over65"] for n in names)
    tt = sum(age[n]["total"] for n in names)

    stats = {
        "population": total_pop,
        "kids": tk, "elderly": te, "elderlyRate": round(te / tt, 3) if tt else None,
        "busZeroPop": sum(pop[n] for n in names if values["issue_bus"][n] < 0.5),
        "busZeroAreas": sum(1 for n in names if values["issue_bus"][n] < 0.5),
        "floodPop": sum(pop[n] for n in names if extra[n]["floodShare"] >= 0.5),
        "floodDeepPop": sum(pop[n] for n in names if values.get("issue_tsunami", {}).get(n, 0) >= 2),
        "shelterFarPop": sum(pop[n] for n in names if values["issue_shelter"][n] >= 1000),
        "clinicFarPop": sum(pop[n] for n in names if values["issue_medical"][n] >= 2000),
    }
    data = {
        "city": CITY_NAME, "cityCode": CODE, "areaSource": AREA_SOURCE,
        "generatedAt": date.today().isoformat(),
        "indicators": INDICATORS, "cityAverage": city_avg, "cityStats": stats, "areas": areas,
    }
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write("// 自動生成: tools/build_city.py（手で編集しないでください）\n")
        f.write("const OPEN_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")

    # ---- 地図用の境界（軽量化）----
    gfeats = []
    for i, n in enumerate(names):
        mp = []
        for rings in polys[n]:
            outer = simplify(rings[0], 0.00015)
            mp.append([[[round(x, 4), round(y, 4)] for x, y in outer]])
        gfeats.append({"type": "Feature", "properties": {"id": f"a{i}"},
                       "geometry": {"type": "MultiPolygon", "coordinates": mp}})
    with open(OUT_GEO, "w", encoding="utf-8") as f:
        json.dump({"type": "FeatureCollection", "features": gfeats}, f, separators=(",", ":"))
    print(json.dumps(stats, ensure_ascii=False), file=sys.stderr)


if __name__ == "__main__":
    main()
