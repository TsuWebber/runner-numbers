# 跑者的數字：工作規則

開工前先讀 [PRODUCT.md](PRODUCT.md)（做什麼）和 [HANDOFF.md](HANDOFF.md)（做到哪）。

## 溝通
- 用繁體中文，結論先講，直接、有結構。
- 每做完一段就停下來給使用者試，確認後再做下一段。
- 沒驗證過的事要直說，例如「沒有真的新手試過」。

## 技術
- 純 HTML／CSS／JavaScript，一般 `<script>`，沒有框架和建置步驟。不要加。
- 啟動：`python3 -m http.server 4165`，或用 `.claude/launch.json` 的 `runner-numbers`。
- 每段一個 `頁名.html`＋`css/頁名.css`＋`js/頁名.js`，計算另外放一個小模型檔。

| 段落 | 頁面 | 模型 | 畫面概念 |
| --- | --- | --- | --- |
| 1. 出門前 | `index.html`、`js/before-run.js` | `js/model.js` | 五層大樓 |
| 2. 起跑太快 | `too-fast.html`、`js/main.js` | `js/model.js` | 整個畫面的顏色就是心率區間 |
| 3. 慢下來 | `slow-down.html`、`js/slow-down.js`、`js/muscle.js` | `js/plan.js` | 走進肌肉裡 |
| 4. 腳步變重 | `heavy-steps.html`、`js/heavy-steps.js` | `js/gait.js` | 慢動作腳印 |
| 5. 跑完 | `after-run.html`、`js/after-run.js` | `js/recovery.js` | 超補償變成走過的地形 |
| 6. 睡一覺 | `sleep.html`、`js/sleep.js` | `js/night.js` | 捲動一整晚，床邊三列是三種睡眠 |
| 7. 隔天早上 | `morning.html`、`js/morning.js` | `js/pulse.js` | 每次心跳的間隔是一根柱子 |
| 8. 四週後 | `four-weeks.html`、`js/weeks.js` | `js/progress.js` | 四個星期的小安用同樣心率賽跑 |
| 9. 戴上手錶 | `watch.html`、`js/watch.js` | 沒有，數字寫在 `watch.js` | 前面學過的數字接進手錶，接滿才出現分數 |

共用檔案：
- `js/common.js`：讀者的數字（localStorage 的 `runner-me`）和故事地圖 `CHAPTERS`。新段落要在這裡加上網址。
- `js/runner.js`：小安跑步的樣子，`Scene.size()`、`Scene.draw()`。
- `css/style.css`：共用版面、字級、按鈕、滑桿、`#rule`、`#quiz`、`#chap`。

- `js/notes.js`、`css/notes.css`：九張筆記卡的內容（`LIST`）和代表畫面（`ART`）。每段結尾自動插入一張，看到就收進 localStorage 的 `runner-seen`。規則改了，卡片的話也要跟著改。
- `#bar`：每段最上面的導覽列（`notes.js` 插入），連到 `notes.html#final`。高度 620 以下不佔空間，往上捲才出現，不然小手機會重疊。
- `notes.html`、`js/my-notes.js`：「我的筆記」，九張收齊後最上面出現總整理。
- `tests.html`：自動檢查，改規則、存檔或選擇題後打開它，要全部通過。

小安的基準：35 歲、最大心率 185、靜止心率 58、輕鬆跑每公里 8:45（心率 128）。分散在 `model.js`、`plan.js`、`progress.js`、`morning.js`、`watch.js` 和幾段文案，要一起改。

讀者的數字一律走 `C.save()`，新欄位要在 `common.js` 的 `FIELDS` 加上合法範圍。還沒填之前用 `C.demo()` 標明是小安的示範。

## 每段的骨架
照抄 `sleep.html` 最快：`#story`（捲動故事，最後一格 `#lab` 是動手操作）→ `#map`（看出規律）→ `#rule`（帶走規則）→ `#quiz`（換成你的）→ `#note`（筆記卡，`notes.js` 自動插入）→ `#next`（故事地圖）。

- `#stage` 用 sticky 固定，捲動進度對照門檻陣列 `P` 切換 `.cap` 字幕。
- `#skip` 要直接跳到動手操作。
- 支援 `prefers-reduced-motion`。
- 選擇題用 `C.options()` 決定顯示順序，正解不要每段都放同一個位置。
- 高度不到 480 的橫放手機放不下，`common.js` 會請讀者轉直。

## 使用者給過的回饋，不要再犯
1. **拖拉要立刻改變畫面**，而且看得出跟原本差多少。不要放沒有作用的按鈕。
2. **換成自己的數字**：規則要讓讀者輸入自己的資料去換算，不要只給固定數字。
3. **比喻的名詞要直白**。第 1 段固定用「天花板」「你現在的位置」「休息區」。
4. **比喻要解釋差別，不能只換花色**。第 6 段原本把睡眠畫成三種花色的被子，看不懂差在哪，改成畫出身體在做什麼、少了會怎樣。
5. **捲動要連續**。字幕交界處的數值要接得上，不能一口氣跳過幾小時。
6. **不能重疊**。泡泡、人物、按鈕、文字在又寬又矮的視窗最容易撞在一起。

## 內容
- 第 1 到 8 段不提品牌，也不用廠商自己合成的分數（訓練效果、睡眠分數、Body Battery）。這些留到第 9 段。
- 模擬數值要標明是示意。健康相關要提醒：持續不舒服就看醫師。
- 醫學和訓練的說法先查可靠來源，查不到就標待確認。
- 顏色不單獨傳達資訊，要搭配文字或圖樣。
- 每段的畫面概念和主色都要不同。

## 交付前檢查
1. 視窗大小都要看：320×568、375×667、375×812、642×480、642×560、768×600、900×560、1024×600、1280×640、1280×800。
2. 每種大小在每一格字幕都停一下，確認圖和文字沒有重疊、沒有超出畫面、沒有橫向捲軸。用 iframe 開多種尺寸最快。
3. 從頭每次捲 100px，確認數值連續、沒有倒退。
4. 真的拖一次滑桿，不要只用程式改值。
5. 錯誤輸入（空白、超出範圍）要有說明。
6. console 沒有錯誤，`tests.html` 全部通過。
7. 測試會改到 `runner-me`，先備份，測完還原。
8. 測試分頁要放在前景。在背景時動畫會停，檢查結果不準。
