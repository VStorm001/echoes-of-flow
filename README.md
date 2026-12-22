# PERMA 實境沙盤（PERMA Field Lab）

以正向心理學實證機制設計的互動練習（手機與電腦皆可直接遊玩，免註冊、免後端）。每個單元先用貼近大學生／上班族日常的情境讓你實際做選擇與取捨，結束後再用精簡原理卡點破背後的心理學概念與現實作法。

## 五個核心單元
| 單元 | 構面 | 對應機制與理論 |
| :--- | :--- | :--- |
| Day 01 | **P** 正向情緒 | 三件好事與原因歸因、辨識負向偏誤與短暫麻痺（Seligman / Fredrickson） |
| Day 02 | **E** 投入心流 | 挑戰 × 能力二維心流通道調節、真／假緊急干擾判斷（Csikszentmihalyi） |
| Day 03 | **R** 正向關係 | 積極建構式回應（ACR）四象限對話後果比較（Shelly Gable） |
| Day 04 | **M** 意義 | 有限精力（10 點）× 核心價值配置與一致率計算 |
| Day 05 | **A** 成就 | WOOP 與 `If-Then` 行動卡拆解，支援複製與分享碼交換（Oettingen） |

## 雙人討論模式與分享碼
- 切換「**02 雙人**」可在 Day 01、03、04 進行同機盲答，揭曉兩人差異並附上討論題。
- 完成 Day 05 可將自己的真實 `If-Then` 行動卡編成 `LAB-...` 分享碼，與朋友互相收藏。

## 本機預覽與驗證
```powershell
python -m http.server 8000
python tests/verify.py
```

## 介面規範與授權
- UI 規範參考 [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill)
- 字型：`fonts/Saira.ttf`（SIL OFL 1.1，見 `fonts/Saira-OFL.txt`）
