import type { CapacitorConfig } from "@capacitor/cli";

// 原生 App 原型（iOS／Android）。網頁版建置成 dist/ 後由 `npx cap sync` 複製進兩個原生專案。
const config: CapacitorConfig = {
  appId: "tw.nccusa.zhengapp",
  appName: "政在行動",
  webDir: "dist",
  backgroundColor: "#ffffff",
  ios: { contentInset: "never" },
  android: { allowMixedContent: false },
};

export default config;
