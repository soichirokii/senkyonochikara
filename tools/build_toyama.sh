#!/usr/bin/env bash
# 富山市のオープンデータを取得して opendata.js を作る（再現用）
# 必要: curl, unzip, python3, pip install pyshp
set -euo pipefail
cd "$(dirname "$0")/.."
D=data/toyama
mkdir -p "$D/gtfs"

# 1) 地区の境界と人口：e-Stat 国勢調査2020 小地域（町丁・字等）富山市
curl -sL -o "$D/estat.zip" "https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=16201&coordSys=1&format=shape&downloadType=5&datum=2011"
unzip -o -q "$D/estat.zip" -d "$D"

# 2) バス・路面電車の時刻表：GTFSデータリポジトリ（CC BY 4.0）
for f in chitetsu/chitetsubus chitetsu/chitetsushinaidensha \
         toyamacity/maidohayabus toyamacity/yamadacommunitybus toyamacity/fuchucommunitybus \
         toyamacity/oyamacommunitybus toyamacity/horikawaminamicommunitybus \
         toyamacity/yatsuocommunitybus toyamacity/kurehaikiikibus; do
  curl -sL -o "$D/gtfs/${f/\//_}.zip" "https://api.gtfs-data.jp/v2/organizations/${f%/*}/feeds/${f#*/}/files/feed.zip"
done

# 3) 施設の位置：国土数値情報（医療機関 P04 / 福祉施設 P14 / 文化施設 P27）富山県
curl -sL -o "$D/P04.zip" https://nlftp.mlit.go.jp/ksj/gml/data/P04/P04-20/P04-20_16_GML.zip
curl -sL -o "$D/P14.zip" https://nlftp.mlit.go.jp/ksj/gml/data/P14/P14-21/P14-21_16_GML.zip
curl -sL -o "$D/P27.zip" https://nlftp.mlit.go.jp/ksj/gml/data/P27/P27-13/P27-13_16.zip
unzip -o -q -j "$D/P04.zip" '*.geojson' -d "$D"
unzip -o -q -j "$D/P14.zip" '*.geojson' -d "$D"
unzip -o -q -j "$D/P27.zip" -d "$D"

GTFS_ARGS=()
for z in "$D"/gtfs/*.zip; do GTFS_ARGS+=(--gtfs "$z"); done

python3 tools/build_opendata.py \
  --city 富山市 \
  --areas "$D/r2ka16201.shp" --area-name-prop S_NAME --area-pop-prop JINKO \
  "${GTFS_ARGS[@]}" \
  --facility "library=$D/P27-13_16.shp:図書館" \
  --facility "nursery=$D/P14-21_16.geojson:P14_006=0504|0505" \
  --facility "clinic=$D/P04-20_16.geojson:P04_001=1|2" \
  --area-source "地区の境界・人口：e-Stat 国勢調査2020 小地域" \
  --source-label "bus_trips=GTFSデータリポジトリ（富山地方鉄道・富山市コミュニティバス等）" \
  --source-label "library_dist=国土数値情報 文化施設（P27, 2013年）" \
  --source-label "nursery_dist=国土数値情報 福祉施設（P14, 2021年：保育所・認定こども園）" \
  --source-label "clinic_dist=国土数値情報 医療機関（P04, 2020年：病院・診療所）" \
  --out opendata.js
