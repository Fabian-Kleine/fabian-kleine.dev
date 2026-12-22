"use client"

// Vendored from the swiftcn registry (@swiftcn/popup-button). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import { Select as SelectPrimitive } from "@base-ui/react/select"
import type { VariantProps } from "class-variance-authority"

import { CheckmarkIcon, ChevronUpDownIcon } from "@/components/swiftcn/lib/icons"
import { cn } from "@/components/swiftcn/lib/cn"
import { buttonVariants } from "@/components/swiftcn/button"
import { menuStyles } from "@/components/swiftcn/menu"

/**
 * A pop-up button (`Picker` with `.pickerStyle(.menu)`): it shows the current choice
 * with ⌃⌄ beside it, and opens a menu laid over itself so the chosen item sits right
 * where the button's text was, as on a Mac.
 */
type WithClassName<T> = Omit<T, "className"> & { className?: string }

function PopupButton<Value, Multiple extends boolean | undefined = false>(
  props: SelectPrimitive.Root.Props<Value, Multiple>,
) {
  return <SelectPrimitive.Root data-slot="popup-button" {...props} />
}

function PopupButtonTrigger({
  className,
  variant = "bordered",
  size = "regular",
  children,
  ...props
}: WithClassName<SelectPrimitive.Trigger.Props> & Pick<VariantProps<typeof buttonVariants>, "variant" | "size">) {
  return (
    <SelectPrimitive.Trigger
      data-slot="popup-button-trigger"
      className={cn(
        buttonVariants({ variant, size, shape: "rounded" }),
        "min-w-24 justify-between pr-1.5 font-normal active:not-disabled:scale-100",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="flex text-secondary-label [&_svg]:size-3">
        <ChevronUpDownIcon />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function PopupButtonValue({ className, ...props }: WithClassName<SelectPrimitive.Value.Props>) {
  return (
    <SelectPrimitive.Value
      data-slot="popup-button-value"
      className={cn("truncate data-placeholder:text-secondary-label", className)}
      {...props}
    />
  )
}

function PopupButtonContent({
  className,
  children,
  alignItemWithTrigger = true,
  ...props
}: WithClassName<SelectPrimitive.Popup.Props> & Pick<SelectPrimitive.Positioner.Props, "alignItemWithTrigger">) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner className="z-50 outline-none" sideOffset={4} alignItemWithTrigger={alignItemWithTrigger}>
        <SelectPrimitive.Popup
          data-slot="popup-button-content"
          className={cn(menuStyles.popup, "min-w-(--anchor-width) data-[side=none]:min-w-[calc(var(--anchor-width)+22px)]", className)}
          {...props}
        >
          <SelectPrimitive.List className="outline-none">{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function PopupButtonItem({ className, children, ...props }: WithClassName<SelectPrimitive.Item.Props>) {
  return (
    <SelectPrimitive.Item
      data-slot="popup-button-item"
      className={cn("group/item", menuStyles.item, menuStyles.inset, className)}
      {...props}
    >
      <SelectPrimitive.ItemIndicator className={menuStyles.indicator}>
        <CheckmarkIcon />
      </SelectPrimitive.ItemIndicator>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function PopupButtonSeparator({ className, ...props }: WithClassName<SelectPrimitive.Separator.Props>) {
  return (
    <SelectPrimitive.Separator
      data-slot="popup-button-separator"
      className={cn(menuStyles.separator, className)}
      {...props}
    />
  )
}

function PopupButtonGroup(props: SelectPrimitive.Group.Props) {
  return <SelectPrimitive.Group data-slot="popup-button-group" {...props} />
}

function PopupButtonLabel({ className, ...props }: WithClassName<SelectPrimitive.GroupLabel.Props>) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="popup-button-label"
      className={cn(menuStyles.label, className)}
      {...props}
    />
  )
}

export {
  PopupButton,
  PopupButtonTrigger,
  PopupButtonValue,
  PopupButtonContent,
  PopupButtonItem,
  PopupButtonSeparator,
  PopupButtonGroup,
  PopupButtonLabel,
}
