/**
 * 2023年11月19日 阿南市長選挙（候補者3人）
 * 公約は、阿南市選挙管理委員会の選挙公報（候補者の原稿をそのまま縮小したもの）から作っています。書き方は 36201-2024-mayor.js と同じです。
 */
const ELECTION = {
  id: "36204-2023-mayor",
  cityCode: "36204",
  title: "2023年 阿南市長選挙",
  date: "2023年11月19日",
  note: "現職と新人2人の、3人の争いでした。",
  noteSrc: "koho",
  turnout: 55.61,
  sources: {
    koho: { kind: "選挙公報", label: "阿南市選挙管理委員会「令和5年11月19日執行 阿南市長選挙選挙公報」", url: "https://prod-cdn.go2senkyo.com/public/senkyo_koho/24395/20231119%E9%98%BF%E5%8D%97%E5%B8%82%E9%95%B7%E9%81%B8%E6%8C%99.pdf" },
    result: { label: "阿南市「阿南市長選挙・阿南市議会議員補欠選挙 開票結果」（2023年11月19日）", url: "https://www.city.anan.tokushima.jp/docs/2023110800016/file_contents/20231119.pdf" },
    library: { label: "阿南市教育委員会「阿南市立新図書館基本計画」（2023年10月）", url: "https://www.city.anan.tokushima.jp/docs/2023103100017/file_contents/anantosho.pdf" },
  },
  // 候補者の順番と名前の書き方は、選挙公報のとおりです。
  candidates: [
    {
      id: "todoroki", name: "轟 ゆきむね", short: "轟", initial: "轟", color: "#7A3FB0", soft: "#F1E7FA",
      profile: "新人。市議や団体の支援を受けずに立候補したと、選挙公報に書いている。",
      votes: 967, elected: false,
      pledges: [
        { id: "t_lunch", title: "子育て世帯の家計を応援！小中学校の給食費無償化", plain: "小中学校の給食費を無料にする", effect: "給食費がかからなくなる", src: "koho" },
        { id: "t_diaper", title: "産後のママを全力応援！おむつ等の定期配達", plain: "赤ちゃんのいる家に、おむつなどを定期的に届ける", effect: "おむつなどが家に届く", src: "koho" },
        { id: "t_meal", title: "ご高齢者に安価で栄養ある給食を提供", plain: "お年寄りに、安くて栄養のある給食を出す", effect: "お年寄りが安く食事をとれる", src: "koho" },
        { id: "t_bosai", title: "内陸部に防災公園を整備し、防災力をUP！", plain: "海からはなれた内陸に、災害にそなえる公園をつくる", effect: "内陸に防災公園ができる（場所や数は書かれていない）", src: "koho" },
        { id: "t_park", title: "子どもから大人まで楽しめる公園の整備", plain: "子どもも大人も楽しめる公園をつくる", effect: "遊べる公園ができる", src: "koho" },
        { id: "t_old", title: "なかなか進まない老朽化施設の早期改修、建設", plain: "古くなった施設を、早く直したり建てたりする", effect: "古い施設が新しくなる（どの施設かは書かれていない）", src: "koho" },
        { id: "t_aqua", title: "水族館を建設し、体験型観光の拠点に", plain: "水族館をつくり、観光に来る人を増やす", effect: "市に水族館ができる", src: "koho" },
        { id: "t_costco", title: "コストコを誘致して阿南に人を呼び込む", plain: "コストコに来てもらい、人を集める", effect: null, src: "koho" },
      ],
    },
    {
      id: "iwasa", name: "いわさ 義弘", short: "いわさ", initial: "い", color: "#C2410C", soft: "#FDEBDD",
      profile: "新人（当時52歳）。県議会議員に2回当選。",
      votes: 16486, elected: true,
      pledges: [
        { id: "i_cash", title: "全市民を対象に全世帯に10万円を一律“現金給付”／さらに18才未満のお子様には1人＝3万円を加算！", plain: "すべての世帯に10万円を配り、18歳未満の子ども1人につき3万円を足す", effect: "家に10万円と、18歳未満は1人3万円が入る", src: "koho" },
        { id: "i_price", title: "プレミアム商品券の発行／「価格転嫁できない農林水産業」「ガソリン代」など、皆様の生活を守る対策に取り組みます", plain: "お得な商品券を出し、農業・漁業やガソリン代の負担をへらす", effect: "お得な商品券が使える", src: "koho" },
        { id: "i_economy", title: "経済対策「とりもどせ元気」（「阿南版ニューディール政策」を起点に地元産業の力を最大限活用）", plain: "地元の産業の力を生かして、経済を元気にする", effect: null, src: "koho" },
        { id: "i_area", title: "市内14地区ごとの個性を生かしたまちづくり（住民の意見を反映する「わがまち予算」を新設）", plain: "14の地区ごとに、住民の意見で使い道を決める予算をつくる", effect: "地区の意見が、お金の使い道に反映される", src: "koho" },
        { id: "i_people", title: "ひとに優しいまちづくり（高齢者、障がい者の方はもちろん、すべての市民に優しいまちづくり）", plain: "お年寄りや障がいのある人をふくむ、みんなにやさしい町にする", effect: null, src: "koho" },
        { id: "i_kids", title: "子育て支援日本一を目指す（小中学校給食費の完全無償化をはじめ子育て支援の充実）", plain: "小中学校の給食費をすべて無料にし、子育ての支えを増やす", effect: "給食費がかからなくなる", src: "koho" },
        { id: "i_library", title: "阿南中央図書館（仮称）を市民会館跡地に建設（アナン新時代の複合的な図書館を整備）", plain: "市民会館のあった場所に、新しい中央図書館をつくる", effect: "市の中心に新しい図書館ができる", src: "koho" },
        { id: "i_sports", title: "スポーツで元気なまちづくり（「野球のまちの復活・進化」と共にスポーツを通じての健康づくりを推進）", plain: "野球などのスポーツで、町と人を元気にする", effect: null, src: "koho" },
        { id: "i_bosai", title: "災害に強い安全で安心なまちづくり（国・県とのパイプを活かし、阿南市強靭化を加速）", plain: "国や県と協力して、災害に強い町にする", effect: null, src: "koho" },
      ],
    },
    {
      id: "omotehara", name: "表原 たつま", short: "表原", initial: "表", color: "#1D5FD1", soft: "#E3ECFC",
      profile: "現職（当時48歳）。2015年に市議会議員、2019年に市長に当選。",
      votes: 14959, elected: false,
      pledges: [
        { id: "o_price", title: "物価高騰対策を実施します：全市民に現金給付／プレミアム付き商品券の発行", plain: "すべての市民にお金を配り、お得な商品券を出す", effect: "現金がもらえる（いくらかは書かれていない）", src: "koho" },
        { id: "o_kids", title: "保育所・幼稚園に引き続き小中学校給食費無償化へ／在宅託児応援デジタルギフト発行", plain: "保育所・幼稚園に続いて小中学校の給食費も無料にし、家で子どもをみる家庭にデジタルギフトを出す", effect: "給食費がかからなくなる", src: "koho" },
        { id: "o_school", title: "羽ノ浦小学校建て替え　保育施設整備の推進", plain: "羽ノ浦小学校を建て替え、保育施設を整える", effect: "羽ノ浦小学校が新しくなる", src: "koho" },
        { id: "o_bus", title: "高齢者を中心に『新たな公共交通施策』の推進／所得制限の無い『バスフリー乗車券』導入（75歳以上）", plain: "お年寄りを中心に新しい公共交通を進め、75歳以上が使えるバスのフリー乗車券をつくる", effect: "75歳以上がバスに乗りやすくなる", src: "koho" },
        { id: "o_golf", title: "グランドゴルフ場の整備促進", plain: "グラウンドゴルフ場の整備を進める", effect: null, src: "koho" },
        { id: "o_furusato", title: "ふるさと納税増収：市長のリーダーシップで大幅アップ　10億円を目標に", plain: "ふるさと納税を10億円まで増やすことをめざす", effect: null, src: "koho" },
        { id: "o_library", title: "新図書館プラスα施設を核に阿南駅周辺を一新：新たな憩いや企業チャレンジの拠点を展開し次世代にも誇れる都市を創造", plain: "新しい図書館とほかの施設を中心に、阿南駅のまわりを新しくする", effect: "駅のまわりに新しい図書館などができる", src: "koho" },
        { id: "o_young", title: "人口減少を乗り越える施策推進：民間投資による『若者住宅団地』の整備推進／新ビジネスの誘致と企業振興による移住定住の促進", plain: "若い人向けの住宅地や新しい仕事を増やし、住む人を増やす", effect: null, src: "koho" },
        { id: "o_bosai", title: "防災減災ハード・ソフト対策：大規模災害に備え『事前復興ロードマップ』を策定／内陸部に防災公園を整備し迅速な復旧、復興に繋げる", plain: "災害の後の立て直しの計画を先につくり、内陸に防災公園をつくる", effect: "内陸に防災公園ができる（場所や数は書かれていない）", src: "koho" },
        { id: "o_farm", title: "農林水産業を守り、攻めの体制へ：有害鳥獣被害の軽減へ全力投球／農家と消費者に寄り添った有機農業の推進", plain: "シカやイノシシなどの被害をへらし、有機農業を広げる", effect: null, src: "koho" },
        { id: "o_facility", title: "那賀川社会福祉会館は複合型施設へ建て替え／長年の懸案事項である桑野簡易水道の市有化の促進", plain: "那賀川社会福祉会館を建て替え、桑野の水道を市のものにすることを進める", effect: null, src: "koho" },
        { id: "o_infra", title: "社会基盤インフラの推進：高速道路の早期整備へ官民連携の活動を加速化／JR牟岐線の活用存続にリーダーシップを発揮", plain: "高速道路の整備を急ぎ、JR牟岐線を残して生かす", effect: "JR牟岐線を使い続けられるようにする", src: "koho" },
      ],
    },
  ],
  infoNote: "3人とも、選挙公報（候補者が出した原稿をそのまま縮小して載せたもの）から作りました。公報に書かれた量やくわしさは、候補者によってちがいます。",
  bosses: [
    { id: "boss_library", sprite: "golem_stone", name: "とじた図書館ゴーレム", worry: "市の中心の図書館が使えない",
      fact: "阿南図書館は、建物の古さと耐震性の不足のため、2021年4月から使えなくなりました（阿南市立新図書館基本計画）。" },
    { id: "boss_money", sprite: "mimic_gold", name: "子育てお金ミミック", worry: "子育てにお金がかかる",
      fact: "小中学校の給食費の無償化は、3人全員が選挙公報で取り上げました。" },
  ],
  /** 人による確認（2026年12月27日、1人）。すべての「悩み|候補者」を、AIの答えを見ずに確かめた。agreed = そのうちAIの分類と一致したもの。
   *  人の答えのうち、公報の文に悩みを軽くする中身が書かれていないものは、下の rule で外した */
  humanCheck: {
    date: "2026年12月27日",
    rule: "「少し関係」は、その悩みの原因や困りごとを、直接か間接に軽くするもの。同じ分野やお金の支援というだけのもの、公報の文にその悩みを軽くする中身が書かれていないものは入れない（お金の悩みでは、お金の支援も入れる）",
    checked: ["issue_bus|todoroki","issue_bus|iwasa","issue_bus|omotehara","issue_tsunami|todoroki","issue_tsunami|iwasa","issue_tsunami|omotehara","issue_shelter|todoroki","issue_shelter|iwasa","issue_shelter|omotehara","issue_school|todoroki","issue_school|iwasa","issue_school|omotehara","issue_traffic|todoroki","issue_traffic|iwasa","issue_traffic|omotehara","issue_childcare|todoroki","issue_childcare|iwasa","issue_childcare|omotehara","issue_medical|todoroki","issue_medical|iwasa","issue_medical|omotehara","boss_library|todoroki","boss_library|iwasa","boss_library|omotehara","boss_money|todoroki","boss_money|iwasa","boss_money|omotehara"],
    agreed: ["issue_tsunami|todoroki","issue_traffic|todoroki"],
  },
  answers: {
    issue_bus: [{ pledge: "o_bus", relation: "direct" }, { pledge: "o_infra", relation: "related" }],
    issue_tsunami: [{ pledge: "t_bosai", relation: "direct" }, { pledge: "i_bosai", relation: "direct" }, { pledge: "o_bosai", relation: "direct" }],
    issue_shelter: [{ pledge: "t_bosai", relation: "direct" }, { pledge: "i_bosai", relation: "direct" }, { pledge: "o_bosai", relation: "direct" }],
    issue_school: [],
    issue_traffic: [],
    issue_childcare: [{ pledge: "o_school", relation: "direct" }],
    issue_medical: [{ pledge: "o_bus", relation: "related" }],
    boss_library: [{ pledge: "t_old", relation: "direct" }, { pledge: "i_library", relation: "direct" }, { pledge: "o_library", relation: "direct" }],
    boss_money: [{ pledge: "t_lunch", relation: "direct" }, { pledge: "t_diaper", relation: "direct" }, { pledge: "i_cash", relation: "direct" }, { pledge: "i_price", relation: "direct" }, { pledge: "i_kids", relation: "direct" }, { pledge: "o_price", relation: "direct" }, { pledge: "o_kids", relation: "direct" }],
  },
  afterward: null,
  turnoutByAge: null, // 年代別の投票率は、市のサイトで見つからなかった
  nextElection: { label: "阿南市のサイト", url: "https://www.city.anan.tokushima.jp/" },
};
