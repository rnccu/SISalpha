import { ContextMenu } from "@animate-ui/react/primitives/base-ui/context-menu";
import { Menu as M } from "@animate-ui/react/primitives/base-ui/menu";
import type { LucideIcon } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

export interface MenuAction { label: string; icon: LucideIcon; onSelect: () => void; destructive?: boolean }

const popup = "min-w-[180px] rounded-lg border border-border bg-popover p-1 text-popover-foreground outline-none";
const item = "flex min-h-11 cursor-default items-center gap-3 rounded-md px-3 text-[15px] outline-none data-[highlighted]:bg-accent [&_svg]:size-4 [&_svg]:text-muted-foreground";

function Items({ actions }: { actions: MenuAction[] }) {
  return actions.map((a) => (
    <M.Item key={a.label} onClick={a.onSelect} className={item + (a.destructive ? " text-destructive-foreground" : "")}>
      <a.icon aria-hidden />
      {a.label}
    </M.Item>
  ));
}

/** 「⋯」按鈕選單 */
export function ActionMenu({ trigger, actions }: { trigger: ReactElement; actions: MenuAction[] }) {
  return (
    <M.Root>
      <M.Trigger render={trigger} />
      <M.Portal>
        <M.Positioner align="end" sideOffset={4} className="z-50">
          <M.Popup className={popup}><Items actions={actions} /></M.Popup>
        </M.Positioner>
      </M.Portal>
    </M.Root>
  );
}

/** 右鍵／長按選單 */
export function ContextActions({ children, actions }: { children: ReactNode; actions: MenuAction[] }) {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger render={<div />}>{children}</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Positioner className="z-50">
          <ContextMenu.Popup className={popup}><Items actions={actions} /></ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}
