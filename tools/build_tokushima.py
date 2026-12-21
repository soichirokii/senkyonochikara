#!/usr/bin/env python3
"""
徳島市のオープンデータから、町丁目ごとの「困りごと指標」を作る。
出力: opendata.js（const OPEN_DATA = {...}）と areas.geojson（地図の塗り分け用）

使い方: tools/build_tokushima.sh を参照（データの取得から実行まで）
必要: python3, pyshp（pip install pyshp）
"""
import csv
import io
import json
import math
import os
import sys
from collections import defaultdict
from datetime import date

sys.path.insert(0, os.path.dirname(__file__))
from build_opendata import (  # noqa: E402
    GridIndex, haversine_m, iter_features, load_gtfs_trips_per_stop, load_points,
    point_in_polygon, sample_points, bus_trips_near, nearest_dist, percentile_rank, stars_from_rank,
)

D = sys.argv[1] if len(sys.argv) > 1 else "data/tokushima"
OUT_JS = sys.argv[2] if len(sys.argv) > 2 else "opendata.js"
OUT_GEO = sys.argv[3] if len(sys.argv) > 3 else "areas.geojson"

# 指標の定義（issueId は data.js の悩みモンスターと対応）
INDICATORS = {
    "issue_bus": {"label": "近くのバス停の平日の便数（上下合計）", "unit": "便/日", "higher_is_worse": False,
                  "source": "GTFSデータリポジトリ：徳島市営バス・徳島バス・上八万コミュニティバス・応神ふれあいバス（CC BY 4.0）"},
    "issue_tsunami": {"label": "南海トラフ地震の津波で想定される浸水の深さ（地区の平均）", "unit": "m", "higher_is_worse": True,
                      "source": "国土数値情報 津波浸水想定（A40, 2016年, 徳島県）"},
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
    """'1m以上 ～ 2m未満' → 区間の真ん中の値（m）"""
    table = {"0.01m以上 ～ 0.3m未満": 0.15, "0.3m以上 ～ 1m未満": 0.65, "1m以上 ～ 2m未満": 1.5,
             "2m以上 ～ 3m未満": 2.5, "3m以上 ～ 4m未満": 3.5, "4m以上 ～ 5m未満": 4.5,
             "5m以上 ～ 10m未満": 7.5, "10m以上": 10.0}
    return table.get(label.strip(), 0.0)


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
    feats = iter_features(f"{D}/x_estat/r2ka36201.shp")
    ages = load_age_table(f"{D}/t82/tblT001082C36201.txt")
    polys = defaultdict(list)
    pop = defaultdict(int)
    age = defaultdict(lambda: {"under15": 0, "over65": 0, "over75": 0, "total": 0})
    for props, geom in feats:
        name = (props.get("S_NAME") or "").strip()
        if not name or not geom:
            continue
        polys[name].extend([geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"])
        pop[name] += int(props.get("JINKO") or 0)
        a = ages.get(props.get("KEY_CODE"))
        if a:
            for k in age[name]:
                age[name][k] += a[k] or 0
    names = sorted(n for n in polys if pop[n] > 0)
    print(f"町丁目: {len(names)}（人口あり）", file=sys.stderr)

    # ---- 施設・バス ----
    stops = []
    for z in sorted(os.listdir(f"{D}/gtfs")):
        stops += load_gtfs_trips_per_stop(f"{D}/gtfs/{z}")
    stop_index = GridIndex(stops)
    fac = {
        "issue_shelter": load_points(f"{D}/x_P20-12_36_GML/P20-12_36.shp"),
        "issue_school": load_points(f"{D}/x_P29-21_36_GML/P29-21_36.geojson", "P29_003=16001"),
        "issue_childcare": load_points(f"{D}/x_P14-21_36_GML/P14-21_36.geojson", "P14_006=0504|0505"),
        "issue_medical": load_points(f"{D}/x_P04-20_36_GML/P04-20_36_GML/P04-20_36.geojson", "P04_001=1|2"),
    }
    fac_index = {k: GridIndex(v) for k, v in fac.items()}
    for k, v in fac.items():
        print(f"{k}: {len(v)} 件", file=sys.stderr)

    # ---- 津波（市の範囲だけ読み込む）----
    allx = [p[0] for n in names for rings in polys[n] for p in rings[0]]
    ally = [p[1] for n in names for rings in polys[n] for p in rings[0]]
    bb = (min(allx) - 0.01, min(ally) - 0.01, max(allx) + 0.01, max(ally) + 0.01)
    import shapefile
    r = shapefile.Reader(f"{D}/x_A40-16_36_GML/A40-16_36.shp", encoding="cp932")
    tcell = defaultdict(list)
    C = 0.005
    for i, sh in enumerate(r.iterShapes()):
        x0, y0, x1, y1 = sh.bbox
        if x1 < bb[0] or x0 > bb[2] or y1 < bb[1] or y0 > bb[3]:
            continue
        depth = tsunami_depth_value(r.record(i)[2])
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
    values = {k: {} for k in INDICATORS}
    extra = {}
    centers = {}
    for n in names:
        pts = sample_points(polys[n])
        centers[n] = [round(sum(p[0] for p in pts) / len(pts), 5), round(sum(p[1] for p in pts) / len(pts), 5)]
        bus = [bus_trips_near(p, stop_index) for p in pts]
        values["issue_bus"][n] = round(sum(bus) / len(bus), 1)
        ts = [tsunami_at(p[0], p[1]) for p in pts]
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
        "kids": tk, "elderly": te, "elderlyRate": round(te / tt, 3),
        "busZeroPop": sum(pop[n] for n in names if values["issue_bus"][n] < 0.5),
        "busZeroAreas": sum(1 for n in names if values["issue_bus"][n] < 0.5),
        "floodPop": sum(pop[n] for n in names if extra[n]["floodShare"] >= 0.5),
        "floodDeepPop": sum(pop[n] for n in names if values["issue_tsunami"][n] >= 2),
        "shelterFarPop": sum(pop[n] for n in names if values["issue_shelter"][n] >= 1000),
        "clinicFarPop": sum(pop[n] for n in names if values["issue_medical"][n] >= 2000),
    }
    data = {
        "city": "徳島市", "cityCode": "36201", "areaSource": AREA_SOURCE,
        "generatedAt": date.today().isoformat(),
        "indicators": INDICATORS, "cityAverage": city_avg, "cityStats": stats, "areas": areas,
    }
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write("// 自動生成: tools/build_tokushima.py（手で編集しないでください）\n")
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
