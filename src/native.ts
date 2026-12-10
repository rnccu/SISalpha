// 原生 App（Capacitor）與網頁版的差異都收在這裡。
// 網頁版：window.open 開新分頁。原生版：用 App 內瀏覽器（iOS SFSafariViewController、Android Custom Tabs），
// 這兩種會記住 iNCCU、圖書館的登入狀態，下次開服務不用再輸入密碼。
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";

export const isNative = Capacitor.isNativePlatform();

/** 開啟外部網址。target 只在網頁版有意義。 */
export function openExternal(url: string, target: "_blank" | "_self" = "_blank") {
  if (isNative) { void Browser.open({ url, presentationStyle: "popover" }); return null }
  return window.open(url, target, target === "_blank" ? "noopener" : undefined);
}

/** 使用者關掉 App 內瀏覽器時呼叫（例如登入完回來） */
export function onBrowserClosed(fn: () => void) {
  if (!isNative) return () => {};
  const h = Browser.addListener("browserFinished", fn);
  return () => { void h.then((x) => x.remove()) };
}

/** Android 返回鍵：有上一頁就回上一頁，在首頁就離開 App */
export function wireBackButton() {
  if (!isNative) return;
  void App.addListener("backButton", ({ canGoBack }) => {
    if (canGoBack && location.hash && !/^#\/?(home)?$/.test(location.hash)) history.back();
    else void App.exitApp();
  });
}
