#!/usr/bin/env bash
# 全国どの市町村でも：オープンデータを取ってきて、cities/<市町村コード>/ の opendata.js と areas.geojson を作る
# 使い方: tools/build_city.sh <市町村コード5けた> <市町村名>
#   例: tools/build_city.sh 36201 徳島市 ／ tools/build_city.sh 36202 鳴門市
# 必要: curl, unzip, python3, pip install pyshp
# できたら cities.js に1行足すと、アプリで選べるようになります。
set -euo pipefail
cd "$(dirname "$0")/.."
CODE="$1"; NAME="$2"; PREF="${CODE:0:2}"
D="data/$CODE"; K="data/ksj$PREF"
mkdir -p "$D/gtfs" "$D/t82" "$K"

# 1) 町丁目の境界・人口：e-Stat 国勢調査2020 小地域
curl -sfL -o "$D/estat.zip" "https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=$CODE&coordSys=1&format=shape&downloadType=5&datum=2011"
unzip -o -q "$D/estat.zip" -d "$D/x_estat"
# 2) 年齢5歳階級別人口：e-Stat 国勢調査2020 小地域集計 T001082
curl -sfL -o "$D/t82.zip" "https://www.e-stat.go.jp/gis/statmap-search/data?statsId=T001082&code=$CODE&downloadType=2" && unzip -o -q "$D/t82.zip" -d "$D/t82" || echo "年齢のデータは取れませんでした（なくても動きます）"

# 3) 時刻表：GTFSデータリポジトリにある、その都道府県のフィード全部（CC BY 4.0）
# 同じ県で取ってあれば、それを使う（GTFS_FROM=<取ってあるgtfsフォルダ>）
if [ -n "${GTFS_FROM:-}" ] && [ -f "$GTFS_FROM/feeds.json" ]; then cp --update=none "$GTFS_FROM"/* "$D/gtfs/"; else
curl -sfL "https://api.gtfs-data.jp/v2/feeds?pref=$((10#$PREF))" -o "$D/gtfs/feeds_raw.json"
python3 - "$D/gtfs" <<'PY'
import json, sys, urllib.request, os
d = sys.argv[1]
raw = json.load(open(os.path.join(d, "feeds_raw.json"), encoding="utf-8"))
feeds = [f for f in raw.get("body", raw) if not f.get("feed_is_discontinued")]
json.dump(feeds, open(os.path.join(d, "feeds.json"), "w", encoding="utf-8"), ensure_ascii=False)
for f in feeds:
    url = f"https://api.gtfs-data.jp/v2/organizations/{f['organization_id']}/feeds/{f['feed_id']}/files/feed.zip"
    out = os.path.join(d, f"{f['organization_id']}_{f['feed_id']}.zip")
    try:
        urllib.request.urlretrieve(url, out)
        print("GTFS", f["feed_name"])
    except Exception as e:
        print("GTFS とれず", f["feed_name"], e)
PY
fi

# 4) 国土数値情報（都道府県ごと）：医療機関・福祉施設・学校・避難施設・津波浸水想定（津波は、ない県もある）
for u in P04/P04-20/P04-20_${PREF}_GML.zip P14/P14-21/P14-21_${PREF}_GML.zip P29/P29-21/P29-21_${PREF}_GML.zip P20/P20-12/P20-12_${PREF}_GML.zip; do
  z=$(basename "$u"); [ -f "$K/$z" ] || curl -sfL -o "$K/$z" "https://nlftp.mlit.go.jp/ksj/gml/data/$u"; { unzip -o -q "$K/$z" -d "$K/x_${z%.zip}" || [ $? -eq 1 ]; }  # 1 は警告だけ（続ける）
done
for v in A40-23 A40-20 A40-16; do
  z="${v}_${PREF}_GML.zip"
  if [ -f "$K/$z" ] || curl -sfL -o "$K/$z" "https://nlftp.mlit.go.jp/ksj/gml/data/A40/$v/$z"; then { unzip -o -q "$K/$z" -d "$K/x_${z%.zip}" || [ $? -eq 1 ]; } && break; fi
  rm -f "$K/$z"
done

# 町のデータと県のデータを1つのフォルダに見えるようにして計算
ln -sfn "$(pwd)/$K" "$D/ksj"
python3 tools/build_city.py "$D" "$CODE" "$NAME" "cities/$CODE"
echo "できました: cities/$CODE/ → cities.js に { code: \"$CODE\", name: \"$NAME\", pref: \"…\", election: null } を足してください"
