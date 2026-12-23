/**
 * 2024年4月7日 徳島市長選挙（候補者2人）
 * 公約は、選挙公報の見出しの要約と報道から作っています（原文の全文ではありません）。
 *   plain  … 中高生にもわかる言葉にしたもの（意味を変えないように）
 *   effect … 生活がどう変わるか。見出しから読み取れないときは null（画面では「？」と出します）
 *   answers … 悩みごとに、こたえている公約。direct = ぴったり / related = 少し関係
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
    koho: { kind: "選挙公報の見出し", label: "徳島市選挙管理委員会「令和6年4月7日執行 徳島市長選挙公報」の見出しの要約（公報は現在、市のサイトで公開終了）", url: "https://osanpo-picks.com/tokushima-senkyo/" },
    kokumin: { kind: "応援演説の報道", label: "国民民主党ニュース（2024年4月5日）福山候補の街頭演説", url: "https://new-kokumin.jp/news/election/20240405_3" },
    go2senkyo: { label: "選挙ドットコム（2024年4月5日）徳島市長選挙は新人と元職の一騎打ち", url: "https://go2senkyo.com/articles/2024/04/05/93383.html" },
    turnout2020: { label: "徳島市選挙管理委員会「令和2年 徳島市長選挙 結果調べ」", url: "https://www.city.tokushima.tokushima.jp/shisei/senkyo/kekka.files/R02.shityoukekkashirabe.pdf" },
    press20240604: { label: "徳島市 記者発表資料（2024年6月4日）令和6年第2回定例会に提出する議案等", url: "https://www.city.tokushima.tokushima.jp/shisei/mayor/mayor_press/press_2024/kaiken20240604.files/kaiken2024060402.pdf" },
  },
  candidates: [
    {
      id: "endo", name: "遠藤 彰良", short: "遠藤", initial: "遠", color: "#1D5FD1", soft: "#E3ECFC",
      profile: "元職（当時68歳）。元アナウンサー。2016年に市長に初当選、2020年は落選。",
      votes: 48292, elected: true,
      pledges: [
        { id: "e_reform", title: "市民目線の改革", plain: "市民の目線で、市役所のやり方を変える", effect: null, src: "koho" },
        { id: "e_station", title: "県市協調で街の賑わいを（JR徳島駅周辺のまちづくり）", plain: "県といっしょに、徳島駅のまわりをにぎやかにする", effect: "駅前のまちづくりが進む", src: "koho" },
        { id: "e_kids", title: "子育て・高齢福祉", plain: "子育てとお年寄りの福祉に力を入れる", effect: null, src: "koho" },
        { id: "e_disaster", title: "防災対策", plain: "災害への備え（防災）を進める", effect: null, src: "koho" },
        { id: "e_trash", title: "ゴミ処理施設", plain: "新しいごみ処理施設の問題に取り組む", effect: null, src: "koho" },
        { id: "e_dx", title: "デジタル化（DX）", plain: "市役所のデジタル化を進める", effect: null, src: "koho" },
      ],
    },
    {
      id: "fukuyama", name: "福山 守", short: "福山", initial: "福", color: "#C2410C", soft: "#FDEBDD",
      profile: "新人（当時71歳）。国民民主党推薦。市議・県議を経て衆議院議員を3期。",
      votes: 35218, elected: false,
      pledges: [
        { id: "f_free", title: "5つの子育て「無償化」", plain: "子育てにかかるお金のうち、5つを無料にする", effect: null, src: "koho" },
        { id: "f_lunch", title: "小中学校の給食無償化", plain: "小中学校の給食を無料にする", effect: "給食費がかからなくなる", src: "kokumin" },
        { id: "f_medical", title: "高校生までの医療費の自己負担を無償化", plain: "高校生までの病院代（自己負担）を無料にする", effect: "病院に行ったときのお金がかからなくなる", src: "kokumin" },
        { id: "f_elder", title: "お年寄りを優しくサポート", plain: "お年寄りをやさしくサポートする", effect: null, src: "koho" },
        { id: "f_silver", title: "「シルバー特区」と「外国人学校」", plain: "「シルバー特区」と外国人学校をつくる", effect: null, src: "koho" },
        { id: "f_rebuild", title: "混乱する市政の立て直し", plain: "混乱している市政を立て直す", effect: null, src: "koho" },
      ],
    },
  ],
  /** 情報の量についての注意（画面に出します） */
  infoNote: "公報の全文は、市のサイトで公開が終わっていて見られませんでした。遠藤さんは公報の見出しだけ、福山さんは見出しと応援演説の報道があるので、福山さんの技の方がくわしく見えます。くわしさのちがいは、公約の良し悪しではありません。",
  /** 市ぜんたいの悩み（市役所・駅前に出るボス） */
  bosses: [
    { id: "boss_station", sprite: "golem_stone", name: "さびれ駅前ゴーレム", worry: "駅前がさびしい",
      fact: "JR徳島駅前の百貨店（そごう徳島店）が2020年8月に閉店。駅前のにぎわいは、この選挙でも争点になりました。" },
    { id: "boss_money", sprite: "mimic_gold", name: "子育てお金ミミック", worry: "子育てにお金がかかる",
      fact: "徳島市の15歳未満の子どもは約2万8千人（2020年国勢調査）。" },
    { id: "boss_trash", sprite: "bat_dark", name: "ゴミあふれバット", worry: "ごみ処理施設が古い",
      fact: "新しいごみ処理施設をどこにどう作るかは、徳島市で長く議論が続いているテーマです。" },
  ],
  answers: {
    issue_bus: [],
    issue_tsunami: [{ pledge: "e_disaster", relation: "direct" }],
    issue_shelter: [{ pledge: "e_disaster", relation: "direct" }],
    issue_school: [],
    issue_childcare: [{ pledge: "f_free", relation: "related" }, { pledge: "e_kids", relation: "related" }],
    issue_medical: [{ pledge: "f_medical", relation: "related" }, { pledge: "f_elder", relation: "related" }, { pledge: "e_kids", relation: "related" }],
    boss_station: [{ pledge: "e_station", relation: "direct" }],
    boss_money: [{ pledge: "f_lunch", relation: "direct" }, { pledge: "f_medical", relation: "direct" }, { pledge: "f_free", relation: "direct" }, { pledge: "e_kids", relation: "related" }],
    boss_trash: [{ pledge: "e_trash", relation: "direct" }],
  },
  /** 選挙の後に起きたこと（答え合わせ用。選挙のときの公約とは分けて出す） */
  afterward: { text: "選挙の後、最初の市議会（2024年6月）に市が出した議案には「路線バス通学定期券購入支援事業費」（130万円）が入っていました。公約の見出しになかったバス・通学の悩みにも、選挙の後で動きがあったということです。", src: "press20240604" },
  /** 年代別の投票率（2020年 徳島市長選挙） */
  turnoutByAge: {
    election: "2020年 徳島市長選挙", src: "turnout2020", total: 38.88,
    rows: [["18歳", 30.76], ["19歳", 21.31], ["20〜24歳", 19.04], ["25〜29歳", 22.85], ["30代", 29.91], ["40代", 37.27], ["50代", 43.10], ["60代", 49.69], ["70歳以上", 43.34]],
  },
  nextElection: { label: "徳島市「選挙」のページ", url: "https://www.city.tokushima.tokushima.jp/shisei/senkyo/" },
};
