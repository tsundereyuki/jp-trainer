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

export { Fade } from "@animate-ui/react/primitives/effects/fade";
export { Dialog } from "@animate-ui/react/primitives/base-ui/dialog";
export { ToggleGroup } from "@animate-ui/react/primitives/base-ui/toggle-group";
export { Toggle } from "@animate-ui/react/primitives/base-ui/toggle";

/* ---------- Tabs ---------- */
// animate-ui copies the active tab's painted box onto a sliding indicator,
// so styling the active tab ([data-active]) is all the indicator needs.

export function TabsRoot(props: ComponentProps<typeof Tabs.Root>) {
  return <Tabs.Root {...props} />;
}

export function TabsList({
  className,
  ...props
}: ComponentProps<typeof Tabs.List>) {
  return (
    <Tabs.List
      className={cn(
        "relative flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-md border bg-card p-1",
        className,
      )}
      {...props}
    />
  );
}

/** One segment of a tab list or toggle group. */
export const segment =
  "relative z-10 inline-flex h-8 cursor-pointer select-none items-center justify-center whitespace-nowrap rounded-sm px-4 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground max-md:h-11 max-md:px-3";

export function TabsTab({
  className,
  ...props
}: ComponentProps<typeof Tabs.Tab>) {
  return (
    <Tabs.Tab
      className={cn(
        segment,
        "data-[active]:bg-accent data-[active]:text-accent-foreground",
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
        "relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full bg-muted-foreground/70 p-[3px] transition-colors data-[checked]:bg-primary",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-[18px] rounded-full bg-card data-[checked]:ml-auto data-[checked]:bg-primary-foreground" />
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
        "grid size-5 shrink-0 cursor-pointer place-items-center rounded-sm border border-muted-foreground bg-card text-primary-foreground transition-colors data-[checked]:border-primary data-[checked]:bg-primary",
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
          "overflow-hidden rounded-full bg-muted",
          size === "sm" ? "h-1.5" : "h-2.5",
        )}
      >
        <ProgressPrimitive.Indicator className="h-full rounded-full bg-primary" />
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

