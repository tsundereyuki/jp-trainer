import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap outline-none select-none transition-[border-radius,background-color,color,box-shadow] duration-300 ease-(--md-sys-motion-spring-fast-spatial) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary-foreground active:not-aria-[haspopup]:rounded-xl disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
  {
    variants: {
      variant: {
        // Material 3 Expressive button variants: filled, tonal, outlined, text, and error tonal.
        default:
          "bg-primary text-primary-foreground hover:bg-[color-mix(in_srgb,var(--primary-foreground)_8%,var(--primary))] hover:shadow-[var(--md-sys-elevation-1)]",
        outline:
          "border-border bg-transparent text-primary hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--secondary-foreground)_8%,var(--secondary))] hover:shadow-[var(--md-sys-elevation-1)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "text-primary hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        destructive:
          "bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)] hover:bg-[color-mix(in_srgb,var(--md-sys-color-on-error-container)_8%,var(--md-sys-color-error-container))]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-10 gap-2 px-6 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-8 gap-1 px-3 text-xs active:not-aria-[haspopup]:rounded-lg has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-1.5 px-4 text-[0.8rem] active:not-aria-[haspopup]:rounded-lg has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 [&_svg:not([class*='size-'])]:size-4",
        lg: "h-14 gap-2 px-8 text-base active:not-aria-[haspopup]:rounded-2xl has-data-[icon=inline-end]:pr-6 has-data-[icon=inline-start]:pl-6 [&_svg:not([class*='size-'])]:size-5",
        icon: "size-10",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-9",
        "icon-lg": "size-14 active:not-aria-[haspopup]:rounded-2xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
