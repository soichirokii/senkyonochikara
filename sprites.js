/** せんきょのちから ― ドット絵モンスター（自作SVG） */
const SPRITES = {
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
  wave_blue: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="6" y="2" width="5" height="2" fill="#0ea5e9"/>
      <rect x="4" y="3" width="3" height="2" fill="#0ea5e9"/>
      <rect x="10" y="3" width="2" height="3" fill="#e0f2fe"/>
      <rect x="3" y="5" width="3" height="3" fill="#0284c7"/>
      <rect x="11" y="5" width="2" height="2" fill="#e0f2fe"/>
      <rect x="2" y="8" width="12" height="5" fill="#0369a1"/>
      <rect x="3" y="7" width="9" height="2" fill="#0284c7"/>
      <rect x="5" y="9" width="2" height="2" fill="#ffffff"/>
      <rect x="9" y="9" width="2" height="2" fill="#ffffff"/>
      <rect x="6" y="10" width="1" height="1" fill="#0f172a"/>
      <rect x="9" y="10" width="1" height="1" fill="#0f172a"/>
      <rect x="6" y="12" width="4" height="1" fill="#0f172a"/>
      <rect x="1" y="13" width="14" height="2" fill="#7dd3fc"/>
    </svg>
  `,
  house_lost: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="7" y="1" width="2" height="1" fill="#f97316"/>
      <rect x="5" y="2" width="6" height="2" fill="#f97316"/>
      <rect x="3" y="4" width="10" height="2" fill="#ea580c"/>
      <rect x="4" y="6" width="8" height="7" fill="#fde68a"/>
      <rect x="5" y="7" width="2" height="2" fill="#ffffff"/>
      <rect x="9" y="7" width="2" height="2" fill="#ffffff"/>
      <rect x="6" y="8" width="1" height="1" fill="#0f172a"/>
      <rect x="9" y="8" width="1" height="1" fill="#0f172a"/>
      <rect x="7" y="10" width="2" height="3" fill="#92400e"/>
      <rect x="13" y="2" width="2" height="3" fill="#ef4444"/>
      <rect x="13" y="6" width="2" height="1" fill="#ef4444"/>
      <rect x="3" y="13" width="10" height="1" fill="#78350f"/>
    </svg>
  `,
  signal_red: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="7" y="12" width="2" height="4" fill="#475569"/>
      <rect x="2" y="3" width="12" height="9" fill="#334155"/>
      <rect x="3" y="4" width="10" height="7" fill="#1e293b"/>
      <rect x="3" y="2" width="10" height="1" fill="#475569"/>
      <rect x="4" y="5" width="2" height="2" fill="#22c55e"/>
      <rect x="7" y="5" width="2" height="2" fill="#facc15"/>
      <rect x="10" y="5" width="2" height="2" fill="#ef4444"/>
      <rect x="10" y="5" width="1" height="1" fill="#fecaca"/>
      <rect x="5" y="8" width="2" height="2" fill="#ffffff"/>
      <rect x="9" y="8" width="2" height="2" fill="#ffffff"/>
      <rect x="6" y="9" width="1" height="1" fill="#0f172a"/>
      <rect x="9" y="9" width="1" height="1" fill="#0f172a"/>
      <rect x="0" y="6" width="2" height="1" fill="#fbbf24"/>
      <rect x="14" y="6" width="2" height="1" fill="#fbbf24"/>
    </svg>
  `,
  bag_heavy: `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixel-svg">
      <rect x="6" y="1" width="4" height="1" fill="#7f1d1d"/>
      <rect x="5" y="2" width="1" height="2" fill="#7f1d1d"/>
      <rect x="10" y="2" width="1" height="2" fill="#7f1d1d"/>
      <rect x="3" y="4" width="10" height="10" fill="#dc2626"/>
      <rect x="4" y="5" width="8" height="3" fill="#ef4444"/>
      <rect x="5" y="6" width="2" height="2" fill="#ffffff"/>
      <rect x="9" y="6" width="2" height="2" fill="#ffffff"/>
      <rect x="6" y="7" width="1" height="1" fill="#0f172a"/>
      <rect x="9" y="7" width="1" height="1" fill="#0f172a"/>
      <rect x="4" y="9" width="8" height="4" fill="#b91c1c"/>
      <rect x="7" y="10" width="2" height="1" fill="#fbbf24"/>
      <rect x="2" y="14" width="3" height="1" fill="#451a03"/>
      <rect x="11" y="14" width="3" height="1" fill="#451a03"/>
    </svg>
  `,
};
