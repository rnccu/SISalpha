import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/App";
import { followTheme } from "@/theme";
import "@/styles.css";

// 先套用使用者存的深淺色，避免閃爍
try {
  const t = JSON.parse(localStorage.getItem("inccuPortal:v3") ?? "{}").theme;
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
} catch { /* 沒有設定時跟隨系統 */ }
followTheme();

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("./sw.js");

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
