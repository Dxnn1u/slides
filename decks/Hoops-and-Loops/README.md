# Hoops and Loops

29 頁、46 個手動狀態。MobileMoE-S 預訓練實驗：超參數、平行化、架構與資料，依主題分五節。

在專案根目錄執行 `npm run dev`，開啟 `/hoops-and-loops`。→ / Space 推進，← 返回；O 開啟章節，F 全螢幕。講者備註在 `SPEAKER_NOTES.md`。

## 結構

| 節 | 內容 | 底色照片 |
| --- | --- | --- |
| 概要 | 封面、這份紀錄回答的問題 | 雪中的狍、清晨霜林 |
| 超參數 | MobileMoE baseline、超參數 scaling law、三階段 sweep、勝出設定 | 俯瞰雪林 |
| 平行化 | Distributed Muon、Distributed Expert Muon | 雪山群 |
| 架構 | PLE、STEM、Gated Attention、5B 結果、10B 複查 | 仰望松枝 |
| 資料 | DataDecide 排名、seed、領先來源、評測差異 | 靜水與冬樹 |
| 結果 | 新資料 + PLE、結論、待解問題 | 低角度陽光的雪林 |

每一節的開頭頁是全幅照片；同一節的內容頁底下是同一張照片的霧化版本，作為該節的色調。

## 檔案

- `data.ts`：投影片上所有數字，皆抄自實驗紀錄。
- `deck.tsx`：節、頁序、步數、頁尾來源。
- `Scenes.tsx`：超參數、平行化、架構各頁與圖解。
- `DataScenes.tsx`：資料、結果、參考資料。
- `Photo.tsx`：照片、背景、封面、開頭頁、議程與結尾。
- `Primitives.tsx`：KaTeX、標題、圖解元件。
- `springs.ts`：spring 曲線。
- `motion.ts`：跨頁轉場。
- `styles.css`：字型、色調與所有動畫。

## 字型

Apple 系統字型：SF Pro Display／Text、PingFang TC、SF Mono（經 `-apple-system`、`ui-monospace`），不需下載、不會中途換字。數學式以 KaTeX 渲染。

## 動畫參考

- **Spring**：依 WWDC23〈Animate with springs〉，以「感知時長 + bounce」定義，取樣成 CSS `linear()`。
  - smooth（0.5 s、無回彈）：文字與共用元素。
  - gentle（0.9 s）：照片。
  - snappy（0.36 s、bounce 0.12）：小元件。
- **文字進場**：依 WWDC24〈Create custom visual effects with SwiftUI〉的 text transition，快速的透明度漸變加上 y 軸 spring，不加模糊。
- **圖解**：依 WWDC25〈What's new in SF Symbols 7〉的 Draw On。輪廓先描 420 ms，填色晚 110 ms，標籤在 180 ms 出現。
- **換頁**：依頁型與章節選五種轉場，同名元素（`data-morph`）在兩頁之間以 FLIP 移動。
  - flow（同節內容頁之間）：共用元素移位，其餘內容輕微上移淡出。
  - dive（開頭頁 → 內容頁）：照片放大淡出，章節標題縮成眉標。
  - surface（內容頁 → 開頭頁）：dive 的反向，照片由放大回到原位。
  - curtain（換節）：舊頁以柔邊遮罩橫向抹去，新照片橫移入場。
  - recede（封面、議程、結尾、參考資料）：舊頁縮小淡出。
- **頁內進場**：依內容選用 wipe（大標題遮罩展開）、track（開頭頁字距收攏）、scale（卡片）、from-right（列表與註解）、drop（資料點）與 count-up（重點數字）。
- 預覽與減少動態效果模式直接顯示最終狀態。

## 圖解來源

先看論文自己的圖，再以本簡報的風格重繪：

| 頁 | 參照 |
| --- | --- |
| MobileMoE | MobileMoE Figure 2 |
| Distributed Muon | Upwash `DistributedMuon` 實作（以 Moonlight Algorithm 1 為對照） |
| PLE | Raschka〈Per-Layer Embeddings〉的 Gemma 4 圖解 |
| STEM | STEM Figure 2 (a)(c) |
| Gated Attention | Gated Attention Figure 1 左圖 |

Distributed Muon 與 Distributed Expert Muon 依 Upwash 的實作與 roadmap 038 的 benchmark 繪製；尚未用於 campaign 的正式 run。

## 影像

全部來自 Unsplash（Unsplash License），`assets/` 為 2400px 版本，`assets/frost/` 是 96px 的小圖，搭配半透明遮罩作為各節底色。

| 用途 | 照片 | 攝影 |
| --- | --- | --- |
| 封面、結尾 | Roe deer in snow | Sara Habermacher |
| 概要 | Frosted pines at dawn | Atle Mo |
| 超參數 | Snow forest from above | Tomas Eidsvold |
| 平行化 | Snow-covered ranges | Jerad Hill |
| 架構 | Pines from below | Annie Spratt |
| 資料 | Still water, bare trees | Roma Kaiuk |
| 結果 | Low sun in a snow forest | green ant |
