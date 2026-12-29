"use client";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ButtonHTMLAttributes,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  useEffect,
  useRef,
} from "react";

/**
 * SmoothButton, restyled for Glass.md: flat pill buttons on the app's tokens.
 *
 *   variant → solid | soft | outline | ghost
 *   color   → accent | destructive | warning (omit for neutral)
 *
 * `color` only sets --btn / --btn-fg; each variant consumes them.
 */
const smoothButtonVariants = cva(
  "relative inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium text-sm transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "soft",
    },
    variants: {
      color: {
        accent: "[--btn-fg:var(--primary-foreground)] [--btn:var(--primary)]",
        destructive: "[--btn-fg:var(--card)] [--btn:var(--destructive)]",
        warning: "[--btn-fg:var(--card)] [--btn:var(--warning)]",
      },
      size: {
        default: "h-10 px-4 max-md:h-11",
        sm: "h-9 px-3 max-md:h-11",
      },
      variant: {
        ghost:
          "text-[var(--btn,var(--foreground))] hover:bg-[color-mix(in_oklab,var(--btn,var(--foreground))_8%,transparent)]",
        outline:
          "border border-input bg-card text-[var(--btn,var(--foreground))] hover:bg-accent hover:text-accent-foreground",
        soft: "bg-[color-mix(in_oklab,var(--btn,var(--foreground))_9%,transparent)] text-[var(--btn,var(--foreground))] hover:bg-[color-mix(in_oklab,var(--btn,var(--foreground))_15%,transparent)]",
        solid:
          "bg-[var(--btn,var(--foreground))] text-[var(--btn-fg,var(--background))] hover:bg-[color-mix(in_oklab,var(--btn,var(--foreground))_88%,var(--foreground))]",
      },
    },
  }
);

export type SmoothButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "prefix" | "color"
> &
  VariantProps<typeof smoothButtonVariants> & {
    asChild?: boolean;
    /** Show a spinner that morphs the button width without layout jump. */
    loading?: boolean;
    /** Content before the label (icon, Kbd…). */
    prefix?: ReactNode;
    /** Content after the label. */
    suffix?: ReactNode;
    /** Opt-in Safari force-press depth (scales to 0.94 under pressure). */
    forcePress?: boolean;
    ref?: Ref<HTMLButtonElement>;
  };

const Spinner = () => (
  <svg
    aria-hidden="true"
    className="size-[1em] animate-spin"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="3"
    />
    <path
      className="opacity-90"
      d="M12 2a10 10 0 0 1 10 10"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="3"
    />
  </svg>
);

const mergeRefs =
  <T,>(...refs: (Ref<T> | undefined)[]) =>
  (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        (ref as { current: T | null }).current = node;
      }
    }
  };

/**
 * SmoothUI SmoothButton — Base UI twin (default).
 * Same visuals/variants as the Radix twin; `asChild` via cloneElement (no Slot).
 */
function SmoothButton({
  className,
  variant,
  color,
  size,
  asChild = false,
  loading = false,
  forcePress = false,
  prefix,
  suffix,
  disabled,
  children,
  ref,
  ...props
}: SmoothButtonProps) {
  const shouldReduceMotion = useReducedMotion();
  const localRef = useRef<HTMLButtonElement>(null);

  // Safari-only force-press: deepen the press past the normal active scale.
  useEffect(() => {
    const node = localRef.current;
    if (!(forcePress && node) || shouldReduceMotion) {
      return;
    }
    const FORCE_THRESHOLD = 2; // Safari's "force click" boundary
    const onForce = (e: Event) => {
      const force = (e as Event & { webkitForce?: number }).webkitForce ?? 0;
      node.style.transform = force >= FORCE_THRESHOLD ? "scale(0.94)" : "";
    };
    const reset = () => {
      node.style.transform = "";
    };
    node.addEventListener("webkitmouseforcechanged", onForce);
    node.addEventListener("mouseup", reset);
    node.addEventListener("mouseleave", reset);
    return () => {
      node.removeEventListener("webkitmouseforcechanged", onForce);
      node.removeEventListener("mouseup", reset);
      node.removeEventListener("mouseleave", reset);
    };
  }, [forcePress, shouldReduceMotion]);

  const classes = cn(
    smoothButtonVariants({ className, color, size, variant })
  );
  const variantName = variant ?? "soft";

  // asChild defers all rendering to the consumer's element — slots/loading
  // are not injected (single-child contract, Slot-compatible).
  if (asChild) {
    if (!isValidElement(children)) {
      return null;
    }
    const child = children as ReactElement<{
      className?: string;
      ref?: Ref<HTMLButtonElement>;
    }>;
    return cloneElement(child, {
      ...props,
      className: cn(classes, child.props.className),
      "data-variant": variantName,
      ref: mergeRefs(ref, child.props.ref, localRef),
    } as never);
  }

  const setRefs = mergeRefs(ref, localRef);

  return (
    <button
      aria-busy={loading || undefined}
      className={classes}
      data-variant={variantName}
      disabled={disabled || loading}
      ref={setRefs}
      type={props.type ?? "button"}
      {...props}
    >
      {/* The spinner overlays the label instead of pushing it aside, so the
          button keeps its width and only opacity and scale animate. */}
      <span
        className={cn(
          "inline-flex items-center justify-center gap-[inherit] transition-opacity duration-150 ease-out motion-reduce:transition-none",
          loading && "opacity-0"
        )}
      >
        {prefix}
        {children}
        {suffix}
      </span>
      <AnimatePresence initial={false}>
        {loading ? (
          <motion.span
            animate={{ opacity: 1, scale: 1 }}
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
            exit={{ opacity: 0, scale: 0.95 }}
            initial={
              shouldReduceMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.95 }
            }
            key="spinner"
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { bounce: 0.1, duration: 0.25, type: "spring" }
            }
          >
            <Spinner />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}

export default SmoothButton;
export { smoothButtonVariants };
