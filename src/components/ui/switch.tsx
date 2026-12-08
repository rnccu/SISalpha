import { Switch as S } from "@animate-ui/react/primitives/base-ui/switch";

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <S.Root
      checked={checked}
      onCheckedChange={onChange}
      aria-label={label}
      className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-sm border border-input bg-muted p-1 transition-colors data-[checked]:border-primary data-[checked]:bg-primary"
    >
      <S.Thumb className="size-5 rounded-sm bg-foreground/60 transition-transform data-[checked]:translate-x-5 data-[checked]:bg-primary-foreground" />
    </S.Root>
  );
}
