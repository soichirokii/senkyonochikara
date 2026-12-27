/**
 * せんきょのちから ― 対応している市町村と選挙
 * 町のデータ（cities/<code>/）は tools/build_city.py で全国どの市町村でも作れます。
 * 選挙（elections/*.js）を足すと、その市で公約の「技」が使えるようになります。
 */
const CITIES = [
  { code: "36201", name: "徳島市", pref: "徳島県", election: "36201-2024-mayor", sample: ["川内町平石", "一番町", "八万町", "国府町府中"] },
  { code: "36204", name: "阿南市", pref: "徳島県", election: "36204-2023-mayor", sample: ["那賀川町", "才見町三本松", "富岡町西新町"] },
  { code: "36202", name: "鳴門市", pref: "徳島県", election: "36202-2025-mayor", sample: ["鳴門町高島", "撫養町斎田", "大麻町板東", "里浦町里浦"] },
];
const DEFAULT_CITY = "36201";

/** 遊んだ人のアンケート（Googleフォームなど）。URLを入れると、結果画面にボタンが出ます */
const SURVEY_URL = "";
