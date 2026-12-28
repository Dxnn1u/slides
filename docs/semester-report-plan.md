# Semester Report

兩位教授聽眾，15 分鐘報告、5 分鐘問答。主講 27 頁、56 個狀態，14:46 結束。保留 14 秒緩衝。開場提出如何分配算力，四次決策回到第 5 頁的訓練流程。

## 放映

- [簡報原始碼](../decks/semester-report/deck.tsx) · [講稿和原始證據](../decks/semester-report/SPEAKER_NOTES.md) · [數據](../decks/semester-report/evidence.ts)
- 執行 `npm run dev`，開啟 `/semester-report?start=1`。→ 推進，O 選頁，F 全螢幕，? 查看講稿。執行 `node decks/semester-report/export.mjs` 產生 [離線版](../output/semester-report/MobileMoE.html)。網址尾端加 `#print` 可列印各頁最後狀態。
- 在 Q&A 按 B 或點選 Appendix。下拉選單直接跳圖，左右鍵依序說明，Page Up 和 Page Down 切圖，Esc 或 B 返回。A01–A06 為優化與外推，A07–A08 為資料方法，A09–A11 為架構，A12–A13 為分散與融合。原理圖不占用主講時間。

## 逐頁分鏡

| 頁 | 起點 | 秒 | 標題 | 實驗與揭示順序 |
|---|---|---:|---|---|
| 01 | 00:00 | 6 | Semester Report | 用學期經歷帶入預訓練成本 |
| 02 | 00:06 | 14 | About Us | 兩位講者各自介紹研究興趣 |
| 03 | 00:20 | 6 | Where should we spend our compute? | 提出下一筆算力怎麼花 |
| 04 | 00:26 | 8 | Training time per run | 沿用 training loop，建立步數與耗時的關係 |
| 05 | 00:34 | 8 | Four decisions in the training loop | 標出 optimizer、資料、架構與系統 |
| 06 | 00:42 | 5 | Optimization | 雪峰轉場 |
| 07 | 00:47 | 75 | AdamW, Muon + AdamW and SOAP | AdamW 最佳曲線 → 混合組最佳曲線 → 18 條曲線和兩組中位數 → SOAP 在 400、763 步的實測點 |
| 08 | 02:02 | 57 | Training stability at 30B tokens | 三張 Flock 截圖停在 15B → 展開兩次失穩與低 LR 對照 |
| 09 | 02:59 | 32 | Small-model tuning and LR scaling | 小模型搜尋 → 按寬度縮放 LR → 目標模型驗證，對照兩筆實際峰值 |
| 10 | 03:31 | 5 | Data mixture | 海浪轉場 |
| 11 | 03:36 | 39 | Manual data mixtures on Paloma (BPB ↓) | Dolma → 手調配方與程式語言收益 |
| 12 | 04:15 | 43 | Olmix search with 30M proxies | 取樣 → 訓練代理與擬合 → 求解 |
| 13 | 04:58 | 43 | Predicted vs. measured BPB | 無正則的預測 → 實測 → 加上 KL 正則，λ = 0.05 |
| 14 | 05:41 | 67 | BPB reduction by mixture change | 拉平先驗 → 最佳化配方與獨立手調基準 → 平衡 57 種語言 |
| 15 | 06:48 | 43 | 12-source mixtures at 5.90B tokens | 自然配比 BPB 減最終配比 BPB，固定同尺寸與 5.90B tokens → 1B 自然配比達標 |
| 16 | 07:31 | 52 | Four finalists from an 8-source search | 晨恩的八來源搜尋，32 組分成 28 組擬合與 4 組留驗 → 基準、實測前二與回歸提案 → 3B 排名 |
| 17 | 08:23 | 5 | Architecture | 鳥群轉場 |
| 18 | 08:28 | 52 | MobileMoE-S accuracy vs. baseline | 六個架構變體 → gate 到 10B 的結果 |
| 19 | 09:20 | 75 | Data filtering and per-layer embeddings | 先比資料 → 補上兩個 PLE 對照，個別時數見講稿 |
| 20 | 10:35 | 48 | Accuracy by task with and without PLE | 三項基線 → 只有 basic skills 大幅上升 |
| 21 | 11:23 | 5 | Systems | 快艇轉場 |
| 22 | 11:28 | 50 | Distributed Muon | 重複更新 → owner 同步 → 分組計算與整步時間 |
| 23 | 12:18 | 42 | Step time by batch size | batch 128 → batch 32，省時相近但比例不同 |
| 24 | 13:00 | 41 | Compile time vs. training time at 30B tokens | 30B 訓練時間 → 加入編譯暖機後的總時間 → 約 46.7B tokens 打平 |
| 25 | 13:41 | 35 | Sum Up | 回到第 5 頁依序聚焦四處，最後拉回全圖 |
| 26 | 14:16 | 25 | Next Step | 示意不同學習率下保存的權重 → 用驗證曲線選 checkpoint，與隨機初始化比較，尚未實測 |
| 27 | 14:41 | 5 | Q&A | 主講停止，B 鍵開啟備用圖 |

## 資料邊界

先說明每個對照固定了什麼，再指出哪些變數一起改變。講稿問答區保留 run 連結及限制。第 12 頁為流程示意。第 14 頁的份額是沿既定配方順序相減。架構比較僅單一 seed，GPU 時數只計該次訓練。系統數據分開表達十步測速與線性時間估計。

章節依序使用雪峰、海水、鳥群、快艇的照片。其餘視覺沿用 IBM Plex Sans 和 1600 × 900 的版面。封面採用 Intricate Explorer 的[布萊埃斯湖](https://unsplash.com/photos/majestic-mountains-reflected-in-a-serene-lake-at-sunrise-gjI-YoxuFys)。
