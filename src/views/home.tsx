import { ChevronRight, QrCode as QrIcon } from "lucide-react";
import { useApp } from "@/app-context";
import { SectionLabel } from "@/components/section-label";
import { MODULES } from "@/modules";
import { cn } from "@/lib/utils";
import { InccuStatus, LoginPrompt, ServiceList, topServices } from "@/views/shortcuts";

export function HomeView() {
  const { s, member, navigate } = useApp();
  const top = topServices(s, 4);
  const compact = s.density === "compact";

  return (
    <>
      {/* 第一屏：我是誰、會員 QR、iNCCU 登入狀態 */}
      <div className="mx-5 flex flex-wrap items-end gap-x-4 gap-y-3">
        <div className="grid min-w-0 flex-1 gap-1">
          <p className="text-[14px] text-muted-foreground">
            {member.studentId ? <>學號 <span className="tnum">{member.studentId}</span></> : member.email}
            ・<InccuStatus />
          </p>
          <p className="text-[22px] font-bold leading-tight">{member.name}，你好</p>
        </div>
        {member.studentId && (
          <button type="button" onClick={() => navigate("member")}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-input px-4 text-[15px] font-medium text-brand-ink hover:bg-accent dark:text-foreground [&_svg]:size-5">
            <QrIcon aria-hidden />會員 QR code
          </button>
        )}
      </div>
      <div className="mt-5"><LoginPrompt /></div>

      <div className="pt-8">
        <SectionLabel zh="服務" en="Services" aside={`${MODULES.length - 1} 項`} className="mb-1" />
        <ul role="list" className="mb-10 grid md:mx-5 md:grid-cols-2 md:gap-x-8">
          {MODULES.filter((m) => m.id !== "member").map((m) => (
            <li key={m.id} className="border-b border-border">
              <a href={`#/${m.id}`}
                className={cn("flex items-center gap-3 py-4 pe-3 ps-5 hover:bg-accent focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring md:px-0", compact && "py-3")}>
                <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-md bg-muted text-brand-ink", compact && "size-9")}>
                  <m.icon className="size-5" strokeWidth={1.75} />
                </span>
                <span className="grid min-w-0 flex-1 gap-1">
                  <span className="text-[14px] leading-5 text-muted-foreground">{m.note ? `${m.note}・${m.desc}` : m.desc}</span>
                  <span className={cn("text-[18px] font-bold leading-snug", compact && "text-[16px]")}>{m.title}</span>
                </span>
                <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
              </a>
            </li>
          ))}
        </ul>

        {top.length > 0 && (<>
          <SectionLabel zh="常用的 iNCCU 服務" en="Most used" aside={<a href="#/inccu" className="text-brand-ink underline-offset-4 hover:underline">全部</a>} className="mb-1" />
          <ServiceList items={top} showCategory reorder />
        </>)}
      </div>
    </>
  );
}
