# Steering_Design_Knowledge

學生方程式賽車（Formula Student）轉向系統設計的學習導覽網站：齒輪與齒條、齒輪設計、軸、軸承、公差配合（H7/g6…）、幾何公差、鎖固、墊片與 bushing、可加工性、加工流程與機具、材料與減重，並對照 FS Rules 2027。

## 怎麼開
- **離線**：下載或 clone 後，直接雙擊 `index.html`。公式用 KaTeX（CDN），沒網路時會顯示原始 TeX，其餘功能正常。
- **線上**：見下方「開 GitHub Pages」。

## 測試（需 Node 18+，Playwright 與 Chrome 僅 smoke 需要）
```bash
npm test                  # 結構與計算函式單元測試
npm run smoke             # 以 file:// 開啟每頁，檢查互動元件
node tests/smoke.mjs --offline   # 模擬 CDN 無法連線
node tests/smoke.mjs --dark      # 深色模式
```

## 修改內容後
- 改了章節的 h2/h3 標題：執行 `node tools/build-index.cjs` 更新搜尋索引（`npm test` 會提醒）。
- 新增互動元件：在 `assets/js/widgets/` 用 `SDK.registerWidget('名稱', fn)` 註冊，計算放在 `assets/js/lib/` 並在 `tests/lib.test.js` 加測試。

## 開 GitHub Pages
免費帳號的 private repo 無法開 Pages。若要公開瀏覽：
1. Settings → General → Danger Zone → Change visibility → Public。
2. Settings → Pages → Source 選 `Deploy from a branch`，Branch 選 `main`、資料夾 `/ (root)`，Save。
3. 約 1 分鐘後網址為 `https://<帳號>.github.io/Steering_Design_Knowledge/`。

## 結構
```
index.html                 首頁與學習路線圖
chapters/NN-*.html         各章
assets/css/style.css       共用樣式（深淺色以 CSS 變數切換）
assets/js/chapters.js      章節清單（導覽與搜尋來源）
assets/js/lib/*.js         純計算函式（可用 node 測試）
assets/js/widgets/*.js     互動元件，HTML 以 data-widget="名稱" 宣告
assets/js/site.js          外框、目錄、搜尋、KaTeX、元件掛載
assets/js/search-index.js  各章小節標題索引（自動產生）
tools/build-index.cjs      重新產生搜尋索引：node tools/build-index.cjs
tools/check-links.sh       在自己電腦上檢查外部連結是否仍有效
tests/                     node:test 與 Playwright smoke
```
