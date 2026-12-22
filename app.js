(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. 常數與已驗證關卡資料 (rot: 0='/', 1='\'; dir: 0=N, 1=E, 2=S, 3=W)
  // ---------------------------------------------------------------------------
  const SAVE_KEY = "echoes_of_flow_perma_v1";
  const BACKUP_KEY = "echoes_of_flow_corrupted_backup";
  const SCHEMA_VERSION = 1;
  const MAX_CODE_LEN = 320;
  const MAX_USED_CODES = 50;

  const DX = [0, 1, 0, -1];
  const DY = [-1, 0, 1, 0];
  const SLASH = [1, 0, 3, 2];
  const BACKSLASH = [3, 2, 1, 0];

  const SOLO_LEVELS = [
    {
      id: "s1", name: "晨霧初醒", theme: "第一道光", w: 5, h: 5,
      meaning: "輕輕轉動一個念頭，光便能照亮原本安靜的角落。",
      sources: [{ x: 0, y: 2, dir: 1, color: "warm" }],
      targets: [{ x: 3, y: 0, color: "warm" }],
      fixed: [{ type: "wall", x: 4, y: 2 }],
      mirrors: [{ x: 3, y: 2, init: 1, sol: 0 }]
    },
    {
      id: "s2", name: "林間折光", theme: "溫柔轉彎", w: 5, h: 5,
      meaning: "直線遇到阻礙時，換個角度仍能抵達想去的遠方。",
      sources: [{ x: 0, y: 1, dir: 1, color: "warm" }],
      targets: [{ x: 4, y: 3, color: "warm" }],
      fixed: [{ type: "wall", x: 3, y: 1 }, { type: "wall", x: 1, y: 3 }],
      mirrors: [
        { x: 2, y: 1, init: 0, sol: 1 },
        { x: 2, y: 3, init: 0, sol: 1 },
        { x: 0, y: 3, init: 0, sol: 0 }
      ]
    },
    {
      id: "s3", name: "稜鏡分語", theme: "分享光亮", w: 5, h: 5,
      meaning: "一份小小的光經過稜鏡，能同時照見兩個方向。",
      sources: [{ x: 0, y: 3, dir: 1, color: "warm" }],
      targets: [{ x: 1, y: 1, color: "warm" }, { x: 4, y: 0, color: "warm" }],
      fixed: [{ type: "splitter", x: 3, y: 1 }, { type: "wall", x: 4, y: 3 }],
      mirrors: [
        { x: 3, y: 3, init: 1, sol: 0 },
        { x: 4, y: 1, init: 1, sol: 0 },
        { x: 0, y: 1, init: 0, sol: 0 }
      ]
    },
    {
      id: "s4", name: "靜湖倒影", theme: "專注與心流", w: 5, h: 5,
      meaning: "放慢呼吸看清路徑，每個轉折都會溫柔地歸位。",
      sources: [{ x: 2, y: 0, dir: 2, color: "warm" }],
      targets: [{ x: 0, y: 0, color: "warm" }, { x: 4, y: 4, color: "warm" }],
      fixed: [{ type: "splitter", x: 2, y: 2 }, { type: "wall", x: 2, y: 4 }],
      mirrors: [
        { x: 0, y: 2, init: 0, sol: 1 },
        { x: 4, y: 2, init: 0, sol: 1 },
        { x: 1, y: 4, init: 1, sol: 1 },
        { x: 3, y: 0, init: 0, sol: 0 }
      ]
    },
    {
      id: "s5", name: "回聲長廊", theme: "繞過陰影", w: 6, h: 6,
      meaning: "有些低谷不用硬撞，順著光繞行也能回到開闊處。",
      sources: [{ x: 0, y: 1, dir: 1, color: "warm" }],
      targets: [{ x: 5, y: 1, color: "warm" }, { x: 4, y: 5, color: "warm" }],
      fixed: [{ type: "wall", x: 2, y: 1 }, { type: "wall", x: 2, y: 2 }, { type: "splitter", x: 4, y: 3 }],
      mirrors: [
        { x: 1, y: 1, init: 0, sol: 1 },
        { x: 1, y: 3, init: 0, sol: 1 },
        { x: 4, y: 1, init: 1, sol: 0 },
        { x: 3, y: 1, init: 0, sol: 0 },
        { x: 0, y: 4, init: 1, sol: 1 }
      ]
    },
    {
      id: "s6", name: "雙色初遇", theme: "各自發光", w: 6, h: 6,
      meaning: "溫暖的琥珀光與沈靜的晴空光，都有屬於自己的位置。",
      sources: [
        { x: 0, y: 0, dir: 1, color: "warm" },
        { x: 5, y: 5, dir: 3, color: "cool" }
      ],
      targets: [
        { x: 5, y: 2, color: "warm" },
        { x: 0, y: 3, color: "cool" }
      ],
      fixed: [{ type: "wall", x: 3, y: 0 }, { type: "wall", x: 2, y: 5 }],
      mirrors: [
        { x: 2, y: 0, init: 0, sol: 1 },
        { x: 2, y: 2, init: 1, sol: 1 },
        { x: 3, y: 5, init: 0, sol: 1 },
        { x: 3, y: 3, init: 1, sol: 1 },
        { x: 1, y: 4, init: 0, sol: 0 }
      ]
    },
    {
      id: "s7", name: "心燈共振", theme: "交會的力量", w: 6, h: 6,
      meaning: "當兩種不同的力量在中心交會，會生出更溫柔的光。",
      sources: [
        { x: 0, y: 1, dir: 1, color: "warm" },
        { x: 5, y: 4, dir: 3, color: "cool" }
      ],
      targets: [{ x: 3, y: 2, color: "harmony" }],
      fixed: [{ type: "wall", x: 3, y: 0 }, { type: "wall", x: 1, y: 4 }],
      mirrors: [
        { x: 1, y: 1, init: 0, sol: 1 },
        { x: 1, y: 2, init: 0, sol: 1 },
        { x: 3, y: 4, init: 0, sol: 1 },
        { x: 2, y: 3, init: 0, sol: 0 },
        { x: 4, y: 1, init: 1, sol: 1 }
      ]
    },
    {
      id: "s8", name: "歸途燈海", theme: "點亮聖域", w: 6, h: 6,
      meaning: "你親手點亮的每一盞燈，都會留在這片星海裡陪伴自己。",
      sources: [
        { x: 0, y: 2, dir: 1, color: "warm" },
        { x: 5, y: 3, dir: 3, color: "cool" }
      ],
      targets: [
        { x: 1, y: 0, color: "warm" },
        { x: 4, y: 5, color: "cool" },
        { x: 3, y: 2, color: "harmony" }
      ],
      fixed: [
        { type: "splitter", x: 1, y: 2 },
        { type: "splitter", x: 4, y: 3 },
        { type: "wall", x: 2, y: 1 },
        { type: "wall", x: 3, y: 4 }
      ],
      mirrors: [
        { x: 1, y: 4, init: 0, sol: 1 },
        { x: 2, y: 4, init: 0, sol: 0 },
        { x: 2, y: 2, init: 1, sol: 0 },
        { x: 4, y: 1, init: 0, sol: 1 },
        { x: 3, y: 1, init: 0, sol: 0 },
        { x: 0, y: 0, init: 1, sol: 1 },
        { x: 5, y: 5, init: 0, sol: 0 }
      ]
    }
  ];

  const COOP_LEVELS = [
    {
      id: "c1", name: "初度共振", theme: "彼此照見", w: 5, h: 5,
      meaning: "一個人能走得很快，兩道光交會卻能照出溫柔的彩虹。",
      sources: [
        { x: 0, y: 1, dir: 1, color: "warm" },
        { x: 4, y: 3, dir: 3, color: "cool" }
      ],
      targets: [{ x: 2, y: 2, color: "harmony" }],
      fixed: [{ type: "wall", x: 4, y: 1 }, { type: "wall", x: 0, y: 3 }],
      mirrors: [
        { x: 2, y: 1, init: 0, sol: 1, owner: "p1" },
        { x: 2, y: 3, init: 0, sol: 1, owner: "p2" }
      ]
    },
    {
      id: "c2", name: "雙橋微光", theme: "互相成全", w: 6, h: 6,
      meaning: "你替我守住轉角，我替你點亮終點，默契就在光影裡。",
      sources: [
        { x: 0, y: 0, dir: 1, color: "warm" },
        { x: 5, y: 5, dir: 3, color: "cool" }
      ],
      targets: [
        { x: 2, y: 2, color: "harmony" },
        { x: 3, y: 3, color: "harmony" }
      ],
      fixed: [
        { type: "splitter", x: 2, y: 3 },
        { type: "splitter", x: 3, y: 2 },
        { type: "wall", x: 4, y: 0 },
        { type: "wall", x: 1, y: 5 }
      ],
      mirrors: [
        { x: 1, y: 0, init: 0, sol: 1, owner: "p1" },
        { x: 1, y: 1, init: 1, sol: 1, owner: "p1" },
        { x: 2, y: 1, init: 0, sol: 1, owner: "any" },
        { x: 4, y: 5, init: 0, sol: 1, owner: "p2" },
        { x: 4, y: 4, init: 1, sol: 1, owner: "p2" },
        { x: 3, y: 4, init: 0, sol: 1, owner: "any" }
      ]
    },
    {
      id: "c3", name: "星軌協力", theme: "同頻默契", w: 6, h: 6,
      meaning: "當兩份專注往同一個方向流動，複雜也會變得輕盈。",
      sources: [
        { x: 0, y: 4, dir: 1, color: "warm" },
        { x: 5, y: 1, dir: 3, color: "cool" }
      ],
      targets: [
        { x: 0, y: 2, color: "warm" },
        { x: 5, y: 2, color: "cool" },
        { x: 2, y: 2, color: "harmony" }
      ],
      fixed: [
        { type: "splitter", x: 1, y: 2 },
        { type: "splitter", x: 4, y: 2 },
        { type: "wall", x: 3, y: 4 },
        { type: "wall", x: 2, y: 0 }
      ],
      mirrors: [
        { x: 1, y: 4, init: 1, sol: 0, owner: "p1" },
        { x: 4, y: 1, init: 1, sol: 0, owner: "p2" },
        { x: 0, y: 0, init: 0, sol: 0, owner: "p1" },
        { x: 5, y: 5, init: 1, sol: 1, owner: "p2" }
      ]
    },
    {
      id: "c4", name: "共鳴星海", theme: "並肩成光", w: 6, h: 6,
      meaning: "無論並肩解開最後一道題，還是留下一句祝福，我們都不孤單。",
      sources: [
        { x: 0, y: 0, dir: 1, color: "warm" },
        { x: 5, y: 5, dir: 3, color: "cool" }
      ],
      targets: [
        { x: 1, y: 4, color: "warm" },
        { x: 4, y: 1, color: "cool" },
        { x: 2, y: 2, color: "harmony" },
        { x: 3, y: 3, color: "harmony" }
      ],
      fixed: [
        { type: "splitter", x: 1, y: 2 },
        { type: "splitter", x: 4, y: 3 },
        { type: "wall", x: 5, y: 0 },
        { type: "wall", x: 0, y: 5 }
      ],
      mirrors: [
        { x: 1, y: 0, init: 0, sol: 1, owner: "p1" },
        { x: 0, y: 2, init: 1, sol: 0, owner: "p1" },
        { x: 0, y: 4, init: 1, sol: 1, owner: "any" },
        { x: 3, y: 2, init: 0, sol: 1, owner: "p1" },
        { x: 4, y: 5, init: 0, sol: 1, owner: "p2" },
        { x: 5, y: 3, init: 1, sol: 0, owner: "p2" },
        { x: 5, y: 1, init: 1, sol: 1, owner: "any" },
        { x: 2, y: 3, init: 0, sol: 1, owner: "p2" }
      ]
    }
  ];

  const PERMA_META = [
    { key: "p", code: "P", label: "正向情緒", color: "#f6c461", tip: "多留意點亮星燈時那一口輕呼與放鬆感，平靜本身就是一種喜悅。" },
    { key: "e", code: "E", label: "投入心流", color: "#6fd3a7", tip: "當問題剛剛好需要思考、又不至於讓人焦慮，心流會自然發生。" },
    { key: "r", code: "R", label: "正向關係", color: "#f0958d", tip: "和朋友合作一題，或傳送一句真實祝福，都會讓光芒走得更遠。" },
    { key: "m", code: "M", label: "意義", color: "#b69ef0", tip: "每一次轉向不只是解謎，而是在提醒自己：微小的改變也能帶來光。" },
    { key: "a", code: "A", label: "成就", color: "#70c7f2", tip: "每顆亮起的星燈都記錄了你的耐心與清晰，不用急著一次解完。" }
  ];

  const ECHO_FEELINGS = ["平靜 ✨", "開心 😊", "專注 🎯", "有成就感 🌟", "覺得溫暖 💛"];

  const BLESSING_PRESETS = [
    "願你今天也能找到屬於自己的寧靜光芒。",
    "不必匆忙，每道光都有抵達終點的節奏。",
    "謝謝你陪我一起看這片安靜的星海。",
    "如果今天有點累，先替自己點一盞暖燈吧。"
  ];

  const BADGES = [
    { id: "first_clear", emoji: "✨", name: "第一道光", desc: "點亮第 1 關星燈", check: s => totalCleared(s) >= 1 },
    { id: "par_master", emoji: "🎯", name: "恰到好處", desc: "以參考步數（Par）內完成任一關", check: s => s.stats.parClears >= 1 },
    { id: "pure_flow", emoji: "🌊", name: "靜謐心流", desc: "在不使用提示下完成 3 關", check: s => s.stats.pureFlowClears >= 3 },
    { id: "harmony_first", emoji: "💫", name: "雙色交會", desc: "成功點亮共鳴心燈關卡（s7/s8 或合作關）", check: s => s.stats.harmonyClears >= 1 },
    { id: "solo_all", emoji: "🌌", name: "歸途燈海", desc: "完成全部 8 個單人關卡", check: s => SOLO_LEVELS.every(l => s.cleared[l.id]) },
    { id: "coop_first", emoji: "🤝", name: "並肩同行", desc: "完成第 1 個雙人合作關卡", check: s => COOP_LEVELS.some(l => s.cleared[l.id]) },
    { id: "blessing_link", emoji: "💌", name: "微光信使", desc: "送出或收下 1 份祝福碼", check: s => s.stats.blessingsSent + s.stats.blessingsReceived >= 1 },
    { id: "all_stars", emoji: "👑", name: "星海守燈人", desc: "完成全部 12 個單雙人關卡", check: s => totalCleared(s) >= 12 }
  ];

  // ---------------------------------------------------------------------------
  // 2. 狀態管理與存檔容錯
  // ---------------------------------------------------------------------------
  function defaultState() {
    return {
      v: SCHEMA_VERSION,
      mode: "solo",
      theme: "light",
      levelIdx: { solo: 0, coop: 0 },
      players: ["琥珀旅人", "晴空旅人"],
      soundOn: true,
      cleared: {},      // { s1: { bestMoves, usedHint, parMet } }
      perma: { p: 0, e: 0, r: 0, m: 0, a: 0 },
      badges: [],
      usedCodes: [],
      logs: ["微光聖域已開啟，等待你點亮第一盞心燈。"],
      stats: {
        rotations: 0,
        hintsUsed: 0,
        parClears: 0,
        pureFlowClears: 0,
        harmonyClears: 0,
        echoesPicked: 0,
        blessingsSent: 0,
        blessingsReceived: 0
      }
    };
  }

  let corruptedSaveWarning = "";
  let hasExistingSave = false;

  function loadState() {
    let raw = null;
    try {
      raw = localStorage.getItem(SAVE_KEY);
    } catch {
      return defaultState();
    }
    if (!raw) return defaultState();

    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || parsed.v !== SCHEMA_VERSION) {
        throw new Error("存檔版本不相容");
      }
      hasExistingSave = true;
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        levelIdx: { ...base.levelIdx, ...(parsed.levelIdx || {}) },
        players: Array.isArray(parsed.players) && parsed.players.length === 2
          ? [String(parsed.players[0]).slice(0, 10) || "琥珀旅人", String(parsed.players[1]).slice(0, 10) || "晴空旅人"]
          : base.players,
        cleared: parsed.cleared && typeof parsed.cleared === "object" ? parsed.cleared : {},
        perma: { ...base.perma, ...(parsed.perma || {}) },
        badges: Array.isArray(parsed.badges) ? parsed.badges : [],
        usedCodes: Array.isArray(parsed.usedCodes) ? parsed.usedCodes.slice(-MAX_USED_CODES) : [],
        logs: Array.isArray(parsed.logs) ? parsed.logs.slice(0, 8).map(String) : base.logs,
        stats: { ...base.stats, ...(parsed.stats || {}) }
      };
    } catch (err) {
      try {
        localStorage.setItem(BACKUP_KEY, raw.slice(0, 4000));
      } catch {
        // 忽略備份寫入失敗
      }
      corruptedSaveWarning = `偵測到舊版或異常存檔，已自動備份原內容並重新初始化（${err.message}）。`;
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      // 隱私模式或配額滿時不中斷遊戲
    }
  }

  function totalCleared(s) {
    return Object.keys(s.cleared).length;
  }

  let state = loadState();
  let mirrorRots = [];
  let moves = 0;
  let usedHintThisLevel = false;
  let hintedMirrorIdx = -1;
  let isLevelCleared = false;
  let prevLitCount = 0;
  let echoPickedThisClear = false;
  let audioCtx = null;

  // ---------------------------------------------------------------------------
  // 3. 純函式：關卡查詢與光束模擬引擎
  // ---------------------------------------------------------------------------
  function getLevels(mode = state.mode) {
    return mode === "coop" ? COOP_LEVELS : SOLO_LEVELS;
  }

  function getCurrentLevel() {
    const list = getLevels();
    const idx = Math.max(0, Math.min(list.length - 1, state.levelIdx[state.mode] || 0));
    state.levelIdx[state.mode] = idx;
    return list[idx];
  }

  function getPar(level) {
    return level.mirrors.filter(m => m.init !== m.sol).length;
  }

  function traceBeams(level, rots) {
    const { w, h } = level;
    const fixedMap = new Map();
    for (const f of level.fixed || []) {
      fixedMap.set(`${f.x},${f.y}`, f);
    }
    const targetMap = new Map();
    for (const t of level.targets) {
      targetMap.set(`${t.x},${t.y}`, t);
    }
    const mirrorMap = new Map();
    level.mirrors.forEach((m, i) => {
      mirrorMap.set(`${m.x},${m.y}`, rots[i]);
    });

    const segments = [];
    const litColors = new Map();
    const visited = new Set();
    const queue = level.sources.map(s => ({ x: s.x, y: s.y, dir: s.dir, color: s.color }));

    while (queue.length > 0) {
      const ray = queue.pop();
      let px = ray.x;
      let py = ray.y;
      let dir = ray.dir;
      const color = ray.color;

      let steps = 0;
      while (steps < w * h * 4) {
        steps++;
        const nx = px + DX[dir];
        const ny = py + DY[dir];

        if (nx < 0 || nx >= w || ny < 0 || ny >= h) {
          // 柔和延伸到棋盤邊界
          segments.push({
            x1: px + 0.5,
            y1: py + 0.5,
            x2: px + 0.5 + DX[dir] * 0.5,
            y2: py + 0.5 + DY[dir] * 0.5,
            color
          });
          break;
        }

        segments.push({
          x1: px + 0.5,
          y1: py + 0.5,
          x2: nx + 0.5,
          y2: ny + 0.5,
          color
        });

        const stateKey = `${nx},${ny},${dir},${color}`;
        if (visited.has(stateKey)) break;
        visited.add(stateKey);

        const cellKey = `${nx},${ny}`;
        if (targetMap.has(cellKey)) {
          if (!litColors.has(cellKey)) litColors.set(cellKey, new Set());
          litColors.get(cellKey).add(color);
        }

        const fixed = fixedMap.get(cellKey);
        if (fixed) {
          if (fixed.type === "wall") break;
          if (fixed.type === "splitter") {
            queue.push({ x: nx, y: ny, dir: (dir + 1) % 4, color });
            queue.push({ x: nx, y: ny, dir: (dir + 3) % 4, color });
            break;
          }
        }

        if (mirrorMap.has(cellKey)) {
          const rot = mirrorMap.get(cellKey);
          dir = rot === 0 ? SLASH[dir] : BACKSLASH[dir];
        }

        px = nx;
        py = ny;
      }
    }

    let litCount = 0;
    const targetStates = level.targets.map(t => {
      const cols = litColors.get(`${t.x},${t.y}`) || new Set();
      const satisfied = t.color === "harmony"
        ? cols.has("warm") && cols.has("cool")
        : cols.has(t.color);
      if (satisfied) litCount++;
      return { ...t, satisfied, hasWarm: cols.has("warm"), hasCool: cols.has("cool") };
    });

    return {
      segments,
      targetStates,
      litCount,
      totalTargets: level.targets.length,
      solved: litCount === level.targets.length
    };
  }

  // ---------------------------------------------------------------------------
  // 4. Web Audio 五聲音階合成音效（首次手勢解鎖）
  // ---------------------------------------------------------------------------
  const PENTA = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0];

  function getAudioCtx() {
    if (!state.soundOn) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playTone(freq, duration = 0.25, peak = 0.06, delay = 0) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch {
      // 忽略音訊例外
    }
  }

  function playChord(freqs, stagger = 0.055) {
    freqs.forEach((f, i) => playTone(f, 0.45, 0.055, i * stagger));
  }

  // ---------------------------------------------------------------------------
  // 5. 分享碼編解碼 (UTF-8 Base64url + 嚴格驗證)
  // ---------------------------------------------------------------------------
  function encodeCode(payload) {
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = "";
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return "ECHO-" + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeCode(raw) {
    const clean = String(raw || "").trim();
    if (!clean.startsWith("ECHO-") || clean.length > MAX_CODE_LEN || clean.length < 10) {
      throw new Error("祝福碼格式不正確，請確認開頭為 ECHO- 且未截斷。");
    }
    let b64 = clean.slice(5).replace(/-/g, "+").replace(/_/g, "/");
    if (!/^[A-Za-z0-9+/]+$/.test(b64)) {
      throw new Error("祝福碼包含無效字元。");
    }
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    if (!data || data.v !== 1 || typeof data.m !== "string" || !data.m.trim()) {
      throw new Error("祝福碼內容缺失或版本不相容。");
    }
    return {
      v: 1,
      f: typeof data.f === "string" && data.f.trim() ? data.f.trim().slice(0, 14) : "微光旅人",
      m: data.m.trim().slice(0, 60),
      s: Number.isFinite(data.s) ? Math.max(0, Math.min(12, Math.floor(data.s))) : 0
    };
  }

  // ---------------------------------------------------------------------------
  // 6. 工具函式
  // ---------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function addLog(text) {
    state.logs.unshift(String(text).slice(0, 80));
    if (state.logs.length > 6) state.logs.pop();
  }

  function addPerma(key, val) {
    state.perma[key] = (state.perma[key] || 0) + val;
  }

  function showToast(msg) {
    const stack = document.getElementById("toastStack");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 2400);
  }

  function checkBadges() {
    let unlockedAny = false;
    for (const b of BADGES) {
      if (!state.badges.includes(b.id) && b.check(state)) {
        state.badges.push(b.id);
        addPerma("a", 3);
        addLog(`達成里程碑：${b.emoji} ${b.name}`);
        showToast(`🏆 成就解鎖：${b.emoji} ${b.name}`);
        unlockedAny = true;
      }
    }
    return unlockedAny;
  }

  // ---------------------------------------------------------------------------
  // 7. 關卡載入與操作
  // ---------------------------------------------------------------------------
  function loadCurrentLevel() {
    const level = getCurrentLevel();
    mirrorRots = level.mirrors.map(m => m.init);
    moves = 0;
    usedHintThisLevel = false;
    hintedMirrorIdx = -1;
    isLevelCleared = false;
    echoPickedThisClear = false;
    const sim = traceBeams(level, mirrorRots);
    prevLitCount = sim.litCount;
    document.getElementById("clearBanner").classList.add("hidden");
    renderAll();
  }

  function onRotateMirror(idx) {
    if (isLevelCleared) return;
    const level = getCurrentLevel();
    mirrorRots[idx] = mirrorRots[idx] === 0 ? 1 : 0;
    moves += 1;
    state.stats.rotations += 1;
    if (hintedMirrorIdx === idx) hintedMirrorIdx = -1;
    addPerma("e", 1);

    const sim = traceBeams(level, mirrorRots);
    if (sim.litCount > prevLitCount) {
      playTone(PENTA[Math.min(PENTA.length - 1, sim.litCount + 2)], 0.34, 0.075);
      addPerma("p", 1);
    } else {
      playTone(PENTA[idx % 4], 0.14, 0.04);
    }
    prevLitCount = sim.litCount;

    if (sim.solved) {
      handleLevelClear(level);
    } else {
      renderBoard(level, sim);
      renderHeader(level, sim);
      renderPermaAll();
    }
    saveState();
  }

  function handleLevelClear(level) {
    isLevelCleared = true;
    const par = getPar(level);
    const parMet = moves <= par;
    const firstTime = !state.cleared[level.id];

    const prevRecord = state.cleared[level.id];
    state.cleared[level.id] = {
      bestMoves: prevRecord ? Math.min(prevRecord.bestMoves, moves) : moves,
      parMet: Boolean(prevRecord?.parMet || parMet),
      usedHint: prevRecord ? (prevRecord.usedHint && usedHintThisLevel) : usedHintThisLevel
    };

    if (firstTime) {
      addPerma("p", 3);
      addPerma("m", 3);
      addPerma("a", 3);
      if (state.mode === "coop") addPerma("r", 4);
      if (level.targets.some(t => t.color === "harmony")) state.stats.harmonyClears += 1;
      if (parMet) state.stats.parClears += 1;
      if (!usedHintThisLevel) state.stats.pureFlowClears += 1;
      addLog(`點亮「${level.name}」— ${level.theme}`);
    } else if (parMet && !prevRecord.parMet) {
      state.stats.parClears += 1;
      addPerma("a", 2);
    }

    checkBadges();
    playChord([523.25, 659.25, 783.99, 1046.5], 0.07);

    const sim = traceBeams(level, mirrorRots);
    renderAll(sim);

    document.getElementById("clearTitle").textContent = `${level.name} · 已點亮`;
    document.getElementById("clearMeaning").textContent = level.meaning;
    document.getElementById("clearStats").textContent =
      `使用步數 ${moves}（參考 ${par}）${parMet ? " · 達成精準和鳴 ★" : ""}${!usedHintThisLevel ? " · 無提示心流" : ""}`;

    const echoWrap = document.getElementById("echoChips");
    echoWrap.innerHTML = "";
    ECHO_FEELINGS.forEach(label => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "echo-chip";
      b.textContent = label;
      b.addEventListener("click", () => {
        if (echoPickedThisClear) return;
        echoPickedThisClear = true;
        b.classList.add("picked");
        state.stats.echoesPicked += 1;
        addPerma("p", 2);
        addPerma("m", 1);
        addLog(`回響（${level.name}）：${label}`);
        saveState();
        renderPermaAll();
        renderLogs();
        playTone(659.25, 0.22, 0.05);
      });
      echoWrap.appendChild(b);
    });

    const list = getLevels();
    const isLast = state.levelIdx[state.mode] >= list.length - 1;
    document.getElementById("nextLevelBtn").textContent = isLast
      ? (state.mode === "solo" ? "前往雙人合作 →" : "查看星盤小結 →")
      : "下一關 →";

    document.getElementById("clearBanner").classList.remove("hidden");
    document.getElementById("whisperText").textContent = level.meaning;
    saveState();
  }

  function triggerHint() {
    if (isLevelCleared) return;
    const level = getCurrentLevel();
    const wrongIdx = level.mirrors.findIndex((m, i) => mirrorRots[i] !== m.sol);
    if (wrongIdx === -1) {
      showToast("目前鏡片都已經在正確方向上 ✨");
      return;
    }
    hintedMirrorIdx = wrongIdx;
    usedHintThisLevel = true;
    state.stats.hintsUsed += 1;
    playTone(587.33, 0.22, 0.05);
    const sim = traceBeams(level, mirrorRots);
    renderBoard(level, sim);
    document.getElementById("whisperText").textContent = "已用微光標示 1 片需要轉動的鏡片。";
  }

  function goLevel(delta) {
    const list = getLevels();
    const nextIdx = state.levelIdx[state.mode] + delta;
    if (nextIdx < 0) return;
    if (nextIdx >= list.length) {
      if (state.mode === "solo") {
        openModal("coopModal");
      } else {
        openPermaTab("radar");
      }
      return;
    }
    state.levelIdx[state.mode] = nextIdx;
    saveState();
    loadCurrentLevel();
  }

  // ---------------------------------------------------------------------------
  // 8. 渲染介面
  // ---------------------------------------------------------------------------
  function applyTheme() {
    const theme = state.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    const label = document.getElementById("themeLabel");
    if (label) label.textContent = theme === "dark" ? "淺色" : "深色";
  }

  function renderTopBar() {
    document.getElementById("modeLabel").textContent = state.mode === "coop" ? "雙人" : "單人";
    document.getElementById("modeIcon").textContent = state.mode === "coop" ? "02" : "01";
    document.getElementById("starsCounter").textContent = `${totalCleared(state)}/12`;
    document.getElementById("soundBtn").textContent = state.soundOn ? "🔊" : "🔇";
    applyTheme();

    const strip = document.getElementById("coopStrip");
    if (state.mode === "coop") {
      strip.classList.remove("hidden");
      document.getElementById("p1NameBadge").textContent = `${state.players[0]} │ 暖色框`;
      document.getElementById("p2NameBadge").textContent = `${state.players[1]} │ 冷色框`;
    } else {
      strip.classList.add("hidden");
    }
  }

  function renderHeader(level, sim) {
    const idx = state.levelIdx[state.mode];
    const total = getLevels().length;
    const num = String(idx + 1).padStart(2, "0");
    document.getElementById("levelBadge").textContent = `No.${num}`;
    document.getElementById("levelModeText").textContent =
      `// ${state.mode === "coop" ? "CO-OP" : "SOLO"} │ ${idx + 1} / ${total}`;
    document.getElementById("levelTitle").textContent = level.name;
    document.getElementById("levelTheme").textContent = level.theme;
    document.getElementById("moveCount").textContent = String(moves).padStart(2, "0");
    document.getElementById("parCount").textContent = String(getPar(level)).padStart(2, "0");
    document.getElementById("litCount").textContent = `${sim.litCount}/${sim.totalTargets}`;
    document.getElementById("prevBtn").disabled = idx <= 0;
  }

  function renderSourceSvg(s) {
    const col = s.color === "warm" ? "#ffb31f" : "#7de6ff";
    const core = s.color === "warm" ? "#fff6d6" : "#eefcff";
    const angles = [-90, 0, 90, 180];
    const ang = angles[s.dir];
    return `
      <svg class="cell-svg" viewBox="0 0 60 60" aria-hidden="true">
        <g transform="rotate(${ang} 30 30)">
          <rect x="16" y="16" width="28" height="28" fill="#141414" stroke="${col}" stroke-width="3"/>
          <polygon points="40,22 52,30 40,38" fill="${core}"/>
          <rect x="25" y="25" width="10" height="10" fill="${col}"/>
        </g>
      </svg>
    `;
  }

  function renderTargetSvg(t) {
    const col = t.color === "warm" ? "#ffb31f" : t.color === "cool" ? "#7de6ff" : "#fffa00";
    if (t.color === "harmony") {
      return `
        <svg class="cell-svg" viewBox="0 0 60 60" aria-hidden="true">
          <circle cx="30" cy="30" r="19" fill="none" stroke="${t.hasWarm ? "#ffb31f" : "rgba(255,179,31,0.4)"}" stroke-width="3.2" stroke-dasharray="30 30" transform="rotate(-90 30 30)"/>
          <circle cx="30" cy="30" r="19" fill="none" stroke="${t.hasCool ? "#7de6ff" : "rgba(125,230,255,0.4)"}" stroke-width="3.2" stroke-dasharray="30 30" stroke-dashoffset="-30" transform="rotate(-90 30 30)"/>
          <rect x="21" y="21" width="18" height="18" fill="${t.satisfied ? "#fffa00" : "#141414"}" stroke="${col}" stroke-width="2.2"/>
        </svg>
      `;
    }
    return `
      <svg class="cell-svg" viewBox="0 0 60 60" aria-hidden="true">
        <circle cx="30" cy="30" r="18" fill="${t.satisfied ? col : "none"}" fill-opacity="${t.satisfied ? "0.26" : "0"}" stroke="${col}" stroke-width="2.8" stroke-opacity="0.95"/>
        <rect x="23" y="23" width="14" height="14" fill="${t.satisfied ? col : "#141414"}" stroke="${col}" stroke-width="2"/>
      </svg>
    `;
  }

  function renderSplitterSvg() {
    return `
      <svg class="cell-svg" viewBox="0 0 60 60" aria-hidden="true">
        <polygon points="30,8 52,30 30,52 8,30" fill="#1d1d1d" stroke="#f4f4f2" stroke-width="2.6"/>
        <polygon points="30,20 40,30 30,40 20,30" fill="#f4f4f2"/>
      </svg>
    `;
  }

  function renderBoard(level, sim) {
    const { w, h } = level;
    const beamSvg = document.getElementById("beamSvg");
    beamSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    beamSvg.innerHTML = sim.segments
      .map(seg => {
        const gCls = seg.color === "warm" ? "beam-warm-glow" : "beam-cool-glow";
        const cCls = seg.color === "warm" ? "beam-warm-core" : "beam-cool-core";
        return `
          <line class="beam-glow ${gCls}" x1="${seg.x1}" y1="${seg.y1}" x2="${seg.x2}" y2="${seg.y2}"/>
          <line class="beam-core ${cCls}" x1="${seg.x1}" y1="${seg.y1}" x2="${seg.x2}" y2="${seg.y2}"/>
        `;
      })
      .join("");

    const grid = document.getElementById("gridLayer");
    grid.style.gridTemplateColumns = `repeat(${w}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${h}, 1fr)`;
    grid.innerHTML = "";

    const sourceMap = new Map(level.sources.map(s => [`${s.x},${s.y}`, s]));
    const targetMap = new Map(sim.targetStates.map(t => [`${t.x},${t.y}`, t]));
    const fixedMap = new Map((level.fixed || []).map(f => [`${f.x},${f.y}`, f]));
    const mirrorIdxMap = new Map(level.mirrors.map((m, i) => [`${m.x},${m.y}`, i]));

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const key = `${x},${y}`;
        if (mirrorIdxMap.has(key)) {
          const mIdx = mirrorIdxMap.get(key);
          const m = level.mirrors[mIdx];
          const rot = mirrorRots[mIdx];
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "cell cell-rotatable";
          if (state.mode === "coop") {
            if (m.owner === "p1") btn.classList.add("cell-owner-p1");
            if (m.owner === "p2") btn.classList.add("cell-owner-p2");
          }
          if (mIdx === hintedMirrorIdx) btn.classList.add("cell-hint");
          btn.setAttribute("role", "gridcell");
          const ownerDesc = state.mode === "coop"
            ? (m.owner === "p1" ? `${state.players[0]}的` : m.owner === "p2" ? `${state.players[1]}的` : "共用的")
            : "";
          btn.setAttribute("aria-label", `${ownerDesc}鏡片 ${x + 1},${y + 1}，目前為 ${rot === 0 ? "斜線" : "反斜線"}，點擊旋轉`);
          btn.innerHTML = `<span class="mirror-bar ${rot === 0 ? "mirror-slash" : "mirror-backslash"}"></span>`;
          btn.addEventListener("click", () => onRotateMirror(mIdx));
          grid.appendChild(btn);
          continue;
        }

        const cell = document.createElement("div");
        cell.className = "cell";
        cell.setAttribute("role", "gridcell");
        if (sourceMap.has(key)) {
          cell.innerHTML = renderSourceSvg(sourceMap.get(key));
        } else if (targetMap.has(key)) {
          cell.innerHTML = renderTargetSvg(targetMap.get(key));
        } else if (fixedMap.has(key)) {
          const f = fixedMap.get(key);
          cell.innerHTML = f.type === "wall" ? `<div class="wall-block"></div>` : renderSplitterSvg();
        }
        grid.appendChild(cell);
      }
    }
  }

  function renderPermaInto(svgId, barsId) {
    const svg = document.getElementById(svgId);
    const bars = document.getElementById(barsId);
    if (!svg || !bars) return;

    const maxVal = Math.max(12, ...PERMA_META.map(m => state.perma[m.key] || 0));
    const cx = 110;
    const cy = 108;
    const outerR = 72;

    const pts = PERMA_META.map((m, i) => {
      const ang = ((-90 + i * 72) * Math.PI) / 180;
      const val = state.perma[m.key] || 0;
      const ratio = Math.max(0.16, Math.min(1, val / maxVal));
      return {
        x: cx + Math.cos(ang) * outerR * ratio,
        y: cy + Math.sin(ang) * outerR * ratio,
        ox: cx + Math.cos(ang) * outerR,
        oy: cy + Math.sin(ang) * outerR,
        lx: cx + Math.cos(ang) * (outerR + 18),
        ly: cy + Math.sin(ang) * (outerR + 18),
        m
      };
    });

    const isDark = state.theme === "dark";
    const inkCol = isDark ? "#ededed" : "#161616";
    const ruleCol = isDark ? "#3a3a3a" : "#d0d0cc";
    const traceCol = isDark ? "#fffa00" : "#161616";
    const polyFill = isDark ? "rgba(255,250,0,0.16)" : "rgba(255,250,0,0.45)";

    const ring = pts.map(p => `${p.ox.toFixed(1)},${p.oy.toFixed(1)}`).join(" ");
    const poly = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const spokes = pts.map(p => `<line x1="${cx}" y1="${cy}" x2="${p.ox.toFixed(1)}" y2="${p.oy.toFixed(1)}" stroke="${ruleCol}" stroke-width="1"/>`).join("");
    const nodes = pts.map(p => `
      <rect x="${(p.x - 3).toFixed(1)}" y="${(p.y - 3).toFixed(1)}" width="6" height="6" fill="${traceCol}"/>
      <text x="${p.lx.toFixed(1)}" y="${(p.ly + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="${inkCol}" font-family="Saira, sans-serif">${p.m.code}</text>
    `).join("");

    svg.innerHTML = `
      <polygon points="${ring}" fill="none" stroke="${ruleCol}" stroke-width="1"/>
      ${spokes}
      <polygon points="${poly}" fill="${polyFill}" stroke="${traceCol}" stroke-width="2"/>
      ${nodes}
      <rect x="${cx - 2.5}" y="${cy - 2.5}" width="5" height="5" fill="${inkCol}"/>
    `;

    bars.innerHTML = PERMA_META.map(m => {
      const val = state.perma[m.key] || 0;
      const pct = Math.round(Math.min(100, (val / maxVal) * 100));
      return `
        <div class="perma-bar-row">
          <span style="font-weight:700;">${m.code} ${m.label}</span>
          <div class="perma-bar-track">
            <div class="perma-bar-fill" style="width:${pct}%"></div>
          </div>
          <span class="perma-bar-val">${val}</span>
        </div>
      `;
    }).join("");
  }

  function renderPermaAll() {
    renderPermaInto("permaSvgSide", "permaBarsSide");
    renderPermaInto("permaSvgModal", "permaBarsModal");

    const sorted = [...PERMA_META].sort((a, b) => (state.perma[b.key] || 0) - (state.perma[a.key] || 0));
    const top = sorted[0];
    document.getElementById("summaryInsight").innerHTML =
      `已點亮 <strong>${totalCleared(state)} / 12</strong> 座聖域星燈，目前最明亮的面向是 <strong>${top.code} ${top.label}</strong>。<br/>` +
      `<span>溫柔提醒：${escapeHtml(top.tip)}</span>`;
  }

  function renderLogs() {
    const ul = document.getElementById("recentLogsSide");
    ul.innerHTML = state.logs
      .slice(0, 4)
      .map(text => `<li class="log-item">${escapeHtml(text)}</li>`)
      .join("");
  }

  function renderLevelsModal() {
    const renderGroup = (containerId, list, modeKey) => {
      const wrap = document.getElementById(containerId);
      wrap.innerHTML = "";
      list.forEach((lv, i) => {
        const rec = state.cleared[lv.id];
        const isCurrent = state.mode === modeKey && state.levelIdx[modeKey] === i;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `level-card ${rec ? "cleared" : ""} ${isCurrent ? "current" : ""}`;
        btn.innerHTML = `
          <span class="lv-num">${modeKey === "coop" ? "CO" : "No"}.${String(i + 1).padStart(2, "0")}</span>
          <span class="lv-name">${escapeHtml(lv.name)}</span>
          <span class="lv-star">${rec ? (rec.parMet ? "PAR │ 完成" : "已點亮") : "待開啟"}</span>
        `;
        btn.addEventListener("click", () => {
          state.mode = modeKey;
          state.levelIdx[modeKey] = i;
          closeModal("levelsModal");
          saveState();
          loadCurrentLevel();
        });
        wrap.appendChild(btn);
      });
    };
    renderGroup("levelGridSolo", SOLO_LEVELS, "solo");
    renderGroup("levelGridCoop", COOP_LEVELS, "coop");
  }

  function renderBadges() {
    document.getElementById("badgesGrid").innerHTML = BADGES.map(b => {
      const ok = state.badges.includes(b.id);
      return `
        <div class="badge-card ${ok ? "unlocked" : "locked"}">
          <div class="badge-emoji">${b.emoji}</div>
          <h4>${escapeHtml(b.name)}</h4>
          <p>${escapeHtml(b.desc)}</p>
        </div>
      `;
    }).join("");
  }

  function renderAll(existingSim) {
    const level = getCurrentLevel();
    const sim = existingSim || traceBeams(level, mirrorRots);
    renderTopBar();
    renderHeader(level, sim);
    renderBoard(level, sim);
    renderPermaAll();
    renderLogs();
  }

  // ---------------------------------------------------------------------------
  // 9. 彈窗與事件綁定
  // ---------------------------------------------------------------------------
  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  function closeTopModal() {
    const ids = ["shareModal", "permaModal", "levelsModal", "coopModal"];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el.classList.contains("hidden")) {
        el.classList.add("hidden");
        return true;
      }
    }
    return false;
  }

  function openPermaTab(tabName) {
    renderPermaAll();
    renderBadges();
    document.querySelectorAll("[data-ptab]").forEach(b => {
      b.classList.toggle("active", b.dataset.ptab === tabName);
    });
    document.getElementById("ptabRadar").classList.toggle("hidden", tabName !== "radar");
    document.getElementById("ptabBadges").classList.toggle("hidden", tabName !== "badges");
    document.getElementById("ptabSettings").classList.toggle("hidden", tabName !== "settings");
    openModal("permaModal");
  }

  function bindEvents() {
    if (hasExistingSave) {
      document.getElementById("resumeHint").classList.remove("hidden");
    }
    if (corruptedSaveWarning) {
      const box = document.getElementById("corruptNotice");
      box.textContent = corruptedSaveWarning;
      box.classList.remove("hidden");
    }

    // 歡迎畫面
    document.getElementById("startSoloBtn").addEventListener("click", () => {
      state.mode = "solo";
      getAudioCtx();
      playChord([523.25, 659.25], 0.06);
      closeModal("welcomeModal");
      saveState();
      loadCurrentLevel();
    });
    document.getElementById("startCoopBtn").addEventListener("click", () => {
      getAudioCtx();
      closeModal("welcomeModal");
      openModal("coopModal");
    });

    // 雙人設定
    document.getElementById("confirmCoopBtn").addEventListener("click", () => {
      state.players = [
        document.getElementById("p1Input").value.trim().slice(0, 10) || "琥珀旅人",
        document.getElementById("p2Input").value.trim().slice(0, 10) || "晴空旅人"
      ];
      state.mode = "coop";
      closeModal("coopModal");
      playChord([523.25, 659.25, 783.99], 0.06);
      saveState();
      loadCurrentLevel();
    });

    // 頂部與底部按鈕
    document.getElementById("modeToggleBtn").addEventListener("click", () => {
      if (state.mode === "solo") {
        document.getElementById("p1Input").value = state.players[0];
        document.getElementById("p2Input").value = state.players[1];
        openModal("coopModal");
      } else {
        state.mode = "solo";
        saveState();
        loadCurrentLevel();
        showToast("已切換回單人模式 ✦");
      }
    });

    document.getElementById("levelsBtn").addEventListener("click", () => {
      renderLevelsModal();
      openModal("levelsModal");
    });
    document.getElementById("themeBtn").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
      renderPermaAll();
    });
    document.getElementById("soundBtn").addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      if (state.soundOn) playTone(587.33, 0.2, 0.05);
      saveState();
      renderTopBar();
    });

    document.getElementById("prevBtn").addEventListener("click", () => goLevel(-1));
    document.getElementById("resetBtn").addEventListener("click", () => {
      loadCurrentLevel();
      playTone(440, 0.14, 0.04);
      document.getElementById("whisperText").textContent = "已重排本關鏡片，慢慢來重新找方向。";
    });
    document.getElementById("hintBtn").addEventListener("click", triggerHint);
    document.getElementById("shareBtn").addEventListener("click", () => openModal("shareModal"));
    document.getElementById("permaBtn").addEventListener("click", () => openPermaTab("radar"));
    document.getElementById("openSummarySideBtn").addEventListener("click", () => openPermaTab("radar"));

    document.getElementById("replayLevelBtn").addEventListener("click", loadCurrentLevel);
    document.getElementById("nextLevelBtn").addEventListener("click", () => goLevel(1));

    // 關閉彈窗
    document.querySelectorAll("[data-close]").forEach(btn => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll(".modal-backdrop").forEach(bd => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd && bd.id !== "welcomeModal") bd.classList.add("hidden");
      });
    });

    // 分頁
    document.querySelectorAll("[data-ltab]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-ltab]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const isSolo = btn.dataset.ltab === "solo";
        document.getElementById("levelGridSolo").classList.toggle("hidden", !isSolo);
        document.getElementById("levelGridCoop").classList.toggle("hidden", isSolo);
      });
    });
    document.querySelectorAll("[data-ptab]").forEach(btn => {
      btn.addEventListener("click", () => openPermaTab(btn.dataset.ptab));
    });
    document.querySelectorAll("[data-stab]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-stab]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const isExp = btn.dataset.stab === "export";
        document.getElementById("stabExport").classList.toggle("hidden", !isExp);
        document.getElementById("stabImport").classList.toggle("hidden", isExp);
      });
    });

    // 祝福預設
    const pWrap = document.getElementById("blessingPresets");
    BLESSING_PRESETS.forEach(text => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "preset-btn";
      b.textContent = text;
      b.addEventListener("click", () => {
        document.getElementById("blessingText").value = text;
      });
      pWrap.appendChild(b);
    });

    // 產生祝福碼
    document.getElementById("genCodeBtn").addEventListener("click", () => {
      const f = document.getElementById("senderName").value.trim() || "微光旅人";
      const m = document.getElementById("blessingText").value.trim() || BLESSING_PRESETS[0];
      const code = encodeCode({ v: 1, f, m, s: totalCleared(state) });
      document.getElementById("codeOutput").value = code;
      document.getElementById("codeResultBox").classList.remove("hidden");
      state.stats.blessingsSent += 1;
      addPerma("r", 3);
      addPerma("m", 2);
      addLog(`送出祝福碼（署名：${f}）`);
      checkBadges();
      saveState();
      renderPermaAll();
      renderLogs();
      playChord([523.25, 659.25, 783.99], 0.05);
    });

    document.getElementById("copyCodeBtn").addEventListener("click", async () => {
      const out = document.getElementById("codeOutput");
      try {
        await navigator.clipboard.writeText(out.value);
        showToast("已複製祝福碼 💌");
      } catch {
        out.focus();
        out.select();
        showToast("已全選，請按 Ctrl+C 或長按複製");
      }
    });

    // 匯入祝福碼
    document.getElementById("applyCodeBtn").addEventListener("click", () => {
      const raw = document.getElementById("codeInput").value.trim();
      const box = document.getElementById("importResult");
      try {
        const data = decodeCode(raw);
        if (state.usedCodes.includes(raw)) {
          box.classList.remove("hidden");
          box.innerHTML = `這份來自 <strong>${escapeHtml(data.f)}</strong> 的祝福已經收下過囉 ✨`;
          return;
        }
        state.usedCodes.push(raw);
        if (state.usedCodes.length > MAX_USED_CODES) state.usedCodes.shift();
        state.stats.blessingsReceived += 1;
        addPerma("r", 4);
        addPerma("p", 3);
        addPerma("m", 2);
        addLog(`收到「${data.f}」祝福：${data.m}`);
        box.classList.remove("hidden");
        box.innerHTML = `
          <div>💌 來自 <strong>${escapeHtml(data.f)}</strong>（已點亮 ${data.s}/12 燈）</div>
          <div style="margin-top:6px;font-weight:700;">「${escapeHtml(data.m)}」</div>
        `;
        checkBadges();
        saveState();
        renderPermaAll();
        renderLogs();
        playChord([523.25, 659.25, 783.99, 1046.5], 0.06);
        showToast("已收下朋友的微光祝福 ✨");
      } catch (err) {
        box.classList.remove("hidden");
        box.textContent = err.message || "祝福碼無效，請再確認一次。";
      }
    });

    // 重置進度
    document.getElementById("resetProgressBtn").addEventListener("click", () => {
      if (!window.confirm("確定要清除所有已點亮的星燈與紀錄嗎？")) return;
      state = defaultState();
      corruptedSaveWarning = "";
      document.getElementById("corruptNotice").classList.add("hidden");
      saveState();
      closeModal("permaModal");
      loadCurrentLevel();
      showToast("已重置全部進度，重新開始吧 ✦");
    });

    // 鍵盤快捷鍵（電腦端體驗）
    window.addEventListener("keydown", (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") {
        if (e.key === "Escape") closeTopModal();
        return;
      }
      if (e.key === "Escape") {
        closeTopModal();
      } else if (e.key === "h" || e.key === "H") {
        triggerHint();
      } else if (e.key === "r" || e.key === "R") {
        loadCurrentLevel();
      } else if (e.key === "m" || e.key === "M") {
        state.soundOn = !state.soundOn;
        saveState();
        renderTopBar();
      } else if (e.key === "p" || e.key === "P" || e.key === "ArrowLeft") {
        goLevel(-1);
      } else if ((e.key === "n" || e.key === "N" || e.key === "ArrowRight") && isLevelCleared) {
        goLevel(1);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 10. PWA Service Worker 註冊（僅限 http/https，避免 file:// 報錯）
  // ---------------------------------------------------------------------------
  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  // ---------------------------------------------------------------------------
  // 11. 啟動（靜態等高線背景，無裝飾性循環動畫）
  // ---------------------------------------------------------------------------
  function init() {
    applyTheme();
    bindEvents();
    loadCurrentLevel();
    registerSW();
  }

  init();
})();
