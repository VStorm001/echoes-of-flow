(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. 常數、兩組真實主題包、原理卡（短、客觀、無雞湯）
  // ---------------------------------------------------------------------------
  const SAVE_KEY = "perma_field_lab_v4";
  const BACKUP_KEY = "perma_field_lab_corrupt_backup";
  const SCHEMA_VERSION = 4;
  const MAX_CODE_LEN = 480;
  const MAX_PEER_CARDS = 20;
  const PEER_PREFIX = "perma-lab-";

  const DAYS = [
    { key: "p", code: "P", num: "01", short: "快篩歸因" },
    { key: "e", code: "E", num: "02", short: "即時心流" },
    { key: "r", code: "R", num: "03", short: "對話分支" },
    { key: "m", code: "M", num: "04", short: "價值取捨" },
    { key: "a", code: "A", num: "05", short: "阻礙演練" }
  ];

  const PRINCIPLES = {
    p: {
      title: "Martin Seligman「三件好事」& 情緒持續性",
      body: "不評論哪種紓壓方式比較高尚；研究真正區分的是「短暫感官刺激」與「可重複、具掌控感或關係支持的正向細節」。多問一句「為什麼會發生」，能減少大腦只盯著壞事的負向偏誤。",
      try: "睡前記下 1 件今天具體發生的小事，並補上它發生的原因。"
    },
    e: {
      title: "Mihaly Csikszentmihalyi「心流通道」",
      body: "任務難度遠高於能力會焦慮，遠低於能力會無聊。把差距控制在 |挑戰−能力| ≤ 1，並把「真急件」與「假急件」分開處理，就能延長連續專注時間。",
      try: "下次拖延時，先把第一步縮小成 15 分鐘內能完成的小段落，並關掉非緊急群組。"
    },
    r: {
      title: "Shelly Gable「積極建構式回應 (ACR)」",
      body: "每種回應沒有絕對對錯，但會帶來不同走向：積極建構（呼應情緒＋問具體細節）最能展開下一輪對話；潑冷水或轉移話題往往會讓對方提早收話。",
      try: "朋友或同事分享好消息時，先問一個具體細節，暫時別急著給建議。"
    },
    m: {
      title: "個人價值一致率（Values Alignment）",
      body: "系統不替你決定什麼有意義，而是計算「你的精力實際花了幾成在你自己選的 2 個價值上」。高度消耗卻與價值無關，才是多數倦怠的來源。",
      try: "這週先在行事曆留 30 分鐘給自己重視的事，而不是等忙完再說。"
    },
    a: {
      title: "Gabrielle Oettingen「WOOP 與 If-Then 計畫」",
      body: "比起空泛打氣，事先講清楚內在阻礙並配上一句「如果…我就先做…」，遇到誘惑當下更容易直接啟動第一步。",
      try: "把剛演練完的 If-Then 計畫存進手機備忘錄，本週實際試用一次。"
    }
  };

  const PACKS = {
    campus: {
      id: "campus",
      name: "期末專題週",
      day1Intro: "週一晚：期末專題初稿被助教退回修改。請依序將這 5 則今晚發生的事分類：左＝「短暫刺激／反芻」、右＝「可持續的正向資源」。",
      pCards: [
        { id: "c1", text: "滑短影音 40 分鐘，暫時忘記報告要重改的壓力", sustain: false, note: "短暫轉移注意力，關掉螢幕後壓力依然存在。" },
        { id: "c2", text: "我提前 3 天交初稿，被退回後還有充足時間修改", sustain: true, note: "具體的時間規劃優勢，能延續掌控感。", causeBest: "自己的提前安排留出了緩衝", causeOpts: ["剛好這次助教晚看", "自己的提前安排留出了緩衝", "其實也沒什麼用"] },
        { id: "c3", text: "腦中一直重播評語「這段邏輯太爛」，卡了 20 分鐘沒動筆", sustain: false, note: "反芻不會產出修正方案，只會拉高壓力。" },
        { id: "c4", text: "私訊組員請他花 5 分鐘看報告大綱，他立刻回 OK", sustain: true, note: "同時包含主動求助與真實的關係支持。", causeBest: "主動開口並說清楚需要什麼幫忙", causeOpts: ["他今天剛好很閒", "主動開口並說清楚需要什麼幫忙", "下次不想再欠人情"] },
        { id: "c5", text: "買了一杯大杯手搖飲料加鹹酥雞壓驚", sustain: false, note: "即時的感官愉悅退得快，較難建立長期情緒穩定。" }
      ],
      eTaskName: "專題資料重整",
      rChat: {
        from: "組員小陳",
        open: "「我把最難的那張數據圖做出來了，剛試跑簡報超順！」",
        r1: [
          { style: "AC", label: "積極建構", text: "「太猛了吧！你卡兩天那段是怎麼突然打通的？」", temp: +25, next: "「我換成比較直覺的長條疊加圖！那你那邊的結論段落，要不要我順便幫你對一下格式？」", alive: true },
          { style: "PC", label: "被動建構", text: "「不錯喔，辛苦啦。」", temp: +5, next: "「嗯嗯，謝啦。那剩下你負責的部分 OK 了嗎？」", alive: true },
          { style: "AD", label: "積極破壞", text: "「可是老師不是最挑字太多嗎？這張感覺上台會被問爆。」", temp: -30, next: "「……好吧，那你再改吧。」（對話提早結束）", alive: false },
          { style: "PD", label: "被動破壞", text: "「讚，對了你明天午餐要吃學餐嗎？」", temp: -18, next: "「還沒決定，我先去忙了。」（對話冷掉）", alive: false }
        ],
        r2: [
          { style: "AC", label: "積極建構", text: "「好啊超感謝！那我們晚上花 10 分鐘順一下報告流程，把你那張圖放進開場重點。」", temp: +20, outcome: "對話深度拉滿，組員主動加入協助你的段落。" },
          { style: "PC", label: "被動建構", text: "「好，晚點檔案我再傳給你。」", temp: +5, outcome: "維持基本合作，但沒有更進一步交流。" },
          { style: "AD", label: "積極破壞", text: "「不用啦，你先把你自己那段的結論補完就好。」", temp: -20, outcome: "好意被擋回，組員轉回各做各的。" }
        ]
      },
      mBoundary: {
        msg: "另一組的朋友傳訊：「我們這組缺人，今晚能幫我們排 4 頁簡報版面嗎？（耗 3 點精力）」",
        opts: [
          { id: "accept", label: "硬接下來（精力 −3，信任 +8，壓力 +10）", energy: -3, trust: 8, stress: 10, note: "維持了友情，但擠壓到你自己真正重要的事。" },
          { id: "negotiate", label: "協商界線：先給範本、請他明天自己套入（精力 −1，信任 +5，壓力 +0）", energy: -1, trust: 5, stress: 0, note: "兼顧善意與自我負荷，是最可持續的界線方式。" },
          { id: "decline", label: "直接拒絕：這週我自己的進度也排滿了（精力 +0，信任 −3，壓力 −5）", energy: 0, trust: -3, stress: -5, note: "守住時間，但短期對方可能有點失落。" }
        ]
      }
    },
    work: {
      id: "work",
      name: "職場提案週",
      day1Intro: "週一晚：客戶臨時退回提案方向。請依序將這 5 則今晚發生的事分類：左＝「短暫刺激／反芻」、右＝「可持續的正向資源」。",
      pCards: [
        { id: "w1", text: "一直重看會議紀錄裡那句「不夠亮眼」，越看越焦慮", sustain: false, note: "重複反芻只增加焦慮，不會產生新的修改方向。" },
        { id: "w2", text: "同事私訊回饋：「上一版簡報的架構其實很穩，只要重寫開場」", sustain: true, note: "具體的同儕回饋，幫助你看清哪些部分值得保留。", causeBest: "平常有建立坦誠協作的習慣", causeOpts: ["他只是客套安慰我", "平常有建立坦誠協作的習慣", "沒什麼特別意義"] },
        { id: "w3", text: "邊追劇邊滑網拍 1 小時麻痺腦袋，什麼都沒想", sustain: false, note: "短暫逃避感官刺激，隔天早上疲憊依然存在。" },
        { id: "w4", text: "趁記憶清楚花 10 分鐘記下客戶真正要改的 2 個重點", sustain: true, note: "把模糊挫折轉成明確需求，直接降低失控感。", causeBest: "主動把情緒轉成可處理的具體資訊", causeOpts: ["剛好今天提早散會", "主動把情緒轉成可處理的具體資訊", "只是白費工夫"] },
        { id: "w5", text: "喝兩杯冰美式硬撐到半夜，邊焦躁邊把整份簡報重改", sustain: false, note: "高強度消耗精力，容易讓隔天陷入焦慮過載。" }
      ],
      eTaskName: "客戶簡報改版",
      rChat: {
        from: "同事阿琳",
        open: "「我剛剛拿你提的數據切入角度去問主管，她居然點頭說可以往這個方向做！」",
        r1: [
          { style: "AC", label: "積極建構", text: "「真的嗎！你是怎麼用那個例子切入的？太強了！」", temp: +25, next: "「我就先放一張失敗成本對比圖！這段簡報要不要一起掛名上去報告？」", alive: true },
          { style: "PC", label: "被動建構", text: "「讚耶，不錯喔。」", temp: +5, next: "「嗯嗯，明天開會前我再整理一下。」", alive: true },
          { style: "AD", label: "積極破壞", text: "「她每次前面都說可以，後面還不是會全部翻盤。」", temp: -30, next: "「……也是啦，那我先不弄了。」（對話提早結束）", alive: false },
          { style: "PD", label: "被動破壞", text: "「好喔，對了我們下午要團購飲料嗎？」", temp: -18, next: "「都可以，我先回信。」（對話冷掉）", alive: false }
        ],
        r2: [
          { style: "AC", label: "積極建構", text: "「好啊！我負責整理數據來源，你帶故事線，這樣報告最有說服力。」", temp: +20, outcome: "成功促成實質協作，雙方對專案更有投入感。" },
          { style: "PC", label: "被動建構", text: "「你掛名就好啦，我沒差。」", temp: +2, outcome: "關係平穩，但錯過了共同建立成就的機會。" },
          { style: "AD", label: "積極破壞", text: "「先別高興太早，後面要改的細節還一大堆。」", temp: -20, outcome: "合作熱情下降，回到各自防備。" }
        ]
      },
      mBoundary: {
        msg: "別部門臨時丟來一份非你份內的表格：「明天中午前幫我補一下欄位？（耗 3 點精力）」",
        opts: [
          { id: "accept", label: "硬接下來（精力 −3，信任 +8，壓力 +10）", energy: -3, trust: 8, stress: 10, note: "對方很感謝，但你晚上的核心任務會被擠壓。" },
          { id: "negotiate", label: "協商界線：請他先給欄位說明、排週五處理（精力 −1，信任 +5，壓力 +0）", energy: -1, trust: 5, stress: 0, note: "保留協助意願，同時說清楚你的合理優先順序。" },
          { id: "decline", label: "直接拒絕：這不在我本週排程內（精力 +0，信任 −3，壓力 −5）", energy: 0, trust: -3, stress: -5, note: "守住精力，但短期合作熱度可能稍微降溫。" }
        ]
      }
    }
  };

  const E_INTERRUPTS = [
    { src: "群組推播", msg: "「晚上要吃拉麵還是滷味？」", urgent: false },
    { src: "購物通知", msg: "「限時 2 小時！免運券快到期」", urgent: false },
    { src: "急件確認", msg: "「明天會議提早半小時，先傳簡報檔！」", urgent: true },
    { src: "社群紅點", msg: "「有 3 個人讚了你的限時動態」", urgent: false }
  ];

  const M_VALUES = [
    { id: "growth", label: "深度學習" },
    { id: "bond", label: "陪伴關係" },
    { id: "contrib", label: "實際貢獻" },
    { id: "health", label: "照顧健康" },
    { id: "craft", label: "作品品質" }
  ];

  const M_TASKS = [
    { id: "t1", text: "整理半頁重點筆記，幫夥伴／新人少踩一個雷", cost: 3, values: ["contrib", "bond"] },
    { id: "t2", text: "出席一場其實有點期待的交流聚餐", cost: 3, values: ["bond", "contrib"] },
    { id: "t3", text: "關掉通知 40 分鐘，專心把報告最關鍵的段落改完成", cost: 3, values: ["craft", "growth"] },
    { id: "t4", text: "把手機放進包包，陪家人或好友專心吃一頓飯", cost: 2, values: ["bond"] },
    { id: "t5", text: "每 5 分鐘焦慮重刷信箱和群組，怕漏掉訊息", cost: 2, values: [] },
    { id: "t6", text: "去散步或運動 30 分鐘，讓身體從緊繃中鬆開", cost: 2, values: ["health"] },
    { id: "t7", text: "花 25 分鐘練習一個一直想學的新技能（英文／工具等）", cost: 2, values: ["growth", "craft"] }
  ];

  // ---------------------------------------------------------------------------
  // 2. 狀態管理與存檔容錯
  // ---------------------------------------------------------------------------
  function defaultState(packId = "campus") {
    return {
      v: SCHEMA_VERSION,
      theme: "light",
      soundOn: true,
      mode: "solo", // "solo" | "duo" | "room"
      packId,
      players: ["旅人 A", "旅人 B"],
      activeDay: 0,
      done: { p: false, e: false, r: false, m: false, a: false },
      week: { stress: 40, focus: 50, trust: 50, energy: 10 },
      choicesLog: [],
      p: { idx: 0, right: [], left: [], causes: {}, causeStep: false, hits: 0, causeHits: 0, done: false },
      e: { running: false, finished: false, timeLeft: 35, flowSec: 0, totalSec: 35, tasksDone: 0, maxStreak: 0, level: 2, intOk: 0, intTotal: 0, bestTasks: 0 },
      r: { turn: 0, temp: 50, log: [], ended: false, styleUsed: [], realEvent: "", realReply: "", realRating: 0, phase: "npc" },
      m: { values: [], tasks: [], boundaryChoice: null, submitted: false, alignPct: 0, maxEnergy: 10 },
      a: { goalId: "", obsId: "", wish: "", outcome: "", obstacle: "", plan: "", drillDone: false, drillDefended: 0, drillTotal: 0, drillLog: [] },
      peerCards: []
    };
  }

  let corruptMsg = "";
  let hasSave = false;

  function loadState() {
    let raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch { return defaultState(); }
    if (!raw) return defaultState();
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== SCHEMA_VERSION) throw new Error("存檔版本不相容");
      hasSave = true;
      const base = defaultState(parsed.packId && PACKS[parsed.packId] ? parsed.packId : "campus");
      return {
        ...base,
        ...parsed,
        done: { ...base.done, ...(parsed.done || {}) },
        week: { ...base.week, ...(parsed.week || {}) },
        p: { ...base.p, ...(parsed.p || {}) },
        e: { ...base.e, ...(parsed.e || {}), running: false },
        r: { ...base.r, ...(parsed.r || {}) },
        m: { ...base.m, ...(parsed.m || {}) },
        a: { ...base.a, ...(parsed.a || {}) },
        peerCards: Array.isArray(parsed.peerCards) ? parsed.peerCards.slice(0, MAX_PEER_CARDS) : []
      };
    } catch (err) {
      try { localStorage.setItem(BACKUP_KEY, raw.slice(0, 4000)); } catch {}
      corruptMsg = `偵測到舊版或異常存檔，已自動備份原字串並重新初始化（${err.message}）。`;
      return defaultState();
    }
  }

  function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {}
  }

  let state = loadState();
  let activeTimers = [];
  let flowRuntime = null;
  let drillRuntime = null;

  // WebRTC PeerJS state
  let peerObj = null;
  let peerConn = null;
  let roomCode = "";
  let roomRole = ""; // "host" | "guest" | ""
  let roomConnected = false;
  let roomStatus = "尚未建立連線（若所在網路限制 WebRTC，可隨時改用「02 同機雙人」或「分享碼」）。";

  function stopTimers() {
    for (const id of activeTimers) {
      clearInterval(id);
      clearTimeout(id);
    }
    activeTimers = [];
    flowRuntime = null;
    drillRuntime = null;
  }

  function trackInterval(fn, ms) {
    const id = setInterval(fn, ms);
    activeTimers.push(id);
    return id;
  }

  // ---------------------------------------------------------------------------
  // 3. 機械短音效 (Web Audio) & 觸覺微震動
  // ---------------------------------------------------------------------------
  let audioCtx = null;

  function getAudio() {
    if (!state.soundOn) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch { return null; }
  }

  function sfx(kind) {
    try {
      if (navigator.vibrate && (kind === "good" || kind === "shield" || kind === "alert" || kind === "clear")) {
        navigator.vibrate(kind === "alert" ? [15, 25, 15] : 12);
      }
    } catch {}
    const ctx = getAudio();
    if (!ctx) return;
    const play = (freq, dur, type = "square", gain = 0.035, delay = 0) => {
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(gain, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch {}
    };
    if (kind === "click") play(320, 0.045, "triangle", 0.03);
    else if (kind === "good") { play(523, 0.07, "triangle", 0.04); play(659, 0.09, "triangle", 0.04, 0.05); }
    else if (kind === "alert") play(210, 0.11, "square", 0.028);
    else if (kind === "cold") play(180, 0.16, "triangle", 0.04);
    else if (kind === "shield") play(740, 0.08, "triangle", 0.045);
    else if (kind === "clear") { play(440, 0.1, "triangle", 0.04); play(554, 0.12, "triangle", 0.04, 0.06); play(659, 0.2, "triangle", 0.04, 0.12); }
  }

  // ---------------------------------------------------------------------------
  // 4. 通用工具
  // ---------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function getPack() {
    return PACKS[state.packId] || PACKS.campus;
  }

  function showToast(msg) {
    const stack = document.getElementById("toastStack");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  function applyTheme() {
    const t = state.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    document.getElementById("themeLabel").textContent = t === "dark" ? "淺色" : "深色";
  }

  function completedCount() {
    return Object.values(state.done).filter(Boolean).length;
  }

  function principleHtml(key) {
    const p = PRINCIPLES[key];
    return `
      <div class="principle-card">
        <div class="ef-tri-strip" aria-hidden="true"><span></span><span></span><span></span></div>
        <div class="principle-body">
          <strong class="theory-title">// ${escapeHtml(p.title)}</strong>
          <p>${escapeHtml(p.body)}</p>
          <p class="principle-try"><strong>今晚可試：</strong>${escapeHtml(p.try)}</p>
        </div>
      </div>
    `;
  }

  function nextDayButton(idx) {
    if (idx < DAYS.length - 1) {
      return `<button class="ef-btn ef-btn-primary ef-cut-btn" type="button" data-go-day="${idx + 1}">Day ${DAYS[idx + 1].num}（${DAYS[idx + 1].code}）→</button>`;
    }
    return `<button class="ef-btn ef-btn-primary ef-cut-btn" type="button" id="openEndingBtn">查看本週結局 →</button>`;
  }

  function recordChoice(text) {
    state.choicesLog.push(text);
    if (state.choicesLog.length > 8) state.choicesLog.shift();
  }

  // ---------------------------------------------------------------------------
  // 5. PeerJS 跨手機即時房間同步（無後端 WebRTC）
  // ---------------------------------------------------------------------------
  function setRoomStatus(text) {
    roomStatus = text;
    const box = document.getElementById("roomStatusBox");
    if (box) box.textContent = text;
    renderChrome();
  }

  function sendPeer(payload) {
    if (peerConn && roomConnected && peerConn.open) {
      try { peerConn.send(payload); } catch {}
    }
  }

  function destroyPeer() {
    if (peerConn) { try { peerConn.close(); } catch {} peerConn = null; }
    if (peerObj) { try { peerObj.destroy(); } catch {} peerObj = null; }
    roomConnected = false;
    roomCode = "";
    roomRole = "";
    const leaveBtn = document.getElementById("leaveRoomBtn");
    if (leaveBtn) leaveBtn.classList.add("hidden");
    setRoomStatus("已中斷連線。");
  }

  function setupConn(conn) {
    peerConn = conn;
    conn.on("open", () => {
      roomConnected = true;
      state.mode = "room";
      const leaveBtn = document.getElementById("leaveRoomBtn");
      if (leaveBtn) leaveBtn.classList.remove("hidden");
      const myName = document.getElementById("myRoomName")?.value.trim().slice(0, 10) || (roomRole === "host" ? "房主" : "夥伴");
      setRoomStatus(`✓ 已連線（房號 ${roomCode} │ 角色：${roomRole === "host" ? "房主" : "夥伴"}）`);
      sendPeer({ type: "hello", name: myName, day: state.activeDay });
      showToast(`已連線至房號 ${roomCode}`);
      saveState();
      renderAll();
    });

    conn.on("data", (msg) => {
      if (!msg || typeof msg !== "object" || typeof msg.type !== "string") return;
      if (msg.type === "hello") {
        const peerName = String(msg.name || "夥伴").slice(0, 10);
        if (roomRole === "host") state.players[1] = peerName;
        else state.players[0] = peerName;
        showToast(`${peerName} 已加入房間`);
        renderChrome();
      } else if (msg.type === "day") {
        const d = Number(msg.day);
        if (Number.isInteger(d) && d >= 0 && d < DAYS.length) {
          stopTimers();
          state.activeDay = d;
          renderAll();
        }
      } else if (msg.type === "flowStart") {
        if (state.activeDay !== 1) state.activeDay = 1;
        startFlowRun(true);
      } else if (msg.type === "flowState" && flowRuntime) {
        if (Number.isFinite(msg.tasksDone)) state.e.tasksDone = Math.max(0, Math.floor(msg.tasksDone));
        if (Number.isFinite(msg.level)) flowRuntime.level = clamp(Math.round(msg.level), 1, 3);
        if (Number.isFinite(msg.streak)) flowRuntime.streak = Math.max(0, Math.floor(msg.streak));
        if (typeof msg.zone === "string") flowRuntime.zone = msg.zone.slice(0, 12);
        if (Number.isFinite(msg.flowSec)) state.e.flowSec = Math.max(0, +msg.flowSec);
        if (Number.isFinite(msg.timeLeft)) state.e.timeLeft = clamp(+msg.timeLeft, 0, FLOW_DURATION);
      } else if (msg.type === "flowFinish" && flowRuntime) {
        if (Number.isFinite(msg.tasksDone)) state.e.tasksDone = Math.max(0, Math.floor(msg.tasksDone));
        if (Number.isFinite(msg.maxStreak)) state.e.maxStreak = Math.max(0, Math.floor(msg.maxStreak));
        if (Number.isFinite(msg.flowSec)) state.e.flowSec = Math.max(0, +msg.flowSec);
        finishFlowRun(true);
      } else if (msg.type === "flowPopup" && flowRuntime && roomRole === "guest") {
        flowRuntime.popup = {
          id: `peer-${Date.now()}`,
          src: String(msg.src || "").slice(0, 16),
          msg: String(msg.msg || "").slice(0, 48),
          urgent: Boolean(msg.urgent),
          ttl: 6.0
        };
        sfx("alert");
        renderFlowLive();
      } else if (msg.type === "flowIntResult" && flowRuntime) {
        flowRuntime.popup = null;
        if (msg.ok) {
          state.e.intOk += 1;
          sfx("shield");
        } else {
          sfx("alert");
        }
        state.e.intTotal += 1;
        renderFlowLive();
      } else if (msg.type === "acrEvent") {
        state.r.realEvent = String(msg.text || "").slice(0, 90);
        state.r.realReply = "";
        state.r.realRating = 0;
        state.r.phase = "real";
        state.activeDay = 2;
        sfx("good");
        renderAll();
      } else if (msg.type === "acrReply") {
        state.r.realReply = String(msg.text || "").slice(0, 100);
        state.r.phase = "real";
        sfx("good");
        renderAll();
      } else if (msg.type === "acrRate") {
        state.r.realRating = clamp(Math.round(Number(msg.score) || 0), 1, 5);
        state.week.trust = clamp(state.week.trust + (state.r.realRating >= 4 ? 10 : state.r.realRating <= 2 ? -5 : 3), 0, 100);
        state.done.r = true;
        sfx("clear");
        saveState();
        renderAll();
      } else if (msg.type === "woopCard") {
        const card = {
          n: String(msg.n || "夥伴").slice(0, 12),
          w: String(msg.w || "").slice(0, 70),
          p: String(msg.p || "").slice(0, 90)
        };
        if (card.p) {
          state.peerCards.unshift(card);
          if (state.peerCards.length > MAX_PEER_CARDS) state.peerCards.pop();
          saveState();
          showToast(`收到 ${card.n} 的 WOOP 行動卡`);
        }
      }
    });

    conn.on("close", () => {
      roomConnected = false;
      setRoomStatus("連線已中斷（可重連或切回同機雙人模式）。");
      renderChrome();
    });
    conn.on("error", () => {
      setRoomStatus("連線發生錯誤（所在網路可能阻擋 WebRTC，可改用「02 同機雙人」）。");
    });
  }

  function ensurePeerLib() {
    if (typeof window.Peer !== "function") {
      setRoomStatus("無法載入連線模組 PeerJS（目前可能離線或被擋），請改用「02 同機雙人」或「分享碼」。");
      return false;
    }
    return true;
  }

  function createRoom() {
    if (!ensurePeerLib()) return;
    destroyPeer();
    roomRole = "host";
    roomCode = String(1000 + Math.floor(Math.random() * 9000));
    state.players[0] = document.getElementById("myRoomName")?.value.trim().slice(0, 10) || "房主";
    setRoomStatus(`建立房間中… 房號：${roomCode}`);
    try {
      peerObj = new window.Peer(PEER_PREFIX + roomCode);
      peerObj.on("open", () => {
        setRoomStatus(`等待夥伴加入… 請對方輸入房號：${roomCode}`);
        const leaveBtn = document.getElementById("leaveRoomBtn");
        if (leaveBtn) leaveBtn.classList.remove("hidden");
      });
      peerObj.on("connection", (conn) => setupConn(conn));
      peerObj.on("error", (err) => {
        setRoomStatus(`建立失敗：${err.type || "網路異常"}（可重試或改用同機雙人）。`);
      });
    } catch {
      setRoomStatus("瀏覽器不支援或阻擋 WebRTC，請改用同機雙人模式。");
    }
  }

  function joinRoom(codeRaw) {
    if (!ensurePeerLib()) return;
    const code = String(codeRaw || "").trim();
    if (!/^\d{4}$/.test(code)) {
      setRoomStatus("請輸入正確的 4 位數房號。");
      return;
    }
    destroyPeer();
    roomRole = "guest";
    roomCode = code;
    state.players[1] = document.getElementById("myRoomName")?.value.trim().slice(0, 10) || "夥伴";
    setRoomStatus(`正在連向房號 ${code}…`);
    try {
      peerObj = new window.Peer();
      peerObj.on("open", () => {
        const conn = peerObj.connect(PEER_PREFIX + code, { reliable: true });
        setupConn(conn);
      });
      peerObj.on("error", (err) => {
        setRoomStatus(`加入失敗：${err.type || "找不到該房號或網路受限"}`);
      });
    } catch {
      setRoomStatus("連線異常，請改用同機雙人模式。");
    }
  }

  // ---------------------------------------------------------------------------
  // 6. 頂部導覽與跨日狀態條渲染
  // ---------------------------------------------------------------------------
  function renderChrome() {
    applyTheme();
    document.getElementById("modeNum").textContent = state.mode === "room" ? "03" : state.mode === "duo" ? "02" : "01";
    document.getElementById("modeLabel").textContent = state.mode === "room" ? "連線" : state.mode === "duo" ? "雙人" : "單人";
    document.getElementById("doneCounter").textContent = `${completedCount()}/5`;
    document.getElementById("soundBtn").textContent = state.soundOn ? "🔊" : "🔇";

    const stressEl = document.getElementById("telStress");
    stressEl.textContent = state.week.stress;
    stressEl.parentElement.classList.toggle("tel-warn", state.week.stress >= 65);
    document.getElementById("telFocus").textContent = state.week.focus;
    document.getElementById("telTrust").textContent = state.week.trust;
    document.getElementById("telEnergy").textContent = state.week.energy;

    const nav = document.getElementById("dayNav");
    nav.innerHTML = DAYS.map((d, i) => {
      const cls = ["day-step"];
      if (state.done[d.key]) cls.push("done");
      if (i === state.activeDay) cls.push("active");
      return `
        <button type="button" class="${cls.join(" ")}" data-day="${i}" ${i === state.activeDay ? 'aria-current="step"' : ""}>
          <span class="step-k">${d.code} │ ${d.num}</span>
          <span class="step-label">${d.short}</span>
        </button>
      `;
    }).join("");

    nav.querySelectorAll("[data-day]").forEach(btn => {
      btn.addEventListener("click", () => {
        sfx("click");
        goDay(Number(btn.dataset.day));
      });
    });

    const multiBar = document.getElementById("multiBar");
    if (state.mode === "room") {
      multiBar.classList.remove("hidden");
      document.getElementById("multiTag").textContent = roomConnected ? `ROOM ${roomCode}` : "WAIT";
      document.getElementById("multiText").textContent = roomConnected
        ? `${state.players[0]} ↔ ${state.players[1]}（即時連線中 │ 你是${roomRole === "host" ? "房主" : "夥伴"}）`
        : roomStatus;
    } else if (state.mode === "duo") {
      multiBar.classList.remove("hidden");
      document.getElementById("multiTag").textContent = "CO-OP";
      document.getElementById("multiText").textContent = `同機雙人：${state.players[0]} ＋ ${state.players[1]}`;
    } else {
      multiBar.classList.add("hidden");
    }
  }

  function goDay(idx) {
    stopTimers();
    state.activeDay = clamp(idx, 0, DAYS.length - 1);
    saveState();
    renderAll();
    if (roomConnected && roomRole === "host") sendPeer({ type: "day", day: state.activeDay });
  }

  // ---------------------------------------------------------------------------
  // 7. Day 01 — P：念頭快篩（短暫刺激 vs 可持續資源）＋ 歸因
  // ---------------------------------------------------------------------------
  function renderDayP(root) {
    const pack = getPack();
    const cards = pack.pCards;
    const p = state.p;
    const curCard = !p.causeStep && !p.done ? cards[p.idx] : null;
    const sustainCards = cards.filter(c => c.sustain && p.right.includes(c.id));

    root.innerHTML = `
      <div class="ef-plate">
        <div class="plate-head">
          <div>
            <span class="ef-eyebrow">// DAY 01 │ ${escapeHtml(pack.name)}</span>
            <h2>快篩與歸因（P）</h2>
          </div>
          <span class="ef-tag ${state.done.p ? "ef-tag-active" : ""}">${state.done.p ? "DONE" : "01 / 05"}</span>
        </div>

        <div class="scenario-box">${escapeHtml(pack.day1Intro)}</div>

        ${curCard ? `
          <div class="triage-deck">
            <span class="ef-eyebrow">// EVENT ${p.idx + 1} OF ${cards.length}</span>
            <p class="triage-card-text">${escapeHtml(curCard.text)}</p>
            <div class="triage-btns">
              <button type="button" class="ef-btn ef-cut-btn" id="swipeLeftBtn">← 短暫刺激／反芻</button>
              <button type="button" class="ef-btn ef-btn-primary ef-cut-btn" id="swipeRightBtn">可持續資源 →</button>
            </div>
          </div>
          <div class="triage-track">
            <div class="track-col"><strong>LEFT │ 短期消耗</strong>${p.left.length} 則</div>
            <div class="track-col"><strong>RIGHT │ 可持續資源</strong>${p.right.length} 則</div>
          </div>
        ` : ""}

        ${p.causeStep && !p.done ? `
          <div class="sub-head">
            <h3>補上原因歸因（這件事為什麼發生？）</h3>
            <span class="sub-meta">具體可控 vs 外在運氣</span>
          </div>
          ${sustainCards.length ? sustainCards.map(c => `
            <div class="woop-step">
              <p style="font-size:14px;font-weight:700;margin-bottom:6px;">${escapeHtml(c.text)}</p>
              <div class="option-stack">
                ${c.causeOpts.map((opt, oi) => `
                  <button type="button" class="choice-card ${p.causes[c.id] === oi ? "selected" : ""}" data-citem="${c.id}" data-cidx="${oi}">
                    <span>${escapeHtml(opt)}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `).join("") : `<div class="ef-notice">這回合你沒有滑到任何可持續資源，可以直接查看結果與比較。</div>`}
          <div class="action-row">
            <button type="button" class="ef-btn ef-btn-primary ef-cut-btn" id="finishPBtn" ${sustainCards.some(c => p.causes[c.id] === undefined) ? "disabled" : ""}>結算 Day 01 →</button>
          </div>
        ` : ""}

        ${p.done ? `
          <div class="ef-notice">
            <strong>實測結果：</strong>持續性資源辨識 <strong>${p.hits} / ${cards.filter(c => c.sustain).length}</strong>；
            具體歸因 <strong>${p.causeHits} / ${Math.max(1, sustainCards.length)}</strong>。
            <p>跨日影響：目前本週壓力 <strong>${state.week.stress}</strong>（會影響明天 Day 02 心流漂移速度）。</p>
          </div>
          <details class="fold-note">
            <summary>展開查看每張卡片的區分原因</summary>
            <div class="option-stack" style="margin-top:6px;">
              ${cards.map(c => `<div class="choice-card locked-note"><span>${escapeHtml(c.text)}</span><span class="choice-meta">${c.sustain ? "可持續資源" : "短暫／反芻"} │ ${escapeHtml(c.note)}</span></div>`).join("")}
            </div>
          </details>
          ${principleHtml("p")}
          <div class="action-row">
            <button class="ef-btn ef-cut-btn" type="button" id="retryPBtn">重玩 Day 01</button>
            ${nextDayButton(0)}
          </div>
        ` : ""}
      </div>
    `;

    const handleSwipe = (isRight) => {
      if (!curCard) return;
      if (isRight) p.right.push(curCard.id);
      else p.left.push(curCard.id);
      if (isRight === curCard.sustain) {
        p.hits += 1;
        sfx("good");
      } else {
        sfx("click");
      }
      p.idx += 1;
      if (p.idx >= cards.length) p.causeStep = true;
      saveState();
      renderAll();
    };

    document.getElementById("swipeLeftBtn")?.addEventListener("click", () => handleSwipe(false));
    document.getElementById("swipeRightBtn")?.addEventListener("click", () => handleSwipe(true));

    root.querySelectorAll("[data-citem]").forEach(btn => {
      btn.addEventListener("click", () => {
        sfx("click");
        p.causes[btn.dataset.citem] = Number(btn.dataset.cidx);
        saveState();
        renderAll();
      });
    });

    document.getElementById("finishPBtn")?.addEventListener("click", () => {
      let cHits = 0;
      sustainCards.forEach(c => {
        if (c.causeOpts[p.causes[c.id]] === c.causeBest) cHits += 1;
      });
      p.causeHits = cHits;
      p.done = true;
      state.done.p = true;
      const stressDelta = cHits >= 2 ? -12 : cHits === 1 ? -4 : +10;
      state.week.stress = clamp(state.week.stress + stressDelta, 10, 100);
      recordChoice(`Day 01 快篩 ${p.hits} 項／歸因 ${cHits} 項（壓力 ${stressDelta >= 0 ? "+" : ""}${stressDelta}）`);
      sfx("clear");
      saveState();
      renderAll();
    });

    document.getElementById("retryPBtn")?.addEventListener("click", () => {
      state.p = { idx: 0, right: [], left: [], causes: {}, causeStep: false, hits: 0, causeHits: 0, done: false };
      saveState();
      renderAll();
    });
    bindNextButtons(root);
  }

  // ---------------------------------------------------------------------------
  // 8. Day 02 — E：專注衝刺（依序點數字小任務＋動態難度＋不閃爍干擾守衛）
  // ---------------------------------------------------------------------------
  const FLOW_DURATION = 35;
  const FLOW_TIERS = {
    1: { level: 1, name: "Lv.1 簡單", cols: 2, count: 4 },
    2: { level: 2, name: "Lv.2 剛好", cols: 3, count: 6 },
    3: { level: 3, name: "Lv.3 進階", cols: 3, count: 9 }
  };

  function makeShuffledNums(n) {
    const arr = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function newFlowBoard(level) {
    const tier = FLOW_TIERS[level] || FLOW_TIERS[2];
    flowRuntime.level = tier.level;
    flowRuntime.order = makeShuffledNums(tier.count);
    flowRuntime.nextNum = 1;
    flowRuntime.roundErrors = 0;
    flowRuntime.roundStartedAt = Date.now();
    flowRuntime.renderedBoardKey = "";
  }

  function updateFlowZone(lastRoundMs = null) {
    if (!flowRuntime) return;
    if (flowRuntime.level === 1 && lastRoundMs !== null && lastRoundMs < 2800 && flowRuntime.roundErrors === 0) {
      flowRuntime.fastEasyCount = (flowRuntime.fastEasyCount || 0) + 1;
      if (flowRuntime.fastEasyCount >= 1) {
        flowRuntime.zone = "無聊";
        flowRuntime.suggest = "up";
        flowRuntime.advisor = "太順了容易分心，點「+ 挑戰」升一階進入心流。";
        return;
      }
    }
    if (flowRuntime.level > 1 && flowRuntime.roundErrors >= 2) {
      flowRuntime.zone = "焦慮";
      flowRuntime.suggest = "down";
      flowRuntime.advisor = "連續誤觸代表門檻偏高，點「− 拆小」降一階穩住節奏。";
      return;
    }
    flowRuntime.zone = "FLOW";
    flowRuntime.suggest = "";
    flowRuntime.advisor = "節奏剛好！維持專注，同時分辨下方通知是否真的緊急。";
  }

  function startFlowRun(fromPeer = false) {
    stopTimers();
    const isRoomGuest = state.mode === "room" && roomConnected && roomRole === "guest";
    const startTier = state.week.stress >= 70 ? 1 : 2;
    state.e.running = true;
    state.e.finished = false;
    state.e.timeLeft = FLOW_DURATION;
    state.e.flowSec = 0;
    state.e.tasksDone = 0;
    state.e.maxStreak = 0;
    state.e.intOk = 0;
    state.e.intTotal = 0;
    state.e.level = startTier;

    flowRuntime = {
      level: startTier,
      order: [],
      nextNum: 1,
      roundErrors: 0,
      roundStartedAt: Date.now(),
      fastEasyCount: 0,
      streak: 0,
      zone: "FLOW",
      suggest: "",
      advisor: "依序點擊 01 → 02 → …，需要調整難度可隨時按「− 拆小 / + 挑戰」。",
      popup: null,
      renderedPopupId: "__init__",
      renderedBoardKey: "",
      nextPopupAt: 29,
      intIdx: 0,
      tickCount: 0,
      isRoomGuest
    };

    if (!isRoomGuest) newFlowBoard(startTier);
    if (!fromPeer && state.mode === "room" && roomConnected && roomRole === "host") {
      sendPeer({ type: "flowStart" });
    }
    sfx("click");
    renderAll();

    trackInterval(() => {
      if (!flowRuntime) return;
      flowRuntime.tickCount += 1;
      state.e.timeLeft = Math.max(0, +(state.e.timeLeft - 0.1).toFixed(1));

      if (!isRoomGuest) {
        if (flowRuntime.zone === "FLOW") {
          state.e.flowSec = +(state.e.flowSec + 0.1).toFixed(1);
        }

        if (!flowRuntime.popup && state.e.timeLeft <= flowRuntime.nextPopupAt && flowRuntime.intIdx < E_INTERRUPTS.length) {
          const tpl = E_INTERRUPTS[flowRuntime.intIdx++];
          flowRuntime.popup = { ...tpl, id: `pop-${flowRuntime.intIdx}-${Date.now()}`, ttl: 6.0 };
          flowRuntime.nextPopupAt = state.e.timeLeft - 7.8;
          if (state.mode === "room" && roomConnected) {
            sendPeer({ type: "flowPopup", src: tpl.src, msg: tpl.msg, urgent: tpl.urgent });
          } else {
            sfx("alert");
          }
        }

        if (state.mode === "room" && roomConnected && flowRuntime.tickCount % 3 === 0) {
          sendPeer({
            type: "flowState",
            tasksDone: state.e.tasksDone,
            level: flowRuntime.level,
            streak: flowRuntime.streak,
            zone: flowRuntime.zone,
            flowSec: state.e.flowSec,
            timeLeft: state.e.timeLeft
          });
        }
      }

      if (flowRuntime.popup) {
        flowRuntime.popup.ttl -= 0.1;
        if (flowRuntime.popup.ttl <= 0) {
          if (!isRoomGuest) state.e.intTotal += 1;
          flowRuntime.popup = null;
        }
      }

      renderFlowLive();

      if (state.e.timeLeft <= 0 && !isRoomGuest) {
        finishFlowRun(false);
      }
    }, 100);
  }

  function changeFlowTier(delta) {
    if (!flowRuntime || flowRuntime.isRoomGuest) return;
    const next = clamp(flowRuntime.level + delta, 1, 3);
    if (next === flowRuntime.level) return;
    flowRuntime.fastEasyCount = 0;
    newFlowBoard(next);
    state.e.level = next;
    flowRuntime.zone = "FLOW";
    flowRuntime.suggest = "";
    flowRuntime.advisor = delta > 0 ? "已升一階挑戰，保持掃描節奏。" : "已拆小任務，先找回順手的啟動感。";
    sfx("click");
    renderFlowLive();
  }

  function onSprintTileClick(num, btnEl) {
    if (!flowRuntime || flowRuntime.isRoomGuest) return;
    const tier = FLOW_TIERS[flowRuntime.level];
    if (num === flowRuntime.nextNum) {
      btnEl.classList.add("hit");
      btnEl.disabled = true;
      flowRuntime.nextNum += 1;
      sfx("click");
      const nextEl = document.getElementById("sprintNextLabel");
      if (nextEl) nextEl.textContent = flowRuntime.nextNum <= tier.count ? `NEXT: ${String(flowRuntime.nextNum).padStart(2, "0")}` : "CLEAR";

      if (flowRuntime.nextNum > tier.count) {
        const elapsedMs = Date.now() - flowRuntime.roundStartedAt;
        state.e.tasksDone += 1;
        flowRuntime.streak += 1;
        state.e.maxStreak = Math.max(state.e.maxStreak || 0, flowRuntime.streak);
        updateFlowZone(elapsedMs);
        sfx("good");
        newFlowBoard(flowRuntime.level);
        renderFlowLive();
      }
    } else {
      flowRuntime.roundErrors += 1;
      flowRuntime.streak = 0;
      btnEl.classList.add("wrong");
      setTimeout(() => btnEl.classList.remove("wrong"), 160);
      updateFlowZone(null);
      sfx("alert");
      renderFlowLive();
    }
  }

  function renderFlowLive() {
    if (!flowRuntime) return;
    const fill = document.getElementById("flowTimerFill");
    if (fill) fill.style.width = `${(state.e.timeLeft / FLOW_DURATION) * 100}%`;

    const timeEl = document.getElementById("liveTimeLeft");
    if (timeEl) timeEl.textContent = `${state.e.timeLeft.toFixed(0)}s`;
    const tasksEl = document.getElementById("liveTasksDone");
    if (tasksEl) tasksEl.textContent = `${state.e.tasksDone}`;
    const zoneEl = document.getElementById("liveZone");
    if (zoneEl) {
      zoneEl.textContent = flowRuntime.zone;
      zoneEl.parentElement.classList.toggle("in-flow", flowRuntime.zone === "FLOW");
    }
    const advEl = document.getElementById("sprintAdvisor");
    if (advEl) advEl.textContent = flowRuntime.advisor;

    const downBtn = document.getElementById("tierDownBtn");
    const upBtn = document.getElementById("tierUpBtn");
    const lblEl = document.getElementById("tierLabel");
    if (lblEl) lblEl.textContent = FLOW_TIERS[flowRuntime.level].name;
    if (downBtn) {
      downBtn.disabled = flowRuntime.level <= 1;
      downBtn.classList.toggle("tier-suggest", flowRuntime.suggest === "down");
    }
    if (upBtn) {
      upBtn.disabled = flowRuntime.level >= 3;
      upBtn.classList.toggle("tier-suggest", flowRuntime.suggest === "up");
    }

    // 只在換新棋盤時重建格線（避免點擊閃爍）
    const gridWrap = document.getElementById("sprintGridWrap");
    if (gridWrap && !flowRuntime.isRoomGuest) {
      const boardKey = `${flowRuntime.level}-${flowRuntime.order.join(",")}`;
      if (flowRuntime.renderedBoardKey !== boardKey) {
        flowRuntime.renderedBoardKey = boardKey;
        const tier = FLOW_TIERS[flowRuntime.level];
        gridWrap.innerHTML = `
          <div class="sprint-grid cols-${tier.cols}">
            ${flowRuntime.order.map(n => `
              <button type="button" class="sprint-tile" data-snum="${n}">${String(n).padStart(2, "0")}</button>
            `).join("")}
          </div>
        `;
        gridWrap.querySelectorAll("[data-snum]").forEach(btn => {
          btn.addEventListener("click", () => onSprintTileClick(Number(btn.dataset.snum), btn));
        });
        const nextEl = document.getElementById("sprintNextLabel");
        if (nextEl) nextEl.textContent = `NEXT: ${String(flowRuntime.nextNum).padStart(2, "0")}`;
      }
    }

    // 固定獨立槽位：只在 popup id 改變時重建 DOM（徹底杜絕閃爍）
    const popWrap = document.getElementById("flowPopupSlot");
    if (popWrap) {
      const p = flowRuntime.popup;
      const canHandlePopup = !(state.mode === "room" && roomConnected && roomRole === "host");
      const targetId = p ? (canHandlePopup ? p.id : `wait-${p.id}`) : "idle";

      if (flowRuntime.renderedPopupId !== targetId) {
        flowRuntime.renderedPopupId = targetId;
        if (p && canHandlePopup) {
          popWrap.innerHTML = `
            <div class="int-popup">
              <div class="int-head"><span>// ${escapeHtml(p.src)}</span><span id="intPopupTtl">${p.ttl.toFixed(1)}s</span></div>
              <p>${escapeHtml(p.msg)}</p>
              <div class="btn-pair">
                <button type="button" class="ef-btn ef-cut-btn" id="intDeferBtn">略過（非急件）</button>
                <button type="button" class="ef-btn ef-btn-primary ef-cut-btn" id="intHandleBtn">處理（真急件）</button>
              </div>
            </div>
          `;
          document.getElementById("intDeferBtn")?.addEventListener("click", () => handleFlowPopup(false));
          document.getElementById("intHandleBtn")?.addEventListener("click", () => handleFlowPopup(true));
        } else if (p && !canHandlePopup) {
          popWrap.innerHTML = `<div class="popup-idle">夥伴（守門員）正在幫你判斷彈出的通知…</div>`;
        } else {
          popWrap.innerHTML = `<div class="popup-idle">通知守衛待機中（有訊息時會在這裡穩定顯示，不會遮擋任務格）</div>`;
        }
      } else if (p && canHandlePopup) {
        const ttlEl = document.getElementById("intPopupTtl");
        if (ttlEl) ttlEl.textContent = `${Math.max(0, p.ttl).toFixed(1)}s`;
      }
    }
  }

  function handleFlowPopup(accepted) {
    if (!flowRuntime || !flowRuntime.popup) return;
    const ok = accepted === flowRuntime.popup.urgent;
    if (state.mode === "room" && roomConnected && roomRole === "guest") {
      sendPeer({ type: "flowIntResult", ok });
    }
    state.e.intTotal += 1;
    if (ok) {
      state.e.intOk += 1;
      sfx("shield");
    } else {
      flowRuntime.zone = "焦慮";
      flowRuntime.advisor = accepted ? "這是假急件，被中斷會打亂專注節奏。" : "這是真急件，忽略它會讓後續壓力變大。";
      sfx("alert");
    }
    flowRuntime.popup = null;
    renderFlowLive();
  }

  function finishFlowRun(fromPeer = false) {
    if (!fromPeer && state.mode === "room" && roomConnected && roomRole === "host") {
      sendPeer({
        type: "flowFinish",
        tasksDone: state.e.tasksDone,
        maxStreak: state.e.maxStreak,
        flowSec: state.e.flowSec
      });
    }
    stopTimers();
    state.e.running = false;
    state.e.finished = true;
    state.e.bestTasks = Math.max(state.e.bestTasks || 0, state.e.tasksDone);
    state.done.e = true;
    const ratio = clamp(state.e.flowSec / FLOW_DURATION, 0, 1);
    state.week.focus = clamp(Math.round(ratio * 100), 15, 100);
    const missed = Math.max(0, state.e.intTotal - state.e.intOk);
    state.week.energy = clamp(10 - Math.min(3, missed), 6, 10);
    state.m.maxEnergy = state.week.energy;
    recordChoice(`Day 02 專注衝刺完成 ${state.e.tasksDone} 輪（Day 04 精力上限 ${state.week.energy}）`);
    sfx("clear");
    saveState();
    renderAll();
  }

  function renderDayE(root) {
    const pack = getPack();
    const isRoom = state.mode === "room" && roomConnected;
    const isGuest = isRoom && roomRole === "guest";
    const roleLabel = isRoom
      ? (isGuest ? "你是守門員：監看夥伴專注進度，幫他擋掉假急件、放行真急件。" : "你是執行者：依序點完數字任務（01 → N），夥伴會幫你擋通知。")
      : (state.mode === "duo" ? "同機分工：一人點中央數字任務，另一人幫他處理下方通知！" : "依序點擊數字任務完成多輪衝刺，太簡單可升一階、常誤觸可拆小，並分辨下方真／假通知。");

    root.innerHTML = `
      <div class="ef-plate">
        <div class="plate-head">
          <div>
            <span class="ef-eyebrow">// DAY 02 │ ${escapeHtml(pack.eTaskName)}</span>
            <h2>專注衝刺（E）</h2>
          </div>
          <span class="ef-tag ${state.done.e ? "ef-tag-active" : ""}">${state.done.e ? "DONE" : "02 / 05"}</span>
        </div>

        <div class="scenario-box">${escapeHtml(roleLabel)}</div>

        ${!state.e.running && !state.e.finished ? `
          <p class="muted-text" style="margin-bottom:12px;">
            每局 <strong>${FLOW_DURATION} 秒</strong>，沒有懲罰或扣命。開始前目前壓力 <strong>${state.week.stress}</strong>${state.week.stress >= 70 ? "（偏高，預設從 Lv.1 簡單熱身）" : "（預設從 Lv.2 適配難度開始）"}。
          </p>
          <button type="button" class="ef-btn ef-btn-primary ef-btn-lg ef-cut-btn" id="startFlowBtn" ${isGuest ? "disabled" : ""}>
            ${isGuest ? "等待房主開始衝刺…" : `開始 ${FLOW_DURATION} 秒專注衝刺`}
          </button>
        ` : ""}

        ${state.e.running ? `
          <div class="timer-bar"><div id="flowTimerFill" class="timer-fill" style="width:${(state.e.timeLeft / FLOW_DURATION) * 100}%"></div></div>
          <div class="flow-stats-grid">
            <div class="flow-stat"><span>TIME</span><strong id="liveTimeLeft" class="ef-num">${state.e.timeLeft.toFixed(0)}s</strong></div>
            <div class="flow-stat"><span>DONE</span><strong id="liveTasksDone" class="ef-num">${state.e.tasksDone}</strong></div>
            <div class="flow-stat in-flow"><span>ZONE</span><strong id="liveZone">${flowRuntime?.zone || "FLOW"}</strong></div>
          </div>

          ${!isGuest ? `
            <div class="sprint-head">
              <span id="sprintNextLabel" class="sprint-next">NEXT: 01</span>
              <div class="tier-controls">
                <button type="button" class="tier-btn" id="tierDownBtn">− 拆小</button>
                <span id="tierLabel" class="tier-label">${FLOW_TIERS[flowRuntime?.level || 2].name}</span>
                <button type="button" class="tier-btn" id="tierUpBtn">+ 挑戰</button>
              </div>
            </div>
            <div id="sprintGridWrap"></div>
            <p id="sprintAdvisor" class="sprint-advisor">${escapeHtml(flowRuntime?.advisor || "")}</p>
          ` : `
            <div class="ef-notice"><strong>守門員視角：</strong>夥伴正在解中央任務，請專心幫他過濾下方彈出的通知。</div>
          `}

          <div id="flowPopupSlot" class="popup-slot-fixed"></div>
        ` : ""}

        ${state.e.finished ? `
          <div class="ef-notice">
            <strong>衝刺結算：</strong>完成 <strong>${state.e.tasksDone} 輪</strong>任務（最高連擊 ${state.e.maxStreak || 0}）；
            心流停留 <strong>${state.e.flowSec.toFixed(1)} / ${FLOW_DURATION} 秒</strong>；
            通知判斷正確 <strong>${state.e.intOk} / ${Math.max(1, state.e.intTotal)}</strong>。
            <p>跨日連動：Day 04 可配置精力更新為 <strong>${state.week.energy} 點</strong>。</p>
          </div>
          ${principleHtml("e")}
          <div class="action-row">
            <button type="button" class="ef-btn ef-cut-btn" id="retryFlowBtn" ${isGuest ? "disabled" : ""}>再衝刺一次</button>
            ${nextDayButton(1)}
          </div>
        ` : ""}
      </div>
    `;

    document.getElementById("startFlowBtn")?.addEventListener("click", () => startFlowRun(false));
    document.getElementById("retryFlowBtn")?.addEventListener("click", () => startFlowRun(false));
    document.getElementById("tierDownBtn")?.addEventListener("click", () => changeFlowTier(-1));
    document.getElementById("tierUpBtn")?.addEventListener("click", () => changeFlowTier(1));
    if (state.e.running && flowRuntime) {
      flowRuntime.renderedBoardKey = "";
      flowRuntime.renderedPopupId = "__init__";
      renderFlowLive();
    }
    bindNextButtons(root);
  }

  // ---------------------------------------------------------------------------
  // 9. Day 03 — R：多回合分支對話 + 真人當事人互評（解決主觀問題！）
  // ---------------------------------------------------------------------------
  function renderDayR(root) {
    const pack = getPack();
    const chat = pack.rChat;
    const isMulti = state.mode === "duo" || (state.mode === "room" && roomConnected);

    root.innerHTML = `
      <div class="ef-plate">
        <div class="plate-head">
          <div>
            <span class="ef-eyebrow">// DAY 03 │ RELATIONSHIPS &amp; ACR</span>
            <h2>對話分支與互評（R）</h2>
          </div>
          <span class="ef-tag ${state.done.r ? "ef-tag-active" : ""}">${state.done.r ? "DONE" : "03 / 05"}</span>
        </div>

        <div class="ef-seg-bar">
          <button type="button" class="ef-seg ${state.r.phase === "npc" ? "active" : ""}" data-rphase="npc">分支模擬對話</button>
          <button type="button" class="ef-seg ${state.r.phase === "real" ? "active" : ""}" data-rphase="real">真人出題互評${isMulti ? " ★" : ""}</button>
        </div>

        ${state.r.phase === "npc" ? renderDayRNpc(chat) : renderDayRReal(isMulti)}
      </div>
    `;

    root.querySelectorAll("[data-rphase]").forEach(btn => {
      btn.addEventListener("click", () => {
        sfx("click");
        state.r.phase = btn.dataset.rphase;
        renderAll();
      });
    });

    // NPC branching handlers
    root.querySelectorAll("[data-rc1]").forEach(btn => {
      btn.addEventListener("click", () => {
        const opt = chat.r1[Number(btn.dataset.rc1)];
        state.r.log = [
          { who: "them", text: chat.open },
          { who: "me", text: opt.text },
          { who: "them", text: opt.next }
        ];
        state.r.temp = clamp(50 + opt.temp, 0, 100);
        state.r.styleUsed = [opt.label];
        if (!opt.alive) {
          state.r.ended = true;
          state.done.r = true;
          state.week.trust = clamp(state.week.trust - 12, 0, 100);
          recordChoice(`Day 03 對話提早冷場（${opt.label}）`);
          sfx("cold");
        } else {
          state.r.turn = 1;
          sfx(opt.style === "AC" ? "good" : "click");
        }
        saveState();
        renderAll();
      });
    });

    root.querySelectorAll("[data-rc2]").forEach(btn => {
      btn.addEventListener("click", () => {
        const opt = chat.r2[Number(btn.dataset.rc2)];
        state.r.log.push({ who: "me", text: opt.text });
        state.r.log.push({ who: "sys", text: opt.outcome });
        state.r.temp = clamp(state.r.temp + opt.temp, 0, 100);
        state.r.styleUsed.push(opt.label);
        state.r.ended = true;
        state.done.r = true;
        const delta = opt.style === "AC" ? 12 : opt.style === "AD" ? -10 : 2;
        state.week.trust = clamp(state.week.trust + delta, 0, 100);
        recordChoice(`Day 03 對話結束（關係溫度 ${state.r.temp}）`);
        sfx(opt.style === "AC" ? "clear" : "click");
        saveState();
        renderAll();
      });
    });

    document.getElementById("resetRBtn")?.addEventListener("click", () => {
      state.r = { ...state.r, turn: 0, temp: 50, log: [], ended: false, styleUsed: [] };
      saveState();
      renderAll();
    });

    // Real-person ACR handlers
    document.getElementById("sendRealEvBtn")?.addEventListener("click", () => {
      const txt = document.getElementById("realEvInput").value.trim();
      if (!txt) return showToast("先寫一句真實發生的小事。");
      state.r.realEvent = txt;
      state.r.realReply = "";
      state.r.realRating = 0;
      if (state.mode === "room" && roomConnected) sendPeer({ type: "acrEvent", text: txt });
      sfx("good");
      saveState();
      renderAll();
    });

    document.getElementById("sendRealReplyBtn")?.addEventListener("click", () => {
      const txt = document.getElementById("realReplyInput").value.trim();
      if (!txt) return showToast("寫一句你想回給對方的話。");
      state.r.realReply = txt;
      if (state.mode === "room" && roomConnected) sendPeer({ type: "acrReply", text: txt });
      sfx("good");
      saveState();
      renderAll();
    });

    root.querySelectorAll("[data-rate]").forEach(btn => {
      btn.addEventListener("click", () => {
        const score = Number(btn.dataset.rate);
        state.r.realRating = score;
        state.week.trust = clamp(state.week.trust + (score >= 4 ? 10 : score <= 2 ? -5 : 3), 0, 100);
        state.done.r = true;
        if (state.mode === "room" && roomConnected) sendPeer({ type: "acrRate", score });
        recordChoice(`Day 03 真人互評 ${score}/5 分`);
        sfx("clear");
        saveState();
        renderAll();
      });
    });

    bindNextButtons(root);
  }

  function renderDayRNpc(chat) {
    const msgs = state.r.log.length ? state.r.log : [{ who: "them", text: chat.open }];
    return `
      <div class="temp-bar-wrap">
        <span>對話信任溫度</span>
        <div class="temp-track"><div class="temp-fill" style="width:${state.r.temp}%"></div></div>
        <span class="ef-num">${state.r.temp}</span>
      </div>
      <div class="chat-log">
        ${msgs.map(m => `<div class="chat-msg chat-${m.who}">${escapeHtml(m.text)}</div>`).join("")}
      </div>
      ${!state.r.ended && state.r.turn === 0 ? `
        <div class="option-stack">
          ${chat.r1.map((o, i) => `<button type="button" class="choice-card" data-rc1="${i}"><span>${escapeHtml(o.text)}</span></button>`).join("")}
        </div>
      ` : ""}
      ${!state.r.ended && state.r.turn === 1 ? `
        <div class="option-stack">
          ${chat.r2.map((o, i) => `<button type="button" class="choice-card" data-rc2="${i}"><span>${escapeHtml(o.text)}</span></button>`).join("")}
        </div>
      ` : ""}
      ${state.r.ended ? `
        <div class="ef-notice">
          <strong>這次對話使用的風格：</strong>${escapeHtml(state.r.styleUsed.join(" → "))}
          <p>跨日影響：目前關係信任 <strong>${state.week.trust}</strong>（≥ 60 時 Day 05 演練會解鎖夥伴支援）。</p>
        </div>
        <div class="acr-matrix">
          <div class="acr-cell ${state.r.styleUsed.includes("積極建構") ? "picked-cell" : ""}"><strong>積極建構</strong><br/>呼應情緒＋問細節</div>
          <div class="acr-cell ${state.r.styleUsed.includes("被動建構") ? "picked-cell" : ""}"><strong>被動建構</strong><br/>安全肯定但較平淡</div>
          <div class="acr-cell ${state.r.styleUsed.includes("積極破壞") ? "picked-cell" : ""}"><strong>積極破壞</strong><br/>澆冷水易冷場結束</div>
          <div class="acr-cell ${state.r.styleUsed.includes("被動破壞") ? "picked-cell" : ""}"><strong>被動破壞</strong><br/>轉移話題忽略對方</div>
        </div>
        ${principleHtml("r")}
        <div class="action-row">
          <button type="button" class="ef-btn ef-cut-btn" id="resetRBtn">回溯試另一句回覆</button>
          ${nextDayButton(2)}
        </div>
      ` : ""}
    `;
  }

  function renderDayRReal(isMulti) {
    const isGuest = state.mode === "room" && roomConnected && roomRole === "guest";
    return `
      <div class="scenario-box">
        ${isMulti ? "沒有標準答案！由<strong>當事人本人</strong>決定這句回覆有沒有讓他覺得被聽見。" : "也可以一人先寫自己的真實近況，再切換成朋友的視角練習回覆。"}
      </div>
      ${!state.r.realEvent ? `
        <div class="form-row">
          <label for="realEvInput">1. 寫下 1 件今天真的發生的好事或煩惱</label>
          <input id="realEvInput" type="text" maxlength="90" placeholder="例如：今天主管稱讚我報表清楚，但我其實超怕下一版改爆" />
        </div>
        <button type="button" class="ef-btn ef-btn-primary ef-cut-btn" id="sendRealEvBtn">送出真實情境${state.mode === "room" && roomConnected ? "到對方手機" : ""}</button>
      ` : `
        <div class="chat-log">
          <div class="chat-msg chat-them">「${escapeHtml(state.r.realEvent)}」</div>
          ${state.r.realReply ? `<div class="chat-msg chat-me">${escapeHtml(state.r.realReply)}</div>` : ""}
        </div>
        ${!state.r.realReply ? `
          <div class="form-row">
            <label for="realReplyInput">2. 由「${escapeHtml(state.players[1])}」回一句話</label>
            <input id="realReplyInput" type="text" maxlength="100" placeholder="試著先呼應情緒，再問一個具體細節…" />
          </div>
          <button type="button" class="ef-btn ef-btn-primary ef-cut-btn" id="sendRealReplyBtn">送出回覆</button>
        ` : !state.r.realRating ? `
          <div class="ef-notice">
            <strong>3. 由當事人評分：這句話有多讓你覺得「被聽見／被接住」？</strong>
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
              ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="ef-btn ef-cut-btn" data-rate="${n}" ${isGuest ? "disabled" : ""}>${n} 分</button>`).join("")}
            </div>
          </div>
        ` : `
          <div class="ef-notice"><strong>真人回饋完成：${state.r.realRating} / 5 分。</strong>這比任何系統評分都真實。</div>
          ${principleHtml("r")}
          <div class="action-row">${nextDayButton(2)}</div>
        `}
      `}
    `;
  }

  // ---------------------------------------------------------------------------
  // 10. Day 04 — M：動態個人價值一致率 ＋ 突發界線事件
  // ---------------------------------------------------------------------------
  function calcAlignment() {
    let total = 0;
    let aligned = 0;
    for (const id of state.m.tasks) {
      const t = M_TASKS.find(x => x.id === id);
      if (!t) continue;
      total += t.cost;
      if (t.values.some(v => state.m.values.includes(v))) aligned += t.cost;
    }
    return { total, aligned, pct: total ? Math.round((aligned / total) * 100) : 0 };
  }

  function renderDayM(root) {
    const pack = getPack();
    const maxE = state.m.maxEnergy || state.week.energy || 10;
    const stats = calcAlignment();

    root.innerHTML = `
      <div class="ef-plate">
        <div class="plate-head">
          <div>
            <span class="ef-eyebrow">// DAY 04 │ MEANING &amp; BOUNDARIES</span>
            <h2>價值與界線取捨（M）</h2>
          </div>
          <span class="ef-tag ${state.done.m ? "ef-tag-active" : ""}">${state.done.m ? "DONE" : "04 / 05"}</span>
        </div>

        <div class="scenario-box">
          承接 Day 02 專注狀況，你今天可用精力為 <strong>${maxE} 點</strong>。系統<strong>只用你自己選的 2 個價值</strong>來計算一致率。
        </div>

        <div class="sub-head"><h3>1. 先選 2 個你現階段最重視的價值</h3><span class="sub-meta">${state.m.values.length} / 2</span></div>
        <div class="value-chips">
          ${M_VALUES.map(v => `<button type="button" class="echo-chip ${state.m.values.includes(v.id) ? "picked" : ""}" data-mval="${v.id}" ${state.m.submitted ? "disabled" : ""}>${escapeHtml(v.label)}</button>`).join("")}
        </div>

        <div class="sub-head"><h3>2. 分配 ${maxE} 點精力</h3><span class="sub-meta">${stats.total} / ${maxE}</span></div>
        <div class="energy-meter">
          <strong class="ef-num">ENERGY</strong>
          <div class="energy-pips">
            ${Array.from({ length: maxE }, (_, i) => {
              const cls = ["energy-pip"];
              if (i < stats.total) cls.push(state.m.submitted && i < stats.aligned ? "aligned" : "used");
              return `<span class="${cls.join(" ")}"></span>`;
            }).join("")}
          </div>
        </div>
        <div class="option-stack">
          ${M_TASKS.map(t => {
            const sel = state.m.tasks.includes(t.id);
            const matched = t.values.some(v => state.m.values.includes(v));
            return `
              <button type="button" class="choice-card ${sel ? (state.m.submitted && matched ? "locked-correct" : "selected") : ""}" data-mtask="${t.id}" ${state.m.submitted ? "disabled" : ""}>
                <span>${escapeHtml(t.text)}</span>
                <span class="choice-meta">消耗 ${t.cost} 點${state.m.submitted ? ` │ ${matched ? "✓ 對齊你的選擇" : "— 不在你這次選的 2 項裡"}` : ""}</span>
              </button>
            `;
          }).join("")}
        </div>

        ${state.m.values.length === 2 && stats.total > 0 ? `
          <div class="sub-head"><h3>3. 突發界線事件</h3><span class="sub-meta">必選</span></div>
          <div class="int-popup">
            <div class="int-head"><span>// INTERRUPT</span><span>界線選擇</span></div>
            <p>${escapeHtml(pack.mBoundary.msg)}</p>
            <div class="option-stack">
              ${pack.mBoundary.opts.map(o => `
                <button type="button" class="choice-card ${state.m.boundaryChoice === o.id ? "selected" : ""}" data-mb="${o.id}" ${state.m.submitted ? "disabled" : ""}>
                  <span>${escapeHtml(o.label)}</span>
                </button>
              `).join("")}
            </div>
          </div>
        ` : ""}

        ${state.m.submitted ? `
          <div class="ef-notice">
            <strong>你的價值一致率：${state.m.alignPct}%</strong>（${stats.aligned}/${stats.total} 點）
            <p>${escapeHtml(pack.mBoundary.opts.find(o => o.id === state.m.boundaryChoice)?.note || "")}</p>
          </div>
          ${principleHtml("m")}
        ` : ""}

        <div class="action-row">
          ${state.m.submitted
            ? `<button class="ef-btn ef-cut-btn" type="button" id="retryMBtn">重新取捨</button>${nextDayButton(3)}`
            : `<button class="ef-btn ef-btn-primary ef-cut-btn" type="button" id="submitMBtn" ${state.m.values.length !== 2 || stats.total === 0 || !state.m.boundaryChoice ? "disabled" : ""}>結算 Day 04</button>`
          }
        </div>
      </div>
    `;

    root.querySelectorAll("[data-mval]").forEach(btn => {
      btn.addEventListener("click", () => {
        sfx("click");
        const id = btn.dataset.mval;
        const pos = state.m.values.indexOf(id);
        if (pos >= 0) state.m.values.splice(pos, 1);
        else if (state.m.values.length < 2) state.m.values.push(id);
        else showToast("最多選 2 個核心價值。");
        saveState();
        renderAll();
      });
    });

    root.querySelectorAll("[data-mtask]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.mtask;
        const t = M_TASKS.find(x => x.id === id);
        const pos = state.m.tasks.indexOf(id);
        if (pos >= 0) state.m.tasks.splice(pos, 1);
        else if (stats.total + t.cost <= maxE) state.m.tasks.push(id);
        else showToast("精力不足，這就是取捨。");
        sfx("click");
        saveState();
        renderAll();
      });
    });

    root.querySelectorAll("[data-mb]").forEach(btn => {
      btn.addEventListener("click", () => {
        sfx("click");
        state.m.boundaryChoice = btn.dataset.mb;
        saveState();
        renderAll();
      });
    });

    document.getElementById("submitMBtn")?.addEventListener("click", () => {
      const res = calcAlignment();
      const b = pack.mBoundary.opts.find(o => o.id === state.m.boundaryChoice);
      state.m.alignPct = res.pct;
      state.m.submitted = true;
      state.done.m = true;
      if (b) {
        state.week.energy = clamp(maxE - res.total + Math.max(0, b.energy) + 5, 2, 10);
        state.week.trust = clamp(state.week.trust + b.trust, 0, 100);
        state.week.stress = clamp(state.week.stress + b.stress, 0, 100);
      }
      recordChoice(`Day 04 價值一致率 ${res.pct}%（${state.m.boundaryChoice === "negotiate" ? "協商界線" : state.m.boundaryChoice === "accept" ? "硬吞負荷" : "明確拒絕"}）`);
      sfx("clear");
      saveState();
      renderAll();
    });

    document.getElementById("retryMBtn")?.addEventListener("click", () => {
      state.m = { values: [], tasks: [], boundaryChoice: null, submitted: false, alignPct: 0, maxEnergy: state.m.maxEnergy };
      saveState();
      renderAll();
    });
    bindNextButtons(root);
  }

  // ---------------------------------------------------------------------------
  // 11. Day 05 — A：點選式 WOOP（依目標各自配對阻礙、計畫與演練）
  // ---------------------------------------------------------------------------
  const WOOP_GOALS = [
    {
      id: "report",
      label: "提前完成報告初稿",
      wish: "週五前完成報告初稿，不用半夜熬夜",
      outcome: "週末能真正休息並有餘裕檢查",
      obstacles: [
        {
          id: "r_blank",
          label: "一打開報告文件覺得篇幅太大，先滑手機逃避",
          plans: [
            { id: "r_b1", text: "如果一打開文件就想滑手機，就先關分頁、只列出 3 個小標題。", valid: true, why: "明確綁定報告場景與最小可啟動動作。" },
            { id: "r_b2", text: "我要更有自制力，認真把整份報告寫完。", valid: false, why: "抽象口號，當下還是不知道從哪一行開始。" }
          ]
        },
        {
          id: "r_perf",
          label: "總覺得資料還沒查夠，不敢動筆寫第一段",
          plans: [
            { id: "r_p1", text: "如果又想再開分頁查資料，就先設 15 分鐘寫出一版粗糙初稿。", valid: true, why: "先把可修改的骨架做出來，打破查資料拖延。" },
            { id: "r_p2", text: "把所有參考文獻都讀完、整理完美再開始寫。", valid: false, why: "過度提高啟動門檻，只會越拖越接近死線。" }
          ]
        },
        {
          id: "r_tired",
          label: "晚上回到家太累，坐在書桌前只想明天再寫",
          plans: [
            { id: "r_t1", text: "如果回家坐下想放棄，就只打開檔案把昨天留的 1 個段落補完 5 分鐘。", valid: true, why: "縮小啟動負擔，延續進度而不硬撐。" },
            { id: "r_t2", text: "不管多累，今天一定要熬夜把整份報告趕出來。", valid: false, why: "低精力硬衝容易降低品質並透支隔天精神。" }
          ]
        }
      ],
      trap: {
        prompt: "寫到一半突然想：「這段架構好像還不夠亮眼，不如重查資料改到完美再繼續寫。」",
        opts: [
          { label: "先留一版 60% 的草稿段落，寫完後段再回頭修", quality: "good", stress: -4, focus: 8, result: "先完成可修改的初稿，才能避開中途卡死。" },
          { label: "再開 12 個分頁繼續查資料，兩小時沒多出半段", quality: "bad", stress: 9, focus: -6, result: "假裝在努力的查資料逃避，會大幅推高死線壓力。" }
        ]
      },
      finish: {
        prompt: "今天的最小報告進度寫完了，你決定怎麼收尾？",
        opts: [
          { label: "存檔收工，並留一句「明天打開直接從哪一段接續」", quality: "good", stress: -4, focus: 6, result: "省去隔天重新找思緒的阻力，最容易穩定推進。" },
          { label: "趁現在有靈感，熬夜再多寫 2 小時", quality: "ok", stress: 10, focus: 4, result: "短期多寫一些，但容易透支隔天的專注力。" }
        ]
      }
    },
    {
      id: "move",
      label: "養成規律運動",
      wish: "本週運動 3 次，每次 20 分鐘",
      outcome: "白天精神較穩、晚上更好睡",
      obstacles: [
        {
          id: "m_couch",
          label: "回家太累，一坐到沙發或床邊就完全不想換衣服出門",
          plans: [
            { id: "m_c1", text: "如果一回家就想坐下躺平，就先直接換上運動鞋、出門走 5 分鐘。", valid: true, why: "跳過猶豫直接做物理啟動，門檻最低。" },
            { id: "m_c2", text: "提醒自己要有毅力，一週一定要去健身房操滿 3 小時。", valid: false, why: "在疲憊當下把目標拉太大，反而會直接放棄。" }
          ]
        },
        {
          id: "m_weather",
          label: "下雨或時間太零碎，覺得「今天沒辦法完整運動」就乾脆算了",
          plans: [
            { id: "m_w1", text: "如果不能出門或只剩 15 分鐘，就改成在房間做 10 分鐘伸展或徒手操。", valid: true, why: "預先準備替代方案，避免全有或全無的放棄。" },
            { id: "m_w2", text: "等天氣好、而且有完整 1 小時空檔再去運動。", valid: false, why: "把條件設得太挑剔，很容易一整週零次。" }
          ]
        },
        {
          id: "m_scroll",
          label: "原本排好要運動，結果換衣服前滑手機滑到忘記時間",
          plans: [
            { id: "m_s1", text: "如果運動時間的鬧鐘響起，就立刻把手機插上充電器放桌上、先換衣服。", valid: true, why: "用固定訊號與環境擺設切斷滑手機慣性。" },
            { id: "m_s2", text: "先滑個 10 分鐘放鬆一下，等一下再自動去運動。", valid: false, why: "演算法設計會讓人越滑越停不下來。" }
          ]
        }
      ],
      trap: {
        prompt: "準備要動了，突然冒出念頭：「今天狀態這麼差，只能動 15 分鐘根本沒效果，不如算了。」",
        opts: [
          { label: "告訴自己「動 15 分鐘也算維持節奏」，直接開始", quality: "good", stress: -4, focus: 8, result: "重點是維持每週重複啟動，不是單次做到滿分。" },
          { label: "覺得今天不夠完整，直接取消等下週重新開始", quality: "bad", stress: 6, focus: -6, result: "全有或全無的心態，是最常讓運動計畫中斷的原因。" }
        ]
      },
      finish: {
        prompt: "今天已經完成 15–20 分鐘的運動了，怎麼收尾最容易維持？",
        opts: [
          { label: "洗完澡把下次要穿的運動服和鞋子先放好", quality: "good", stress: -4, focus: 6, result: "降低下一次啟動的摩擦阻力，最容易養成習慣。" },
          { label: "覺得難得有動，臨時硬加爆量訓練到隔天鐵腿", quality: "ok", stress: 10, focus: 4, result: "過度疲勞反而會讓你抗拒下一次運動。" }
        ]
      }
    },
    {
      id: "study",
      label: "固定每天學英文／技能",
      wish: "連續 5 天每天專注練習 25 分鐘",
      outcome: "累積穩定進度，降低臨考或實作焦慮",
      obstacles: [
        {
          id: "s_big",
          label: "一打開講義或題庫，覺得要背的範圍太大，先滑手機逃避",
          plans: [
            { id: "s_b1", text: "如果一打開教材就想滑手機，就先設 10 分鐘只背 5 個單字或做 3 題。", valid: true, why: "把注意力拉回眼前極小的定量任務。" },
            { id: "s_b2", text: "逼自己專心一點，今天一定要把整章講義讀完。", valid: false, why: "範圍過大只會放大焦慮與逃避。" }
          ]
        },
        {
          id: "s_perf",
          label: "覺得筆記要整理得很漂亮或基礎要補齊，才敢開始練題",
          plans: [
            { id: "s_p1", text: "如果發現自己一直在抄漂亮筆記，就立刻翻到練習題先做 3 題檢驗。", valid: true, why: "用實際練習取代被動抄寫，學習回饋更快。" },
            { id: "s_p2", text: "等把所有文法／觀念筆記抄整齊後，下週再開始做題。", valid: false, why: "只做低阻力準備容易錯過真正需要補強的弱點。" }
          ]
        },
        {
          id: "s_tired",
          label: "忙完一整天腦袋很鈍，覺得今晚讀 25 分鐘也記不住",
          plans: [
            { id: "s_t1", text: "如果晚上太累讀不進新內容，就改成聽 5 分鐘音檔或複習昨天那 3 題。", valid: true, why: "保留低強度的連續接觸，不讓習慣斷線。" },
            { id: "s_t2", text: "乾脆休息到週末再一次補讀 5 小時。", valid: false, why: "集中補讀吸收率低，而且很容易週末又臨時有事。" }
          ]
        }
      ],
      trap: {
        prompt: "練到一半連續錯了 3 題，心裡想：「我根本沒天份，越讀越挫折。」",
        opts: [
          { label: "把錯的 3 題拍下來標記，當作今天找出盲點的具體進度", quality: "good", stress: -4, focus: 8, result: "錯題代表你剛好在學習區邊緣，比全對更能進步。" },
          { label: "越看越煩，直接合上書放棄這週進度", quality: "bad", stress: 7, focus: -6, result: "把一時的卡住解讀成能力不足，會直接打斷練習。" }
        ]
      },
      finish: {
        prompt: "今天的 25 分鐘練習結束了，你打算怎麼收尾？",
        opts: [
          { label: "在紙上寫下「明天打開直接從第幾頁／哪 3 題開始」", quality: "good", stress: -4, focus: 6, result: "減少明天開始時的選擇成本，更容易持續 5 天。" },
          { label: "怕進度落後，熬夜硬把明天份量也一次塞進去", quality: "ok", stress: 10, focus: 4, result: "短期看似超前，但容易疲乏導致後面中斷。" }
        ]
      }
    }
  ];

  function buildDrillRounds() {
    const goal = WOOP_GOALS.find(g => g.id === state.a.goalId) || WOOP_GOALS[0];
    const obsText = state.a.obstacle.trim() || goal.obstacles[0].label;
    const planText = state.a.plan.trim();
    const hasTrust = state.week.trust >= 60;
    const highStress = state.week.stress >= 60;

    const r3 = hasTrust
      ? {
          kind: "support",
          tag: "// ROUND 03 │ FRIEND SUPPORT",
          prompt: `Day 03 累積了高信任！夥伴私訊你：「要不要我提醒你，一起把『${goal.label}』今天的開頭完成？」`,
          opts: [
            { label: "接受支援，約好時間互相回報（專注 +8，壓力 −4）", quality: "good", stress: -4, focus: 8, result: "善用關係支持本來就是 PERMA 的一部分，不需要什麼都自己扛。" },
            { label: "客氣婉拒：「沒關係我自己處理」（壓力 +5）", quality: "ok", stress: 5, focus: 0, result: "可行，但錯失了現成的啟動助力。" }
          ]
        }
      : highStress
        ? {
            kind: "rest",
            tag: "// ROUND 03 │ FATIGUE SIGNAL",
            prompt: "身體訊號：你今天壓力偏高、精神有點散，離原本預定的開始時間還剩 40 分鐘。",
            opts: [
              { label: "設 15 分鐘鬧鐘閉眼短休，響了再啟動最小步驟（壓力 −8）", quality: "good", stress: -8, focus: 6, result: "有邊界的短休能恢復判斷力，比硬撐更持久。" },
              { label: "灌咖啡直接硬撐做完（壓力 +12）", quality: "bad", stress: 12, focus: 2, result: "雖然推進了一點，但透支會拖垮後續幾天的穩定度。" },
              { label: "不設鬧鐘滑手機到睡覺", quality: "bad", stress: 4, focus: -8, result: "沒有邊界的休息通常會變成自責與拖延。" }
            ]
          }
        : {
            kind: "tempt",
            tag: "// ROUND 03 │ DISTRACTION",
            prompt: `朋友臨時敲你：「現在出門吃宵夜嗎？」但你今天的「${goal.label}」還沒啟動。`,
            opts: [
              { label: "回「我先完成今天最小一步（約 15 分鐘），晚點或週末再約」", quality: "good", stress: -2, focus: 6, result: "既維持關係，也守住自己當晚的優先順序。" },
              { label: "直接出門，計畫等明天再說", quality: "bad", stress: 5, focus: -8, result: "連續破窗容易讓整週節奏垮掉。" }
            ]
          };

    return [
      {
        kind: "obstacle",
        tag: "// ROUND 01 │ YOUR OBSTACLE",
        prompt: `目標「${goal.label}」剛要啟動，你選的阻礙出現了：「${obsText}」`,
        opts: [
          { label: `執行你的策略：${planText}`, quality: "good", stress: -4, focus: 10, result: "直接啟動預設好的 If-Then 動作，省下猶豫消耗。" },
          { label: "告訴自己「振作一點，今天一定要做滿」（硬靠意志力）", quality: "ok", stress: 8, focus: 3, result: "意志力在高疲憊時最容易失效，建議改用更小的具體動作。" },
          { label: "算了，明天狀態好再一次補完", quality: "bad", stress: 6, focus: -8, result: "把壓力往後推通常會讓明天門檻更高。" }
        ]
      },
      { kind: "trap", tag: "// ROUND 02 │ MIDWAY TRAP", ...goal.trap },
      r3,
      { kind: "finish", tag: "// ROUND 04 │ SUSTAIN", ...goal.finish }
    ];
  }

  function startDrill() {
    stopTimers();
    const rounds = buildDrillRounds();
    drillRuntime = {
      idx: 0,
      rounds,
      goodCount: 0,
      log: [],
      feedback: ""
    };
    sfx("click");
    renderAll();
  }

  function answerDrill(optIdx) {
    if (!drillRuntime) return;
    const round = drillRuntime.rounds[drillRuntime.idx];
    const opt = round.opts[optIdx];
    if (!opt) return;
    if (opt.quality === "good") {
      drillRuntime.goodCount += 1;
      sfx("shield");
    } else if (opt.quality === "bad") {
      sfx("alert");
    } else {
      sfx("click");
    }
    state.week.stress = clamp(state.week.stress + opt.stress, 10, 100);
    state.week.focus = clamp(state.week.focus + opt.focus, 10, 100);
    drillRuntime.log.push({ tag: round.tag, quality: opt.quality, result: opt.result });
    drillRuntime.idx += 1;

    if (drillRuntime.idx >= drillRuntime.rounds.length) {
      const total = drillRuntime.rounds.length;
      const good = drillRuntime.goodCount;
      const recap = drillRuntime.log;
      stopTimers();
      state.a.drillDone = true;
      state.a.drillDefended = good;
      state.a.drillTotal = total;
      state.a.drillLog = recap;
      state.done.a = true;
      if (state.mode === "room" && roomConnected) {
        sendPeer({ type: "woopCard", n: state.players[roomRole === "host" ? 0 : 1], w: state.a.wish, p: state.a.plan });
      }
      recordChoice(`Day 05 實戰應對：${good}/${total} 回合維持永續策略`);
      sfx("clear");
      saveState();
    }
    renderAll();
  }

  function renderDayA(root) {
    const goal = WOOP_GOALS.find(g => g.id === state.a.goalId);
    const obstacles = goal ? goal.obstacles : [];
    const obsKey = state.a.obsId || "";
    const curObs = obstacles.find(o => o.id === obsKey);
    const planOpts = curObs ? curObs.plans : [];
    const canStart = Boolean(state.a.wish.trim() && state.a.obstacle.trim() && state.a.plan.trim());

    root.innerHTML = `
      <div class="ef-plate">
        <div class="plate-head">
          <div>
            <span class="ef-eyebrow">// DAY 05 │ ACCOMPLISHMENT &amp; WOOP</span>
            <h2>WOOP 選擇與情境演練（A）</h2>
          </div>
          <span class="ef-tag ${state.done.a ? "ef-tag-active" : ""}">${state.done.a ? "DONE" : "05 / 05"}</span>
        </div>

        ${!drillRuntime ? `
          <div class="scenario-box">不用打字！先選本週目標，系統會載入<strong>專屬於該目標</strong>的阻礙與對應策略，再進 4 回合情境演練。</div>

          <div class="woop-step">
            <div class="woop-step-head"><span class="ef-tag">W</span><strong>1. 選一個本週目標</strong></div>
            <div class="value-chips">
              ${WOOP_GOALS.map(g => `<button type="button" class="echo-chip ${state.a.goalId === g.id ? "picked" : ""}" data-wg="${g.id}">${escapeHtml(g.label)}</button>`).join("")}
            </div>
            ${goal ? `<p class="muted-text" style="margin-top:6px;">預期結果 (O)：${escapeHtml(goal.outcome)}</p>` : ""}
          </div>

          ${goal ? `
            <div class="woop-step">
              <div class="woop-step-head"><span class="ef-tag">O</span><strong>2. 對應「${escapeHtml(goal.label)}」最常卡住你的阻礙</strong></div>
              <div class="option-stack">
                ${obstacles.map(o => `<button type="button" class="choice-card ${obsKey === o.id ? "selected" : ""}" data-wo="${o.id}"><span>${escapeHtml(o.label)}</span></button>`).join("")}
              </div>
            </div>
          ` : ""}

          ${planOpts.length ? `
            <div class="woop-step">
              <div class="woop-step-head"><span class="ef-tag ef-tag-active">P</span><strong>3. 選一句對應的策略（比較具體行動 vs 空泛打氣）</strong></div>
              <div class="option-stack">
                ${planOpts.map(pl => `
                  <button type="button" class="choice-card ${state.a.plan === pl.text ? "selected" : ""}" data-wp="${pl.id}">
                    <span>${escapeHtml(pl.text)}</span>
                    ${state.a.plan === pl.text ? `<span class="choice-meta">${pl.valid ? "✓ 具體可執行" : "⚠ 偏向空泛口號"}：${escapeHtml(pl.why)}</span>` : ""}
                  </button>
                `).join("")}
              </div>
            </div>
          ` : ""}

          <details class="fold-note">
            <summary>我想自己修改文字（選填，預設不用打字）</summary>
            <div class="form-row"><label for="wWish">W 目標</label><input id="wWish" type="text" maxlength="70" value="${escapeHtml(state.a.wish)}" /></div>
            <div class="form-row"><label for="wObs">O 阻礙</label><input id="wObs" type="text" maxlength="70" value="${escapeHtml(state.a.obstacle)}" /></div>
            <div class="form-row"><label for="wPlan">P 計畫</label><input id="wPlan" type="text" maxlength="90" value="${escapeHtml(state.a.plan)}" /></div>
          </details>

          ${state.a.drillDone ? `
            <div class="ef-notice">
              <strong>情境演練完成：${state.a.drillDefended} / ${state.a.drillTotal} 回合採取永續策略。</strong>
              ${(state.a.drillLog || []).map(l => `<p>・${escapeHtml(l.result)}</p>`).join("")}
            </div>
            ${principleHtml("a")}
          ` : ""}

          <div class="action-row">
            <button type="button" class="ef-btn ef-btn-primary ef-cut-btn" id="startDrillBtn" ${canStart ? "" : "disabled"}>開始 4 回合情境演練 →</button>
            ${state.a.drillDone ? nextDayButton(4) : `<span class="muted-text">點選完 W / O / P 即可開始演練</span>`}
          </div>
        ` : `
          <div class="drill-arena" style="text-align:left;">
            <div class="sub-head" style="margin-top:0;">
              <span class="ef-eyebrow">${escapeHtml(drillRuntime.rounds[drillRuntime.idx].tag)}</span>
              <span class="sub-meta">${drillRuntime.idx + 1} / ${drillRuntime.rounds.length}</span>
            </div>
            <div class="drill-threat">${escapeHtml(drillRuntime.rounds[drillRuntime.idx].prompt)}</div>
            <div class="option-stack">
              ${drillRuntime.rounds[drillRuntime.idx].opts.map((o, oi) => `
                <button type="button" class="choice-card" data-dopt="${oi}">
                  <span>${escapeHtml(o.label)}</span>
                </button>
              `).join("")}
            </div>
          </div>
        `}
      </div>
    `;

    root.querySelectorAll("[data-wg]").forEach(btn => {
      btn.addEventListener("click", () => {
        const g = WOOP_GOALS.find(x => x.id === btn.dataset.wg);
        state.a.goalId = g.id;
        state.a.wish = g.wish;
        state.a.outcome = g.outcome;
        state.a.obsId = "";
        state.a.obstacle = "";
        state.a.plan = "";
        state.a.drillDone = false;
        sfx("click");
        saveState();
        renderAll();
      });
    });

    root.querySelectorAll("[data-wo]").forEach(btn => {
      btn.addEventListener("click", () => {
        const g = WOOP_GOALS.find(x => x.id === state.a.goalId);
        const o = g?.obstacles.find(x => x.id === btn.dataset.wo);
        if (!o) return;
        state.a.obsId = o.id;
        state.a.obstacle = o.label;
        state.a.plan = "";
        state.a.drillDone = false;
        sfx("click");
        saveState();
        renderAll();
      });
    });

    root.querySelectorAll("[data-wp]").forEach(btn => {
      btn.addEventListener("click", () => {
        const g = WOOP_GOALS.find(x => x.id === state.a.goalId);
        const o = g?.obstacles.find(x => x.id === state.a.obsId);
        const pl = o?.plans.find(x => x.id === btn.dataset.wp);
        if (!pl) return;
        state.a.plan = pl.text;
        state.a.drillDone = false;
        sfx(pl.valid ? "good" : "click");
        saveState();
        renderAll();
      });
    });

    const sync = (id, key) => {
      document.getElementById(id)?.addEventListener("input", (e) => {
        state.a[key] = e.target.value;
        saveState();
        const btn = document.getElementById("startDrillBtn");
        if (btn) btn.disabled = !(state.a.wish.trim() && state.a.obstacle.trim() && state.a.plan.trim());
      });
    };
    sync("wWish", "wish");
    sync("wObs", "obstacle");
    sync("wPlan", "plan");

    document.getElementById("startDrillBtn")?.addEventListener("click", startDrill);
    root.querySelectorAll("[data-dopt]").forEach(btn => {
      btn.addEventListener("click", () => answerDrill(Number(btn.dataset.dopt)));
    });

    bindNextButtons(root);
  }

  function bindNextButtons(root) {
    root.querySelectorAll("[data-go-day]").forEach(btn => {
      btn.addEventListener("click", () => {
        sfx("click");
        goDay(Number(btn.dataset.goDay));
      });
    });
    document.getElementById("openEndingBtn")?.addEventListener("click", () => openReportTab("summary"));
  }

  // ---------------------------------------------------------------------------
  // 12. 多結局結算 & 分享碼編解碼
  // ---------------------------------------------------------------------------
  function computeEnding() {
    const { stress, focus, trust } = state.week;
    const align = state.m.alignPct;
    if (stress >= 65) return { title: "高壓硬撐週", desc: "事情有推進，但壓力一直沒降下來。關鍵原因是忽略了歸因緩衝或硬吞額外負荷。" };
    if (trust >= 65 && focus >= 55 && align >= 65) return { title: "穩健共振週", desc: "你兼顧了專注、人際信任與自己的核心價值，是一組可長期複製的節奏。" };
    if (state.m.boundaryChoice === "accept" && align < 60) return { title: "討好過載週", desc: "你顧好了別人，但自己的重要價值只分配到一半不到；試著練習協商界線。" };
    if (trust < 45) return { title: "孤軍奮戰週", desc: "專注靠自己硬撐，但缺乏關係支持。下次分享或回應時試著多留一句提問。" };
    return { title: "探索調整週", desc: "五個面向各有亮點與可調整處；直接看下面哪兩項數據最值得下週先微調。" };
  }

  function encodeShare(payload) {
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = "";
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return "LAB-" + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeShare(raw) {
    const clean = String(raw || "").trim();
    if (!clean.startsWith("LAB-") || clean.length < 10 || clean.length > MAX_CODE_LEN) {
      throw new Error("分享碼格式錯誤（需以 LAB- 開頭）。");
    }
    let b64 = clean.slice(4).replace(/-/g, "+").replace(/_/g, "/");
    if (!/^[A-Za-z0-9+/]+$/.test(b64)) throw new Error("分享碼包含無效字元。");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    if (!data || data.v !== 1 || typeof data.p !== "string" || !data.p.trim()) throw new Error("分享碼內容缺失。");
    return {
      v: 1,
      n: typeof data.n === "string" && data.n.trim() ? data.n.trim().slice(0, 12) : "同行者",
      w: typeof data.w === "string" ? data.w.trim().slice(0, 70) : "",
      p: data.p.trim().slice(0, 90)
    };
  }

  function renderReportSummary() {
    const ending = computeEnding();
    const el = document.getElementById("rtabSummary");
    el.innerHTML = `
      <div class="ending-box">
        <span class="ef-eyebrow">// WEEK ENDING │ ${escapeHtml(getPack().name)}</span>
        <h4>${escapeHtml(ending.title)}</h4>
        <p class="muted-text">${escapeHtml(ending.desc)}</p>
      </div>
      <div class="report-rows">
        <div class="report-row"><span class="ef-tag ${state.done.p ? "ef-tag-active" : ""}">P</span><span>快篩與具體歸因</span><span class="r-val">${state.done.p ? `${state.p.hits} / ${state.p.causeHits}` : "—"}</span></div>
        <div class="report-row"><span class="ef-tag ${state.done.e ? "ef-tag-active" : ""}">E</span><span>專注衝刺／心流</span><span class="r-val">${state.done.e ? `${state.e.tasksDone || 0} 輪 │ ${state.e.flowSec.toFixed(1)}s` : "—"}</span></div>
        <div class="report-row"><span class="ef-tag ${state.done.r ? "ef-tag-active" : ""}">R</span><span>關係信任值</span><span class="r-val">${state.week.trust}</span></div>
        <div class="report-row"><span class="ef-tag ${state.done.m ? "ef-tag-active" : ""}">M</span><span>個人價值一致率</span><span class="r-val">${state.done.m ? `${state.m.alignPct}%` : "—"}</span></div>
        <div class="report-row"><span class="ef-tag ${state.done.a ? "ef-tag-active" : ""}">A</span><span>阻礙實戰攔截</span><span class="r-val">${state.done.a ? `${state.a.drillDefended}/${state.a.drillTotal}` : "—"}</span></div>
      </div>
      ${state.choicesLog.length ? `<div class="ef-notice"><strong>本週關鍵決定：</strong>${state.choicesLog.slice(-3).map(c => `<p>・${escapeHtml(c)}</p>`).join("")}</div>` : ""}
    `;
  }

  function renderPeerCards() {
    document.getElementById("peerCardsList").innerHTML = state.peerCards
      .map(c => `<div class="peer-card"><strong>${escapeHtml(c.n)}</strong>${c.w ? ` │ ${escapeHtml(c.w)}` : ""}<p>${escapeHtml(c.p)}</p></div>`)
      .join("");
  }

  function openReportTab(tab) {
    renderReportSummary();
    renderPeerCards();
    document.querySelectorAll("[data-rtab]").forEach(b => b.classList.toggle("active", b.dataset.rtab === tab));
    document.getElementById("rtabSummary").classList.toggle("hidden", tab !== "summary");
    document.getElementById("rtabShare").classList.toggle("hidden", tab !== "share");
    document.getElementById("rtabSettings").classList.toggle("hidden", tab !== "settings");
    document.getElementById("reportModal").classList.remove("hidden");
  }

  function openModeTab(tab) {
    document.querySelectorAll("[data-mtab]").forEach(b => b.classList.toggle("active", b.dataset.mtab === tab));
    document.getElementById("mtabSolo").classList.toggle("hidden", tab !== "solo");
    document.getElementById("mtabDuo").classList.toggle("hidden", tab !== "duo");
    document.getElementById("mtabRoom").classList.toggle("hidden", tab !== "room");
    document.getElementById("modeModal").classList.remove("hidden");
  }

  // ---------------------------------------------------------------------------
  // 13. 主渲染與全域事件
  // ---------------------------------------------------------------------------
  function renderAll() {
    renderChrome();
    const root = document.getElementById("stageRoot");
    const key = DAYS[state.activeDay].key;
    if (key === "p") renderDayP(root);
    else if (key === "e") renderDayE(root);
    else if (key === "r") renderDayR(root);
    else if (key === "m") renderDayM(root);
    else renderDayA(root);
  }

  function bindGlobal() {
    if (hasSave) document.getElementById("resumeNote").classList.remove("hidden");
    if (corruptMsg) {
      const b = document.getElementById("corruptBanner");
      b.textContent = corruptMsg;
      b.classList.remove("hidden");
    }

    const packWrap = document.getElementById("packChips");
    Object.values(PACKS).forEach(pk => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `echo-chip ${state.packId === pk.id ? "picked" : ""}`;
      b.textContent = pk.name;
      b.addEventListener("click", () => {
        state.packId = pk.id;
        packWrap.querySelectorAll(".echo-chip").forEach(x => x.classList.remove("picked"));
        b.classList.add("picked");
        sfx("click");
        saveState();
      });
      packWrap.appendChild(b);
    });

    document.getElementById("startSoloBtn").addEventListener("click", () => {
      state.mode = "solo";
      getAudio();
      sfx("click");
      document.getElementById("welcomeModal").classList.add("hidden");
      saveState();
      renderAll();
    });
    document.getElementById("startDuoBtn").addEventListener("click", () => {
      getAudio();
      document.getElementById("welcomeModal").classList.add("hidden");
      openModeTab("duo");
    });
    document.getElementById("startRoomBtn").addEventListener("click", () => {
      getAudio();
      document.getElementById("welcomeModal").classList.add("hidden");
      openModeTab("room");
    });

    document.getElementById("modeBtn").addEventListener("click", () => openModeTab(state.mode));
    document.getElementById("multiManageBtn").addEventListener("click", () => openModeTab(state.mode));
    document.getElementById("reportBtn").addEventListener("click", () => openReportTab("summary"));
    document.getElementById("soundBtn").addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      if (state.soundOn) sfx("click");
      saveState();
      renderChrome();
    });
    document.getElementById("themeBtn").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
    });

    document.querySelectorAll("[data-close]").forEach(b => {
      b.addEventListener("click", () => document.getElementById(b.dataset.close).classList.add("hidden"));
    });
    document.querySelectorAll("[data-mtab]").forEach(b => b.addEventListener("click", () => openModeTab(b.dataset.mtab)));
    document.querySelectorAll("[data-rtab]").forEach(b => b.addEventListener("click", () => openReportTab(b.dataset.rtab)));

    document.getElementById("switchSoloBtn").addEventListener("click", () => {
      state.mode = "solo";
      document.getElementById("modeModal").classList.add("hidden");
      saveState();
      renderAll();
    });
    document.getElementById("confirmDuoBtn").addEventListener("click", () => {
      state.players = [
        document.getElementById("p1Input").value.trim().slice(0, 10) || "旅人 A",
        document.getElementById("p2Input").value.trim().slice(0, 10) || "旅人 B"
      ];
      state.mode = "duo";
      document.getElementById("modeModal").classList.add("hidden");
      saveState();
      renderAll();
    });

    document.getElementById("createRoomBtn").addEventListener("click", createRoom);
    document.getElementById("joinRoomBtn").addEventListener("click", () => joinRoom(document.getElementById("joinCodeInput").value));
    document.getElementById("leaveRoomBtn").addEventListener("click", destroyPeer);

    document.getElementById("genShareBtn").addEventListener("click", () => {
      if (!state.a.plan.trim()) return showToast("請先在 Day 05 填寫 If-Then 計畫。");
      const code = encodeShare({ v: 1, n: document.getElementById("shareName").value.trim() || "同行者", w: state.a.wish, p: state.a.plan });
      document.getElementById("shareCodeOut").value = code;
      document.getElementById("shareOutWrap").classList.remove("hidden");
      sfx("good");
    });
    document.getElementById("copyShareBtn").addEventListener("click", async () => {
      const out = document.getElementById("shareCodeOut");
      try { await navigator.clipboard.writeText(out.value); showToast("已複製分享碼。"); }
      catch { out.focus(); out.select(); showToast("已全選，請手動複製。"); }
    });
    document.getElementById("importShareBtn").addEventListener("click", () => {
      const box = document.getElementById("importPreview");
      try {
        const card = decodeShare(document.getElementById("shareCodeIn").value);
        state.peerCards.unshift(card);
        if (state.peerCards.length > MAX_PEER_CARDS) state.peerCards.pop();
        box.classList.remove("hidden");
        box.innerHTML = `<strong>已收藏 ${escapeHtml(card.n)} 的行動卡</strong><p>${escapeHtml(card.p)}</p>`;
        saveState();
        renderPeerCards();
        sfx("good");
      } catch (err) {
        box.classList.remove("hidden");
        box.textContent = err.message;
      }
    });

    document.getElementById("newPackBtn").addEventListener("click", () => {
      stopTimers();
      const nextPack = state.packId === "campus" ? "work" : "campus";
      const keepTheme = state.theme;
      const keepMode = state.mode;
      const keepPeerCards = state.peerCards;
      state = defaultState(nextPack);
      state.theme = keepTheme;
      state.mode = keepMode;
      state.peerCards = keepPeerCards;
      saveState();
      document.getElementById("reportModal").classList.add("hidden");
      renderAll();
      showToast(`已切換至「${PACKS[nextPack].name}」`);
    });

    document.getElementById("resetAllBtn").addEventListener("click", () => {
      if (!window.confirm("確定要清除全部紀錄嗎？")) return;
      stopTimers();
      state = defaultState(state.packId);
      corruptMsg = "";
      document.getElementById("corruptBanner").classList.add("hidden");
      saveState();
      document.getElementById("reportModal").classList.add("hidden");
      renderAll();
    });

    // 鍵盤操作（Day 01 快篩左右、Day 02 心流上下、M 靜音、Esc 關窗）
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") {
        if (e.key === "Escape") ["reportModal", "modeModal"].forEach(id => document.getElementById(id).classList.add("hidden"));
        return;
      }
      if (e.key === "Escape") ["reportModal", "modeModal"].forEach(id => document.getElementById(id).classList.add("hidden"));
      else if (e.key === "m" || e.key === "M") { state.soundOn = !state.soundOn; saveState(); renderChrome(); }
      else if (state.activeDay === 0 && !state.p.causeStep && !state.p.done) {
        if (e.key === "ArrowLeft") document.getElementById("swipeLeftBtn")?.click();
        if (e.key === "ArrowRight") document.getElementById("swipeRightBtn")?.click();
      } else if (state.activeDay === 1 && flowRuntime && !flowRuntime.isRoomGuest) {
        if (e.key === "ArrowUp") changeFlowTier(1);
        if (e.key === "ArrowDown") changeFlowTier(-1);
      }
    });
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  bindGlobal();
  renderAll();
  registerSW();
})();
