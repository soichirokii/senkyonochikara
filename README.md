# せんきょのちから（徳島市版）

自分の町の困りごとを**オープンデータ**で「悩みモンスター」にして、**実際にあった選挙（2024年 徳島市長選挙）の公約**とくらべる、主権者教育のためのWebアプリです。小学校高学年から大人まで、同じ画面で使えます。

- 公開URL: https://senkyonochikara.vercel.app
- アーバンデータチャレンジ2026 応募作品

## 使っているデータ
| 悩み | データ |
|---|---|
| バスが少ない | GTFSデータリポジトリ（徳島市営バス・徳島バス・上八万コミュニティバス・応神ふれあいバス）CC BY 4.0 |
| 津波 | 国土数値情報 津波浸水想定（A40, 徳島県） |
| 避難所が遠い | 国土数値情報 避難施設（P20） |
| 小学校が遠い | 国土数値情報 学校（P29） |
| 保育所が遠い | 国土数値情報 福祉施設（P14） |
| 病院が遠い | 国土数値情報 医療機関（P04） |
| 町丁目・人口・年齢 | e-Stat 国勢調査2020 小地域 |
| 年代別投票率 | 徳島市選挙管理委員会「結果調べ」 |

公約は選挙公報の見出しの要約と報道から作っています（出典は `data.js` の `SOURCES`）。

## データの作り直し
```
pip install pyshp
tools/build_tokushima.sh   # opendata.js と areas.geojson を作る
```

## 構成
素のHTML/CSS/JS（ビルド不要）。`index.html` / `app.js` / `data.js`（選挙・モンスター）/ `opendata.js`（自動生成）/ `areas.geojson`（地図）/ `sprites.js` / `furigana.js` / `vendor/leaflet`

## 全国どこでも（ほかの市町村で動かす）

町のデータは、全国で公開されているオープンデータだけで作っています。市町村コードを入れるだけで、その市の町丁目ごとのデータができます。

```bash
pip install pyshp
tools/build_city.sh 36202 鳴門市   # cities/36202/ ができる
```

できたら `cities.js` に1行足すと、アプリで選べます（`?city=36202`）。選挙の公約を足す方法は [elections/README.md](elections/README.md) を見てください。

## オープンデータ

町ごとの悩み指標と、「悩み × 公約」の対応表を CSV（CC BY 4.0）で公開しています → [opendata/](opendata/README.md)
