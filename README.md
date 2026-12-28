# 政在行動

網址：https://rnccu.github.io/SISalpha/

國立政治大學學生會出品。政大學生的整合入口：用學校 Google 帳號登入，一個地方找到課程查詢、校園公車、校園地圖、圖書館、iNCCU 校內服務，並產生學號 QR code。

## 功能

| 功能 | 做法 |
|---|---|
| 登入 | Google Identity Services，只收 `學號@g.nccu.edu.tw`。前端用 Google 公鑰驗章，並檢查 aud、iss、exp、hd |
| 會員 QR code | 帳號 @ 前段是 8–10 碼數字時，產生只含學號的 QR code（`uqr`，白底黑碼，深色模式也一樣） |
| iNCCU 捷徑 | 原「iNCCU 服務捷徑」整個搬進來：校內服務經 i.nccu 跳轉（NewMoltkeSSO），i.nccu 還記得你就免密碼直達；估計已登出時開帶 ReturnUrl 的登入頁，登入後直接到該服務。實測閒置 2 小時仍有效 |
| 課程查詢／校園公車／校園地圖 | 內嵌原網站（三站都沒有禁止嵌入），另有「在新分頁開啟」 |
| 圖書館 | 館藏查詢直接帶關鍵字到 Primo；借閱紀錄等連結經由圖書館 SAML 登入再跳轉，已登入時直接通過 |
| 會員管理 | 帳號資料、登出、深淺色、匯出設定、清除本機資料 |

本站沒有後端，資料只存在使用者瀏覽器（`zzxd:member`、`inccuPortal:v3`）。可加到手機主畫面（PWA）。

## Google 登入設定

- Google Cloud 專案 `nccusa-zheng-app`，OAuth 網頁用戶端「政在行動 網站」，用戶端 ID 寫在 `src/config.ts`（公開值，不是密鑰）。
- 已授權的 JavaScript 來源：`https://rnccu.github.io`、`http://localhost:5173`、`http://localhost`。換網址時要回去加。
- 同意畫面已發布為正式版（外部），只用 `openid email profile`，不需 Google 審查。上傳標誌會觸發審查，先別上傳。

## 開發

```bash
npm ci
npm run dev
npm run build   # 輸出 dist/（index.html＋manifest、sw.js、圖示）
```

推上 main 會由 `.github/workflows/deploy.yml` 部署到 GitHub Pages。設計規範見 `DESIGN.md`。

## 原生 App 原型（Capacitor）

`android/`、`ios/` 是 Capacitor 9 產生的原生專案，網頁程式碼完全共用。需要 Node 24 以上。

```sh
npm run cap:android   # 建置網頁 → 同步 → 用 Android Studio 開啟，按 Run 裝到手機或模擬器
npm run cap:ios       # 同上，用 Xcode 開啟（只能在 Mac 上）
```

- 外部網址（圖書館等，以及 Android 的 iNCCU）用系統的 App 內瀏覽器開啟（`src/native.ts`），登入狀態會保留。
- iOS 的 iNCCU 登入與校內服務改用自己的 `InccuBrowser`（`ios/App/App/InccuBrowser*.swift`）：
  - 全部共用同一份 WKWebView Cookie。先開 `NewMoltkeSSO.aspx`，未登入就停在學校的登入頁，登入後自動進入服務；學校沒有自己轉過去時，App 會重開該服務。
  - 不注入 JavaScript、不讀取也不儲存帳號密碼。主畫面只開 `https://*.nccu.edu.tw`，其他網址改用 SFSafariViewController。
  - 在會員頁登出時，會一併清掉政大網域的 Cookie。
  - 登入判斷在 `InccuLoginFlow.swift`，改完跑 `npm run test:ios-login`。Debug 版會在 Xcode 主控台印出 `[iNCCU]` 開頭的紀錄（只有路徑、Cookie 名稱與效期）。
- Google 登入在 App 裡還沒接（Google 禁止在 App 內嵌網頁登入，要改用原生 Google Sign-In 外掛），原型先用示範帳號進入。
- Android 返回鍵：回上一頁，在首頁時離開 App。
