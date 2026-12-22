"use client"

// Vendored from the swiftcn registry (@swiftcn/tooltip). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

import { cn } from "@/components/swiftcn/lib/cn"

/**
 * A macOS help tag (`.help`): small text in a pale box that appears after the pointer
 * rests for a moment, below the pointer's target. Wrap the app in `TooltipProvider` so
 * moving between controls shows the next tag at once.
 */
type WithClassName<T> = Omit<T, "className"> & { className?: string }

function TooltipProvider({ delay = 700, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider delay={delay} {...props} />
}

function Tooltip(props: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger(props: WithClassName<TooltipPrimitive.Trigger.Props>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  side = "bottom",
  sideOffset = 6,
  ...props
}: WithClassName<TooltipPrimitive.Popup.Props> & Pick<TooltipPrimitive.Positioner.Props, "side" | "sideOffset">) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner className="z-50" side={side} sideOffset={sideOffset}>
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "sw-chrome max-w-64 rounded-[5px] bg-tooltip px-1.5 py-0.5 text-subheadline text-label",
            "shadow-[0_0_0_0.5px_rgb(0_0_0/0.15),0_2px_6px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_0.5px_rgb(255_255_255/0.12),0_2px_6px_rgb(0_0_0/0.4)]",
            "transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0 data-instant:transition-none",
            className,
          )}
          {...props}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent }
