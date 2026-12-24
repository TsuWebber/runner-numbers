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
- [x] 9. 設定手錶（附錄，2026-12-24 重寫）
- [x] 每段結尾的筆記卡、「我的筆記」和總整理（剛做好，**使用者還沒試**）

## 重構成五個時刻（2026-12-24 上線）
- [x] Phase 1：新首頁、`before-run.html`、「跑完」四拍、我的跑步小抄（使用者已確認）
- [x] Phase 2：其他七段套四拍、`watch.html` 改成設定附錄、`sitemap.xml`、`robots.txt`、新的 `og.png`（**使用者還沒試**）
- [ ] 規格提到的「外部作品頁介紹」：不在這個專案裡，還不知道是哪一頁
- 規格的「決策口訣卡」和原本的筆記卡合在同一區：口訣在上，名詞和數字在下
- 精簡（2026-12-24，使用者說手機上資訊太多）：首頁和九段都刪過一輪。拿掉每段第二題選擇題、「看全部 9 段」、示範框按鈕、重複的區間表；規則、名詞、次要比較圖收進 `.more`。**已上線，使用者還沒試**
- 開場數字的依據：第 2、3、8 段照模型算；睡眠分數分級和恢復時間看手冊；睡 7 小時看 CDC、AASM；第 7 段照 `pulse.js` 的規則（兩項不對勁就減量）
- 首頁和故事（2026-12-24）：首頁拿掉開場按鈕，時刻清單統一成一種卡片，最下面可以一次填十個數字；故事拿掉「往下看」「略過故事」，底部加捲動提示 `#cue`。**已上線，使用者還沒在手機上試**
- 第 1、2 段重做（2026-12-25）：第 1 段改成起跑前十分鐘的準備，第 2 段只講起跑前三分鐘。**已上線，還沒在手機上試**
- 拿掉的東西：模擬手錶、四個分數的刻度圖、五題驗收。刻度的內容在總整理的名詞表還看得到

## 接手 prompt
把下面整段貼給新的 Claude Code session：

```text
這是一個教跑步新手看懂數字的互動網站，九段都做好了，現在要試用和修改。

先讀 CLAUDE.md、PRODUCT.md、HANDOFF.md，接著啟動本機伺服器，從 index.html 進去，每個時刻都點一次。

我會一段一段告訴你哪裡看不懂或不順，你改完照 CLAUDE.md 的「交付前檢查」測過，再給我試。
如果我沒有指定，先從第 6 到 9 段開始問我的感覺，這幾段我還沒確認過。
```

## 還沒定案、需要決定的
- 網站正式名稱，「跑者的數字」是暫名
- 要不要公開上線，目前只在本機跑

## 公開前一定要做
- [ ] 請懂訓練的人看過所有模型：`model.js`、`plan.js`、`gait.js`、`recovery.js`、`night.js`、`pulse.js`、`progress.js` 都是簡化示意
- [ ] 確認第 6 段這幾個說法：喝酒和睡前強度課的影響沒有另外查來源；「少了深睡，腿的疲勞比較慢退」是推論
- [ ] 確認第 7 段這幾個說法：「高 5 下」「HRV 低 15%」和「數幾個不對勁」是好記的簡化規則；呼吸讓心跳忽快忽慢、喝酒和生病對靜止心率的影響，這次沒查到可讀的來源
- [ ] 確認第 8 段這幾個說法：「隔幾週輕鬆一週」「多三成以上先退回來」是簡化規則；同心率配速變快代表進步、太累時手錶的 VO2 Max 會變低、天氣熱會變慢，都沒有直接的來源
- [ ] 確認睡眠分數 60／80／90 的分級：取自先前查的 Garmin 支援中心頁面，後來打不開沒有重新核對
- [ ] 找幾位真的跑步新手試用
- [ ] 實際聽過第 4 段的節拍器聲音

第 6 段有查證的部分：成人至少睡 7 小時（[CDC](https://www.cdc.gov/sleep/about/index.html)、[AASM](https://aasm.org/seven-or-more-hours-of-sleep-per-night-a-health-necessity-for-adults/)），一輪約 90 分鐘、深睡在前半夜、REM 在後半夜（[Sleep Foundation](https://www.sleepfoundation.org/stages-of-sleep)）。

第 7 段有查證的部分：靜止心率約 60 到 100、常運動的人可能更低、什麼情況要就醫（[AHA](https://www.heart.org/en/health-topics/high-blood-pressure/the-facts-about-high-blood-pressure/all-about-heart-rate-pulse)），HRV 是心跳間隔的變化、因人而異要跟自己比、睡不好和壓力會變低、手腕裝置沒有心電圖準（[Cleveland Clinic](https://my.clevelandclinic.org/health/symptoms/21773-heart-rate-variability-hrv)）。

第 8 段有查證的部分：VO2 Max 的定義和單位（[Harvard Health](https://www.harvardhealth.org/staying-healthy/vo2-max-what-is-it-and-how-can-you-improve-it)），練 6 到 12 週大約進步 5% 到 10%（[Apple](https://www.apple.com/health/pdf/Using_Apple_Watch_and_iPhone_to_estimate_Cardio_Fitness_with_VO2_max.pdf)，只看過搜尋摘要），「每週加一成」沒有降低新手受傷比例，20.8% 對 20.3%（[Buist 2008](https://research.rug.nl/en/publications/no-effect-of-a-graded-training-program-on-the-number-of-running-r/)，只看過搜尋摘要）。

第 9 段有查證的部分：訓練效果、恢復時間、HRV 狀態、Body Battery、VO2 Max、早晨報告、按鍵的說法，都對過 [Forerunner 165 官方手冊](https://www8.garmin.com/manuals/webhelp/GUID-607F08F6-33FC-40BF-9727-84E54043D82D/EN-US/index.html)（2025 年 6 月版）。手冊目錄沒有訓練準備度和訓練狀態。韌體更新後可能改變。

第 1 段的來源（2026-12-25，只看過搜尋摘要，沒有逐頁讀原文）：
- 手錶戴在腕骨上方、貼緊但不勒，太鬆會晃動影響心率：[Garmin 手冊](https://www8.garmin.com/manuals/webhelp/GUID-8C2C402F-55AC-431F-9CF2-1442B89CE149/EN-US/GUID-08BC6CE7-EB8F-4392-9B7D-714B54D19499.html)
- 運動前暖身 5 到 10 分鐘，讓心率慢慢上升：[AHA](https://www.heart.org/en/healthy-living/fitness/fitness-basics/warm-up-cool-down)
- 新手先快走 5 分鐘，再跑一段走一段：[NHS Couch to 5K](https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan)
- 課程自己訂的：第一次 20 分鐘、跑 3 分走 2 分的圖、暖身後心率 85，都是示意。

名詞表「常見數字」的來源（2026-12-23）：
- 直接讀過原文：VO2 Max 分級（165 手冊）、步頻和觸地時間（[Garmin 跑步動態](https://www8.garmin.com/manuals/webhelp/GUID-1E5740B3-60A1-4890-B39A-7587060D785A/EN-US/GUID-EE9E7F6F-49BE-4452-82E6-B40371D0AEC1.html)，2025 年 8 月版，**不是 165 那本**）、垂直振幅（[Forerunner 620 手冊](https://www8.garmin.com/manuals/webhelp/forerunner620/EN-US/GUID-2C73735B-C792-412D-AA92-706A8647DD77.html)，較舊）、平均配速和週跑量（[Garmin 跑者統計](https://www.garmin.com/en-ZA/blog/running/trends-in-running-new-data-shows-how-garmin-runners-hit-their-stride/)）、睡眠分數（[Garmin](https://www.garmin.com/en-US/blog/health/how-well-do-you-sleep/)）、靜止心率平均 65（[Quer 2020](https://doi.org/10.1371/journal.pone.0227709)）、各年齡 HRV（[Ultrahuman](https://www.ultrahuman.com/blog/hrv-chart-by-age-528000-ring-users-heart-rate-variability-compared/)，廠商資料，不是 Garmin）。
- 只看過搜尋摘要：壓力和 Body Battery 的分級（Garmin 手冊）、睡眠階段的比例（[StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK526132/)）。
- 自己算的或課程示意：步幅（配速除以步頻）、訓練負荷、超補償、同心率配速、小安的恢復時間。
- 沒有查來源：無氧的「衝 100 到 400 公尺」、「強度課大約練到 3–3.9」、「一週跑 3 到 4 天最多 1 天強度」。

名詞定義（2026-12-24 使用者要求改成明確定義，不用譬喻）集中在 `js/notes.js` 的 `DEF`：
- 搜尋摘要對過：跑步動態四項、訓練效果、HRV 狀態、VO2 Max（[165 手冊](https://www8.garmin.com/manuals/webhelp/GUID-607F08F6-33FC-40BF-9727-84E54043D82D/EN-US/GUID-881D7B3A-94EF-4305-90F7-198760859291.html)）、Body Battery（[255 手冊](https://www8.garmin.com/manuals-apac/webhelp/forerunner255series/EN-SG/GUID-708836C9-AAAC-4D9B-9A71-73361F888AB0-627.html)）、訓練負荷的算法（[Haddad 2017](https://www.frontiersin.org/articles/10.3389/fnins.2017.00612/full)）、「無氧」是不使用氧氣、不是沒有氧氣（[Chamari 2015](https://sportsmedicine-open.springeropen.com/track/pdf/10.1186/s40798-015-0012-1)）、睡眠分期（[StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK526132/)）。
- [ ] 沒找到可引用的來源：超補償、壓力分數的定義。

## 四個角色審查後改了什麼（2026-12-23）
PM、設計、RD、QA 都是 AI 模擬的角色，不是真人。
- 跑量：沒跑的週不算進平均，剛開始的人先維持同樣的量。
- 早上：腿很重至少減量；靜止心率差 10 下以上減量並重量一次，高 20 下以上休息。
- 課表：還不能連跑 30 分鐘時，最多排 3 天、每次 30 分鐘。每週 3 次、中間休息是照 [NHS Couch to 5K](https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan)。
- 資料：開兩個分頁不會互相蓋掉，壞資料會被丟掉，沒填之前標明是示範。
- 第 9 段加上手錶設定步驟，對過官方手冊。

- 使用者試用後（2026-12-23）：每段加「總整理」入口、課程地圖加編號、第 9 段卡片寫出影響、第 1 到 8 段每一格停下來圖文都對得上。
- 總整理改成以名詞表為主（2026-12-23 使用者要求）：27 個名詞，各寫是什麼、怎麼看、第幾段；「什麼時候看哪個」移到下面。
- 第一次進首頁先選小安（女生）或小帥（男生）（2026-12-23 使用者要求，名字要不同），九段的名字和人物跟著換，在首頁右上角換（2026-12-24 為了減少按鈕，拿掉每段導覽列上的換人）。算法不變。

待確認：
- [ ] 「差 10 下」「高 20 下」是自訂的保守門檻。查到的教練文章只說高 5 到 10 下可以考慮減量，也提醒不要只看一天就做大決定
- [ ] 手錶設定步驟沒有在真的 165 上按過，中文選單名稱也沒確認
- [ ] 名詞表的常見數字，使用者還沒試
- 網站：https://runner-numbers.github.io/ ，專案在 GitHub 組織 `runner-numbers`（2026-12-24 從個人帳號搬過去，舊網址失效）。推上 `main` 就會自動發布
- [ ] 分享到 Threads／IG（2026-12-24 使用者要求），還沒在真的手機上試。Threads 依據[官方 Web Intents](https://developers.facebook.com/documentation/threads/threads-web-intents)；IG 官方只開放 App 傳圖（[Sharing to Stories](https://developers.facebook.com/documentation/instagram-platform/sharing-to-stories)），網頁只能走分享選單
- [ ] 總整理：手機存一張速查圖、電腦下載兩頁 PDF（2026-12-24 使用者要求，取代 8 張圖），還沒在真的手機上按過。PDF 每頁是一張圖，文字不能選取

## 已經決定不做的
- 第 3 段不再加「區間時間」「輕鬆跑佔比」，先維持現狀
- 乳酸閾值、跑步功率、垂直比例，放延伸閱讀
- 每週紀錄、課表產生器、帳號、匯入 Garmin 資料。這是學會看數字的課，不是訓練紀錄工具（使用者 2026-12-23 確認）

## 會漏掉的東西
- 讀者填的數字存在瀏覽器的 localStorage，換電腦或換瀏覽器要重填
- 對話紀錄不會跟著 repo 走，重要的決定都整理在這三份文件裡
