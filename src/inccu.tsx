// iNCCU 登入狀態與開啟服務。首頁和「iNCCU 捷徑」都會用到，所以放在最外層。
import { LogIn } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { notify } from "@/components/ui/toast";
import { LOGIN_URL, needsLogin, SESSION_MS, type Service } from "@/data";
import { useNow, type Settings } from "@/store";

type Update = (p: Partial<Settings> | ((s: Settings) => Partial<Settings>)) => void;

interface Inccu {
  loggedIn: boolean;
  mins: number;
  /** 開啟服務；需要登入而尚未登入時先提醒 */
  open: (svc: Service) => void;
  /** 直接開啟，不檢查登入 */
  go: (svc: Service, target?: Settings["target"]) => void;
  openLogin: (svc: Service | null) => void;
  waiting: boolean;
}

const Ctx = createContext<Inccu | null>(null);
export const useInccu = () => useContext(Ctx)!;

export function InccuProvider({ s, update, children }: { s: Settings; update: Update; children: ReactNode }) {
  const now = useNow();
  const [ask, setAsk] = useState<Service | null>(null);        // 登入提醒對話框
  const [pending, setPending] = useState<Service | null>(null); // 登入後要開的服務
  const [waiting, setWaiting] = useState(false);                // 登入視窗已開，等使用者回來
  const popup = useRef<Window | null>(null);

  const left = s.loginAt + SESSION_MS - now;
  const loggedIn = left > 0;
  const mins = Math.min(60, Math.max(1, Math.ceil(left / 60_000)));

  const go = useCallback((svc: Service, target: Settings["target"] = s.target) => {
    update((p) => ({ usage: { ...p.usage, [svc.id]: { n: (p.usage[svc.id]?.n ?? 0) + 1, last: Date.now() } } }));
    window.open(svc.url, target, target === "_blank" ? "noopener" : undefined);
  }, [s.target, update]);

  const openLogin = useCallback((svc: Service | null) => {
    setAsk(null);
    setPending(svc);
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
    if (pending) { go(pending); setPending(null); }
    else notify("已記錄登入，一小時內可以直接開啟校內服務");
  };

  const open = useCallback((svc: Service) => {
    if (!needsLogin(svc) || !s.remind || loggedIn) return go(svc);
    setAsk(svc);
  }, [go, loggedIn, s.remind]);

  return (
    <Ctx.Provider value={{ loggedIn, mins, open, go, openLogin, waiting }}>
      {children}

      {waiting && (
        <div role="region" aria-label="完成登入" className="fixed inset-x-0 bottom-0 z-40 border-t border-rule-strong bg-background pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex max-w-[1080px] flex-wrap items-center gap-3 px-5 py-4">
            <p className="min-w-0 flex-1 basis-60 text-[15px]">在登入視窗完成 iNCCU 登入後，按右邊的按鈕繼續。登入視窗會自動關閉。</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" onClick={() => { setWaiting(false); setPending(null); }}>取消</Button>
              <Button variant="outline" onClick={() => (popup.current && !popup.current.closed ? popup.current.focus() : openLogin(pending))}>回到登入視窗</Button>
              <Button onClick={finishLogin}>{pending ? `我已登入，開啟${pending.title}` : "我已登入"}</Button>
            </div>
          </div>
        </div>
      )}

      <Dialog open={!!ask} onOpenChange={(o) => !o && setAsk(null)} title="先登入 iNCCU"
        description={ask && <>「{ask.title}」需要 iNCCU 的登入狀態。登入會在新視窗進行，完成後回到這頁按「我已登入」，就會直接開啟。</>}
        footer={<>
          <Button variant="outline" onClick={() => { if (ask) { update({ loginAt: Date.now() }); go(ask); } setAsk(null); }}>我登入過了，直接開啟</Button>
          <Button onClick={() => openLogin(ask)}><LogIn aria-hidden />登入 iNCCU</Button>
        </>} />
    </Ctx.Provider>
  );
}
