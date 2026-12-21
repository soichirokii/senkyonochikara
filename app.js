/**
 * せんきょのちから ― メインゲームロジック・UI制御
 */

(function () {
  "use strict";

  const STORAGE_KEY = "senkyonotikara_state_v1";

  // ==================== アプリケーション状態 ====================
  const state = {
    activeTab: "map",
    // { [issueId]: politicianId }
    solvedIssues: {},
    // お気に入り候補者IDリスト
    myParty: [],
    selectedCategory: "all",
    searchQuery: "",
    statusFilter: "all",
    showAllPoliciesOnMap: true,
    soundEnabled: true,
    furigana: true,
    currentEncounter: null, // { issueId, politicianId }
    diagnosisSelected: new Set(["issue_bus", "issue_library"]),
    selectedArea: "", // オープンデータの地区ID
    voices: [] // 家族・友だちから聞いた悩み { who, issueId, text }
  };

  // ==================== 予算MP（市が使えるお金のたとえ） ====================
  const MP_MAX = 100;

  function getSolution(issueId, politicianId) {
    const issue = getIssueById(issueId);
    return issue ? issue.solutions.find((x) => x.politicianId === politicianId) : null;
  }

  function usedMP(exceptIssueId) {
    return Object.entries(state.solvedIssues).reduce((sum, [issueId, polId]) => {
      if (issueId === exceptIssueId) return sum;
      const sol = getSolution(issueId, polId);
      return sum + (sol && sol.cost ? sol.cost : 0);
    }, 0);
  }

  function remainingMP(exceptIssueId) {
    return MP_MAX - usedMP(exceptIssueId);
  }

  // ==================== オープンデータ（地区ごとの困り度） ====================
  const HAS_OPEN_DATA = typeof OPEN_DATA !== "undefined" && OPEN_DATA && Array.isArray(OPEN_DATA.areas);

  function getSelectedArea() {
    if (!HAS_OPEN_DATA || !state.selectedArea) return null;
    return OPEN_DATA.areas.find((a) => a.id === state.selectedArea) || null;
  }

  function getAreaMetric(issueId) {
    const area = getSelectedArea();
    if (!area || !area.metrics) return null;
    const m = area.metrics[issueId];
    return m && m.stars ? m : null;
  }

  function effectiveStars(issue) {
    const m = getAreaMetric(issue.id);
    return m ? m.stars : issue.urgencyStars;
  }

  function effectiveLevel(issue) {
    const m = getAreaMetric(issue.id);
    // 市内でいちばん恵まれた地区=Lv.3、いちばん困っている地区=Lv.30
    return m ? Math.round(3 + m.rank * 27) : issue.monsterLevel;
  }

  function formatMetricValue(value, unit) {
    if (value === null || value === undefined) return "データなし";
    if (unit === "m") return value >= 1000 ? `${(value / 1000).toFixed(1)}km` : `${Math.round(value)}m`;
    const num = Number(value);
    return `${Number.isInteger(num) ? num : num.toFixed(1)}${unit}`;
  }

  // 数字を、子どもにもわかる生活の言葉にする
  function friendlyValue(def, value) {
    if (value === null || value === undefined || !def) return "データなし";
    if (def.key === "bus_trips") {
      if (value < 0.5) return "近くにバスが来ない";
      const oneWay = value / 2; // 上り・下りの合計なので半分にする
      const perHour = oneWay / 15; // 朝6時〜夜9時の15時間で割る
      if (perHour >= 1) return `バスが1時間に約${Math.round(perHour)}本`;
      return `バスが1日に約${Math.max(1, Math.round(oneWay))}本`;
    }
    if (def.unit === "m") {
      const walk = Math.round(value / 80);
      if (walk <= 30) return `歩いて約${Math.max(1, walk)}分`;
      const bike = Math.round(value / 250);
      return `歩くと約${walk}分（自転車で約${bike}分）`;
    }
    return formatMetricValue(value, def.unit);
  }

  function buildEvidenceHtml(issue) {
    if (!HAS_OPEN_DATA) return "";
    const def = OPEN_DATA.indicators && OPEN_DATA.indicators[issue.id];
    const area = getSelectedArea();
    const m = getAreaMetric(issue.id);
    const stats = (OPEN_DATA.cityStats || []).filter((st) => st.issueId === issue.id);
    const lines = [];
    if (def && area && m) {
      const avg = OPEN_DATA.cityAverage ? OPEN_DATA.cityAverage[issue.id] : null;
      const worsePct = Math.round(m.rank * 100);
      lines.push(
        `<div class="evidence-main">${escapeHtml(area.name)}では：<strong>${escapeHtml(friendlyValue(def, m.value))}</strong>${
          avg !== null && avg !== undefined
            ? `<span class="evidence-avg">（${escapeHtml(OPEN_DATA.city)}の平均は ${escapeHtml(friendlyValue(def, avg))}）</span>`
            : ""
        }</div>`,
        `<div class="evidence-detail">${escapeHtml(def.label)}：${escapeHtml(formatMetricValue(m.value, def.unit))}</div>`,
        m.rank >= 0.5
          ? `<div class="evidence-rank">${escapeHtml(OPEN_DATA.city)}の中で、この悩みが大きい方から ${Math.max(1, 100 - worsePct)}% に入る町です</div>`
          : `<div class="evidence-rank good">${escapeHtml(OPEN_DATA.city)}の中では、この悩みは小さい方の町です</div>`
      );
    } else if (def) {
      lines.push(`<div class="evidence-main">上で「あなたの町」をえらぶと、あなたの町のデータが見られるよ。</div>`);
    }
    stats.forEach((st) => {
      lines.push(`<div class="evidence-main">${escapeHtml(st.label)}：<strong>${escapeHtml(st.value)}</strong></div>`);
    });
    if (!lines.length) return "";
    const sources = [def && def.source, ...stats.map((st) => st.source)].filter(Boolean);
    return `
      <div class="evidence-title">📊 データで見ると…</div>
      ${lines.join("")}
      ${sources.length ? `<div class="evidence-source">出典：${sources.map(escapeHtml).join(" / ")}</div>` : ""}
    `;
  }

  function setSelectedArea(areaId) {
    state.selectedArea = areaId;
    const area = getSelectedArea();
    document.getElementById("area-clear-btn").hidden = !area;
    if (area) {
      // データ上で困り度が高い悩みを、診断の初期チェックにする
      const strong = GAME_DATA.issues.filter((i) => (getAreaMetric(i.id) || {}).stars >= 4).map((i) => i.id);
      if (strong.length) state.diagnosisSelected = new Set(strong);
      const top = GAME_DATA.issues
        .filter((i) => getAreaMetric(i.id))
        .sort((x, y) => getAreaMetric(y.id).rank - getAreaMetric(x.id).rank)[0];
      document.getElementById("guide-message").textContent = top
        ? `「${area.name}のデータを読み込んだよ！いちばん強いモンスターは『${top.monsterName}』（${top.title}）。誰が倒せるか見てみよう！」`
        : `「${area.name}のデータを読み込んだよ！」`;
    }
    saveState();
    renderAll();
  }

  function initAreaSelector() {
    if (!HAS_OPEN_DATA) return;
    document.getElementById("area-bar").hidden = false;
    document.getElementById("tab-btn-data").hidden = false;
    const input = document.getElementById("area-select");
    const list = document.getElementById("area-options");
    const frag = document.createDocumentFragment();
    OPEN_DATA.areas.forEach((a) => {
      const opt = document.createElement("option");
      opt.value = a.name;
      frag.appendChild(opt);
    });
    list.appendChild(frag);

    if (!OPEN_DATA.areas.some((a) => a.id === state.selectedArea)) state.selectedArea = "";
    const current = getSelectedArea();
    input.value = current ? current.name : "";
    document.getElementById("area-clear-btn").hidden = !current;
    document.getElementById("area-bar-note").textContent = `データ：${OPEN_DATA.city}のオープンデータ（${OPEN_DATA.generatedAt}集計）`;

    const tryApply = () => {
      const name = input.value.trim();
      const area = OPEN_DATA.areas.find((a) => a.name === name);
      if (area && area.id !== state.selectedArea) {
        SoundFX.select();
        setSelectedArea(area.id);
      }
    };
    input.addEventListener("input", tryApply);
    input.addEventListener("change", tryApply);
    document.getElementById("area-clear-btn").addEventListener("click", () => {
      input.value = "";
      setSelectedArea("");
      document.getElementById("guide-message").textContent =
        "「地区の選択を解除したよ。町名を入れると、その地区のデータでモンスターの強さが変わるよ！」";
    });
  }

  // ==================== 家族・友だちの悩み（なかまの声） ====================
  const VOICE_WHO = ["おうちの人", "おじいちゃん・おばあちゃん", "きょうだい", "友だち", "近所の人", "自分"];
  const VOICE_OTHER = "other";
  const voiceDraft = { who: "", issueId: "" };

  function voicesFor(issueId) {
    return state.voices.filter((v) => v.issueId === issueId);
  }

  function renderVoiceChips(containerId, items, selected, onPick) {
    const box = document.getElementById(containerId);
    box.innerHTML = "";
    items.forEach(({ value, label }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip-btn ${value === selected ? "active" : ""}`;
      btn.textContent = label;
      btn.addEventListener("click", () => {
        SoundFX.select();
        onPick(value);
      });
      box.appendChild(btn);
    });
  }

  function renderVoiceModal() {
    renderVoiceChips(
      "voice-who",
      VOICE_WHO.map((w) => ({ value: w, label: w })),
      voiceDraft.who,
      (v) => {
        voiceDraft.who = v;
        renderVoiceModal();
      }
    );
    renderVoiceChips(
      "voice-issue",
      [
        ...GAME_DATA.issues.map((i) => ({ value: i.id, label: `${i.monsterName}（${i.title}）` })),
        { value: VOICE_OTHER, label: "🆕 どれにもあてはまらない（新しいモンスター）" }
      ],
      voiceDraft.issueId,
      (v) => {
        voiceDraft.issueId = v;
        renderVoiceModal();
      }
    );
    const list = document.getElementById("voice-list");
    list.innerHTML = state.voices.length ? `<div class="voice-q">あつまった なかまの声（${state.voices.length}）</div>` : "";
    state.voices
      .slice()
      .reverse()
      .forEach((v, idxFromEnd) => {
        const idx = state.voices.length - 1 - idxFromEnd;
        const issue = getIssueById(v.issueId);
        const row = document.createElement("div");
        row.className = "voice-row";
        row.innerHTML = `<span class="voice-who-tag"></span><span class="voice-row-text"></span><button type="button" class="voice-del" aria-label="けす">✕</button>`;
        row.querySelector(".voice-who-tag").textContent = v.who;
        row.querySelector(".voice-row-text").textContent = `${issue ? issue.monsterName : "🆕 新しいモンスター"}${v.text ? "：" + v.text : ""}`;
        row.querySelector(".voice-del").addEventListener("click", () => {
          state.voices.splice(idx, 1);
          saveState();
          renderVoiceModal();
          renderAll();
        });
        list.appendChild(row);
      });
  }

  function openVoiceModal() {
    SoundFX.select();
    voiceDraft.who = "";
    voiceDraft.issueId = "";
    document.getElementById("voice-text").value = "";
    renderVoiceModal();
    document.getElementById("voice-modal").hidden = false;
  }

  function closeVoiceModal() {
    document.getElementById("voice-modal").hidden = true;
  }

  function saveVoice() {
    if (!voiceDraft.who || !voiceDraft.issueId) {
      showToast("①だれに聞いたか と ②どのモンスターか をえらんでね");
      return;
    }
    const text = document.getElementById("voice-text").value.trim().slice(0, 60);
    state.voices.push({ who: voiceDraft.who, issueId: voiceDraft.issueId, text });
    if (voiceDraft.issueId !== VOICE_OTHER) state.diagnosisSelected.add(voiceDraft.issueId);
    saveState();
    SoundFX.partyJoin();
    const issue = getIssueById(voiceDraft.issueId);
    showToast(issue ? `${issue.monsterName}に なかまの声が とどいた！` : "新しいモンスターの声を記録したよ");
    voiceDraft.who = "";
    voiceDraft.issueId = "";
    document.getElementById("voice-text").value = "";
    renderVoiceModal();
    renderAll();
  }

  function initVoices() {
    document.getElementById("open-voice-btn").addEventListener("click", openVoiceModal);
    document.getElementById("close-voice-btn").addEventListener("click", closeVoiceModal);
    document.getElementById("voice-save-btn").addEventListener("click", saveVoice);
    document.getElementById("voice-modal").addEventListener("click", (e) => {
      if (e.target.id === "voice-modal") closeVoiceModal();
    });
  }

  // ==================== 地図・いまいる場所で町をえらぶ ====================
  function nearestArea(lat, lon) {
    let best = null;
    let bestD = Infinity;
    const k = Math.cos((lat * Math.PI) / 180);
    OPEN_DATA.areas.forEach((a) => {
      const dy = a.center[0] - lat;
      const dx = (a.center[1] - lon) * k;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = a;
      }
    });
    // 約3km以上はなれていたら、市の外とみなす
    return Math.sqrt(bestD) * 111 > 3 ? null : best;
  }

  let pickMap = null;
  let pickMarker = null;
  let pickedAreaId = "";

  function showPicked(area) {
    pickedAreaId = area ? area.id : "";
    document.getElementById("area-pick-result").textContent = area
      ? `「${area.name}」だね！`
      : `${OPEN_DATA.city}の外みたい。もう一度タップしてね`;
    document.getElementById("area-pick-ok-btn").disabled = !area;
  }

  function openAreaMap() {
    const modal = document.getElementById("area-map-modal");
    modal.hidden = false;
    SoundFX.select();
    if (typeof L === "undefined") {
      document.getElementById("area-pick-result").textContent = "地図を読み込めませんでした。町の名前を入れてね";
      return;
    }
    const current = getSelectedArea();
    if (!pickMap) {
      pickMap = L.map("area-pick-map", { zoomControl: true });
      // 国土地理院の地図タイル（政府のオープンデータ）
      L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院</a>'
      }).addTo(pickMap);
      pickMap.on("click", (e) => {
        const area = nearestArea(e.latlng.lat, e.latlng.lng);
        if (pickMarker) pickMarker.remove();
        pickMarker = L.marker(e.latlng).addTo(pickMap);
        SoundFX.select();
        showPicked(area);
      });
    }
    setTimeout(() => {
      pickMap.invalidateSize();
      if (current) {
        pickMap.setView(current.center, 15);
      } else {
        // 人口の多い地区がまとまるあたりを最初に見せる
        const sorted = [...OPEN_DATA.areas].sort((a, b) => (b.population || 0) - (a.population || 0)).slice(0, 50);
        const lat = sorted.reduce((s2, a) => s2 + a.center[0], 0) / sorted.length;
        const lon = sorted.reduce((s2, a) => s2 + a.center[1], 0) / sorted.length;
        pickMap.setView([lat, lon], 13);
      }
    }, 50);
    showPicked(current);
    if (!current) {
      document.getElementById("area-pick-result").textContent = "地図をタップしてね（ピンチで大きくできるよ）";
      document.getElementById("area-pick-ok-btn").disabled = true;
    }
  }

  function closeAreaMap() {
    document.getElementById("area-map-modal").hidden = true;
  }

  function applyArea(area) {
    if (!area) return;
    document.getElementById("area-select").value = area.name;
    setSelectedArea(area.id);
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      showToast("この端末では いまいる場所が使えません。地図でえらんでね");
      return;
    }
    showToast("いまいる場所をさがしています…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // 位置そのものは保存せず、いちばん近い町だけを使う
        const area = nearestArea(pos.coords.latitude, pos.coords.longitude);
        if (area) {
          applyArea(area);
          showToast(`「${area.name}」にしたよ！`);
        } else {
          showToast(`${OPEN_DATA.city}の外にいるみたい。地図でえらんでね`);
        }
      },
      () => showToast("いまいる場所がわかりませんでした。地図でえらんでね"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  }

  function initAreaPickers() {
    if (!HAS_OPEN_DATA) return;
    document.getElementById("area-map-btn").addEventListener("click", openAreaMap);
    document.getElementById("area-geo-btn").addEventListener("click", useCurrentLocation);
    document.getElementById("close-area-map-btn").addEventListener("click", closeAreaMap);
    document.getElementById("area-map-modal").addEventListener("click", (e) => {
      if (e.target.id === "area-map-modal") closeAreaMap();
    });
    document.getElementById("area-pick-ok-btn").addEventListener("click", () => {
      const area = OPEN_DATA.areas.find((a) => a.id === pickedAreaId);
      closeAreaMap();
      applyArea(area);
    });
  }

  // ==================== ④ データで見る街 ====================
  const STAR_COLORS = ["#94a3b8", "#22c55e", "#a3e635", "#facc15", "#fb923c", "#ef4444"];
  let dataIssueId = null;

  function dataIssues() {
    if (!HAS_OPEN_DATA) return [];
    return GAME_DATA.issues.filter((i) => OPEN_DATA.indicators && OPEN_DATA.indicators[i.id]);
  }

  function renderDataPanel() {
    if (!HAS_OPEN_DATA) return;
    const issues = dataIssues();
    if (!issues.length) return;
    if (!dataIssueId || !issues.some((i) => i.id === dataIssueId)) dataIssueId = issues[0].id;
    const issue = getIssueById(dataIssueId);
    const def = OPEN_DATA.indicators[dataIssueId];

    document.getElementById("data-title").textContent = `📊 データで見る${OPEN_DATA.city}の悩み`;
    const chips = document.getElementById("data-issue-chips");
    chips.innerHTML = "";
    issues.forEach((i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip-btn ${i.id === dataIssueId ? "active" : ""}`;
      btn.textContent = `${i.monsterName}（${i.title}）`;
      btn.addEventListener("click", () => {
        SoundFX.select();
        dataIssueId = i.id;
        renderDataPanel();
      });
      chips.appendChild(btn);
    });

    // 地区の中心点を、困り度の色で描く
    const canvas = document.getElementById("data-map-canvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const lats = OPEN_DATA.areas.map((a) => a.center[0]);
    const lons = OPEN_DATA.areas.map((a) => a.center[1]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);
    const kx = Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180));
    const spanX = (maxLon - minLon) * kx;
    const spanY = maxLat - minLat;
    const scale = (Math.min(W, H) - 40) / Math.max(spanX, spanY);
    const ox = (W - spanX * scale) / 2;
    const oy = (H - spanY * scale) / 2;
    const toXY = (c) => [ox + (c[1] - minLon) * kx * scale, H - oy - (c[0] - minLat) * scale];

    ctx.fillStyle = "#0b1a33";
    ctx.fillRect(0, 0, W, H);
    OPEN_DATA.areas.forEach((a) => {
      const m = a.metrics[dataIssueId];
      const stars = m && m.stars ? m.stars : 0;
      const [x, y] = toXY(a.center);
      const r = 2 + Math.min(5, Math.sqrt(a.population || 50) / 12);
      ctx.fillStyle = STAR_COLORS[stars];
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    const me = getSelectedArea();
    if (me) {
      const [x, y] = toXY(me.center);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(me.name, x + 16, y + 5);
    }

    // まとめ
    const withData = OPEN_DATA.areas.filter((a) => a.metrics[dataIssueId] && a.metrics[dataIssueId].stars);
    const totalPop = withData.reduce((sum, a) => sum + (a.population || 0), 0);
    const strongPop = withData
      .filter((a) => a.metrics[dataIssueId].stars >= 4)
      .reduce((sum, a) => sum + (a.population || 0), 0);
    const avg = OPEN_DATA.cityAverage ? OPEN_DATA.cityAverage[dataIssueId] : null;
    document.getElementById("data-summary").innerHTML = `
      <div class="data-sum-title">${escapeHtml(issue.monsterName)}：${escapeHtml(def.label)}</div>
      <div>${escapeHtml(OPEN_DATA.city)}の平均：<strong>${escapeHtml(friendlyValue(def, avg))}</strong></div>
      ${
        totalPop
          ? `<div>このモンスターが強い町（★4以上）に住む人：<strong>約${Math.round(strongPop / 100) * 100}人</strong>（市の${Math.round(
              (strongPop / totalPop) * 100
            )}%）</div>`
          : ""
      }
      ${
        me && me.metrics[dataIssueId]
          ? `<div>あなたの町（${escapeHtml(me.name)}）：<strong>${escapeHtml(
              friendlyValue(def, me.metrics[dataIssueId].value)
            )}</strong> 困り度 ${formatStars(me.metrics[dataIssueId].stars)}</div>`
          : ""
      }
    `;

    const ranking = withData
      .filter((a) => (a.population || 0) >= 100)
      .sort((x, y) => {
        const vx = x.metrics[dataIssueId].value;
        const vy = y.metrics[dataIssueId].value;
        const diff = def.higher_is_worse ? vy - vx : vx - vy;
        return diff || (y.population || 0) - (x.population || 0);
      })
      .slice(0, 10);
    const rankEl = document.getElementById("data-ranking");
    rankEl.innerHTML = "";
    ranking.forEach((a) => {
      const li = document.createElement("li");
      li.innerHTML = `<button type="button" class="data-rank-btn no-furi">${escapeHtml(a.name)}</button>
        <span>${escapeHtml(friendlyValue(def, a.metrics[dataIssueId].value))}・${a.population}人が住む</span>`;
      li.querySelector("button").addEventListener("click", () => {
        document.getElementById("area-select").value = a.name;
        setSelectedArea(a.id);
      });
      rankEl.appendChild(li);
    });

    const srcList = Object.values(OPEN_DATA.indicators || {}).map((d) => d.source);
    if (OPEN_DATA.areaSource) srcList.push(OPEN_DATA.areaSource);
    document.getElementById("data-sources").innerHTML = "出典：" + srcList.map(escapeHtml).join(" / ");
  }

  // ==================== 8bit風Web Audio効果音シンセサイザー ====================
  const SoundFX = {
    ctx: null,

    ensureContext() {
      if (!state.soundEnabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    playToneSequence(notes) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      notes.forEach(({ freq, start, duration, type = "square", gain = 0.05 }) => {
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + start);
        amp.gain.setValueAtTime(gain, now + start);
        amp.gain.exponentialRampToValueAtTime(0.001, now + start + duration);
        osc.connect(amp);
        amp.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + duration);
      });
    },

    // カーソル・ボタン選択音
    select() {
      this.playToneSequence([
        { freq: 660, start: 0, duration: 0.05, gain: 0.04 },
        { freq: 880, start: 0.045, duration: 0.06, gain: 0.04 }
      ]);
    },

    // モンスター（悩み）エンカウント音
    encounter() {
      this.playToneSequence([
        { freq: 440, start: 0, duration: 0.06, gain: 0.045 },
        { freq: 554, start: 0.055, duration: 0.06, gain: 0.045 },
        { freq: 659, start: 0.11, duration: 0.09, gain: 0.045 }
      ]);
    },

    // 政策スキル発動＆課題解決ファンファーレ
    fanfare() {
      this.playToneSequence([
        { freq: 523.25, start: 0, duration: 0.1, gain: 0.055 },
        { freq: 659.25, start: 0.1, duration: 0.1, gain: 0.055 },
        { freq: 783.99, start: 0.2, duration: 0.1, gain: 0.055 },
        { freq: 1046.5, start: 0.3, duration: 0.32, gain: 0.06 }
      ]);
    },

    // マイパーティ追加音
    partyJoin() {
      this.playToneSequence([
        { freq: 587.33, start: 0, duration: 0.08, type: "triangle", gain: 0.06 },
        { freq: 880.0, start: 0.08, duration: 0.16, type: "triangle", gain: 0.06 }
      ]);
    }
  };

  // ==================== ユーティリティ関数 ====================
  function getPoliticianById(id) {
    return GAME_DATA.politicians.find((p) => p.id === id);
  }

  function getIssueById(id) {
    return GAME_DATA.issues.find((i) => i.id === id);
  }

  function formatStars(count) {
    return "★".repeat(count) + "☆".repeat(Math.max(0, 5 - count));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function saveState() {
    try {
      const payload = {
        solvedIssues: state.solvedIssues,
        myParty: state.myParty,
        soundEnabled: state.soundEnabled,
        furigana: state.furigana,
        selectedArea: state.selectedArea,
        voices: state.voices
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // file:// 環境等でストレージ制限がある場合は無視してメモリ動作
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.solvedIssues && typeof parsed.solvedIssues === "object") {
          state.solvedIssues = parsed.solvedIssues;
        }
        if (Array.isArray(parsed.myParty)) {
          state.myParty = parsed.myParty;
        }
        if (Array.isArray(parsed.voices)) {
          state.voices = parsed.voices.filter((v) => v && typeof v.who === "string").slice(0, 200);
        }
        if (typeof parsed.selectedArea === "string") {
          state.selectedArea = parsed.selectedArea;
        }
        if (typeof parsed.furigana === "boolean") {
          state.furigana = parsed.furigana;
        }
        if (typeof parsed.soundEnabled === "boolean") {
          state.soundEnabled = parsed.soundEnabled;
        }
      }
    } catch (_) {
      // 読み込みエラー時は初期状態を使用
    }
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("rpg-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  }

  // ==================== 上部HUD・希望レベル更新 ====================
  function renderHUD() {
    const total = GAME_DATA.issues.length;
    const solvedCount = Object.keys(state.solvedIssues).length;
    const pct = Math.round((solvedCount / total) * 100);

    let levelTitle = "街の希望 Lv.1（悩み発生中）";
    if (solvedCount >= total) {
      levelTitle = "街の希望 Lv.MAX（理想の街！）";
    } else if (solvedCount >= 4) {
      levelTitle = "街の希望 Lv.4（住みよい街）";
    } else if (solvedCount >= 2) {
      levelTitle = "街の希望 Lv.3（変化の兆し）";
    } else if (solvedCount >= 1) {
      levelTitle = "街の希望 Lv.2（希望の芽生え）";
    }

    document.getElementById("town-level-label").textContent = levelTitle;
    document.getElementById("solved-count-label").textContent = `解決した悩み ${solvedCount} / ${total}`;
    document.getElementById("hope-bar-fill").style.width = `${pct}%`;
    document.getElementById("party-count-badge").textContent = String(state.myParty.length);
    const mpLeft = remainingMP();
    document.getElementById("mp-count-label").textContent = `のこり ${mpLeft} / ${MP_MAX}`;
    document.getElementById("mp-bar-fill").style.width = `${Math.max(0, (mpLeft / MP_MAX) * 100)}%`;

    document.body.classList.toggle("furi-off", !state.furigana);
    const furiBtn = document.getElementById("toggle-furigana-btn");
    furiBtn.textContent = state.furigana ? "あ ふりがな: ON" : "あ ふりがな: OFF";
    furiBtn.setAttribute("aria-pressed", String(state.furigana));
    const soundBtn = document.getElementById("toggle-sound-btn");
    soundBtn.textContent = state.soundEnabled ? "🔊 効果音: ON" : "🔇 効果音: OFF";
    soundBtn.setAttribute("aria-pressed", String(state.soundEnabled));
  }

  // ==================== ① 2Dフィールドマップ描画 ====================
  function renderMap() {
    const layer = document.getElementById("map-entities-layer");
    const viewport = document.getElementById("world-map-viewport");
    if (!layer || !viewport) return;

    viewport.classList.toggle("hide-policy-bubbles", !state.showAllPoliciesOnMap);
    layer.innerHTML = "";

    GAME_DATA.issues.forEach((issue) => {
      const solvedPoliticianId = state.solvedIssues[issue.id];
      const spot = document.createElement("div");
      spot.className = "map-spot";
      spot.style.left = `${issue.mapPosition.x}%`;
      spot.style.top = `${issue.mapPosition.y}%`;

      if (solvedPoliticianId) {
        // 解決済み：新しい街の施設・バスなどのドット絵を表示
        const solver = getPoliticianById(solvedPoliticianId) || getPoliticianById(issue.solutions[0].politicianId);
        spot.innerHTML = `
          <button type="button" class="spot-trigger-btn solved-spot-card" aria-label="${escapeHtml(issue.title)}（解決済み・クリックで詳細）">
            <div class="solved-bubble">✨ ${escapeHtml(issue.afterLabel)}</div>
            <div class="solved-building-sprite">${PIXEL_SVGS[issue.afterSpriteKey] || ""}</div>
            <span class="solved-by-pill">✓ ${escapeHtml(solver.name)}の政策</span>
          </button>
        `;
        spot.querySelector("button").addEventListener("click", () => {
          moveHeroNearSpot(issue);
          openEncounterModal(issue.id, solvedPoliticianId);
        });
      } else {
        // 未解決：悩みモンスター＋白い悩み吹き出し＋候補者の政策吹き出し（スライド5枚目再現）
        const primarySol = issue.solutions[0];
        const primaryPol = getPoliticianById(primarySol.politicianId);
        const sideClass = issue.mapPosition.bubbleSide === "top-left" ? "side-left" : "side-right";
        const extraCount = issue.solutions.length > 1 ? `<span class="policy-mini-solver-count">+他${issue.solutions.length - 1}名の解決案</span>` : "";

        const metric = getAreaMetric(issue.id);
        if (metric) {
          spot.classList.add(metric.stars <= 2 ? "is-weak" : metric.stars >= 4 ? "is-strong" : "is-mid");
        }
        const lvTag = metric ? `<span class="spot-level-tag">Lv.${effectiveLevel(issue)}</span>` : "";
        const vCount = voicesFor(issue.id).length;
        const voiceTag = vCount ? `<span class="spot-voice-tag">👪 なかまの声 ${vCount}</span>` : "";
        spot.innerHTML = `
          <button type="button" class="spot-trigger-btn" aria-label="悩み：${escapeHtml(issue.title)} を解決できる候補者を見る">
            <div class="trouble-speech-bubble">${escapeHtml(issue.shortBubble)}</div>
            <div class="spot-monster-sprite">${PIXEL_SVGS[issue.monsterKey] || ""}</div>
            ${lvTag}
            ${voiceTag}
            <span class="spot-click-badge">⚔️ 誰が解決？</span>
          </button>
          <div class="policy-mini-bubble ${sideClass}" role="button" tabindex="0" aria-label="${escapeHtml(primaryPol.name)}の政策：${escapeHtml(primarySol.skillName)}">
            <div class="policy-mini-copy">
              <span class="policy-mini-tag">「政策」</span>
              <span class="policy-mini-text">${escapeHtml(primarySol.shortMapPolicy)}</span>
              ${extraCount}
            </div>
            <div class="policy-mini-cand">
              <div class="policy-mini-avatar">${PIXEL_SVGS[primaryPol.avatarKey] || ""}</div>
              <span class="policy-mini-name">${escapeHtml(primaryPol.name)}</span>
            </div>
          </div>
        `;

        spot.querySelector(".spot-trigger-btn").addEventListener("click", () => {
          moveHeroNearSpot(issue);
          openEncounterModal(issue.id, primarySol.politicianId);
        });

        const miniBubble = spot.querySelector(".policy-mini-bubble");
        miniBubble.addEventListener("click", () => {
          moveHeroNearSpot(issue);
          openEncounterModal(issue.id, primarySol.politicianId);
        });
        miniBubble.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            moveHeroNearSpot(issue);
            openEncounterModal(issue.id, primarySol.politicianId);
          }
        });
      }

      layer.appendChild(spot);
    });
  }

  function moveHeroNearSpot(issue) {
    const hero = document.getElementById("map-hero");
    if (!hero) return;
    const offsetX = issue.mapPosition.x > 50 ? -7 : 7;
    const targetX = Math.min(88, Math.max(12, issue.mapPosition.x + offsetX));
    const targetY = Math.min(86, Math.max(18, issue.mapPosition.y + 7));
    hero.style.left = `${targetX}%`;
    hero.style.top = `${targetY}%`;

    const logText = document.getElementById("adventure-log-text");
    if (logText) {
      logText.textContent = `『${issue.title}』（${issue.monsterName}）に遭遇！候補者たちの解決スキルを比較しよう！`;
    }
  }

  // ==================== ② クエストボード（悩み逆引きリスト）描画 ====================
  function renderCategoryChips() {
    const container = document.getElementById("category-chips");
    if (!container) return;
    container.innerHTML = "";

    GAME_DATA.categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip-btn ${state.selectedCategory === cat.id ? "active" : ""}`;
      btn.textContent = cat.label;
      btn.addEventListener("click", () => {
        SoundFX.select();
        state.selectedCategory = cat.id;
        renderCategoryChips();
        renderQuestCards();
      });
      container.appendChild(btn);
    });
  }

  function renderQuestCards() {
    const grid = document.getElementById("quest-cards-grid");
    if (!grid) return;

    const query = state.searchQuery.trim().toLowerCase();

    const filtered = GAME_DATA.issues.filter((issue) => {
      const isSolved = Boolean(state.solvedIssues[issue.id]);
      if (state.selectedCategory !== "all" && issue.category !== state.selectedCategory) {
        return false;
      }
      if (state.statusFilter === "unsolved" && isSolved) return false;
      if (state.statusFilter === "solved" && !isSolved) return false;

      if (!query) return true;

      const haystackParts = [
        issue.title,
        issue.category,
        issue.monsterName,
        issue.residentVoice,
        issue.beforePain
      ];
      issue.solutions.forEach((sol) => {
        const pol = getPoliticianById(sol.politicianId);
        haystackParts.push(sol.skillName, sol.howToSolve, sol.userBenefit);
        if (pol) haystackParts.push(pol.name, pol.fullName);
      });

      return haystackParts.join(" ").toLowerCase().includes(query);
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="my-party-box" style="grid-column: 1 / -1; text-align: center;">
          <p style="margin: 0 0 10px;">該当する「悩みクエスト」が見つかりませんでした。検索ワードや絞り込み条件を変更してみてください。</p>
          <button type="button" class="rpg-btn btn-small" id="clear-quest-filters-btn">条件をクリアする</button>
        </div>
      `;
      const clearBtn = document.getElementById("clear-quest-filters-btn");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          state.selectedCategory = "all";
          state.searchQuery = "";
          state.statusFilter = "all";
          document.getElementById("quest-search-input").value = "";
          document.getElementById("quest-status-filter").value = "all";
          renderCategoryChips();
          renderQuestCards();
        });
      }
      return;
    }

    grid.innerHTML = "";
    if (getSelectedArea()) {
      // 地区を選んでいるときは、データ上で困っている順に並べる
      filtered.sort((a, b) => effectiveStars(b) - effectiveStars(a));
    }
    filtered.forEach((issue) => {
      const solvedPolId = state.solvedIssues[issue.id];
      const isSolved = Boolean(solvedPolId);
      const card = document.createElement("article");
      card.className = `quest-card ${isSolved ? "is-solved" : ""}`;

      const solversHtml = issue.solutions
        .map((sol) => {
          const pol = getPoliticianById(sol.politicianId);
          return `
            <div class="quest-solver-item">
              <div class="solver-mini-icon">${PIXEL_SVGS[pol.avatarKey] || ""}</div>
              <span class="solver-item-name">${escapeHtml(pol.name)}:</span>
              <span class="solver-item-skill">${escapeHtml(sol.skillName)}</span>
            </div>
          `;
        })
        .join("");

      const statusBadge = isSolved
        ? `<span class="quest-urgency" style="color:#4ade80;">✨ 解決済み！</span>`
        : `<span class="quest-urgency">困り度 ${formatStars(effectiveStars(issue))}${getAreaMetric(issue.id) ? " 📊" : ""}</span>`;

      card.innerHTML = `
        <div>
          <div class="quest-card-top">
            <span class="quest-cat-tag">${escapeHtml(issue.category)}</span>
            ${statusBadge}
          </div>
          <div class="quest-main-row" style="margin-top: 10px;">
            <div class="quest-monster-thumb">
              ${PIXEL_SVGS[isSolved ? issue.afterSpriteKey : issue.monsterKey] || ""}
            </div>
            <div>
              <div class="quest-monster-sub">課題モンスター：${escapeHtml(issue.monsterName)} Lv.${effectiveLevel(issue)}</div>
              <h3 class="quest-title">${escapeHtml(issue.title)}</h3>
            </div>
          </div>
          <p class="quest-voice" style="margin-top: 10px;">${escapeHtml(issue.residentVoice)}</p>
        </div>

        <div>
          <div class="quest-solvers-box">
            <div class="quest-solvers-label">🛡️ この悩みを解決できる候補者（${issue.solutions.length}名）</div>
            <div class="quest-solver-chips">${solversHtml}</div>
          </div>
          <button type="button" class="rpg-btn btn-accent" style="width: 100%; margin-top: 10px;">
            ⚔️ どう解決するか＆自分へのメリットを見る
          </button>
        </div>
      `;

      card.querySelector("button").addEventListener("click", () => {
        openEncounterModal(issue.id, solvedPolId || issue.solutions[0].politicianId);
      });

      grid.appendChild(card);
    });
  }

  // ==================== ③ 候補者図鑑＆マイパーティ描画 ====================
  function getIssuesSolvedByPolitician(politicianId) {
    return GAME_DATA.issues.filter((issue) =>
      issue.solutions.some((s) => s.politicianId === politicianId)
    );
  }

  function renderPartyAndDex() {
    const partyBox = document.getElementById("my-party-box");
    const polGrid = document.getElementById("politicians-grid");
    if (!partyBox || !polGrid) return;

    // マイパーティがカバーしている街の悩み数を計算
    const coveredIssueIds = new Set();
    state.myParty.forEach((polId) => {
      getIssuesSolvedByPolitician(polId).forEach((iss) => coveredIssueIds.add(iss.id));
    });

    if (state.myParty.length === 0) {
      partyBox.innerHTML = `
        <h3 class="my-party-title">⭐ あなたの応援マイパーティ（気になる候補者ストック：0名）</h3>
        <p style="margin: 0; font-size: 0.88rem; color: #cbd5e1;">
          まだ候補者が登録されていません。各候補者の<strong>「⭐ パーティに加える」</strong>ボタンを押すと、自分の悩みを何件カバーできるかここに自動集計されます！
        </p>
      `;
    } else {
      const chipsHtml = state.myParty
        .map((polId) => {
          const pol = getPoliticianById(polId);
          if (!pol) return "";
          return `
            <div class="party-member-chip">
              <div class="chip-avatar">${PIXEL_SVGS[pol.avatarKey] || ""}</div>
              <span>${escapeHtml(pol.fullName)}</span>
              <button type="button" class="modal-close-btn" data-remove-party="${pol.id}" style="padding: 1px 7px; font-size: 0.75rem;" aria-label="${escapeHtml(pol.name)}をパーティから外す">✕</button>
            </div>
          `;
        })
        .join("");

      partyBox.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
          <h3 class="my-party-title" style="margin:0;">⭐ あなたの応援マイパーティ（${state.myParty.length}名）</h3>
          <span style="font-family:var(--font-rpg); font-size:0.86rem; color:#4ade80;">
            ✨ 街の悩みカバー率： ${coveredIssueIds.size} / ${GAME_DATA.issues.length} 件解決可能！
          </span>
        </div>
        <div class="my-party-list">${chipsHtml}</div>
      `;

      partyBox.querySelectorAll("[data-remove-party]").forEach((btn) => {
        btn.addEventListener("click", () => {
          togglePartyMember(btn.getAttribute("data-remove-party"));
        });
      });
    }

    // 候補者カード一覧
    polGrid.innerHTML = "";
    GAME_DATA.politicians.forEach((pol) => {
      const inParty = state.myParty.includes(pol.id);
      const solvableIssues = getIssuesSolvedByPolitician(pol.id);

      const issueButtonsHtml = solvableIssues
        .map((iss) => {
          const sol = iss.solutions.find((s) => s.politicianId === pol.id);
          return `
            <button type="button" class="dex-issue-btn" data-open-issue="${iss.id}" data-pol="${pol.id}">
              <span>👾 <strong>${escapeHtml(iss.title)}</strong> → 『${escapeHtml(sol.skillName)}』</span>
              <span style="color:#fde047; font-family:var(--font-rpg); white-space:nowrap;">詳細 ▶</span>
            </button>
          `;
        })
        .join("");

      const card = document.createElement("article");
      card.className = "politician-dex-card";
      card.innerHTML = `
        <div class="dex-top-row">
          <div class="dex-avatar">${PIXEL_SVGS[pol.avatarKey] || ""}</div>
          <div class="dex-meta">
            <div class="dex-job">${escapeHtml(pol.jobClass)}</div>
            <div class="dex-name-line">
              <h3 class="dex-name">${escapeHtml(pol.fullName)}<span style="font-size:0.86rem; color:#94a3b8; margin-left:6px;">（${escapeHtml(pol.name)}）</span></h3>
              <button type="button" class="rpg-btn btn-small ${inParty ? "in-party" : ""}" data-toggle-party="${pol.id}">
                ${inParty ? "★ パーティ参加中" : "⭐ パーティに加える"}
              </button>
            </div>
            <p class="dex-catch">「${escapeHtml(pol.catchphrase)}」</p>
          </div>
        </div>

        <p class="dex-bio">${escapeHtml(pol.bio)}</p>

        <div class="dex-stats-grid" aria-label="候補者得意ステータス">
          <div class="stat-row">
            <span class="stat-label">実現スピード</span>
            <div class="stat-track"><div class="stat-fill" style="width:${pol.stats.speed}%"></div></div>
            <span>${pol.stats.speed}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">くらし密着</span>
            <div class="stat-track"><div class="stat-fill" style="width:${pol.stats.dailyLife}%"></div></div>
            <span>${pol.stats.dailyLife}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">改革・DX力</span>
            <div class="stat-track"><div class="stat-fill" style="width:${pol.stats.innovation}%"></div></div>
            <span>${pol.stats.innovation}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">施設・基盤</span>
            <div class="stat-track"><div class="stat-fill" style="width:${pol.stats.facility}%"></div></div>
            <span>${pol.stats.facility}</span>
          </div>
        </div>

        <div>
          <div class="dex-issues-title">⚔️ この候補者が解決できる住民の悩み（${solvableIssues.length}件）</div>
          <div class="dex-issue-links">${issueButtonsHtml}</div>
        </div>
      `;

      card.querySelector("[data-toggle-party]").addEventListener("click", () => {
        togglePartyMember(pol.id);
      });

      card.querySelectorAll("[data-open-issue]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openEncounterModal(btn.getAttribute("data-open-issue"), pol.id);
        });
      });

      polGrid.appendChild(card);
    });
  }

  function togglePartyMember(politicianId) {
    const pol = getPoliticianById(politicianId);
    if (!pol) return;
    const idx = state.myParty.indexOf(politicianId);
    if (idx >= 0) {
      state.myParty.splice(idx, 1);
      SoundFX.select();
      showToast(`${pol.name}をマイパーティから外しました`);
    } else {
      state.myParty.push(politicianId);
      SoundFX.partyJoin();
      showToast(`⭐ ${pol.fullName}があなたの応援マイパーティに加わった！`);
    }
    saveState();
    renderHUD();
    renderPartyAndDex();
    if (state.currentEncounter) {
      renderEncounterModalContent();
    }
  }

  // ==================== エンカウント（課題解決詳細）モーダル ====================
  function openEncounterModal(issueId, preferredPoliticianId) {
    const issue = getIssueById(issueId);
    if (!issue) return;

    SoundFX.encounter();
    const validPolId = issue.solutions.some((s) => s.politicianId === preferredPoliticianId)
      ? preferredPoliticianId
      : issue.solutions[0].politicianId;

    state.currentEncounter = {
      issueId: issue.id,
      politicianId: validPolId
    };

    document.getElementById("skill-effect-burst").hidden = true;
    renderEncounterModalContent();

    const modal = document.getElementById("encounter-modal");
    modal.hidden = false;
  }

  function renderEncounterModalContent() {
    if (!state.currentEncounter) return;
    const issue = getIssueById(state.currentEncounter.issueId);
    const solution =
      issue.solutions.find((s) => s.politicianId === state.currentEncounter.politicianId) ||
      issue.solutions[0];
    const politician = getPoliticianById(solution.politicianId);
    const solvedByPolId = state.solvedIssues[issue.id];
    const isSolvedByCurrent = solvedByPolId === politician.id;
    const isSolvedAny = Boolean(solvedByPolId);

    // 上部バッジ
    document.getElementById("modal-issue-category").textContent = issue.category;
    document.getElementById("modal-issue-area").textContent = issue.mapPosition.areaName;
    document.getElementById("modal-issue-urgency").textContent = `困り度 ${formatStars(effectiveStars(issue))}${getAreaMetric(issue.id) ? "（データ）" : ""}`;

    // モンスター側
    document.getElementById("modal-monster-name").textContent = `${issue.monsterName} Lv.${effectiveLevel(issue)}`;
    const statusPill = document.getElementById("modal-monster-status");
    const hpFill = document.getElementById("modal-monster-hp");
    const spriteEl = document.getElementById("modal-monster-sprite");

    if (isSolvedAny) {
      const solver = getPoliticianById(solvedByPolId);
      statusPill.textContent = `✨ ${solver ? solver.name : ""}の政策で解決済`;
      statusPill.classList.add("solved");
      hpFill.style.width = "0%";
      spriteEl.innerHTML = PIXEL_SVGS[issue.afterSpriteKey] || "";
      spriteEl.classList.remove("defeated");
    } else {
      statusPill.textContent = "住民を困らせ中";
      statusPill.classList.remove("solved");
      hpFill.style.width = getAreaMetric(issue.id) ? `${effectiveStars(issue) * 20}%` : "100%";
      spriteEl.innerHTML = PIXEL_SVGS[issue.monsterKey] || "";
      spriteEl.classList.remove("defeated");
    }

    document.getElementById("encounter-issue-title").textContent = `「${issue.title}」`;
    document.getElementById("modal-resident-voice").textContent = issue.residentVoice;
    const myVoices = voicesFor(issue.id);
    const vbox = document.getElementById("modal-voices");
    vbox.hidden = !myVoices.length;
    vbox.innerHTML = myVoices.length ? `<div class="evidence-title">👪 なかまの声（${myVoices.length}）</div>` : "";
    myVoices.forEach((v) => {
      const d = document.createElement("div");
      d.className = "voice-line";
      d.textContent = `${v.who}${v.text ? "：「" + v.text + "」" : "も こまっている"}`;
      vbox.appendChild(d);
    });
    const evidenceEl = document.getElementById("modal-evidence");
    const evidenceHtml = buildEvidenceHtml(issue);
    evidenceEl.innerHTML = evidenceHtml;
    evidenceEl.hidden = !evidenceHtml;
    const area = getSelectedArea();
    document.getElementById("modal-issue-area").textContent = area ? `📍 ${area.name}` : issue.mapPosition.areaName;

    // 候補者切替タブ
    const tabsContainer = document.getElementById("modal-solver-tabs");
    tabsContainer.innerHTML = "";
    issue.solutions.forEach((sol) => {
      const pol = getPoliticianById(sol.politicianId);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `solver-tab-btn ${pol.id === politician.id ? "active" : ""}`;
      btn.innerHTML = `
        <div class="solver-tab-avatar">${PIXEL_SVGS[pol.avatarKey] || ""}</div>
        <div style="text-align:left; line-height:1.2;">
          <div>${escapeHtml(pol.name)}</div>
          <div style="font-size:0.72rem; opacity:0.88;">${escapeHtml(sol.shortMapPolicy.replace(/\n/g, ""))}</div>
        </div>
      `;
      btn.addEventListener("click", () => {
        SoundFX.select();
        state.currentEncounter.politicianId = pol.id;
        document.getElementById("skill-effect-burst").hidden = true;
        renderEncounterModalContent();
      });
      tabsContainer.appendChild(btn);
    });

    // 選択中候補者プロフィール
    document.getElementById("modal-pol-avatar").innerHTML = PIXEL_SVGS[politician.avatarKey] || "";
    document.getElementById("modal-pol-class").textContent = politician.jobClass;
    document.getElementById("modal-pol-name").textContent = `${politician.fullName}（${politician.name}）`;
    document.getElementById("modal-pol-catch").textContent = `「${politician.catchphrase}」`;

    const partyBtn = document.getElementById("modal-party-toggle-btn");
    const inParty = state.myParty.includes(politician.id);
    partyBtn.textContent = inParty ? "★ パーティ参加中" : "⭐ パーティに加える";
    partyBtn.className = `rpg-btn btn-small ${inParty ? "in-party" : ""}`;
    partyBtn.onclick = () => togglePartyMember(politician.id);

    // 政策詳細＆メリット（Before/After）
    document.getElementById("modal-skill-title").textContent = `『${solution.skillName}』`;
    document.getElementById("modal-how-to-solve").textContent = solution.howToSolve;
    document.getElementById("modal-easy").textContent = solution.easy ? `かんたんに言うと：${solution.easy}` : "";
    document.getElementById("modal-easy").hidden = !solution.easy;
    const mpAvail = remainingMP(issue.id);
    const costEl = document.getElementById("modal-skill-cost");
    costEl.textContent = solution.cost ? `💧 使う予算MP：${solution.cost}（のこり ${mpAvail}）` : "";
    costEl.classList.toggle("short", Boolean(solution.cost) && solution.cost > mpAvail && !isSolvedByCurrent);
    document.getElementById("modal-how-realized").textContent = solution.howRealized;
    document.getElementById("modal-before-pain").textContent = issue.beforePain;
    document.getElementById("modal-user-benefit").textContent = solution.userBenefit;

    // 解決をやめる（予算MPを返す）
    const undoBtn = document.getElementById("undo-solve-btn");
    undoBtn.hidden = !isSolvedAny;
    undoBtn.onclick = () => {
      delete state.solvedIssues[issue.id];
      saveState();
      SoundFX.select();
      showToast("解決をやめて、予算MPをもどしたよ");
      renderHUD();
      renderMap();
      renderQuestCards();
      renderEncounterModalContent();
    };

    // 実行コマンドボタン
    const execBtn = document.getElementById("execute-policy-btn");
    if (isSolvedByCurrent) {
      execBtn.textContent = "🗺️ 解決済み！変化した街のマップを見に行く";
      execBtn.onclick = () => {
        closeEncounterModal();
        switchTab("map");
      };
    } else if (isSolvedAny) {
      execBtn.textContent = `⚡ ${politician.name}の政策スキルに切り替えて解決する！`;
      execBtn.onclick = () => executePolicySolution(issue, politician, solution);
    } else {
      execBtn.textContent = `⚡ ${politician.name}の政策スキルを発動して悩みを解決する！（街の変化を見る）`;
      execBtn.onclick = () => executePolicySolution(issue, politician, solution);
    }
  }

  function executePolicySolution(issue, politician, solution) {
    const cost = solution.cost || 0;
    const avail = remainingMP(issue.id);
    if (cost > avail) {
      SoundFX.select();
      showToast(`💧 予算MPが足りない！（${cost}いるけど、のこり${avail}）ほかの解決をやめるか、MPの少ない政策をえらぼう`);
      document.getElementById("guide-message").textContent =
        "「市のお金にはかぎりがあるんだ。全部のモンスターはたおせないから、どれを先にたおすか考えよう！解決ずみのモンスターをえらぶと、やめることもできるよ」";
      return;
    }
    SoundFX.fanfare();
    state.solvedIssues[issue.id] = politician.id;
    saveState();

    // バトル演出：モンスターHPゼロ＆解決バースト表示
    const hpFill = document.getElementById("modal-monster-hp");
    const burst = document.getElementById("skill-effect-burst");
    const spriteEl = document.getElementById("modal-monster-sprite");

    hpFill.style.width = "0%";
    spriteEl.classList.add("defeated");
    burst.hidden = false;

    // ナビゲーターメッセージと冒険ログの更新
    document.getElementById("guide-message").innerHTML =
      `🎉 <strong>${escapeHtml(politician.name)}</strong>の政策スキル<strong>『${escapeHtml(solution.skillName)}』</strong>が発動！ ${escapeHtml(solution.afterMapMessage)}`;
    const logText = document.getElementById("adventure-log-text");
    if (logText) {
      logText.textContent = `✨ クエスト達成！ ${solution.afterMapMessage}`;
    }

    renderHUD();
    renderMap();
    renderQuestCards();
    showToast(`🎉 悩み解決！ ${issue.afterLabel}`);

    setTimeout(() => {
      if (state.currentEncounter && state.currentEncounter.issueId === issue.id) {
        renderEncounterModalContent();
      }
    }, 650);
  }

  function closeEncounterModal() {
    document.getElementById("encounter-modal").hidden = true;
    state.currentEncounter = null;
  }

  // ==================== 🧭 30秒！自分の悩み逆引き診断モーダル ====================
  function openDiagnosisModal() {
    SoundFX.select();
    renderDiagnosisChecklist();
    document.getElementById("diagnosis-results").hidden = true;
    document.getElementById("diagnosis-modal").hidden = false;
  }

  function closeDiagnosisModal() {
    document.getElementById("diagnosis-modal").hidden = true;
  }

  function renderDiagnosisChecklist() {
    const list = document.getElementById("diagnosis-checklist");
    if (!list) return;
    list.innerHTML = "";

    GAME_DATA.issues.forEach((issue) => {
      const checked = state.diagnosisSelected.has(issue.id);
      const label = document.createElement("label");
      label.className = `diag-check-card ${checked ? "checked" : ""}`;
      label.innerHTML = `
        <input type="checkbox" value="${issue.id}" ${checked ? "checked" : ""} />
        <div class="diag-icon">${PIXEL_SVGS[issue.monsterKey] || ""}</div>
        <div>
          <div style="font-size:0.72rem; color:#7dd3fc; font-family:var(--font-rpg);">${escapeHtml(issue.category)}</div>
          <div class="diag-label-title">${escapeHtml(issue.title)}</div>
        </div>
      `;
      const input = label.querySelector("input");
      input.addEventListener("change", () => {
        SoundFX.select();
        if (input.checked) {
          state.diagnosisSelected.add(issue.id);
        } else {
          state.diagnosisSelected.delete(issue.id);
        }
        label.classList.toggle("checked", input.checked);
      });
      list.appendChild(label);
    });
  }

  function runTroubleDiagnosis() {
    const resultsEl = document.getElementById("diagnosis-results");
    if (!resultsEl) return;

    if (state.diagnosisSelected.size === 0) {
      showToast("悩みを1つ以上チェックしてください！");
      return;
    }

    SoundFX.fanfare();
    const selectedIssues = GAME_DATA.issues.filter((i) => state.diagnosisSelected.has(i.id));

    // 各候補者が選択された悩みをいくつ解決できるか集計
    const rankings = GAME_DATA.politicians
      .map((pol) => {
        const matchedSolutions = [];
        selectedIssues.forEach((iss) => {
          const sol = iss.solutions.find((s) => s.politicianId === pol.id);
          if (sol) {
            matchedSolutions.push({ issue: iss, solution: sol });
          }
        });
        return {
          politician: pol,
          matchCount: matchedSolutions.length,
          matchRate: Math.round((matchedSolutions.length / selectedIssues.length) * 100),
          matchedSolutions
        };
      })
      .filter((r) => r.matchCount > 0)
      .sort((a, b) => b.matchCount - a.matchCount);

    const medals = ["🥇 相性No.1", "🥈 相性No.2", "🥉 相性No.3", "🎖️ 候補"];

    resultsEl.innerHTML = `
      <h4 style="margin: 0 0 12px; font-family: var(--font-rpg); color: #fde047; font-size: 1.08rem;">
        ✨ あなたが選んだ ${selectedIssues.length} 件の悩みを解決してくれる候補者ランキング
      </h4>
      ${rankings
        .map((r, idx) => {
          const pol = r.politician;
          const inParty = state.myParty.includes(pol.id);
          const benefitsHtml = r.matchedSolutions
            .map(
              ({ issue, solution }) => `
              <li>
                <strong>【${escapeHtml(issue.title)}】</strong><br/>
                👉 政策『${escapeHtml(solution.skillName)}』により：<span style="color:#fef08a;">${escapeHtml(solution.userBenefit)}</span>
                <button type="button" class="rpg-btn btn-small" style="margin-left:6px; padding:2px 8px; font-size:0.74rem;" data-diag-jump="${issue.id}" data-diag-pol="${pol.id}">詳しく見る</button>
              </li>
            `
            )
            .join("");

          return `
            <div class="diag-rank-card ${idx === 0 ? "rank-1" : ""}">
              <div class="diag-rank-header">
                <div class="diag-cand-info">
                  <div class="diag-cand-avatar">${PIXEL_SVGS[pol.avatarKey] || ""}</div>
                  <div>
                    <div style="font-family:var(--font-rpg); font-size:0.8rem; color:#fde047;">
                      ${medals[idx] || "候補"} ― 選んだ悩みの ${r.matchCount}/${selectedIssues.length} 件（${r.matchRate}%）を解決！
                    </div>
                    <div style="font-size:1.1rem; font-weight:900;">${escapeHtml(pol.fullName)} <span style="font-size:0.8rem; color:#93c5fd;">${escapeHtml(pol.jobClass)}</span></div>
                  </div>
                </div>
                <button type="button" class="rpg-btn btn-small ${inParty ? "in-party" : ""}" data-diag-party="${pol.id}">
                  ${inParty ? "★ パーティ参加中" : "⭐ パーティに加える"}
                </button>
              </div>
              <div style="font-family:var(--font-rpg); font-size:0.78rem; color:#4ade80; margin-bottom:4px;">
                🎁 この人が当選したときのあなたへの具体的メリット：
              </div>
              <ul class="diag-benefit-list">${benefitsHtml}</ul>
            </div>
          `;
        })
        .join("")}
    `;

    resultsEl.querySelectorAll("[data-diag-party]").forEach((btn) => {
      btn.addEventListener("click", () => {
        togglePartyMember(btn.getAttribute("data-diag-party"));
        runTroubleDiagnosis();
      });
    });

    resultsEl.querySelectorAll("[data-diag-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const issueId = btn.getAttribute("data-diag-jump");
        const polId = btn.getAttribute("data-diag-pol");
        closeDiagnosisModal();
        openEncounterModal(issueId, polId);
      });
    });

    resultsEl.hidden = false;
  }

  // ==================== タブ切替制御 ====================
  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".rpg-tab").forEach((btn) => {
      const isMatch = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    document.getElementById("panel-map").hidden = tabName !== "map";
    document.getElementById("panel-quests").hidden = tabName !== "quests";
    document.getElementById("panel-party").hidden = tabName !== "party";
    document.getElementById("panel-data").hidden = tabName !== "data";
    if (tabName === "data") renderDataPanel();
  }

  // ==================== 初期化・イベントバインド ====================
  function init() {
    loadState();

    // ヒーローアイコンをセット
    document.getElementById("guide-hero-icon").innerHTML = PIXEL_SVGS.hero;
    document.getElementById("map-hero-sprite").innerHTML = PIXEL_SVGS.hero;

    // タブ切替イベント
    document.querySelectorAll(".rpg-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.select();
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    // マップ上の政策吹き出し一括表示トグル
    const policyToggle = document.getElementById("show-all-policies-toggle");
    policyToggle.checked = state.showAllPoliciesOnMap;
    policyToggle.addEventListener("change", () => {
      SoundFX.select();
      state.showAllPoliciesOnMap = policyToggle.checked;
      renderMap();
    });

    // クエスト検索・状態フィルタ
    document.getElementById("quest-search-input").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderQuestCards();
    });

    document.getElementById("quest-status-filter").addEventListener("change", (e) => {
      SoundFX.select();
      state.statusFilter = e.target.value;
      renderQuestCards();
    });

    // 上部ボタン（効果音トグル・リセット・悩み診断）
    document.getElementById("toggle-furigana-btn").addEventListener("click", () => {
      state.furigana = !state.furigana;
      SoundFX.select();
      saveState();
      renderHUD();
    });

    document.getElementById("toggle-sound-btn").addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      if (state.soundEnabled) SoundFX.select();
      saveState();
      renderHUD();
    });

    document.getElementById("reset-progress-btn").addEventListener("click", () => {
      SoundFX.select();
      state.solvedIssues = {};
      saveState();
      renderHUD();
      renderMap();
      renderQuestCards();
      document.getElementById("guide-message").innerHTML =
        "「街の状態を最初に戻したよ！もう一度気になる<strong>『悩みの吹き出し（モンスター）』</strong>をクリックして、他の候補者の解決アプローチも試してみよう！」";
      showToast("🔄 街の悩み状態をリセットしました");
    });

    document.getElementById("open-diagnosis-btn").addEventListener("click", openDiagnosisModal);
    document.getElementById("open-diagnosis-from-party-btn").addEventListener("click", openDiagnosisModal);
    document.getElementById("run-diagnosis-btn").addEventListener("click", runTroubleDiagnosis);

    // モーダルを閉じる処理
    document.getElementById("close-encounter-btn").addEventListener("click", closeEncounterModal);
    document.getElementById("close-encounter-footer-btn").addEventListener("click", closeEncounterModal);
    document.getElementById("close-diagnosis-btn").addEventListener("click", closeDiagnosisModal);

    document.getElementById("encounter-modal").addEventListener("click", (e) => {
      if (e.target.id === "encounter-modal") closeEncounterModal();
    });
    document.getElementById("diagnosis-modal").addEventListener("click", (e) => {
      if (e.target.id === "diagnosis-modal") closeDiagnosisModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!document.getElementById("encounter-modal").hidden) closeEncounterModal();
        if (!document.getElementById("diagnosis-modal").hidden) closeDiagnosisModal();
        if (!document.getElementById("area-map-modal").hidden) closeAreaMap();
        if (!document.getElementById("voice-modal").hidden) closeVoiceModal();
      }
    });

    initAreaSelector();
    initAreaPickers();
    initVoices();

    // 初回描画
    renderHUD();
    renderMap();
    renderCategoryChips();
    renderQuestCards();
    renderPartyAndDex();
  }

  function renderAll() {
    renderHUD();
    renderMap();
    renderQuestCards();
    renderPartyAndDex();
    if (state.activeTab === "data") renderDataPanel();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
