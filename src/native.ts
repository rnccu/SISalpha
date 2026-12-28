// 原生 App（Capacitor）與網頁版的差異都收在這裡。
// 網頁版：window.open 開新分頁。原生版：用 App 內瀏覽器（iOS SFSafariViewController、Android Custom Tabs），
// 這兩種會記住圖書館等網站的登入狀態，下次開服務不用再輸入密碼。
// iOS 的 iNCCU 登入與校內服務另外走自己寫的 InccuBrowser（ios/App/App/InccuBrowser*.swift）：
// 全部在同一份 Cookie 的 WKWebView 裡開，也能從網址知道登入是否完成。
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Capacitor, registerPlugin, type PluginListenerHandle } from "@capacitor/core";

export const isNative = Capacitor.isNativePlatform();

/** 開啟外部網址。target 只在網頁版有意義。 */
export function openExternal(url: string, target: "_blank" | "_self" = "_blank") {
  if (isNative) { void Browser.open({ url, presentationStyle: "popover" }); return null }
  return window.open(url, target, target === "_blank" ? "noopener" : undefined);
}

interface InccuBrowserPlugin {
  open(o: { url: string; title: string; loginOnly?: boolean }): Promise<void>;
  clearSession(): Promise<void>;
  addListener(event: "session", fn: (e: { signedIn: boolean }) => void): Promise<PluginListenerHandle>;
}
const InccuBrowser = registerPlugin<InccuBrowserPlugin>("InccuBrowser");

/** 有沒有 App 內的 iNCCU 瀏覽器（目前只有 iOS） */
export const hasInccuBrowser = isNative && Capacitor.isPluginAvailable("InccuBrowser");

/** 在 App 內開 iNCCU；url 必須是 i.nccu.edu.tw。loginOnly：登入完成就自動關閉 */
export const openInccu = (o: { url: string; title: string; loginOnly?: boolean }) => InccuBrowser.open(o);

/** iNCCU 的實際登入狀態改變時呼叫 */
export function onInccuSession(fn: (signedIn: boolean) => void) {
  if (!hasInccuBrowser) return () => {};
  const h = InccuBrowser.addListener("session", (e) => fn(e.signedIn));
  return () => { void h.then((x) => x.remove()) };
}

/** 登出 App 時一併清掉 iNCCU 的登入狀態，避免下一位使用者直接進入校內服務 */
export function clearInccuSession() {
  if (hasInccuBrowser) void InccuBrowser.clearSession();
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
