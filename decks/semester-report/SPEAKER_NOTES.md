# Semester Report

晨恩 & 晟甫 · 15 分鐘報告＋5 分鐘問答

28 頁主講，目標 14:40，保留 20 秒。下方是中文口說稿。「推進」表示在同一頁按一次 →。每段講完再按 → 換頁。Page Down 跳過當頁剩下的動畫。第 28 頁 Q&A 為最後一頁。F 全螢幕。

## 01　00:00–00:10　Semester Report

這學期我們從自己寫 training loop，到用八張 H200 訓練 MobileMoE-S。

## 02　00:10–00:12　Training Efficiency

先談訓練效率。

## 03　00:12–00:16　How to train a good model in fewer steps?

怎麼用更少的步數，把模型訓練到同樣好的程度？

## 04　00:16–00:28　One training step

從 dataset 抽一批 tokens，算出 loss，反向傳播得到梯度，再更新權重。這樣就是一步。總時間取決於步數和每步耗時。

## 05　00:28–00:40　Six ways to improve training efficiency

從一次更新看六個問題。先選 optimizer，再決定學習率怎麼變、超參數怎麼調。接著看資料和架構，最後看怎麼讓每一步更快。

## 06　00:40–00:50　Optimizer Design

先挑一個權重矩陣。拿到同一份梯度，為什麼不同 optimizer 會走向不同方向？

## 07　00:50–01:15　Why separate weight decay in AdamW?

假設兩個權重一樣大，我希望它們每一步都縮小相同的比例。可是把 L2 懲罰混進梯度交給 Adam，它會看各自過去的梯度來調整步長。結果連懲罰也跟著被放大或縮小。

**推進**　AdamW 把這兩件事拆開。梯度怎麼走，照樣交給 Adam。至於權重要縮小多少，就用同一個比例處理。

## 08　01:15–01:55　What does each optimizer fix?

同一張矩陣，這三個方法各自看到了什麼問題？

**推進**　先放大 AdamW。框起來這一格的梯度可能一直比旁邊大。所以 AdamW 會看每一格過去的梯度大小，分別調整步長。

**推進**　換成 Muon，框住的是整張矩陣。有時候幾個很強的方向幾乎決定了整個更新。Muon 會把動量矩陣做近似正交化，讓其他方向也有機會發揮作用。

**推進**　再看 Shampoo。很多格的梯度會一起變，分開看就漏掉了這個關係。所以它會看上面和左邊這兩排，分別記下行跟列怎麼一起變，再用這兩份資訊調整更新。

**推進**　回到這三張圖。如果把第一個方法調步長的能力，跟第三個方法找關聯的能力合起來呢？

## 09　01:55–02:50　SOAP finds better axes for Adam

看左邊這個斜斜的橢圓。假設每一步的梯度落在這個範圍裡。沿著長軸，變化很大，沿著短軸，變化很小。可是如果只看水平和垂直方向，兩邊看起來都在變。那 Adam 怎麼知道沿哪個方向該走小步一點？

**推進**　看中間。SOAP 先借用 Shampoo 收集的資訊，把座標軸轉到跟橢圓對齊。現在 Adam 能把長軸、短軸分開看，各自決定步長。棕色箭頭就是調整後的結果。

**推進**　最後把這支箭頭轉回原本的座標，就知道每個權重該怎麼改了。到這裡我們談的是一次更新。接下來把時間拉長，看看從第一步到最後一步，學習率應該怎麼變。

## 10　02:50–03:00　LR Schedulers

剛才決定了更新方向。沿著這個方向，每一步都要走一樣遠嗎？

## 11　03:00–03:50　Learning rate schedules

三條曲線起點相同，先暖身到峰值。看綠線，WSD 是 warmup、stable、decay。中間維持峰值，最後才降下來。這裡示範線性收尾。

**推進**　藍線是 cosine decay。暖身結束後就開始降，中間降得快，接近結尾時又變平。橫軸的 x 從暖身結束算起，從零走到一。

**推進**　橘線是 (1−x) 的 p 次方。p 等於一就是直線。這裡取二，過一半時只剩峰值的四分之一。圖上比較的是排程形狀。

## 12　03:50–04:00　HP Tuning & Transfer

固定 token 預算時，batch 越大，更新次數越少。該怎麼選 learning rate？模型放大後還能沿用嗎？

## 13　04:00–04:55　Batch size and learning rate

我們先試一種直覺做法。橫軸是 global batch size，縱軸是 learning rate。先固定中間那一欄，從低到高試 LR。假設圈起來的點在這一欄最好。圖上是示意。

**推進**　接著固定剛選出的 LR，沿著這一排比不同 batch size。這個方法省了實驗，但其他 batch 可能需要不同的 LR。

**推進**　固定 token 預算時，batch 越大，更新次數越少。只看剛才那一排，容易漏掉其他配對。所以我們做 grid search，讓每一欄都試完整組 LR，再用相同評測比較。

## 14　04:55–05:30　Tuning weight decay

剛才選好了 learning rate 和 batch size。那 weight decay 要多強？可以先跑一組完全不加的當基準，再試幾個由弱到強的設定。每組的學習率排程、batch size 和 token 預算都一樣，跑到同一個 token 數，再比較驗證集的 loss。

**推進**　如果後來把 cosine 換成 WSD，原本挑好的設定還能直接用嗎？AdamW 每一步把權重縮小多少也跟當下的學習率有關，所以換了排程，我會再測一次。

## 15　05:30–06:10　Loss forecast for a 750M model

這裡回到我們的 dense model。Chinchilla 把 loss 和參數量 N、資料量 D 連起來。我們自己固定每個參數約 200 tokens，得到圖上三個實測點。200 是這次實驗的選擇。

**推進**　假設兩個冪次接近，就可以把它簡化成一條曲線。

**推進**　外推到 750M，預測是 2.2575。三個點剛好拿來估三個參數，所以要看第四個實測點才知道預測準不準。

## 16　06:10–07:05　Learning rate transfer

就算 loss 猜得準，也還不知道較大模型該用多少 learning rate。模型變寬或變深時，同樣大小的參數更新，對輸出的影響可能不一樣。

**推進**　μP 會一起調整初始化、輸出和不同參數的學習率尺度。這樣小模型調出的基準值才比較有機會沿用到更寬的模型。

**推進**　CompleteP 進一步處理深度。例如殘差分支隨深度做反比縮放，並搭配相應的參數設定。我們把 LR 從 300M 轉到 500M。這兩篇論文提供理解的方法，日誌沒有做兩者的正面比較。下一次我們會在預測值附近再試幾個 LR。

## 17　07:05–07:15　Data

現在模型大小和資料量都定了。五十億個位置，究竟該留給哪些資料？

## 18　07:15–08:20　Data mixture strategies

圖上用網頁、書籍和程式碼示意來源比例，色塊寬度只用來解釋方法。RegMix 先用不同配方訓練小模型，收集訓練結束時的 loss。接著用回歸模型預測沒試過的比例會得到什麼 loss，選出一個配方給大模型全程使用。

**推進**　RegMix-D 把過程中的 loss 曲線也用上。這裡畫離線版本，先預測各階段的配方，排好訓練時程。同一批來源，前期和後期的比例可以不同。

**推進**　Olmix 處理的是開發途中來源改變。例如新增程式碼，可以沿用原有來源彼此的相對比例，再決定新來源與舊組合如何分配。這樣能縮小重新搜尋的範圍。

## 19　08:20–09:25　Faster data selection with DataDecide

我們想省下的是試配方的成本。DataDecide 已經用不同資料配方訓練好一批模型，也公開了 checkpoint。我們直接拿來評測，省去為每個候選重新預訓練的工作。

**推進**　拿到 checkpoint 後，我們用 qa_rc、basic_skills 和 MMLU 重新評估，依照三項平均分數排序。這樣篩選的標準就對應我們在意的任務。

**推進**　只有入選的配方才多看其他 seeds。如果換一個 seed 排名就改變，我們會保留一群有潛力的候選，避免只憑一次結果下結論。

**推進**　最後用選出的配方訓練目標模型。這個流程省在前面的搜尋，換模型後的實際效果還是要獨立驗證。

## 20　09:25–09:35　Architecture

資料決定模型讀到哪些 token。架構則決定一個 token 能使用哪些參數。

## 21　09:35–10:20　Dense models vs. mixture of experts

從上往下看，兩邊都是 token embedding 進到 N 層 transformer，最後才用 LM head 產生下一個 token 的分數。框內每層都先做 self-attention，差別在後半段。左邊每個 token 都用同一個 FFN。右邊由 router 選出專家。這裡簡化成 top-1，Token B 選到專家 3。為了看清楚差別，圖上省略正規化和殘差。

## 22　10:20–11:10　Shared experts in DeepSeekMoE

如果不同專家都要學到一些共同知識，能不能留一條每個 token 都會走的路？DeepSeekMoE 提出 shared expert isolation。繼續看 token B，沿用簡化的 top-1 示意。左側直接進共享專家，右側由 router 選專家 3。兩條路徑在加號處合併。

即使其他 token 選到不同的路由專家，左側仍然是同一個共享專家。設計目的是讓共通知識有固定的學習路徑，減少不同專家重複學習的需求。下一頁換個方向，看看怎麼讓每一層都拿到該 token 的專屬資訊。

## 23　11:10–12:00　Per-layer embeddings (PLE)

先看右邊，原本 token embedding 進第一層，hidden state 一層層往下傳。現在看綠線。同一個 token ID 另外查表，加上 embedding 的投影，切成每層各一份。第二層拿到的是中間那份。

**推進**　放大第二層。下面的黑線是 attention 和 FFN 算完的結果。它也控制上面的 gate，決定第二份向量的哪些資訊要留下。投影、正規化後，在加號這裡補回黑線，再送到第三層。

**推進**　最後比較加入 PLE 前後。分數是 qa_rc、basic_skills 和 MMLU 的平均。兩組配方都有提升，幅度不同，還需要更多 seeds 確認差異。

## 24　12:00–12:10　Acceleration

剛才談了每個 token 需要啟用哪些參數。把這些參數分散到多張 GPU 後，資料要怎麼送？

## 25　12:10–12:55　Data and expert parallelism

先看 data parallelism。每張卡都有模型副本，處理不同批次的資料，用 all-reduce 同步梯度，讓副本做一致的更新。

**推進**　換到 expert parallelism，專家分散在不同卡。看 GPU 0 的四個 token，各自要送到不同專家。顏色對應目的地，其中一個留在本機。

**推進**　沿著下方路徑，四個結果都會回到 GPU 0，按原本的 token 順序排好。很多 token 一起派送、回傳，就形成兩次 all-to-all 通訊。

## 26　12:55–13:40　GPU scheduling and kernel fusion

上面是注意力計算的簡圖。如果每一次都等資料搬完才開始算，中間就會留下很多空檔。

**推進**　FlashAttention-3 會利用 Hopper 的非同步機制。矩陣單元在處理這塊資料時，就可以載入下一塊。

**推進**　下面是 operator fusion 的例子。torch.compile 交給 TorchInductor 後，如果條件允許，就能把相鄰的 operations 合成一個 kernel，中間結果少寫回兩次顯存。這裡畫的是機制，真正省多少要量完整一步。

## 27　13:40–14:35　Distributed Muon

回到第一章。Muon 正交化需要矩陣內不同列的資訊。如果同步完梯度，每張卡都再做一次相同的 Newton–Schulz，就浪費了計算。

**推進**　我們保留完整矩陣，指定一個 rank 負責正交化，再把更新廣播回去。Dense Muon 從 47.3 降到 17.6 毫秒。

**推進**　相同形狀的 expert 矩陣也可以分組批次處理，93.5 降到 31.1 毫秒。用八張 H200 和隨機 tokens，batch 128 的完整一步從 664.9 降到 569.1 毫秒，縮短 14.4%。這是獨立的速度測試。

## 28　14:35–14:40　Q&A

謝謝老師，歡迎提問。

---

## Q&A　問答筆記與原始證據

**A　調參是否公平？** 同一資料流、seed 42、5B targets。1.4× 相較 1.5× 高 0.428 pp。沒有獨立選擇集或重複 seed 的證據，不能把搜尋最高值當成普遍最優。不同 optimizer 的比較應分別調參，對齊搜尋算力與評測。

**B　為什麼不直接用公開排名？** Falcon+CC QC Orig 10% 在 OLMES 第一，QA-only 第二，在我們的評測排第六。三項等權平均讓 basic_skills 與 MMLU 合計占三分之二。日誌只把目標訓練配方稱為最佳 DataDecide 配方，未在該表逐字指定版本。

**C　資料與 PLE 有協同效果嗎？** 兩組增益相差約 0.282 pp。選定配方下，qa_rc 為 44.7821 → 44.7671、basic_skills 為 50.1388 → 51.7398、MMLU 為 31.9860 → 31.9968。主要變動來自 basic_skills。要主張存在交互作用，還要配對多個訓練 seeds。百分比保留日誌精度，百分點差值四捨五入到小數第三位。

**D　14.4% 和 17% 都對嗎？** 前者是耗時下降 1 − 569.1 / 664.9，後者是吞吐率上升 461 / 394 − 1。8 × H200 隨機 tokens，10 個計時步驟，跨 rank 取最大值。batch 32 時完整 step 下降 33.4%，吞吐率約增 50%。

**預測準嗎？** 我們用來擬合的三點為 149.825280M / 30B、298.273792M / 60B、498.731520M / 100B。用 2.05655268 + 0.72554732 × (N / 149.825280)^(−0.79725338)，N 單位為百萬參數。750M 是名義預測點，設定表的模型為 745.75M，未見最後實測 loss。

**時間不夠時**　到 07:05 應進入 Data，12:00 進入 Acceleration。若落後半分鐘，第 18 頁只講三種方法的差別，第 26 頁直接點到融合後的圖，保留第 27 頁的完整數據。

### 可追溯的結果

- [實驗記錄，11 月 14–17 日](https://app.notion.com/p/cerulean-dot-works/Lab-6-40daca4a7ce280228d02cdf85288d3dd) 與 [750M forecast](https://app.notion.com/p/cerulean-dot-works/Forecasting-for-the-750M-run-41baca4a7ce280d3a5d9e35ce3cc30fc) 對應第 15、16、26 頁。
- [實驗記錄，11 月 19–24 日](https://app.notion.com/p/cerulean-dot-works/Lab-7-41baca4a7ce2807e9db7d8e4e4006d81) 對應第 18 頁。三個方法的成本問題是我們的討論角度。
- [實驗記錄，12 月 5–8 日](https://app.notion.com/p/cerulean-dot-works/Lab-8-42baca4a7ce280229faee316f642918a) 對應第 13、19、23、27 頁與問答筆記 A–C。展開 12 月 7 日兩個 Result 可看架構與配方，12 月 8 日有換資料後的實測。
- [Upwash 034](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/034-lab8-mobilemoe.md) 對應第 13 頁和問答筆記 A 的訓練設定。
- [Upwash 038](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/038-distributed-muon.md) 的 981167 benchmark 對應第 27 頁與問答筆記 D。
