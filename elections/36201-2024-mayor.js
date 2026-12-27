/**
 * 2024年4月7日 徳島市長選挙（候補者2人）
 * 公約は、徳島市選挙管理委員会の選挙公報（候補者の原稿をそのまま縮小したもの）から作っています。
 *   plain  … 中高生にもわかる言葉にしたもの（AIの下書き。原文とあわせて表示する）
 *   effect … 生活がどう変わるか。公報から読み取れないときは null（画面では「？」と出します）
 *   answers … 悩みごとに、こたえている公約。direct = 直接関係 / related = 少し関係
 * ほかの選挙を足すときは、このファイルをコピーして cities.js に登録してください。
 */
const ELECTION = {
  id: "36201-2024-mayor",
  cityCode: "36201",
  title: "2024年 徳島市長選挙",
  date: "2024年4月7日",
  note: "現職は立候補せず、元職と新人の一騎打ちでした。報道では「中心市街地のにぎわい」「子育て」「阿波おどりの運営」などが争点とされました。",
  noteSrc: "go2senkyo",
  turnout: 41.37,
  sources: {
    koho: { kind: "選挙公報", label: "徳島市選挙管理委員会「令和6年4月7日執行 徳島市長選挙選挙公報」", url: "https://prod-cdn.go2senkyo.com/public/senkyo_koho/24889/20240407%E5%BE%B3%E5%B3%B6%E5%B8%82%E9%95%B7%E9%81%B8%E6%8C%99.pdf" },
    go2senkyo: { label: "選挙ドットコム（2024年4月5日）徳島市長選挙は新人と元職の一騎打ち", url: "https://go2senkyo.com/articles/2024/04/05/93383.html" },
    kekka2024: { label: "徳島市選挙管理委員会「令和6年 徳島市長選挙 結果調」", url: "https://www.city.tokushima.tokushima.jp/shisei/senkyo/kekka.files/R06.shityoukekkashirabe.pdf" },
    turnout2020: { label: "徳島市選挙管理委員会「令和2年 徳島市長選挙 結果調べ」", url: "https://www.city.tokushima.tokushima.jp/shisei/senkyo/kekka.files/R02.shityoukekkashirabe.pdf" },
    kaiken20240604: { label: "徳島市 市長定例記者会見（2024年6月4日）", url: "https://www.city.tokushima.tokushima.jp/smph/shisei/mayor/mayor_press/press_2024/kaiken20240604.html" },
    press20240604: { label: "徳島市 記者発表資料（2024年6月4日）令和6年第2回定例会に提出する議案等", url: "https://www.city.tokushima.tokushima.jp/shisei/mayor/mayor_press/press_2024/kaiken20240604.files/kaiken2024060402.pdf" },
  },
  // 候補者の順番は、選挙公報に載っている順です。公約は2人とも選挙公報（候補者が出した原稿をそのまま縮小したもの）から作りました。
  candidates: [
    {
      id: "fukuyama", name: "福山 守", short: "福山", initial: "福", color: "#C2410C", soft: "#FDEBDD",
      profile: "新人（当時71歳）。市議・県議を経て衆議院議員を3期。",
      votes: 35218, elected: false,
      pledges: [
        { id: "f_lunch", title: "5つの子育て「無償化」：小中学生の「学校給食費無償化」", plain: "小中学校の給食費を無料にする", effect: "給食費がかからなくなる", src: "koho" },
        { id: "f_medical", title: "高校生までの「医療費自己負担金無償化」", plain: "高校生までの病院代（自己負担）を無料にする", effect: "病院に行ったときのお金がかからなくなる", src: "koho" },
        { id: "f_hoiku", title: "第二子からの「保育料無償化」／2歳児までの「おむつ代無償化」", plain: "2人目からの保育料と、2歳までのおむつ代を無料にする", effect: "2人目からの保育料と、おむつ代がかからなくなる", src: "koho" },
        { id: "f_bento", title: "小学生の「学童保育」で、春・夏・冬休みの「弁当無償提供」", plain: "長い休みの学童保育で、お弁当を無料で出す", effect: "春・夏・冬休みの学童でお弁当が無料になる", src: "koho" },
        { id: "f_bus", title: "お年寄りを優しくサポート：高齢者の移動をサポートする「コミュニティバス」", plain: "お年寄りの移動を助ける、コミュニティバスを走らせる", effect: "お年寄りがバスで移動しやすくなる", src: "koho" },
        { id: "f_toilet", title: "公共施設の「トイレ洋式化」／高齢者のふれあいをサポートする「シルバー交流施設」", plain: "公共施設のトイレを洋式にし、お年寄りが集まれる施設をつくる", effect: "公共施設のトイレが洋式になる", src: "koho" },
        { id: "f_silver", title: "「シルバー特区」：県外から高齢者を受入れ、「シルバー産業」を充実。雇用と消費、交流人口を増大", plain: "県外からお年寄りを受け入れ、お年寄り向けの仕事や産業を増やす", effect: null, src: "koho" },
        { id: "f_foreign", title: "「外国人学校」を設立、外国人受入れによる人口増／「特定技能制度」を活用、労働力不足解消", plain: "外国人学校をつくり、外国から働きに来る人を受け入れて、人口と働き手を増やす", effect: null, src: "koho" },
      ],
    },
    {
      id: "endo", name: "遠藤 彰良", short: "遠藤", initial: "遠", color: "#1D5FD1", soft: "#E3ECFC",
      profile: "元職（当時68歳）。元アナウンサー。2016年に市長に初当選、2020年は落選。",
      votes: 48292, elected: true,
      pledges: [
        { id: "e_open", title: "市民目線の改革：徹底した情報公開／アミコビル徹底検証を行い、補助金、巨額貸付金の使途を透明化", plain: "市の情報をすべて公開し、アミコビル（駅前のビル）へのお金の使い方を明らかにする", effect: null, src: "koho" },
        { id: "e_station", title: "県市協調で街の賑わいを：徳島駅北口ゲート／中央卸売市場・徳島市立体育館の改築／万代埠頭の充実／観光バスの駐車場の整備", plain: "県と協力して、徳島駅の北口や市立体育館などを整え、まちをにぎやかにする", effect: "駅の北口や、市立体育館などが新しくなる", src: "koho" },
        { id: "e_lunch", title: "「学校給食費」「子どもの医療費」の無償化に挑戦します", plain: "給食費と子どもの病院代を、無料にすることに挑戦する", effect: "給食費と子どもの病院代が無料になるかもしれない（「挑戦する」と書かれている）", src: "koho" },
        { id: "e_hoiku", title: "保育施設の充実／学童保育の拡充／子供食堂への支援", plain: "保育施設をよくし、学童保育を広げ、子ども食堂を応援する", effect: "学童保育が広がる（どれくらいかは書かれていない）", src: "koho" },
        { id: "e_school", title: "老朽化した校舎の計画的な改築、修繕／体育館のエアコン整備（避難所となるためにも必要）／小中学校のトイレの洋式化", plain: "古い校舎を順番に建て替え・修理し、体育館にエアコンをつける", effect: "古い校舎が直り、体育館にエアコンがつく", src: "koho" },
        { id: "e_clinic", title: "夜間休日急病診療所の充実／地域包括支援センターの拡充／定期健診ガン検診の受診率向上", plain: "夜や休日の急病の診療所をよくし、お年寄りの相談の場所を増やす", effect: null, src: "koho" },
        { id: "e_disaster", title: "防災対策：避難所の設置／防災避難訓練の充実、意識改革／自主防災組織への支援、消防設備、消防団の充実", plain: "避難所をつくり、避難訓練や地域の防災・消防団を強くする", effect: "避難所が増える（場所や数は書かれていない）", src: "koho" },
        { id: "e_trash", title: "ゴミ処理施設：広域化（周辺市町村から希望があれば広域での整備に戻す）／マリンピア沖洲について津波、液状化など不安の声があるため、検証して公表", plain: "ごみ処理施設を周りの市町村と一緒に考え直し、予定地の津波などの安全を確かめて公表する", effect: "予定地の津波などの安全について、調べた結果が公表される", src: "koho" },
        { id: "e_dx", title: "デジタル化「DX化」：行かない、待たない、書かなくていい市役所の実現", plain: "市役所の手続きをデジタルにする", effect: "市役所に行かず、待たず、書かずに手続きできる", src: "koho" },
      ],
    },
  ],
  /** 情報の量についての注意（画面に出します） */
  infoNote: "2人とも、選挙公報（候補者が出した原稿をそのまま縮小して載せたもの）から作りました。",
  /** 市ぜんたいの悩み（市役所・駅前に出るボス） */
  bosses: [
    { id: "boss_station", sprite: "golem_stone", name: "さびれ駅前ゴーレム", worry: "駅前がさびしい",
      fact: "JR徳島駅前の百貨店（そごう徳島店）が2020年8月に閉店。駅前のにぎわいは、この選挙でも争点になりました。" },
    { id: "boss_money", sprite: "mimic_gold", name: "子育てお金ミミック", worry: "子育てにお金がかかる",
      fact: "徳島市の15歳未満の子どもは約2万8千人（2020年国勢調査）。" },
    { id: "boss_trash", sprite: "bat_dark", name: "ゴミあふれバット", worry: "ごみ処理施設が古い",
      fact: "新しいごみ処理施設をどこにどう作るかは、徳島市で長く議論が続いているテーマです。" },
  ],
  /** 人による確認（2026年12月26日、1人）。checked = 確かめた「悩み|候補者」、agreed = そのうちAIの分類と一致したもの。
   *  食い違ったものは、下の rule で決め直した。ここにないものは、AIの分類のまま（人による確認前） */
  humanCheck: {
    date: "2026年12月26日",
    rule: "「少し関係」は、その悩みの原因や困りごとを、直接か間接に軽くするもの。同じ分野やお金の支援というだけでは入れない",
    checked: ["issue_school|fukuyama", "issue_school|endo", "issue_traffic|fukuyama", "issue_traffic|endo", "issue_tsunami|fukuyama", "issue_tsunami|endo", "issue_childcare|fukuyama", "issue_childcare|endo"],
    agreed: ["issue_tsunami|fukuyama", "issue_childcare|endo"],
  },
  answers: {
    issue_bus: [{ pledge: "f_bus", relation: "direct" }],
    issue_tsunami: [{ pledge: "e_disaster", relation: "direct" }, { pledge: "e_school", relation: "related" }],
    issue_shelter: [{ pledge: "e_disaster", relation: "direct" }, { pledge: "e_school", relation: "related" }],
    issue_school: [],
    issue_traffic: [],
    issue_childcare: [{ pledge: "e_hoiku", relation: "related" }, { pledge: "f_hoiku", relation: "related" }],
    issue_medical: [{ pledge: "e_clinic", relation: "related" }, { pledge: "f_medical", relation: "related" }, { pledge: "f_bus", relation: "related" }],
    boss_station: [{ pledge: "e_station", relation: "direct" }],
    boss_money: [{ pledge: "f_lunch", relation: "direct" }, { pledge: "f_medical", relation: "direct" }, { pledge: "f_hoiku", relation: "direct" }, { pledge: "f_bento", relation: "direct" }, { pledge: "e_lunch", relation: "direct" }, { pledge: "e_hoiku", relation: "related" }],
    boss_trash: [{ pledge: "e_trash", relation: "direct" }],
  },
  /** 選挙の後に起きたこと（答え合わせ用。選挙のときの公約とは分けて出す） */
  afterward: { text: "選挙の後、最初の市議会（2024年6月）に、市は「路線バス通学定期券購入支援事業費」（130万円）を出しました。2024年10月の路線バスの運賃改定に合わせて、子育て世帯の負担を軽くするため、徳島市に住む人の通学定期券の購入費用を支援するものです（2025年3月まで）。2人の選挙公報には、通学のバスの話はありませんでした。選挙公報だけでは、選挙の後の市の動きまではわからない、という例です。", src: ["kaiken20240604", "press20240604"] },
  /** 年代別の投票率（2024年 徳島市長選挙） */
  turnoutByAge: {
    election: "2024年 徳島市長選挙", src: "kekka2024", total: 41.37,
    rows: [["18歳", 22.26], ["19歳", 18.10], ["20〜24歳", 17.46], ["25〜29歳", 23.44], ["30代", 31.51], ["40代", 37.68], ["50代", 43.45], ["60代", 53.61], ["70歳以上", 48.57]],
  },

  nextElection: { label: "徳島市「選挙」のページ", url: "https://www.city.tokushima.tokushima.jp/shisei/senkyo/" },
};
