# 🎆 2027 台灣跨年歌手時刻表

橫軸＝城市、縱軸＝時間的跨年卡司日曆。每個方塊是一位歌手，**點下去直接開 YouTube 直播，存檔後會精準跳到該歌手上台的時間點**。

**線上版**：<https://poyao-wang.github.io/2027-taiwan-nye-calendar/>（GitHub Pages，push main 自動部署）

涵蓋 2026/12/31 → 2027/1/1 的 13 個主場次（台北、新北淡水、桃園、大新竹、台中水湳、麗寶、劍湖山、雲林斗六、嘉義、台南、高雄、花蓮、台東）＋ 14 個小場次清單。

## 用法

- 打開網頁即用，無後端、無框架、單一 `index.html`，離線也能開（直播連結當然要網路）
- 欄位標頭「▶ 開直播」＝從頭看該場
- 時間軸主刻度為台灣時間，左側附柏林時間對照（給德國的朋友：台北倒數＝柏林 17:00）
- 紅色「現在」線依台灣時間即時移動
- 虛線框＝主辦未公布逐組表定、時間為內插推估（標 `~`）；半透明＝該直播當時還沒開播，點了只會開到直播開頭

## `?t=` 深連結原理與限制

- 每場取一個主直播 video ID，方塊連結＝ `watch?v=<ID>&t=<秒數>`，秒數＝（歌手表定上台時間 − 該直播**實際開播時間**）
- 實際開播時間不是用表定的轉播時間，而是抓各直播頁的 `startTimestamp` 校準（例如民視劍湖山 23:50 才開播、三立淡水 20:25 開播）
- ⚠️ YouTube 在直播「進行中」會忽略 `t=`：點了＝看現場；直播結束轉存檔後，時間點才會生效

## 資料

- 整理自 [NOWnews 全台直播總表](https://www.nownews.com/news/6905031)、[NOWnews 卡司懶人包](https://www.nownews.com/news/6903131)、[中央社](https://www.cna.com.tw/news/ahel/202612305002.aspx)、[TVBS](https://news.tvbs.com.tw/entertainment/4072454)（2026-12-31）
- 要改卡司或時間：直接編輯 `index.html` 裡的 `CITIES` 資料區（純 JSON 樣式的 JS），推上 main 即自動更新

## 測試

`test.cjs`（Playwright，headless chromium）驗證：無 console error、156 個方塊渲染、深連結 `t=` 秒數對照人工計算、點擊開新視窗 URL 正確、桌面／手機截圖目視檢查。跑法：

```bash
NODE_PATH=<playwright 所在的 node_modules> node test.cjs
```
