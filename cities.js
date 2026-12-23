/**
 * せんきょのちから ― 対応している市町村と選挙
 * 町のデータ（cities/<code>/）は tools/build_city.py で全国どの市町村でも作れます。
 * 選挙（elections/*.js）を足すと、その市で公約の「技」が使えるようになります。
 */
const CITIES = [
  { code: "36201", name: "徳島市", pref: "徳島県", election: "36201-2024-mayor", sample: ["川内町平石", "一番町", "八万町", "国府町府中"] },
  {
    code: "36202", name: "鳴門市", pref: "徳島県", election: null, sample: ["鳴門町高島", "撫養町斎田", "大麻町板東", "里浦町里浦"],
    electionNote: {
      text: "鳴門市では2025年11月23日に市長選挙がありました（現職と新人の2人）。報道では「高齢化を見すえた公共交通」と「最大約6mの津波に備えた防災」が争点とされました。結果は現職が5選（投票率56.75%）。現職の政策提案は本人のnoteで読めますが、新人の公約は見つけられませんでした。片方だけ載せると不公平になるので、ここでは技にしていません。両方そろえば戦えるようになります。",
      label: "選挙ドットコム（2025年11月20日）鳴門市長選挙は新人と現職の戦い",
      url: "https://go2senkyo.com/articles/2025/11/20/125010.html",
      more: [
        { label: "徳島新聞（2025年11月）鳴門市長に泉氏5選　投票率56・75%", url: "https://www.topics.or.jp/articles/-/1343006" },
        { label: "泉理彦 note「鳴門を動かす5つの力」(政策提案)", url: "https://note.com/quick_turkey5554/n/n05d0ddd6294b" },
      ],
    },
  },
];
const DEFAULT_CITY = "36201";

/** 遊んだ人のアンケート（Googleフォームなど）。URLを入れると、結果画面にボタンが出ます */
const SURVEY_URL = "";
