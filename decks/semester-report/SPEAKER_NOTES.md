# Semester Report

晨恩 & 晟甫 · 15 分鐘報告＋5 分鐘問答

25 頁主講，目標 13:25，保留 95 秒。下方是中文口說稿。「推進」表示在同一頁按一次 →。每段講完再按 → 換頁。Page Down 跳過當頁剩下的動畫。第 25 頁出現 Q&A 就停下來，問答時按 O 選備頁。F 全螢幕。

## 01　00:00–00:10　Semester Report

這學期我們從自己寫 training loop，到用八張 H200 訓練 MobileMoE-S。

## 02　00:10–00:12　Training Efficiency

先談訓練效率。

## 03　00:12–00:16　How to train a good model in fewer steps?

怎麼用更少的步數，把模型訓練到同樣好的程度？

## 04　00:16–00:28　One training step

從 dataset 抽一批 tokens，算出 loss，反向傳播得到梯度，再更新權重。這樣就是一步。總時間取決於步數和每步耗時。

## 05　00:28–00:40　Five ways to improve training efficiency

第一章看更新方向，第二章把調參和跨規模轉移放在一起。接著看資料和架構，最後看怎麼縮短每一步的時間。

## 06　00:40–00:50　Optimizer Design

先挑一個權重矩陣。拿到同一份梯度，為什麼不同 optimizer 會走向不同方向？

## 07　00:50–01:40　Weight updates

看左邊矩陣框起來的這一格。AdamW 會追蹤它的梯度平均和平方平均，再決定這一格走多遠。圖下方只畫自適應的部分，weight decay 是分開做的。

**推進**　Muon 會把動量當成整個矩陣處理。把它想成奇異值分解，保留左右方向，把非零奇異值往接近一致的尺度調整。實作上用 Newton–Schulz 近似，不用每次真的算 SVD。

**推進**　Shampoo 則分別累積 row 和 column 的二階統計，從左右兩邊調整梯度。我們從這裡學到，optimizer 能利用多少參數之間的關係，跟它怎麼表示梯度有關。

## 08　01:40–02:35　Adam + Shampoo = SOAP

兩個想法可以一起用。假設梯度主要沿著圖裡斜斜的方向變化，在原本的水平和垂直座標裡，兩個分量會一起變。Shampoo 累積的統計量可以幫我們找到新的座標軸。

**推進**　看中間，座標轉到這組特徵向量上。Adam 現在對新座標逐元素調整。棕色箭頭和原本的黑箭頭方向就有了差異。

**推進**　再轉回權重原本的座標。這就是我們說 Adam 加 Shampoo 的意思。這張圖講的是更新機制，接下來看我們如何一起挑選 batch size 和 learning rate。

## 09　02:35–02:45　HP Tuning & Transfer

固定 token 預算時，batch 越大，更新次數越少。該怎麼選 learning rate？模型放大後還能沿用嗎？

## 10　02:45–03:40　Batch size and learning rate

先固定訓練資料、序列長度和 token 預算。橫軸是 global batch size，縱軸是 learning rate。每個點代表一組候選設定。先看同一排，batch 越大，一步看到的資料越多，整段訓練能做的更新就越少。

**推進**　如果只試這一排，某個 batch 表現不好，可能只是 learning rate 不適合它。所以在每個 batch size 下，我們都試同一系列的 learning rates，讓每一欄都有機會找到適合自己的更新幅度。

**推進**　最後用相同評測比較每一對設定。換到更大的模型，我們想知道兩件事，loss 大概會落在哪裡，以及小模型調好的 learning rate 還能不能用。

## 11　03:40–04:20　Loss forecast for a 750M model

這裡回到我們的 dense model。Chinchilla 把 loss 和參數量 N、資料量 D 連起來。我們自己固定每個參數約 200 tokens，得到圖上三個實測點。200 是這次實驗的選擇。

**推進**　假設兩個冪次接近，就可以把它簡化成一條曲線。

**推進**　外推到 750M，預測是 2.2575。三個點剛好拿來估三個參數，所以要看第四個實測點才知道預測準不準。

## 12　04:20–05:15　Learning rate transfer

就算 loss 猜得準，也還不知道較大模型該用多少 learning rate。模型變寬或變深時，同樣大小的參數更新，對輸出的影響可能不一樣。

**推進**　μP 會一起調整初始化、輸出和不同參數的學習率尺度。這樣小模型調出的基準值才比較有機會沿用到更寬的模型。

**推進**　CompleteP 進一步處理深度。例如殘差分支隨深度做反比縮放，並搭配相應的參數設定。我們把 LR 從 300M 轉到 500M。這兩篇論文提供理解的方法，日誌沒有做兩者的正面比較。下一次我們會在預測值附近再試幾個 LR。

## 13　05:15–05:25　Data

現在模型大小和資料量都定了。五十億個位置，究竟該留給哪些資料？

## 14　05:25–06:30　Data mixture strategies

圖上用網頁、書籍和程式碼示意來源比例，色塊寬度只用來解釋方法。RegMix 先用不同配方訓練小模型，收集訓練結束時的 loss。接著用回歸模型預測沒試過的比例會得到什麼 loss，選出一個配方給大模型全程使用。

**推進**　RegMix-D 把過程中的 loss 曲線也用上。這裡畫離線版本，先預測各階段的配方，排好訓練時程。同一批來源，前期和後期的比例可以不同。

**推進**　Olmix 處理的是開發途中來源改變。例如新增程式碼，可以沿用原有來源彼此的相對比例，再決定新來源與舊組合如何分配。這樣能縮小重新搜尋的範圍。

## 15　06:30–07:35　Faster data selection with DataDecide

我們想省下的是試配方的成本。DataDecide 已經用不同資料配方訓練好一批模型，也公開了 checkpoint。我們直接拿來評測，省去為每個候選重新預訓練的工作。

**推進**　拿到 checkpoint 後，我們用 qa_rc、basic_skills 和 MMLU 重新評估，依照三項平均分數排序。這樣篩選的標準就對應我們在意的任務。

**推進**　只有入選的配方才多看其他 seeds。如果換一個 seed 排名就改變，我們會保留一群有潛力的候選，避免只憑一次結果下結論。

**推進**　最後用選出的配方訓練目標模型。這個流程省在前面的搜尋，換模型後的實際效果還是要獨立驗證。

## 16　07:35–07:45　Architecture

資料決定模型讀到哪些 token。架構則決定一個 token 能使用哪些參數。

## 17　07:45–08:30　Dense models vs. mixture of experts

看同一層的兩種設計。左邊是 dense model，每個 token 都通過同一個前饋網路。右邊把這個位置換成一組專家，router 依 token 的 hidden state 挑選要執行的專家。示意圖為了好讀，每次只選一個。

**推進**　換成 token B，左邊還是同一套參數，右邊這次選到另一個專家。這樣就能增加模型總容量，同時只啟用部分參數。實際的路由也可以同時選多個專家。

## 18　08:30–09:20　Shared experts in DeepSeekMoE

如果不同專家都要學到一些共同知識，能不能留一條每個 token 都會走的路？DeepSeekMoE 提出 shared expert isolation。左側的 shared expert 固定啟用，右側的 routed experts 由 router 選擇。

**推進**　兩邊的輸出會相加。比較兩列，左邊仍然啟用，右邊選到不同專家。設計目的是讓共通知識有固定的學習路徑，減少不同專家重複學習的需求。下一頁換個方向，看看怎麼讓每一層都拿到該 token 的專屬資訊。

## 19　09:20–10:10　Per-layer embeddings (PLE)

一般 token embedding 在輸入端進模型。Per-layer embeddings 讓 token ID 查到的資訊和 embedding 的投影合在一起，再切出給不同層的向量。

**推進**　同一個 token 到第二層，就拿另一段向量。當前 hidden state 透過 gate 決定要用多少，投影和正規化後再加回 residual。用 DCLM，加入 PLE 後從 39.564% 到 39.814%。

**推進**　換成篩選後的資料，加入 PLE 後從 42.3023% 到 42.8345%。兩次都往上，但幅度不同。這是我們想再用多個 seeds 確認的現象。

## 20　10:10–10:20　Acceleration

剛才談了每個 token 需要啟用哪些參數。把這些參數分散到多張 GPU 後，資料要怎麼送？

## 21　10:20–11:05　Data and expert parallelism

先看 data parallelism。每張卡都有模型副本，處理不同批次的資料，用 all-reduce 同步梯度，讓副本做一致的更新。

**推進**　換到 expert parallelism，專家分散在不同卡。看 GPU 0 的四個 token，各自要送到不同專家。顏色對應目的地，其中一個留在本機。

**推進**　沿著下方路徑，四個結果都會回到 GPU 0，按原本的 token 順序排好。很多 token 一起派送、回傳，就形成兩次 all-to-all 通訊。

## 22　11:05–11:50　GPU scheduling and kernel fusion

上面是注意力計算的簡圖。如果每一次都等資料搬完才開始算，中間就會留下很多空檔。

**推進**　FlashAttention-3 會利用 Hopper 的非同步機制。矩陣單元在處理這塊資料時，就可以載入下一塊。

**推進**　下面是 operator fusion 的例子。torch.compile 交給 TorchInductor 後，如果條件允許，就能把相鄰的 operations 合成一個 kernel，中間結果少寫回兩次顯存。這裡畫的是機制，真正省多少要量完整一步。

## 23　11:50–12:45　Distributed Muon

回到第一章。Muon 正交化需要矩陣內不同列的資訊。如果同步完梯度，每張卡都再做一次相同的 Newton–Schulz，就浪費了計算。

**推進**　我們保留完整矩陣，指定一個 rank 負責正交化，再把更新廣播回去。Dense Muon 從 47.3 降到 17.6 毫秒。

**推進**　相同形狀的 expert 矩陣也可以分組批次處理，93.5 降到 31.1 毫秒。用八張 H200 和隨機 tokens，batch 128 的完整一步從 664.9 降到 569.1 毫秒，縮短 14.4%。這是獨立的速度測試。

## 24　12:45–13:20　MobileMoE-S at 5B tokens

回到開頭。如果重跑同樣的五十億 tokens，我們會先確認自己要優化的評測。這是調過學習率和 batch 的基準，39.564%。

**推進**　先篩資料，這一組比較的改善最大，增加 2.738 個百分點。

**推進**　再加 PLE，多了 0.532 個百分點，最後到 42.8345%。這學期最重要的收穫，是學會判斷哪些結果值得帶到下一次實驗。資料先用小成本縮小範圍，換規模或 optimizer 時重查 LR，加速則量整步時間。

## 25　13:20–13:25　Q&A

謝謝老師，歡迎提問。

---

## Q&A　備頁與原始證據

**A　調參是否公平？** 同一資料流、seed 42、5B targets。1.4× 相較 1.5× 高 0.428 pp。沒有獨立選擇集或重複 seed 的證據，不能把搜尋最高值當成普遍最優。不同 optimizer 的比較應分別調參，對齊搜尋算力與評測。

**B　為什麼不直接用公開排名？** Falcon+CC QC Orig 10% 在 OLMES 第一，QA-only 第二，在我們的評測排第六。三項等權平均讓 basic_skills 與 MMLU 合計占三分之二。日誌只把目標訓練配方稱為最佳 DataDecide 配方，未在該表逐字指定版本。

**C　資料與 PLE 有協同效果嗎？** 兩組增益相差約 0.282 pp。選定配方下，qa_rc 為 44.7821 → 44.7671、basic_skills 為 50.1388 → 51.7398、MMLU 為 31.9860 → 31.9968。主要變動來自 basic_skills。要主張存在交互作用，還要配對多個訓練 seeds。百分比保留日誌精度，百分點差值四捨五入到小數第三位。

**D　14.4% 和 17% 都對嗎？** 前者是耗時下降 1 − 569.1 / 664.9，後者是吞吐率上升 461 / 394 − 1。8 × H200 隨機 tokens，10 個計時步驟，跨 rank 取最大值。batch 32 時完整 step 下降 33.4%，吞吐率約增 50%。

**預測準嗎？** 我們用來擬合的三點為 149.825280M / 30B、298.273792M / 60B、498.731520M / 100B。用 2.05655268 + 0.72554732 × (N / 149.825280)^(−0.79725338)，N 單位為百萬參數。750M 是名義預測點，設定表的模型為 745.75M，未見最後實測 loss。

**時間不夠時**　到 05:15 應進入 Data，10:10 進入 Acceleration。若落後半分鐘，第 14 頁只講三種方法的差別，第 22 頁直接點到融合後的圖，保留第 23、24 頁的完整數據。

### 可追溯的結果

- [實驗記錄，11 月 14–17 日](https://app.notion.com/p/cerulean-dot-works/Lab-6-40daca4a7ce280228d02cdf85288d3dd) 與 [750M forecast](https://app.notion.com/p/cerulean-dot-works/Forecasting-for-the-750M-run-41baca4a7ce280d3a5d9e35ce3cc30fc) 對應第 11、12、22 頁。
- [實驗記錄，11 月 19–24 日](https://app.notion.com/p/cerulean-dot-works/Lab-7-41baca4a7ce2807e9db7d8e4e4006d81) 對應第 14 頁。三個方法的成本問題是我們的討論角度。
- [實驗記錄，12 月 5–8 日](https://app.notion.com/p/cerulean-dot-works/Lab-8-42baca4a7ce280229faee316f642918a) 對應第 10、15、19、23、24 頁與備頁 A–C。展開 12 月 7 日兩個 Result 可看架構與配方，12 月 8 日有換資料後的實測。
- [Upwash 034](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/034-lab8-mobilemoe.md) 對應第 10 頁和備頁 A 的訓練設定。
- [Upwash 038](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/038-distributed-muon.md) 的 981167 benchmark 對應第 23 頁與備頁 D。
