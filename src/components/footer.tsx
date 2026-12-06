import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";

export const ORG_ZH = "國立政治大學學生會";
export const ORG_EN = "NCCU Student Association";

export function Footer() {
  return (
    <footer className="flex items-center gap-3 px-5 pb-10 pt-10">
      <img src={logoLight} alt="" className="h-12 w-auto dark:hidden" />
      <img src={logoDark} alt="" className="hidden h-12 w-auto dark:block" />
      <span className="grid leading-tight">
        <span className="text-[15px] font-bold">{ORG_ZH}</span>
        <span lang="en" className="font-sans text-[13px] font-medium text-muted-foreground">{ORG_EN}</span>
        <span className="mt-1 text-[13px] text-muted-foreground">© 2026 {ORG_ZH}</span>
      </span>
    </footer>
  );
}
