# Semester Report

給教授的學期回顧 · 15 分鐘報告＋5 分鐘問答。投影片用英文，以下中文供講者備稿。25 頁含 Motivation 和五張編號章節照，排練目標 13:25，保留 95 秒。時間已含動畫。第 25 頁停留到問答結束。

**開場要問的問題**　怎麼用更少步數達到目標品質？

**收尾要回答的問題**　我們會沿用哪些設定，重測哪些假設，又怎麼讓下一次實驗跑得更快？

以 MobileMoE-S 為貫穿案例。實驗分數為 qa_rc、basic_skills、MMLU 等權平均，差值用百分點（pp）。下文「實測」已對照晨恩 & 晟甫的 Notion 實驗日誌與 Upwash 記錄，未重新跑實驗。「文獻」講方法，「判斷」是建議的團隊觀點，「示意」只畫機制。台上用「我們量到」「論文提出」「下次我們會」區分。

[簡報原始碼](../decks/semester-report/deck.tsx)包含 25 頁主講、4 頁問答共 58 個狀態。可搭配[中文逐頁講稿](../decks/semester-report/SPEAKER_NOTES.md)與[數據和引用來源](../decks/semester-report/evidence.ts)排練。

## 試播與匯出

- 專案根目錄執行 `npm run dev`，從首頁選取這份簡報，或直接開啟 `/semester-report?start=1`。按 → 推進，按 O 跳到問答備頁，按 F 全螢幕，按 ? 開啟講稿連結。
- 執行 `node decks/semester-report/export.mjs` 可重新產生 `output/semester-report/MobileMoE.html`。直接用瀏覽器開啟單檔即可離線播放，查閱外部論文或私有實驗記錄仍需連線與權限。
- 若需要更新 PDF，在離線檔網址末端加上 `#print` 並重新整理。用瀏覽器列印全部 29 頁，開啟背景圖形、關閉頁首頁尾並套用 CSS 頁面尺寸。每頁取動畫的最後一步。

## 逐頁分鏡

這份分鏡對應完成版。動畫欄的箭頭表示閱讀順序。第 15 頁手動推進三次，其餘每頁最多兩次。

| 頁／起點／秒 | 標題與畫面 | 講者重點 | 動畫 |
|---|---|---|---|
| 01 · 00:00 · 10 | **Semester Report**。日照山峰與湖面倒影，白色標題和講者姓名分列湖岸上下。 | 「如果要重跑一次，哪個決定最值得改？」介紹 MobileMoE-S 和 5B 預算，參數量留到架構章。 | 湖景緩緩拉遠，標題和姓名自動淡入。 |
| 02 · 00:10 · 2 | **Training Efficiency** · Motivation | 先談訓練效率。 | 藍天散雲章節封面。 |
| 03 · 00:12 · 4 | **How to train a good model in fewer steps?** | 怎麼用更少步數達到目標品質？ | 素底，僅顯示置中提問。 |
| 04 · 00:16 · 12 | **One training step** | 從 dataset 抽樣到一次權重更新。 | 光點走完一輪，顯示步數與每步耗時的關係。 |
| 05 · 00:28 · 12 | **Five ways to improve training efficiency** | 前四章談學習效果，第五章談每步耗時。 | 依序標出 01–05，保留 01 淡接雪峰。 |
| 06 · 00:40 · 10 | **01 Optimizer Design** · 日照雪峰 | 同一個梯度，更新方向由什麼決定？ | 章名掀開，雪坡淡成下一頁的暖白背景。 |
| 07 · 00:50 · 50 | **Weight updates** 同一個二維權重矩陣，三欄並列 AdamW、Muon 和 Shampoo。 | 文獻。AdamW 按元素累積一、二階動量並解耦權重衰減。Muon 對矩陣動量做近似正交化。Shampoo 用列與欄的二階統計做左右預調節。這是三個觀察更新的角度，沒有做勝負比較。 | 先點亮 AdamW 的一格 → 中欄標出 Muon 處理的整塊矩陣 → 右欄顯示 Shampoo 的 L 和 R，三個更新式同時保留。 |
| 08 · 01:40 · 55 | **Adam + Shampoo = SOAP**。沿用三欄排版，依序畫出換基底、Adam 更新、轉回原座標。 | 文獻。Shampoo 的統計給出基底，Adam 在該基底逐元素調整，最後轉回原座標。加號代表分工。口頭接「換了更新規則，原來的 LR 還合適嗎？」 | 顯示傾斜的二維分布 → 座標軸轉向特徵向量，畫出調整後的方向 → 最後一幅的座標轉回，保留更新箭頭。 |
| 09 · 02:35 · 10 | **HP Tuning & Transfer** | 調參要同時考慮哪些變數？ | 霧中針葉林淡接搜尋網格。 |
| 10 · 02:45 · 55 | **Batch size and learning rate** | 每一點是候選設定，固定 token 預算，同時考慮 LR 與 batch size。 | 固定 LR → 展開各欄 → 用相同評測比較配對。 |
| 11 · 03:40 · 40 | **Loss forecast for a 750M model** 參數量、資料量與 eval loss。 | 實測與外推。由 Chinchilla 的 N、D 問題切入，我們自行選定約 200 tokens / parameter，150M、300M、500M 的 loss 為 2.7821、2.4756、2.3347。三點估三參數，還需要獨立驗證。 | 顯示實測點 → 實線擬合 → 虛線和空心點外推到 750M 的 2.2575。 |
| 12 · 04:20 · 55 | **Learning rate transfer** 同一個小模型，橫向加寬標 μP，縱向加深標 CompleteP。 | 文獻。μP 透過參數化與各類參數的 LR 縮放，讓小模型調出的基準超參數可跨寬度使用。CompleteP 進一步處理殘差深度縮放與深層特徵學習。判斷。換 MoE 或 optimizer 後在預測 LR 周圍做小掃描。 | 固定基準模型 → 拉寬模型 → 疊高 residual blocks，回到 實驗記錄 的 300M → 500M LR transfer，提醒要在附近補測。 |
| 13 · 05:15 · 10 | **03 Data** · 海水與白浪 | 資料量決定後，這 5B tokens 該讀什麼？ | 白浪淡成背景，主圖沿用海水色階。 |
| 14 · 05:25 · 65 | **Data mixture strategies** | RegMix 根據最終 loss 選固定配方，RegMix-D 用 loss 軌跡推估時程，Olmix 重用未變動來源的相對比例。 | 逐列揭示來源比例示意。前兩列對照訓練階段，最後一列對照新增程式碼前後。 |
| 15 · 06:30 · 65 | **Faster data selection with DataDecide** | 評測現成 checkpoint，省去逐一預訓練候選配方的成本。 | 重用 checkpoint → 依目標評測排序 → 複查 seeds → 訓練目標模型。 |
| 16 · 07:35 · 10 | **04 Architecture** · 藍天鳥群 | 同一個 token 進模型後，會經過哪些參數？ | 鳥群柔焦退到背景，並排對照 dense 與 sparse MoE。 |
| 17 · 07:45 · 45 | **Dense models vs. mixture of experts** | 用同一對 token 比較共用一個 FFN 與稀疏路由。 | Token A → Token B，只有右側變更專家。 |
| 18 · 08:30 · 50 | **Shared experts in DeepSeekMoE** | DeepSeekMoE 將共享專家輸出加到路由專家的加權結果。 | 保留兩列 token，揭示共享與路由輸出相加。 |
| 19 · 09:20 · 50 | **Per-layer embeddings (PLE)**。左側是 token lookup 和逐層切片，右側並列加入 PLE 前後的平均分數，完整分數見備頁 C。 | 實測。PLE 讓每一層都能讀到該 token 的專屬向量。DCLM 上 39.564 → 39.814%，+0.250 pp。換成篩選配方後 42.3023 → 42.8345%，+0.532 pp。這是兩組觀察，還不能推論交互作用。 | 展示第 2 層切片和閘控殘差路徑 → DCLM 前後對照 → 篩選配方前後對照。 |
| 20 · 10:10 · 10 | **05 Acceleration** · 快艇尾流 | 一個 step 裡，GPU 在算什麼，又在等什麼？ | 尾流滿版淡入，接跨 GPU 的分派路徑。 |
| 21 · 10:20 · 45 | **Data and expert parallelism** | 四張 GPU，聚焦 GPU 0 的四個 token。 | DDP 同步梯度 → EP 送出 hidden state → 收回專家輸出。 |
| 22 · 11:05 · 45 | **GPU scheduling and kernel fusion** 放大單卡時間軸，標 Attention、pointwise ops。 | FA3 在 Hopper 上重疊資料搬移和計算。torch.compile 擷取可編譯區段，後端可融合相鄰算子，減少 kernel 啟動及中間張量讀寫。實際收益要看 profiler。 | Attention 放大成載入與計算重疊的雙軌 → 三個逐元素 kernel 合成一個，移除兩次中間寫回。圖標 schematic，無虛構倍速。 |
| 23 · 11:50 · 55 | **Distributed Muon**。四張卡示意，實測另標 8 × H200。 | 回扣第 7 頁。正交化需要跨列資訊，這個實作把完整矩陣指派給一個 rank，減少重複計算，再同步更新。Dense Muon 47.3 → 17.6 ms，Expert Muon 同形批次化 93.5 → 31.1 ms。兩者是元件時間。最後看整步，8 × H200 隨機 tokens、batch 128，664.9 → 569.1 ms，耗時降 14.4%。此 benchmark 與品質實驗分開。 | 四張卡先重複處理相同矩陣 → 每個矩陣只留一位負責者，畫出同步 → 分別揭露兩種矩陣的時間，最後亮出整步耗時。 |
| 24 · 12:45 · 35 | **MobileMoE-S at 5B tokens** 海平線上方三點圖，39.564 → 42.3023 → 42.8345%。下方 Tuned DCLM、Selected data、Selected data + PLE。 | 「同樣是 5B tokens，這組對照裡，換資料增加 2.738 個百分點，再加 PLE 增加 0.532。下次會先篩資料，換 optimizer 或規模時再驗 LR，最後用整步耗時決定加速工作。」 | 依序顯示兩個增量。保留完整比較。 |
| 25 · 13:20 · 5 | **Q&A** | 謝謝老師，歡迎提問。 | 海平線背景，按 O 選擇備頁。 |

## 章節照片與配色

使用的八張照片已放在[素材目錄](../decks/semester-report/assets)，並按 16:9 的畫面檢查取景。封面使用 Intricate Explorer 拍攝的[多洛米蒂布萊埃斯湖日出](https://unsplash.com/photos/majestic-mountains-reflected-in-a-serene-lake-at-sunrise-gjI-YoxuFys)（Unsplash），以山峰和倒影開場，結尾保留海平線。

| 章 | 章節底圖 | 內頁把照片的哪個元素留下來 |
|---|---|---|
| 01 | 日照雪峰 | 暖白底、藍綠色矩陣。以暖棕標示 Shampoo 的兩側統計和 SOAP 轉換後的方向。 |
| 02 | 霧中針葉林 | 綠色空心點展開 LR 與 batch 的搜尋範圍，實心點表示一起比較。 |
| 03 | 白浪與青綠海水 | 以青綠色箭頭串起配方決策與篩選流程。 |
| 04 | 晴空鳥群 | 深藍表示 dense FFN，青綠表示共享專家，亮藍標記被選中的專家。 |
| 05 | 快艇與尾流 | GPU 時間軸沿航向水平展開，淺藍代表載入、青綠代表計算，空白代表等待。 |

**統一規格**　全篇採用 IBM Plex Sans，中文姓名採用 IBM Plex Sans TC。五張章節頁共用左下方的標題位置，章號與章名整組距左 205 px、距頂 530 px。依照片調整裁切及明暗。內頁以近白 #F6FBFD、深藍 #0B2A41、天藍 #126CA7 和青綠 #00766F 為起點。以 1600 × 900 為基準，左右各留 205 px，標題與主圖間留 74 px。內頁的標題、圖表和研究來源共用左側對齊線。頁尾保留可點選的記錄與論文。章節淡接 510 ms，內頁淡接 340 ms，圖形移動 650 ms。每拍結束都能停留講解，返回時直接還原前一狀態。

## 5 分鐘 Q&A 備頁（不列入 25 頁）

| 頁 | 教授可能追問 | 畫面與回答 |
|---|---|---|
| A · Hyperparameter sweep | 為何選 0.003？ | 靜態展開 15 + 2 + 2 次結果，標記沿用的兩格。最佳值位於網格邊界，後續可擴大範圍，未比較不同 optimizer 的全面最優值。 |
| B · Recipe rankings by evaluation | 為何不直接選第一名？ | 連線比對三項平均、QA only 與 OLMES。Falcon+CC QC Orig 10% 在三種評法下分別為第 6、2、1 名。 |
| C · PLE gains by dataset | 可以直接把兩個增益相加嗎？ | 靜態 2 × 2 表，列為兩種資料，欄為有無 PLE。兩條件的 PLE 增量相差約 0.282 pp，需重複實驗估計不確定性。 |
| D · Step time by batch size | 換 batch 也一樣快嗎？ | 兩組零基線長條。8 × H200、隨機 tokens，batch 128 為 664.9 → 569.1 ms，batch 32 為 302.2 → 201.4 ms。切換顯示耗時下降約 14.4% 和 33.4%。這是獨立 benchmark。 |

## 製作時的資料來源

- 第 11、12、22 頁依據 [實驗記錄](https://app.notion.com/p/cerulean-dot-works/Lab-6-40daca4a7ce280228d02cdf85288d3dd) 與 [750M 預測](https://app.notion.com/p/cerulean-dot-works/Forecasting-for-the-750M-run-41baca4a7ce280d3a5d9e35ce3cc30fc)。第 14 頁依據 [實驗記錄](https://app.notion.com/p/cerulean-dot-works/Lab-7-41baca4a7ce2807e9db7d8e4e4006d81)。
- 第 10、15、19、24 頁依據 [實驗記錄](https://app.notion.com/p/cerulean-dot-works/Lab-8-42baca4a7ce280229faee316f642918a)，與 [Hoops and Loops 實驗表](../decks/Hoops-and-Loops/data.ts)共用數據，差值以原值計算。訓練設定見 [Upwash 034](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/034-lab8-mobilemoe.md)。第 23 頁及備頁 D 取自 [Upwash 038](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/038-distributed-muon.md) 的 981167 測速記錄。
- 第 7–8 頁參考 [AdamW](https://arxiv.org/abs/1711.05101)、[Muon](https://arxiv.org/abs/2502.16982)、[Shampoo](https://arxiv.org/abs/1802.09568)、[SOAP](https://arxiv.org/abs/2409.11321)。
- 第 11–12 頁參考 [Chinchilla](https://arxiv.org/abs/2203.15556)、[μTransfer](https://arxiv.org/abs/2203.03466)、[CompleteP](https://proceedings.neurips.cc/paper_files/paper/2025/hash/c917d8b9e01427f3184d80ade22f4d1f-Abstract-Conference.html)。
- 第 14–15 頁參考 [RegMix](https://arxiv.org/abs/2407.01492)、[RegMix-D](https://arxiv.org/abs/2606.18663)、[Olmix](https://arxiv.org/abs/2602.12237)、[DataDecide](https://arxiv.org/abs/2504.11393)。成本和適用條件為本次報告建議的討論角度。
- 第 17–22 頁參考 [MobileMoE](https://arxiv.org/abs/2605.27358)、[PLE](https://sebastianraschka.com/llm-architecture-gallery/per-layer-embeddings/)、[DeepSeekMoE](https://arxiv.org/abs/2401.06066)、[FlashAttention-3](https://arxiv.org/abs/2407.08608)。
