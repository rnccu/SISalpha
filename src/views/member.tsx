import { Download, LogOut, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useApp } from "@/app-context";
import { QrCode } from "@/components/qr-code";
import { SectionLabel } from "@/components/section-label";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { DEFAULTS } from "@/store";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid items-center gap-x-3 gap-y-1 border-b border-border py-3 sm:grid-cols-[7em_minmax(0,1fr)]">
      <dt className="text-[14px] font-medium text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

/** 每秒跳動的時間，讓現場人員分辨是即時畫面還是截圖 */
export function LiveClock() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i) }, []);
  return <span className="tnum">{t.toLocaleTimeString("zh-TW", { hour12: false })}</span>;
}

export function MemberCard() {
  const { member } = useApp();
  if (!member.studentId) {
    return (
      <p className="mx-5 border-s-2 border-brand-ink ps-3 text-[15px]">
        這個帳號（{member.email}）的 @ 前面不是學號，所以沒有會員 QR code。學生請用「學號@g.nccu.edu.tw」登入。
      </p>
    );
  }
  return (
    <div className="mx-5 flex flex-col items-center gap-4 py-2 sm:flex-row sm:items-center sm:gap-8">
      <QrCode value={member.studentId} label={`學號 ${member.studentId} 的 QR code`} />
      <div className="grid gap-1 text-center sm:text-start">
        <span className="text-[14px] text-muted-foreground">學號 <span lang="en">Student ID</span></span>
        <span className="select-text font-sans text-[clamp(2rem,9vw,2.75rem)] font-semibold leading-none tracking-wider tnum">{member.studentId}</span>
        <span className="mt-2 text-[18px] font-bold">{member.name}</span>
        <span className="text-[14px] text-muted-foreground">畫面時間 <LiveClock /></span>
      </div>
    </div>
  );
}

export function MemberView() {
  const { member, signOut, s, update, replace } = useApp();
  const [confirm, setConfirm] = useState(false);

  const exportJson = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(s, null, 1)], { type: "application/json" }));
    a.download = "zheng-zai-xing-dong-settings.json";
    a.click();
  };

  return (
    <>
      <SectionLabel zh="會員 QR code" en="Member QR" aside="掃描可讀出學號" className="mb-4" />
      <MemberCard />
      <p className="mx-5 mt-4 text-[14px] text-muted-foreground">出示給工作人員掃描。掃不到時把螢幕調亮一點。</p>

      <section className="pt-10">
        <SectionLabel zh="帳號" en="Account" />
        <dl className="mx-5">
          <Row label="姓名">{member.name}</Row>
          <Row label="Google 帳號"><span className="select-text">{member.email}</span></Row>
          <Row label="學號"><span className="tnum">{member.studentId ?? "—"}</span></Row>
          <Row label="登入於">{member.demo ? "示範模式" : <span className="tnum">{new Date(member.signedInAt).toLocaleString("zh-TW", { hour12: false })}</span>}</Row>
        </dl>
        <div className="mx-5 mt-4">
          <Button variant="outline" onClick={signOut}><LogOut aria-hidden />登出</Button>
        </div>
      </section>

      <section className="pt-10">
        <SectionLabel zh="外觀" en="Appearance" />
        <dl className="mx-5">
          <Row label="深淺色">
            <Segmented label="深淺色" value={s.theme} onChange={(theme) => update({ theme })}
              options={[{ value: "auto", label: "跟隨系統" }, { value: "light", label: "淺色" }, { value: "dark", label: "深色" }]} />
          </Row>
          <Row label="列表密度">
            <Segmented label="列表密度" value={s.density} onChange={(density) => update({ density })}
              options={[{ value: "comfy", label: "標準" }, { value: "compact", label: "緊湊" }]} />
          </Row>
        </dl>
      </section>

      <section className="pt-10">
        <SectionLabel zh="這台裝置上的資料" en="Data" />
        <p className="mx-5 mt-3 text-[15px]">
          本站沒有伺服器。登入資料、收藏、使用次數都只存在這台裝置的瀏覽器裡，學生會看不到。iNCCU 捷徑的細部設定在「iNCCU 捷徑」頁右上角。
        </p>
        <div className="mx-5 mt-4 flex flex-wrap gap-3">
          <Button variant="outline" size="sm" onClick={exportJson}><Download aria-hidden />下載設定檔</Button>
          <Button variant="destructive" size="sm" onClick={() => setConfirm(true)}><Trash2 aria-hidden />清除這台裝置的資料</Button>
        </div>
      </section>

      <Dialog open={confirm} onOpenChange={setConfirm} title="清除這台裝置的資料？"
        description="會清掉收藏、使用次數、自訂捷徑與外觀設定，並且登出。清除後無法復原，需要的話先下載設定檔。"
        footer={<>
          <Button variant="outline" onClick={() => setConfirm(false)}>取消</Button>
          <Button variant="destructive" onClick={() => { replace(DEFAULTS); setConfirm(false); signOut() }}><Trash2 aria-hidden />清除並登出</Button>
        </>} />
    </>
  );
}
