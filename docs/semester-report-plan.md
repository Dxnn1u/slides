# Semester Report

給教授的學期回顧 · 15 分鐘報告＋5 分鐘問答。投影片用英文，以下中文供講者備稿。26 頁含 Motivation 和六張編號章節照，排練目標 14:20，保留 40 秒。時間已含動畫。第 26 頁停留到問答結束。

**開場要問的問題**　怎麼用更少步數達到目標品質？

**收尾要回答的問題**　我們會沿用哪些設定，重測哪些假設，又怎麼讓下一次實驗跑得更快？

以 MobileMoE-S 為貫穿案例。實驗分數為 qa_rc、basic_skills、MMLU 等權平均，差值用百分點（pp）。下文「實測」已對照晨恩 & 晟甫的 Notion 實驗日誌與 Upwash 記錄，未重新跑實驗。「文獻」講方法，「判斷」是建議的團隊觀點，「示意」只畫機制。台上用「我們量到」「論文提出」「下次我們會」區分。

[簡報原始碼](../decks/semester-report/deck.tsx)包含 26 頁主講、4 頁問答共 62 個狀態。可搭配[中文逐頁講稿](../decks/semester-report/SPEAKER_NOTES.md)與[數據和引用來源](../decks/semester-report/evidence.ts)排練。

## 試播與匯出

- 專案根目錄執行 `npm run dev`，從首頁選取這份簡報，或直接開啟 `/semester-report?start=1`。按 → 推進，按 O 跳到問答備頁，按 F 全螢幕，按 ? 開啟講稿連結。
- 執行 `node decks/semester-report/export.mjs` 可重新產生 `output/semester-report/MobileMoE.html`。直接用瀏覽器開啟單檔即可離線播放，查閱外部論文或私有實驗記錄仍需連線與權限。
- 若需要更新 PDF，在離線檔網址末端加上 `#print` 並重新整理。用瀏覽器列印全部 30 頁，開啟背景圖形、關閉頁首頁尾並套用 CSS 頁面尺寸。每頁取動畫的最後一步。

## 逐頁分鏡

這份分鏡對應完成版。動畫欄的箭頭表示閱讀順序。第 17 頁手動推進三次，其餘每頁最多兩次，其餘同一拍自動完成。

| 頁／起點／秒 | 標題與畫面 | 講者重點 | 動畫 |
|---|---|---|---|
| 01 · 00:00 · 10 | **Semester Report**。日照山峰與湖面倒影，白色標題和講者姓名分列湖岸上下。 | 「如果要重跑一次，哪個決定最值得改？」介紹 MobileMoE-S 和 5B 預算，參數量留到架構章。 | 湖景緩緩拉遠，標題和姓名自動淡入。 |
| 02 · 00:10 · 2 | **Training Efficiency** · Motivation | 先談訓練效率。 | 藍天散雲章節封面。 |
| 03 · 00:12 · 4 | **How to train a good model in fewer steps?** | 怎麼用更少步數達到目標品質？ | 素底，僅顯示置中提問。 |
| 04 · 00:16 · 12 | **One training step** | 從一批 tokens 到一次權重更新。 | 光點走完一輪，顯示步數與每步耗時的關係。 |
| 05 · 00:28 · 12 | **Six ways to improve training efficiency** | 前五章討論學習效果，第六章討論每步耗時。 | 在原圖上依序標出 01–06，最後留下 01 淡接雪峰。 |
| 06 · 00:40 · 10 | **01 Optimizer Design** · 日照雪峰 | 同一個梯度，更新方向由什麼決定？ | 章名掀開，雪坡淡成下一頁的暖白背景。 |
| 07 · 00:50 · 50 | **Weight updates** 同一個二維權重矩陣，三欄並列 AdamW、Muon 和 Shampoo。 | 文獻。AdamW 按元素累積一、二階動量並解耦權重衰減。Muon 對矩陣動量做近似正交化。Shampoo 用列與欄的二階統計做左右預調節。這是三個觀察更新的角度，沒有做勝負比較。 | 先點亮 AdamW 的一格 → 中欄標出 Muon 處理的整塊矩陣 → 右欄顯示 Shampoo 的 L 和 R，三個更新式同時保留。 |
| 08 · 01:40 · 55 | **Adam + Shampoo = SOAP**。沿用三欄排版，依序畫出換基底、Adam 更新、轉回原座標。 | 文獻。Shampoo 的統計給出基底，Adam 在該基底逐元素調整，最後轉回原座標。加號代表分工。口頭接「換了更新規則，原來的 LR 還合適嗎？」 | 顯示傾斜的二維分布 → 座標軸轉向特徵向量，畫出調整後的方向 → 最後一幅的座標轉回，保留更新箭頭。 |
| 09 · 02:35 · 10 | **02 HP Tuning** · 霧中針葉林 | 固定 token 預算時，batch 變大也會減少更新次數。LR 要怎麼選？ | 樹林淡接深淺綠熱圖。 |
| 10 · 02:45 · 55 | **Batch size and learning rate**。5 × 3 熱圖，橫軸 global batch，縱軸 Muon peak LR。 | 實測。固定 AdamW LR 為 Muon 的 1.5 倍、WSD decay 40%。LR 0.002 時 batch 32 領先，39.025% 對 128 的 37.785%。LR 0.003 時 128 以 39.136% 領先 32 的 38.955%。只談這個網格。 | 先看 0.002 一列 → 下移到 0.003，得分最高的框由左換到右 → 顯示全表，保留右下格。 |
| 11 · 03:40 · 45 | **Tuning AdamW alongside Muon**。固定 Muon 0.003、batch 128，三點圖顯示 AdamW 比率 1.4× / 1.5× / 1.6×。 | 實測。對應 39.564 / 39.136 / 39.128%。再掃 decay，40% 仍領先。19 次訓練給出候選值。判斷。比較 optimizer 時應各自給調參預算，這次只量到混用時的倍率效果。 | 右下格原值落在 1.5× → 展開左右兩點，標 1.4× 的 +0.428 pp → 補上 WSD decay 40%，19 次訓練的拆解見備頁 A。 |
| 12 · 04:25 · 10 | **03 HP Transfer** · 山間湖景 | 放大模型時，哪些選擇能沿用？ | 湖面淡入，接下一頁的外推曲線。 |
| 13 · 04:35 · 40 | **Loss forecast for a 750M model** 參數量、資料量與 eval loss。 | 實測與外推。由 Chinchilla 的 N、D 問題切入，Lab 6 自行選定約 200 tokens / parameter，150M、300M、500M 的 loss 為 2.7821、2.4756、2.3347。三點估三參數，還需要獨立驗證。 | 顯示實測點 → 實線擬合 → 虛線和空心點外推到 750M 的 2.2575。 |
| 14 · 05:15 · 55 | **Learning rate transfer** 同一個小模型，橫向加寬標 μP，縱向加深標 CompleteP。 | 文獻。μP 透過參數化與各類參數的 LR 縮放，讓小模型調出的基準超參數可跨寬度使用。CompleteP 進一步處理殘差深度縮放與深層特徵學習。判斷。換 MoE 或 optimizer 後在預測 LR 周圍做小掃描。 | 固定基準模型 → 拉寬模型 → 疊高 residual blocks，回到 Lab 6 的 300M → 500M LR transfer，提醒要在附近補測。 |
| 15 · 06:10 · 10 | **04 Data** · 海水與白浪 | 資料量決定後，這 5B tokens 該讀什麼？ | 白浪淡成背景，主圖沿用海水色階。 |
| 16 · 06:20 · 65 | **Data mixture strategies** 三條對齊的比例帶。RegMix 固定、RegMix-D 隨時間變、Olmix 改變可用來源後重算。 | 文獻＋判斷。RegMix 用小模型回歸預測固定配比，須先付多次 proxy 訓練成本。RegMix-D 重用訓練軌跡來預測動態配比，仍要檢驗階段訊號能否跨規模轉移。Olmix 支援來源增刪和重分組，新來源仍要估計補充實驗成本。若只做一次 5B run，先評估現有候選是否夠用。 | 固定比例帶沿時間切段 → 各段比例變化 → 第三列加入新來源並重排。三列共用色碼，圖上以 Example mixtures 標明比例為示意。 |
| 17 · 07:25 · 65 | **Screening recipes with DataDecide**。三項評測名稱 → 25 個點 → 前五名平均及標準差 → 5B 配方對照。 | 實測。沿用 DataDecide 候選，以 qa_rc、basic_skills、MMLU 等權平均重排。前五名各評三個 seeds，前兩名平均與標準差為 54.11 ± 0.37、54.03 ± 0.17%，差距僅 0.08 pp。另看最佳候選配方的 5B 驗證，39.564% → 42.3023%，+2.738 pp。省去自行建立候選池的工作，沒有量化省時。 | 評測名稱從畫面中央縮到右上角，顯示排名 → 前五名展開三個 seeds 的誤差棒 → 右側換成獨立的 5B 配方對照。目標訓練記錄未逐字標明配方版本。 |
| 18 · 08:30 · 10 | **05 Architecture** · 藍天鳥群 | 同一個 token 進模型後，會經過哪些參數？ | 鳥群柔焦退到背景，專家以圓點排列。 |
| 19 · 08:40 · 45 | **Expert routing in MobileMoE-S** token → router → top-4 → weighted sum。 | MobileMoE-S 從 60 個 routed experts 選 4 個，另有每次都啟用的 shared expert。總計約 1.3B，每個 token 啟用約 0.27B。 | 第一個 token 點亮四條路徑 → 換第二個 token，保留共用路徑，藍色圓點表示這次啟用的專家，路徑為示意。 |
| 20 · 09:25 · 50 | **Per-layer embeddings (PLE)**。左側是 token lookup 和逐層切片，右側只列兩組增益，完整分數見備頁 C。 | 實測。PLE 讓每一層都能讀到該 token 的專屬向量。DCLM 上 39.564 → 39.814%，+0.250 pp。換成篩選配方後 42.3023 → 42.8345%，+0.532 pp。這是兩組觀察，還不能推論交互作用。 | 固定 token ID → 高亮第 ℓ 層切片接進 block → 右側逐次展開兩種資料條件的增益。 |
| 21 · 10:15 · 50 | **Router balance and stability** 左側 24 次分派示意，右側 ST-MoE 表 4。 | Lab 8 使用依全域負載調整的 routing bias 和係數 0.0001 的 router z-loss。穩定性消融出自 ST-MoE，未在本組單獨重跑。 | 平均分派 → 第一個 expert 承擔 15 次，顯示 clipping 的品質代價 → 對照 z-loss 的穩定次數與品質。 |
| 22 · 11:05 · 10 | **06 Acceleration** · 快艇尾流 | 一個 step 裡，GPU 在算什麼，又在等什麼？ | 尾流滿版淡入，接跨 GPU 的分派路徑。 |
| 23 · 11:15 · 45 | **Data and expert parallelism** 同一組四張 GPU，依序比較 DP / EP。 | DP 分資料，PyTorch DDP 是同步資料平行的實作，典型通訊是梯度 all-reduce。EP 把專家分散到各卡，按路由交換 token 再送回。兩種切分可共存。 | 先讓各卡讀不同 batch，顯示梯度同步 → 換成分散的 experts，跟一個 token 的 dispatch 和 combine。 |
| 24 · 12:00 · 45 | **GPU scheduling and kernel fusion** 放大單卡時間軸，標 Attention、pointwise ops。 | FA3 在 Hopper 上重疊資料搬移和計算。torch.compile 擷取可編譯區段，後端可融合相鄰算子，減少 kernel 啟動及中間張量讀寫。實際收益要看 profiler。 | Attention 放大成載入與計算重疊的雙軌 → 三個逐元素 kernel 合成一個，移除兩次中間寫回。圖標 schematic，無虛構倍速。 |
| 25 · 12:45 · 55 | **Distributed Muon**。四張卡示意，實測另標 8 × H200。 | 回扣第 7 頁。正交化需要跨列資訊，這個實作把完整矩陣指派給一個 rank，減少重複計算，再同步更新。Dense Muon 47.3 → 17.6 ms，Expert Muon 同形批次化 93.5 → 31.1 ms。兩者是元件時間。最後看整步，8 × H200 隨機 tokens、batch 128，664.9 → 569.1 ms，耗時降 14.4%。此 benchmark 與品質實驗分開。 | 四張卡先重複處理相同矩陣 → 每個矩陣只留一位負責者，畫出同步 → 分別揭露兩種矩陣的時間，最後亮出整步耗時。 |
| 26 · 13:40 · 40 | **MobileMoE-S at 5B tokens** 海平線上方三點圖，39.564 → 42.3023 → 42.8345%。下方 Tuned DCLM、Selected data、Selected data + PLE。 | 「同樣是 5B tokens，這組對照裡，換資料增加 2.738 個百分點，再加 PLE 增加 0.532。下次會先篩資料，換 optimizer 或規模時再驗 LR，最後用整步耗時決定加速工作。」 | 依序顯示兩個增量。停在完整比較，角落淡入 Q&A，保留圖供追問。 |

## 章節照片與配色

九張照片已放在[素材目錄](../decks/semester-report/assets)，並按 16:9 的畫面檢查取景。封面使用 Intricate Explorer 拍攝的[多洛米蒂布萊埃斯湖日出](https://unsplash.com/photos/majestic-mountains-reflected-in-a-serene-lake-at-sunrise-gjI-YoxuFys)（Unsplash），以山峰和倒影開場，結尾保留海平線。

| 章 | 章節底圖 | 內頁把照片的哪個元素留下來 |
|---|---|---|
| 01 | 日照雪峰 | 暖白底、藍綠色矩陣。以暖棕標示 Shampoo 的兩側統計和 SOAP 轉換後的方向。 |
| 02 | 霧中針葉林 | 以霧綠到松綠的色階繪製熱圖。選中格加白色內框和深色外框。 |
| 03 | 山間湖景 | 湖藍表示實測，金色表示外推。下一頁沿用金色標示新增的深度。 |
| 04 | 白浪與青綠海水 | 青綠、淺藍、深海藍比例帶用白線分隔，突出新增來源。 |
| 05 | 晴空鳥群 | 淡天空底、深色 token 點。實線標啟用路徑，未啟用的專家用淡藍。 |
| 06 | 快艇與尾流 | GPU 時間軸沿航向水平展開，淺藍代表載入、青綠代表計算，空白代表等待。 |

**統一規格**　全篇採用 IBM Plex Sans，中文姓名採用 IBM Plex Sans TC。六張章節頁共用左下方的標題位置，章號與章名整組距左 205 px、距頂 530 px。依照片調整裁切及明暗。內頁以近白 #F6FBFD、深藍 #0B2A41、天藍 #126CA7 和青綠 #00766F 為起點。以 1600 × 900 為基準，左右各留 205 px，標題與主圖間留 74 px。內頁的標題、圖表和研究來源共用左側對齊線。實驗頁標題右側標示 Lab 編號，頁尾保留可點選的記錄與論文。章節淡接 510 ms，內頁淡接 340 ms，圖形移動 650 ms。每拍結束都能停留講解，返回時直接還原前一狀態。

## 5 分鐘 Q&A 備頁（不列入 26 頁）

| 頁 | 教授可能追問 | 畫面與回答 |
|---|---|---|
| A · Hyperparameter sweep | 為何選 0.003？ | 靜態展開 15 + 2 + 2 次結果，標記沿用的兩格。最佳值位於網格邊界，後續可擴大範圍，未比較不同 optimizer 的全面最優值。 |
| B · Recipe rankings by evaluation | 為何不直接選第一名？ | 連線比對 Lab 8、QA only 與 OLMES。Falcon+CC QC Orig 10% 在三種評法下分別為第 6、2、1 名。 |
| C · PLE gains by dataset | 可以直接把兩個增益相加嗎？ | 靜態 2 × 2 表，列為兩種資料，欄為有無 PLE。兩條件的 PLE 增量相差約 0.282 pp，需重複實驗估計不確定性。 |
| D · Step time by batch size | 換 batch 也一樣快嗎？ | 兩組零基線長條。8 × H200、隨機 tokens，batch 128 為 664.9 → 569.1 ms，batch 32 為 302.2 → 201.4 ms。切換顯示耗時下降約 14.4% 和 33.4%。這是獨立 benchmark。 |

## 製作時的資料來源

- 第 13、14、24 頁依據 [Lab 6](https://app.notion.com/p/cerulean-dot-works/Lab-6-40daca4a7ce280228d02cdf85288d3dd) 與 [750M 預測](https://app.notion.com/p/cerulean-dot-works/Forecasting-for-the-750M-run-41baca4a7ce280d3a5d9e35ce3cc30fc)。第 16 頁依據 [Lab 7](https://app.notion.com/p/cerulean-dot-works/Lab-7-41baca4a7ce2807e9db7d8e4e4006d81)。
- 第 10、11、17、20、26 頁依據 [Lab 8](https://app.notion.com/p/cerulean-dot-works/Lab-8-42baca4a7ce280229faee316f642918a)，與 [Hoops and Loops 實驗表](../decks/Hoops-and-Loops/data.ts)共用數據，差值以原值計算。訓練設定見 [Upwash 034](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/034-lab8-mobilemoe.md)。第 25 頁及備頁 D 取自 [Upwash 038](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/038-distributed-muon.md) 的 981167 測速記錄。
- 第 7–8 頁參考 [AdamW](https://arxiv.org/abs/1711.05101)、[Muon](https://arxiv.org/abs/2502.16982)、[Shampoo](https://arxiv.org/abs/1802.09568)、[SOAP](https://arxiv.org/abs/2409.11321)。
- 第 13–14 頁參考 [Chinchilla](https://arxiv.org/abs/2203.15556)、[μTransfer](https://arxiv.org/abs/2203.03466)、[CompleteP](https://proceedings.neurips.cc/paper_files/paper/2025/hash/c917d8b9e01427f3184d80ade22f4d1f-Abstract-Conference.html)。
- 第 16–17 頁參考 [RegMix](https://arxiv.org/abs/2407.01492)、[RegMix-D](https://arxiv.org/abs/2606.18663)、[Olmix](https://arxiv.org/abs/2602.12237)、[DataDecide](https://arxiv.org/abs/2504.11393)。成本和適用條件為本次報告建議的討論角度。
- 第 19–24 頁參考 [MobileMoE](https://arxiv.org/abs/2605.27358)、[PLE](https://sebastianraschka.com/llm-architecture-gallery/per-layer-embeddings/)、[ST-MoE](https://arxiv.org/abs/2202.08906)、[FlashAttention-3](https://arxiv.org/abs/2407.08608)。
