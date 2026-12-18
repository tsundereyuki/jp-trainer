"use client";

/**
 * Thin, styled wrappers around @animate-ui/react primitives (Base UI + Motion).
 * Every animated control in the app comes from here, so the look stays in one place.
 */
import type { ComponentProps } from "react";
import { Tabs } from "@animate-ui/react/primitives/base-ui/tabs";
import { Switch as SwitchPrimitive } from "@animate-ui/react/primitives/base-ui/switch";
import { Progress as ProgressPrimitive } from "@animate-ui/react/primitives/base-ui/progress";
import { Checkbox as CheckboxPrimitive } from "@animate-ui/react/primitives/base-ui/checkbox";
import { CountingNumber } from "@animate-ui/react/primitives/texts/counting-number";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
export { Tilt, TiltContent } from "@animate-ui/react/primitives/effects/tilt";
export { Fade, Fades } from "@animate-ui/react/primitives/effects/fade";
export { ShimmeringText } from "@animate-ui/react/primitives/texts/shimmering";
export { Dialog } from "@animate-ui/react/primitives/base-ui/dialog";
export { Drawer } from "@animate-ui/react/primitives/base-ui/drawer";
export { ToggleGroup } from "@animate-ui/react/primitives/base-ui/toggle-group";
export { Toggle } from "@animate-ui/react/primitives/base-ui/toggle";

/* ---------- Tabs ---------- */
// animate-ui copies the active tab's painted box onto a sliding indicator,
// so styling the active tab ([data-active]) is all the indicator needs.

type TabsVariant = "pill" | "underline";

export function TabsRoot(props: ComponentProps<typeof Tabs.Root>) {
  return <Tabs.Root {...props} />;
}

export function TabsList({
  variant = "pill",
  className,
  ...props
}: ComponentProps<typeof Tabs.List> & { variant?: TabsVariant }) {
  return (
    <Tabs.List
      data-variant={variant}
      className={cn(
        "group/tabs relative flex w-fit items-center",
        variant === "pill" &&
          "gap-0.5 rounded-full border border-border bg-foreground/[0.04] p-1",
        variant === "underline" && "gap-1 border-border border-b",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTab({
  className,
  ...props
}: ComponentProps<typeof Tabs.Tab>) {
  return (
    <Tabs.Tab
      className={cn(
        "relative z-10 inline-flex h-8 cursor-pointer select-none items-center justify-center whitespace-nowrap px-3.5 text-muted-foreground text-sm outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        "group-data-[variant=pill]/tabs:rounded-full group-data-[variant=pill]/tabs:data-[active]:bg-brand group-data-[variant=pill]/tabs:data-[active]:text-on-brand",
        "group-data-[variant=underline]/tabs:-mb-px group-data-[variant=underline]/tabs:h-10 group-data-[variant=underline]/tabs:border-transparent group-data-[variant=underline]/tabs:border-b-2 group-data-[variant=underline]/tabs:data-[active]:border-brand group-data-[variant=underline]/tabs:data-[active]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

/* ---------- Switch ---------- */

export function Switch({
  className,
  ...props
}: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border border-border bg-foreground/10 p-0.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring data-[checked]:border-transparent data-[checked]:bg-brand",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-[18px] rounded-full bg-foreground shadow-sm data-[checked]:ml-auto data-[checked]:bg-on-brand" />
    </SwitchPrimitive.Root>
  );
}

/* ---------- Checkbox ---------- */

export function Checkbox({
  className,
  ...props
}: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "grid size-5 shrink-0 cursor-pointer place-items-center rounded-[6px] border border-foreground/25 bg-transparent text-on-brand outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring data-[checked]:border-brand data-[checked]:bg-brand",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="grid size-3.5 place-items-center">
        <Check className="size-3.5" strokeWidth={3.5} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

/* ---------- Progress ---------- */

export function Progress({
  value,
  max = 100,
  size = "md",
  className,
  "aria-label": ariaLabel,
}: {
  value: number;
  max?: number;
  size?: "sm" | "md";
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <ProgressPrimitive.Root
      aria-label={ariaLabel}
      className={cn("w-full", className)}
      max={Math.max(1, max)}
      value={Math.min(value, Math.max(1, max))}
    >
      <ProgressPrimitive.Track
        className={cn(
          "overflow-hidden rounded-full bg-foreground/10",
          size === "sm" ? "h-1.5" : "h-2.5",
        )}
      >
        <ProgressPrimitive.Indicator className="h-full rounded-full bg-gradient-to-r from-brand to-brand-light" />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}

/* ---------- Numbers ---------- */

export function Count({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <CountingNumber
      className={cn("tabular-nums", className)}
      inView
      inViewOnce
      number={value}
      transition={{ stiffness: 120, damping: 24 }}
    />
  );
}

