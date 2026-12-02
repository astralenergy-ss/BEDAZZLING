BEDAZZLING V5 — PINK RHINESTONE SCRAPBOOK

V5 的重點是外觀與響應式版面升級。V4 已測試的功能程式 js/app.js 原封不動保留，沒有重寫或修改。

開啟方式（Mac）
1. 解壓縮 BEDAZZLING_V5_Complete.zip。
2. VS Code → File → Open Folder… → 選擇 BEDAZZLING_V5。
3. Terminal 輸入：python3 -m http.server 5501
4. Chrome 開啟 http://localhost:5501

手機測試
1. Mac 與手機連上同一個 Wi-Fi。
2. 在 Terminal 按 Control + C 停止伺服器。
3. 輸入：python3 -m http.server 5501 --bind 0.0.0.0
4. 另開 Terminal 分頁，輸入：ipconfig getifaddr en0
5. 手機 Safari 輸入 http://你的IP:5501

功能保留：照片上傳、60 張水鑽貼紙、拖曳、縮放、旋轉、顏色切換、閃耀強度、Undo、Delete、JPG 匯出。
素材：黑貓、櫻桃、粉色蝴蝶結、粉色愛心與 60 張獨立透明水鑽 PNG。

重要：請用整個 BEDAZZLING_V5 資料夾開啟，勿單獨移動 index.html 或 assets。V4 請保留作為備份。
