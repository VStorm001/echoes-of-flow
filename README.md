# 微光共振 Echoes of Flow

結合正向心理學 **PERMA**（正向情緒、投入、正向關係、意義、成就）的跨平台光束解謎與音樂和聲小遊戲，手機與電腦皆可直接開啟遊玩，免註冊登入、免後端伺服器。

## 玩法簡介
- 點擊切角鏡片（`／` `＼`）旋轉 90°，將琥珀暖光與晴空冷光引導至所有心燈。
- 菱形稜鏡 `◇` 會將光線垂直分光至左右兩側；斜線石牆會擋住光線。
- 共鳴心燈需同時被暖光與冷光照亮。
- 支援 **8 關單人**、**4 關同機雙人合作**、**`ECHO-...` 非同步祝福碼**、淺色／深色主題切換與 Web Audio 五聲音階音效。

## 電腦快捷鍵
- `H`：提示 1 片鏡片
- `R`：重排本關
- `M`：靜音切換
- `P` / `←`：上一關
- `N` / `→`：通關後前往下一關
- `Esc`：關閉彈窗

## 本機預覽與驗證
```powershell
python -m http.server 8000
python tests/verify.py
```

## 授權與致謝
- UI 設計規範參考 [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill)
- 拉丁字型：`fonts/Saira.ttf`（SIL Open Font License 1.1，見 `fonts/Saira-OFL.txt`）
