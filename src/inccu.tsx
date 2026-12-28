// iNCCU 登入狀態與開啟服務。首頁和「iNCCU 捷徑」都會用到，所以放在最外層。
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { notify } from "@/components/ui/toast";
import { LOGIN_URL, needsLogin, PORTAL_URL, SESSION_MS, sidOf, ssoUrl, type Service } from "@/data";
import { hasInccuBrowser, isNative, onInccuSession, openExternal, openInccu } from "@/native";
import { useNow, type Settings } from "@/store";

type Update = (p: Partial<Settings> | ((s: Settings) => Partial<Settings>)) => void;

interface Inccu {
  loggedIn: boolean;
  mins: number;
  /** 開啟服務；校內服務一律經 iNCCU 免密碼直達，還登入著就直接進入，已登出才停在登入頁 */
  open: (svc: Service) => void;
  go: (svc: Service, target?: Settings["target"]) => void;
  openLogin: () => void;
  waiting: boolean;
}

const Ctx = createContext<Inccu | null>(null);
export const useInccu = () => useContext(Ctx)!;

export function InccuProvider({ s, update, children }: { s: Settings; update: Update; children: ReactNode }) {
  const now = useNow();
  const [waiting, setWaiting] = useState(false);                // 登入視窗已開，等使用者回來
  const popup = useRef<Window | null>(null);

  const left = s.loginAt + SESSION_MS - now;
  const loggedIn = left > 0;
  const mins = Math.min(SESSION_MS / 60_000, Math.max(1, Math.ceil(left / 60_000)));

  // iOS App：登入狀態由 App 內瀏覽器回報，不用猜，也不用按「我已登入」
  useEffect(() => onInccuSession((signedIn) => update({ loginAt: signedIn ? Date.now() : 0 })), [update]);

  const go = useCallback((svc: Service, target: Settings["target"] = s.target) => {
    // 校內服務一律先走免密碼直達：網頁讀不到 i.nccu 的真實登入狀態，本機計時只是估計，
    // 在別處登入、換裝置或閒置過久都會誤判。直達在 i.nccu 還登入時直接進入服務；
    // 已登出才會停在 iNCCU 登入頁，登入後再點一次即可。
    if (hasInccuBrowser) {
      const sid = sidOf(svc.url);
      if (sid) {
        update((p) => ({ usage: { ...p.usage, [svc.id]: { n: (p.usage[svc.id]?.n ?? 0) + 1, last: Date.now() } } }));
        openInccu({ url: ssoUrl(sid), title: svc.title }).catch(() => notify("無法開啟，請再試一次"));
        return;
      }
    }
    const sid = s.remind && needsLogin(svc) ? sidOf(svc.url) : null;
    const url = sid ? ssoUrl(sid) : svc.url;
    update((p) => ({
      usage: { ...p.usage, [svc.id]: { n: (p.usage[svc.id]?.n ?? 0) + 1, last: Date.now() } },
      ...(sid ? { loginAt: Date.now() } : {}),
    }));
    openExternal(url, target);
  }, [s.target, s.remind, update]);

  const openLogin = useCallback(() => {
    if (hasInccuBrowser) {
      openInccu({ url: PORTAL_URL, title: "登入 iNCCU", loginOnly: true }).catch(() => notify("無法開啟，請再試一次"));
      return;
    }
    // Android：App 內瀏覽器。登入完關掉它，回來按「我已登入」。
    if (isNative) { openExternal(LOGIN_URL); setWaiting(true); return }
    const w = 520, h = 680;
    popup.current = window.open(LOGIN_URL, "inccuLogin",
      `popup=yes,width=${w},height=${h},left=${window.screenX + (window.outerWidth - w) / 2},top=${window.screenY + 60}`);
    if (!popup.current) window.open(LOGIN_URL, "_blank"); // 擋彈出視窗時改開新分頁
    setWaiting(true);
  }, []);

  const finishLogin = () => {
    update({ loginAt: Date.now() });
    if (popup.current && !popup.current.closed) popup.current.close();
    popup.current = null;
    setWaiting(false);
    notify("已記錄登入，現在可以直接開啟校內服務");
  };

  const open = go;

  return (
    <Ctx.Provider value={{ loggedIn, mins, open, go, openLogin, waiting }}>
      {children}

      {waiting && (
        <div role="region" aria-label="完成登入" className="fixed inset-x-0 bottom-0 z-40 border-t border-rule-strong bg-background pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex max-w-[1080px] flex-wrap items-center gap-3 px-5 py-4">
            <p className="min-w-0 flex-1 basis-60 text-[15px]">{isNative ? "在 iNCCU 頁面登入後關掉它，回來按右邊的按鈕。" : "在登入視窗完成 iNCCU 登入後，按右邊的按鈕繼續。登入視窗會自動關閉。"}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" onClick={() => setWaiting(false)}>取消</Button>
              <Button variant="outline" onClick={() => (popup.current && !popup.current.closed ? popup.current.focus() : openLogin())}>回到登入視窗</Button>
              <Button onClick={finishLogin}>我已登入</Button>
            </div>
          </div>
        </div>
      )}

    </Ctx.Provider>
  );
}
