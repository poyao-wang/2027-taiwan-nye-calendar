# log

## 2026-12-31（跨年當天）v1.0

- 22:20 資料收集：Google News RSS → NOWnews/CNA/TVBS 懶人包；15 個直播 video ID 用 oEmbed 驗證，淡水東森那支已死（403），換三立直播 FmJwDmItu2Y
- 22:50 關鍵校準：從各直播頁抓 `startTimestamp`，發現實際開播時間和表定轉播時間差很多（劍湖山民視 23:50 才開、台北北市府 18:50 開）→ `t=` 全部用實際值算
- 22:55 index.html 完成（單檔、無依賴、深色主題、現在線、雙時區刻度、手機橫滑）
- 23:00 Playwright 測試全綠：0 console error、156 方塊、7 組 t= 抽查全對（A-Lin 15900s、圭賢 24300s、淡水煙火 120s…）、popup URL 正確、桌面＋手機截圖目視 OK
- 23:05 發布 GitHub Pages
- 23:10 Boyo 回報時間軸偏移約 30 分鐘：刻度相對板頂定位、方塊相對欄位標題下方定位，標題高 ≈55px ≈ 32 分。修法＝刻度 top 補 max(colhead 高度)，ruler 頂端加同高 header 視覺對齊；Playwright 加斷言「18:00 刻度中心 vs 紙風車方塊上緣」，實測差 0.7px。同日 fix 推上線
