/**
 * せんきょのちから
 * 町を歩く → 悩みモンスター（オープンデータ）と出会う → 候補者の公約（技）で戦う → 結果 → 答え合わせ
 * 町のデータ: cities/<市町村コード>/opendata.js　選挙: elections/<id>.js（cities.js に登録）
 */
(function () {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Number(n).toLocaleString("ja-JP");
  const MAX_COLLECT = 4;

  // ==================== 市を決めて、データを読みこむ ====================
  const params = new URLSearchParams(location.search);
  // URLで市を指定しないときは、いつも最初の市（徳島市）を開く（前に遊んだ市に勝手に切りかえない）
  const CITY = CITIES.find((c) => c.code === params.get("city")) || CITIES.find((c) => c.code === DEFAULT_CITY) || CITIES[0];
  const STORE_KEY = `senkyo-v2-${CITY.code}`;

  function loadScript(src) {
    return new Promise((ok, ng) => {
      const s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = () => ng(new Error(src));
      document.head.appendChild(s);
    });
  }

  let OD, AREAS, AREA_BY_ID, EL, MONS, MON_BY_ID, PLEDGES;
  const state = { screen: "start", areaId: null, collected: [], visited: [], battles: {}, battleIndex: 0, furi: false, meet: null, heroAt: null, vote: null };

  function load() {
    try { Object.assign(state, JSON.parse(localStorage.getItem(STORE_KEY)) || {}); } catch { /* なくても動く */ }
  }
  function save() {
    try {
      const { screen, areaId, collected, visited, battles, battleIndex, furi, heroAt, vote } = state;
      localStorage.setItem(STORE_KEY, JSON.stringify({ screen, areaId, collected, visited, battles, battleIndex, furi, heroAt, vote }));
      localStorage.setItem("senkyo-city", CITY.code);
    } catch { /* 保存できなくても動く */ }
  }

  // ==================== 数字を生活の言葉に ====================
  const walkMin = (m) => Math.max(1, Math.round((m * 1.3) / 80)); // 直線距離×1.3を、分速80mで歩く
  function distText(m) {
    const min = walkMin(m);
    if (min > 30) return `歩いて約${min}分（自転車で約${Math.round((m * 1.3) / 250)}分）`;
    return `歩いて約${min}分`;
  }
  function depthText(v) {
    if (v < 0.3) return "くるぶしくらい";
    if (v < 1) return "ひざ〜腰くらい";
    if (v < 2) return "大人の背くらい";
    if (v < 3) return "家の1階が沈むくらい";
    return "2階まで届くくらい";
  }
  function busText(v) {
    if (v < 0.5) return "公開されている時刻表では、歩いて行ける所にバスがほとんど見つからない";
    const perDir = v / 2; // 上りと下りの合計 → 片道
    if (perDir / 15 < 1) return `近くのバスは1日に約${Math.max(1, Math.round(perDir))}本。1時間に1本も来ない`;
    return `近くのバスは1時間に約${Math.round(perDir / 15)}本`;
  }
  const shareText = (r) => (r >= 0.95 ? "町のほぼ全部" : r < 0.1 ? "町の一部" : `町の約${Math.round(r * 10)}割`);
  function factText(id, a) {
    const v = a.metrics[id]?.value;
    if (CITY.facts?.[id]) return CITY.facts[id]; // 市町村ぜんたいで同じ事情（例：定期の路線バスがない）
    switch (id) {
      case "issue_bus": return `${busText(v)}。`;
      case "issue_tsunami":
        if (!(v > 0)) return "この町で調べた地点には、津波の浸水想定がない。くわしくは市町村のハザードマップで。";
        return `${CITY.pref === "徳島県" ? "南海トラフ地震の津波" : "県が想定した最大クラスの津波"}で、${shareText(a.flood.floodShare)}が水につかる想定。深い所は${depthText(a.flood.floodMax)}（${a.flood.floodMax >= 10 ? "10m以上" : "約" + a.flood.floodMax + "m"}）。`;
      case "issue_shelter": return `${OD.cityStats.trafficInArea ? "地区の平均で、" : ""}いちばん近い${String(OD.indicators.issue_shelter?.label).includes("緊急") ? "緊急避難場所" : "避難所"}まで、${distText(v)}。`;
      case "issue_school": return `${OD.cityStats.trafficInArea ? "地区の平均で、" : ""}いちばん近い小学校まで、${distText(v)}。`;
      case "issue_childcare": return `${OD.cityStats.trafficInArea ? "地区の平均で、" : ""}いちばん近い保育所・こども園まで、${distText(v)}。`;
      case "issue_medical": return `${OD.cityStats.trafficInArea ? "地区の平均で、" : ""}いちばん近い病院・診療所まで、${distText(v)}。`;
      case "issue_traffic": return v > 0 ? `${OD.cityStats.trafficInArea ? "この地区の中" : "町のまわり（500m以内）"}で、歩いている人や自転車の子ども・若者（24歳以下）がまきこまれた事故が、${OD.cityStats.trafficYears || "3"}年の間に${fmt(v)}件。` : "町のまわりで、歩いている人や自転車の子ども・若者がまきこまれた事故は、記録にない。";
    }
    return "";
  }
  function valueLabel(id, v) {
    if (id === "issue_bus") return `${fmt(Math.round(v))}便/日`;
    if (id === "issue_tsunami") return v <= 0 ? "なし" : `平均${v.toFixed(1)}m`;
    if (id === "issue_traffic") return `${fmt(Math.round(v * 10) / 10)}件`;
    return v >= 1000 ? `${(v / 1000).toFixed(1)}km` : `${fmt(Math.round(v))}m`;
  }
  const POWER = ["いない", "とても弱い", "弱い", "ふつう", "強い", "とても強い"];
  function stars(m, a) {
    if (m.kind !== "area") return 5;
    const met = a.metrics[m.id];
    if (!met) return 0;
    if ((m.id === "issue_tsunami" || m.id === "issue_traffic") && !(met.value > 0)) return 0; // 浸水想定も事故の記録もない町には、いない
    return met.stars || 1;
  }
  const spriteHtml = (key) => `<span class="sprite" aria-hidden="true">${SPRITES[key] || ""}</span>`;
  const srcLink = (key) => {
    const s = EL?.sources?.[key];
    return s ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : "";
  };
  const HERO_SVG = '<svg viewBox="0 0 10 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="3" y="0" width="4" height="1" fill="#22253A"/><rect x="2" y="1" width="6" height="3" fill="#f6c99b"/><rect x="2" y="1" width="6" height="1" fill="#22253A"/><rect x="3" y="2" width="1" height="1" fill="#22253A"/><rect x="6" y="2" width="1" height="1" fill="#22253A"/><rect x="2" y="4" width="6" height="4" fill="#C8324F"/><rect x="1" y="5" width="1" height="2" fill="#f6c99b"/><rect x="8" y="5" width="1" height="2" fill="#f6c99b"/><rect x="3" y="8" width="2" height="3" fill="#1D5FD1"/><rect x="5" y="8" width="2" height="3" fill="#1D5FD1"/></svg>';

  // ==================== 画面の切りかえ ====================
  const app = () => $("#app");
  const SCREENS = {};
  const AFTER = {};
  function show(screen, opts = {}) {
    state.screen = screen;
    save();
    app().innerHTML = `<section class="screen" data-screen="${screen}">${SCREENS[screen]()}</section>`;
    if (AFTER[screen]) AFTER[screen]();
    if (!opts.keepScroll) window.scrollTo({ top: 0 });
    const h = $("h1, h2", app());
    if (h && opts.focus !== false) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
  const area = () => AREA_BY_ID[state.areaId];
  const collectedMons = () => state.collected.map((id) => MON_BY_ID[id]).filter(Boolean);

  function slotsHtml() {
    const items = collectedMons();
    let s = "";
    for (let i = 0; i < MAX_COLLECT; i++) {
      s += items[i] ? `<div class="slot full" title="${esc(items[i].worry)}">${spriteHtml(items[i].sprite)}</div>` : `<div class="slot empty" aria-hidden="true">？</div>`;
    }
    return `<div><div class="slots-label">集めた悩み ${items.length}体（1〜${MAX_COLLECT}体えらべる）</div><div class="slots">${s}</div></div>`;
  }
  function topHtml(place) {
    return `<div class="top"><div style="min-width:0"><div class="top-town no-furi">${esc(area()?.name || "")}</div><h2 class="top-place">${esc(place)}</h2></div>${slotsHtml()}</div>`;
  }

  // ---------- ① 町を選ぶ ----------
  SCREENS.start = () => {
    const a = area();
    const cityOpts = CITIES.length > 1
      ? `<label class="city-select">市町村：<select id="city-sel">${[...new Set(CITIES.map((c) => c.pref))].map((pf) => `<optgroup label="${esc(pf)}">${CITIES.filter((c) => c.pref === pf).map((c) => `<option value="${c.code}"${c.code === CITY.code ? " selected" : ""}>${esc(c.name)}${c.election ? "（選挙あり）" : "（町のデータだけ）"}</option>`).join("")}</optgroup>`).join("")}</select></label>`
      : "";
    const samples = (CITY.sample || []).map((n) => AREAS.find((x) => x.name.startsWith(n))).filter(Boolean);
    return `
    <div class="start-hero">
      <div class="kicker">${esc(CITY.name)} × オープンデータ × ${esc(EL ? EL.title : "選挙")}</div>
      <h1>町を歩いて、<br>悩みモンスターに<br>出会おう</h1>
      <div class="start-sprites">${spriteHtml("wave_blue")}${spriteHtml("slime_blue")}${spriteHtml("mimic_gold")}</div>
    </div>
    <ol class="how pad" aria-label="遊び方">
      <li><b>1</b><span>町を歩いて<br>悩みを集める</span></li>
      <li><b>2</b><span>公約の技で<br>戦う</span></li>
      <li><b>3</b><span>実際の<br>選挙結果を見る</span></li>
    </ol>
    <p class="center tiny mut" style="margin:6px 0 0">1回 5〜10分・登録なし</p>
    <div class="pad mt20"><div class="win">
      <label for="town-input" style="display:block;font-size:17px;font-weight:900">どの町を冒険する？</label>
      <input id="town-input" class="town-input" type="search" autocomplete="off" placeholder="町の名前（例：${esc(samples[0]?.name || "一番町")}）" aria-controls="town-suggest">
      <ul id="town-suggest" class="suggest no-furi" role="listbox" hidden></ul>
      <div class="btn-row mt8">
        <button type="button" class="sub-btn" id="pick-map-btn">地図で選ぶ</button>
        <button type="button" class="sub-btn" id="pick-geo-btn">今いる場所</button>
      </div>
      ${samples.length ? `<div class="samples no-furi">ためしに：${samples.map((x) => `<button type="button" data-area="${x.id}">${esc(x.name)}</button>`).join("")}</div>` : ""}
      ${cityOpts}
    </div></div>
    <p class="pad mt16 small mut">名前や住所は入れません。モンスターの強さは、国や市のオープンデータで決まります。戦うための技は、${esc(EL ? EL.title + "に出た候補者" : "選挙の候補者")}の公約です。</p>
    <div class="grow"></div>
    <div class="actions">
      ${a ? `<button type="button" class="btn" data-nav="walk">${esc(a.name)}の冒険を続ける</button>` : ""}
      <button type="button" class="link-btn" data-nav="about">このアプリについて（先生・大人の方へ）</button>
    </div>`;
  };
  AFTER.start = () => {
    const input = $("#town-input"), list = $("#town-suggest");
    let items = [], cur = -1;
    const render = () => {
      if (!items.length) {
        list.hidden = !input.value.trim();
        list.innerHTML = input.value.trim() ? `<li aria-disabled="true">見つからないよ。「地図で選ぶ」も試してね</li>` : "";
        return;
      }
      list.hidden = false;
      list.innerHTML = items.map((x, i) => `<li role="option" data-area="${x.id}" aria-selected="${i === cur}">${esc(x.name)}<small>${fmt(x.population)}人</small></li>`).join("");
    };
    input.addEventListener("input", () => { items = searchAreas(input.value); cur = -1; render(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { cur = Math.min(items.length - 1, cur + 1); render(); e.preventDefault(); }
      if (e.key === "ArrowUp") { cur = Math.max(0, cur - 1); render(); e.preventDefault(); }
      if (e.key === "Enter") { const x = items[cur >= 0 ? cur : 0]; if (x) selectArea(x.id); e.preventDefault(); }
    });
    $("#pick-map-btn").addEventListener("click", openPickMap);
    $("#pick-geo-btn").addEventListener("click", useLocation);
    const sel = $("#city-sel");
    if (sel) sel.addEventListener("change", () => { location.search = `?city=${sel.value}`; });
  };
  function normalize(s) {
    return String(s).replace(/\s/g, "").replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0))
      .replace(/[ァ-ン]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  }
  function searchAreas(q) {
    const n = normalize(q);
    if (!n) return [];
    const starts = [], contains = [];
    for (const x of AREAS) {
      const name = normalize(x.name);
      if (name.startsWith(n)) starts.push(x); else if (name.includes(n)) contains.push(x);
    }
    return [...starts, ...contains].slice(0, 12);
  }
  function selectArea(id) {
    if (!AREA_BY_ID[id]) return;
    if (state.areaId !== id) Object.assign(state, { areaId: id, collected: [], visited: [], battles: {}, battleIndex: 0, heroAt: null });
    closePickMap();
    show("walk");
  }
  function nearestArea(lat, lon) {
    let best = null, bd = Infinity;
    for (const x of AREAS) {
      const dy = (x.center[0] - lat) * 111, dx = (x.center[1] - lon) * 92;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = x; }
    }
    return Math.sqrt(bd) <= 3 ? best : null;
  }
  function useLocation() {
    if (!navigator.geolocation) return toast("この端末では場所がわかりません");
    toast("場所を調べています…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const x = nearestArea(pos.coords.latitude, pos.coords.longitude);
        if (x) { toast(`${x.name}を選びました`); selectArea(x.id); } else toast(`${CITY.name}の外にいるみたい。町の名前を入れてね`);
      },
      () => toast("場所がわかりませんでした。町の名前を入れてね"),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
    );
  }

  // ---------- ② 町を歩く ----------
  function placeMons(place) {
    if (place === "cityhall") return MONS.filter((m) => m.kind === "boss");
    return MONS.filter((m) => m.kind === "area" && m.place === place);
  }
  function markHtml(place) {
    const mons = placeMons(place);
    if (!mons.length) return "";
    const got = mons.find((m) => state.collected.includes(m.id));
    if (got) return `<span class="mark got">${spriteHtml(got.sprite)}</span>`;
    if (place === "cityhall") return `<span class="mark big" aria-hidden="true">!</span>`;
    const st = stars(mons[0], area());
    if (st >= 3) return `<span class="mark big" aria-hidden="true">!</span>`;
    if (st > 0 && !state.visited.includes(place)) return `<span class="mark small" aria-hidden="true">?</span>`;
    return "";
  }
  function placeLabel(place) {
    const mons = placeMons(place);
    const p = TOWN_PLACES[place];
    if (place === "cityhall") return `${p.name}：市ぜんたいの悩みがいる`;
    const st = stars(mons[0], area());
    return `${p.name}：${st >= 3 ? "大きい悩みがいる" : st > 0 ? "何かいるかも" : "何もいない"}`;
  }
  const pct = (v, total) => `${((v / total) * 100).toFixed(2)}%`;
  SCREENS.walk = () => {
    const [W, H] = TOWN_ART_SIZE;
    const sealess = !placeMons("sea").some((m) => stars(m, area()) > 0);
    const places = Object.entries(TOWN_PLACES).filter(([k]) => placeMons(k).length && !(k === "sea" && sealess)).map(([k, p]) => {
      const [x, y, w, h] = p.box;
      return `<button type="button" class="place${p.markRight ? " mark-right" : ""}" data-place="${k}" aria-label="${esc(placeLabel(k))}" style="left:${pct(x, W)};top:${pct(y, H)};width:${pct(w, W)};height:${pct(h, H)}">${markHtml(k)}<span class="place-name">${esc(p.name)}</span></button>`;
    }).join("");
    const [hx, hy] = state.heroAt || HERO_HOME;
    const n = state.collected.length;
    const big = Object.keys(TOWN_PLACES).filter((k) => k !== "cityhall" && placeMons(k).some((m) => stars(m, area()) >= 3));
    let msg, sub;
    if (n === 0) {
      msg = big.length ? `${TOWN_PLACES[big[0]].name}のほうから、あやしい気配がする…` : "この町は、大きな悩みが少ないみたい。";
      sub = "「！」は、この町で大きい悩み。場所をタップして行ってみよう";
    } else if (n < MAX_COLLECT) {
      msg = `悩みを${n}体集めた！`;
      sub = `あと${MAX_COLLECT - n}体まで集められる。準備ができたら戦いに行こう`;
    } else {
      msg = `悩みを${MAX_COLLECT}体集めた！`;
      sub = "さあ、候補者の技で戦いに行こう";
    }
    const noSea = !placeMons("sea").some((m) => stars(m, area()) > 0);
    const seaCover = noSea ? `<div class="sea-cover" aria-hidden="true"></div>` : "";
    return `
    ${topHtml("町を歩く")}
    <div class="map${noSea ? " no-sea" : ""}" id="town-map">${TOWN_ART}${seaCover}${places}<div class="hero" id="hero" style="left:${pct(hx - 4, W)};top:${pct(hy - 6, H)}">${HERO_SVG}</div><span class="map-legend">町のようすはイメージです</span></div>
    <div class="msg"><div class="win"><div class="msg-main">${esc(msg)}</div><div class="small mut" style="margin-top:4px">${esc(sub)}</div></div></div>
    <div class="grow"></div>
    <div class="actions">
      <button type="button" class="btn" data-act="fight"${n ? "" : " disabled"}>${n ? `集めた悩みと戦う（${n}体）` : "悩みを集めると戦えるよ"}</button>
      <button type="button" class="link-btn" data-nav="start">町を変える</button>
    </div>`;
  };
  function walkTo(place) {
    const [x, y, w, h] = TOWN_PLACES[place].box;
    state.heroAt = [x + w / 2, y + h + 4];
    const [W, H] = TOWN_ART_SIZE;
    const hero = $("#hero");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (hero) { hero.style.left = pct(state.heroAt[0] - 4, W); hero.style.top = pct(state.heroAt[1] - 6, H); }
    if (!state.visited.includes(place)) state.visited.push(place);
    state.meet = place;
    setTimeout(() => show(place === "cityhall" ? "cityhall" : "meet"), reduce ? 0 : 480);
  }

  // ---------- ③ 出会う ----------
  SCREENS.meet = () => {
    const a = area();
    const m = placeMons(state.meet)[0];
    const st = stars(m, a);
    const p = TOWN_PLACES[state.meet];
    if (st === 0) {
      return `${topHtml(p.name)}
      <div class="meet-sprite" style="opacity:.35">${spriteHtml(m.sprite)}</div>
      <h1 class="meet-title">ここには、${esc(m.name)}はいなかった</h1>
      <div class="pad mt16"><div class="win"><div class="win-label">データでわかったこと</div><div class="fact-big">${esc(factText(m.id, a))}</div><p class="src">${esc(OD.indicators[m.id]?.source || "")}</p></div></div>
      <div class="grow"></div>
      <div class="actions"><button type="button" class="btn white" data-act="back-walk">ほかの場所へ行く</button></div>`;
    }
    const met = a.metrics[m.id];
    const avg = OD.cityAverage[m.id];
    const max = Math.max(met.value, avg) * 1.15 || 1;
    const got = state.collected.includes(m.id);
    const full = !got && state.collected.length >= MAX_COLLECT;
    const ind = OD.indicators[m.id];
    return `${topHtml(p.name)}
    <div class="meet-sprite">${spriteHtml(m.sprite)}</div>
    <h1 class="meet-title">${esc(m.name)}が現れた！</h1>
    <div class="power">
      <div class="power-row"><span>強さ（${esc(CITY.name)}の中で比べた値）</span><b>${POWER[st]}（5段階で${st}）</b></div>
      <div class="power-bar" role="img" aria-label="強さ 5段階で${st}"><i style="width:${st * 20}%"></i></div>
    </div>
    <div class="pad mt16"><div class="win">
      <div class="win-label">悩み：${esc(m.worry)}</div>
      <div class="fact-big">${esc(factText(m.id, a))}</div>
      <div class="cmp">
        <div class="cmp-row"><span class="lab no-furi">${esc(a.name)}</span><span class="bar"><i style="width:${(met.value / max) * 100}%"></i></span><span class="num">${valueLabel(m.id, met.value)}</span></div>
        <div class="cmp-row city"><span class="lab">${esc(CITY.name)}の平均</span><span class="bar"><i style="width:${(avg / max) * 100}%"></i></span><span class="num">${valueLabel(m.id, avg)}</span></div>
      </div>
      <p class="src">データ：${esc(ind.label)}／${esc(ind.source)}</p>
    </div></div>
    <div class="grow"></div>
    <div class="actions">
      ${got ? `<button type="button" class="btn white" data-act="uncollect" data-mon="${m.id}">集めるのをやめる</button>`
        : `<button type="button" class="btn" data-act="collect" data-mon="${m.id}"${full ? " disabled" : ""}>${full ? `もう${MAX_COLLECT}体集めたよ` : "この悩み、気になる！"}</button>`}
      <button type="button" class="btn white" data-act="back-walk">ほかの場所へ行く</button>
    </div>`;
  };

  SCREENS.cityhall = () => {
    const bosses = placeMons("cityhall");
    return `${topHtml("市役所・駅前")}
    <h1 class="meet-title" style="margin-top:4px">市ぜんたいの悩みが集まっている！</h1>
    <p class="pad center small mut" style="margin:6px 0 0">気になる悩みをタップして集めよう</p>
    <div class="boss-list">${bosses.map((b) => {
      const on = state.collected.includes(b.id);
      return `<button type="button" class="boss" data-act="toggle-boss" data-mon="${b.id}" aria-pressed="${on}">${spriteHtml(b.sprite)}<span style="flex:1;min-width:0"><span class="boss-name" style="display:block">${esc(b.name)}</span><span class="boss-worry" style="display:block">悩み：${esc(b.worry)}</span><span class="boss-fact" style="display:block">${esc(b.fact || "")}</span></span><span class="boss-check">${on ? "✓ 集めた" : "気になる"}</span></button>`;
    }).join("")}</div>
    <div class="grow"></div>
    <div class="actions"><button type="button" class="btn white" data-act="back-walk">町に戻る</button></div>`;
  };

  // ---------- ④ 戦う ----------
  function hitsFor(monId, candId) {
    const list = EL?.answers?.[monId] || [];
    return list.map((x) => ({ ...x, p: PLEDGES[x.pledge] })).filter((x) => x.p && x.p.cand.id === candId)
      .sort((x, y) => (x.relation === "direct" ? 0 : 1) - (y.relation === "direct" ? 0 : 1));
  }
  function wazaHtml(c, hits, chosen) {
    const best = hits[0];
    const fit = best.relation === "direct" ? ["直接関係", c.soft, c.color] : ["少し関係", "#F3F1EC", "#585C74"];
    const eff = best.p.effect
      ? `<div class="waza-eff" style="background:${c.soft}"><b style="color:${c.color}">→</b><span>${esc(best.p.effect)}</span></div>`
      : `<div class="waza-eff unknown"><b>？</b><span>具体的に何をするかは、書かれていない</span></div>`;
    const more = hits.slice(1).map((h) => h.p.plain);
    const on = picked(chosen).includes(c.id);
    return `<div class="waza" role="button" tabindex="0" data-act="choose" data-cand="${c.id}" aria-pressed="${on}">
      <span class="waza-check">✓ 選んだ</span>
      <div class="waza-head"><span class="avatar no-furi" style="background:${c.color}">${esc(c.initial)}</span><span class="waza-who">${esc(c.short)}さんの技</span><span class="chip" style="background:${fit[1]};color:${fit[2]}">${fit[0]}</span></div>
      <div class="waza-move">${esc(best.p.plain)}</div>
      ${eff}
      ${more.length ? `<div class="waza-more">ほかにも：${more.map(esc).join("／")}</div>` : ""}
      <div class="waza-src">情報のもと：${esc([...new Set(hits.map((h) => EL.sources[h.p.src]?.kind || "資料"))].join("・"))}</div>
      <details class="why" data-stop><summary>くわしく・出典を見る</summary>${hits.map((h) => `<p>選挙公報：「${esc(h.p.title)}」<br>出典：${srcLink(h.p.src)}</p>`).join("")}</details>
    </div>`;
  }
  const noneHtml = (c) => `<div class="waza-none"><span class="avatar no-furi" style="background:${c.color}">${esc(c.initial)}</span><div><div style="font-weight:900">${esc(c.short)}さん</div><div class="small mut">公報に関係する記述が見つからなかった</div></div></div>`;
  /** 悩みのくわしい中身（町の数字と市の平均、出典）。バトル中にも見返せる */
  function worryDetailHtml(m) {
    const a = area();
    if (m.kind === "area" && a && a.metrics[m.id]) {
      const met = a.metrics[m.id];
      const avg = OD.cityAverage[m.id];
      const max = Math.max(met.value, avg) * 1.15 || 1;
      const ind = OD.indicators[m.id];
      return `<p class="foe-fact">${esc(factText(m.id, a))}</p>
        <details class="foe-more"><summary>悩みのくわしい中身を見る</summary>
        <div class="cmp">
          <div class="cmp-row"><span class="lab no-furi">${esc(a.name)}</span><span class="bar"><i style="width:${(met.value / max) * 100}%"></i></span><span class="num">${valueLabel(m.id, met.value)}</span></div>
          <div class="cmp-row city"><span class="lab">${esc(CITY.name)}の平均</span><span class="bar"><i style="width:${(avg / max) * 100}%"></i></span><span class="num">${valueLabel(m.id, avg)}</span></div>
        </div>
        <p class="small" style="margin:6px 0 0">この町での強さ：${POWER[stars(m, a)]}（5段階で${stars(m, a)}）。全国共通の危険度ではなく、${esc(CITY.name)}の町の中で何番目くらいに困っているかで決まります（上位20%ごとに1段階）。</p>
        <p class="src">データ：${esc(ind.label)}／${esc(ind.source)}</p></details>`;
    }
    return m.fact ? `<p class="foe-fact">${esc(m.fact)}</p>` : "";
  }
  function foeHtml(m, i, n) {
    return `<div class="foe"><div class="foe-pic">${spriteHtml(m.sprite)}</div><div style="min-width:0"><div class="foe-vs">バトル ${i + 1} / ${n}</div><h2 class="foe-name">${esc(m.name)}</h2><div class="foe-worry">悩み：${esc(m.worry)}</div></div></div>
    <div class="foe-detail">${worryDetailHtml(m)}</div>`;
  }
  SCREENS.battle = () => {
    const mons = collectedMons();
    const i = Math.min(state.battleIndex, mons.length - 1);
    const m = mons[i];
    const nextLabel = i === mons.length - 1 ? "結果を見る" : "次のバトルへ";
    if (!EL) {
      return `${foeHtml(m, i, mons.length)}
      <div class="pad mt16"><div class="win"><div style="font-weight:900">${esc(CITY.name)}の選挙データは、まだ入っていません</div><p class="small mut" style="margin:6px 0 0">${CITY.electionNote ? esc(CITY.electionNote.text) : "候補者の公約をファイルに入れると、ここに「技」が出ます。授業で使うときは、次の選挙の公約を入れてみてください。"}</p>${CITY.electionNote ? `<p class="src">出典：${[CITY.electionNote, ...(CITY.electionNote.more || [])].map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("<br>")}</p>` : ""}</div></div>
      <div class="grow"></div><div class="actions"><button type="button" class="btn" data-act="next-battle" data-choice="nodata">${nextLabel}</button></div>`;
    }
    const cands = EL.candidates;
    const hits = Object.fromEntries(cands.map((c) => [c.id, hitsFor(m.id, c.id)]));
    const any = cands.filter((c) => hits[c.id].length);
    const chosen = state.battles[m.id];
    if (!any.length) {
      return `${foeHtml(m, i, mons.length)}
      <div class="q">どの技が効くと思う？</div>
      <div class="wazas">${cands.map(noneHtml).join("")}</div>
      <div class="blank"><div class="blank-title">だれも倒せない！（公約の空白）</div><p style="margin:6px 0 0;line-height:1.65">${m.kind === "area" ? "この町の悩みなのに" : "市ぜんたいの悩みなのに"}、${cands.length}人の選挙公報には、関係する記述が見つかりませんでした。</p><p class="tiny" style="margin:6px 0 0">「公約の空白」は、今回の選挙公報に書かれていなかった、という意味です。候補者がこの悩みについて何も考えていない、という意味ではありません。</p></div>
      <div class="pad mt16"><div class="win"><div class="win-label">考えてみよう</div><div style="font-weight:700;margin-top:2px">あなたが市長なら、「${esc(m.worry)}」をどうする？</div></div></div>
      <div class="grow"></div><div class="actions"><button type="button" class="btn" data-act="next-battle" data-choice="blank">${nextLabel}</button></div>`;
    }
    return `${foeHtml(m, i, mons.length)}
    <div class="q">${cands.length > 2 ? "どの技が効くと思う？（いくつ選んでもいい）" : "どっちの技が効くと思う？"}</div>
    <p class="pad small mut" style="margin:4px 0 0">正解はありません。あなたが「これなら悩みが軽くなりそう」と思う技を選ぼう。札の「直接関係」は、倒せるという意味ではなく、悩みに関係する内容が書いてあるという意味です。</p>
    <div class="wazas">${cands.map((c) => (hits[c.id].length ? wazaHtml(c, hits[c.id], chosen) : noneHtml(c))).join("")}</div>
    <p class="pad tiny mt12">「直接関係」「少し関係」は、悩みと公約が<b>どれくらい関係しているか</b>の目安です。AIが選挙公報を読んで分けました${EL.humanCheck ? (EL.humanCheck.checked.length >= Object.keys(EL.answers).length * EL.candidates.length ? "（下書き。この選挙の分類は、すべて最後に人が決めました）" : `（下書き。重点${EL.humanCheck.checked.length}件は、最後に人が決めました）`) : ""}。公約の効果や、実現できるかどうかを評価したものではありません。原文も見て、効くかどうかは自分で考えてください。<br>技のやさしい言葉は、AIが選挙公報を読みやすく言いかえた下書きです。意味がずれていることもあるので、「くわしく・出典を見る」で原文もあわせて見てください。${EL.infoNote ? `<br>${esc(EL.infoNote)}` : ""}</p>
    <div class="grow"></div>
    <div class="actions">
      <button type="button" class="btn" data-act="next-battle"${picked(chosen).length || chosen === "none" ? "" : " disabled"}>決定</button>
      <button type="button" class="link-btn" data-act="choose" data-cand="none">${chosen === "none" ? "✓ " : ""}どれも効かないと思う</button>
    </div>`;
  };

  // ---------- ⑤ 結果 ----------
  /** 選んだ候補者のid（何人でも選べる）。古い保存の "both" は全員として読む */
  function picked(v) {
    const ids = (EL?.candidates || []).map((c) => c.id);
    if (Array.isArray(v)) return v.filter((x) => ids.includes(x));
    if (v === "both") return ids;
    return ids.includes(v) ? [v] : [];
  }
  function tally() {
    const score = Object.fromEntries((EL?.candidates || []).map((c) => [c.id, 0]));
    for (const m of collectedMons()) for (const id of picked(state.battles[m.id])) score[id]++;
    return score;
  }
  const ASK = {
    issue_bus: "バスを使いやすくするために、何をしますか？",
    issue_tsunami: "津波から町の人をどう守りますか？",
    issue_school: "子どもの通学を安全で楽にするために、何をしますか？",
    issue_medical: "近くで病院にかかれるようにするために、何をしますか？",
    issue_childcare: "保育所の送り迎えを楽にするために、何をしますか？",
    issue_shelter: "避難所まで安全ににげられるようにするために、何をしますか？",
    issue_traffic: "通学路で子どもが事故にあわないようにするために、何をしますか？",
  };
  function questionFor(m) {
    const a = area();
    if (m.kind === "area") return `${a.name}では、${factText(m.id, a)}${ASK[m.id] || "どうしますか？"}`;
    return `「${m.worry}」について、具体的に何をしますか？`;
  }
  SCREENS.result = () => {
    const mons = collectedMons();
    const score = tally();
    const cands = EL?.candidates || [];
    const best = Math.max(0, ...Object.values(score));
    const tops = cands.filter((c) => score[c.id] === best && best > 0);
    let leader;
    if (!EL) leader = `<div class="leader tie"><div><div class="leader-name" style="font-size:20px">集めた悩みは${mons.length}体</div><div class="small mut">選挙データを入れると、近い候補者がわかります</div></div></div>`;
    else if (tops.length === 1) leader = `<div class="leader" style="background:${tops[0].color}"><span class="avatar no-furi" style="color:${tops[0].color}">${esc(tops[0].initial)}</span><div><div class="leader-name">${esc(tops[0].name)}さん</div><div class="small">${mons.length}体のうち${best}体で、この人の技を選んだ</div></div></div>`;
    else if (tops.length > 1) leader = `<div class="leader tie"><div><div class="leader-name" style="font-size:22px">${tops.map((c) => esc(c.short) + "さん").join("と")}</div><div class="small mut">どちらも${best}体ずつ技を選んだ</div></div></div>`;
    else {
      const nNone = mons.filter((m) => state.battles[m.id] === "none").length;
      const nBlank = mons.filter((m) => state.battles[m.id] === "blank").length;
      let head, sub;
      if (nNone && nBlank) { head = "技を選ばなかった悩みと、公約が見つからなかった悩みがあった"; sub = `関係する公約があったのに選ばなかった悩みが${nNone}体、選挙公報に関係する記述が見つからなかった悩みが${nBlank}体。どちらも候補者に聞いてみよう`; }
      else if (nNone) { head = "今回は、どの技も選ばなかった"; sub = "関係する公約はあったけれど、十分ではないと考えたのかも。足りないと思った点を、候補者に聞いてみよう"; }
      else if (nBlank) { head = "集めた悩みには、関係する公約が見つからなかった"; sub = "どの候補者の選挙公報にも、関係する記述が見つからない悩みでした。候補者に聞いてみよう"; }
      else { head = "まだ技を選んでいない"; sub = "戦いにもどって、技を選んでみよう"; }
      leader = `<div class="leader tie"><div><div class="leader-name" style="font-size:20px">${head}</div><div class="small mut">${sub}</div></div></div>`;
    }
    const blanks = mons.filter((m) => state.battles[m.id] === "blank");
    const rows = mons.map((m) => {
      const ch = state.battles[m.id];
      const ps = picked(ch).map((id) => cands.find((x) => x.id === id));
      let chip;
      if (ps.length === 1) chip = `<span class="chip" style="background:${ps[0].soft};color:${ps[0].color}">${esc(ps[0].short)}さんの技</span>`;
      else if (ps.length > 1) chip = `<span class="chip" style="background:#F3F1EC;color:#22253A">${ps.length === cands.length ? `${cands.length}人とも` : ps.map((c) => esc(c.short)).join("・")}の技</span>`;
      else if (ch === "blank") chip = `<span class="chip" style="background:var(--ds);color:var(--danger)">だれも倒せない</span>`;
      else if (ch === "none") chip = `<span class="chip" style="background:#F3F1EC;color:#585C74">どれも効かないと思った</span>`;
      else chip = `<span class="chip" style="background:#F3F1EC;color:#585C74">—</span>`;
      return `<div class="record">${spriteHtml(m.sprite)}<span class="record-name">${esc(m.worry)}</span>${chip}</div>`;
    }).join("");
    return `
    <div class="center" style="padding:24px 18px 0"><div style="font-family:var(--pixel);font-size:16px;color:var(--mut)">冒険クリア！</div>
      <h1 style="font-size:19px;margin-top:8px">${EL && tops.length ? "あなたがいちばん多く技を選んだのは" : "冒険のまとめ"}</h1></div>
    ${leader}
    <div class="pad mt20 small" style="font-weight:900;color:var(--mut);margin-bottom:6px">あなたの冒険の記録</div>
    <div class="records">${rows}</div>
    ${blanks.length ? `<div class="pad mt12"><div class="win" style="border-color:var(--danger)"><b style="color:var(--danger)">${blanks.length}体は、だれも倒せなかった（公約の空白）</b><div class="small" style="margin-top:2px">選挙公報に関係する記述が見つからなかった悩みです。次の選挙で、候補者に聞いてみよう。</div></div></div>` : ""}
    ${askHtml(mons)}
    <p class="pad tiny mt12">これは候補者の良し悪しや「正しい候補者」を決めるものではありません。あなたが選んだ技の記録です。</p>
    <div class="grow"></div>
    <div class="actions">
      ${EL ? `<button type="button" class="btn" data-nav="compare">${EL.candidates.length}人の公約を並べて見る</button>` : ""}
      ${typeof SURVEY_URL === "string" && SURVEY_URL ? `<a class="btn white" href="${esc(SURVEY_URL)}" target="_blank" rel="noopener">アンケートに答える（1分）</a>` : ""}
      <button type="button" class="btn white" data-act="share">結果をシェア</button>
      <button type="button" class="link-btn" data-act="restart">もう一度、町を歩く</button>
    </div>`;
  };

  function askHtml(mons) {
    const pick = mons.filter((m) => ["blank", "none"].includes(state.battles[m.id]));
    const list = (pick.length ? pick : mons.slice(0, 1)).slice(0, 2);
    if (!list.length) return "";
    return `<div class="pad mt16"><div class="ask"><div class="ask-label">次の選挙で、候補者に聞いてみよう</div>
      ${list.map((m) => `<div class="ask-item">${spriteHtml(m.sprite)}<p class="ask-q">${esc(questionFor(m))}</p><button type="button" class="ask-copy" data-act="copy-q" data-mon="${m.id}">コピー</button></div>`).join("")}
      <p class="small" style="margin:8px 0 0">選挙の前の演説会や、候補者のSNS・ホームページの「質問」から送れます。公約に書いてもらえれば、次は倒せるかもしれません。</p></div></div>`;
  }

  // ---------- ⑥ 答え合わせ（と、公約の空白） ----------
  const GAP_RULES = {
    issue_bus: [(x) => x.metrics.issue_bus.value < 0.5, "人が、歩いて行ける所にバスが来ない町に住んでいる"],
    issue_school: [(x) => x.metrics.issue_school.value >= 1500, "人が、小学校まで1.5km以上（歩いて約25分以上）の町に住んでいる"],
    issue_medical: [(x) => x.metrics.issue_medical.value >= 2000, "人が、病院・診療所まで2km以上の町に住んでいる"],
    issue_childcare: [(x) => x.metrics.issue_childcare.value >= 2000, "人が、保育所まで2km以上の町に住んでいる"],
    issue_shelter: [(x) => x.metrics.issue_shelter.value >= 1000, "人が、避難所まで1km以上の町に住んでいる"],
    issue_traffic: [(x) => x.metrics.issue_traffic && x.metrics.issue_traffic.value >= 10, "人が、町のまわりで子ども・若者の歩行中・自転車の事故が10件以上（3年間）あった町に住んでいる"],
    issue_tsunami: [(x) => x.flood && x.flood.floodShare >= 0.5, "人が、町の半分以上が津波で浸水する想定の町に住んでいる"],
  };
  function cityGaps() {
    return MONS.filter((m) => m.kind === "area" && !(EL.answers[m.id] || []).length && GAP_RULES[m.id]).map((m) => {
      const [f, txt] = GAP_RULES[m.id];
      const hit = AREAS.filter(f);
      return { m, pop: hit.reduce((s, x) => s + x.population, 0), areas: hit.length, txt };
    }).filter((g) => g.pop > 0);
  }
  // ==================== 2人の公約を並べて見る → 自分なら？ ====================
  function worriesOf(pledgeId) {
    return Object.entries(EL.answers || {}).filter(([, list]) => list.some((x) => x.pledge === pledgeId)).map(([mid]) => MON_BY_ID[mid]).filter(Boolean);
  }
  SCREENS.compare = () => {
    const mine = new Set(state.collected);
    const col = (c) => `<div class="cmp-col">
      <div class="cmp-head" style="background:${c.color}"><span class="avatar no-furi" style="color:${c.color};background:#fff">${esc(c.initial)}</span><div><div style="font-weight:900;font-size:17px">${esc(c.name)}さん</div><div class="tiny" style="color:#fff;opacity:.9">${esc(c.profile || "")}</div></div></div>
      ${c.pledges.map((p) => {
        const ws = worriesOf(p.id);
        const hit = ws.some((m) => mine.has(m.id));
        return `<div class="cmp-p${hit ? " hit" : ""}" style="${hit ? `border-color:${c.color};background:${c.soft}` : ""}">
          <div style="font-weight:900;line-height:1.5">${esc(p.plain)}</div>
          <div class="small" style="margin-top:2px;color:${p.effect ? "var(--ink)" : "var(--mut)"}">${p.effect ? "→ " + esc(p.effect) : "？ 具体的に何をするかは書かれていない"}</div>
          ${ws.length ? `<div class="cmp-tags">${ws.map((m) => `<span class="cmp-tag${mine.has(m.id) ? " mine" : ""}">${spriteHtml(m.sprite)}${esc(m.worry)}</span>`).join("")}</div>` : ""}
          <div class="tiny mut" style="margin-top:4px">情報のもと：${esc(EL.sources[p.src]?.kind || "")}</div>
        </div>`;
      }).join("")}
    </div>`;
    const opts = [...EL.candidates.map((c) => [c.id, `${c.short}さん`, c.color]), ["undecided", "まだ決められない", "#585C74"]];
    return `
    <div style="padding:22px 18px 0"><div class="kicker">${esc(EL.title)}</div><h1 class="title" style="margin-top:4px">${EL.candidates.length}人の公約を<br>並べて見よう</h1>
      <p class="small mut" style="margin:6px 0 0">色がついているのは、あなたが集めた悩みに関係する公約です。</p></div>
    <div class="pad mt12"><div class="cmp-grid${EL.candidates.length > 2 ? " many" : ""}">${EL.candidates.map(col).join("")}</div></div>
    ${(() => { const none = collectedMons().filter((m) => !(EL.answers[m.id] || []).length); return none.length ? `<div class="pad mt12"><div class="win small" style="border-color:var(--danger)"><b style="color:var(--danger)">${EL.candidates.length > 2 ? "だれの" : "どちらの"}公約にもない、あなたの悩み：</b>${none.map((m) => esc(m.worry)).join("、")}</div></div>` : ""; })()}
    ${EL.infoNote ? `<p class="pad tiny mut mt8">${esc(EL.infoNote)}</p>` : ""}
    <div class="pad mt16"><div class="win" style="background:var(--ys)"><div style="font-weight:900;font-size:17px">あなたなら、だれに投票したい？</div>
      <p class="small" style="margin:4px 0 10px">正解はありません。だれにも送られず、このスマホの中だけに残ります。</p>
      <div class="vote-opts">${opts.map(([id, label, color]) => `<button type="button" class="vote-opt" data-act="vote" data-cand="${id}" aria-pressed="${state.vote === id}" style="--c:${color}">${esc(label)}</button>`).join("")}</div>
    </div></div>
    <div class="grow"></div>
    <div class="actions">
      <button type="button" class="btn" data-nav="answer"${state.vote ? "" : " disabled"}>${state.vote ? "実際の選挙結果を見る" : "えらぶと実際の選挙結果に進めるよ"}</button>
      <button type="button" class="link-btn" data-nav="result">結果に戻る</button>
    </div>`;
  };
  SCREENS.answer = () => {
    const cands = [...EL.candidates].sort((a, b) => b.votes - a.votes);
    const maxV = cands[0].votes;
    const t = EL.turnoutByAge;
    const young = t ? t.rows.find((r) => r[0].startsWith("20")) : null;
    const gaps = cityGaps();
    return `
    <div style="padding:22px 18px 0"><div class="kicker">実際の選挙結果</div><h1 class="title" style="margin-top:4px">実際の選挙は<br>どうなった？</h1><div class="small mut" style="margin-top:4px">${esc(EL.date)} ${esc(EL.title.replace(/^\d+年\s*/, ""))}</div></div>
    ${state.vote ? `<div class="pad mt12"><div class="win small">あなたが選んだのは <b>${state.vote === "undecided" ? "まだ決められない" : esc(EL.candidates.find((c) => c.id === state.vote)?.short || "") + "さん"}</b>。あなたの選択に正解・不正解はありません。実際の結果は、こうでした。</div></div>` : ""}
    <div class="pad mt16"><div class="win votes">${cands.map((c) => `<div class="vote"><span>${esc(c.short)}${c.elected ? " 当選" : ""}</span><div class="vote-bar" style="width:${(c.votes / maxV) * 100}%;background:${c.color}">${c.votes / maxV < 0.25 ? `<span class="vote-out">${fmt(c.votes)}票</span>` : `${fmt(c.votes)}票`}</div></div>`).join("")}</div></div>
    <div class="pad mt12 two">
      <div class="win"><div class="num-big">${EL.turnout.toFixed(1)}<small>%</small></div><div class="small mut">投票した人<br>（10人に${Math.round(EL.turnout / 10)}人）</div></div>
      ${young ? `<div class="win"><div class="num-big" style="color:var(--danger)">${young[1].toFixed(1)}<small>%</small></div><div class="small mut">${esc(young[0])}の投票率<br>（${esc(t.election)}）</div></div>` : ""}
    </div>
    ${t ? `<div class="pad mt12"><div class="win"><div class="win-label">年代別の投票率（${esc(t.election)}）</div><div class="age-bars">${t.rows.map((r) => `<div class="age${r === young ? " hl" : ""}"><span>${esc(r[0])}</span><span class="bar"><i style="width:${r[1]}%"></i></span><span>${r[1].toFixed(1)}%</span></div>`).join("")}</div><p class="src">出典：${srcLink(t.src)}</p></div></div>` : ""}
    ${gaps.length ? `<div class="pad mt12"><div class="win" style="border-color:var(--danger)"><div class="win-label" style="color:var(--danger)">公約の空白：選挙公報に関係する記述が見つからなかった悩み（${esc(CITY.name)}ぜんたい）</div>
      ${gaps.map((g) => `<div class="gap-item">${spriteHtml(g.m.sprite)}<div><div style="font-weight:900">${esc(g.m.worry)}</div><div class="small"><span class="gap-num">${fmt(g.pop)}</span>${esc(g.txt)}（${g.areas}町）</div></div></div>`).join("")}
      <p class="tiny" style="margin:6px 0 0">人数は、条件に合う町（町丁目）に住む人の合計です（国勢調査2020）。距離は町の中心からの直線で、実際の通学路や通う学校とはちがいます。事故は町の中心から500m以内で数えたもので、通学路で起きたとは限りません。</p><p class="small" style="margin:6px 0 0">なぜ、データで見える悩みが選挙公報に載っていなかったのでしょう。公報の紙面の広さ、政策の優先順位、市の役割など、いろいろな理由を考えてみよう。</p></div></div>` : ""}
    ${EL.afterward ? `<div class="pad mt12"><div class="win"><div class="win-label">選挙の後、どうなった？</div><div style="margin-top:4px;line-height:1.7">${esc(EL.afterward.text)}</div><p class="src">出典：${[].concat(EL.afterward.src).map(srcLink).join("、")}</p></div></div>` : ""}
    <p class="punch">次の選挙では、あなたも公約を読んで、自分で技を選べる。</p>
    <div class="grow"></div>
    <div class="actions">
      ${EL.nextElection ? `<a class="btn" href="${esc(EL.nextElection.url)}" target="_blank" rel="noopener">次の選挙の日をチェック</a>` : ""}
      <button type="button" class="btn white" data-nav="data">${esc(CITY.name)}ぜんたいのデータを見る</button>
      <button type="button" class="link-btn" data-act="restart">もう一度、町を歩く</button>
    </div>`;
  };

  // ---------- データ（地図・ダウンロード） ----------
  SCREENS.data = () => {
    const inds = Object.entries(OD.indicators);
    return `
    <div style="padding:20px 16px 0"><div class="kicker">${esc(CITY.name)}ぜんたい</div><h1 class="title">データで見る町の悩み</h1>
      <p class="small mut" style="margin:6px 0 0">${fmt(AREAS.length)}の町（町丁目）を、悩みが大きいほど濃い色でぬっています。町をタップすると、その町で冒険できます。</p></div>
    <div class="pad mt12"><label class="small" for="ind-sel" style="font-weight:900">どの悩みを見る？</label>
      <select id="ind-sel" class="data-select">${inds.map(([k]) => `<option value="${k}">${esc(MON_BY_ID[k]?.worry || k)}</option>`).join("")}</select>
      <div id="data-map" class="leaf mt8"></div>
      <div class="legend" id="legend"></div>
      <p class="src" id="ind-src"></p>
      ${CITY.dataNote ? `<div class="win small mt8" style="background:var(--ys)"><b>データの空白：</b>${esc(CITY.dataNote)}</div>` : ""}
    </div>
    <div class="pad mt16"><div class="win small"><div class="win-label">いつの情報？</div>
      <ul class="when">
        ${EL ? `<li><b>選挙</b>${esc(EL.title)}（${esc(EL.date)}）。公約・得票${EL.turnoutByAge ? "・年代別投票率" : ""}はこの選挙のもの</li>` : `<li><b>選挙</b>${esc(CITY.electionNote ? "公約は使っていません（候補者全員の公約がそろわないため）" : "なし")}</li>`}
        <li><b>町の人口・年齢</b>国勢調査2020</li>
        ${inds.map(([k, v]) => `<li><b>${esc(MON_BY_ID[k]?.worry || k)}</b>${esc(String(v.source || "").includes("GTFS") ? "バスの時刻表（" + (OD.generatedAt || "").slice(0, 7).replace("-", "年") + "月に取得）" : v.source)}</li>`).join("")}
      </ul>
      <p class="mut" style="margin:6px 0 0">古いデータもあります。たとえば避難所の全国データは2012年が最新です。どのデータも、提供元のデータを加工して作成しています。</p></div></div>
    <div class="pad mt16"><div class="win"><div class="win-label">オープンデータとしてダウンロード（CC BY 4.0。一部の列は元データの条件で非商用）</div>
      <ul class="dl">
        <li><a href="opendata/${CITY.code}_areas.csv" download>町ごとの悩み指標（CSV）<small>町丁目 × バス便数・津波・学校/病院/保育所/避難所までの距離・通学路の事故・人口</small></a></li>
        ${EL ? `<li><a href="opendata/${EL.id}_pledges.csv" download>悩み × 公約の対応表（CSV）<small>${esc(EL.title)}：どの公約がどの悩みにこたえているか</small></a></li>` : ""}
        <li><a href="https://github.com/soichirokii/senkyonochikara/tree/main/opendata" target="_blank" rel="noopener">データの説明・作り方<small>出典・計算方法・ライセンス</small></a></li>
      </ul></div></div>
    <div class="actions"><button type="button" class="btn white" data-nav="${state.areaId ? "walk" : "start"}">戻る</button></div>`;
  };
  AFTER.data = () => initDataMap();

  SCREENS.about = () => `
    <div style="padding:20px 16px 0"><div class="kicker">先生・大人の方へ</div><h1 class="title">このアプリについて</h1></div>
    <div class="pad mt12"><div class="win" style="line-height:1.8">
      <p style="margin:0"><b>ねらい</b>：公約や候補者のまとめは、難しい言葉の羅列になりがちです。このアプリは逆に、<b>自分の町の困りごとから、候補者が何を言っているかを知る</b>ための教材です。中高生が1人で、約5分で最後まで遊べます。</p>
      <p><b>データ</b>：悩みの強さは、国勢調査・国土数値情報・バスの時刻表（GTFS）など、全国共通のオープンデータから町丁目ごとに計算しています。だから、ほかの市町村でも同じ方法で作れます。</p>
      <p><b>公約</b>：${esc(EL ? EL.title : "過去の選挙")}の選挙公報をもとに、AIが読みやすい言葉に言いかえています（下書き。意味がずれることもあるので、原文も表示しています）。中身がわからないものは「？」と表示します。どの候補者も同じ形で扱い、「正しい候補者」は決めません。</p>
      <p style="margin-bottom:0"><b>授業で使うには</b>：次の選挙の候補者の公約を、決まった形のファイルに入れると、その選挙で遊べます。作り方は <a href="https://github.com/soichirokii/senkyonochikara" target="_blank" rel="noopener">GitHub</a> にあります。</p>
      <p style="margin-bottom:0"><a href="teacher.html" target="_blank" rel="noopener"><b>授業の進め方（50分）とワークシート</b></a></p>
    </div></div>
    <div class="pad mt12"><div class="win"><div class="win-label">使っているデータ</div><ul class="sources">${sourcesList().map((s) => `<li>${s}</li>`).join("")}</ul></div></div>
    <div class="actions"><button type="button" class="btn" data-nav="${state.areaId ? "walk" : "start"}">戻る</button><button type="button" class="link-btn" data-act="reset">記録を消す</button></div>`;
  function sourcesList() {
    const items = Object.values(OD.indicators).map((i) => esc(i.source));
    items.push(esc(OD.areaSource), "年齢別人口：e-Stat 国勢調査2020 小地域集計（年齢5歳階級）");
    if (EL) Object.keys(EL.sources).forEach((k) => items.push(srcLink(k)));
    return [...new Set(items)];
  }

  // ==================== 地図 ====================
  let geoCache = null;
  async function loadGeo() {
    if (geoCache) return geoCache;
    geoCache = await (await fetch(`cities/${CITY.code}/areas.geojson`)).json();
    return geoCache;
  }
  function baseMap(el) {
    const c = AREAS[0]?.center || [35.68, 139.76];
    const map = L.map(el, { zoomControl: true, minZoom: 9, maxZoom: 17 }).setView(c, 12);
    L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png", {
      attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院</a>', maxZoom: 18,
    }).addTo(map);
    return map;
  }
  const RAMP = ["#FFF1C7", "#FFD36B", "#F7A33C", "#E86A3A", "#C8324F"];
  let pickMap = null;
  async function openPickMap() {
    $("#pickmap").hidden = false;
    if (!pickMap) {
      pickMap = baseMap($("#pick-map"));
      const geo = await loadGeo();
      const layer = L.geoJSON(geo, {
        style: () => ({ color: "#22253A", weight: 1, fillColor: "#FFC93C", fillOpacity: 0.15 }),
        onEachFeature: (f, l) => {
          l.on("click", () => selectArea(f.properties.id));
          l.on("mouseover", () => l.setStyle({ fillOpacity: 0.45 }));
          l.on("mouseout", () => l.setStyle({ fillOpacity: 0.15 }));
          l.bindTooltip(AREA_BY_ID[f.properties.id]?.name || "", { sticky: true, direction: "top" });
        },
      }).addTo(pickMap);
      pickMap.fitBounds(layer.getBounds(), { padding: [10, 10] });
    }
    setTimeout(() => pickMap.invalidateSize(), 50);
  }
  function closePickMap() { $("#pickmap").hidden = true; }
  async function initDataMap() {
    const el = $("#data-map");
    if (!el) return;
    const map = baseMap(el);
    const geo = await loadGeo();
    let ind = $("#ind-sel").value;
    const style = (f) => {
      const met = AREA_BY_ID[f.properties.id]?.metrics[ind];
      const s = (ind === "issue_tsunami" || ind === "issue_traffic") && !(met?.value > 0) ? 0 : met?.stars || 0;
      return { color: "#22253A", weight: 0.5, fillColor: s ? RAMP[s - 1] : "#EEEEEE", fillOpacity: 0.8 };
    };
    const layer = L.geoJSON(geo, {
      style,
      onEachFeature: (f, l) => {
        l.on("click", (e) => {
          const x = AREA_BY_ID[f.properties.id];
          if (!x) return;
          L.popup().setLatLng(e.latlng).setContent(`<b>${esc(x.name)}</b><br>${esc(valueLabel(ind, x.metrics[ind].value))}<br><button type="button" data-area="${x.id}" style="margin-top:6px;min-height:36px;border-radius:8px;border:2px solid #22253A;background:#FFC93C;font-weight:900;padding:0 10px">この町で冒険する</button>`).openOn(map);
        });
      },
    }).addTo(map);
    map.fitBounds(layer.getBounds(), { padding: [10, 10] });
    const paint = () => {
      layer.setStyle(style);
      $("#legend").innerHTML = `悩みが小さい ${RAMP.map((c) => `<i style="background:${c}"></i>`).join("")} 大きい　<i style="background:#EEEEEE"></i> 該当なし`;
      $("#ind-src").textContent = `データ：${OD.indicators[ind].label}／${OD.indicators[ind].source}`;
    };
    $("#ind-sel").addEventListener("change", (e) => { ind = e.target.value; paint(); });
    paint();
  }

  // ==================== 操作 ====================
  let toastTimer = null;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 2400);
  }
  async function share() {
    const score = tally();
    const best = Math.max(0, ...Object.values(score));
    const top = (EL?.candidates || []).filter((c) => score[c.id] === best && best > 0);
    const blanks = collectedMons().filter((m) => state.battles[m.id] === "blank").length;
    const text = `せんきょのちから：${area()?.name || CITY.name}で悩みモンスター${state.collected.length}体と戦ったよ。${top.length === 1 ? `いちばん多く技を選んだのは${top[0].name}さん。` : ""}${blanks ? `だれも倒せない悩みが${blanks}体あった。` : ""}`;
    const url = location.origin + location.pathname + `?city=${CITY.code}`;
    try {
      if (navigator.share) await navigator.share({ title: "せんきょのちから", text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); toast("結果をコピーしました"); }
    } catch { /* キャンセル */ }
  }
  function applyFuri() {
    document.body.classList.toggle("furi-off", !state.furi);
    $("#furi-toggle").setAttribute("aria-pressed", String(state.furi));
  }

  function bind() {
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-stop]")) return; // 「くわしく」を開いても、技を選んだことにしない
      const nav = e.target.closest("[data-nav]");
      if (nav) {
        const to = nav.dataset.nav;
        if (!SCREENS[to]) return;
        if (["walk", "battle", "result", "answer"].includes(to) && !area()) return show("start");
        if (to === "answer" && !EL) return show("result");
        return show(to);
      }
      const ar = e.target.closest("[data-area]");
      if (ar) return selectArea(ar.dataset.area);
      const pl = e.target.closest(".place[data-place]");
      if (pl) return walkTo(pl.dataset.place);
      const act = e.target.closest("[data-act]");
      if (!act) return;
      const id = act.dataset.mon;
      switch (act.dataset.act) {
        case "collect":
          if (state.collected.length < MAX_COLLECT && !state.collected.includes(id)) state.collected.push(id);
          toast("悩みを集めた！");
          return show("walk");
        case "uncollect":
          state.collected = state.collected.filter((x) => x !== id);
          delete state.battles[id];
          return show("walk");
        case "toggle-boss":
          if (state.collected.includes(id)) { state.collected = state.collected.filter((x) => x !== id); delete state.battles[id]; }
          else if (state.collected.length < MAX_COLLECT) state.collected.push(id);
          else toast(`もう${MAX_COLLECT}体集めたよ`);
          return show("cityhall", { keepScroll: true, focus: false });
        case "back-walk": return show("walk");
        case "fight": state.battleIndex = 0; return show("battle");
        case "choose": {
          const m = collectedMons()[state.battleIndex];
          const v = act.dataset.cand;
          if (v === "none") { if (state.battles[m.id] === "none") delete state.battles[m.id]; else state.battles[m.id] = "none"; }
          else {
            const cur = picked(state.battles[m.id]);
            const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
            if (next.length) state.battles[m.id] = next; else delete state.battles[m.id];
          }
          return show("battle", { keepScroll: true, focus: false });
        }
        case "next-battle": {
          const mons = collectedMons();
          const m = mons[state.battleIndex];
          if (act.dataset.choice) state.battles[m.id] = act.dataset.choice;
          if (state.battleIndex < mons.length - 1) { state.battleIndex++; return show("battle"); }
          return show("result");
        }
        case "vote": state.vote = act.dataset.cand; return show("compare", { keepScroll: true, focus: false });
        case "share": return share();
        case "copy-q": {
          const m = MON_BY_ID[id];
          const text = questionFor(m);
          (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast("質問をコピーしました"), () => toast(text));
          return;
        }
        case "restart":
          Object.assign(state, { collected: [], visited: [], battles: {}, battleIndex: 0, heroAt: null, vote: null });
          return show("walk");
        case "reset":
          try { localStorage.removeItem(STORE_KEY); } catch { /* */ }
          Object.assign(state, { areaId: null, collected: [], visited: [], battles: {}, battleIndex: 0, heroAt: null, vote: null });
          toast("記録を消しました");
          return show("start");
      }
    });
    document.addEventListener("keydown", (e) => {
      const w = e.target.closest && e.target.closest(".waza[data-act]");
      if (w && e.target === w && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); w.click(); }
      if (e.key === "Escape" && !$("#pickmap").hidden) closePickMap();
    });
    $("#pickmap-close").addEventListener("click", closePickMap);
    $("#furi-toggle").addEventListener("click", () => { state.furi = !state.furi; save(); applyFuri(); });
  }

  // ==================== はじめる ====================
  async function init() {
    try {
      await loadScript(`cities/${CITY.code}/opendata.js`);
      if (CITY.election) await loadScript(`elections/${CITY.election}.js`);
    } catch (err) {
      app().innerHTML = `<p class="loading">データを読みこめませんでした（${esc(err.message)}）</p>`;
      return;
    }
    OD = OPEN_DATA;
    AREAS = OD.areas;
    AREA_BY_ID = Object.fromEntries(AREAS.map((x) => [x.id, x]));
    EL = typeof ELECTION !== "undefined" && ELECTION.cityCode === CITY.code ? ELECTION : null;
    // データが足りず、正しく見せられない指標は使わない（例：バス会社の時刻表がオープンデータになっていない市）
    for (const id of CITY.skip || []) delete OD.indicators[id];
    MONS = [
      ...AREA_MONSTERS.filter((m) => OD.indicators[m.id]).map((m) => ({ ...m, kind: "area" })),
      ...((EL && EL.bosses) || []).map((b) => ({ ...b, kind: "boss", place: "cityhall" })),
    ];
    MON_BY_ID = Object.fromEntries(MONS.map((m) => [m.id, m]));
    PLEDGES = {};
    (EL?.candidates || []).forEach((c) => c.pledges.forEach((p) => (PLEDGES[p.id] = { ...p, cand: c })));
    $("#brand-city").textContent = `${CITY.pref} ${CITY.name}版`;
    load();
    state.collected = state.collected.filter((id) => MON_BY_ID[id]);
    if (state.areaId && !AREA_BY_ID[state.areaId]) state.areaId = null;
    applyFuri();
    bind();
    let to = state.areaId && ["walk", "battle", "result", "answer"].includes(state.screen) ? state.screen : "start";
    if (to !== "walk" && to !== "start" && !state.collected.length) to = "walk";
    if (to === "answer" && !EL) to = "result";
    show(to, { focus: false });
  }
  init();
})();
