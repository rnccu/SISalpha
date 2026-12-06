// 部署前要填的設定。
// GOOGLE_CLIENT_ID：在 Google Cloud Console 建立「網頁應用程式」OAuth 用戶端，
// 「已授權的 JavaScript 來源」加上網站網址（例：https://<帳號>.github.io）。
// 也可以在建置時用環境變數 VITE_GOOGLE_CLIENT_ID 帶入。
// 留空時登入頁會出現「示範模式」，方便預覽版面；正式上線一定要填。
export const GOOGLE_CLIENT_ID: string =
  import.meta.env.VITE_GOOGLE_CLIENT_ID || "534714397900-c6m7dtanorus7706gqnbp65928ip4vp0.apps.googleusercontent.com";

/** 學校給學生的 Google 帳號網域：學號@g.nccu.edu.tw（https://en.g.nccu.edu.tw/accounts） */
export const SCHOOL_DOMAIN = "g.nccu.edu.tw";

/** 帳號 @ 前面是學號時才發會員 QR code。政大學號目前是 9 碼數字，保留 8–10 碼的彈性 */
export const STUDENT_ID = /^\d{8,10}$/;

export const APP_NAME = "政在行動";
