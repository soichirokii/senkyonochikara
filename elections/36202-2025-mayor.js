/**
 * 2025年11月23日 鳴門市長選挙（候補者2人）
 * 公約は、鳴門市選挙管理委員会の選挙公報（候補者の原稿をそのまま縮小したもの）から作っています。書き方は 36201-2024-mayor.js と同じです。
 */
const ELECTION = {
  id: "36202-2025-mayor",
  cityCode: "36202",
  title: "2025年 鳴門市長選挙",
  date: "2025年11月23日",
  note: "現職と新人の一騎打ちでした。",
  noteSrc: "koho",
  turnout: 56.76,
  sources: {
    koho: { kind: "選挙公報", label: "鳴門市選挙管理委員会「令和7年11月23日執行 鳴門市長選挙公報」", url: "https://www.city.naruto.lg.jp/docs/2025120400019/file_contents/2025120400019__files_00645560_r7shicho_senkyokoho.pdf" },
    result: { label: "鳴門市「鳴門市長選挙 開票結果」（2025年11月23日）", url: "https://www.city.naruto.lg.jp/docs/2025120400019/file_contents/2025120400019__files_00646437_r7_shicyou_kekka.pdf" },
    turnout: { label: "鳴門市「市長選挙・市議会議員一般選挙 投票速報」（2025年11月23日）", url: "https://www.city.naruto.lg.jp/docs/2025120400019/file_contents/2025120400019__files_00646451_r7_touhyousokuhou.pdf" },
    station: { label: "都商研ニュース「キョーエイ鳴門駅前店、2025年5月31日閉店」", url: "https://toshoken.com/news/29854" },
  },
  // 候補者の順番と名前の書き方は、選挙公報のとおりです。
  candidates: [
    {
      id: "izumi", name: "泉 みちひこ", short: "泉", initial: "泉", color: "#1D5FD1", soft: "#E3ECFC",
      profile: "現職（当時64歳）。2003年に市議会議員、2009年から市長（4期）。",
      votes: 15272, elected: true,
      pledges: [
        { id: "z_fund", title: "30億円の「生活・未来応援基金」創設。物価高・教育・事業者支援、有事の4本柱", plain: "物価高や教育、災害などにそなえる30億円の基金（ためておくお金）をつくる", effect: null, src: "koho" },
        { id: "z_edu", title: "修学旅行完全無償化”せかたび”／塾代助成、予備校誘致、高校魅力化", plain: "修学旅行を無料にし、塾代を助け、予備校を呼ぶ", effect: "修学旅行のお金がかからず、塾代も助けてもらえる", src: "koho" },
        { id: "z_price", title: "ごみ袋の負担軽減、水道料金減額等、家計に直接届けます／キャッシュレス応援ポイント／省エネエアコン補助", plain: "ごみ袋や水道のお金を安くし、ポイントやエアコンの補助を出す", effect: "ごみ袋や水道のお金が安くなる", src: "koho" },
        { id: "z_bosai", title: "防災リュックを全戸配布／防災×DXの推進", plain: "すべての家に防災リュックを配り、デジタルで防災を強くする", effect: "家に防災リュックが届く", src: "koho" },
        { id: "z_job", title: "企業誘致助成拡充", plain: "会社に来てもらうための助成を増やす", effect: null, src: "koho" },
        { id: "z_kids", title: "“子育て応援＆学力向上パッケージ”は継続・進化／男性育休奨励金", plain: "子育てと学力の支えを続け、男性が育休をとると奨励金を出す", effect: "男性が育休をとると奨励金が出る", src: "koho" },
        { id: "z_young", title: "高校魅力化、週4ワークチャレンジ、なるとのいいね5万人発信PJ／未来を動かす”9＋1条例提案”", plain: "高校の魅力を高め、週4日の働き方に挑戦し、鳴門のよさを発信する", effect: null, src: "koho" },
        { id: "z_demand", title: "デマンド交通導入＆タクシーチケット配布", plain: "呼ぶと来てくれる交通（デマンド交通）を始め、タクシーのチケットを配る", effect: "バス停が遠くても移動しやすくなる", src: "koho" },
        { id: "z_medical", title: "未来の医療を守るプロジェクト／サロン×介護予防DX×健康ポイントで健康寿命を延伸", plain: "地域の医療を守り、お年寄りが元気で長生きできるようにする", effect: null, src: "koho" },
        { id: "z_station", title: "鳴門駅を動かしお洒落空間創出／駅西キョーエイ跡地は、市補助金と民間公募で力強く再生／まちなかスマイルチャレンジ", plain: "鳴門駅の場所を移し、閉店したスーパーのあとを新しくする", effect: "駅と、駅前のスーパーのあとが新しくなる", src: "koho" },
        { id: "z_road", title: "道路・街路樹予算4年間倍増／“くるくるなると”新ゾーン整備", plain: "道路と街路樹に使うお金を4年間で2倍に増やし、道の駅「くるくるなると」に新しいエリアをつくる", effect: "道路や街路樹の手入れが増える", src: "koho" },
        { id: "z_fun", title: "納涼花火大会の復活！／まちなかサッカースタジアム構想／市民体育館と温水プールを着実に整備／OTANI夢ボールPJ／県内随一のホールと遊び場〜文化会館ゾーンオープン〜", plain: "花火大会を復活させ、体育館・温水プール・ホールなどを整える", effect: "花火大会が復活し、体育館やプールが整う", src: "koho" },
      ],
    },
    {
      id: "higashidani", name: "東谷 しんじ", short: "東谷", initial: "東", color: "#C2410C", soft: "#FDEBDD",
      profile: "新人（当時45歳）。",
      votes: 10324, elected: false,
      pledges: [
        { id: "h_arena", title: "鳴門のアリーナ拠点構想建設：大型商業施設や全天候型の温水プール、レストラン街や託児所を備えた総合スポーツ施設", plain: "お店・温水プール・レストラン・託児所のある、大きなスポーツ施設をつくる", effect: "買い物もスポーツもできて、託児所もある施設ができる", src: "koho" },
        { id: "h_dx", title: "総合的戦略による情報とDXの活用：SNSやデジタルでの情報発信を強める／渦潮などの鳴門の強みを活かした観光のPR", plain: "SNSなどで、渦潮など鳴門のよさを広める", effect: null, src: "koho" },
        { id: "h_infra", title: "施設の改善とインフラ整備の促進：道路の維持・修繕・橋梁の補修／公共施設の改善やバリアフリー対応（学校・体育館・公民館・集会所など）", plain: "道路や橋を直し、学校や公民館などを使いやすくする", effect: "道路や橋、公共施設が直る", src: "koho" },
        { id: "h_bus", title: "巡回バスの充実で便利な暮らし：中心部・郊外をつなぐコミュニティバスの導入／予約制バスや乗り合いタクシーで交通充実", plain: "町の中心と郊外をつなぐバスや、予約制のバス・乗り合いタクシーを走らせる", effect: "郊外からもバスやタクシーで移動しやすくなる", src: "koho" },
        { id: "h_life", title: "医療・福祉・買い物支援の強化：郊外の地域へスーパーやコンビニを誘致／高齢者への生活支援（シェアハウス・買い物代行等）", plain: "医療や福祉、買い物の支えを強くし、郊外にお店を呼ぶ", effect: "郊外で買い物がしやすくなる", src: "koho" },
        { id: "h_price", title: "市民の生活を守る物価対策：プレミアム付き商品券・地域ポイント／子育て世帯・高齢者世帯への生活応援給付金", plain: "お得な商品券やポイントを出し、子育て世帯とお年寄りの世帯にお金を配る", effect: "お得な商品券が使え、子育て世帯などは給付金がもらえる", src: "koho" },
        { id: "h_shop", title: "企業や個人商店の経営を守る：中小企業・農漁業者への補助金支援制度／観光・地域産業の販路支援と雇用機会の拡大", plain: "小さな会社やお店、農業・漁業を補助金で助け、働く場所を増やす", effect: null, src: "koho" },
        { id: "h_cycle", title: "地域経済の循環を強める：地産地消の推進／地域エネルギー活用で光熱費削減", plain: "地元のものを地元で使い、地域のエネルギーで電気代などをへらす", effect: "電気代などが安くなるかもしれない（くわしい方法は書かれていない）", src: "koho" },
      ],
    },
  ],
  infoNote: "2人とも、選挙公報（候補者が出した原稿をそのまま縮小して載せたもの）から作りました。公報に書かれた量やくわしさは、候補者によってちがいます。",
  bosses: [
    { id: "boss_station", sprite: "golem_stone", name: "さびれ駅前ゴーレム", worry: "駅前がさびしい",
      fact: "鳴門駅前のスーパー（キョーエイ鳴門駅前店）が2025年5月に閉店。1974年にできた、前のジャスコの時代から51年続いた店でした。" },
    { id: "boss_price", sprite: "mimic_gold", name: "ねあげミミック", worry: "物の値段が高い",
      fact: "物価高への対策は、2人とも選挙公報で取り上げました。" },
  ],
  /** 人による確認（2026年12月27日、1人）。すべての「悩み|候補者」を、AIの答えを見ずに確かめた。agreed = そのうちAIの分類と一致したもの。
   *  人の答えのうち、公報の文に悩みを軽くする中身が書かれていないものは、下の rule で外した */
  humanCheck: {
    date: "2026年12月27日",
    rule: "「少し関係」は、その悩みの原因や困りごとを、直接か間接に軽くするもの。同じ分野やお金の支援というだけのもの、公報の文にその悩みを軽くする中身が書かれていないものは入れない（お金の悩みでは、お金の支援も入れる）",
    checked: ["issue_bus|izumi","issue_bus|higashidani","issue_tsunami|izumi","issue_tsunami|higashidani","issue_shelter|izumi","issue_shelter|higashidani","issue_school|izumi","issue_school|higashidani","issue_traffic|izumi","issue_traffic|higashidani","issue_childcare|izumi","issue_childcare|higashidani","issue_medical|izumi","issue_medical|higashidani","boss_station|izumi","boss_station|higashidani","boss_price|izumi","boss_price|higashidani"],
    agreed: ["issue_tsunami|higashidani","issue_traffic|izumi"],
  },
  answers: {
    issue_bus: [{ pledge: "h_bus", relation: "direct" }, { pledge: "z_demand", relation: "related" }],
    issue_tsunami: [{ pledge: "z_bosai", relation: "direct" }],
    issue_shelter: [{ pledge: "z_bosai", relation: "related" }, { pledge: "h_infra", relation: "related" }],
    issue_school: [{ pledge: "z_demand", relation: "related" }, { pledge: "h_bus", relation: "related" }],
    issue_traffic: [{ pledge: "z_road", relation: "related" }],
    issue_childcare: [{ pledge: "z_demand", relation: "related" }, { pledge: "h_bus", relation: "related" }],
    issue_medical: [{ pledge: "h_life", relation: "direct" }, { pledge: "z_demand", relation: "related" }, { pledge: "z_medical", relation: "related" }, { pledge: "h_bus", relation: "related" }],
    boss_station: [{ pledge: "z_station", relation: "direct" }, { pledge: "z_fun", relation: "direct" }, { pledge: "h_arena", relation: "direct" }, { pledge: "h_shop", relation: "related" }],
    boss_price: [{ pledge: "z_fund", relation: "direct" }, { pledge: "z_price", relation: "direct" }, { pledge: "z_kids", relation: "direct" }, { pledge: "h_price", relation: "direct" }, { pledge: "h_cycle", relation: "direct" }, { pledge: "z_edu", relation: "related" }],
  },
  afterward: null,
  turnoutByAge: null, // 年代別の投票率は、市のサイトで見つからなかった
  nextElection: { label: "鳴門市「選挙の結果・記録」", url: "https://www.city.naruto.lg.jp/docs/2025120400019/" },
};
