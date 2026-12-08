import { Dialog as D } from "@animate-ui/react/primitives/base-ui/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Dialog({ open, onOpenChange, title, description, children, footer, className }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Backdrop className="fixed inset-0 z-40 bg-black/40 transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <D.Popup
          className={cn(
            "fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-40px)] w-[calc(100%-40px)] max-w-[480px] -translate-x-1/2 -translate-y-1/2 flex-col rounded-lg border border-border bg-popover text-popover-foreground transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
            className,
          )}
        >
          <div className="flex items-start gap-3 px-6 pt-6">
            <D.Title className="min-w-0 flex-1 font-serif text-[22px] font-bold leading-tight text-brand-ink dark:text-foreground">{title}</D.Title>
            <D.Close className="-me-3 -mt-3 grid size-11 place-items-center rounded-md text-muted-foreground hover:bg-accent" aria-label="關閉">
              <X className="size-5" aria-hidden />
            </D.Close>
          </div>
          {description && <D.Description className="px-6 pt-2 text-[15px] leading-relaxed">{description}</D.Description>}
          {children && <div className="min-h-0 overflow-y-auto px-6 pt-4">{children}</div>}
          {footer && <div className="flex flex-wrap justify-end gap-3 px-6 pb-6 pt-6">{footer}</div>}
          {!footer && <div className="pb-6" />}
        </D.Popup>
      </D.Portal>
    </D.Root>
  );
}
