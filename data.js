/**
 * せんきょのちから（徳島市版）― 悩みモンスターと、過去の選挙の公約データ
 *
 * 候補者の公約は、2024年4月7日の徳島市長選挙のもの。
 * 選挙公報の見出しの要約と報道から作っています（原文の全文ではありません）。
 * relation … direct = 見出しに直接書いてある / related = 関係がありそう（中身は公報で確認）
 */
const SOURCES = {
  koho: {
    label: "徳島市選挙管理委員会「令和6年4月7日執行 徳島市長選挙公報」の見出しの要約（公報は現在、市のサイトで公開終了）",
    url: "https://osanpo-picks.com/tokushima-senkyo/",
  },
  kokumin: {
    label: "国民民主党ニュース（2024年4月5日）福山候補の街頭演説",
    url: "https://new-kokumin.jp/news/election/20240405_3",
  },
  go2senkyo: {
    label: "選挙ドットコム（2024年4月5日）徳島市長選挙は新人と元職の一騎打ち",
    url: "https://go2senkyo.com/articles/2024/04/05/93383.html",
  },
  turnout2020: {
    label: "徳島市選挙管理委員会「令和2年 徳島市長選挙 結果調べ」",
    url: "https://www.city.tokushima.tokushima.jp/shisei/senkyo/kekka.files/R02.shityoukekkashirabe.pdf",
  },
};

const ELECTION = {
  title: "2024年 徳島市長選挙",
  date: "2024年4月7日",
  note: "現職は立候補せず、元職と新人の一騎打ちでした。争点は「中心市街地のにぎわい」「子育て」「阿波おどりの運営」などと報道されました。",
  noteSrc: "go2senkyo",
  turnout: 41.37,
  voters: 205296,
  resultSrc: "koho",
  candidates: [
    {
      id: "endo",
      name: "遠藤 彰良",
      kana: "えんどう あきよし",
      color: "#2563eb",
      profile: "元職（当時68歳）。元アナウンサー。2016年に市長に初当選、2020年は落選。",
      votes: 48292,
      elected: true,
      pledges: [
        { id: "e_reform", title: "市民目線の改革", src: "koho" },
        { id: "e_station", title: "県市協調で街の賑わいを（JR徳島駅周辺のまちづくり）", src: "koho" },
        { id: "e_kids", title: "子育て・高齢福祉", src: "koho" },
        { id: "e_disaster", title: "防災対策", src: "koho" },
        { id: "e_trash", title: "ゴミ処理施設", src: "koho" },
        { id: "e_dx", title: "デジタル化（DX）", src: "koho" },
      ],
    },
    {
      id: "fukuyama",
      name: "福山 守",
      kana: "ふくやま まもる",
      color: "#16a34a",
      profile: "新人（当時71歳）。国民民主党推薦。市議・県議を経て衆議院議員を3期。",
      votes: 35218,
      elected: false,
      pledges: [
        { id: "f_free", title: "5つの子育て「無償化」", src: "koho" },
        { id: "f_lunch", title: "小中学校の給食無償化", src: "kokumin" },
        { id: "f_medical", title: "高校生までの医療費の自己負担を無償化", src: "kokumin" },
        { id: "f_elder", title: "お年寄りを優しくサポート", src: "koho" },
        { id: "f_silver", title: "「シルバー特区」と「外国人学校」", src: "koho" },
        { id: "f_rebuild", title: "混乱する市政の立て直し", src: "koho" },
      ],
    },
  ],
};

/**
 * 悩みモンスター
 *   kind: "area" … 町ごとのオープンデータで強さが変わる / "city" … 市全体の悩み（ボス）
 *   answers: この悩みにこたえる公約 [{ pledge, relation }]
 */
const MONSTERS = [
  {
    id: "issue_bus", kind: "area", short: "🚌 バス", sprite: "slime_blue",
    name: "バスこないスライム",
    worry: "バスが少なくて、出かけにくい",
    voice: "車がないと、どこにも行けないよ…",
    answers: [],
  },
  {
    id: "issue_tsunami", kind: "area", short: "🌊 津波", sprite: "wave_blue",
    name: "つなみウェーブ",
    worry: "大きな地震のとき、津波で家が水につかるかも",
    voice: "南海トラフ地震がきたら、どこまで水がくるの？",
    answers: [{ pledge: "e_disaster", relation: "direct" }],
  },
  {
    id: "issue_shelter", kind: "area", short: "🏫 避難所", sprite: "house_lost",
    name: "にげばないハウス",
    worry: "避難所が遠くて、にげるのが大変",
    voice: "おばあちゃんと一緒だと、遠くまで歩けない…",
    answers: [{ pledge: "e_disaster", relation: "direct" }],
  },
  {
    id: "issue_school", kind: "area", short: "🎒 小学校", sprite: "bag_heavy",
    name: "とおいランドセル",
    worry: "小学校が遠くて、通学が大変",
    voice: "毎日歩くの、けっこう遠いんだ",
    answers: [],
  },
  {
    id: "issue_childcare", kind: "area", short: "👶 保育所", sprite: "cloud_purple",
    name: "ほいくえんトオイ雲",
    worry: "保育所・こども園が遠くて、送り迎えが大変",
    voice: "仕事の前に送っていくのが、毎朝たいへん",
    answers: [
      { pledge: "f_free", relation: "related" },
      { pledge: "e_kids", relation: "related" },
    ],
  },
  {
    id: "issue_medical", kind: "area", short: "🏥 病院", sprite: "ghost_tired",
    name: "びょういんトオイゴースト",
    worry: "病院や診療所が遠い",
    voice: "熱が出たとき、すぐ行ける病院がほしい",
    answers: [
      { pledge: "f_elder", relation: "related" },
      { pledge: "f_medical", relation: "related" },
      { pledge: "e_kids", relation: "related" },
    ],
  },
  {
    id: "boss_station", kind: "city", sprite: "golem_stone",
    name: "さびれ駅前ゴーレム",
    worry: "駅前・中心街のにぎわいがへっている",
    voice: "駅前のデパートが閉店して、さびしくなった",
    fact: "JR徳島駅前の百貨店（そごう徳島店）が2020年8月に閉店。中心市街地のにぎわいは2024年の選挙でも争点になりました。",
    answers: [{ pledge: "e_station", relation: "direct" }],
  },
  {
    id: "boss_money", kind: "city", sprite: "mimic_gold",
    name: "子育てお金ミミック",
    worry: "子育てにお金がかかる",
    voice: "給食費や病院代、けっこうかかるんだよね",
    fact: "徳島市の15歳未満の子どもは約2万8千人（2020年国勢調査）。",
    answers: [
      { pledge: "f_free", relation: "direct" },
      { pledge: "f_lunch", relation: "direct" },
      { pledge: "f_medical", relation: "direct" },
      { pledge: "e_kids", relation: "related" },
    ],
  },
  {
    id: "boss_trash", kind: "city", sprite: "bat_dark",
    name: "ゴミあふれバット",
    worry: "新しいごみ処理施設をどうするか",
    voice: "ごみを燃やす施設、古くなってるって聞いた",
    fact: "新しいごみ処理施設をどこにどう作るかは、徳島市で長く議論が続いているテーマです。",
    answers: [{ pledge: "e_trash", relation: "direct" }],
  },
];

/** 年代別の投票率（2020年 徳島市長選挙） */
const TURNOUT_BY_AGE = {
  election: "2020年 徳島市長選挙",
  src: "turnout2020",
  rows: [
    ["18歳", 30.76], ["19歳", 21.31], ["20〜24歳", 19.04], ["25〜29歳", 22.85],
    ["30代", 29.91], ["40代", 37.27], ["50代", 43.10], ["60代", 49.69], ["70歳以上", 43.34],
  ],
  total: 38.88,
};
