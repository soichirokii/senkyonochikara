/**
 * 2025年6月22日 船橋市長選挙（候補者5人）
 * 公約は、船橋市選挙管理委員会の選挙公報（候補者が出した原稿をそのまま印刷したもの）から作りました。
 * 候補者の順番は、選挙公報に載っている順です。
 *   plain  … 中高生にもわかる言葉にしたもの（AIの下書き。原文とあわせて表示する）
 *   effect … 生活がどう変わるか。公報から読み取れないときは null（画面では「？」と出します）
 */
const ELECTION = {
  id: "12204-2025-mayor",
  cityCode: "12204",
  title: "2025年 船橋市長選挙",
  date: "2025年6月22日",
  note: "現職と新人4人の、5人が立候補しました。市立医療センターの建て替えと移転（メディカルタウン構想）について、5人中4人が選挙公報で取り上げました。",
  noteSrc: "koho",
  turnout: 34.27,
  sources: {
    koho: { kind: "選挙公報", label: "船橋市選挙管理委員会「令和7年6月22日執行 船橋市長選挙公報」", url: "https://prod-cdn.go2senkyo.com/public/senkyo_koho/25300/20250622%E8%88%B9%E6%A9%8B%E5%B8%82%E9%95%B7%E9%81%B8%E6%8C%99.pdf" },
    result: { label: "船橋市「令和7年船橋市長選挙及び船橋市議会議員補欠選挙 開票結果」", url: "https://www.city.funabashi.lg.jp/shisei/senkyo/007/p137784.html" },
    turnout: { label: "船橋市「令和7年船橋市長選挙及び船橋市議会議員補欠選挙 投開票結果」", url: "https://www.city.funabashi.lg.jp/shisei/senkyo/007/p137783.html" },
    age: { label: "船橋市「令和7年船橋市長選挙 年代別 投票者数・投票率」", url: "https://www.city.funabashi.lg.jp/shisei/senkyo/007/p139560_d/fil/nenndaibetu.pdf" },
  },
  candidates: [
    {
      id: "suzuki", name: "鈴木 ひろ子", short: "鈴木", initial: "鈴", color: "#1D5FD1", soft: "#E3ECFC",
      profile: "新人。無所属。元テレビ局アナウンサー。", votes: 21946, elected: false,
      pledges: [
        { id: "s_ib", title: "【教育】《国際バカロレア認定》を公立小中学校に", plain: "公立の小中学校を「国際バカロレア」（国際的な教育の仕組み）の学校にする", effect: "公立の学校で、国際的な教育や英語を学べる", src: "koho" },
        { id: "s_lunch", title: "学校給食完全無償化／教員の待遇改善", plain: "学校給食を完全に無料にし、先生の待遇をよくする", effect: "給食費がかからなくなる", src: "koho" },
        { id: "s_futoko", title: "《いじめ》専門家部隊を設置／《不登校》学びの多様化学校", plain: "いじめの専門家チームをつくり、不登校の子のための学校をつくる", effect: "学校に行きづらい子が学べる場所が増える", src: "koho" },
        { id: "s_taxi", title: "【福祉】タクシー・バス補助、買い物対策きめ細やかな生活支援", plain: "タクシーやバスの料金を補助し、買い物を助ける", effect: "タクシーやバスに安く乗れる（だれが対象かは書かれていない）", src: "koho" },
        { id: "s_hoiku", title: "【子育て】保育園第2子無償／子供医療費18歳まで完全無償", plain: "保育園の2人目を無料にし、18歳までの病院代を無料にする", effect: "2人目の保育料と、18歳までの病院代がかからなくなる", src: "koho" },
        { id: "s_medical", title: "【医療】医療センター建て替えは急務。移転には安全性と財政検証を／医療介護従事者確保策", plain: "医療センターの建て替えを急ぐ。移すなら安全とお金をしっかり確かめる。医師や看護師を集める", effect: null, src: "koho" },
        { id: "s_shelter", title: "【防災】ペット避難、車避難受け入れなど人権を尊重する避難所運営", plain: "ペットや車での避難も受け入れる避難所にする", effect: "ペットと一緒や、車でも避難しやすくなる", src: "koho" },
      ],
    },
    {
      id: "egawa", name: "江川 あつこ", short: "江川", initial: "江", color: "#C2410C", soft: "#FDEBDD",
      profile: "新人。無所属。元国連職員。", votes: 22810, elected: false,
      pledges: [
        { id: "g_nature", title: "自然を守り、生かす（大規模開発の抑制／洪水対策／グリーンインフラの導入）", plain: "大きな開発をおさえて自然を守り、洪水への対策を進める", effect: null, src: "koho" },
        { id: "g_kids", title: "子どもと若者の未来をつくる（給食の無償化と有機化／大学生の給付型奨学金の創設）", plain: "給食を無料にし、大学生に返さなくてよい奨学金をつくる", effect: "給食費がかからなくなり、大学で返さなくていい奨学金がもらえる", src: "koho" },
        { id: "g_transport", title: "暮らしやすいまちづくり（公共交通を充実させ、市民の「足」を確保）", plain: "バスなどの公共交通を充実させ、市民の移動手段を守る", effect: null, src: "koho" },
        { id: "g_medical", title: "医療、介護の充実（医療の地域格差の解消／小児救急医療を支援）", plain: "住む場所による医療のちがいをなくし、子どもの救急医療を支える", effect: null, src: "koho" },
        { id: "g_hospital", title: "医療センター移転計画の代替案 緑豊かな「ガーデンホスピタル」に", plain: "医療センターを移さず、今の場所で緑の多い病院に建て替える", effect: "医療センターは今の場所のまま", src: "koho" },
        { id: "g_economy", title: "地域経済の活性化（地産地消／地域通貨／起業支援）", plain: "地元の物を地元で使い、地域のお金や起業を応援する", effect: null, src: "koho" },
      ],
    },
    {
      id: "takahashi", name: "高橋 ひろし", short: "高橋", initial: "高", color: "#6D28D9", soft: "#EDE7FB",
      profile: "新人。AI DAO党。", votes: 3892, elected: false,
      pledges: [
        { id: "t_indep", title: "住民投票を経て船橋を独立＆無税国家へ！", plain: "住民投票をして、船橋を国から独立させ、税金のない国にする", effect: null, src: "koho" },
        { id: "t_salary", title: "市長給与1円＆退職金21円！", plain: "市長の給料を1円、退職金を21円にする", effect: null, src: "koho" },
        { id: "t_medical", title: "メディカルタウン構想は中止、見直し！", plain: "医療センターを移す「メディカルタウン構想」をやめて、見直す", effect: null, src: "koho" },
        { id: "t_vaccine", title: "新型コロナワクチン接種の即時中止！", plain: "新型コロナのワクチン接種をすぐにやめる", effect: null, src: "koho" },
        { id: "t_class", title: "公教育における非効率な集団授業の廃止！", plain: "学校の、みんなが同じ授業を受ける形（集団授業）をやめる", effect: null, src: "koho" },
        { id: "t_dao", title: "Web3×AIを活用した効率的行政運営で自律分散型組織（DAO）化！", plain: "AIなどを使って、市役所の仕組みを変える", effect: null, src: "koho" },
        { id: "t_prevent", title: "予防医療の推進！", plain: "病気になる前に防ぐ医療を進める", effect: null, src: "koho" },
      ],
    },
    {
      id: "tsumagari", name: "つまがり 俊明", short: "つまがり", initial: "つ", color: "#BE185D", soft: "#FBE4EF",
      profile: "新人。無所属（立憲民主党推薦）。元市議会議員。", votes: 41438, elected: false,
      pledges: [
        { id: "m_edu", title: "教育を中心とした未来を育てるまち（例：学校給食費無償化・特別支援学級設置）", plain: "給食費を無料にし、特別支援学級をつくる", effect: "給食費がかからなくなる", src: "koho" },
        { id: "m_startup", title: "可能性を育て挑戦するまち（例：創業、起業、スタートアップ支援）", plain: "新しく会社をつくる人を応援する", effect: null, src: "koho" },
        { id: "m_shelter", title: "未来に備えるまち（例：避難所体制・市長の情報発信の強化）", plain: "避難所の体制と、市長からの情報発信を強くする", effect: null, src: "koho" },
        { id: "m_dialog", title: "市民目線の進化する市役所（例：市民対話集会の実施）", plain: "市民と話し合う集会を開く", effect: null, src: "koho" },
      ],
    },
    {
      id: "matsudo", name: "松戸 徹", short: "松戸", initial: "松", color: "#0F5C6E", soft: "#E0F0F3",
      profile: "現職（3期12年）。無所属。", votes: 88803, elected: true,
      pledges: [
        { id: "d_shoichi", title: "小一の壁を解消。朝7時から登校できる学校に", plain: "朝7時から学校に行けるようにする（小学1年生の「小一の壁」をなくす）", effect: "親が朝早く働きに出ても、子どもは学校に行ける", src: "koho" },
        { id: "d_jiso", title: "市独自の児童相談所を令和8年に開設", plain: "市の児童相談所を2026年に開く", effect: "困っている子どもの相談先が市にできる", src: "koho" },
        { id: "d_art", title: "体験の格差をなくすため、全市立小・中・特別支援学校で「芸術鑑賞教室」などを実施", plain: "すべての市立学校で、芸術を見る授業などをする", effect: "家の事情に関係なく、本物の芸術にふれられる", src: "koho" },
        { id: "d_health", title: "健康寿命日本一への取り組みを強力に推進／精神障害にも対応した地域包括ケアシステムの充実", plain: "元気で長生きできるまちにし、地域で支え合う仕組みを強くする", effect: null, src: "koho" },
        { id: "d_disaster", title: "防災・防犯対策、災害医療体制の強化", plain: "防災・防犯と、災害のときの医療を強くする", effect: null, src: "koho" },
        { id: "d_traffic", title: "交通ビッグデータを活用した道路渋滞の緩和", plain: "車の動きのデータを使って、道の渋滞をへらす", effect: "道の渋滞が少なくなる", src: "koho" },
        { id: "d_hospital", title: "医療センターの建替えの実現", plain: "医療センターを建て替える", effect: "医療センターが新しくなる", src: "koho" },
      ],
    },
  ],
  infoNote: "5人とも、選挙公報（候補者が出した原稿をそのまま印刷したもの）から作りました。公報に書かれた量やくわしさは、候補者によってちがいます。",
  bosses: [
    { id: "boss_hospital", sprite: "golem_stone", name: "たてかえ病院ゴーレム", worry: "医療センターが古い",
      fact: "市立医療センターの建て替えと、どこに移すか（メディカルタウン構想）について、5人中4人が選挙公報で取り上げました。" },
    { id: "boss_money", sprite: "mimic_gold", name: "子育てお金ミミック", worry: "子育てにお金がかかる",
      fact: "給食の無料化は、5人中3人が選挙公報で取り上げました。" },
  ],
  /** 人による確認（2026年12月26日、1人）。checked = 確かめた「悩み|候補者」、agreed = そのうちAIの分類と一致したもの。ここにないものは、AIの分類のまま（人による確認前） */
  humanCheck: {
    date: "2026年12月26日",
    rule: "「少し関係」は、その悩みの原因や困りごとを、直接か間接に軽くするもの。同じ分野やお金の支援というだけでは入れない",
    checked: ["issue_traffic|suzuki", "issue_traffic|egawa", "issue_traffic|takahashi", "issue_traffic|tsumagari", "issue_traffic|matsudo"],
    agreed: ["issue_traffic|suzuki", "issue_traffic|egawa", "issue_traffic|takahashi", "issue_traffic|tsumagari", "issue_traffic|matsudo"],
  },
  answers: {
    issue_bus: [{ pledge: "s_taxi", relation: "direct" }, { pledge: "g_transport", relation: "direct" }],
    issue_tsunami: [{ pledge: "g_nature", relation: "related" }, { pledge: "d_disaster", relation: "related" }, { pledge: "m_shelter", relation: "related" }, { pledge: "s_shelter", relation: "related" }],
    issue_shelter: [{ pledge: "s_shelter", relation: "direct" }, { pledge: "m_shelter", relation: "direct" }, { pledge: "d_disaster", relation: "related" }],
    issue_school: [],
    issue_traffic: [],
    issue_childcare: [{ pledge: "s_hoiku", relation: "related" }],
    issue_medical: [{ pledge: "g_medical", relation: "direct" }, { pledge: "s_medical", relation: "related" }, { pledge: "d_hospital", relation: "related" }, { pledge: "t_prevent", relation: "related" }],
    boss_hospital: [{ pledge: "d_hospital", relation: "direct" }, { pledge: "g_hospital", relation: "direct" }, { pledge: "s_medical", relation: "direct" }, { pledge: "t_medical", relation: "direct" }],
    boss_money: [{ pledge: "s_lunch", relation: "direct" }, { pledge: "s_hoiku", relation: "direct" }, { pledge: "g_kids", relation: "direct" }, { pledge: "m_edu", relation: "direct" }, { pledge: "d_shoichi", relation: "related" }],
  },
  afterward: null,
  turnoutByAge: {
    election: "2025年 船橋市長選挙", src: "age", total: 34.27,
    rows: [["18〜19歳", 25.47], ["20〜24歳", 18.76], ["25〜29歳", 21.23], ["30代前半", 27.84], ["30代後半", 30.97], ["40代前半", 32.09], ["40代後半", 33.71], ["50代前半", 34.75], ["50代後半", 37.17], ["60代前半", 40.75], ["60代後半", 44.94], ["70代前半", 47.43], ["70代後半", 45.91], ["80歳以上", 33.67]],
  },
};
