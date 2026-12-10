import { LogIn, Search, SquareArrowOutUpRight } from "lucide-react";
import { openExternal } from "@/native";
import { useState } from "react";
import { useApp } from "@/app-context";
import { SectionLabel } from "@/components/section-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LIB_ACCOUNT, LIB_LINKS, libLogin, libSearch } from "@/modules";

export function LibraryView() {
  const { member } = useApp();
  const [q, setQ] = useState("");
  const open = (url: string) => openExternal(url);

  return (
    <>
      <form className="mx-5 flex gap-2" role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) open(libSearch(q.trim())) }}>
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">查詢館藏</span>
          <Search aria-hidden className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="書名、作者、主題、ISBN" className="ps-10" enterKeyHint="search" />
        </label>
        <Button type="submit">查詢</Button>
      </form>

      <div className="mx-5 mt-5 grid gap-3 border-s-2 border-brand-ink ps-3">
        <p className="text-[15px]">
          圖書館帳號和 Google、iNCCU 是分開的：帳號是學號
          {member.studentId && <>（<span className="tnum">{member.studentId}</span>）</>}，密碼是圖書館自己的密碼。
          登入一次後，下面標「需登入」的連結都會直接打開，不用再輸入。
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => open(libLogin(LIB_ACCOUNT))}><LogIn aria-hidden />登入圖書館</Button>
          <span className="self-center text-[14px] text-muted-foreground">忘記密碼可以在登入頁重設</span>
        </div>
      </div>

      <div className="pt-8">
        <SectionLabel zh="圖書館服務" en="Library services" aside={`${LIB_LINKS.length} 項`} className="mb-1" />
        <ul role="list" className="mb-10 grid md:mx-5 md:grid-cols-2 md:gap-x-8">
          {LIB_LINKS.map((l) => (
            <li key={l.title} className="border-b border-border">
              <a href={l.url} target="_blank" rel="noopener"
                className="flex items-center gap-3 py-4 pe-5 ps-5 hover:bg-accent focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring md:px-0">
                <span className="grid min-w-0 flex-1 gap-1">
                  <span className="text-[14px] leading-5 text-muted-foreground">{l.login ? `需登入・${l.meta}` : l.meta}</span>
                  <span className="text-[18px] font-bold leading-snug">{l.title}</span>
                </span>
                <SquareArrowOutUpRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                <span className="sr-only">（另開新視窗）</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mx-5 text-[13px] text-muted-foreground">
          圖書館使用 Ex Libris Primo 系統，登入由圖書館的讀者身分驗證中心處理，本站不經手圖書館密碼。
        </p>
      </div>
    </>
  );
}
