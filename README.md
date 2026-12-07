# 台灣 Q 版神明寺廟探險地圖（Taiwan Q-Version Temple GIS Map）

結合內政部全國宗教資訊系統開放資料與 18 位原創 Q 版神明插畫的互動式台灣寺廟 GIS 探險地圖！專為親子共學、國小／國中學生與台灣文史愛好者設計，支援全台 22 縣市（含澎湖、金門、連江）探索、分層縮放瀏覽、宗祠文化、農曆廟會月曆與「台灣神明護照」集章挑戰。

## ✨ 主要特色

- **18 位動態 Q 版神明與宗祠 SVG**：包含媽祖、土地公、關聖帝君、觀世音菩薩、釋迦牟尼佛、玄天上帝、中壇元帥（三太子）、保生大帝、王爺千歲、城隍爺、月下老人、文昌帝君、清水祖師、三山國王等地方守護神、神農大帝、玉皇大帝、虎爺（民間信仰）與燕尾屋脊宗祠，支援動態特效與一鍵靜態切換（遵守 `prefers-reduced-motion`）。
- **四層漸進式縮放 GIS 地圖（0.05° 空間網格索引）**：
  - **Z7–9（全台代表大廟）**：顯示全台 22 縣市旗艦代表大廟。
  - **Z10–11（縣市知名寺廟）**：解鎖各縣市指標寺廟與啟用中之宗祠。
  - **Z12–13（地方廟會與信仰中心）**：依視窗範圍動態載入廟會信仰中心（上限 150 座）。
  - **Z14+（巷弄與全部寺廟）**：解鎖視窗內全臺登記寺廟與宗祠（上限 260 座）。
- **雙受眾切換模式**：
  - `👦 國小國中探險`（預設）：顯示神明小檔案、白話寺廟故事、趣味小知識與互動問答，答對即可獲得「台灣神明護照」印章。
  - `🎓 成人文史`：自動展開歷史沿革、文化資產分級與內政部登記欄位（登記別、負責人、統一編號、資料編號、WGS84 座標）。
- **宗祠與農曆廟會月曆**：支援開關 `🏛️ 宗祠 (Ancestral)` 圖層，並可依農曆正月至臘月篩選對應慶典廟宇。
- **🏅 台灣神明護照**：使用瀏覽器原生 `<dialog>` 與 `localStorage` 記錄已收集的 18 位神明印章與 22 縣市足跡，支援一鍵飛往尚未探索的縣市（包含離島澎湖、金門、馬祖）。
- **即時整合搜尋與雙地圖風格**：搜尋框同時比對寺廟名稱、主祀神明、宗祠姓氏與 22 縣市；可切換 `🎨 Q版地圖` 故事濾鏡與 `🗺️ 標準地圖`。

## 📊 開放資料來源

本專案採用內政部全國宗教資訊系統 OpenData XML 檔案（原始檔案位於專案根目錄，唯讀保存）：

- `temple.xml`：全台登記寺廟資料（總計 12,433 筆，含有效台灣 WGS84 座標 11,929 座）。
- `Ancestral.xml`：全台登記宗祠資料（含有效台灣 WGS84 座標 57 座）。
- `Festival.xml`：全台宗教慶典與廟會活動資料（共 6,518 筆慶典紀錄，成功關聯 3,849 座寺廟）。

所有資料皆由 `scripts/build_data.py` 預先建置為輕量靜態 JSON 置於 `data/` 目錄下，前端無須任何後端伺服器即可快速載入。

## 🗂️ 專案架構

```text
temple/
├── index.html             # 主頁面（純靜態 ES Module 架構）
├── .nojekyll               # GitHub Pages 停用 Jekyll 處理
├── css/
│   ├── theme.css          # 台灣故事繪本色票、字體與 Q 版／標準地圖濾鏡
│   ├── deities.css        # Q 版地標尺寸、彩帶標籤與 SVG 動態關鍵影格
│   └── layout.css         # 全螢幕 GIS 版面、抽屜式側欄、資訊面板與護照 Dialog
├── js/
│   ├── deities.js         # 18 位 Q 版神明設定與內嵌 SVG 繪製器
│   ├── map.js             # Leaflet 地圖、0.05° 空間網格索引與分層渲染引擎
│   ├── panel.js           # 右側滑動詳細資訊面板、故事與互動小測驗
│   ├── passport.js        # 台灣神明護照 Modal（localStorage 持久化）
│   └── app.js             # 漸進式啟動、統一即時搜尋與全局狀態管理
├── data/                  # 建置後之靜態 JSON 資料
└── scripts/
    └── build_data.py      # XML 解析、神明分類正規化與 JSON 建置腳本
```

## 💻 本機預覽

由於本專案使用瀏覽器原生 ES Modules（`<script type="module">`）與 `fetch('./data/...')`，請勿直接雙擊 `index.html`（`file://` 會被瀏覽器安全性擋下）：

- **Windows 一鍵啟動**：直接雙擊專案資料夾中的 `啟動地圖預覽.bat`，即會自動啟動本機伺服器並開啟瀏覽器。
- **手動終端機啟動**：在專案資料夾中執行：

```bash
python -m http.server 8765
```

接著在瀏覽器開啟 `http://localhost:8765/` 即可體驗。

若要重新建置靜態資料：

```bash
python scripts/build_data.py
```

## 🚀 GitHub Pages 部署步驟

本專案完全採用純靜態檔案與相對路徑（`./css/...`、`./js/...`、`./data/...`），並已附上 `.nojekyll` 檔案，可直接免費部署於 GitHub Pages（包含子路徑 Repository）：

1. 在 GitHub 建立一個新的 Repository（例如 `taiwan-temple-map`）。
2. 將本專案所有檔案（包含 `index.html`、`css/`、`js/`、`data/`、`.nojekyll`）推播至 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "Deploy Taiwan Q-Version Temple GIS Map"
   git branch -M main
   git remote add origin https://github.com/<你的帳號>/<你的Repository>.git
   git push -u origin main
   ```
3. 前往 GitHub Repository 頁面，點選 **Settings** → 左側選單 **Pages**。
4. 在 **Build and deployment** 的 **Source** 選擇 **Deploy from a branch**。
5. **Branch** 選擇 `main`，資料夾選擇 `/ (root)`，點選 **Save**。
6. 等待約 1–2 分鐘後，即可透過 `https://<你的帳號>.github.io/<你的Repository>/` 正式上線分享！
