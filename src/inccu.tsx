// iNCCU 登入狀態與開啟服務。首頁和「iNCCU 捷徑」都會用到，所以放在最外層。
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { notify } from "@/components/ui/toast";
import { LOGIN_URL, loginUrl, needsLogin, SESSION_MS, sidOf, ssoUrl, type Service } from "@/data";
import { useNow, type Settings } from "@/store";

type Update = (p: Partial<Settings> | ((s: Settings) => Partial<Settings>)) => void;

interface Inccu {
  loggedIn: boolean;
  mins: number;
  /** 開啟服務；校內服務會經過 iNCCU，還記得你就直接進入，否則先到登入頁、登入後直接跳到該服務 */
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

  const go = useCallback((svc: Service, target: Settings["target"] = s.target) => {
    // 校內服務改走 iNCCU：還登入著就用免密碼直達，否則開帶 ReturnUrl 的登入頁。兩種都會重新計時。
    const sid = s.remind && needsLogin(svc) ? sidOf(svc.url) : null;
    const url = sid ? (loggedIn ? ssoUrl(sid) : loginUrl(sid)) : svc.url;
    update((p) => ({
      usage: { ...p.usage, [svc.id]: { n: (p.usage[svc.id]?.n ?? 0) + 1, last: Date.now() } },
      ...(sid ? { loginAt: Date.now() } : {}),
    }));
    window.open(url, target, target === "_blank" ? "noopener" : undefined);
  }, [s.target, s.remind, loggedIn, update]);

  const openLogin = useCallback(() => {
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
            <p className="min-w-0 flex-1 basis-60 text-[15px]">在登入視窗完成 iNCCU 登入後，按右邊的按鈕繼續。登入視窗會自動關閉。</p>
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
