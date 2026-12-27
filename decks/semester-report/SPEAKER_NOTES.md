# Semester Report

晨恩 & 晟甫 · 15 分鐘報告＋5 分鐘問答

26 頁主講，目標 14:20，保留 40 秒。下方是中文口說稿。「推進」表示在同一頁按一次 →。每段講完再按 → 換頁。Page Down 跳過當頁剩下的動畫。第 26 頁出現 Q&A 就停下來，問答時按 O 選備頁。F 全螢幕。

## 01　00:00–00:10　Semester Report

這學期我們從自己寫 training loop，到用八張 H200 訓練 MobileMoE-S。

## 02　00:10–00:12　Training Efficiency

先談訓練效率。

## 03　00:12–00:16　How to train a good model in fewer steps?

怎麼用更少的步數，把模型訓練到同樣好的程度？

## 04　00:16–00:28　One training step

一批 tokens 進入模型，算出 loss，反向傳播得到梯度，再更新權重。這樣就是一步。總時間取決於做幾步，以及每步花多久。

## 05　00:28–00:40　Six ways to improve training efficiency

前五章談更新方法、調參、跨規模轉移、資料和架構。我們用相同 token 預算比較品質。第六章看每一步能省多少時間。

## 06　00:40–00:50　Optimizer Design

先挑一個權重矩陣。拿到同一份梯度，為什麼不同 optimizer 會走向不同方向？

## 07　00:50–01:40　Weight updates

看左邊矩陣框起來的這一格。AdamW 會追蹤它的梯度平均和平方平均，再決定這一格走多遠。圖下方只畫自適應的部分，weight decay 是分開做的。

**推進**　Muon 會把動量當成整個矩陣處理。把它想成奇異值分解，保留左右方向，把非零奇異值往接近一致的尺度調整。實作上用 Newton–Schulz 近似，不用每次真的算 SVD。

**推進**　Shampoo 則分別累積 row 和 column 的二階統計，從左右兩邊調整梯度。我們從這裡學到，optimizer 能利用多少參數之間的關係，跟它怎麼表示梯度有關。

## 08　01:40–02:35　Adam + Shampoo = SOAP

兩個想法可以一起用。假設梯度主要沿著圖裡斜斜的方向變化，在原本的水平和垂直座標裡，兩個分量會一起變。Shampoo 累積的統計量可以幫我們找到新的座標軸。

**推進**　看中間，座標轉到這組特徵向量上。Adam 現在對新座標逐元素調整。棕色箭頭和原本的黑箭頭方向就有了差異。

**推進**　再轉回權重原本的座標。這就是我們說 Adam 加 Shampoo 的意思。這張圖講的是更新機制，接下來才是我們自己量到的結果。

## 09　02:35–02:45　HP Tuning

固定五十億個 tokens，batch 放大四倍，更新次數大約就只剩四分之一。那 learning rate 還能照抄嗎？

## 10　02:45–03:40　Batch size and learning rate

Lab 8 的分數是閱讀理解、basic skills 和 MMLU 三項等權平均。每次都從同一條 DCLM 資料流取 5B targets，每個序列長 2,048。先固定 AdamW 是 Muon 學習率的 1.5 倍，WSD 最後 40% 做衰減。

看 Muon peak LR 0.002 這列。batch 32 得 39.025%，比 128 高了 1.24 個百分點。

**推進**　把 LR 改成 0.003，反而是 batch 128 最高。它比 32 高 0.181 個百分點。

**推進**　所以我們把 LR 和 batch 一起掃。表格右下角是這十五組最高的結果，兩個值都在搜尋邊界，範圍外還可能更好。

## 11　03:40–04:25　Tuning AdamW alongside Muon

我們讓 Muon 處理矩陣，AdamW 處理共用 embedding 和 normalization 參數。固定 Muon 在 0.003 和 batch 128，先留下剛才量到的 1.5 倍那個點。

**推進**　再試 1.4 和 1.6。1.4 倍讓 AdamW 的 peak LR 變成 0.0042，平均增加 0.428 個百分點。

**推進**　最後掃 decay，40% 仍然最高。兩階段各沿用一個舊點，總共只跑了 19 次。這次改的是混用時的倍率。未來要比較不同 optimizer，我們會給各自合理的調參預算。

## 12　04:25–04:35　HP Transfer

小模型上找到的經驗，放大後還有多少能用？我們把預測 loss 和轉移 learning rate 分開看。

## 13　04:35–05:15　Loss forecast for a 750M model

這裡回到 Lab 6 的 dense model。Chinchilla 把 loss 和參數量 N、資料量 D 連起來。我們自己固定每個參數約 200 tokens，得到圖上三個實測點。200 是這次實驗的選擇。

**推進**　假設兩個冪次接近，就可以把它簡化成一條曲線。

**推進**　外推到 750M，預測是 2.2575。三個點剛好拿來估三個參數，所以要看第四個實測點才知道預測準不準。

## 14　05:15–06:10　Learning rate transfer

就算 loss 猜得準，也還不知道較大模型該用多少 learning rate。模型變寬或變深時，同樣大小的參數更新，對輸出的影響可能不一樣。

**推進**　μP 會一起調整初始化、輸出和不同參數的學習率尺度。這樣小模型調出的基準值才比較有機會沿用到更寬的模型。

**推進**　CompleteP 進一步處理深度。例如殘差分支隨深度做反比縮放，並搭配相應的參數設定。我們 Lab 6 有把 LR 從 300M 轉到 500M。這兩篇論文提供理解的方法，日誌沒有做兩者的正面比較。下一次我們會在預測值附近再試幾個 LR。

## 15　06:10–06:20　Data

現在模型大小和資料量都定了。五十億個位置，究竟該留給哪些資料？

## 16　06:20–07:25　Data mixture strategies

每個顏色是一個資料來源。RegMix 先用許多小模型測不同比例，再用回歸預測哪種固定配方比較好。假如只訓練一次目標模型，這些前置成本就很重要。

**推進**　RegMix-D 會利用小模型整段訓練的 loss 軌跡，讓資料比例隨訓練進度改變。它多了一層假設，我們需要確認小模型早期好用的配方，在大模型的相應階段也有效。

**推進**　Olmix 考慮來源會增加、移除，或拆成不同子集。它能重用一部分結果，但得判斷新增來源還需要多少測試。Lab 7 我們採用另一個起點，先用 DataDecide 公開結果挑十組，看部分 Paloma 評測，把候選縮到五組做 150M 比較。下一頁是 Lab 8 的另一輪篩選。

## 17　07:25–08:30　Screening recipes with DataDecide

Lab 8 我們用了三個評測，分別是 qa_rc、basic_skills 和 MMLU。

**推進**　我們拿現成的 25 組 checkpoint，用這三項的平均分數重新排名。這樣就不用從頭訓練 25 種候選。前五名都是做過品質篩選的 DCLM，原本 DCLM 排第十一。

**推進**　前五組各多評兩個 seeds。圖上是三個 seeds 的平均和標準差，前兩名只差 0.08 個百分點。這個結果比較能支持我們選中一群好配方，還不足以認定第一名一定最好。

**推進**　右邊才是另外訓練 MobileMoE-S 的結果。相同 5B 預算，把資料換成選出的配方，平均從 39.564% 到 42.3023%，增加 2.738 個百分點。左邊的 54 分屬於篩選用的 checkpoint，兩邊分數不能直接相減。

## 18　08:30–08:40　Architecture

資料決定模型讀到哪些 token。架構則決定一個 token 能使用哪些參數。

## 19　08:40–09:25　Expert routing in MobileMoE-S

MobileMoE-S 總參數約 1.3B，每個 token 啟用約 0.27B。看圖上這個 token，router 對 60 個 routed experts 評分，選出四個，再把結果加權加總。下方的 shared expert 每個 token 都會走。

**推進**　換成另一個 token，有些路徑換掉，有些保留。圖上的藍點代表這次啟用的 expert，路徑是示意。稀疏架構讓我們增加參數容量，同時控制單一 token 的計算量。不過還有另一種方式能讓不同 token 讀到不同資訊。

## 20　09:25–10:15　Per-layer embeddings (PLE)

一般 token embedding 在輸入端進模型。Per-layer embeddings 讓 token ID 查到的資訊和 embedding 的投影合在一起，再切出給不同層的向量。

**推進**　同一個 token 到第二層，就拿另一段向量。當前 hidden state 透過 gate 決定要用多少，再加回 residual。用 DCLM，PLE 比基準高 0.250 個百分點。

**推進**　換成篩選後的資料，增益是 0.532 個百分點。兩次都往上，但幅度不同。這是我們想再用多個 seeds 確認的現象。

## 21　10:15–11:05　Router balance and stability

Router 有兩個問題。第一是工作怎麼分。左邊固定 24 次分派，原本四個 expert 各六次。

**推進**　現在第一個拿到十五次，其他卡可能就要等它。我們的做法是看全域負載，調整各 expert 下次被選中的偏差。

第二是數值穩定。右邊是 ST-MoE 論文。它的 update clipping 雖然三次都穩定，品質卻從負 1.755 掉到負 4.206。

**推進**　router z-loss 也穩住三次，品質接近原本水準。Lab 8 用的係數是萬分之一。我們沒有單獨關掉它做消融，所以這張表只說明論文觀察到的取捨。

## 22　11:05–11:15　Acceleration

剛才看到其他卡可能在等。要讓整個 step 變快，先看 GPU 在算什麼，又在等什麼。

## 23　11:15–12:00　Data and expert parallelism

Data parallelism 是每張卡保留模型副本、處理不同資料。用 PyTorch DDP 時，反向傳播會同步梯度，讓副本做一致的更新。

**推進**　換成 expert parallelism，專家放在不同卡。現在要把 token 的 hidden state 送去對應專家。看第一張卡的四個顏色，目的地各不相同。

**推進**　算完還要把結果送回原本的卡再合併。這兩種平行可以一起使用。圖上是原理，下一頁看單卡裡還有哪些時間能省。

## 24　12:00–12:45　GPU scheduling and kernel fusion

上面是注意力計算的簡圖。如果每一次都等資料搬完才開始算，中間就會留下很多空檔。

**推進**　FlashAttention-3 會利用 Hopper 的非同步機制。矩陣單元在處理這塊資料時，就可以載入下一塊。

**推進**　下面是 operator fusion 的例子。torch.compile 交給 TorchInductor 後，如果條件允許，就能把相鄰的 operations 合成一個 kernel，中間結果少寫回兩次顯存。這裡畫的是機制，真正省多少要量完整一步。

## 25　12:45–13:40　Distributed Muon

回到第一章。Muon 正交化需要矩陣內不同列的資訊。如果同步完梯度，每張卡都再做一次相同的 Newton–Schulz，就浪費了計算。

**推進**　我們保留完整矩陣，指定一個 rank 負責正交化，再把更新廣播回去。Dense Muon 從 47.3 降到 17.6 毫秒。

**推進**　相同形狀的 expert 矩陣也可以分組批次處理，93.5 降到 31.1 毫秒。用八張 H200 和隨機 tokens，batch 128 的完整一步從 664.9 降到 569.1 毫秒，縮短 14.4%。這是獨立的速度測試。

## 26　13:40–14:20　MobileMoE-S at 5B tokens

回到開頭。如果重跑同樣的五十億 tokens，我們會先確認自己要優化的評測。這是調過學習率和 batch 的基準，39.564%。

**推進**　先篩資料，這一組比較的改善最大，增加 2.738 個百分點。

**推進**　再加 PLE，多了 0.532 個百分點，最後到 42.8345%。這學期最重要的收穫，是學會判斷哪些結果值得帶到下一次實驗。資料先用小成本縮小範圍，換規模或 optimizer 時重查 LR，加速則量整步時間。謝謝老師。

---

## Q&A　備頁與原始證據

**A　調參是否公平？** 同一資料流、seed 42、5B targets。1.4× 相較 1.5× 高 0.428 pp。沒有獨立選擇集或重複 seed 的證據，不能把搜尋最高值當成普遍最優。不同 optimizer 的比較應分別調參，對齊搜尋算力與評測。

**B　為什麼不直接用公開排名？** Falcon+CC QC Orig 10% 在 OLMES 第一，QA-only 第二，在 Lab 8 第六。Lab 8 等權平均讓 basic_skills 與 MMLU 合計占三分之二。日誌只把目標訓練配方稱為最佳 DataDecide 配方，未在該表逐字指定版本。

**C　資料與 PLE 有協同效果嗎？** 兩組增益相差約 0.282 pp。選定配方下，qa_rc 為 44.7821 → 44.7671、basic_skills 為 50.1388 → 51.7398、MMLU 為 31.9860 → 31.9968。主要變動來自 basic_skills。要主張存在交互作用，還要配對多個訓練 seeds。百分比保留日誌精度，百分點差值四捨五入到小數第三位。

**D　14.4% 和 17% 都對嗎？** 前者是耗時下降 1 − 569.1 / 664.9，後者是吞吐率上升 461 / 394 − 1。8 × H200 隨機 tokens，10 個計時步驟，跨 rank 取最大值。batch 32 時完整 step 下降 33.4%，吞吐率約增 50%。

**預測準嗎？** Lab 6 擬合三點為 149.825280M / 30B、298.273792M / 60B、498.731520M / 100B。用 2.05655268 + 0.72554732 × (N / 149.825280)^(−0.79725338)，N 單位為百萬參數。750M 是名義預測點，設定表的模型為 745.75M，未見最後實測 loss。

**時間不夠時**　到 06:10 應進入 Data，11:05 進入 Acceleration。若落後半分鐘，第 16 頁只講三種方法的差別，第 24 頁直接點到融合後的圖，保留第 25、26 頁的完整數據。

### 可追溯的結果

- [Lab 6，11 月 14–17 日](https://app.notion.com/p/cerulean-dot-works/Lab-6-40daca4a7ce280228d02cdf85288d3dd) 與 [750M forecast](https://app.notion.com/p/cerulean-dot-works/Forecasting-for-the-750M-run-41baca4a7ce280d3a5d9e35ce3cc30fc) 對應第 13、14、24 頁。
- [Lab 7，11 月 19–24 日](https://app.notion.com/p/cerulean-dot-works/Lab-7-41baca4a7ce2807e9db7d8e4e4006d81) 對應第 16 頁。三個方法的成本問題是我們的討論角度。
- [Lab 8，12 月 5–8 日](https://app.notion.com/p/cerulean-dot-works/Lab-8-42baca4a7ce280229faee316f642918a) 對應第 10、11、17、20、25、26 頁與備頁 A–C。展開 12 月 7 日兩個 Result 可看架構與配方，12 月 8 日有換資料後的實測。
- [Upwash 034](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/034-lab8-mobilemoe.md) 對應第 10、11、19、21 頁。第 21 頁右表引自 [ST-MoE 表 4](https://arxiv.org/pdf/2202.08906#page=8)，品質為英文負對數困惑度，越高越好。
- [Upwash 038](https://github.com/Aubadia/Upwash/blob/experiments/lab8-parallel/roadmap/038-distributed-muon.md) 的 981167 benchmark 對應第 25 頁與備頁 D。
