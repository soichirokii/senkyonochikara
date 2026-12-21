#!/usr/bin/env bash
# 徳島市のオープンデータを取得して opendata.js と areas.geojson を作る（再現用）
# 必要: curl, unzip, python3, pip install pyshp
set -euo pipefail
cd "$(dirname "$0")/.."
D=data/tokushima
mkdir -p "$D/gtfs" "$D/t82"

# 1) 町丁目の境界・人口：e-Stat 国勢調査2020 小地域（徳島市 36201）
curl -sL -o "$D/estat.zip" "https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=36201&coordSys=1&format=shape&downloadType=5&datum=2011"
unzip -o -q "$D/estat.zip" -d "$D/x_estat"
# 2) 年齢5歳階級別人口：e-Stat 国勢調査2020 小地域集計 T001082
curl -sL -o "$D/t82.zip" "https://www.e-stat.go.jp/gis/statmap-search/data?statsId=T001082&code=36201&downloadType=2"
unzip -o -q "$D/t82.zip" -d "$D/t82"

# 3) バスの時刻表：GTFSデータリポジトリ（CC BY 4.0）
for f in tokushima-shiei/tokushimacitybus tokubus/tokushimabus tokushimacity/kamihachimanbus tokushimacity/oujinfureaibus; do
  curl -sL -o "$D/gtfs/${f/\//_}.zip" "https://api.gtfs-data.jp/v2/organizations/${f%/*}/feeds/${f#*/}/files/feed.zip"
done

# 4) 国土数値情報（徳島県 36）：医療機関・福祉施設・学校・避難施設・津波浸水想定
for u in P04/P04-20/P04-20_36_GML.zip P14/P14-21/P14-21_36_GML.zip P29/P29-21/P29-21_36_GML.zip P20/P20-12/P20-12_36_GML.zip A40/A40-16/A40-16_36_GML.zip; do
  z=$(basename "$u"); curl -sL -o "$D/$z" "https://nlftp.mlit.go.jp/ksj/gml/data/$u"; unzip -o -q "$D/$z" -d "$D/x_${z%.zip}"
done

python3 tools/build_tokushima.py "$D" opendata.js areas.geojson
