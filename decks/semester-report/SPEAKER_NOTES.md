# Semester Report · Where should we spend our compute?

羅晨恩 & 杜晟甫 · 28 頁，62 個狀態。預計 16:04，比 15 分鐘多 1 分 4 秒。→ 逐步揭示，Page Down 換頁，O 跳頁，F 全螢幕。停在 Q&A 時按 B 開啟備用圖，Esc 或 B 返回。

建議晨恩開場並講 optimizer 比較，晟甫講第 10–17 頁資料，晨恩接第 18–20 頁架構，晟甫講系統及收尾。若時間吃緊，講完第 23 頁後直接進第 26 頁。

## 01　00:00–00:06　Semester Report

這學期，我們從自己寫 training loop，一路跑到八張 H200 的預訓練。

## 02　00:06–00:20　About Us

我是羅晨恩，主要關注 MLSys 和推論加速。我是杜晟甫，主要關注 AI Infra 和 HPC。我們都是交大資工大二，正在寫的論文是 Mirage，主題是 DL Library Fuzzing。

## 03　00:20–00:26　Where should we spend our compute?

當算力只夠再跑一次，我們會把它花在哪裡？

## 04　00:26–00:34　Training time per run

前幾個 lab，我們先把訓練流程跑通。訓練時間取決於要走幾步，以及每一步要花多久。要比較兩個做法，還得看同樣的預算能訓練出什麼結果。

## 05　00:34–00:42　Four decisions in the training loop

我們沿著這張圖，分別試了更新權重的方法、訓練資料的比例、模型架構，最後再看怎麼縮短每一步的時間。

## 06　00:42–00:47　Optimization

先從權重更新開始。給兩種 optimizer 一樣多的 tokens，結果差多少？

## 07　00:47–02:02　AdamW, Muon + AdamW and SOAP

先看 18 組短跑，每組 800 步，約一億個 tokens。縱軸是驗證集 perplexity，越低越好。AdamW 九組設定中，第 800 步最好的是 140.9。

**推進**　用 Muon 更新矩陣，其他參數交給 AdamW，最佳值降到 55.45。兩條粗線都是按最後一步選出的完整曲線。

**推進**　看全部設定，混合組有六條線優於 AdamW 的最佳值，另外三條都輸給它。這三條剛好都用了最高的 Muon 學習率。

**推進**　紫色菱形是另一次 SOAP 實驗。第 400 步可以直接對齊，AdamW 和混合組的粗線分別是 348.3 和 134.7，SOAP 是 261.1，落在中間。下一次 SOAP 評測在第 763 步，PPL 是 118.9。它只跑了一組，而且排程不同，所以我們只看同一步的表現。接著看短跑選到的設定能不能撐到長跑。

## 08　02:02–02:59　Training stability at 30B tokens

接下來換到 Lab 6 的 150M 模型。我們先用 3B tokens 選設定，再試跑 30B。這三張是獨立長跑的 Flock 截圖。上面是 Muon 和 AdamW 的峰值 LR。圖中是 training loss，下面列的是 dev loss。三張圖各自縮放，虛線都對應到約 15B tokens。左邊是短跑冠軍，右邊把它的兩組 LR 都減半。這時候三組 dev loss 差不到 0.005，甚至中間那組最好。要是現在只能留一組，你會選哪一組？

**推進**　左邊在 15.57B、中間在 20.77B 梯度急升，loss 跟著跳上去。兩次 LR 都還在平台期。右邊順利跑完，最後 dev loss 2.7828。我們因此懷疑原本的 LR 組合過高。後來的實作也做了加速，所以我們會把這當成下一輪選 LR 的依據，根因還需要控制實驗確認。

## 09　02:59–03:31　Small-model tuning and LR scaling

我們原先用一樣大的模型調參，只縮短訓練時間。這樣每一步還是很貴，又看不到後段失穩。下次我們會先用小模型做大範圍搜尋，再用 learning rate scaling law 依寬度調整，留預算給目標模型做長跑驗證。

**推進**　這是我們實際跑過的例子。兩個規模都用 0.0015 當基準。從 300M 到 500M，Muon 的峰值從約 0.00130 降到 0.00106，AdamW 則維持 0.0024。這是轉移的起點，還要驗證穩定性。

## 10　03:31–03:36　Data

那把預算花在資料上，值不值得？先從資料比例開始。

## 11　03:36–04:15　Manual data mixtures on Paloma (BPB ↓)

我們用 Paloma 的九個來源等權計分，指標是每個 byte 需要多少 bits，越低越好。自然語料裡網頁很多，但程式語言這一項的權重跟其他來源一樣。我們先在 Dolma 上手調，把一部分換成 Reddit 和 GitHub。

**推進**　換成手調配方後，平均 BPB 從 1.1640 降到 1.1463。拆開來看，程式語言就降了 0.165。手調已經有效，接著我們想知道系統化搜尋還能多拿多少。

## 12　04:15–05:20　Data mixture strategies

系統化搜尋有幾種做法。圖上用網頁、書籍和程式碼示意來源比例，色塊寬度只用來解釋方法。RegMix 先用不同配方訓練小模型，收集訓練結束時的 loss。接著用回歸模型預測沒試過的比例會得到什麼 loss，選出一個配方給大模型全程使用。

**推進**　RegMix-D 把過程中的 loss 曲線也用上。這裡畫離線版本，先預測各階段的配方，排好訓練時程。同一批來源，前期和後期的比例可以不同。

**推進**　Olmix 處理的是開發途中來源改變。例如新增程式碼，可以沿用原有來源彼此的相對比例，再決定新來源與舊組合如何分配。這樣能縮小重新搜尋的範圍。

## 13　05:20–06:03　Olmix search with 30M proxies

讀完這三種方法，我們實作時直接參考 Olmix。右邊是這條線用的十二個來源。自然比例照 token 數分配，DCLM 就接近六成，所以先把各來源占比取 0.3 次方、重新正規化，再從這個先驗附近抽配方。

**推進**　每個配方訓練一個 30M proxy，跑 1B tokens。我們再用配方比例去預測 309 個評測項目的 BPB。

**推進**　最後照評測的方式加權，讓求解器找一組預測分數最好的配方，就是右邊的 Final 欄。網頁類從約 87% 降到約 53%，StarCoder 維持 7.4%，但改成 57 個語言等量取樣。這裡出現了第一個意外。

## 14　06:03–06:46　Predicted vs. measured BPB

上面是沒有加 KL 正則的配方。模型預測 1.3902，看起來很好，但求解器找到了一個離採樣區域很遠的解。

**推進**　我們真的把它拿去訓練，四個 data seeds 平均是 1.4155，預測樂觀了 0.0253。我們懷疑是擬合模型在樣本稀少的地方外推失準。

**推進**　所以我們加入 KL penalty，讓搜尋結果靠近先驗。把 λ 設為 0.05，實測 BPB 降到 1.3982。接下來我們把這個改善拆開來看。

## 15　06:46–07:53　BPB reduction by mixture change

這一頁都用 30M、每條 1B tokens，取四個 data seeds 的 validation 平均。基準配方按十二個來源的 token 數分配。光把比例拉平，BPB 就降了 0.0166。回頭看，這一步已經拿到最終總改善的 74%。

**推進**　接著才是擬合和求解，BPB 再降約 0.0041。右上角是另一組手調配方，在相同條件下重新測是 1.4003，跟加了 KL 正則的配方只差 0.0021。這讓我們重新評估搜尋的成本。

**推進**　最後我們保留 StarCoder 的 7.4% 權重，把有標籤、也出現在評測清單的 57 個語言等量取樣。只參考語言名稱，沒有拿評測文字訓練。這一步再改善約 0.002。這些占比是按這個順序算出來的。

## 16　07:53–08:36　Is mixture search worth it at 1B?

接著把同一組自然配比和最終配方，拿到更大的模型上比較。兩種配方都混成 5.90B tokens 的資料集，每列固定模型大小。右邊用自然配比的 BPB 減掉最終配比的 BPB，正值就是改善。以 750M 為例，從 1.01153 降到 1.00083，改善約 0.0107。

**推進**　到了 1B 參數，光用自然配比就有 0.9896，已經達標。這一列只有基準值，沒辦法算差值。如果目標只是壓到 1.0 以下，額外搜尋的成本值不值得？

## 17　08:36–09:41　Faster data selection with DataDecide

前面每試一個配方，都要從頭訓練一批 proxy。我們想省下的是試配方的成本。DataDecide 已經用不同資料配方訓練好一批模型，也公開了 checkpoint。我們直接拿來評測，省去為每個候選重新預訓練的工作。

**推進**　拿到 checkpoint 後，我們用 qa_rc、basic_skills 和 MMLU 重新評估，依照三項平均分數排序。這樣篩選的標準就對應我們在意的任務。

**推進**　只有入選的配方才多看其他 seeds。如果換一個 seed 排名就改變，我們會保留一群有潛力的候選，避免只憑一次結果下結論。

**推進**　最後用選出的配方訓練目標模型。這個流程省在前面的搜尋，換模型後的實際效果還是要獨立驗證。

## 18　09:41–09:46　Architecture

接著，在相同預算下，改架構能多拿多少分？

## 19　09:46–10:41　Gated attention in MobileMoE-S

先看 MobileMoE-S 原本的 attention。每個 head 算完 SDPA，結果直接送進輸出投影。我們想知道，在投影前讓模型自己決定要保留多少資訊，會不會提升分數？

**推進**　綠線是我們加的 G1。它從同一個 hidden state 算出 sigmoid gate，再乘上 attention 的結果。Headwise 是每個 head 共用一個係數，elementwise 則是每個維度各有一個。

**推進**　固定 DCLM 和 5B tokens，看 QA、basic skills 和 MMLU 的平均。兩種做法都低於基準，elementwise 和 headwise 分別差 0.857 和 0.959 個百分點。接下來我們試了另一個方向，讓每一層都直接拿到 token 的資訊。

## 20　10:41–11:56　Per-layer embeddings (PLE)

我們在 MobileMoE-S 上測試每層獨立的 token embedding。先看右邊，原本 token embedding 進第一層，hidden state 一層層往下傳。現在看綠線。同一個 token ID 另外查表，加上 embedding 的投影，切成每層各一份。第二層拿到的是中間那份。

**推進**　放大第二層。下面的黑線是 attention 和 FFN 算完的結果。它也控制上面的 gate，決定第二份向量的哪些資訊要留下。投影、正規化後，在加號這裡補回黑線，再送到第三層。

**推進**　最後看三項評測的平均分數。原始 DCLM 加上 PLE 提升 0.250 個百分點。換成篩選後的 DCLM，PLE 提升 0.532 個百分點，多花 4.67 個 H200 小時。反過來看左欄，光換資料就提升 2.738 個百分點，訓練只多花 0.26 個 H200 小時。這次我們會優先換資料。這裡只算訓練成本，並且只跑了一個 seed。

## 21　11:56–12:01　Systems

最後看每一步，有哪些重複的工作能省掉？

## 22　12:01–12:46　Data and expert parallelism

先看 data parallelism。每張卡都有模型副本，處理不同批次的資料，用 all-reduce 同步梯度，讓副本做一致的更新。

**推進**　換到 expert parallelism，專家分散在不同卡。看 GPU 0 的四個 token，各自要送到不同專家。顏色對應目的地，其中一個留在本機。

**推進**　沿著下方路徑，四個結果都會回到 GPU 0，按原本的 token 順序排好。很多 token 一起派送、回傳，就形成兩次 all-to-all 通訊。不過我們的 MoE 每張卡只用 42 GiB，H200 有 141 GiB，所以實際上用 DDP 就夠了。也因為是 DDP，每張卡拿到的梯度完全一樣，這就帶出下一個問題。

## 23　12:46–13:36　Distributed Muon

Muon 每一步要對整個權重矩陣做正交化。上面是我們 MoE 模型的一層，共 20 層：attention 有 q、k、v、o，MoE 有 router、shared expert 的 gate、up、down，還有 60 個 routed experts。原本八張 GPU 拿到一樣的梯度，每張卡都把所有矩陣算一遍，同樣的事做了八次。

**推進**　我們把一層的八個 dense 矩陣分給八張卡：GPU 0 負責每一層的 q，GPU 1 負責 k，依此類推。每張卡只算自己的矩陣，再把更新廣播回去。Dense Muon 從 47.3 降到 17.6 毫秒。

**推進**　Expert 矩陣小但很多，每種形狀有 20 層乘 60 個，共 1,200 個。我們把同形狀的平均切成八份，每張卡一次批次算 150 個，再用 all-gather 收回來。Expert Muon 從 93.5 降到 31.1 毫秒，整個 step 省下 14.4%。

## 24　13:36–14:18　Step time by batch size

如果同一個優化換到更小的 batch，結果會怎麼變？上面這次每步從 664.9 到 569.1 毫秒，省下 95.8 毫秒。

**推進**　下面這次省下 100.8 毫秒，實際上很接近。但小 batch 的原始 step 短得多，optimizer 占比從 21% 變成 47%，所以相對收益到 33.4%。這是八張 H200、隨機 tokens、十個計時步驟的測速，整場訓練還需要另外驗證。

## 25　14:18–14:59　Compile startup vs. run time

最後看編譯的代價。這三列是我們自己的 scaling runs，都用同一套 torch.compile 設定，在八張 H200 上跑。啟動時間算到速度穩定為止：150M 約 103 秒，500M 約 161 秒。模型變大，啟動只多了約一分鐘，但一次訓練從約 2 小時變成約 35 小時。

**推進**　看最右欄，編譯的啟動成本最多占一次訓練的 1.44%，越大的模型占比越小。所以訓練越久，開編譯的代價越可以忽略。

## 26　14:59–15:34　Sum Up

回到這張圖。前幾個 lab 跑通訓練流程後，我們逐段做了實驗。

**推進**　調參：Muon 加 AdamW 明顯更好，但短跑選出的 LR 拉長會失穩。所以先用小模型搜尋，再依寬度調 LR，最後長跑驗證。

**推進**　資料：光把比例拉平就拿到七成多的改善，在我們目前的規模下，regression 搜尋只再多拿一點。用公開的 checkpoint 篩配方，可以省下大量試配方的成本。

**推進**　架構：換資料的收益是加 PLE 的五倍，花的算力卻少得多，而且 PLE 在篩選後的資料上效果更好。

**推進**　系統：把 optimizer 的重複計算拆給各張卡，step 快了 14.4%；編譯的啟動成本則可以忽略。

**推進**　這些實驗都花了算力。沒被選上的 run 還留下了什麼？

## 27　15:34–15:59　Next Step

調參時，每組 learning rate 都要花算力訓練。最後我們挑了一組設定，那其他模型學到的東西，能不能也用來幫下一輪起跑？

**推進**　我們想用各組的 validation loss 曲線挑一個 checkpoint，用它的權重初始化新模型。固定新的訓練設定，跟隨機初始化比較，哪一組能用更少的 GPU 時數達到相同的 validation loss？

## 28　15:59–16:04　Q&A

謝謝老師，歡迎提問。

## Q&A　問答筆記與原始證據

**A　架構實驗的調參是否公平？** 同一資料流、seed 42、5B targets。1.4× 相較 1.5× 高 0.428 pp。沒有獨立選擇集或重複 seed 的證據，不能把搜尋最高值當成普遍最優。不同 optimizer 的比較應分別調參，對齊搜尋算力與評測。

**B　為什麼不直接用公開排名？** 保留一成資料的 Falcon 和 Common Crawl 配方在 [OLMES](https://arxiv.org/abs/2406.08446) 排第一，QA-only 第二，在我們的評測排第六。三項等權平均讓 basic_skills 與 MMLU 合計占三分之二。另查 Flock 的 dataset_config 確認實際訓練用的是 DCLM 評分前 7%、FineWeb-Edu 分數至少 2 的資料。

**C　資料與 PLE 有協同效果嗎？** 兩組增益相差約 0.282 pp。選定配方下，qa_rc 為 44.7821 → 44.7671、basic_skills 為 50.1388 → 51.7398、MMLU 為 31.9860 → 31.9968。主要變動來自 basic_skills。要主張存在交互作用，還要配對多個訓練 seeds。百分比保留日誌精度，百分點差值四捨五入到小數第三位。

**D　14.4% 和 17% 都對嗎？** 前者是耗時下降 1 − 569.1 / 664.9，後者是吞吐率上升 461 / 394 − 1。8 × H200 隨機 tokens，10 個計時步驟，跨 rank 取最大值。batch 32 時完整 step 下降 33.4%，吞吐率約增 50%。

**預測準嗎？** 我們用來擬合的三點為 149.825280M / 30B、298.273792M / 60B、498.731520M / 100B。用 2.05655268 + 0.72554732 × (N / 149.825280)^(−0.79725338)，N 單位為百萬參數。750M 是名義預測點，設定表的模型為 745.75M，未見最後實測 loss。

**如何把小模型上的調參結果帶到大模型？** 第 9 頁以 [μTransfer](https://arxiv.org/abs/2203.03466) 作為方法參考。這裡的 scaling law 指學習率如何隨模型寬度調整。A05 的 loss 外推則用來預估訓練結果。這次沒有對照兩種搜尋策略的總成本，也沒有證實哪組 LR 最佳。轉移後仍要檢查每個參數群組的設定、學習率排程和長跑穩定性。

**失穩位置怎麼定？** 三張 Flock 圖各自以 step 為橫軸，刻度範圍不同。每步 131,072 tokens，約 114,440 步對應 15B。取 grad norm 首次記到大於 10 的位置，兩組各為 step 118,800 和 158,500，每 100 步記錄一次。dev loss 每約 3B 評估一次，到 18B 和 21B 才看到跳升。低 LR 組最後 dev loss 2.7828，也啟用了 optimizer compilation、fused Adam 與 prefetch，無法只歸因於 LR。

**為什麼不直接加大 proxy？** 同學分享的結果提醒我們，容量和方法有可能一起影響結果。下次可以固定搜尋 GPU-hours、資料來源、最終模型和評測，分開比較 proxy 容量與搜尋方法。這仍是後續實驗想法。

**怎麼驗證重用權重能省算力？** 第 27 頁是提案，三條線示意不同學習率下的訓練進度，圓點是保存權重的時間點。下一輪調參時定期保存權重，事先訂好只用當下及之前的 loss 挑選 checkpoint 的規則。兩組使用相同架構、資料順序與新 LR 排程，都重設 optimizer，跨多個 seed 比較達到預定 validation loss 的 GPU 時數，並記錄未達標的次數。兩組共用同一輪搜尋，另列搜尋總成本，將保存、篩選和載入的額外成本算入重用方案。

### 實驗條件備查

- 第 7 頁比較 asciibase64 的兩組短跑，各有三個 LR，各搭配 WSD、cosine、linear。AdamW 用 0.0003、0.0006、0.0012，混合組的 Muon 用 0.02、0.04、0.08。粗線按第 800 步的 eval/perplexity 最低值選取。中位數取九組設定的最終值，並非重複 seed 的估計。兩組都在測試範圍的最低 LR 取得最佳值，搜尋範圍可能影響結論。相同 token 預算不代表 GPU 時數相同。
- 第 8 頁是另一輪 150M 實驗，warmup 0.1%，最後 10% 線性降 LR，圖上 LR 依序為 Muon 和 AdamW。3B 短跑用 seed 0，30B 長跑用 seed 2。
- 第 11 頁的 150M 模型各跑 5B tokens。第 13 頁是流程示意，方塊數量不代表實際樣本數。
- 第 20 頁四組實驗都用 5B tokens、seed 42。原始 DCLM 加入 PLE 前後花了 28.45 和 33.52 H200 小時，篩選後的 DCLM 則為 28.71 和 33.38 小時。
- 第 25 頁前三列取自 Dxnn1u 的 [150M](https://flock.cerulean.works/cerulean-labs/lab6-predictable-scaling/runs/2bx9exxd)、[300M](https://flock.cerulean.works/cerulean-labs/lab6-predictable-scaling/runs/bdjlt9si)、[500M](https://flock.cerulean.works/cerulean-labs/lab6-predictable-scaling/runs/mv9bpf6o) 等 run，各 6、9、4 個 run 取中位數，設定皆為 mode=default、scope=objective、fused AdamW、prefetch、只在 LR plateau 編譯 optimizer。啟動秒數從 Slurm job start 算到第一個「連續 21 個 100-step 視窗都達全程中位數 tok/s 95%」的視窗，時間取自本機 .wandb 的 _timestamp，精度為 100 step（150M 約 6 秒、500M 約 16 秒）。當時 inductor/triton cache 冷熱未記錄，不能當成乾淨 cache 的冷啟動。訓練時間為預算除以穩態 tok/s，不含 eval。500M 有兩個 run 約 27 分鐘時取消，只用其前段時間戳。被問到 max-autotune 時（未放上投影片）：晨恩的 150M 測速：default 2,561,742、max-autotune 2,601,377 tokens/s，啟動 27.2 與 305 秒；該次未隔離 cache，default 的啟動可能偏短，回本點 46.7B 只是估計。舊版 sweep150m（commit 05b3458）完全沒有 torch.compile，但程式版本不同，不拿來和這頁直接比較。

### 可追溯的結果

- 第 7 頁取自 [Flock 18 條曲線](https://flock.cerulean.works/cerulean-labs/lab5-training-llama?filters=%5B%5B%22owner%22%2C%22eq%22%2C2%5D%5D&q=os-20261008-short&view=charts&panel=eval%2Fperplexity)，每 80 步讀取一次工具提示顯示值，最後都是 104,857,600 tokens。核對 [AdamW](https://flock.cerulean.works/cerulean-labs/lab5-training-llama/runs/5c3b0a4e87d54969880f9360a0d83e34) 和 [Muon + AdamW](https://flock.cerulean.works/cerulean-labs/lab5-training-llama/runs/0785d60573f847fa99bc913a76cb15c0) 兩組最佳設定，模型為 Llama-3.2-1B，資料版本與評估索引相同，seed 42、WSD、warmup 50 步、AdamW LR 0.0003。混合組有 973,078,528 個參數用 Muon，262,735,872 個用 AdamW。
- 第 8 頁的 [3B 掃描冠軍](https://flock.cerulean.works/cerulean-labs/lab6-predictable-scaling/runs/s8nkxu2t) 和三張 Flock 原圖依序為 [15.57B 失穩](https://flock.cerulean.works/cerulean-labs/lab6-predictable-scaling/runs/9l1squnr?panel=train%2Floss)、[20.77B 失穩](https://flock.cerulean.works/cerulean-labs/lab6-predictable-scaling/runs/8w9460qn?panel=train%2Floss)、[30B 完跑](https://flock.cerulean.works/cerulean-labs/lab6-predictable-scaling/runs/oby75muf?panel=train%2Floss)。
- 第 7 頁的 [SOAP 實測](https://flock.cerulean.works/cerulean-labs/lab5-training-llama/runs/5eb795e0dfb14ab690ea86d7fa84252d?panel=eval%2Fperplexity) 是另一批固定配方。Flock 的 parallel_method.name 為 soap，optimizer_groups.implementation 也標示 SOAP。模型版本、驗證集索引和 1,000 篇驗證文件與前述兩條粗線一致。每步 131,072 tokens，圖內兩點分別為 52,428,800 和 100,007,936 tokens。暖身 170 步，原訂 7,630 步，在第 1,231 步異常中止。圖上只標示前 800 步內的兩次實測，沒有補第 800 步或納入兩組中位數。未找到同帳號的 Shampoo 實測。
- 第 9 頁對照 [300M、60B tokens](https://flock.cerulean.works/cerulean-labs/lab6-predictable-scaling/runs/bdjlt9si) 和 [500M、100B tokens](https://flock.cerulean.works/cerulean-labs/lab6-predictable-scaling/runs/mv9bpf6o) 的 LR 紀錄。兩組的 base_scale_lr 都是 0.0015，decay 比例都是 35%。300M 另有驗證 loss 更低的設定，這裡選同基準 LR 是為了看轉移規則。
- 第 11–15 頁依晟甫的手調與配方搜尋紀錄、[Notion Lab 7](https://app.notion.com/p/cerulean-dot-works/Lab-7-41baca4a7ce2807e9db7d8e4e4006d81) 和 [Flock](https://flock.cerulean.works/cerulean-labs/lab7-data-curation/runs/o887560-OC-P050-d42)。原始 Dolma 與手調版本使用 150M 模型。瀑布圖取自然比例、拉平先驗、加入 KL 正則搜尋、平衡程式語言與手調配方的 data seed 1、2、3、42 平均，採 paloma_val/macro_bpb。平衡程式語言時只利用語言名稱重採樣。四捨五入前的相鄰差值占自然比例至最終配方總差距的 74%、18%、8%。手調配方獨立比較。無 KL 正則時的預測 1.3902 出自實驗筆記，非事後實測。
- [Olmix](https://arxiv.org/abs/2602.12237) 提供方法背景。[RegMix](https://arxiv.org/abs/2407.01492) 和 [RegMix-D](https://arxiv.org/abs/2606.18663) 僅作前期閱讀。沒有將跨組不同 proxy 規模的觀察當成控制實驗。筆記記載抽樣 52 組，Flock 有 60 個 swarm 編號，未核清額外編號用途，主講不採用確切群數。
- 第 16 頁的 [自然比例](https://flock.cerulean.works/cerulean-labs/lab7-data-curation/runs/d887181) 與 [最終配方](https://flock.cerulean.works/cerulean-labs/lab7-data-curation/runs/d888285) 用 paloma/macro_bpb，固定 5,898,240,000 tokens。另見 [1B 自然比例](https://flock.cerulean.works/cerulean-labs/lab7-data-curation/runs/d887180)。
- A08 是晨恩另一輪八來源搜尋。見[抽樣與候選選擇程式](https://github.com/Aubadia/Upwash/blob/experiments/Data-Curation-Baseline-DCLM/scripts/paloma_flock_study.py#L136-L186)和[實驗設計](https://github.com/Aubadia/Upwash/blob/experiments/Data-Curation-Baseline-DCLM/experiments/paloma-mixture/README.md)。以自然配比和固定基準為先驗，各用濃度 8 和 30 抽樣，四個子群各留一組驗證。留驗 MAE 約 0.01541，低於門檻 0.02，且提案滿足 8B 資料量要求，所以保留回歸提案。其餘三組為[固定基準](https://flock.cerulean.works/cerulean-labs/lab7-data-curation/runs/paloma-flock-p00-refine-20261130)、[合格樣本第一](https://flock.cerulean.works/cerulean-labs/lab7-data-curation/runs/paloma-flock-p22-proxy-20261130)與[合格樣本第二](https://flock.cerulean.works/cerulean-labs/lab7-data-curation/runs/paloma-flock-p16-refine-20261130)。分數皆為 Paloma validation fold A。[預測推薦](https://flock.cerulean.works/cerulean-labs/lab7-data-curation/runs/paloma-flock-opt-refine-20261130) 與 [實測最佳配方](https://flock.cerulean.works/cerulean-labs/lab7-data-curation/runs/paloma-flock-p22-refine-20261130) 都跑 3B。這輪八來源實驗和前面的十二來源搜尋分開比較。
- 第 19 頁圖解依 [Qiu et al., Figure 1，G1](https://arxiv.org/pdf/2505.06708#page=2) 重繪。分數來自 [Notion Lab 8](https://app.notion.com/p/cerulean-dot-works/Lab-8-42baca4a7ce280229faee316f642918a) 的 20261207 Result。5B 基準 39.564%，elementwise 38.707%，headwise 38.605%。
- 第 20 頁依 [Notion Lab 8](https://app.notion.com/p/cerulean-dot-works/Lab-8-42baca4a7ce280229faee316f642918a)、[DCLM](https://flock.cerulean.works/cerulean-labs/lab8/runs/m86fb802ba7985ae)、[DCLM + PLE](https://flock.cerulean.works/cerulean-labs/lab8/runs/m8ea0b8518496e54)、[篩選後的 DCLM](https://flock.cerulean.works/cerulean-labs/lab8/runs/m8767bae62c663e9)、[篩選後的 DCLM + PLE](https://flock.cerulean.works/cerulean-labs/lab8/runs/m894a4cfcc3f5b78)。部分 run 需要登入。
- 第 23–24 頁取自 [Distributed Muon 測速](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/038-distributed-muon.md)，第 25 頁取自 Flock 上的 scaling runs，max-autotune 的比較取自 [150M 編譯實驗](https://github.com/Aubadia/Upwash/blob/experiment/experiments/speed150m/RESULTS.md)。回本估計未計 eval 編譯、記錄或排隊時間。

### 備用頁口說提示

按 B 後用頂端下拉選單跳到指定圖，左右鍵切換圖中步驟，Page Up / Page Down 切換備用頁。以下內文提供備答材料，不列入主講時間。

#### A01　What does each optimizer fix?

先看這四張圖。同一份梯度，為什麼有人盯著一格，有人要看整張矩陣，還有人要換一組座標？

**下一步**　先看 AdamW。框起來這一格會記兩個指數移動平均，也就是 EMA。第一個 EMA 追蹤梯度，累積動量，決定往哪走。第二個 EMA 追蹤梯度的平方，用來調整這一格走多遠。

**下一步**　退回來看第二張圖。現在把框從一格拉到整張矩陣，會看到什麼？

**下一步**　Muon 也會把最近幾步的梯度累積成動量。現在看整張動量矩陣，如果少數幾個方向特別強，更新幾乎就跟著它們走。Muon 用幾輪矩陣運算做近似正交化，把不同方向的強度拉近。

**下一步**　再看第三張圖。上面和左邊為什麼各多了一排？

**下一步**　Shampoo 會把梯度矩陣的行兩兩比較，看哪些行經常一起變。對列也做一次，然後把每一步的結果累積起來。圖上左邊和上面就代表這兩份統計。更新時，它從左右兩側調整梯度，讓變化特別大的方向走小步一點。

**下一步**　回到總覽。能不能讓 Shampoo 找出一起變的方向，再讓 Adam 決定每個方向走多遠？這就是最右邊的 SOAP。

**下一步**　先看斜斜的橢圓。沿著長軸，梯度變化很大，沿著短軸，變化很小。可是只看水平和垂直方向，兩邊看起來都在變。黑色箭頭是原來的方向。

**下一步**　第一步，SOAP 用 Shampoo 累積的行列統計，找出橢圓的長軸和短軸，再把梯度投影到這兩個方向上。

**下一步**　第二步，還記得剛才那兩個移動平均嗎？現在 Adam 在每個新方向上，分別平均梯度和梯度平方，決定各走多遠。把棕色虛線代表的兩段合起來，就是新的更新方向和步長。

**下一步**　最後，把座標軸轉回來。注意棕色箭頭沒動。我們只是換回原本的座標，這樣就能讀出每個權重各要改多少。

**下一步**　這四種方法都在決定這一步怎麼走。接下來把時間拉長，看看從第一步到最後一步，學習率應該怎麼變。

#### A02　Learning rate schedules

三條曲線起點相同，先暖身到峰值。看綠線，WSD 是 warmup、stable、decay。中間維持峰值，最後才降下來。這裡示範線性收尾。

**下一步**　藍線是 cosine decay。暖身結束後就開始降，中間降得快，接近結尾時又變平。

**下一步**　橘線是 (1−x) 的 p 次方。p 等於一就是直線。接著看我們實際跑 WSD 時遇到的問題。

#### A03　Batch size and learning rate

我們先試一種直覺做法。橫軸是 global batch size，縱軸是 learning rate。先固定中間那一欄，從低到高試 LR。假設圈起來的點在這一欄最好。圖上是示意。

**下一步**　接著固定剛選出的 LR，沿著這一排比不同 batch size。這個方法省了實驗，但其他 batch 可能需要不同的 LR。

**下一步**　固定 token 預算時，batch 越大，更新次數越少。只看剛才那一排，容易漏掉其他配對。所以我們做 grid search，讓每一欄都試完整組 LR，再用相同評測比較。

#### A04　Tuning weight decay

剛才選好了 learning rate 和 batch size。那 weight decay 要多強？可以先跑一組完全不加的當基準，再試幾個由弱到強的設定。每組的學習率排程、batch size 和 token 預算都一樣，跑到同一個 token 數，再比較驗證集的 loss。

#### A05　Loss forecast for a 750M model

這裡回到我們的 dense model。Chinchilla 把 loss 和參數量 N、資料量 D 連起來。我們自己固定每個參數約 200 tokens，得到圖上三個實測點。200 是這次實驗的選擇。

**下一步**　假設兩個冪次接近，就可以把它簡化成一條曲線。

**下一步**　外推到 750M，預測是 2.2575。三個點剛好拿來估三個參數，所以要看第四個實測點才知道預測準不準。

#### A06　Learning rate transfer

就算 loss 猜得準，也還不知道較大模型該用多少 learning rate。模型變寬或變深時，同樣大小的參數更新，對輸出的影響可能不一樣。

**下一步**　μP 會一起調整初始化、輸出和不同參數的學習率尺度。這樣小模型調出的基準值才比較有機會沿用到更寬的模型。

**下一步**　CompleteP 進一步處理深度。例如殘差分支隨深度做反比縮放，並搭配相應的參數設定。我們把 LR 從 300M 轉到 500M。這兩篇論文提供理解的方法，日誌沒有做兩者的正面比較。下一次我們會在預測值附近再試幾個 LR。


#### A07　GPU scheduling and kernel fusion

上面是注意力計算的簡圖。如果每一次都等資料搬完才開始算，中間就會留下很多空檔。

**下一步**　FlashAttention-3 會利用 Hopper 的非同步機制。矩陣單元在處理這塊資料時，就可以載入下一塊。

**下一步**　下面是 operator fusion 的例子。torch.compile 交給 TorchInductor 後，如果條件允許，就能把相鄰的 operations 合成一個 kernel，中間結果少寫回兩次顯存。這裡畫的是機制，真正省多少要量完整一步。

#### A08　Four finalists from an 8-source search

接下來換晨恩的另一輪搜尋。我們用八個資料來源，先固定一組參考比例，再用 Dirichlet 分布抽 31 組。每組用 150M 模型跑 1.5B tokens。28 組拿來擬合回歸模型，另外四組只拿來檢查預測誤差。

**下一步**　進決選的是固定基準、兩個實測表現好的配方，還有回歸模型新提出的配方。選實測前兩名時，我們排除了留驗組，也要求每個來源的資料量足夠撐到 8B tokens。回歸提案是新配方，所以沒有第一輪的分數。

**下一步**　同樣跑到 3B tokens，第一輪符合條件的實測冠軍仍然第一，BPB 是 1.22356。回歸模型推薦的配方卻排第四。如果只跑推薦的那組，我們就會錯過這個結果。

### 論文與圖解來源

投影片頁尾列出各頁的相關文獻。訓練分數和測速結果來自上方的實驗紀錄。

- [Adam](https://arxiv.org/abs/1412.6980) · Kingma & Ba, 2015
- [WSD](https://arxiv.org/abs/2404.06395) · Hu et al., 2024
- [SGDR](https://arxiv.org/abs/1608.03983) · Loshchilov & Hutter, 2017
- [AdamW](https://arxiv.org/abs/1711.05101) · Loshchilov & Hutter, 2019
- [Muon](https://arxiv.org/abs/2502.16982) · J. Liu et al., 2025
- [Shampoo](https://arxiv.org/abs/1802.09568) · Gupta et al., 2018
- [SOAP](https://arxiv.org/abs/2409.11321) · Vyas et al., 2025
- [Chinchilla](https://arxiv.org/abs/2203.15556) · Hoffmann et al., 2022
- [μTransfer](https://arxiv.org/abs/2203.03466) · Yang et al., 2022
- [CompleteP](https://proceedings.neurips.cc/paper_files/paper/2025/hash/c917d8b9e01427f3184d80ade22f4d1f-Abstract-Conference.html) · Dey et al., 2025
- [RegMix](https://arxiv.org/abs/2407.01492) · Q. Liu et al., 2025
- [RegMix-D](https://arxiv.org/abs/2606.18663) · Zhao et al., 2026
- [Olmix](https://arxiv.org/abs/2602.12237) · M. Chen et al., 2026
- [Paloma](https://arxiv.org/abs/2312.10523) · Magnusson et al., 2024
- [Dolma](https://arxiv.org/abs/2402.00159) · Soldaini et al., 2024
- [The Pile](https://arxiv.org/abs/2101.00027) · Gao et al., 2020
- [StarCoder](https://arxiv.org/abs/2305.06161) · R. Li et al., 2023
- [DCLM](https://arxiv.org/abs/2406.11794) · J. Li et al., 2024
- [FineWeb-Edu](https://arxiv.org/abs/2406.17557) · Penedo et al., 2024
- [DataDecide](https://arxiv.org/abs/2504.11393) · Magnusson et al., 2025
- [MobileMoE](https://arxiv.org/abs/2605.27358) · Y. Chen et al., 2026
- [PLE](https://arxiv.org/abs/2607.02770) · Gemma Team, 2026
- [STEM](https://arxiv.org/abs/2601.10639) · Sadhukhan et al., 2026
- [Gated Attention](https://arxiv.org/abs/2505.06708) · Qiu et al., 2025
- [OLMES](https://arxiv.org/abs/2406.08446) · Gu et al., 2024
- [MMLU](https://arxiv.org/abs/2009.03300) · Hendrycks et al., 2021
- [Switch Transformers, Fig. 2](https://arxiv.org/pdf/2101.03961#page=5) · Fedus et al., 2022
- [DeepSeekMoE, Fig. 2](https://arxiv.org/pdf/2401.06066#page=5) · Dai et al., 2024
- [DDP](https://arxiv.org/abs/2006.15704) · S. Li et al., 2020
- [GShard](https://arxiv.org/abs/2006.16668) · Lepikhin et al., 2020
- [FlashAttention-3](https://arxiv.org/abs/2407.08608) · Shah et al., 2024
- [PyTorch 2](https://doi.org/10.1145/3620665.3640366) · Ansel et al., 2024
- [PLE 圖解](https://sebastianraschka.com/llm-architecture-gallery/per-layer-embeddings/) · Sebastian Raschka, LLM Architecture Gallery
