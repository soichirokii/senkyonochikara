/**
 * せんきょのちから ― 住民の悩み逆引き政策RPG
 * データ定義およびドット絵風SVGスプライト定義
 */

const PIXEL_SVGS = {
  // プレイヤー（街の冒険者：スライド5枚目の弓使い風ドット絵）
  hero: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <!-- 帽子・髪 -->
      <rect x="5" y="1" width="6" height="2" fill="#2e7d32"/>
      <rect x="4" y="2" width="2" height="1" fill="#fbc02d"/>
      <rect x="5" y="3" width="6" height="2" fill="#8d5524"/>
      <!-- 顔 -->
      <rect x="5" y="4" width="6" height="3" fill="#ffcc99"/>
      <rect x="6" y="5" width="1" height="1" fill="#1a1a2e"/>
      <rect x="9" y="5" width="1" height="1" fill="#1a1a2e"/>
      <!-- 弓（背中・横） -->
      <rect x="12" y="4" width="1" height="7" fill="#a16207"/>
      <rect x="11" y="3" width="1" height="1" fill="#a16207"/>
      <rect x="11" y="11" width="1" height="1" fill="#a16207"/>
      <rect x="11" y="4" width="1" height="7" fill="#e2e8f0" opacity="0.7"/>
      <!-- 服（緑のチュニック） -->
      <rect x="4" y="7" width="8" height="4" fill="#388e3c"/>
      <rect x="6" y="7" width="4" height="4" fill="#4caf50"/>
      <rect x="5" y="10" width="6" height="1" fill="#5d4037"/>
      <rect x="7" y="10" width="2" height="1" fill="#fbc02d"/>
      <!-- 腕 -->
      <rect x="3" y="8" width="1" height="3" fill="#ffcc99"/>
      <rect x="12" y="8" width="1" height="2" fill="#ffcc99"/>
      <!-- 足・ブーツ -->
      <rect x="5" y="11" width="2" height="2" fill="#8d6e63"/>
      <rect x="9" y="11" width="2" height="2" fill="#8d6e63"/>
      <rect x="4" y="13" width="3" height="2" fill="#4e342e"/>
      <rect x="9" y="13" width="3" height="2" fill="#4e342e"/>
    </svg>
  `,

  // モンスター①：バス待ちスライム（スライド5枚目の青スライム）
  slime_blue: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="7" y="2" width="2" height="2" fill="#38bdf8"/>
      <rect x="5" y="4" width="6" height="2" fill="#38bdf8"/>
      <rect x="3" y="6" width="10" height="2" fill="#0284c7"/>
      <rect x="4" y="5" width="8" height="3" fill="#38bdf8"/>
      <rect x="2" y="8" width="12" height="5" fill="#0284c7"/>
      <rect x="3" y="8" width="10" height="4" fill="#38bdf8"/>
      <rect x="3" y="13" width="10" height="1" fill="#0369a1"/>
      <!-- ハイライト -->
      <rect x="4" y="6" width="2" height="1" fill="#bae6fd"/>
      <rect x="3" y="7" width="1" height="2" fill="#bae6fd"/>
      <!-- 目と口 -->
      <rect x="5" y="8" width="2" height="3" fill="#ffffff"/>
      <rect x="9" y="8" width="2" height="3" fill="#ffffff"/>
      <rect x="6" y="9" width="1" height="2" fill="#0f172a"/>
      <rect x="9" y="9" width="1" height="2" fill="#0f172a"/>
      <rect x="7" y="11" width="2" height="1" fill="#f43f5e"/>
    </svg>
  `,

  // モンスター②：退屈ゴーレム（スライド5枚目の岩ゴーレム）
  golem_stone: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <!-- 頭 -->
      <rect x="5" y="1" width="6" height="4" fill="#94a3b8"/>
      <rect x="6" y="1" width="2" height="1" fill="#4ade80"/>
      <rect x="6" y="3" width="1" height="1" fill="#1e293b"/>
      <rect x="9" y="3" width="1" height="1" fill="#1e293b"/>
      <!-- 胴体 -->
      <rect x="3" y="5" width="10" height="6" fill="#64748b"/>
      <rect x="4" y="5" width="8" height="5" fill="#94a3b8"/>
      <rect x="5" y="7" width="6" height="1" fill="#475569"/>
      <rect x="9" y="5" width="2" height="2" fill="#4ade80"/>
      <!-- 大きな腕 -->
      <rect x="1" y="5" width="2" height="6" fill="#64748b"/>
      <rect x="1" y="9" width="3" height="3" fill="#94a3b8"/>
      <rect x="13" y="5" width="2" height="6" fill="#64748b"/>
      <rect x="12" y="9" width="3" height="3" fill="#94a3b8"/>
      <!-- 脚 -->
      <rect x="4" y="11" width="3" height="4" fill="#475569"/>
      <rect x="9" y="11" width="3" height="4" fill="#475569"/>
      <rect x="3" y="13" width="4" height="2" fill="#94a3b8"/>
      <rect x="9" y="13" width="4" height="2" fill="#94a3b8"/>
    </svg>
  `,

  // モンスター③：待機モヤモヤ雲（子育て・保育園不足）
  cloud_purple: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="5" y="3" width="6" height="2" fill="#a855f7"/>
      <rect x="3" y="5" width="10" height="3" fill="#9333ea"/>
      <rect x="2" y="7" width="12" height="5" fill="#7e22ce"/>
      <rect x="3" y="6" width="10" height="5" fill="#a855f7"/>
      <rect x="4" y="12" width="8" height="2" fill="#6b21a8"/>
      <!-- ハイライト -->
      <rect x="5" y="4" width="3" height="1" fill="#e9d5ff"/>
      <!-- 困り目・汗 -->
      <rect x="5" y="7" width="2" height="1" fill="#1e1b4b"/>
      <rect x="9" y="7" width="2" height="1" fill="#1e1b4b"/>
      <rect x="5" y="8" width="2" height="2" fill="#fef08a"/>
      <rect x="9" y="8" width="2" height="2" fill="#fef08a"/>
      <rect x="6" y="8" width="1" height="2" fill="#1e1b4b"/>
      <rect x="9" y="8" width="1" height="2" fill="#1e1b4b"/>
      <rect x="7" y="11" width="2" height="1" fill="#fbcfe8"/>
      <rect x="13" y="5" width="1" height="2" fill="#38bdf8"/>
    </svg>
  `,

  // モンスター④：くらやみコウモリ（夜道・防犯の悩み）
  bat_dark: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <!-- 翼 -->
      <rect x="1" y="4" width="3" height="5" fill="#312e81"/>
      <rect x="2" y="3" width="3" height="5" fill="#4338ca"/>
      <rect x="12" y="4" width="3" height="5" fill="#312e81"/>
      <rect x="11" y="3" width="3" height="5" fill="#4338ca"/>
      <rect x="1" y="9" width="1" height="2" fill="#312e81"/>
      <rect x="3" y="9" width="1" height="1" fill="#312e81"/>
      <rect x="14" y="9" width="1" height="2" fill="#312e81"/>
      <rect x="12" y="9" width="1" height="1" fill="#312e81"/>
      <!-- 耳・体 -->
      <rect x="5" y="3" width="1" height="2" fill="#1e1b4b"/>
      <rect x="10" y="3" width="1" height="2" fill="#1e1b4b"/>
      <rect x="5" y="5" width="6" height="7" fill="#312e81"/>
      <rect x="6" y="6" width="4" height="5" fill="#4f46e5"/>
      <!-- 目と牙 -->
      <rect x="6" y="7" width="1" height="1" fill="#facc15"/>
      <rect x="9" y="7" width="1" height="1" fill="#facc15"/>
      <rect x="6" y="9" width="4" height="1" fill="#ef4444"/>
      <rect x="6" y="10" width="1" height="1" fill="#ffffff"/>
      <rect x="9" y="10" width="1" height="1" fill="#ffffff"/>
    </svg>
  `,

  // モンスター⑤：請求書ミミック（奨学金・物価高の悩み）
  mimic_gold: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <!-- 宝箱のフタ -->
      <rect x="2" y="3" width="12" height="4" fill="#92400e"/>
      <rect x="2" y="3" width="12" height="1" fill="#fbbf24"/>
      <rect x="2" y="6" width="12" height="1" fill="#fbbf24"/>
      <rect x="7" y="5" width="2" height="2" fill="#fde047"/>
      <!-- 口と牙と舌 -->
      <rect x="3" y="7" width="10" height="3" fill="#450a0a"/>
      <rect x="4" y="7" width="1" height="1" fill="#ffffff"/>
      <rect x="6" y="7" width="1" height="1" fill="#ffffff"/>
      <rect x="9" y="7" width="1" height="1" fill="#ffffff"/>
      <rect x="11" y="7" width="1" height="1" fill="#ffffff"/>
      <rect x="5" y="7" width="1" height="2" fill="#facc15"/>
      <rect x="10" y="7" width="1" height="2" fill="#facc15"/>
      <rect x="6" y="9" width="4" height="4" fill="#f43f5e"/>
      <!-- 箱の下部 -->
      <rect x="2" y="10" width="12" height="4" fill="#78350f"/>
      <rect x="2" y="13" width="12" height="1" fill="#fbbf24"/>
      <rect x="6" y="10" width="4" height="3" fill="#f43f5e"/>
    </svg>
  `,

  // モンスター⑥：通院ヘトヘトゴースト（医療・高齢者移動の悩み）
  ghost_tired: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="5" y="2" width="6" height="2" fill="#ccfbf1"/>
      <rect x="3" y="4" width="10" height="8" fill="#99f6e4"/>
      <rect x="4" y="3" width="8" height="8" fill="#f0fdfa"/>
      <!-- 裾のひらひら -->
      <rect x="3" y="12" width="2" height="2" fill="#99f6e4"/>
      <rect x="7" y="12" width="2" height="2" fill="#99f6e4"/>
      <rect x="11" y="12" width="2" height="2" fill="#99f6e4"/>
      <!-- 疲れ目・汗 -->
      <rect x="5" y="6" width="2" height="1" fill="#334155"/>
      <rect x="9" y="6" width="2" height="1" fill="#334155"/>
      <rect x="6" y="7" width="1" height="1" fill="#0f172a"/>
      <rect x="9" y="7" width="1" height="1" fill="#0f172a"/>
      <rect x="7" y="9" width="2" height="2" fill="#64748b"/>
      <rect x="12" y="5" width="1" height="2" fill="#38bdf8"/>
    </svg>
  `,

  // 候補者①：田中 候補（スライド5枚目・演説台の女性候補モチーフ）
  pol_tanaka: `
    <svg viewBox="0 0 20 20" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="0" y="0" width="20" height="20" rx="2" fill="#eff6ff"/>
      <!-- 髪 -->
      <rect x="7" y="2" width="6" height="3" fill="#5c2d16"/>
      <rect x="6" y="4" width="8" height="4" fill="#5c2d16"/>
      <!-- 顔 -->
      <rect x="7" y="4" width="6" height="5" fill="#fed7aa"/>
      <rect x="8" y="6" width="1" height="1" fill="#1e293b"/>
      <rect x="11" y="6" width="1" height="1" fill="#1e293b"/>
      <rect x="9" y="8" width="2" height="1" fill="#f43f5e"/>
      <!-- スーツ（鮮やかなブルー）と両手ポーズ -->
      <rect x="5" y="9" width="10" height="5" fill="#2563eb"/>
      <rect x="8" y="9" width="4" height="4" fill="#ffffff"/>
      <rect x="9" y="10" width="2" height="3" fill="#f43f5e"/>
      <rect x="3" y="8" width="2" height="3" fill="#2563eb"/>
      <rect x="3" y="7" width="2" height="1" fill="#fed7aa"/>
      <rect x="15" y="8" width="2" height="3" fill="#2563eb"/>
      <rect x="15" y="7" width="2" height="1" fill="#fed7aa"/>
      <!-- 演説台とマイク -->
      <rect x="4" y="14" width="12" height="6" fill="#d6c7b2"/>
      <rect x="3" y="13" width="14" height="2" fill="#bfa98e"/>
      <rect x="5" y="11" width="1" height="2" fill="#334155"/>
      <rect x="14" y="11" width="1" height="2" fill="#334155"/>
    </svg>
  `,

  // 候補者②：山田 候補（スライド5枚目・手を挙げる白髪ヒゲのベテラン候補モチーフ）
  pol_yamada: `
    <svg viewBox="0 0 20 20" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="0" y="0" width="20" height="20" rx="2" fill="#fef3c7"/>
      <!-- 白髪・グレーヘア -->
      <rect x="6" y="2" width="7" height="3" fill="#94a3b8"/>
      <rect x="5" y="4" width="2" height="3" fill="#94a3b8"/>
      <!-- 顔とヒゲ -->
      <rect x="7" y="4" width="6" height="6" fill="#fdba74"/>
      <rect x="8" y="6" width="1" height="1" fill="#1e293b"/>
      <rect x="11" y="6" width="1" height="1" fill="#1e293b"/>
      <rect x="7" y="8" width="6" height="2" fill="#cbd5e1"/>
      <rect x="9" y="9" width="2" height="1" fill="#94a3b8"/>
      <!-- 紺スーツ＆赤ネクタイ＋片手挙げポーズ -->
      <rect x="5" y="10" width="10" height="10" fill="#1e1b4b"/>
      <rect x="8" y="10" width="4" height="5" fill="#ffffff"/>
      <rect x="9" y="11" width="2" height="5" fill="#dc2626"/>
      <!-- 挙げた手 -->
      <rect x="15" y="5" width="2" height="7" fill="#1e1b4b"/>
      <rect x="15" y="3" width="2" height="2" fill="#fdba74"/>
    </svg>
  `,

  // 候補者③：佐藤 候補（若者支援・DX・オンデマンド交通の若手レンジャー候補）
  pol_sato: `
    <svg viewBox="0 0 20 20" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="0" y="0" width="20" height="20" rx="2" fill="#ecfdf5"/>
      <!-- 黒髪 -->
      <rect x="6" y="2" width="8" height="3" fill="#1e293b"/>
      <rect x="6" y="4" width="2" height="3" fill="#1e293b"/>
      <rect x="12" y="4" width="2" height="2" fill="#1e293b"/>
      <!-- 顔・メガネ -->
      <rect x="7" y="4" width="6" height="6" fill="#fed7aa"/>
      <rect x="7" y="6" width="2" height="2" fill="#0f766e"/>
      <rect x="11" y="6" width="2" height="2" fill="#0f766e"/>
      <rect x="9" y="6" width="2" height="1" fill="#0f766e"/>
      <rect x="8" y="7" width="1" height="1" fill="#ffffff"/>
      <rect x="12" y="7" width="1" height="1" fill="#ffffff"/>
      <rect x="9" y="9" width="2" height="1" fill="#ea580c"/>
      <!-- エメラルドジャケット＆タブレット -->
      <rect x="5" y="10" width="10" height="10" fill="#059669"/>
      <rect x="8" y="10" width="4" height="7" fill="#ffffff"/>
      <rect x="13" y="12" width="4" height="5" fill="#334155"/>
      <rect x="14" y="13" width="2" height="3" fill="#38bdf8"/>
    </svg>
  `,

  // 候補者④：鈴木 候補（子育て・防犯・地域医療のプリースト候補）
  pol_suzuki: `
    <svg viewBox="0 0 20 20" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="0" y="0" width="20" height="20" rx="2" fill="#fdf2f8"/>
      <!-- ボブヘア -->
      <rect x="6" y="2" width="8" height="3" fill="#451a03"/>
      <rect x="5" y="4" width="2" height="6" fill="#451a03"/>
      <rect x="13" y="4" width="2" height="6" fill="#451a03"/>
      <!-- 顔 -->
      <rect x="7" y="4" width="6" height="6" fill="#fde68a"/>
      <rect x="7" y="4" width="6" height="6" fill="#fed7aa"/>
      <rect x="8" y="6" width="1" height="1" fill="#1e293b"/>
      <rect x="11" y="6" width="1" height="1" fill="#1e293b"/>
      <rect x="9" y="8" width="2" height="1" fill="#e11d48"/>
      <!-- コーラルジャケット＆安心バッジ -->
      <rect x="5" y="10" width="10" height="10" fill="#e11d48"/>
      <rect x="8" y="10" width="4" height="6" fill="#fff1f2"/>
      <rect x="12" y="12" width="2" height="2" fill="#facc15"/>
    </svg>
  `,

  // 解決後にマップ上に出現するオブジェクト群
  after_bus: `
    <svg viewBox="0 0 24 16" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="2" y="3" width="20" height="9" fill="#facc15"/>
      <rect x="3" y="2" width="18" height="2" fill="#eab308"/>
      <rect x="2" y="8" width="20" height="3" fill="#2563eb"/>
      <rect x="4" y="4" width="3" height="3" fill="#bae6fd"/>
      <rect x="8" y="4" width="3" height="3" fill="#bae6fd"/>
      <rect x="12" y="4" width="3" height="3" fill="#bae6fd"/>
      <rect x="17" y="4" width="3" height="4" fill="#e0f2fe"/>
      <rect x="5" y="11" width="4" height="4" fill="#1e293b"/>
      <rect x="6" y="12" width="2" height="2" fill="#94a3b8"/>
      <rect x="15" y="11" width="4" height="4" fill="#1e293b"/>
      <rect x="16" y="12" width="2" height="2" fill="#94a3b8"/>
    </svg>
  `,
  after_library: `
    <svg viewBox="0 0 24 20" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="4" y="2" width="16" height="3" fill="#1d4ed8"/>
      <rect x="2" y="5" width="20" height="14" fill="#f8fafc"/>
      <rect x="3" y="5" width="18" height="2" fill="#93c5fd"/>
      <!-- 本のエンブレム -->
      <rect x="9" y="2" width="6" height="3" fill="#fde047"/>
      <!-- 大きな窓と入口 -->
      <rect x="4" y="8" width="4" height="4" fill="#38bdf8"/>
      <rect x="16" y="8" width="4" height="4" fill="#38bdf8"/>
      <rect x="10" y="8" width="4" height="4" fill="#38bdf8"/>
      <rect x="9" y="13" width="6" height="6" fill="#b45309"/>
      <rect x="11" y="14" width="2" height="5" fill="#fef08a"/>
    </svg>
  `,
  after_park: `
    <svg viewBox="0 0 24 18" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="2" y="4" width="12" height="4" fill="#f43f5e"/>
      <rect x="3" y="8" width="10" height="8" fill="#fff1f2"/>
      <rect x="6" y="11" width="4" height="5" fill="#fb923c"/>
      <!-- すべり台 -->
      <rect x="15" y="6" width="2" height="10" fill="#2563eb"/>
      <rect x="17" y="8" width="2" height="2" fill="#facc15"/>
      <rect x="19" y="10" width="2" height="2" fill="#facc15"/>
      <rect x="21" y="12" width="2" height="3" fill="#facc15"/>
    </svg>
  `,
  after_light: `
    <svg viewBox="0 0 20 20" shape-rendering="crispEdges" class="pixel-svg">
      <circle cx="10" cy="6" r="6" fill="#fef08a" opacity="0.45"/>
      <rect x="9" y="5" width="2" height="13" fill="#475569"/>
      <rect x="6" y="17" width="8" height="2" fill="#334155"/>
      <rect x="7" y="3" width="6" height="4" fill="#fde047"/>
      <rect x="8" y="4" width="4" height="2" fill="#ffffff"/>
    </svg>
  `,
  after_guild: `
    <svg viewBox="0 0 24 20" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="3" y="3" width="18" height="4" fill="#059669"/>
      <rect x="4" y="7" width="16" height="12" fill="#ecfdf5"/>
      <rect x="6" y="9" width="4" height="4" fill="#34d399"/>
      <rect x="14" y="9" width="4" height="4" fill="#34d399"/>
      <rect x="10" y="13" width="4" height="6" fill="#065f46"/>
      <rect x="10" y="1" width="4" height="3" fill="#facc15"/>
    </svg>
  `,
  after_clinic: `
    <svg viewBox="0 0 24 18" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="2" y="4" width="19" height="10" fill="#ffffff"/>
      <rect x="2" y="10" width="19" height="3" fill="#10b981"/>
      <!-- 緑十字マーク -->
      <rect x="7" y="5" width="2" height="5" fill="#ef4444"/>
      <rect x="5" y="7" width="6" height="2" fill="#ef4444"/>
      <rect x="15" y="5" width="4" height="4" fill="#bae6fd"/>
      <rect x="5" y="13" width="4" height="4" fill="#1e293b"/>
      <rect x="15" y="13" width="4" height="4" fill="#1e293b"/>
    </svg>
  `
};

const GAME_DATA = {
  categories: [
    { id: "all", label: "すべて" },
    { id: "移動・交通", label: "🚌 移動・交通" },
    { id: "施設・教育", label: "📚 施設・教育" },
    { id: "子育て・福祉", label: "👶 子育て・医療福祉" },
    { id: "防犯・くらし", label: "💡 防犯・くらし" },
    { id: "お金・若者応援", label: "💰 お金・若者応援" }
  ],

  politicians: [
    {
      id: "pol_tanaka",
      name: "田中 候補",
      fullName: "田中 みなみ",
      jobClass: "くらしの機動戦士（交通・家計直結型）",
      themeColor: "#2563eb",
      avatarKey: "pol_tanaka",
      catchphrase: "毎日の『ちょっとした不便』を最優先でなくします！",
      bio: "元・地域交通プランナー＆2児の母。大型ハコモノよりも、今ある予算を組み替えて半年以内に実感できるバス増便や家計支援を得意とする行動派。",
      stats: {
        speed: 95,
        dailyLife: 92,
        innovation: 75,
        facility: 70
      }
    },
    {
      id: "pol_yamada",
      name: "山田 候補",
      fullName: "山田 けんじ",
      jobClass: "街づくりの大賢者（教育施設・医療福祉型）",
      themeColor: "#b45309",
      avatarKey: "pol_yamada",
      catchphrase: "子どもからシニアまで学べる・安心できる街の基盤をつくります！",
      bio: "都市計画・福祉行政に20年携わったベテラン。空き公共施設のリノベーションによる図書館建設や、高齢者の通院支援など腰を据えたインフラ整備に強い。",
      stats: {
        speed: 72,
        dailyLife: 85,
        innovation: 70,
        facility: 96
      }
    },
    {
      id: "pol_sato",
      name: "佐藤 候補",
      fullName: "佐藤 たくや",
      jobClass: "未来投資のレンジャー（DX・若者支援型）",
      themeColor: "#059669",
      avatarKey: "pol_sato",
      catchphrase: "デジタルと若者への投資で、手取りと時間が増える街へ！",
      bio: "ITスタートアップ出身。スマホで呼べるAI乗合ワゴン、クリニック待ち時間ゼロ化、奨学金返済の市独自補助など新しい仕組みの導入を推進。",
      stats: {
        speed: 86,
        dailyLife: 80,
        innovation: 98,
        facility: 74
      }
    },
    {
      id: "pol_suzuki",
      name: "鈴木 候補",
      fullName: "鈴木 あかり",
      jobClass: "安心と子育ての守護神（防犯・保育特化型）",
      themeColor: "#e11d48",
      avatarKey: "pol_suzuki",
      catchphrase: "夜道の不安ゼロ、待機児童ゼロの『日本一安心な街』を守ります！",
      bio: "元・保育士＆地域防犯ボランティア代表。現場目線での保育士処遇改善、全天候型キッズパーク、LED街灯倍増プロジェクトを掲げる。",
      stats: {
        speed: 88,
        dailyLife: 96,
        innovation: 78,
        facility: 84
      }
    }
  ],

  issues: [
    {
      id: "issue_bus",
      title: "学校に行くバスが少ない",
      shortBubble: "学校に行く\nバスが少ない",
      category: "移動・交通",
      urgencyStars: 4,
      monsterName: "バス待ちスライム",
      monsterLevel: 12,
      monsterKey: "slime_blue",
      afterSpriteKey: "after_bus",
      afterLabel: "通学バス増便ルート開通！",
      // スライド5枚目に合わせた左上〜左中央配置
      mapPosition: { x: 25, y: 39, bubbleSide: "top-left", areaName: "学園・北住宅エリア" },
      residentVoice: "「朝7時台のバスを1本逃すと次は1時間後…。雨の日は親に車で送ってもらうか、40分歩くしかなくて本当に困っています！」",
      beforePain: "朝夕のバスが1時間に1本しかなく、乗り遅れると遅刻や長距離徒歩を強いられる",
      solutions: [
        {
          politicianId: "pol_tanaka",
          shortMapPolicy: "バスを\n増やします",
          skillName: "コミュニティバス通学便・倍増計画",
          easy: "朝と夕方のバスを2ばいにふやして、15分ごとに来るようにする",
          cost: 25,
          howToSolve: "昼間の空気を運んでいる大型バス路線を小型EVバスに見直し、浮いた運行費で通学・通勤ピーク時（朝7〜8時・夕方16〜18時）の便数を現在の2倍（15分間隔）に増やします。",
          userBenefit: "バス待ち時間が最大60分→15分に短縮！部活帰りもバスがあり、さらに学生通学定期代が月3,000円補助されて家計も助かります。",
          howRealized: "【実現スケジュール：半年以内】既存交通予算の再配分＋国交省の地域公共交通補助金を活用するため増税なしで実施。",
          afterMapMessage: "街の通学路に15分間隔で走るコミュニティバスが開通した！"
        },
        {
          politicianId: "pol_sato",
          shortMapPolicy: "AI乗合ワゴンを\n走らせます",
          skillName: "スマホで呼べるAIオンデマンド乗合ワゴン",
          easy: "スマホでよぶと、家の近くまでむかえに来てくれるワゴン車を走らせる",
          cost: 30,
          howToSolve: "決まった路線しか走らないバスに加え、LINEやアプリで呼ぶと自宅近くの角まで10分で迎えに来る予約制乗合ワゴン（学生1回100円・一般200円）を市内全域に導入します。",
          userBenefit: "遠いバス停まで歩かなくても、家のすぐ近くから学校や駅へ直行できる！雨の日や荷物が多い日も濡れずに通学・買い物できます。",
          howRealized: "【実現スケジュール：1年以内】デジタル田園都市国家構想交付金を活用し、ワゴン8台で運行スタート。",
          afterMapMessage: "スマホで呼べるAIオンデマンド乗合ワゴンが街じゅうを走り始めた！"
        }
      ]
    },
    {
      id: "issue_library",
      title: "図書館がない",
      shortBubble: "図書館がない",
      category: "施設・教育",
      urgencyStars: 5,
      monsterName: "退屈ゴーレム",
      monsterLevel: 18,
      monsterKey: "golem_stone",
      afterSpriteKey: "after_library",
      afterLabel: "複合スマート図書館が完成！",
      // スライド5枚目に合わせた中央やや右上配置
      mapPosition: { x: 52, y: 38, bubbleSide: "top-right", areaName: "中央広場エリア" },
      residentVoice: "「街に本を借りられる図書館がなく、放課後や休日にテスト勉強・読書ができる無料の場所がありません。毎回カフェ代を出すのも苦しいです…」",
      beforePain: "無料で読書や自習・テレワークができる公共の居場所が街に一つもない",
      solutions: [
        {
          politicianId: "pol_yamada",
          shortMapPolicy: "図書館を\n作ります",
          skillName: "カフェ＆自習室つき複合スマート図書館の建設",
          easy: "駅前のあいている建物を、勉強もできる新しい図書館につくりかえる",
          cost: 45,
          howToSolve: "駅前の使われていない旧市民会館をリノベーションし、夜21時まで開館・高速無料Wi-Fi・個別自習ブース150席・会話OKのカフェ空間を備えた新しい市立図書館を作ります。",
          userBenefit: "お金を使わずに毎日でも勉強・読書・仕事ができる快適なサードプレイスが誕生！スマホで読める電子図書館も24時間無料で使い放題になります。",
          howRealized: "【実現スケジュール：2年以内】ゼロからの新築ではなく既存建物を改修することで建設費を約4割カットして実現。",
          afterMapMessage: "街の中央広場にWi-Fi・自習室完備の新しいスマート図書館が建った！"
        },
        {
          politicianId: "pol_tanaka",
          shortMapPolicy: "移動図書館と\n学校開放をします",
          skillName: "学校図書室の休日開放＆移動ブックバス巡回",
          easy: "休みの日も学校の図書室を開けて、本をつんだバスが町をまわる",
          cost: 10,
          howToSolve: "建物の完成を何年も待たず、市内小中学校の図書室を土日・放課後に地域住民へ開放し、さらに週末は各地区の公園へ「移動図書館バス」を巡回させます。",
          userBenefit: "当選から半年後には家のすぐ近くで本が借りられるようになり、多額の建設費や維持費で市の税金が圧迫される心配もありません。",
          howRealized: "【実現スケジュール：半年以内】専任司書スタッフの配置と移動図書館車両の導入のみでスピード開始。",
          afterMapMessage: "各エリアに移動図書館バスと休日開放ブックカフェがオープンした！"
        }
      ]
    },
    {
      id: "issue_childcare",
      title: "保育園に入れず、雨の日の遊び場もない",
      shortBubble: "保育園も雨の日の\n遊び場も足りない",
      category: "子育て・福祉",
      urgencyStars: 5,
      monsterName: "待機モヤモヤ雲",
      monsterLevel: 16,
      monsterKey: "cloud_purple",
      afterSpriteKey: "after_park",
      afterLabel: "屋内キッズパーク＆保育枠拡大！",
      mapPosition: { x: 44, y: 64, bubbleSide: "top-right", areaName: "みなみ住宅街エリア" },
      residentVoice: "「共働きなのに保育園に落ちて復職できません…。しかも猛暑日や雨の日に子どもを無料で遊ばせられる屋内の遊び場が市内にゼロです！」",
      beforePain: "保育士不足で保育園の空きがなく、悪天候時に子どもと過ごせる場所もない",
      solutions: [
        {
          politicianId: "pol_suzuki",
          shortMapPolicy: "保育枠拡大＆屋内\n遊び場を作ります",
          skillName: "保育士サポート増額＆全天候キッズパーク創設",
          easy: "保育園の先生をふやして、雨の日でも遊べる屋内の広場をつくる",
          cost: 35,
          howToSolve: "保育士不足を解消するため市独自の家賃補助（月3万円）と給与加算を実施して受け入れ枠を150名拡大。さらに商業施設の空きフロアを借り上げ、無料の屋内型キッズパークを開設します。",
          userBenefit: "希望する保育園にスムーズに入園できて世帯収入が守られる！雨の日や猛暑の夏休みも無料で安全に子どもを遊ばせられます。",
          howRealized: "【実現スケジュール：1年以内】初年度から保育士処遇改善を開始し、既存商業施設テナント活用で早期オープン。",
          afterMapMessage: "待機児童が解消され、全天候型の屋内キッズパークがオープンした！"
        },
        {
          politicianId: "pol_yamada",
          shortMapPolicy: "こども園新設＆\n病児保育を無料化",
          skillName: "認定こども園の新設＆病児保育完全無償化",
          easy: "新しいこども園をつくり、病気の日にあずけるのも無料にする",
          cost: 40,
          howToSolve: "市有地を活用して認定こども園を新設するとともに、子どもが急に発熱した際に看護師・保育士が預かる「病児保育室」の利用料（現在1日2,500円）を完全無償化します。",
          userBenefit: "「子どもの急な熱で仕事を休めない…」というピンチでも無料で病児保育に頼れるようになり、職場で肩身の狭い思いをしなくて済みます！",
          howRealized: "【実現スケジュール：病児無償化は4ヶ月以内】市内クリニック併設の病児保育室と連携協定を締結。",
          afterMapMessage: "病児保育室つきの新しい認定こども園が街に開園した！"
        }
      ]
    },
    {
      id: "issue_safety",
      title: "夜道が暗くて帰り道が怖い",
      shortBubble: "夜道が暗くて\n帰り道が怖い",
      category: "防犯・くらし",
      urgencyStars: 4,
      monsterName: "くらやみコウモリ",
      monsterLevel: 11,
      monsterKey: "bat_dark",
      afterSpriteKey: "after_light",
      afterLabel: "LED防犯灯で夜道が明るく！",
      mapPosition: { x: 78, y: 21, bubbleSide: "top-right", areaName: "東の森・通学路エリア" },
      residentVoice: "「駅から住宅街までの道に街灯が少なくて真っ暗…。塾帰りの高校生や残業帰りの一人歩きが毎日怖くてたまりません」",
      beforePain: "街灯の間隔が広く死角が多いため、夜間の帰宅や子どもの塾帰りに防犯上の不安がある",
      solutions: [
        {
          politicianId: "pol_suzuki",
          shortMapPolicy: "LED街灯と防犯\nカメラを倍増します",
          skillName: "あんしん光の回廊（LED防犯灯500基＆見守りカメラ）",
          easy: "暗い道に明るい電灯を500本つけて、見守りカメラもふやす",
          cost: 20,
          howToSolve: "住民アンケートで集めた『暗い道マップ』をもとに、通学路と駅から半径2kmの生活道路に高輝度LED街灯500基と見守り防犯カメラを増設。個人宅のセンサーライト購入にも半額補助を出します。",
          userBenefit: "夜遅い帰宅や子どもの塾帰りでも昼間のように明るい道を選んで歩けるようになり、夜道の恐怖や犯罪リスクが大幅に減ります！",
          howRealized: "【実現スケジュール：1年以内】危険度トップ100箇所は当選後3ヶ月で緊急設置。LED化による電気代削減分を維持費に充当。",
          afterMapMessage: "暗い通学路に高輝度LED街灯が並び、夜でも安心な光の回廊になった！"
        }
      ]
    },
    {
      id: "issue_youth_money",
      title: "奨学金の返済と物価高で手取りが残らない",
      shortBubble: "奨学金と物価高で\n生活が苦しい",
      category: "お金・若者応援",
      urgencyStars: 5,
      monsterName: "請求書ミミック",
      monsterLevel: 20,
      monsterKey: "mimic_gold",
      afterSpriteKey: "after_guild",
      afterLabel: "若者応援＆家計支援ギルド開設！",
      mapPosition: { x: 23, y: 74, bubbleSide: "top-left", areaName: "港町・商業エリア" },
      residentVoice: "「就職したのに毎月の奨学金返済と食費・光熱費の値上がりで貯金ゼロ…。地元で給料が上がる仕事も少なくて将来が不安です」",
      beforePain: "奨学金返済と物価高騰が重なり、若者や現役世代の手取り・貯蓄が増えない",
      solutions: [
        {
          politicianId: "pol_sato",
          shortMapPolicy: "奨学金返済を年\n18万円補助します",
          skillName: "若者奨学金肩代わり支援（最大90万円）＆IT企業誘致",
          easy: "大学のお金（奨学金）の返済を市が手伝い、働く場所もよんでくる",
          cost: 35,
          howToSolve: "市内に住む35歳以下の若者を対象に、奨学金返済額の2分の1（年最大18万円×5年間＝最大90万円）を市が補助。さらに港エリアにコワーキング拠点を整備し、首都圏のIT・リモート企業を誘致します。",
          userBenefit: "毎月最大1.5万円の手取りが実質アップ！5年間で最大90万円の返済負担が軽くなり、地元にいながら高収入のリモート企業へ転職しやすくなります。",
          howRealized: "【実現スケジュール：次年度から支給開始】企業版ふるさと納税と国の地方創生推進交付金を財源に活用。",
          afterMapMessage: "港エリアに若者応援コワーキング拠点が誕生し、街に活気が戻った！"
        },
        {
          politicianId: "pol_tanaka",
          shortMapPolicy: "水道基本料ゼロ＆\n30%還元商品券",
          skillName: "水道基本料金6ヶ月無償化＆30%プレミアム商品券",
          easy: "半年のあいだ水道代の一部を無料にして、おとくな買い物券を配る",
          cost: 40,
          howToSolve: "すべての住民に即効性がある物価高対策として、市の水道基本料金を半年間ゼロにし、さらに市内スーパーや食堂で使える30%還元のデジタル・紙共通商品券を発行します。",
          userBenefit: "面倒な手続きなしで毎月の水道代が自動的に安くなり、普段の食料品の買い物でも1万円で1万3,000円分買える直接メリットがあります！",
          howRealized: "【実現スケジュール：3ヶ月以内】国の物価高騰対応重点支援交付金を全額住民還元に充当。",
          afterMapMessage: "水道料金引き下げと30%還元キャンペーンで商店街が賑わい始めた！"
        }
      ]
    },
    {
      id: "issue_medical",
      title: "病院が遠く、待ち時間も長くて通院が大変",
      shortBubble: "病院が遠くて\n待ち時間も長い",
      category: "子育て・福祉",
      urgencyStars: 4,
      monsterName: "通院ヘトヘトゴースト",
      monsterLevel: 15,
      monsterKey: "ghost_tired",
      afterSpriteKey: "after_clinic",
      afterLabel: "ワンコイン通院＆スマート診療実現！",
      mapPosition: { x: 74, y: 72, bubbleSide: "top-right", areaName: "水車・リバーサイド地区" },
      residentVoice: "「薬をもらうだけで病院で半日待たされるし、免許を返納した祖父母が通院するたびにタクシー代が往復4,000円かかって大変です」",
      beforePain: "高齢者の通院交通費が高く、現役世代も休日の急病や長い待ち時間に悩まされている",
      solutions: [
        {
          politicianId: "pol_yamada",
          shortMapPolicy: "通院タクシー補助と\n休日オンライン診療",
          skillName: "ワンコイン通院タクシー券＆休日オンライン診療窓口",
          easy: "病院へ行くタクシーを1回500円にして、休みの日もスマホで医者にみてもらえる",
          cost: 20,
          howToSolve: "70歳以上のシニアや妊婦さんに『1回500円で乗れる通院タクシー補助券（月8枚）』を支給。さらに日曜・夜間の急な体調不良に自宅から医師に診てもらえる市営オンライン診療窓口を開設します。",
          userBenefit: "車を運転できなくても500円で安心して病院へ通え、家族の送迎負担も激減！日曜の急な発熱でもスマホからすぐ診察・処方を受けられます。",
          howRealized: "【実現スケジュール：8ヶ月以内】地元医師会・タクシー協会と連携し、高齢者福祉予算を組み替えて実施。",
          afterMapMessage: "ワンコイン通院ワゴンと休日オンライン診療ステーションが開設された！"
        },
        {
          politicianId: "pol_sato",
          shortMapPolicy: "スマホ順番予約で\n待ち時間ゼロへ",
          skillName: "市内クリニック共通スマホ予約＆後払い会計DX",
          easy: "病院の順番をスマホでとれるようにして、待ち時間をへらす",
          cost: 15,
          howToSolve: "市内クリニックへのシステム導入を市が補助し、スマホ1つで混雑確認・順番予約・診察後のキャッシュレス自動会計ができる共通アプリを導入します。",
          userBenefit: "体調が悪いのに待合室で2時間待つストレスがゼロに！順番が近づいてから家を出られ、診察後は会計待ちなしでそのまま帰れます。",
          howRealized: "【実現スケジュール：1年以内】初年度に市内クリニック30院へDX導入補助を実施。",
          afterMapMessage: "スマート診療予約システムが導入され、病院の長蛇の列が解消された！"
        }
      ]
    }
  ]
};
