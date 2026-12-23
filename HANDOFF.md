# 接手說明

更新日期：2026-12-23

## 目前進度
- [x] 1. 出門前
- [x] 2. 起跑太快
- [x] 3. 慢下來
- [x] 4. 腳步變重
- [x] 5. 跑完
- [x] 6. 睡一覺（剛改成連續捲動，**使用者還沒確認手感**）
- [x] 7. 隔天早上（剛做好，**使用者還沒試**）
- [x] 8. 四週後（剛做好，**使用者還沒試**）
- [ ] 9. 戴上 Forerunner 165

## 接手 prompt
把下面整段貼給新的 Claude Code session：

```text
這是一個教跑步新手看懂數字的互動網站，第 1 到 8 段做好了，請接著做。

先讀 CLAUDE.md、PRODUCT.md、HANDOFF.md，再打開 sleep.html、css/sleep.css、js/sleep.js，了解一段是怎麼組成的。
接著啟動本機伺服器，把第 1 到 8 段從頭滑過一遍。

然後做第 9 段「戴上 Forerunner 165」：在模擬手錶上對照前面八段。
動手前先用幾句話告訴我：畫面概念是什麼、讀者操作什麼、會看到什麼差別。我說可以再開始做。
做完照 CLAUDE.md 的「交付前檢查」測過，再給我試。
```

## 第 9 段已經定案的
（來自 PRODUCT.md）
- 不教新的身體概念，只說明手錶怎麼把前面學過的數字合成分數：訓練效果、睡眠分數、Body Battery
- 在模擬手錶上點數字，跳回前面的段落，再用情境題驗收
- 只有這一段可以出現 Garmin 的名詞；手錶功能的資料在 `reference/fr165.html`，寫之前要再查一次 Garmin 官方說明
- 開頭要接第 8 段結尾：「這些數字，手錶上在哪裡？」

## 還沒定案、需要決定的
- 第 9 段的畫面概念和主色
- 網站正式名稱，「跑者的數字」是暫名
- 要不要公開上線，目前只在本機跑

## 公開前一定要做
- [ ] 請懂訓練的人看過所有模型：`model.js`、`plan.js`、`gait.js`、`recovery.js`、`night.js`、`pulse.js`、`progress.js` 都是簡化示意
- [ ] 確認第 6 段這幾個說法：喝酒和睡前強度課的影響沒有另外查來源；「少了深睡，腿的疲勞比較慢退」是推論
- [ ] 確認第 7 段這幾個說法：「高 5 下」「HRV 低 15%」和「數幾個不對勁」是好記的簡化規則；呼吸讓心跳忽快忽慢、喝酒和生病對靜止心率的影響，這次沒查到可讀的來源
- [ ] 確認第 8 段這幾個說法：「隔幾週輕鬆一週」「多三成以上先退回來」是簡化規則；同心率配速變快代表進步、太累時手錶的 VO2 Max 會變低、天氣熱會變慢，都沒有直接的來源
- [ ] 找幾位真的跑步新手試用
- [ ] 實際聽過第 4 段的節拍器聲音

第 6 段有查證的部分：成人至少睡 7 小時（[CDC](https://www.cdc.gov/sleep/about/index.html)、[AASM](https://aasm.org/seven-or-more-hours-of-sleep-per-night-a-health-necessity-for-adults/)），一輪約 90 分鐘、深睡在前半夜、REM 在後半夜（[Sleep Foundation](https://www.sleepfoundation.org/stages-of-sleep)）。

第 7 段有查證的部分：靜止心率約 60 到 100、常運動的人可能更低、什麼情況要就醫（[AHA](https://www.heart.org/en/health-topics/high-blood-pressure/the-facts-about-high-blood-pressure/all-about-heart-rate-pulse)），HRV 是心跳間隔的變化、因人而異要跟自己比、睡不好和壓力會變低、手腕裝置沒有心電圖準（[Cleveland Clinic](https://my.clevelandclinic.org/health/symptoms/21773-heart-rate-variability-hrv)）。

第 8 段有查證的部分：VO2 Max 的定義和單位（[Harvard Health](https://www.harvardhealth.org/staying-healthy/vo2-max-what-is-it-and-how-can-you-improve-it)），練 6 到 12 週大約進步 5% 到 10%（[Apple](https://www.apple.com/health/pdf/Using_Apple_Watch_and_iPhone_to_estimate_Cardio_Fitness_with_VO2_max.pdf)，只看過搜尋摘要），「每週加一成」沒有降低新手受傷比例，20.8% 對 20.3%（[Buist 2008](https://research.rug.nl/en/publications/no-effect-of-a-graded-training-program-on-the-number-of-running-r/)，只看過搜尋摘要）。

## 已經決定不做的
- 第 3 段不再加「區間時間」「輕鬆跑佔比」，先維持現狀
- 乳酸閾值、跑步功率、垂直比例，放延伸閱讀
- 課表產生器、帳號、匯入 Garmin 資料

## 會漏掉的東西
- 讀者填的數字存在瀏覽器的 localStorage，換電腦或換瀏覽器要重填
- 對話紀錄不會跟著 repo 走，重要的決定都整理在這三份文件裡
