# PERMA 實境沙盤（PERMA Field Lab）

結合正向心理學實證機制與即時遊戲性的跨平台互動作品，支援 **單人練習**、**同機雙人** 與 **跨手機即時連線房間（WebRTC / PeerJS）**，免註冊帳號、免後端伺服器。

## 核心玩法（5 天 × 跨日連動狀態）
共用四項本週狀態：`STRESS 壓力`、`FOCUS 專注`、`TRUST 信任`、`ENERGY 精力`，前幾天的選擇會實際改變後續難度與結局（多結局結算）。

| 單元 | 玩法 | 客觀機制與心理學依據 |
| :--- | :--- | :--- |
| Day 01 **P** | 快篩滑卡＋歸因 | 區分短暫刺激／反芻 vs. 可持續資源＋原因歸因（Seligman） |
| Day 02 **E** | **35 秒專注衝刺**（支援雙手機守門員分工！） | 依序點擊數字任務＋動態升降難度（`Lv.1`–`Lv.3`）＋不閃爍通知守衛（Csikszentmihalyi） |
| Day 03 **R** | **多回合分支對話 ＋ 真人當事人互評** | 對話走向與信任溫度條模擬（Gable ACR），並可由真人評分 1–5 分 |
| Day 04 **M** | 價值配置 ＋ 突發界線事件 | 嚴格以**你自己選的 2 個價值**計算一致率（不替你決定對錯） |
| Day 05 **A** | **點選式 WOOP ＋ 4 回合情境演練** | 免打字組出 `If-Then` 策略，依真實情境應對阻礙、完美主義陷阱、夥伴支援或疲勞訊號（Oettingen） |

- 內建 2 組可切換主題包（`期末專題週` / `職場提案週`）、機械短音效＋觸覺震動、淺／深雙主題與 `LAB-...` 行動卡分享碼。

## 本機預覽與驗證
```powershell
python -m http.server 8000
python tests/verify.py
```

## 介面與授權
- UI 設計參考 [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill)
- 字型：`fonts/Saira.ttf`（SIL OFL 1.1，見 `fonts/Saira-OFL.txt`）
- 跨手機即時連線：PeerJS (`cdn.jsdelivr.net/npm/peerjs@1.5.4`)；若網路限制 WebRTC，仍可使用「02 同機雙人」與「分享碼」。
