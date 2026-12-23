/**
 * せんきょのちから ― 対応している市町村と選挙
 * 町のデータ（cities/<code>/）は tools/build_city.py で全国どの市町村でも作れます。
 * 選挙（elections/*.js）を足すと、その市で公約の「技」が使えるようになります。
 */
const CITIES = [
  { code: "36201", name: "徳島市", pref: "徳島県", election: "36201-2024-mayor", sample: ["川内町平石", "一番町", "八万町", "国府町府中"] },
];
const DEFAULT_CITY = "36201";
