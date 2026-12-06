# 政在行動

國立政治大學學生會出品。政大學生的整合入口：用學校 Google 帳號登入，一個地方找到課程查詢、校園公車、校園地圖、圖書館、iNCCU 校內服務，並產生學號 QR code。

## 功能

| 功能 | 做法 |
|---|---|
| 登入 | Google Identity Services，只收 `學號@g.nccu.edu.tw`。前端用 Google 公鑰驗章，並檢查 aud、iss、exp、hd |
| 會員 QR code | 帳號 @ 前段是 8–10 碼數字時，產生只含學號的 QR code（`uqr`，白底黑碼，深色模式也一樣） |
| iNCCU 捷徑 | 原「iNCCU 服務捷徑」整個搬進來：先經 i.nccu 登入，之後 AppTransfer 一小時內免重登 |
| 課程查詢／校園公車／校園地圖 | 內嵌原網站（三站都沒有禁止嵌入），另有「在新分頁開啟」 |
| 圖書館 | 館藏查詢直接帶關鍵字到 Primo；借閱紀錄等連結經由圖書館 SAML 登入再跳轉，已登入時直接通過 |
| 會員管理 | 帳號資料、登出、深淺色、匯出設定、清除本機資料 |

本站沒有後端，資料只存在使用者瀏覽器（`zzxd:member`、`inccuPortal:v3`）。可加到手機主畫面（PWA）。

## 上線前要做

1. 到 Google Cloud Console 建立 OAuth 用戶端（類型：網頁應用程式），「已授權的 JavaScript 來源」加上網站網址，例如 `https://<帳號>.github.io`。
2. 把用戶端 ID 填進 `src/config.ts`，或在 GitHub repo 的 Settings → Secrets and variables → Actions → Variables 新增 `VITE_GOOGLE_CLIENT_ID`。
3. OAuth 同意畫面選「外部」即可，只用到 `openid email profile`，不需要 Google 審查。

沒填用戶端 ID 時，登入頁會出現「以示範帳號進入」，只供預覽版面。

## 開發

```bash
npm ci
npm run dev
npm run build   # 輸出 dist/（index.html＋manifest、sw.js、圖示）
```

推上 main 會由 `.github/workflows/deploy.yml` 部署到 GitHub Pages。設計規範見 `DESIGN.md`。
