"""
通学路の事故（歩行中・自転車の24歳以下がまきこまれた交通事故）の指標を、作ってある市のデータに足す。

  python3 tools/add_traffic.py <市町村コード> <honhyo_YYYY.csv ...>
  ※ 比べる選挙より前の年のファイルを渡す（例：2024年4月の選挙なら 2021〜2023年）

データ：警察庁「交通事故統計情報のオープンデータ」本票（CC BY 4.0 互換の政府標準利用規約）
  https://www.npa.go.jp/publications/statistics/koutsuu/opendata/index_opendata.html
数え方：町の中心から半径500m以内で起きた、次の両方にあてはまる人身事故の件数（数年分の合計）
  ・当事者のどちらかが「歩行者」か「自転車」
  ・その歩行者・自転車の人の年齢が「0〜24歳」（警察庁の区分でいちばん若い層）
"""
import csv
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from build_city import percentile_rank, stars_from_rank  # noqa: E402

RADIUS = 500
IN_AREA = "--in-area" in sys.argv  # 1つの地区が広い市町村用：中心から500mではなく、地区の中で起きた件数を数える
CODE, *FILES = [a for a in sys.argv[1:] if a != "--in-area"]
JS = f"cities/{CODE}/opendata.js"
head, body = open(JS, encoding="utf-8").read().split("const OPEN_DATA = ", 1)
data = json.loads(body.rstrip().rstrip(";"))
areas = data["areas"]
lats = [a["center"][0] for a in areas]  # center は [緯度, 経度]
lons = [a["center"][1] for a in areas]
bb = (min(lons) - 0.02, min(lats) - 0.02, max(lons) + 0.02, max(lats) + 0.02)


def dms(s, deg_len):
    s = s.strip()
    if not s.isdigit() or len(s) < deg_len + 4:
        return None
    d, m, sec = int(s[:deg_len]), int(s[deg_len:deg_len + 2]), int(s[deg_len + 2:]) / (10 ** (len(s) - deg_len - 4))
    return d + m / 60 + sec / 3600


YOUNG_WALK_BIKE = {"61", "51", "52"}
FILE_YEARS = {int("".join(ch for ch in os.path.basename(f) if ch.isdigit())[:4]) for f in FILES}
pts, years = [], []
for path in FILES:
    with open(path, encoding="cp932", errors="replace") as f:
        r = csv.reader(f)
        h = r.__next__()
        col = lambda key: next(i for i, n in enumerate(h) if key in n)  # noqa: E731
        ilat, ilon = col("緯度"), col("経度")
        ita, itb, iaa, iab, iy = col("当事者種別（当事者A）"), col("当事者種別（当事者B）"), col("年齢（当事者A）"), col("年齢（当事者B）"), col("発生日時　　年")
        for row in r:
            lat, lon = dms(row[ilat], 2), dms(row[ilon], 3)
            if lat is None or lon is None or not (bb[0] <= lon <= bb[2] and bb[1] <= lat <= bb[3]):
                continue
            young = (row[ita].strip() in YOUNG_WALK_BIKE and row[iaa].strip() == "01") or \
                    (row[itb].strip() in YOUNG_WALK_BIKE and row[iab].strip() == "01")
            if young and int(row[iy]) in FILE_YEARS:
                pts.append((lon, lat))
                years.append(int(row[iy]))
print(f"{CODE}: 事故 {len(pts)} 件（{min(FILE_YEARS)}〜{max(FILE_YEARS)}年）", file=sys.stderr)

KX = 111320 * math.cos(math.radians(sum(lats) / len(lats)))
KY = 110950
cell = {}
for p in pts:
    cell.setdefault((int(p[0] * KX / RADIUS), int(p[1] * KY / RADIUS)), []).append(p)
vals = {}
for a in areas:
    x, y = a["center"][1] * KX, a["center"][0] * KY
    cx, cy = int(x / RADIUS), int(y / RADIUS)
    n = 0
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for p in cell.get((cx + dx, cy + dy), ()):
                if (p[0] * KX - x) ** 2 + (p[1] * KY - y) ** 2 <= RADIUS ** 2:
                    n += 1
    vals[a["id"]] = n

if IN_AREA:
    import glob
    from build_opendata import iter_features, point_in_polygon
    polys = {}
    for props, geom in iter_features(glob.glob(f"data/{CODE}/**/r2ka{CODE}.shp", recursive=True)[0]):
        if geom:
            polys.setdefault((props.get("S_NAME") or "").strip(), []).extend([geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"])
    vals = {a["id"]: sum(1 for p in pts if point_in_polygon(p[0], p[1], polys[a["name"]])) for a in areas}

y0, y1 = min(FILE_YEARS), max(FILE_YEARS)  # 件数が少なくても、調べた年の範囲を書く
data["indicators"]["issue_traffic"] = {
    "label": f"{'地区の中' if IN_AREA else '町の中心から500m以内'}で、歩行中・自転車の24歳以下がまきこまれた交通事故（{y0}〜{y1}年の合計）",
    "unit": "件", "higher_is_worse": True,
    "source": f"警察庁 交通事故統計オープンデータ（{y0}〜{y1}年）",
}
allv = list(vals.values())
for a in areas:
    v = vals[a["id"]]
    rank = 0.0 if v == 0 else percentile_rank(allv, v, True)
    a["metrics"]["issue_traffic"] = {"value": v, "rank": round(rank, 3), "stars": stars_from_rank(rank)}
tp = sum(a["population"] for a in areas)
data["cityAverage"]["issue_traffic"] = round(sum(vals[a["id"]] * a["population"] for a in areas) / tp, 1)
data["cityStats"]["trafficInArea"] = IN_AREA
data["cityStats"]["trafficYears"] = f"{y0}〜{y1}"
with open(JS, "w", encoding="utf-8") as f:
    f.write(head + "const OPEN_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(json.dumps({"avg": data["cityAverage"]["issue_traffic"], "max": max(allv), "zero": allv.count(0), "areas": len(allv)}), file=sys.stderr)
