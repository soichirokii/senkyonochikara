/**
 * せんきょのちから（徳島市版）
 * 町をえらぶ → 悩みモンスター（オープンデータ）→ 2024年市長選の公約とくらべる
 */
(function () {
  "use strict";

  const STORE_KEY = "senkyo-tokushima-v1";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Number(n).toLocaleString("ja-JP");

  const AREAS = OPEN_DATA.areas;
  const AREA_BY_ID = Object.fromEntries(AREAS.map((a) => [a.id, a]));
  const PLEDGES = {};
  ELECTION.candidates.forEach((c) => c.pledges.forEach((p) => (PLEDGES[p.id] = { ...p, cand: c })));
  const MON_BY_ID = Object.fromEntries(MONSTERS.map((m) => [m.id, m]));

  const state = Object.assign({ areaId: null, picked: [], furi: true, view: "town", sub: "main" }, load());

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
  }
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ areaId: state.areaId, picked: state.picked, furi: state.furi }));
    } catch { /* 保存できなくても動く */ }
  }

  // ==================== 数字を生活の言葉に ====================
  const walkMin = (m) => Math.max(1, Math.round((m * 1.3) / 80)); // 直線→道のり（×1.3）を分速80mで
  function distText(m) {
    const min = walkMin(m);
    if (min > 30) return `歩いて約${min}分（自転車で約${Math.round((m * 1.3) / 250)}分）`;
    return `歩いて約${min}分`;
  }
  function depthText(v) {
    if (v < 0.3) return "くるぶしくらい";
    if (v < 1) return "ひざ〜こしくらい";
    if (v < 2) return "大人の背くらい";
    if (v < 3) return "家の1階がしずむくらい";
    return "2階までとどくくらい";
  }
  function busText(v) {
    if (v < 0.5) return "歩いて5分のところに、バスが来ない";
    const perDir = v / 2;
    const perHour = perDir / 15;
    if (perHour < 1) return `バスは1日に約${Math.max(1, Math.round(perDir))}本（1時間に1本もない）`;
    return `バスは1時間に約${Math.round(perHour)}本`;
  }
  const shareText = (r) => (r >= 0.95 ? "町のほぼ全部" : r < 0.1 ? "町の一部" : `町の約${Math.round(r * 10)}割`);
  /** モンスターの「ひとこと」データ */
  function factShort(id, a) {
    const v = a.metrics[id]?.value;
    switch (id) {
      case "issue_bus": return busText(v);
      case "issue_tsunami":
        return v <= 0 ? "津波の浸水想定はない" : `${shareText(a.flood.floodShare)}が浸水する想定`;
      case "issue_shelter": return `避難所まで${distText(v)}`;
      case "issue_school": return `小学校まで${distText(v)}`;
      case "issue_childcare": return `保育所・こども園まで${distText(v)}`;
      case "issue_medical": return `病院・診療所まで${distText(v)}`;
    }
  }
  function factBig(id, a) {
    const v = a.metrics[id]?.value;
    switch (id) {
      case "issue_bus": return `${busText(v)}。`;
      case "issue_tsunami":
        if (v <= 0) return "この町は、津波の浸水想定の外です。";
        return `南海トラフ地震の津波で、<em>${shareText(a.flood.floodShare)}</em>が水につかる想定。深いところは<em>${depthText(a.flood.floodMax)}</em>（${a.flood.floodMax >= 10 ? "10m以上" : "約" + a.flood.floodMax + "m"}）。`;
      case "issue_shelter": return `いちばん近い避難所まで<em>${distText(v)}</em>。`;
      case "issue_school": return `いちばん近い小学校まで<em>${distText(v)}</em>。`;
      case "issue_childcare": return `いちばん近い保育所・こども園まで<em>${distText(v)}</em>。`;
      case "issue_medical": return `いちばん近い病院・診療所まで<em>${distText(v)}</em>。`;
    }
    return "";
  }
  function valueLabel(id, v) {
    if (id === "issue_bus") return `${fmt(Math.round(v))}便/日`;
    if (id === "issue_tsunami") return v <= 0 ? "なし" : `平均${v.toFixed(1)}m`;
    return v >= 1000 ? `${(v / 1000).toFixed(1)}km` : `${fmt(v)}m`;
  }
  const starsHtml = (n) => `<span class="stars" aria-label="つよさ${n}">${"★".repeat(n)}<span class="off">${"★".repeat(5 - n)}</span></span>`;
  const level = (rank) => Math.max(1, Math.round(1 + rank * 98));
  const sprite = (m) => `<span class="sprite" aria-hidden="true">${SPRITES[m.sprite] || ""}</span>`;
  const srcLink = (key) => {
    const s = SOURCES[key];
    return s ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : "";
  };

  // ==================== 画面の切りかえ ====================
  function go(view) {
    state.view = view;
    $$(".view").forEach((v) => v.classList.toggle("is-active", v.id === `view-${view}`));
    $$("[data-go]").forEach((b) => b.classList.toggle("is-active", b.dataset.go === view && !b.classList.contains("brand")));
    if (view === "map") initDataMap();
    if (view === "election") renderElection();
    window.scrollTo({ top: 0 });
  }
  function showTownSub(sub) {
    state.sub = sub;
    $("#town-start").hidden = sub !== "start";
    $("#town-main").hidden = sub !== "main";
    $("#town-result").hidden = sub !== "result";
    window.scrollTo({ top: 0 });
  }

  // ==================== 町をえらぶ ====================
  function normalize(s) {
    return String(s).replace(/\s/g, "").replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0))
      .replace(/[ァ-ン]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  }
  function searchAreas(q) {
    const n = normalize(q);
    if (!n) return [];
    const starts = [], contains = [];
    for (const a of AREAS) {
      const name = normalize(a.name);
      if (name.startsWith(n)) starts.push(a);
      else if (name.includes(n)) contains.push(a);
    }
    return [...starts, ...contains].slice(0, 12);
  }
  function initPicker() {
    const input = $("#town-input");
    const list = $("#town-suggest");
    let items = [], cur = -1;
    const render = () => {
      if (!items.length) {
        list.hidden = !input.value.trim();
        list.innerHTML = input.value.trim() ? `<li aria-disabled="true">見つからないよ。「地図でえらぶ」もためしてね</li>` : "";
        return;
      }
      list.hidden = false;
      list.innerHTML = items.map((a, i) =>
        `<li role="option" data-id="${a.id}" aria-selected="${i === cur}">${esc(a.name)}<small>${fmt(a.population)}人</small></li>`).join("");
    };
    input.addEventListener("input", () => { items = searchAreas(input.value); cur = -1; render(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { cur = Math.min(items.length - 1, cur + 1); render(); e.preventDefault(); }
      if (e.key === "ArrowUp") { cur = Math.max(0, cur - 1); render(); e.preventDefault(); }
      if (e.key === "Enter") {
        const a = items[cur >= 0 ? cur : 0];
        if (a) selectArea(a.id);
        e.preventDefault();
      }
    });
    list.addEventListener("click", (e) => {
      const li = e.target.closest("li[data-id]");
      if (li) selectArea(li.dataset.id);
    });

    const samples = ["川内町鶴島", "一番町", "八万町", "国府町府中"].map((n) => AREAS.find((a) => a.name.startsWith(n))).filter(Boolean);
    $("#sample-towns").innerHTML = samples.map((a) => `<button type="button" data-id="${a.id}">${esc(a.name)}</button>`).join("");
    $("#sample-towns").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-id]");
      if (b) selectArea(b.dataset.id);
    });
    $("#pick-map-btn").addEventListener("click", openPickMap);
    $("#pick-geo-btn").addEventListener("click", useLocation);

    const s = OPEN_DATA.cityStats;
    $("#intro-stats").innerHTML = [
      [fmt(Math.round(s.floodPop / 10000)), "万人", "津波で町の半分以上が浸水する想定の地区にすむ人"],
      [fmt(Math.round(TURNOUT_BY_AGE.rows[2][1])), "%", "20〜24歳の投票率（2020年 市長選）"],
      [fmt(AREAS.length), "町", "データで調べた町（町丁目）"],
      [String(MONSTERS.length), "体", "悩みモンスター"],
    ].map(([n, u, l]) => `<div class="stat"><div class="stat-num">${n}<small>${u}</small></div><div class="stat-label">${l}</div></div>`).join("");
  }
  function selectArea(id) {
    if (!AREA_BY_ID[id]) return;
    state.areaId = id;
    save();
    $("#town-input").value = "";
    $("#town-suggest").hidden = true;
    closePickMap();
    renderTown();
    go("town");
    showTownSub("main");
  }
  function nearestArea(lat, lon) {
    let best = null, bd = Infinity;
    for (const a of AREAS) {
      const dy = (a.center[0] - lat) * 111;
      const dx = (a.center[1] - lon) * 92;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = a; }
    }
    return Math.sqrt(bd) <= 3 ? best : null;
  }
  function useLocation() {
    if (!navigator.geolocation) return toast("この端末では場所がわかりません");
    toast("場所をしらべています…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const a = nearestArea(pos.coords.latitude, pos.coords.longitude);
        if (a) { selectArea(a.id); toast(`${a.name} をえらびました`); } else toast("徳島市の外にいるみたい。町の名前を入れてね");
      },
      () => toast("場所がわかりませんでした。町の名前を入れてね"),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
    );
  }

  // ==================== 地図（共通） ====================
  let geoCache = null;
  async function loadGeo() {
    if (geoCache) return geoCache;
    const res = await fetch("areas.geojson");
    geoCache = await res.json();
    return geoCache;
  }
  function baseMap(el) {
    const map = L.map(el, { zoomControl: true, attributionControl: true, minZoom: 10, maxZoom: 17 }).setView([34.06, 134.55], 12);
    L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png", {
      attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院</a>',
      maxZoom: 18,
    }).addTo(map);
    return map;
  }
  const RAMP = ["#fff7d6", "#fde58a", "#fbbf24", "#f97316", "#dc2626"];
  const colorFor = (stars) => (stars ? RAMP[stars - 1] : "#eeeeee");

  // 地図でえらぶ
  let pickMap = null;
  async function openPickMap() {
    $("#pickmap").hidden = false;
    if (!pickMap) {
      pickMap = baseMap($("#pick-map"));
      const geo = await loadGeo();
      const layer = L.geoJSON(geo, {
        style: () => ({ color: "#4338ca", weight: 1, fillColor: "#818cf8", fillOpacity: 0.12 }),
        onEachFeature: (f, l) => {
          l.on("click", () => selectArea(f.properties.id));
          l.on("mouseover", () => l.setStyle({ fillOpacity: 0.4 }));
          l.on("mouseout", () => l.setStyle({ fillOpacity: 0.12 }));
          l.bindTooltip(AREA_BY_ID[f.properties.id]?.name || "", { sticky: true, direction: "top" });
        },
      }).addTo(pickMap);
      pickMap.fitBounds(layer.getBounds(), { padding: [10, 10] });
    }
    setTimeout(() => pickMap.invalidateSize(), 50);
  }
  function closePickMap() { $("#pickmap").hidden = true; }

  // ==================== 町の画面 ====================
  function areaMonsters(a) {
    return MONSTERS.filter((m) => m.kind === "area")
      .map((m) => ({ m, met: a.metrics[m.id] }))
      .sort((x, y) => (y.met?.rank ?? 0) - (x.met?.rank ?? 0));
  }
  function monsterCard(m, a) {
    const picked = state.picked.includes(m.id);
    let side = "", fact = "", weak = false;
    if (m.kind === "area") {
      const met = a.metrics[m.id];
      const stars = met.stars || 1;
      weak = (m.id === "issue_tsunami" && met.value <= 0) || stars <= 1;
      side = `${starsHtml(stars)}<span class="lv">Lv.${level(met.rank)}</span>`;
      fact = `<span class="monster-fact">${esc(factShort(m.id, a))}</span>`;
    } else {
      side = `<span class="lv">BOSS</span>`;
    }
    if (!m.answers.length) side += `<span class="badge-blank">公約なし</span>`;
    if (picked) side += `<span class="picked-badge">たおしたい</span>`;
    return `<button type="button" class="monster${picked ? " is-picked" : ""}${weak ? " is-weak" : ""}" data-mon="${m.id}">
      ${sprite(m)}
      <span><span class="monster-name">${esc(m.name)}</span><span class="monster-worry">${esc(m.worry)}</span>${fact}</span>
      <span class="monster-side">${side}</span>
    </button>`;
  }
  function renderTown() {
    const a = AREA_BY_ID[state.areaId];
    if (!a) return showTownSub("start");
    $("#town-name").textContent = a.name;
    const chips = [`👥 <b>${fmt(a.population)}</b>人`];
    if (a.kids != null) chips.push(`🧒 子ども <b>${fmt(a.kids)}</b>人`);
    if (a.elderlyRate != null) chips.push(`👵 65歳以上 <b>${Math.round(a.elderlyRate * 100)}</b>%`);
    $("#town-chips").innerHTML = chips.map((c) => `<span class="chip">${c}</span>`).join("");
    $("#area-monsters").innerHTML = areaMonsters(a).map(({ m }) => monsterCard(m, a)).join("");
    $("#city-monsters").innerHTML = MONSTERS.filter((m) => m.kind === "city").map((m) => monsterCard(m, a)).join("");
    $("#picked-count").textContent = state.picked.length;
  }

  // ==================== モンスターのくわしい画面 ====================
  let lastFocus = null;
  function openMonster(id) {
    const m = MON_BY_ID[id];
    const a = AREA_BY_ID[state.areaId];
    if (!m) return;
    const picked = state.picked.includes(id);
    let dataHtml = "";
    if (m.kind === "area" && a) {
      const met = a.metrics[id];
      const ind = OPEN_DATA.indicators[id];
      const avg = OPEN_DATA.cityAverage[id];
      const max = Math.max(met.value, avg) * 1.15 || 1;
      const pctWorse = Math.max(1, Math.round((1 - met.rank) * 100));
      dataHtml = `
        <div class="block">
          <p class="block-title">データでみると</p>
          <p class="big-fact">${factBig(id, a)}</p>
          <div class="compare">
            <div class="compare-row"><span class="no-furi">${esc(a.name.length > 6 ? a.name.slice(0, 6) + "…" : a.name)}</span><span class="bar"><i style="width:${(met.value / max) * 100}%"></i></span><span class="num">${valueLabel(id, met.value)}</span></div>
            <div class="compare-row city"><span>徳島市の平均</span><span class="bar"><i style="width:${(avg / max) * 100}%"></i></span><span class="num">${valueLabel(id, avg)}</span></div>
          </div>
          <p class="rank-note">つよさ ${starsHtml(met.stars || 1)}　徳島市${fmt(AREAS.length)}町のうち、この悩みが大きい方から <b>上位${pctWorse}%</b></p>
          <p class="source">データ：${esc(ind.label)}／${esc(ind.source)}</p>
        </div>`;
    } else if (m.fact) {
      dataHtml = `<div class="block"><p class="block-title">どんな悩み？</p><p>${esc(m.fact)}</p></div>`;
    }

    const cands = ELECTION.candidates.map((c) => {
      const hits = m.answers.map((x) => ({ ...x, p: PLEDGES[x.pledge] })).filter((x) => x.p && x.p.cand.id === c.id);
      const list = hits.length
        ? `<ul>${hits.map((x) => `<li><span class="rel rel-${x.relation}">${x.relation === "direct" ? "ぴったり" : "関係ありそう"}</span><span>${esc(x.p.title)}</span></li>`).join("")}</ul>`
        : `<p class="none">見つけた資料の中には、この悩みにふれた公約はありませんでした。</p>`;
      return `<div class="cand"><div class="cand-head"><span class="cand-dot no-furi" style="background:${c.color}">${esc(c.name[0])}</span><span class="cand-name">${esc(c.name)}<small class="no-furi">${esc(c.kana)}</small></span></div>${list}</div>`;
    }).join("");

    const blank = !m.answers.length
      ? `<div class="blank-box block"><strong>だれの公約にもない悩み（空白）</strong><p style="margin:6px 0 0">データでは困っている町があるのに、2024年の選挙ではどの候補も（見出しでは）ふれていませんでした。次の選挙で、候補者に聞いてみたい悩みです。</p></div>`
      : "";

    $("#sheet-body").innerHTML = `
      <div class="sheet-hero">${sprite(m)}<div><h2 class="sheet-title" id="sheet-title">${esc(m.name)}</h2><p class="sheet-worry">${esc(m.worry)}</p></div></div>
      <p class="speech">「${esc(m.voice)}」</p>
      ${dataHtml}
      <div class="block">
        <p class="block-title">2024年の市長選挙の公約では…</p>
        <div class="pledges">${cands}</div>
        <p class="source">「ぴったり」＝公約の見出しに直接書いてある／「関係ありそう」＝関係がありそうだけど、くわしい中身は選挙公報で確かめよう。出典：${m.answers.map((x) => PLEDGES[x.pledge]?.src).filter((v, i, s) => v && s.indexOf(v) === i).map(srcLink).join("、") || srcLink("koho")}</p>
      </div>
      ${blank}
      <div class="think block"><p><b>考えてみよう</b>：あなたが市長なら、このモンスターをどうやってたおす？ お金や人は、どこから持ってくる？</p></div>
      <div class="sheet-actions">
        <button type="button" class="btn btn-block btn-pick${picked ? " is-on" : ""}" id="pick-btn" data-mon="${id}" aria-pressed="${picked}">${picked ? "✓ たおしたい にえらんだ" : "⚔️ たおしたい！"}</button>
      </div>`;
    lastFocus = document.activeElement;
    $("#sheet").hidden = false;
    document.body.style.overflow = "hidden";
    $(".sheet-panel").scrollTop = 0;
    $(".sheet-close").focus();
  }
  function closeSheet() {
    $("#sheet").hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  function togglePick(id) {
    const i = state.picked.indexOf(id);
    if (i >= 0) state.picked.splice(i, 1);
    else { state.picked.push(id); toast("「たおしたい」にえらんだ！"); }
    save();
    renderTown();
    const b = $("#pick-btn");
    if (b) {
      const on = state.picked.includes(id);
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on);
      b.textContent = on ? "✓ たおしたい にえらんだ" : "⚔️ たおしたい！";
    }
  }

  // ==================== まとめ ====================
  function renderResult() {
    const a = AREA_BY_ID[state.areaId];
    const picked = state.picked.map((id) => MON_BY_ID[id]).filter(Boolean);
    const body = $("#result-body");
    if (!picked.length) {
      body.innerHTML = `<div class="card"><p>まだ「たおしたい」悩みがえらばれていません。</p><p class="hint">モンスターを開いて「たおしたい！」をおしてね。</p></div>`;
      return;
    }
    const candHtml = ELECTION.candidates.map((c) => {
      const d = [], r = [];
      picked.forEach((m) => {
        const rels = m.answers.filter((x) => PLEDGES[x.pledge]?.cand.id === c.id).map((x) => x.relation);
        if (rels.includes("direct")) d.push(m); else if (rels.length) r.push(m);
      });
      const n = picked.length;
      return `<div class="card">
        <div class="cand-head"><span class="cand-dot no-furi" style="background:${c.color}">${esc(c.name[0])}</span><span class="cand-name">${esc(c.name)}<small class="no-furi">${esc(c.kana)}</small></span></div>
        <div class="score" style="margin-top:10px">
          <div class="score-bar"><span class="d" style="width:${(d.length / n) * 100}%"></span><span class="r" style="width:${(r.length / n) * 100}%"></span></div>
          <div class="score-legend"><span><i style="background:#10b981"></i>ぴったり ${d.length}こ</span><span><i style="background:#fbbf24"></i>関係ありそう ${r.length}こ</span><span>（えらんだ悩み ${n}こ中）</span></div>
        </div>
        <div class="pill-list">${d.map((m) => `<span class="pill d">${esc(m.name)}</span>`).join("")}${r.map((m) => `<span class="pill r">${esc(m.name)}</span>`).join("")}</div>
      </div>`;
    }).join("");
    const blanks = picked.filter((m) => !m.answers.length);
    const blankHtml = blanks.length
      ? `<div class="blank-box" style="margin-top:14px"><strong>だれの公約にもなかった悩み</strong><div class="pill-list">${blanks.map((m) => `<span class="pill">${esc(m.name)}</span>`).join("")}</div><p class="hint">この悩みは、次の選挙で候補者に聞いてみよう。</p></div>`
      : "";

    body.innerHTML = `
      <p class="section-lead">${a ? `<span class="no-furi">${esc(a.name)}</span>で` : ""}あなたが「たおしたい」にえらんだ悩みと、2024年の候補者の公約をくらべたよ。</p>
      <div class="result-cand">${candHtml}</div>
      ${blankHtml}
      <p class="notice" style="margin-top:14px">⚠️ これは「どの候補が正しいか」を決めるものではありません。公約の見出しだけをくらべています。実際には、公約の中身や、実現できたかどうかも大切です。</p>
      ${electionResultHtml()}
      ${turnoutHtml()}
      <div class="card" style="margin-top:14px">
        <h3>次の選挙でやってみよう</h3>
        <ul class="checklist">
          <li>📮 <span>選挙公報（家にとどく、候補者の公約の紙）を読んで、あなたの悩みが書いてあるか探す</span></li>
          <li>🗣️ <span>家族に「どんなことに困ってる？」と聞いてみる</span></li>
          <li>❓ <span>だれの公約にもない悩みを、候補者に質問してみる</span></li>
          <li>🗳️ <span>18歳になったら投票に行く（大人の人は、次の選挙で投票に行く）</span></li>
        </ul>
      </div>
      <button type="button" class="btn btn-outline btn-block" style="margin-top:16px" id="share-btn">🔗 この結果をシェアする</button>`;
  }
  function electionResultHtml() {
    const total = ELECTION.candidates.reduce((s, c) => s + c.votes, 0);
    const max = Math.max(...ELECTION.candidates.map((c) => c.votes));
    const people = Math.round(ELECTION.turnout / 10);
    return `<div class="card" style="margin-top:14px">
      <h3>じっさいの結果（${esc(ELECTION.date)}）</h3>
      <div class="vote-result">${ELECTION.candidates.map((c) => `
        <div class="vote-row"><span>${esc(c.name)}${c.elected ? " 🎉" : ""}</span><span class="bar"><i style="width:${(c.votes / max) * 100}%;background:${c.color}">${fmt(c.votes)}票</i></span></div>`).join("")}
      </div>
      <p style="margin:14px 0 0">投票した人は <b>10人に${people}人</b>（投票率 ${ELECTION.turnout}%）</p>
      <div class="people" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<span class="${i < people ? "" : "no"}">🧑</span>`).join("")}</div>
      <p class="source">有効投票 約${fmt(Math.round(total / 1000) * 1000)}票。出典：${srcLink(ELECTION.resultSrc)}</p>
    </div>`;
  }
  function turnoutHtml() {
    const max = 60;
    return `<div class="card" style="margin-top:14px">
      <h3>年代別の投票率</h3>
      <p class="hint" style="margin-top:0">${esc(TURNOUT_BY_AGE.election)}（全体 ${TURNOUT_BY_AGE.total}%）</p>
      <div class="turnout-chart">${TURNOUT_BY_AGE.rows.map(([k, v]) => `
        <div class="turnout-row${v < 25 ? " low" : ""}"><span>${esc(k)}</span><span class="bar"><i style="width:${(v / max) * 100}%"></i></span><span class="num">${v.toFixed(1)}%</span></div>`).join("")}
      </div>
      <p style="margin:12px 0 0">20代前半は <b>5人に1人</b> しか投票していません。投票する人が少ない世代の悩みは、公約にのりにくくなるかもしれません。</p>
      <p class="source">出典：${srcLink(TURNOUT_BY_AGE.src)}</p>
    </div>`;
  }
  async function share() {
    const a = AREA_BY_ID[state.areaId];
    const names = state.picked.map((id) => MON_BY_ID[id]?.name).filter(Boolean);
    const text = `${a ? a.name + "の" : ""}悩みモンスター：${names.join("、")}。公約とくらべてみた！ #せんきょのちから`;
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({ title: "せんきょのちから", text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); toast("コピーしました"); }
    } catch { /* キャンセル */ }
  }

  // ==================== データマップ ====================
  let dataMap = null, dataLayer = null, curInd = "issue_tsunami";
  async function initDataMap() {
    const chips = $("#map-chips");
    if (!chips.children.length) {
      chips.innerHTML = MONSTERS.filter((m) => m.kind === "area").map((m) =>
        `<button type="button" role="tab" data-ind="${m.id}" aria-selected="${m.id === curInd}">${esc(m.short)}</button>`).join("");
      chips.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-ind]");
        if (!b) return;
        curInd = b.dataset.ind;
        $$("button", chips).forEach((x) => x.setAttribute("aria-selected", x === b));
        paintDataMap();
      });
    }
    if (!dataMap) {
      dataMap = baseMap($("#data-map"));
      const geo = await loadGeo();
      dataLayer = L.geoJSON(geo, {
        style: () => ({ weight: 0.6, color: "#ffffff", fillOpacity: 0.78 }),
        onEachFeature: (f, l) => l.on("click", (e) => {
          const a = AREA_BY_ID[f.properties.id];
          if (!a) return;
          const met = a.metrics[curInd];
          L.popup().setLatLng(e.latlng).setContent(
            `<div class="pop-name no-furi">${esc(a.name)}</div><div>${esc(MON_BY_ID[curInd].name)} ${starsHtml(met.stars || 1)}</div><div>${esc(factShort(curInd, a))}</div><button type="button" class="btn btn-primary btn-small" data-area="${a.id}">この町で見る →</button>`
          ).openOn(dataMap);
        }),
      }).addTo(dataMap);
      dataMap.fitBounds(dataLayer.getBounds(), { padding: [10, 10] });
      $("#data-map").addEventListener("click", (e) => {
        const b = e.target.closest("button[data-area]");
        if (b) selectArea(b.dataset.area);
      });
    }
    setTimeout(() => dataMap.invalidateSize(), 60);
    paintDataMap();
  }
  function paintDataMap() {
    const m = MON_BY_ID[curInd];
    const ind = OPEN_DATA.indicators[curInd];
    if (dataLayer) {
      dataLayer.setStyle((f) => {
        const met = AREA_BY_ID[f.properties.id]?.metrics[curInd];
        const s = curInd === "issue_tsunami" && met?.value <= 0 ? 0 : met?.stars;
        return { fillColor: colorFor(s), weight: 0.6, color: "#ffffff", fillOpacity: 0.78 };
      });
    }
    $("#map-legend").innerHTML = `<div><b>${esc(m.name)}</b> のつよさ</div><div class="scale">${RAMP.map((c) => `<i style="background:${c}"></i>`).join("")}</div><div class="ends"><span>弱い</span><span>強い</span></div>`;
    const ranked = [...AREAS].filter((a) => a.population >= 50).sort((x, y) => (y.metrics[curInd].rank - x.metrics[curInd].rank) || (y.population - x.population)).slice(0, 10);
    $("#map-ranking").innerHTML = ranked.map((a) =>
      `<li><button type="button" data-area="${a.id}"><span class="no-furi">${esc(a.name)}</span><span class="val">${esc(valueLabel(curInd, a.metrics[curInd].value))}</span></button></li>`).join("");
    $("#map-source").textContent = `データ：${ind.label}（${ind.source}）。人口50人以上の町で比較。${OPEN_DATA.areaSource}`;
    const s = OPEN_DATA.cityStats;
    const stat = {
      issue_bus: [[fmt(s.busZeroPop), "人", "歩いて5分以内にバスが来ない町にすむ人"]],
      issue_tsunami: [[fmt(Math.round(s.floodPop / 1000) / 10), "万人", "町の半分以上が津波で浸水する想定の町にすむ人"], [fmt(Math.round(s.floodDeepPop / 1000) / 10), "万人", "平均の浸水の深さが2m以上の町にすむ人"]],
      issue_shelter: [[fmt(s.shelterFarPop), "人", "避難所まで1km以上の町にすむ人"]],
      issue_medical: [[fmt(s.clinicFarPop), "人", "病院・診療所まで2km以上の町にすむ人"]],
    }[curInd] || [];
    const common = [[fmt(Math.round(s.population / 1000) / 10), "万人", "徳島市の人口（2020年）"], [Math.round(s.elderlyRate * 100), "%", "65歳以上の人の割合"]];
    $("#map-stats").innerHTML = [...stat, ...common].slice(0, 4).map(([n, u, l]) =>
      `<div class="stat"><div class="stat-num">${n}<small>${u}</small></div><div class="stat-label">${l}</div></div>`).join("");
  }

  // ==================== せんきょ ====================
  function renderElection() {
    const el = $("#election-body");
    if (el.dataset.done) return;
    el.dataset.done = "1";
    el.innerHTML = `
      <h2 class="page-title">${esc(ELECTION.title)}</h2>
      <p class="section-lead">${esc(ELECTION.date)} 投票。${esc(ELECTION.note)}<br><span class="source">出典：${srcLink(ELECTION.noteSrc)}</span></p>
      ${ELECTION.candidates.map((c) => `
        <div class="card cand-card">
          <div class="cand-head"><span class="cand-dot no-furi" style="background:${c.color}">${esc(c.name[0])}</span><span class="cand-name">${esc(c.name)}${c.elected ? "（当選）" : ""}<small class="no-furi">${esc(c.kana)}</small></span></div>
          <p style="margin:0;font-size:14px">${esc(c.profile)}</p>
          <ul class="pledge-list">${c.pledges.map((p) => `<li>${esc(p.title)} <span class="src-ref">［${p.src === "koho" ? "選挙公報の要約" : "報道"}］</span></li>`).join("")}</ul>
        </div>`).join("")}
      <p class="source">公約の出典：${srcLink("koho")}／${srcLink("kokumin")}。候補者の経歴：${srcLink("go2senkyo")}</p>
      ${electionResultHtml()}
      ${turnoutHtml()}
      <div class="card" style="margin-top:14px">
        <h3>どうして過去の選挙を使うの？</h3>
        <p style="margin:0">本当にあった選挙なら、「公約に書いてあったこと」と「町のデータ」をくらべられます。次の選挙のとき、同じように公約を読めるようになるための練習です。</p>
      </div>`;
  }

  // ==================== その他 ====================
  let toastTimer = null;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 2200);
  }
  function renderSources() {
    const items = Object.values(OPEN_DATA.indicators).map((i) => i.source);
    items.push(OPEN_DATA.areaSource);
    items.push("年齢別人口：e-Stat 国勢調査2020 小地域集計（年齢5歳階級）");
    items.push(`選挙：${SOURCES.turnout2020.label}`);
    $("#guide-sources").innerHTML = [...new Set(items)].map((s) => `<li>${esc(s)}</li>`).join("");
  }
  function applyFuri() {
    document.body.classList.toggle("furi-off", !state.furi);
    $("#furi-toggle").setAttribute("aria-pressed", state.furi);
  }

  function bind() {
    document.addEventListener("click", (e) => {
      const goBtn = e.target.closest("[data-go]");
      if (goBtn) {
        go(goBtn.dataset.go);
        if (goBtn.dataset.go === "town" && goBtn.classList.contains("brand") && !state.areaId) showTownSub("start");
        return;
      }
      const mon = e.target.closest(".monster[data-mon]");
      if (mon) return openMonster(mon.dataset.mon);
      if (e.target.closest("#pick-btn")) return togglePick(e.target.closest("#pick-btn").dataset.mon);
      if (e.target.closest("[data-close]")) return closeSheet();
      const rank = e.target.closest("#map-ranking button[data-area]");
      if (rank) return selectArea(rank.dataset.area);
      if (e.target.closest("#share-btn")) return share();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { if (!$("#sheet").hidden) closeSheet(); else if (!$("#pickmap").hidden) closePickMap(); }
    });
    $("#town-change").addEventListener("click", () => { showTownSub("start"); setTimeout(() => $("#town-input").focus(), 50); });
    $("#go-result").addEventListener("click", () => { renderResult(); showTownSub("result"); });
    $("#result-back").addEventListener("click", () => showTownSub("main"));
    $("#pickmap-close").addEventListener("click", closePickMap);
    $("#furi-toggle").addEventListener("click", () => { state.furi = !state.furi; save(); applyFuri(); });
    $("#reset-btn").addEventListener("click", () => {
      localStorage.removeItem(STORE_KEY);
      state.areaId = null; state.picked = [];
      toast("消しました");
      go("town"); showTownSub("start");
    });
  }

  // ==================== はじめる ====================
  initPicker();
  bind();
  renderSources();
  applyFuri();
  if (state.areaId && AREA_BY_ID[state.areaId]) { renderTown(); showTownSub("main"); } else showTownSub("start");
})();
