import { Toggle } from "@animate-ui/react/primitives/base-ui/toggle";
import { ToggleGroup } from "@animate-ui/react/primitives/base-ui/toggle-group";

/** 二到三個互斥選項 */
export function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(v) => v[0] && onChange(v[0] as T)}
      className="inline-flex rounded-md border border-input p-1"
    >
      {options.map((o) => (
        <Toggle
          key={o.value}
          value={o.value}
          className="min-h-9 whitespace-nowrap rounded-sm px-3 text-[14px] text-muted-foreground transition-colors hover:text-foreground data-[pressed]:bg-primary data-[pressed]:text-primary-foreground"
        >
          {o.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
