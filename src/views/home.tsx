// 首頁：動態磚。每個功能一塊磚，正面是名稱，背面是「現在」的狀態，每隔幾秒自己翻面。
// 草稿：/mnt/project-files/zheng-app/layouts/v2/2-live-tiles.html。只放真的有的資料，不放範例數字。
import { Pause, Play, Plus, QrCode as QrIcon } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { useApp } from "@/app-context";
import { QrCode } from "@/components/qr-code";
import { ICONS, SERVICES, type Service } from "@/data";
import { useInccu } from "@/inccu";
import { cn } from "@/lib/utils";
import { mod, type Route } from "@/modules";
import { hasInccuBrowser } from "@/native";
import { LiveClock } from "@/views/member";
import { topServices } from "@/views/shortcuts";

type Size = "s11" | "s21" | "s22" | "s42";

interface TileProps {
  size: Size;
  color?: string;
  /** 進場順序，決定翻入的延遲 */
  i: number;
  /** 第一次翻面的延遲（秒），錯開每塊磚 */
  d?: number;
  name: string;
  badge?: ReactNode;
  label?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
  art?: ReactNode;
  children: ReactNode;
}

function Tile({ size, color, i, d, name, badge, label, href, onClick, className, art, children }: TileProps) {
  const faces = Array.isArray(children) ? children.filter(Boolean) : [children];
  const style = { "--c": color, "--i": i, "--d": `${d ?? 0}s` } as CSSProperties;
  const body = (<>
    {art}
    <div className="tile-faces">{faces.map((f, k) => <div key={k} className="tile-face">{f}</div>)}</div>
    <span className="tile-name">{name}{badge && <span className="tile-badge">{badge}</span>}</span>
  </>);
  const cls = cn("tile", size, faces.length > 1 && "live", className);
  return href
    ? <a href={href} className={cls} style={style} aria-label={label}>{body}</a>
    : <button type="button" onClick={onClick} className={cls} style={style} aria-label={label}>{body}</button>;
}

const MapArt = () => (
  <svg className="tile-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
    <path d="M-5 70 Q30 55 50 62 T105 40M20 -5 Q28 40 40 105M60 -5 Q70 30 62 105" fill="none" stroke="#fff" strokeWidth="1.2" />
    <circle cx="44" cy="60" r="3.2" fill="#fff" />
  </svg>
);

function ModuleIcon({ id }: { id: Route }) {
  const M = mod(id).icon;
  return <M aria-hidden className="size-7" strokeWidth={1.6} />;
}

function greeting(h = new Date().getHours()) {
  return h < 5 ? "夜深了" : h < 11 ? "早安" : h < 14 ? "午安" : h < 18 ? "下午好" : "晚安";
}

export function HomeView() {
  const { s, member, navigate } = useApp();
  const { loggedIn, mins, open, openLogin } = useInccu();
  const [paused, setPaused] = useState(false);

  // 釘選：先放收藏，不夠再用常用的補到 7 個
  const all = [...SERVICES, ...s.custom];
  const favs = s.favs.map((id) => all.find((x) => x.id === id)).filter((x): x is Service => !!x);
  const pinned = [...favs, ...topServices(s, 7).filter((x) => !s.favs.includes(x.id))].slice(0, 7);
  const today = new Date().toLocaleDateString("zh-TW", { month: "numeric", day: "numeric", weekday: "short" });
  // 三個字的中文姓名只叫名字（陳品妤 → 品妤），其他照原樣
  const first = /^\p{Script=Han}{3}$/u.test(member.name) ? member.name.slice(1) : member.name.split(/\s+/)[0];

  return (
    <div className={cn("tiles mx-5", paused && "paused")}>
      <div className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-3">
        <h2 className="min-w-0 flex-1 text-[clamp(2rem,1.2rem+3.6vw,3.25rem)] font-normal leading-tight">
          <small className="mb-1 block text-[14px] font-medium tracking-[.12em] text-muted-foreground tnum">{today}</small>
          {greeting()}，{first}
        </h2>
        <button type="button" aria-pressed={paused} onClick={() => setPaused((p) => !p)}
          className="tile-pause inline-flex min-h-11 items-center gap-2 border-2 border-input px-3.5 text-[15px] [&_svg]:size-4">
          {paused ? <><Play aria-hidden />繼續翻面</> : <><Pause aria-hidden />暫停翻面</>}
        </button>
      </div>

      <div className="tile-groups">
        <section aria-labelledby="g-now">
          <h3 id="g-now" className="tile-group-title">此刻</h3>
          <div className="tile-grid">
            <Tile size="s42" color="var(--tile-blue)" i={0} d={2} name="iNCCU 捷徑" href="#/inccu"
              badge={loggedIn ? `應該已登入・約 ${mins} 分` : "未確認登入"}>
              <>
                <ModuleIcon id="inccu" />
                <div className="tile-big mt-auto tnum">{SERVICES.length}<sub>項校內服務</sub></div>
                <p className="tile-ln">選課、成績、宿舍、繳費，不用再找入口</p>
              </>
              <>
                <p className="tile-dim">登入狀態</p>
                {loggedIn
                  ? <><div className="tile-big mt-auto tnum">{mins}<sub>分鐘</sub></div><p className="tile-ln">估計還登入著，點服務就直接進入</p></>
                  : <p className="tile-ln mt-auto"><b>還沒在這裡登入 iNCCU</b><br />{hasInccuBrowser ? "直接點服務，登入後會自動進入" : "在別處登入過的話，直接點服務也會進入"}</p>}
              </>
            </Tile>

            {member.studentId ? (
              <Tile size="s22" color="var(--tile-paper)" className="tile-paper" i={1} name="會員證" badge="點一下放大"
                href="#/member" label={`會員 QR code，學號 ${member.studentId}`}>
                <>
                  <div className="tile-qr"><QrCode value={member.studentId} size={240} label="" /></div>
                  <p className="tile-id tnum">{member.studentId} <span><LiveClock /></span></p>
                </>
              </Tile>
            ) : (
              <Tile size="s22" color="var(--tile-paper)" className="tile-paper" i={1} name="會員" href="#/member">
                <><QrIcon aria-hidden className="size-7" strokeWidth={1.6} /><p className="tile-ln mt-auto">帳號與個人化設定</p></>
              </Tile>
            )}

            <Tile size="s22" color="var(--tile-teal)" i={2} d={4} name="課程查詢" badge="免登入" href="#/courses">
              <><ModuleIcon id="courses" /><p className="tile-ln mt-auto"><b>全校課程</b><br /><span className="tile-dim">時間、教室、教師</span></p></>
              <><p className="tile-dim">也可以</p><p className="tile-ln mt-auto">依系所、時段、教師篩選，<b>不用另開網站</b></p></>
            </Tile>

            <Tile size="s42" color="var(--tile-rust)" i={3} d={6} name="校園公車" badge="免登入" href="#/bus">
              <><ModuleIcon id="bus" /><p className="tile-ln mt-auto"><b>下一班幾點</b><br /><span className="tile-dim">校園公車與聯外公車</span></p></>
              <><p className="tile-dim">出門前</p><p className="tile-ln mt-auto">看一眼<b>下一班</b>，不用在站牌乾等</p></>
            </Tile>

            <Tile size="s22" color="var(--tile-plum)" i={4} d={8} name="圖書館" href="#/library">
              <><ModuleIcon id="library" /><p className="tile-ln mt-auto"><b>館藏查詢</b><br /><span className="tile-dim">借閱、續借、預約</span></p></>
              <><p className="tile-dim">登入一次</p><p className="tile-ln mt-auto">之後看借閱紀錄<b>不用再輸入密碼</b></p></>
            </Tile>

            <Tile size="s22" className="md-wide" color="var(--tile-green)" i={5} d={10} name="校園地圖" badge="免登入" href="#/map" art={<MapArt />}>
              <><ModuleIcon id="map" /></>
              <><p className="tile-dim">找得到</p><p className="tile-ln mt-auto"><b>大樓、教室、步道</b><br />和校園設施位置</p></>
            </Tile>
          </div>
        </section>

        <section aria-labelledby="g-pin">
          <h3 id="g-pin" className="tile-group-title">{favs.length ? "釘選的 iNCCU 服務" : "常用的 iNCCU 服務"}</h3>
          <div className="tile-grid tile-grid-4">
            {pinned.map((x, k) => {
              const I = ICONS[x.icon] ?? ICONS.Link;
              return (
                <Tile key={x.id} size="s11" color="var(--tile-ink)" i={6 + k} name={x.title} label={`開啟 ${x.title}`} onClick={() => open(x)}>
                  <I aria-hidden className="size-7" strokeWidth={1.6} />
                </Tile>
              );
            })}
            <Tile size="s11" className="tile-add" i={6 + pinned.length} name={pinned.length ? "釘選" : "挑幾個"} href="#/inccu"
              label="到 iNCCU 捷徑收藏服務，收藏的會釘在這裡">
              <Plus aria-hidden className="m-auto size-8" strokeWidth={1.4} />
            </Tile>
            {!loggedIn && (
              <Tile size="s21" color="var(--tile-graphite)" i={7 + pinned.length} name="登入 iNCCU" onClick={openLogin}
                label="登入 iNCCU，帳號密碼只在 iNCCU 網站輸入">
                <p className="tile-ln">帳密只在 iNCCU 輸入</p>
              </Tile>
            )}
          </div>
          {!pinned.length && <p className="mt-3 max-w-[22rem] text-[14px] text-muted-foreground">在 iNCCU 捷徑按星號收藏，或用過幾次，服務就會出現在這裡。</p>}
          <button type="button" onClick={() => navigate("inccu")} className="mt-3 inline-flex min-h-11 items-center text-[15px] text-brand-ink underline-offset-4 hover:underline">
            全部 {SERVICES.length} 項校內服務
          </button>
        </section>
      </div>
    </div>
  );
}
