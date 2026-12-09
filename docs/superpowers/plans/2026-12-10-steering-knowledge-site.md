# Steering_Design_Knowledge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 一個 16 頁、可離線開啟、大量互動圖的 FS 轉向設計工程知識網站。

**Architecture:** 純靜態多頁 HTML。計算邏輯放在無 DOM 的純函式模組（`assets/js/lib/*.js`，同時掛 `window.SDK` 與 `module.exports`，可用 node 測試）；互動元件放在 `assets/js/widgets/*.js`，以 `<div data-widget="名稱" data-*="參數">` 宣告，由 `site.js` 自動掛載。章節清單集中在 `assets/js/chapters.js`，導覽、上下章、搜尋都從它產生。

**Tech Stack:** HTML/CSS/原生 JS（ES2020，非 module，以 `<script>` 依序載入，確保 file:// 可用）、KaTeX 0.16（CDN，auto-render）、node:test、Playwright（全域安裝，`executablePath: /usr/bin/google-chrome`）。

**Spec:** `docs/superpowers/specs/2026-12-10-steering-knowledge-site-design.md`

## Global Constraints
- 繁體中文、台灣用語；專有名詞首次出現附英文。
- 無 build；雙擊 `index.html` 可開；本機資料一律 `.js`，不得 fetch JSON。
- 公式須有符號、單位、來源與適用條件。
- FS 規則引用標條號：T 2.8.x、T 3.4.4、T 10.1.x、T 10.2.2、T 10.2.4、T 10.2.5；T 3.4.4 只禁止異向強度積層製程。
- 不分析 TH12 或隊上實際零件。
- 每章：概念 → 名詞/公式 → 互動 → 設計檢查清單 → 常見錯誤 → FS Rules 框（若相關）→ 延伸學習（影片＋文字參考，標語言）。
- 重點章（2,4,5,6,7,8,9）≥3 個互動；其餘 ≥1。
- 響應式，手機寬 375px 不得水平捲動。

## Review Focus
1. 以 file:// 開啟（非伺服器）→ 所有互動仍可運作。由 Task 1 的 smoke 測試以 file:// 載入每頁。
2. 互動輸入邊界值（齒數 < 最少齒數、尺寸超出 ISO 286 範圍 >500 mm、0 或負值）→ 顯示警告而非 NaN/崩潰。各 lib 測試含邊界案例，smoke 測試檢查頁面不含 "NaN"。
3. KaTeX CDN 無法連線 → 公式以原始 TeX 顯示，頁面其他功能正常。smoke 測試以封鎖 CDN 的模式再跑一次。
4. 互動圖的數值與文中公式/例題一致 → 例題數值由同一 lib 函式的測試釘住。
5. 深色模式下 SVG 圖可讀 → widget 顏色一律用 CSS 變數，smoke 測試在 dark 模式截圖檢查無錯誤。

---

### Task 1: 網站骨架、導覽、測試工具
**Files:** Create `index.html`, `chapters/_template.html`, `assets/css/style.css`, `assets/js/chapters.js`, `assets/js/site.js`, `assets/js/widgets/_registry.js`, `tests/structure.test.js`, `tests/smoke.mjs`, `package.json`（只有 scripts，無 dependencies）, `README.md`
**Interfaces — Produces:**
- `window.SDK_CHAPTERS: Array<{n:number, slug:string, title:string, en:string, file:string, keywords:string[]}>`（file 例：`chapters/02-gear-basics.html`）
- `SDK.registerWidget(name: string, mount: (el: HTMLElement, opts: DOMStringMap) => void)`；`site.js` 在 DOMContentLoaded 掛載所有 `[data-widget]`，未註冊名稱時在元素內顯示錯誤字串 "widget not found: <name>"。
- `SDK.ui`: `slider(parent, {label, min, max, step, value, unit, onInput})`, `readout(parent, label) -> {set(text)}`, `svg(parent, w, h) -> SVGElement`, `warn(parent) -> {set(text|null)}`，供所有 widget 使用。
- 章節 HTML 必要區塊 class：`.concept`, `.formula`, `.checklist`, `.pitfalls`, `.further`；`.fsrule`（可選）。
- `npm test` = `node --test tests/`；`npm run smoke` = `node tests/smoke.mjs`。
- [ ] Step 1: 寫 `tests/structure.test.js`：對每個 SDK_CHAPTERS 檔案斷言存在、含五個必要 class、所有 `data-widget` 名稱在 `assets/js/widgets/` 有對應 `registerWidget` 呼叫、所有相對連結指向存在的檔案、`.further` 內至少 2 個外部連結、重點章 widget 數 ≥3、其餘 ≥1。
- [ ] Step 2: 寫 `tests/smoke.mjs`：Playwright 以 `file://` 開啟 index 與每章，斷言無 console error、每個 `[data-widget]` 有子元素且不含 "widget not found"、body 文字不含 "NaN"；參數 `--offline` 時攔截 cdn 請求；`--dark` 時設 `data-theme=dark`；寬 375 時 `scrollWidth <= 375`。
- [ ] Step 3: 實作骨架與 index（學習路線圖心智圖 widget `roadmap`），chapters.js 先列全部 16 章，尚未建立的章節由 structure 測試以 `status:'todo'` 略過。
- [ ] Step 4: `npm test && npm run smoke` 通過。
- [ ] Step 5: commit。

### Task 2: 計算函式庫（全部純函式＋測試）
**Files:** Create `assets/js/lib/{gear,fits,shaft,bearing,bolt,steer}.js`, `tests/lib.*.test.js`
**Interfaces — Produces（單位：mm、N、N·m、MPa、deg，函式名固定）：**
- gear: `involutePoint(rb, t)`, `gearGeometry({m, z, alphaDeg=20, x=0}) -> {d, db, da, df, p, pb}`, `minTeethNoUndercut(alphaDeg) -> number`, `contactRatio({m,z1,z2,alphaDeg,x1,x2}) -> number`, `rackContactRatio({m,z,alphaDeg,x})`, `lewisStress({Ft,b,m,Y}) -> MPa`, `lewisY(z) -> number`（20° 全齒深表內插）, `hertzContactStress({Ft,b,d1,u,alphaDeg,E1,E2,nu1,nu2}) -> MPa`
- fits: `itTolerance(D, grade) -> µm`, `deviation(D, code) -> {upper, lower}`（µm；code 例 `"H7"`, `"g6"`；支援 孔 E F G H JS K M N P，軸 e f g h js k m n p r s，IT5–IT11，0 < D ≤ 500），`fit(D, holeCode, shaftCode) -> {maxClearance, minClearance, type:'clearance'|'transition'|'interference'}`；超範圍丟 `RangeError`。
- shaft: `torsionStress(T, d, di=0)`, `bendingStress(M, d, di=0)`, `vonMises(sigma, tau)`, `twistAngleDeg(T, L, d, G, di=0)`, `ktShoulderBending(D, d, r)`（Peterson 近似曲線擬合，標明來源）
- bearing: `l10Revs(C, P, p=3)`, `l10Hours(C, P, rpm, p)`, `equivalentLoad({Fr, Fa, X, Y})`
- bolt: `torqueFromPreload(F, d, K=0.2)`, `preloadFromTorque(T, d, K)`, `stressArea(d, P)`, `proofLoad(d, P, grade)`（grade: "8.8"|"10.9"|"12.9"，ISO 898-1 保證應力 600/830/970 MPa，8.8 對 d≤16）, `jointLoadShare(kb, kc) -> C`
- steer: `rackTravel(m, z, wheelDeg)`, `ackermannInner(outerDeg, wheelbase, track)`, `freePlayDeg(backlashMm, pinionPitchDiam)`
- [ ] Step 1: 測試釘住值：`gearGeometry({m:2,z:20})` → d=40, db=37.588, da=44, df=35；`minTeethNoUndercut(20)` → 17.1（取整 17）；`deviation(20,'H7')`→{+21,0}；`'g6'`→{−7,−20}；`'k6'`→{+15,+2}；`'p6'`→{+35,+22}；`'h6'`→{0,−13}；`deviation(35,'H7')`→{+25,0}；`deviation(10,'H7')`→{+15,0}（10 屬 6–10 區間）；`fit(20,'H7','g6')`→ max 41, min 7, clearance；`fit(20,'H7','p6')`→ interference；`deviation(600,'H7')` throws RangeError；`torsionStress(50,20)`→31.83；`l10Revs(10,2)`→125e6；`torqueFromPreload(20000,8)`→32；`stressArea(8,1.25)`→36.6；`rackTravel(2,15,360)`→94.25；`freePlayDeg(0.1, 30)`→0.382。
- [ ] Step 2: 跑測試確認失敗。
- [ ] Step 3: 實作。ISO 286 的 IT 值與基本偏差用標準表格（非公式近似），D 區間邊界以「上界含」處理。
- [ ] Step 4: `npm test` 通過。
- [ ] Step 5: commit。

### Task 3–12: 章節（每個 Task 同樣步驟）
每個章節 Task 的步驟：
- [ ] Step 1: 在 chapters.js 把該章 status 改為 ready（structure 測試隨即對它生效並失敗）。
- [ ] Step 2: 用 WebSearch 查證並挑選影片與參考連結（每章 ≥2 影片、≥2 文字參考；以 curl -I 確認 200/3xx）。
- [ ] Step 3: 撰寫章節 HTML 與該章 widgets（widget 只呼叫 Task 2 的 lib 函式計算）。
- [ ] Step 4: `npm test && npm run smoke && node tests/smoke.mjs --offline && node tests/smoke.mjs --dark` 通過。
- [ ] Step 5: commit `feat(chNN): ...`。

| Task | 章 | 必要 widgets（名稱） |
|---|---|---|
| 3 | 01 轉向總覽＋FS Rules | `steeringChain`（方向盤→齒條→車輪連動動畫）、`ackermann` |
| 4 | 02 齒輪基礎與名詞 | `involuteDraw`、`gearMesh`（m/z/α/x 可調，顯示節圓、基圓、作用線、接觸比、根切警告）、`backlashPlay`（背隙→方向盤自由間隙，對照 7°） |
| 5 | 03 齒輪種類與嚙合（含上座/下座型式比較與減背隙方法） | `gearTypes`（正/螺旋/傘/蝸桿/齒條 2.5D 旋轉切換）、`rackPinion` |
| 6 | 04 齒輪設計（含完整選型例題） | `lewisCalc`、`hertzCalc`、`moduleSelector`（負載→所需模數/齒寬） |
| 7 | 05 軸設計 | `shaftLoads`（拖動負載看 V/M/T 圖）、`ktCurve`、`twistCalc` |
| 8 | 06 軸承 | `bearingTypes`（受力方向示意）、`dbdfArrange`、`l10Calc` |
| 9 | 07 公差與配合 | `fitVisualizer`、`itGradeChart`、`bearingFitGuide`（旋轉/靜止負載→建議配合） |
| 10 | 08 幾何公差＋表面粗糙度 | `gdtZones`（真圓度/圓柱度/垂直度/平行度/位置度/同軸度/跳動切換）、`runoutDial`（量表動畫）、`roughnessProfile` |
| 11 | 09 鎖固與螺紋＋10 墊片/Bushing/定位件 | `boltTorque`、`jointDiagram`、`threadAnatomy`；第 10 章 `bushingFit` |
| 12 | 11 DFM、12 加工流程與機具、13 材料與減重、14 量測驗證、15 索引速查、00 首頁完成 | `toolRadius`、`chamferUse`、`processAnim`（車/銑/鑽/滾齒）、`materialChart`（比強度散佈）、`freePlayTest`；15 章用 `glossarySearch` |

### Task 13: 收尾
- [ ] 全站搜尋（`site.js` 依 chapters.js 的 keywords 與各章 h2/h3 建索引，產生 `assets/js/search-index.js` 由 `tools/build-index.mjs` 產生並 commit）。
- [ ] README：離線開啟、`npm test`/`smoke`、改 public 開 Pages 步驟。
- [ ] 全部測試＋三種 smoke 通過；推上 GitHub（repo 接上後）。
