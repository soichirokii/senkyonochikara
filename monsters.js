/**
 * せんきょのちから ― 町の悩みモンスター（全国共通）
 * どの市町村でも、同じオープンデータ（国勢調査・国土数値情報・GTFS・警察庁の交通事故データ）から強さを計算します。
 *   id     … opendata.js の指標（metrics）の id
 *   place  … 町の地図のどこに出るか
 * 市ぜんたいの悩み（ボス）は、選挙ごとに elections/*.js に書きます。
 */
const AREA_MONSTERS = [
  { id: "issue_tsunami", place: "sea", sprite: "wave_blue", name: "つなみウェーブ", worry: "津波がこわい" },
  { id: "issue_bus", place: "bus", sprite: "slime_blue", name: "バスこないスライム", worry: "バスが少ない" },
  { id: "issue_school", place: "school", sprite: "bag_heavy", name: "とおいランドセル", worry: "小学校が遠い" },
  { id: "issue_medical", place: "hospital", sprite: "ghost_tired", name: "びょういんトオイゴースト", worry: "病院が遠い" },
  { id: "issue_childcare", place: "nursery", sprite: "cloud_purple", name: "ほいくえんトオイ雲", worry: "保育所が遠い" },
  { id: "issue_shelter", place: "shelter", sprite: "house_lost", name: "にげばないハウス", worry: "避難所が遠い" },
  { id: "issue_traffic", place: "road", sprite: "signal_red", name: "ヒヤリしんごう", worry: "通学路の事故が心配" },
];

/** 町の地図の場所（townart.js の絵の上の位置。単位は絵の座標 181×226） */
const TOWN_PLACES = {
  sea: { name: "海の近く", box: [96, 6, 64, 24] },
  bus: { name: "バス停", box: [96, 86, 18, 30] },
  school: { name: "小学校", box: [110, 48, 62, 44] },
  hospital: { name: "病院", box: [22, 50, 48, 38] },
  nursery: { name: "保育所", box: [22, 92, 40, 22], markRight: true },
  shelter: { name: "避難所", box: [24, 172, 48, 28] },
  road: { name: "交差点", box: [78, 126, 28, 14] },
  cityhall: { name: "市役所・駅前", box: [110, 134, 62, 64] },
};
const TOWN_ART_SIZE = [181, 226];
const HERO_HOME = [80, 116];
