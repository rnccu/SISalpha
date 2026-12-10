import { useEffect, useRef, useState } from "react";
import { DEMO_MEMBER, loadGsi, SignInError, verifyCredential, type Member } from "@/auth";
import { Footer } from "@/components/footer";
import { SectionLabel } from "@/components/section-label";
import { Button } from "@/components/ui/button";
import { APP_NAME, GOOGLE_CLIENT_ID, SCHOOL_DOMAIN } from "@/config";
import { MODULES } from "@/modules";
import { isNative } from "@/native";

/** LINE、Instagram、Facebook 的內建瀏覽器不能用 Google 登入（Google 的政策） */
const inAppBrowser = /Line\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(navigator.userAgent);

export function SignInView({ onSignIn }: { onSignIn: (m: Member) => void }) {
  const btn = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || inAppBrowser || isNative) return;
    let alive = true;
    loadGsi().then((id) => {
      if (!alive || !btn.current) return;
      id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        hd: SCHOOL_DOMAIN, // 帳號選單只列學校帳號；真正的檢查在 verifyCredential
        use_fedcm_for_button: true,
        itp_support: true,
        callback: async ({ credential }) => {
          setBusy(true); setError("");
          try { onSignIn(await verifyCredential(credential)) }
          catch (e) { setError(e instanceof SignInError ? e.message : "登入沒有完成，請再試一次。") }
          finally { setBusy(false) }
        },
      });
      const dark = document.documentElement.classList.contains("dark");
      id.renderButton(btn.current, {
        type: "standard", theme: dark ? "filled_black" : "outline", size: "large",
        text: "signin_with", shape: "rectangular", logo_alignment: "left", locale: "zh-TW",
        width: Math.min(360, btn.current.clientWidth || 320),
      });
    }).catch(() => setError("無法連線到 Google，請檢查網路後重新整理。"));
    return () => { alive = false };
  }, [onSignIn]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-[560px] flex-col pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
      <main className="flex-1 px-5 pt-[clamp(40px,12vh,120px)]">
        <h1 className="font-serif text-[clamp(2.25rem,11vw,3rem)] font-bold leading-none text-brand-ink dark:text-foreground">{APP_NAME}</h1>
        <p className="mt-4 text-[17px]">課程、公車、地圖、圖書館與 iNCCU 校內服務，一個入口全部找得到。</p>

        <section aria-labelledby="signin" className="mt-10">
          <h2 id="signin" className="sr-only">登入</h2>
          <p className="text-[15px]">
            請用學校給的 Google 帳號登入：<span className="whitespace-nowrap font-medium">學號@{SCHOOL_DOMAIN}</span>。
            登入後會產生你的學號 QR code。
          </p>

          <div className="mt-5 grid min-h-11 gap-3">
            {inAppBrowser ? (
              <p className="border-s-2 border-brand-ink ps-3 text-[15px]">
                LINE、Instagram 等 App 裡的瀏覽器不能用 Google 登入。請點右上角選單，選「用預設瀏覽器開啟」或「在 Safari／Chrome 開啟」。
              </p>
            ) : GOOGLE_CLIENT_ID && !isNative ? (
              <div ref={btn} aria-busy={busy} className="w-full max-w-[360px]" />
            ) : (
              <div className="grid gap-3">
                <p className="border-s-2 border-brand-ink ps-3 text-[15px]">
                  {isNative
                    ? "App 原型版還沒接上原生 Google 登入（Google 不允許在 App 內嵌網頁登入）。先用示範帳號看看畫面。"
                    : <>這個版本還沒設定 Google 登入（<code className="text-[14px]">src/config.ts</code>）。可以先用示範帳號看看畫面。</>}
                </p>
                <div><Button onClick={() => onSignIn({ ...DEMO_MEMBER, signedInAt: Date.now() })}>以示範帳號進入</Button></div>
              </div>
            )}
            <p role="alert" className="min-h-5 text-[14px] text-destructive-foreground">{error}</p>
          </div>
        </section>

        <section className="mt-6">
          <SectionLabel zh="可以用來做什麼" en="What's inside" className="mx-0" />
          <ul role="list" className="mt-1">
            {MODULES.map((m) => (
              <li key={m.id} className="flex items-center gap-3 border-b border-border py-3">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-brand-ink">
                  <m.icon className="size-5" strokeWidth={1.75} />
                </span>
                <span className="grid min-w-0 gap-0.5">
                  <span className="text-[16px] font-bold">{m.title}</span>
                  <span className="text-[14px] text-muted-foreground">{m.desc}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] text-muted-foreground">
            本站只從 Google 取得你的姓名、學校信箱與大頭照，存在這台裝置上，不會上傳。各系統的密碼只在該系統的網站輸入。<a href="./privacy.html" className="ms-1 text-brand-ink underline underline-offset-4">隱私權政策</a>
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
