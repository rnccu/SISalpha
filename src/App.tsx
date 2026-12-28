import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { Ctx } from "@/app-context";
import { useMember } from "@/auth";
import { Footer } from "@/components/footer";
import { SlideMark } from "@/components/ui/slide-mark";
import { Toaster } from "@/components/ui/toast";
import { APP_NAME } from "@/config";
import { InccuProvider } from "@/inccu";
import { cn } from "@/lib/utils";
import { clearInccuSession } from "@/native";
import { HOME, mod, MODULES, TAB_BAR, type Route } from "@/modules";
import { useSettings } from "@/store";
import { EmbedView } from "@/views/embed";
import { HomeView } from "@/views/home";
import { LibraryView } from "@/views/library";
import { MemberView } from "@/views/member";
import { ShortcutsView } from "@/views/shortcuts";
import { SignInView } from "@/views/sign-in";

const ROUTES: Route[] = ["home", ...MODULES.map((m) => m.id)];
const parse = (): Route => {
  const r = location.hash.replace(/^#\/?/, "") as Route;
  return ROUTES.includes(r) ? r : "home";
};

function useRoute() {
  const [route, setRoute] = useState<Route>(parse);
  useEffect(() => {
    const on = () => { setRoute(parse()); scrollTo(0, 0) };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  const navigate = useCallback((r: Route) => { location.hash = `/${r}` }, []);
  return [route, navigate] as const;
}

export default function App() {
  const [s, update, replace] = useSettings();
  const [member, setMember, clearMember] = useMember();
  const [route, navigate] = useRoute();
  const signOut = useCallback(() => {
    clearInccuSession();
    update({ loginAt: 0 });
    clearMember();
  }, [clearMember, update]);

  if (!member) return <SignInView onSignIn={(m) => { setMember(m); navigate("home") }} />;

  const current = mod(route);
  const embed = MODULES.find((m) => m.id === route && m.embed) ?? null;
  const nav = [HOME, ...MODULES];

  return (
    <MotionConfig reducedMotion="user">
    <Ctx.Provider value={{ s, update, replace, member, signOut, navigate }}>
      <InccuProvider s={s} update={update}>
        <div className={cn("mx-auto flex min-h-dvh max-w-[1080px] flex-col select-none pt-[env(safe-area-inset-top)]",
          "pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-[env(safe-area-inset-bottom)]")}>
          <header className="mx-5 pt-5">
            <div className="flex items-baseline gap-3 pb-3">
              <a href="#/home" className="whitespace-nowrap font-serif text-[clamp(1.375rem,6.4vw,1.75rem)] font-bold leading-none text-brand-ink dark:text-foreground">
                {APP_NAME}
              </a>
              <a href="#/member" className="ms-auto inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-[14px] font-medium text-muted-foreground hover:text-foreground">
                {member.picture && <img src={member.picture} alt="" referrerPolicy="no-referrer" className="size-7 rounded-full" />}
                <span className="tnum">{member.studentId ?? member.name}</span>
              </a>
            </div>
            {/* 桌機：頂部分頁列 */}
            <nav aria-label="主選單" className="-mx-1 hidden gap-1 overflow-x-auto border-b border-border [scrollbar-width:none] md:flex">
              {nav.map((m) => (
                <a key={m.id} href={`#/${m.id}`} aria-current={route === m.id ? "page" : undefined}
                  className={cn("relative inline-flex min-h-11 shrink-0 items-center whitespace-nowrap px-3 text-[15px] text-muted-foreground transition-colors hover:text-foreground",
                    route === m.id && "font-medium text-brand-ink")}>
                  {m.title}
                  {route === m.id && <SlideMark id="nav-top" />}
                </a>
              ))}
            </nav>
          </header>

          <main className={cn("flex min-h-0 flex-1 flex-col pt-4 md:pt-8", embed && "pt-2 md:pt-4")}>
            {route !== "home" && !embed && (
              <h1 className="mx-5 mb-5 font-serif text-[24px] font-bold leading-tight md:sr-only">{current.title}</h1>
            )}
            {embed && <h1 className="sr-only">{current.title}</h1>}
            {route === "home" && <HomeView />}
            {route === "inccu" && <ShortcutsView />}
            {route === "library" && <LibraryView />}
            {route === "member" && <MemberView />}
            {embed && <EmbedView key={embed.id} m={embed} />}
          </main>

          {!embed && <Footer />}

          {/* 手機：底部導覽列 */}
          <nav aria-label="主選單" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
            <ul role="list" className="mx-auto grid max-w-[560px] grid-cols-5">
              {TAB_BAR.map((id) => {
                const m = mod(id);
                const on = route === id;
                return (
                  <li key={id}>
                    <a href={`#/${id}`} aria-current={on ? "page" : undefined}
                      className={cn("relative flex min-h-16 flex-col items-center justify-center gap-1 text-[12px] text-muted-foreground transition-colors",
                        on && "font-medium text-brand-ink")}>
                      {on && <SlideMark id="nav-bottom" edge="top" />}
                      <m.icon aria-hidden className="size-6" strokeWidth={on ? 2.25 : 1.75} />
                      {m.short}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
        <Toaster />
      </InccuProvider>
    </Ctx.Provider>
    </MotionConfig>
  );
}
