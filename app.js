(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. 常數與真實情境資料（無雞湯、無假分數）
  // ---------------------------------------------------------------------------
  const SAVE_KEY = "perma_field_lab_v1";
  const BACKUP_KEY = "perma_field_lab_corrupt_backup";
  const SCHEMA_VERSION = 1;
  const MAX_CODE_LEN = 480;
  const MAX_PEER_CARDS = 20;

  const DAYS = [
    { key: "p", code: "P", num: "01", short: "正向情緒", en: "POSITIVE EMOTION", title: "三件好事與負向偏誤" },
    { key: "e", code: "E", num: "02", short: "投入心流", en: "ENGAGEMENT / FLOW", title: "心流通道調節台" },
    { key: "r", code: "R", num: "03", short: "正向關係", en: "RELATIONSHIPS / ACR", title: "積極建構式回應實驗" },
    { key: "m", code: "M", num: "04", short: "意義取捨", en: "MEANING / VALUES", title: "精力與價值對齊表" },
    { key: "a", code: "A", num: "05", short: "WOOP 成就", en: "ACCOMPLISHMENT", title: "WOOP 行動拆解台" }
  ];

  const PRINCIPLES = {
    p: {
      title: "正向情緒｜Martin Seligman「三件好事」& 負向偏誤",
      body: "大腦天生容易放大 1 件挫折而忽略其他正常發生的事。區分「短暫麻痺」與「具體好事」，再補上發生的原因，能讓注意力累積真實的掌控感與被支持證據。",
      try: "今晚睡前寫下 3 件具體小事，並在每件後面補一句「這件事為什麼會發生」。"
    },
    e: {
      title: "投入心流｜Mihaly Csikszentmihalyi「心流通道」",
      body: "挑戰遠高於能力會焦慮，遠低於能力會無聊；把任務切到略高於目前能力（通道內），並保護不被非緊急訊息切斷的時段，才進得了專注狀態。",
      try: "明天碰到想拖延的大任務時，先把它縮小成「15 分鐘內能完成」的第一步，並關掉非緊急群組通知。"
    },
    r: {
      title: "正向關係｜Shelly Gable「積極建構式回應 (ACR)」",
      body: "研究發現：你在對方好事發生時的回應，比難過時安慰更能預測關係是否長久。澆冷水、轉移話題或只說「不錯喔」，都會讓對方慢慢不想分享。",
      try: "下次朋友或組員分享好消息時，先呼應他的情緒，再問一個具體細節（例如「當下最讓你意外的是什麼？」）。"
    },
    m: {
      title: "意義｜價值一致行動（Values Alignment）",
      body: "很多疲憊不是因為事做太多，而是有限的精力花在「符合他人期待、卻跟自己在乎的事毫無關聯」的消耗上。",
      try: "這週挑 1 件對你重要或對他人有具體幫助的事（30 分鐘即可），先卡進行事曆，而不是等忙完再說。"
    },
    a: {
      title: "成就｜Gabrielle Oettingen「WOOP 與 If-Then 計畫」",
      body: "單純靠正向幻想（「我一定做得到」）反而容易讓大腦提早放鬆；先把會讓你放棄的內在阻礙說出來，配上一句「如果…我就先做…」，行動執行率明顯更高。",
      try: "把剛產生的行動卡複製到備忘錄，本週只要遇到那個阻礙就照著做最小動作一次。"
    }
  };

  // Day 01 — P：真實週一事件清單
  const P_EVENTS = [
    { id: "p1", text: "中午便利商店排隊時，前面的同學主動幫我扶住門，還笑了笑。", type: "good", why: "這是真實發生的微小善意，會帶來連結與平靜感。", causes: [
      { label: "算我今天運氣比較好", note: "外在隨機歸因，較難累積掌控感。" },
      { label: "人與人之間原本就有善意，我也剛好沒急著低頭滑手機", note: "具體且可重複觀察，能強化對環境的安全感。" },
      { label: "沒什麼特別，很快就會忘記", note: "忽略掉正向細節，正是負向偏誤的運作方式。" }
    ], bestCause: 1 },
    { id: "p2", text: "晚上腦中一直重播「這裡邏輯完全不行」那句退件評語，重播了 20 分鐘。", type: "rumination", why: "這是「反芻思考」：沒有產生新的修改方案，只會重複消耗情緒。" },
    { id: "p3", text: "滑了 45 分鐘短影音，暫時忘記被退件的煩躁。", type: "numbing", why: "這是短暫分心／逃避，滑完往往更累，不會累積正向情緒。" },
    { id: "p4", text: "雖然報告被退，但我提前 3 天送出，現在還有充足時間可以改。", type: "good", why: "從挫折中看見「自己其實做對了什麼」，屬於具體的資源與餘裕。", causes: [
      { label: "剛好這次主管／老師比較晚才看", note: "把功勞完全推給運氣，忽略了你的時間規劃。" },
      { label: "我提前開始準備，才留住了修改的緩衝時間", note: "具體連回自己的行動，能建立真正的效能感。" },
      { label: "還是很爛，提前也沒什麼用", note: "全有或全無的負向過濾，蓋掉了實際存在的優勢。" }
    ], bestCause: 1 },
    { id: "p5", text: "被退件後鬱悶，立刻買了大杯全糖手搖配炸物壓驚。", type: "numbing", why: "感官刺激來得快去得也快，屬於短期愉悅而非持續的平靜或感謝。" },
    { id: "p6", text: "我鼓起勇氣私訊組員／同事問：「能幫我看 5 分鐘大綱嗎？」他立刻答應了。", type: "good", why: "同時包含了「自己主動求助」與「獲得具體回應」，是很扎實的正向事件。", causes: [
      { label: "因為他剛好很閒沒事做", note: "低估了自己的溝通與平常累積的信任。" },
      { label: "我願意開口且講清楚需要幫忙什麼，加上平常有互助關係", note: "看清「自己的行動 + 關係支持」兩股真實力量。" },
      { label: "下次不好意思再麻煩人家了", note: "把一次成功的合作解讀成虧欠，反而減少未來連結。" }
    ], bestCause: 1 },
    { id: "p7", text: "一直在想同組某位成員上次會議都沒發言，心裡越想越氣。", type: "rumination", why: "反覆揣測他人的意圖而不確認事實，只會提高壓力與疏離感。" }
  ];

  // Day 02 — E：真實心流干擾情境
  const E_INTERRUPTS = [
    { id: "i1", src: "LINE 群組", msg: "同學／同事群：「欸晚餐要不要吃新開的牛肉麵？」", urgent: false,
      deferFeedback: "判斷正確。吃飯可以等這段 25 分鐘專注結束再回，保住了心流連續性。",
      handleFeedback: "中斷了專注。研究顯示被非緊急訊息打斷後，通常需要十幾分鐘才能回到原本深度。" },
    { id: "i2", src: "購物 APP 推播", msg: "「限時 2 小時！免運券即將到期」", urgent: false,
      deferFeedback: "判斷正確。這類推播專為打斷注意力設計，先略過不影響任何實際重要目標。",
      handleFeedback: "注意被搶走了。就算沒買東西，心流也已經被迫重新暖機。" },
    { id: "i3", src: "主管／組長急訊", msg: "「剛確認明天簡報提早到 9:00，你那段先傳我存檔。」", urgent: true,
      deferFeedback: "這則真的有急迫期限！忽略真實急件反而會製造更大的後續焦慮，適合花 2 分鐘處理後再回工作。",
      handleFeedback: "判斷合理。專注不是硬撐不理世界，而是把「真緊急」與「假緊急」分開處理。" }
  ];

  // Day 03 — R：Shelly Gable ACR 四象限
  const ACR_SCENARIOS = [
    {
      id: "r1",
      from: "好友（剛傳訊息）",
      msg: "「我剛剛收到那間超想去的實習／公司二面通知了！超緊張但真的好開心！」",
      options: [
        { style: "AC", label: "積極建構 (ACR)", text: "「太棒了吧！！你前面改履歷改這麼久真的有回報，通知上說二面要考什麼？」",
          reply: "對方覺得喜悅被看見，很樂意繼續跟你分享細節與感受。", why: "同時做到「呼應情緒」＋「追問具體細節」，真正拉近關係。" },
        { style: "PC", label: "被動建構", text: "「不錯喔，恭喜你，加油！」",
          reply: "對方回了一個貼圖「謝謝～」，話題就停住了。", why: "雖然有肯定，但少了熱情與延伸，對方感受不到你想一起開心。" },
        { style: "AD", label: "積極破壞", text: "「二面超硬的耶，而且聽說他們加班很兇，你英文口說準備好了嗎？」",
          reply: "對方原本的興奮瞬間冷掉：「嗯…也是啦，我再想想。」", why: "把好消息立刻拉回風險與缺點，長期會讓對方不敢再跟你分享好消息。" },
        { style: "PD", label: "被動破壞", text: "「讚喔！對了你下週有空嗎？我最近遇到一個超煩的報告。」",
          reply: "對方默默把自己的開心收回去，轉而陪你處理你的事。", why: "直接轉移焦點回到自己身上，讓對方感覺他的消息不重要。" }
      ]
    },
    {
      id: "r2",
      from: "組員／同事",
      msg: "「我熬夜弄的那張資料圖表，剛剛開會被稱讚一眼就能看懂了！」",
      options: [
        { style: "AD", label: "積極破壞", text: "「圖好看但後面結論字還是太多了吧，下次早點發給我看。」",
          reply: "對方覺得付出完全沒被承認：「好喔，下次會改。」", why: "即使建議本身有道理，挑在對方剛被肯定的當下潑冷水，會重傷投入感。" },
        { style: "PD", label: "被動破壞", text: "「喔喔，是說這週會議紀錄輪誰寫？」",
          reply: "對方只回了「好像是小明」，剛才的成就感瞬間歸零。", why: "完全跳過對方的分享，錯失了強化團隊信任的機會。" },
        { style: "AC", label: "積極建構 (ACR)", text: "「真的嗎！那張配色跟排版超清晰，你怎麼想到用那個角度去切的？」",
          reply: "對方很興奮地分享自己的做法，團隊默契與意願明顯提高。", why: "具體肯定努力＋好奇他的思考，是最有效的正向關係投資。" },
        { style: "PC", label: "被動建構", text: "「哈哈不錯耶，辛苦啦。」",
          reply: "對方簡單回「不會」，沒有繼續討論。", why: "友善但缺乏具體細節與好奇心，屬於「安全但平淡」的回應。" }
      ]
    },
    {
      id: "r3",
      from: "室友／朋友（分享挫折）",
      msg: "「我今天試著去講自己的想法，結果被一句『先照舊做』打回來，有點挫折。」",
      options: [
        { style: "PD", label: "被動破壞", text: "「職場／學校本來就這樣啦，別想太多，吃宵夜嗎？」",
          reply: "對方笑了笑說算了，但知道自己沒被真的聽見。", why: "太快跳過情緒轉移話題，容易讓對方覺得「講了也沒用」。" },
        { style: "AC", label: "積極建構／同理", text: "「你願意主動提其實已經很不容易，被那句話擋回來肯定超悶。你想先吐槽一下，還是聊聊怎麼改比較有機會？」",
          reply: "對方明顯放鬆下來：「謝謝，我其實只是需要有人聽我講完。」", why: "先接住感受＋尊重對方需要（傾聽或討論），而不是急著下指導棋。" },
        { style: "AD", label: "積極破壞", text: "「一定是你表達太弱或沒準備數據，早跟你說要先做簡報。」",
          reply: "對方防衛心立刻起來：「我已經有講重點了…」", why: "在對方受挫時馬上指責，只會加重無力感與距離。" },
        { style: "PC", label: "被動建構", text: "「拍拍，加油喔。」",
          reply: "對方回「嗯，謝謝」，還是自己消化。", why: "有表達善意但太泛，缺乏真正聽見處境的具體連結。" }
      ]
    }
  ];

  // Day 04 — M：價值與有限精力配置
  const M_VALUES = [
    { id: "growth", label: "深度學習" },
    { id: "bond", label: "陪伴關係" },
    { id: "contrib", label: "實際貢獻" },
    { id: "health", label: "照顧健康" },
    { id: "craft", label: "完成品質" }
  ];

  const M_TASKS = [
    { id: "t1", text: "整理半頁重點，幫剛加入的學弟妹／新人少踩一個雷", cost: 3, values: ["contrib", "bond"], kind: "高意義" },
    { id: "t2", text: "硬撐參加其實不想去、只為了刷存在感的聚會", cost: 3, values: [], kind: "社會消耗" },
    { id: "t3", text: "關掉通知 40 分鐘，把拖了兩天的關鍵段落徹底做好", cost: 3, values: ["craft", "growth"], kind: "高意義" },
    { id: "t4", text: "陪家人或好友專心吃一頓飯（手機放包包不看）", cost: 2, values: ["bond"], kind: "高意義" },
    { id: "t5", text: "焦慮地每 5 分鐘重刷群組和信箱，怕漏看別人的訊息", cost: 2, values: [], kind: "焦慮消耗" },
    { id: "t6", text: "去散步／運動 30 分鐘，讓身體從一整天緊繃中鬆開", cost: 2, values: ["health"], kind: "高意義" },
    { id: "t7", text: "花 30 分鐘寫一頁學習筆記或拆解今天卡住的技術概念", cost: 2, values: ["growth", "craft"], kind: "高意義" }
  ];

  // Day 05 — A：WOOP 真實範本
  const WOOP_TEMPLATES = [
    {
      name: "提前完成報告／專題",
      wish: "這週五前完成報告初稿，不用週日半夜硬撐熬夜",
      outcome: "週末能真的休息，而且有餘裕檢查內容與排版",
      obstacle: "一打開空白文件覺得太大，就先去滑手機或整理桌面逃避",
      plan: "如果我打開文件想切去看手機，我就先關閉分頁，只寫出 3 個小標題。"
    },
    {
      name: "養成運動／早睡習慣",
      wish: "這週至少運動 3 次，每次 20 分鐘以上",
      outcome: "白天的精神比較穩，晚上也比較不會一直滑手機睡不著",
      obstacle: "下班／下課回家太累，一坐上床就覺得「明天再說」",
      plan: "如果我一回家就想躺床，我就先把球鞋放到門口，只換衣服去樓下走 5 分鐘。"
    },
    {
      name: "固定學英文／考證照",
      wish: "這週連續 5 天、每天專注讀 25 分鐘英文或考科",
      outcome: "累積穩定的進度，不會每次想到期限就一陣焦慮",
      obstacle: "覺得「只讀 25 分鐘沒用」或擔心一開始做不好就乾脆不動",
      plan: "如果我覺得今天讀不下 25 分鐘，我就先翻開題本做 3 題，允許自己停在那裡。"
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. 狀態管理與容錯
  // ---------------------------------------------------------------------------
  function defaultState() {
    return {
      v: SCHEMA_VERSION,
      theme: "light",
      mode: "solo",       // "solo" | "duo"
      duoPlayers: ["旅人 A", "旅人 B"],
      activeDay: 0,
      done: { p: false, e: false, r: false, m: false, a: false },
      p: { picked: [], causes: {}, submitted: false, goodHits: 0, causeHits: 0 },
      e: { taskIdx: 0, skill: 5, challenge: 2, flowHits: 0, interruptIdx: 0, intHits: 0, intDone: [], finished: false },
      r: { answers: {}, idx: 0, finished: false },
      m: { values: [], tasks: [], submitted: false, alignPct: 0, used: 0 },
      a: { wish: "", outcome: "", obstacle: "", plan: "", generated: false },
      duo: {
        // 雙人討論暫存（只在 Day 01, Day 03, Day 04 提供盲答揭曉）
        turn: 0, // 0 = A, 1 = B, 2 = reveal
        p: { a: [], b: [] },
        r: { a: {}, b: {} },
        m: { a: [], b: [] }
      },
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
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        done: { ...base.done, ...(parsed.done || {}) },
        p: { ...base.p, ...(parsed.p || {}) },
        e: { ...base.e, ...(parsed.e || {}) },
        r: { ...base.r, ...(parsed.r || {}) },
        m: { ...base.m, ...(parsed.m || {}) },
        a: { ...base.a, ...(parsed.a || {}) },
        duo: { ...base.duo, ...(parsed.duo || {}) },
        peerCards: Array.isArray(parsed.peerCards) ? parsed.peerCards.slice(0, MAX_PEER_CARDS) : []
      };
    } catch (err) {
      try { localStorage.setItem(BACKUP_KEY, raw.slice(0, 4000)); } catch {}
      corruptMsg = `偵測到舊版或異常紀錄，已自動備份原內容並重新初始化（${err.message}）。`;
      return defaultState();
    }
  }

  function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {}
  }

  let state = loadState();
  let lastEFeedback = "";
  let lastRFeedback = null;

  // ---------------------------------------------------------------------------
  // 3. 通用工具
  // ---------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const stack = document.getElementById("toastStack");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => { el.remove(); }, 2200);
  }

  function applyTheme() {
    const theme = state.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    document.getElementById("themeLabel").textContent = theme === "dark" ? "淺色" : "深色";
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
          <strong class="theory-title">// 原理卡：${escapeHtml(p.title)}</strong>
          <p>${escapeHtml(p.body)}</p>
          <p class="principle-try"><strong>現實怎麼用：</strong>${escapeHtml(p.try)}</p>
        </div>
      </div>
    `;
  }

  function nextDayButton(currentIdx) {
    if (currentIdx < DAYS.length - 1) {
      return `<button class="ef-btn ef-btn-primary ef-cut-btn" type="button" data-go-day="${currentIdx + 1}">前往 Day ${DAYS[currentIdx + 1].num}（${DAYS[currentIdx + 1].code}） →</button>`;
    }
    return `<button class="ef-btn ef-btn-primary ef-cut-btn" type="button" id="openFinalReportBtn">查看五項實測總結 →</button>`;
  }

  function renderChrome() {
    applyTheme();
    document.getElementById("modeNum").textContent = state.mode === "duo" ? "02" : "01";
    document.getElementById("modeLabel").textContent = state.mode === "duo" ? "雙人" : "單人";
    document.getElementById("doneCounter").textContent = `${completedCount()}/5`;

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
        state.activeDay = Number(btn.dataset.day);
        state.duo.turn = 0;
        lastEFeedback = "";
        lastRFeedback = null;
        saveState();
        renderAll();
      });
    });

    const duoBar = document.getElementById("duoBar");
    const dayKey = DAYS[state.activeDay].key;
    const isDuoDay = state.mode === "duo" && (dayKey === "p" || dayKey === "r" || dayKey === "m");
    duoBar.classList.toggle("hidden", !isDuoDay);
    if (isDuoDay) {
      const tag = document.getElementById("duoTurnTag");
      const txt = document.getElementById("duoText");
      if (state.duo.turn === 0) {
        tag.textContent = "A";
        txt.innerHTML = `目前輪到 <strong>${escapeHtml(state.duoPlayers[0])}</strong> 作答（送出後會暫時遮蔽，再交給對方）`;
      } else if (state.duo.turn === 1) {
        tag.textContent = "B";
        txt.innerHTML = `換手！輪到 <strong>${escapeHtml(state.duoPlayers[1])}</strong> 作答（作答後同時揭曉差異）`;
      } else {
        tag.textContent = "A/B";
        txt.textContent = "已完成雙方盲答！對照下面的差異，花 1 分鐘聊聊彼此的想法。";
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Day 01 — P：三件好事與原因歸因
  // ---------------------------------------------------------------------------
  function renderDayP(root) {
    const isDuo = state.mode === "duo";
    const isReveal = isDuo && state.duo.turn === 2;
    const curPicked = isDuo
      ? (state.duo.turn === 0 ? state.duo.p.a : state.duo.p.b)
      : state.p.picked;

    const pickedGoodItems = curPicked
      .map(id => P_EVENTS.find(e => e.id === id))
      .filter(e => e && e.type === "good");

    const showResult = isDuo ? isReveal : state.p.submitted;

    root.innerHTML = `
      <div class="ef-plate">
        <div class="plate-head">
          <div>
            <span class="ef-eyebrow">// DAY 01 │ POSITIVE EMOTION</span>
            <h2>三件好事與負向偏誤</h2>
          </div>
          <span class="ef-tag ${state.done.p ? "ef-tag-active" : ""}">${state.done.p ? "DONE" : "STEP 01"}</span>
        </div>

        <div class="scenario-box">
          <strong>週一 22:30</strong>：你花了一整週準備的報告被退回重改，心情超悶。下面是今天實際發生的 7 件事——請選出 <strong>3 件真正能累積正向情緒的具體好事</strong>（不是短暫麻痺，也不是反芻）。
        </div>

        ${!isReveal ? `
          <div class="sub-head">
            <h3>1. 挑出 3 件具體好事</h3>
            <span class="sub-meta">已選 ${curPicked.length} / 3</span>
          </div>
          <div class="option-stack">
            ${P_EVENTS.map(ev => {
              const sel = curPicked.includes(ev.id);
              const lockNote = !isDuo && state.p.submitted;
              const cls = ["choice-card"];
              if (sel) cls.push(lockNote && ev.type === "good" ? "locked-correct" : "selected");
              else if (lockNote && ev.type === "good") cls.push("locked-note");
              return `
                <button type="button" class="${cls.join(" ")}" data-pid="${ev.id}" ${!isDuo && state.p.submitted ? "disabled" : ""}>
                  <span>${escapeHtml(ev.text)}</span>
                  ${lockNote ? `<span class="choice-meta">${ev.type === "good" ? "✓ 具體好事" : ev.type === "rumination" ? "× 反芻陷阱" : "× 短暫麻痺"} — ${escapeHtml(ev.why)}</span>` : ""}
                </button>
              `;
            }).join("")}
          </div>
        ` : `
          <div class="sub-head">
            <h3>雙人選擇對照</h3>
            <span class="sub-meta">討論 1 分鐘</span>
          </div>
          <div class="option-stack">
            ${P_EVENTS.filter(ev => state.duo.p.a.includes(ev.id) || state.duo.p.b.includes(ev.id) || ev.type === "good").map(ev => {
              const aIn = state.duo.p.a.includes(ev.id);
              const bIn = state.duo.p.b.includes(ev.id);
              return `
                <div class="choice-card ${ev.type === "good" ? "locked-note" : ""}">
                  <span>${escapeHtml(ev.text)}</span>
                  <span class="choice-meta">
                    ${aIn ? `[${escapeHtml(state.duoPlayers[0])}] ` : ""}${bIn ? `[${escapeHtml(state.duoPlayers[1])}] ` : ""}
                    │ ${ev.type === "good" ? "具體好事" : ev.type === "rumination" ? "反芻" : "短暫麻痺"}：${escapeHtml(ev.why)}
                  </span>
                </div>
              `;
            }).join("")}
          </div>
          <div class="ef-notice">
            <strong>討論題：</strong>哪一件事件你們的選擇不同？當今天被退件或挨罵時，哪種「假放鬆」最容易被你誤以為是在照顧情緒？
          </div>
        `}

        ${!isDuo && curPicked.length === 3 && !state.p.submitted && pickedGoodItems.length > 0 ? `
          <div class="sub-head">
            <h3>2. 補上原因歸因（這件好事為什麼發生？）</h3>
            <span class="sub-meta">三件好事關鍵步驟</span>
          </div>
          ${pickedGoodItems.map(item => `
            <div class="woop-step" style="margin-bottom:8px;">
              <p style="font-size:14px;font-weight:700;margin-bottom:8px;">「${escapeHtml(item.text)}」</p>
              <div class="option-stack">
                ${item.causes.map((c, ci) => `
                  <button type="button" class="choice-card ${state.p.causes[item.id] === ci ? "selected" : ""}" data-cause-item="${item.id}" data-cause-idx="${ci}">
                    <span>${escapeHtml(c.label)}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `).join("")}
        ` : ""}

        ${!isDuo && state.p.submitted ? `
          <div class="ef-notice">
            <strong>本次辨識結果：</strong>具體好事命中 <strong>${state.p.goodHits} / 3</strong> 件；有效歸因 <strong>${state.p.causeHits} / ${Math.max(1, state.p.goodHits)}</strong> 件。
            ${pickedGoodItems.map(item => {
              const chosen = state.p.causes[item.id];
              return chosen !== undefined ? `<p>・${escapeHtml(item.causes[chosen].note)}</p>` : "";
            }).join("")}
          </div>
        ` : ""}

        ${showResult ? principleHtml("p") : ""}

        <div class="action-row">
          ${showResult
            ? `<button class="ef-btn ef-cut-btn" type="button" id="retryPBtn">重新練習</button>${nextDayButton(0)}`
            : isDuo
              ? `<button class="ef-btn ef-btn-primary ef-cut-btn" type="button" id="submitDuoPBtn" ${curPicked.length !== 3 ? "disabled" : ""}>${state.duo.turn === 0 ? "鎖定並交給對方" : "揭曉兩人結果"}</button>`
              : `<button class="ef-btn ef-btn-primary ef-cut-btn" type="button" id="submitPBtn" ${curPicked.length !== 3 || pickedGoodItems.some(i => state.p.causes[i.id] === undefined) ? "disabled" : ""}>確認結果與原理卡</button>`
          }
        </div>
      </div>
    `;

    root.querySelectorAll("[data-pid]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pid;
        const arr = isDuo ? (state.duo.turn === 0 ? state.duo.p.a : state.duo.p.b) : state.p.picked;
        const pos = arr.indexOf(id);
        if (pos >= 0) arr.splice(pos, 1);
        else if (arr.length < 3) arr.push(id);
        else showToast("最多選 3 件，先取消一件再選。");
        saveState();
        renderAll();
      });
    });

    root.querySelectorAll("[data-cause-item]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.p.causes[btn.dataset.causeItem] = Number(btn.dataset.causeIdx);
        saveState();
        renderAll();
      });
    });

    const submitP = document.getElementById("submitPBtn");
    if (submitP) {
      submitP.addEventListener("click", () => {
        const hits = state.p.picked.filter(id => P_EVENTS.find(e => e.id === id)?.type === "good");
        state.p.goodHits = hits.length;
        state.p.causeHits = hits.filter(id => {
          const item = P_EVENTS.find(e => e.id === id);
          return state.p.causes[id] === item.bestCause;
        }).length;
        state.p.submitted = true;
        state.done.p = true;
        saveState();
        renderAll();
      });
    }

    const submitDuoP = document.getElementById("submitDuoPBtn");
    if (submitDuoP) {
      submitDuoP.addEventListener("click", () => {
        if (state.duo.turn === 0) state.duo.turn = 1;
        else {
          state.duo.turn = 2;
          state.done.p = true;
        }
        saveState();
        renderAll();
      });
    }

    const retryP = document.getElementById("retryPBtn");
    if (retryP) {
      retryP.addEventListener("click", () => {
        state.p = { picked: [], causes: {}, submitted: false, goodHits: 0, causeHits: 0 };
        state.duo.p = { a: [], b: [] };
        state.duo.turn = 0;
        saveState();
        renderAll();
      });
    }
    bindNextButtons(root);
  }

  // ---------------------------------------------------------------------------
  // 5. Day 02 — E：心流通道調節台（Challenge × Skill + 干擾判斷）
  // ---------------------------------------------------------------------------
  const E_TASKS = [
    { name: "整理專題／專案的 30 頁參考資料", skill: 4, hint: "目前你只熟悉其中一半內容，一次要做完 30 頁會直接爆掉。試著把難度調到「拆成 1 段重點」。" },
    { name: "把今天要報告的結論頁寫出來", skill: 6, hint: "這個任務你滿熟的，太簡單反而容易分心滑手機。調整到略高於目前能力（6–7）最容易專注。" }
  ];

  function getFlowZone(skill, challenge) {
    const diff = challenge - skill;
    if (diff >= 2) return { key: "anxiety", label: "焦慮過載" };
    if (diff <= -2) return { key: "boredom", label: "無聊分心" };
    return { key: "flow", label: "FLOW 心流" };
  }

  function renderFlowSvg(skill, challenge) {
    // 0..10 mapping to 24..224
    const mapX = v => 24 + v * 19;
    const mapY = v => 204 - v * 18;
    const px = mapX(skill);
    const py = mapY(challenge);
    return `
      <svg class="flow-svg" viewBox="0 0 240 230" aria-label="心流通道圖：能力 ${skill}，挑戰 ${challenge}">
        <rect x="24" y="24" width="190" height="180" fill="var(--ef-panel)" stroke="var(--ef-ink)" stroke-width="1"/>
        <!-- FLOW diagonal band -->
        <polygon points="${mapX(0)},${mapY(1.6)} ${mapX(8.4)},${mapY(10)} ${mapX(10)},${mapY(10)} ${mapX(10)},${mapY(8.4)} ${mapX(1.6)},${mapY(0)} ${mapX(0)},${mapY(0)}" fill="#fffa00" fill-opacity="0.45"/>
        <text x="68" y="64" font-size="11" font-weight="700" fill="var(--ef-ink-2)">焦慮 ANXIETY</text>
        <text x="122" y="182" font-size="11" font-weight="700" fill="var(--ef-ink-2)">無聊 BOREDOM</text>
        <text x="108" y="114" font-size="12" font-weight="800" fill="#161616" transform="rotate(-43 118 114)">FLOW</text>
        <line x1="24" y1="204" x2="214" y2="204" stroke="var(--ef-ink)" stroke-width="1.5"/>
        <line x1="24" y1="24" x2="24" y2="204" stroke="var(--ef-ink)" stroke-width="1.5"/>
        <text x="119" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ef-ink)">能力 SKILL →</text>
        <text x="12" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ef-ink)" transform="rotate(-90 12 114)">挑戰 CHALLENGE →</text>
        <rect x="${px - 6}" y="${py - 6}" width="12" height="12" fill="#161616" stroke="#fffa00" stroke-width="2.5"/>
      </svg>
    `;
  }

  function renderDayE(root) {
    const task = E_TASKS[Math.min(state.e.taskIdx, E_TASKS.length - 1)];
    const skill = task.skill;
    const challenge = state.e.challenge;
    const zone = getFlowZone(skill, challenge);
    const inInterruptPhase = state.e.taskIdx >= E_TASKS.length && !state.e.finished;
    const curInt = inInterruptPhase ? E_INTERRUPTS[state.e.interruptIdx] : null;

    root.innerHTML = `
      <div class="ef-plate">
        <div class="plate-head">
          <div>
            <span class="ef-eyebrow">// DAY 02 │ ENGAGEMENT &amp; FLOW</span>
            <h2>心流通道調節台</h2>
          </div>
          <span class="ef-tag ${state.done.e ? "ef-tag-active" : ""}">${state.done.e ? "DONE" : "STEP 02"}</span>
        </div>

        <div class="scenario-box">
          <strong>週二 14:00</strong>：你有 30 分鐘可以專心推進手邊的工作／報告。先調整任務切法進入 <strong>FLOW 通道</strong>，再判斷哪些跳出來的訊息該立刻處理。
        </div>

        ${!state.e.finished && !inInterruptPhase ? `
          <div class="sub-head">
            <h3>任務 ${state.e.taskIdx + 1} / ${E_TASKS.length}：${escapeHtml(task.name)}</h3>
            <span class="sub-meta">調整難度至通道內</span>
          </div>
          <div class="flow-layout">
            <div class="flow-chart-wrap">${renderFlowSvg(skill, challenge)}</div>
            <div>
              <div class="flow-readout">
                <div class="flow-stat"><span>SKILL</span><strong>${skill} / 10</strong></div>
                <div class="flow-stat"><span>CHALLENGE</span><strong id="chVal">${challenge} / 10</strong></div>
                <div class="flow-stat ${zone.key === "flow" ? "in-flow" : ""}"><span>ZONE</span><strong id="zoneVal">${zone.label}</strong></div>
              </div>
              <div class="slider-row">
                <div class="slider-head">
                  <label for="challengeRange">調整任務難度／拆解粒度</label>
                  <span>1 拆很細 ← → 10 一次硬扛</span>
                </div>
                <input id="challengeRange" type="range" min="1" max="10" step="1" value="${challenge}" />
              </div>
              <p class="muted-text">${escapeHtml(task.hint)}</p>
              <div style="margin-top:14px;">
                <button id="lockFlowBtn" class="ef-btn ef-btn-primary ef-cut-btn" type="button">鎖定設定，進入專注</button>
              </div>
            </div>
          </div>
          ${lastEFeedback ? `<div class="ef-notice">${escapeHtml(lastEFeedback)}</div>` : ""}
        ` : ""}

        ${inInterruptPhase && curInt ? `
          <div class="sub-head">
            <h3>專注段干擾判斷（${state.e.interruptIdx + 1} / ${E_INTERRUPTS.length}）</h3>
            <span class="sub-meta">分辨真緊急 vs 假緊急</span>
          </div>
          <div class="interrupt-card">
            <span class="int-src">// ${escapeHtml(curInt.src)}</span>
            <p class="int-msg">${escapeHtml(curInt.msg)}</p>
            <div class="btn-pair">
              <button type="button" class="ef-btn ef-cut-btn" data-int-act="defer">先擱置，保持專注</button>
              <button type="button" class="ef-btn ef-btn-primary ef-cut-btn" data-int-act="handle">立刻處理</button>
            </div>
          </div>
          ${lastEFeedback ? `<div class="ef-notice">${escapeHtml(lastEFeedback)}</div>` : ""}
        ` : ""}

        ${state.e.finished ? `
          <div class="ef-notice">
            <strong>本次心流練習結果：</strong>
            心流通道校準 <strong>${state.e.flowHits} / ${E_TASKS.length}</strong> 次；
            干擾判斷適切 <strong>${state.e.intHits} / ${E_INTERRUPTS.length}</strong> 次。
          </div>
          ${lastEFeedback ? `<div class="ef-notice">${escapeHtml(lastEFeedback)}</div>` : ""}
          ${principleHtml("e")}
        ` : ""}

        <div class="action-row">
          <button class="ef-btn ef-cut-btn" type="button" id="retryEBtn">重新校準</button>
          ${state.e.finished ? nextDayButton(1) : `<span class="muted-text">完成 2 次任務校準與 3 則干擾判斷</span>`}
        </div>
      </div>
    `;

    const range = document.getElementById("challengeRange");
    if (range) {
      range.addEventListener("input", () => {
        state.e.challenge = Number(range.value);
        saveState();
        renderAll();
      });
    }

    const lockBtn = document.getElementById("lockFlowBtn");
    if (lockBtn) {
      lockBtn.addEventListener("click", () => {
        const z = getFlowZone(skill, state.e.challenge);
        if (z.key === "flow") {
          state.e.flowHits += 1;
          lastEFeedback = `✓ 落在 FLOW 通道內（能力 ${skill} vs 挑戰 ${state.e.challenge}），既有掌控感也不無聊。`;
        } else {
          lastEFeedback = z.key === "anxiety"
            ? `這次偏「焦慮過載」（差距 +${state.e.challenge - skill}）：實務上可再把任務拆小一階。`
            : `這次偏「無聊分心」（差距 ${state.e.challenge - skill}）：可以加一點小挑戰或限時完成感。`;
        }
        state.e.taskIdx += 1;
        state.e.challenge = state.e.taskIdx === 1 ? 2 : 5;
        saveState();
        renderAll();
      });
    }

    root.querySelectorAll("[data-int-act]").forEach(btn => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.intAct;
        const ok = (act === "handle" && curInt.urgent) || (act === "defer" && !curInt.urgent);
        if (ok) state.e.intHits += 1;
        lastEFeedback = act === "defer" ? curInt.deferFeedback : curInt.handleFeedback;
        state.e.interruptIdx += 1;
        if (state.e.interruptIdx >= E_INTERRUPTS.length) {
          state.e.finished = true;
          state.done.e = true;
        }
        saveState();
        renderAll();
      });
    });

    document.getElementById("retryEBtn").addEventListener("click", () => {
      state.e = { taskIdx: 0, skill: 5, challenge: 2, flowHits: 0, interruptIdx: 0, intHits: 0, intDone: [], finished: false };
      lastEFeedback = "";
      saveState();
      renderAll();
    });
    bindNextButtons(root);
  }

  // ---------------------------------------------------------------------------
  // 6. Day 03 — R：Shelly Gable ACR 四象限對話回應
  // ---------------------------------------------------------------------------
  function renderDayR(root) {
    const isDuo = state.mode === "duo";
    const scIdx = Math.min(state.r.idx, ACR_SCENARIOS.length - 1);
    const sc = ACR_SCENARIOS[scIdx];
    const allDone = state.r.finished || (isDuo && state.duo.turn === 2);

    const curStore = isDuo
      ? (state.duo.turn === 0 ? state.duo.r.a : state.duo.r.b)
      : state.r.answers;

    root.innerHTML = `
      <div class="ef-plate">
        <div class="plate-head">
          <div>
            <span class="ef-eyebrow">// DAY 03 │ RELATIONSHIPS &amp; ACR</span>
            <h2>積極建構式回應實驗</h2>
          </div>
          <span class="ef-tag ${state.done.r ? "ef-tag-active" : ""}">${state.done.r ? "DONE" : "STEP 03"}</span>
        </div>

        ${!allDone ? `
          <div class="sub-head">
            <h3>情境 ${scIdx + 1} / ${ACR_SCENARIOS.length}：${escapeHtml(sc.from)}</h3>
            <span class="sub-meta">選一句你最可能真的回的話</span>
          </div>
          <div class="scenario-box">「${escapeHtml(sc.msg)}」</div>

          <div class="option-stack">
            ${sc.options.map((opt, oi) => {
              const picked = curStore[sc.id] === oi;
              return `
                <button type="button" class="choice-card ${picked ? "selected" : ""}" data-roi="${oi}">
                  <span>${escapeHtml(opt.text)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${!isDuo && lastRFeedback && lastRFeedback.id === sc.id ? `
            <div class="ef-notice">
              <strong>你選的是：${escapeHtml(lastRFeedback.opt.label)}</strong>
              <p>對方感受：${escapeHtml(lastRFeedback.opt.reply)}</p>
              <p>原因：${escapeHtml(lastRFeedback.opt.why)}</p>
            </div>
            <div class="acr-matrix">
              ${sc.options.map(o => `
                <div class="acr-cell ${o.style === lastRFeedback.opt.style ? "picked-cell" : ""} ${o.style === "AC" ? "best-cell" : ""}">
                  <strong>${escapeHtml(o.label)}</strong>
                  <span>${escapeHtml(o.style === "AC" ? "最能加深關係" : o.style === "PC" ? "友善但較平淡" : o.style === "AD" ? "容易壓掉熱情" : "轉移焦點忽略對方")}</span>
                </div>
              `).join("")}
            </div>
          ` : ""}
        ` : `
          ${!isDuo ? `
            <div class="ef-notice">
              <strong>本次 ACR 辨識紀錄：</strong>
              在 3 則日常訊息中，你選中 <strong>${countAcr(state.r.answers)} / 3</strong> 則「積極建構式回應 (ACR)」。
            </div>
          ` : `
            <div class="sub-head">
              <h3>雙人回應差異對照</h3>
              <span class="sub-meta">討論 1 分鐘</span>
            </div>
            <div class="option-stack">
              ${ACR_SCENARIOS.map(s => {
                const oa = s.options[state.duo.r.a[s.id]];
                const ob = s.options[state.duo.r.b[s.id]];
                return `
                  <div class="choice-card locked-note">
                    <strong>${escapeHtml(s.from)}</strong>
                    <span class="choice-meta">${escapeHtml(state.duoPlayers[0])}：${escapeHtml(oa ? oa.label : "未作答")}</span>
                    <span class="choice-meta">${escapeHtml(state.duoPlayers[1])}：${escapeHtml(ob ? ob.label : "未作答")}</span>
                  </div>
                `;
              }).join("")}
            </div>
            <div class="ef-notice">
              <strong>討論題：</strong>回想最近一次有人跟你分享好消息，你當時的反應比較靠近哪一格？如果角色對調，你希望被怎麼回應？
            </div>
          `}
          ${principleHtml("r")}
        `}

        <div class="action-row">
          <button class="ef-btn ef-cut-btn" type="button" id="retryRBtn">重新練習</button>
          ${allDone
            ? nextDayButton(2)
            : (!isDuo && lastRFeedback && lastRFeedback.id === sc.id)
              ? `<button class="ef-btn ef-btn-primary ef-cut-btn" type="button" id="nextRBtn">${scIdx < ACR_SCENARIOS.length - 1 ? "下一則訊息 →" : "查看原理卡"}</button>`
              : `<span class="muted-text">點選任一句回覆查看對方反應</span>`
          }
        </div>
      </div>
    `;

    root.querySelectorAll("[data-roi]").forEach(btn => {
      btn.addEventListener("click", () => {
        const oi = Number(btn.dataset.roi);
        curStore[sc.id] = oi;
        if (isDuo) {
          if (scIdx < ACR_SCENARIOS.length - 1) {
            state.r.idx += 1;
          } else if (state.duo.turn === 0) {
            state.duo.turn = 1;
            state.r.idx = 0;
          } else {
            state.duo.turn = 2;
            state.done.r = true;
          }
        } else {
          lastRFeedback = { id: sc.id, opt: sc.options[oi] };
        }
        saveState();
        renderAll();
      });
    });

    const nextR = document.getElementById("nextRBtn");
    if (nextR) {
      nextR.addEventListener("click", () => {
        if (scIdx < ACR_SCENARIOS.length - 1) {
          state.r.idx += 1;
          lastRFeedback = null;
        } else {
          state.r.finished = true;
          state.done.r = true;
        }
        saveState();
        renderAll();
      });
    }

    document.getElementById("retryRBtn").addEventListener("click", () => {
      state.r = { answers: {}, idx: 0, finished: false };
      state.duo.r = { a: {}, b: {} };
      state.duo.turn = 0;
      lastRFeedback = null;
      saveState();
      renderAll();
    });
    bindNextButtons(root);
  }

  function countAcr(ansMap) {
    return ACR_SCENARIOS.filter(s => {
      const idx = ansMap[s.id];
      return idx !== undefined && s.options[idx]?.style === "AC";
    }).length;
  }

  // ---------------------------------------------------------------------------
  // 7. Day 04 — M：有限精力 × 核心價值配置表
  // ---------------------------------------------------------------------------
  const MAX_ENERGY = 10;

  function calcAlignment(values, taskIds) {
    let total = 0;
    let aligned = 0;
    for (const id of taskIds) {
      const t = M_TASKS.find(x => x.id === id);
      if (!t) continue;
      total += t.cost;
      if (t.values.some(v => values.includes(v))) aligned += t.cost;
    }
    return { total, aligned, pct: total ? Math.round((aligned / total) * 100) : 0 };
  }

  function renderDayM(root) {
    const isDuo = state.mode === "duo";
    const isReveal = isDuo && state.duo.turn === 2;
    const curTasks = isDuo
      ? (state.duo.turn === 0 ? state.duo.m.a : state.duo.m.b)
      : state.m.tasks;
    const stats = calcAlignment(state.m.values, curTasks);
    const showResult = isDuo ? isReveal : state.m.submitted;

    root.innerHTML = `
      <div class="ef-plate">
        <div class="plate-head">
          <div>
            <span class="ef-eyebrow">// DAY 04 │ MEANING &amp; VALUES</span>
            <h2>精力與價值對齊表</h2>
          </div>
          <span class="ef-tag ${state.done.m ? "ef-tag-active" : ""}">${state.done.m ? "DONE" : "STEP 04"}</span>
        </div>

        <div class="scenario-box">
          <strong>週四晚上</strong>：扣掉白天必須做的事，你今天只剩 <strong>10 點精力</strong>。先選出 <strong>2 個你現階段最在乎的價值</strong>，再決定精力要放進哪些事。
        </div>

        <div class="sub-head">
          <h3>1. 選 2 個你最重視的價值</h3>
          <span class="sub-meta">已選 ${state.m.values.length} / 2</span>
        </div>
        <div class="value-chips">
          ${M_VALUES.map(v => `
            <button type="button" class="echo-chip ${state.m.values.includes(v.id) ? "picked" : ""}" data-val="${v.id}" ${showResult ? "disabled" : ""}>
              ${escapeHtml(v.label)}
            </button>
          `).join("")}
        </div>

        ${!isReveal ? `
          <div class="sub-head">
            <h3>2. 配置 10 點精力</h3>
            <span class="sub-meta">已用 ${stats.total} / ${MAX_ENERGY}</span>
          </div>
          <div class="energy-meter">
            <strong class="ef-num">ENERGY</strong>
            <div class="energy-pips">
              ${Array.from({ length: MAX_ENERGY }, (_, i) => {
                const cls = ["energy-pip"];
                if (i < stats.total) cls.push(showResult && i < stats.aligned ? "aligned" : "used");
                return `<span class="${cls.join(" ")}"></span>`;
              }).join("")}
            </div>
            <span class="sub-meta">剩 ${MAX_ENERGY - stats.total}</span>
          </div>
          <div class="option-stack">
            ${M_TASKS.map(t => {
              const sel = curTasks.includes(t.id);
              const matched = t.values.some(v => state.m.values.includes(v));
              return `
                <button type="button" class="choice-card ${sel ? (showResult && matched ? "locked-correct" : "selected") : ""}" data-tid="${t.id}" ${!isDuo && state.m.submitted ? "disabled" : ""}>
                  <span>${escapeHtml(t.text)}</span>
                  <span class="choice-meta">消耗 ${t.cost} 點${showResult ? ` │ ${matched ? "✓ 對齊核心價值" : t.values.length === 0 ? "× 低意義消耗" : "— 與此次選的價值不同"}` : ""}</span>
                </button>
              `;
            }).join("")}
          </div>
        ` : `
          <div class="sub-head">
            <h3>雙人配置對照</h3>
            <span class="sub-meta">討論 1 分鐘</span>
          </div>
          <div class="option-stack">
            ${M_TASKS.filter(t => state.duo.m.a.includes(t.id) || state.duo.m.b.includes(t.id)).map(t => `
              <div class="choice-card locked-note">
                <span>${escapeHtml(t.text)}（${t.cost} 點）</span>
                <span class="choice-meta">
                  ${state.duo.m.a.includes(t.id) ? `[${escapeHtml(state.duoPlayers[0])}] ` : ""}
                  ${state.duo.m.b.includes(t.id) ? `[${escapeHtml(state.duoPlayers[1])}] ` : ""}
                  │ ${t.values.length === 0 ? "純消耗" : t.values.map(v => M_VALUES.find(x => x.id === v)?.label).join("、")}
                </span>
              </div>
            `).join("")}
          </div>
          <div class="ef-notice">
            <strong>討論題：</strong>你們有把有限精力放進「純消耗」嗎？實際生活中，哪一件低意義的事其實可以拒絕或縮短？
          </div>
        `}

        ${!isDuo && state.m.submitted ? `
          <div class="ef-notice">
            <strong>價值一致率：${state.m.alignPct}%</strong>（${stats.aligned} / ${stats.total} 點精力對齊你選的核心價值）
            <p>${state.m.alignPct >= 70 ? "配置相當聚焦：你的時間真的花在自己在乎的事上。" : "注意到嗎？有不少精力流進了消耗型任務或偏離核心價值的事情。"}</p>
          </div>
        ` : ""}

        ${showResult ? principleHtml("m") : ""}

        <div class="action-row">
          ${showResult
            ? `<button class="ef-btn ef-cut-btn" type="button" id="retryMBtn">重新配置</button>${nextDayButton(3)}`
            : isDuo
              ? `<button class="ef-btn ef-btn-primary ef-cut-btn" type="button" id="submitDuoMBtn" ${state.m.values.length !== 2 || stats.total === 0 ? "disabled" : ""}>${state.duo.turn === 0 ? "鎖定並交給對方" : "揭曉兩人配置"}</button>`
              : `<button class="ef-btn ef-btn-primary ef-cut-btn" type="button" id="submitMBtn" ${state.m.values.length !== 2 || stats.total === 0 ? "disabled" : ""}>計算價值一致率</button>`
          }
        </div>
      </div>
    `;

    root.querySelectorAll("[data-val]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.val;
        const pos = state.m.values.indexOf(id);
        if (pos >= 0) state.m.values.splice(pos, 1);
        else if (state.m.values.length < 2) state.m.values.push(id);
        else showToast("先選 2 個最重視的價值就好。");
        saveState();
        renderAll();
      });
    });

    root.querySelectorAll("[data-tid]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.tid;
        const t = M_TASKS.find(x => x.id === id);
        const pos = curTasks.indexOf(id);
        if (pos >= 0) curTasks.splice(pos, 1);
        else if (stats.total + t.cost <= MAX_ENERGY) curTasks.push(id);
        else showToast("剩餘精力不夠，這就是真實的取捨！");
        saveState();
        renderAll();
      });
    });

    const subM = document.getElementById("submitMBtn");
    if (subM) {
      subM.addEventListener("click", () => {
        const res = calcAlignment(state.m.values, state.m.tasks);
        state.m.alignPct = res.pct;
        state.m.used = res.total;
        state.m.submitted = true;
        state.done.m = true;
        saveState();
        renderAll();
      });
    }

    const subDuoM = document.getElementById("submitDuoMBtn");
    if (subDuoM) {
      subDuoM.addEventListener("click", () => {
        if (state.duo.turn === 0) state.duo.turn = 1;
        else {
          state.duo.turn = 2;
          state.done.m = true;
        }
        saveState();
        renderAll();
      });
    }

    const retryM = document.getElementById("retryMBtn");
    if (retryM) {
      retryM.addEventListener("click", () => {
        state.m = { values: [], tasks: [], submitted: false, alignPct: 0, used: 0 };
        state.duo.m = { a: [], b: [] };
        state.duo.turn = 0;
        saveState();
        renderAll();
      });
    }
    bindNextButtons(root);
  }

  // ---------------------------------------------------------------------------
  // 8. Day 05 — A：WOOP 行動拆解台
  // ---------------------------------------------------------------------------
  function renderDayA(root) {
    const canGen = state.a.wish.trim() && state.a.outcome.trim() && state.a.obstacle.trim() && state.a.plan.trim();

    root.innerHTML = `
      <div class="ef-plate">
        <div class="plate-head">
          <div>
            <span class="ef-eyebrow">// DAY 05 │ ACCOMPLISHMENT &amp; WOOP</span>
            <h2>WOOP 行動拆解台</h2>
          </div>
          <span class="ef-tag ${state.done.a ? "ef-tag-active" : ""}">${state.done.a ? "DONE" : "STEP 05"}</span>
        </div>

        <div class="scenario-box">
          <strong>週五收尾</strong>：挑一個你真的常拖延的目標（可直接點下方範本修改），把它寫成一張<strong>遇阻礙就能立刻執行</strong>的 <code>If-Then</code> 行動卡，而不是喊口號。
        </div>

        <div class="value-chips" style="margin-bottom:12px;">
          ${WOOP_TEMPLATES.map((tpl, i) => `
            <button type="button" class="echo-chip" data-tpl="${i}">套用：${escapeHtml(tpl.name)}</button>
          `).join("")}
        </div>

        <div class="woop-grid">
          <div class="woop-step">
            <div class="woop-step-head"><span class="ef-tag">W</span><strong>Wish 具體願望（這週內能檢核）</strong></div>
            <input id="woopW" type="text" maxlength="70" placeholder="例如：這週運動 3 次，每次 20 分鐘" value="${escapeHtml(state.a.wish)}" />
          </div>
          <div class="woop-step">
            <div class="woop-step-head"><span class="ef-tag">O</span><strong>Outcome 最直接的好結果</strong></div>
            <input id="woopO" type="text" maxlength="70" placeholder="例如：白天精神更穩、晚上比較好睡" value="${escapeHtml(state.a.outcome)}" />
          </div>
          <div class="woop-step">
            <div class="woop-step-head"><span class="ef-tag">O</span><strong>Obstacle 最常卡住你的「內在」阻礙</strong></div>
            <input id="woopB" type="text" maxlength="80" placeholder="例如：下班太累想躺床滑手機" value="${escapeHtml(state.a.obstacle)}" />
          </div>
          <div class="woop-step">
            <div class="woop-step-head"><span class="ef-tag ef-tag-active">P</span><strong>Plan（如果……我就先做……）</strong></div>
            <input id="woopP" type="text" maxlength="90" placeholder="如果一回家想躺床，我就先換鞋去樓下走 5 分鐘。" value="${escapeHtml(state.a.plan)}" />
          </div>
        </div>

        ${state.a.generated ? `
          <div class="woop-card-out">
            <span class="ef-eyebrow">// YOUR ACTION CARD</span>
            <p><strong>W 願望：</strong>${escapeHtml(state.a.wish)}</p>
            <p><strong>O 結果：</strong>${escapeHtml(state.a.outcome)}</p>
            <p><strong>O 阻礙：</strong>${escapeHtml(state.a.obstacle)}</p>
            <p><strong>P 計畫：</strong>${escapeHtml(state.a.plan)}</p>
            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="ef-btn ef-cut-btn" id="copyWoopBtn">複製文字帶走</button>
              <button type="button" class="ef-btn ef-cut-btn" id="shareWoopBtn">編成分享碼給朋友</button>
            </div>
          </div>
          ${principleHtml("a")}
        ` : ""}

        <div class="action-row">
          <button id="genWoopBtn" class="ef-btn ef-btn-primary ef-cut-btn" type="button" ${canGen ? "" : "disabled"}>產生我的 WOOP 行動卡</button>
          ${state.a.generated ? nextDayButton(4) : `<span class="muted-text">填完 4 格即可產生真實行動卡</span>`}
        </div>
      </div>
    `;

    root.querySelectorAll("[data-tpl]").forEach(btn => {
      btn.addEventListener("click", () => {
        const tpl = WOOP_TEMPLATES[Number(btn.dataset.tpl)];
        state.a = { wish: tpl.wish, outcome: tpl.outcome, obstacle: tpl.obstacle, plan: tpl.plan, generated: false };
        saveState();
        renderAll();
      });
    });

    const sync = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        state.a[key] = el.value;
        const ok = state.a.wish.trim() && state.a.outcome.trim() && state.a.obstacle.trim() && state.a.plan.trim();
        document.getElementById("genWoopBtn").disabled = !ok;
        saveState();
      });
    };
    sync("woopW", "wish");
    sync("woopO", "outcome");
    sync("woopB", "obstacle");
    sync("woopP", "plan");

    document.getElementById("genWoopBtn").addEventListener("click", () => {
      state.a.generated = true;
      state.done.a = true;
      saveState();
      renderAll();
    });

    const copyBtn = document.getElementById("copyWoopBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const txt = `【WOOP 行動卡】\nW 願望：${state.a.wish}\nO 結果：${state.a.outcome}\nO 阻礙：${state.a.obstacle}\nP 計畫：${state.a.plan}`;
        try {
          await navigator.clipboard.writeText(txt);
          showToast("已複製行動卡文字。");
        } catch {
          showToast("複製受限，請開啟報告中的分享碼複製。");
        }
      });
    }

    const shareBtn = document.getElementById("shareWoopBtn");
    if (shareBtn) {
      shareBtn.addEventListener("click", () => openReportTab("share"));
    }

    bindNextButtons(root);
  }

  function bindNextButtons(root) {
    root.querySelectorAll("[data-go-day]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeDay = Number(btn.dataset.goDay);
        state.duo.turn = 0;
        lastEFeedback = "";
        lastRFeedback = null;
        saveState();
        renderAll();
      });
    });
    const fin = document.getElementById("openFinalReportBtn");
    if (fin) fin.addEventListener("click", () => openReportTab("summary"));
  }

  // ---------------------------------------------------------------------------
  // 9. 總結報告與 LAB-... 行動卡分享碼
  // ---------------------------------------------------------------------------
  function encodeShare(payload) {
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = "";
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return "LAB-" + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeShare(raw) {
    const clean = String(raw || "").trim();
    if (!clean.startsWith("LAB-") || clean.length < 10 || clean.length > MAX_CODE_LEN) {
      throw new Error("分享碼格式不正確（需以 LAB- 開頭且未截斷）。");
    }
    let b64 = clean.slice(4).replace(/-/g, "+").replace(/_/g, "/");
    if (!/^[A-Za-z0-9+/]+$/.test(b64)) throw new Error("分享碼包含無效字元。");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    if (!data || data.v !== 1 || typeof data.p !== "string" || !data.p.trim()) {
      throw new Error("分享碼內容缺失或版本不相容。");
    }
    return {
      v: 1,
      n: typeof data.n === "string" && data.n.trim() ? data.n.trim().slice(0, 12) : "同行者",
      w: typeof data.w === "string" ? data.w.trim().slice(0, 70) : "",
      p: data.p.trim().slice(0, 90)
    };
  }

  function renderReportSummary() {
    const el = document.getElementById("rtabSummary");
    const rows = [
      { code: "P", title: "三件好事與歸因", val: state.done.p ? (state.mode === "duo" ? "雙人完成" : `命中 ${state.p.goodHits}/3 │ 歸因 ${state.p.causeHits}`) : "未完成" },
      { code: "E", title: "心流通道與干擾判斷", val: state.done.e ? `通道 ${state.e.flowHits}/2 │ 干擾 ${state.e.intHits}/3` : "未完成" },
      { code: "R", title: "積極建構式回應 (ACR)", val: state.done.r ? (state.mode === "duo" ? "雙人完成" : `${countAcr(state.r.answers)}/3`) : "未完成" },
      { code: "M", title: "精力 × 價值一致率", val: state.done.m ? (state.mode === "duo" ? "雙人完成" : `${state.m.alignPct}%`) : "未完成" },
      { code: "A", title: "WOOP 行動卡", val: state.done.a ? "已產生" : "未完成" }
    ];
    el.innerHTML = `
      <div class="report-rows">
        ${rows.map(r => `
          <div class="report-row">
            <span class="ef-tag ${r.val !== "未完成" ? "ef-tag-active" : ""}">${r.code}</span>
            <span>${r.title}</span>
            <span class="r-val">${escapeHtml(r.val)}</span>
          </div>
        `).join("")}
      </div>
      ${state.a.generated ? `
        <div class="ef-notice">
          <strong>你的本週行動卡</strong>
          <p>${escapeHtml(state.a.plan)}</p>
        </div>
      ` : `<div class="ef-notice">完成 Day 05（A）後，這裡會顯示你這週具體要執行的一句 If-Then 計畫。</div>`}
    `;
  }

  function renderPeerCards() {
    const wrap = document.getElementById("peerCardsList");
    if (!state.peerCards.length) {
      wrap.innerHTML = "";
      return;
    }
    wrap.innerHTML = state.peerCards.map(c => `
      <div class="peer-card">
        <strong>${escapeHtml(c.n)}</strong>${c.w ? ` │ ${escapeHtml(c.w)}` : ""}
        <p>${escapeHtml(c.p)}</p>
      </div>
    `).join("");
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

  // ---------------------------------------------------------------------------
  // 10. 主渲染與事件
  // ---------------------------------------------------------------------------
  function renderAll() {
    renderChrome();
    const root = document.getElementById("stageRoot");
    const dayKey = DAYS[state.activeDay].key;
    if (dayKey === "p") renderDayP(root);
    else if (dayKey === "e") renderDayE(root);
    else if (dayKey === "r") renderDayR(root);
    else if (dayKey === "m") renderDayM(root);
    else renderDayA(root);
  }

  function bindGlobalEvents() {
    if (hasSave) document.getElementById("resumeNote").classList.remove("hidden");
    if (corruptMsg) {
      const b = document.getElementById("corruptBanner");
      b.textContent = corruptMsg;
      b.classList.remove("hidden");
    }

    document.getElementById("startSoloBtn").addEventListener("click", () => {
      state.mode = "solo";
      document.getElementById("welcomeModal").classList.add("hidden");
      saveState();
      renderAll();
    });
    document.getElementById("startDuoBtn").addEventListener("click", () => {
      document.getElementById("welcomeModal").classList.add("hidden");
      document.getElementById("duoModal").classList.remove("hidden");
    });

    document.getElementById("confirmDuoBtn").addEventListener("click", () => {
      state.duoPlayers = [
        document.getElementById("p1Input").value.trim().slice(0, 10) || "旅人 A",
        document.getElementById("p2Input").value.trim().slice(0, 10) || "旅人 B"
      ];
      state.mode = "duo";
      state.duo.turn = 0;
      document.getElementById("duoModal").classList.add("hidden");
      saveState();
      renderAll();
    });

    document.getElementById("modeBtn").addEventListener("click", () => {
      if (state.mode === "solo") {
        document.getElementById("p1Input").value = state.duoPlayers[0];
        document.getElementById("p2Input").value = state.duoPlayers[1];
        document.getElementById("duoModal").classList.remove("hidden");
      } else {
        state.mode = "solo";
        state.duo.turn = 0;
        saveState();
        renderAll();
        showToast("已切換回單人練習。");
      }
    });

    document.getElementById("reportBtn").addEventListener("click", () => openReportTab("summary"));
    document.getElementById("themeBtn").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
    });

    document.querySelectorAll("[data-close]").forEach(btn => {
      btn.addEventListener("click", () => document.getElementById(btn.dataset.close).classList.add("hidden"));
    });
    document.querySelectorAll("[data-rtab]").forEach(btn => {
      btn.addEventListener("click", () => openReportTab(btn.dataset.rtab));
    });

    document.getElementById("genShareBtn").addEventListener("click", () => {
      if (!state.a.plan.trim()) {
        showToast("請先在 Day 05（A）填寫你的 If-Then 計畫。");
        return;
      }
      const code = encodeShare({
        v: 1,
        n: document.getElementById("shareName").value.trim() || "同行者",
        w: state.a.wish.trim(),
        p: state.a.plan.trim()
      });
      document.getElementById("shareCodeOut").value = code;
      document.getElementById("shareOutWrap").classList.remove("hidden");
    });

    document.getElementById("copyShareBtn").addEventListener("click", async () => {
      const out = document.getElementById("shareCodeOut");
      try {
        await navigator.clipboard.writeText(out.value);
        showToast("已複製行動卡分享碼。");
      } catch {
        out.focus();
        out.select();
        showToast("已全選，請長按或按 Ctrl+C 複製。");
      }
    });

    document.getElementById("importShareBtn").addEventListener("click", () => {
      const box = document.getElementById("importPreview");
      try {
        const card = decodeShare(document.getElementById("shareCodeIn").value);
        state.peerCards.unshift(card);
        if (state.peerCards.length > MAX_PEER_CARDS) state.peerCards.pop();
        box.classList.remove("hidden");
        box.innerHTML = `<strong>已收藏來自 ${escapeHtml(card.n)} 的行動卡</strong><p>${escapeHtml(card.p)}</p>`;
        saveState();
        renderPeerCards();
      } catch (err) {
        box.classList.remove("hidden");
        box.textContent = err.message;
      }
    });

    document.getElementById("resetAllBtn").addEventListener("click", () => {
      if (!window.confirm("確定要清除全部練習紀錄與行動卡嗎？")) return;
      state = defaultState();
      corruptMsg = "";
      lastEFeedback = "";
      lastRFeedback = null;
      document.getElementById("corruptBanner").classList.add("hidden");
      saveState();
      document.getElementById("reportModal").classList.add("hidden");
      renderAll();
      showToast("已清除紀錄，重新開始。");
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        ["reportModal", "duoModal"].forEach(id => document.getElementById(id).classList.add("hidden"));
      }
    });
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  bindGlobalEvents();
  renderAll();
  registerSW();
})();
