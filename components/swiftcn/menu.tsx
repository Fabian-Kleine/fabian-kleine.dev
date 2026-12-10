"use client"

// Vendored from the swiftcn registry (@swiftcn/menu). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"

import { CheckmarkIcon, ChevronRightIcon } from "@/components/swiftcn/lib/icons"
import { formatShortcut, usePlatform } from "@/components/swiftcn/lib/keys"
import { cn } from "@/components/swiftcn/lib/cn"

/**
 * The look of every macOS menu: pull-down menus (`Menu`), context menus and pop-up
 * buttons share it. Menus open at once and fade out, items highlight in the accent
 * with white text, and checkmarks sit in a column on the left.
 */
const menuStyles = {
  popup: cn(
    "sw-material sw-chrome z-50 min-w-44 rounded-menu p-[5px] text-body text-label outline-none",
    "origin-(--transform-origin) transition-opacity duration-150 data-ending-style:opacity-0",
    "max-h-(--available-height) overflow-y-auto",
  ),
  item: cn(
    "relative flex h-[22px] items-center gap-2 rounded-menu-item px-2 whitespace-nowrap outline-none select-none",
    "data-highlighted:bg-tint data-highlighted:text-tint-foreground data-disabled:text-tertiary-label",
    "[&_svg]:size-3.5 [&_svg]:shrink-0",
  ),
  inset: "pl-[22px]",
  indicator: "absolute left-1.5 flex size-3 items-center justify-center",
  separator: "mx-2 my-[5px] h-px bg-separator",
  label: "px-2 pt-1 pb-0.5 text-subheadline font-semibold text-secondary-label",
  shortcut:
    "ml-auto pl-6 text-body tracking-wider text-secondary-label group-data-highlighted/item:text-tint-foreground/80",
}

type WithClassName<T> = Omit<T, "className"> & { className?: string }

function Menu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="menu" {...props} />
}

function MenuTrigger(props: WithClassName<MenuPrimitive.Trigger.Props>) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

function MenuContent({
  className,
  side = "bottom",
  align = "start",
  sideOffset = 4,
  alignOffset = 0,
  ...props
}: WithClassName<MenuPrimitive.Popup.Props> &
  Pick<MenuPrimitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset">) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="z-50 outline-none"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
      >
        <MenuPrimitive.Popup data-slot="menu-content" className={cn(menuStyles.popup, className)} {...props} />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function MenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: WithClassName<MenuPrimitive.Item.Props> & { inset?: boolean; variant?: "default" | "destructive" }) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      data-variant={variant}
      className={cn(
        "group/item",
        menuStyles.item,
        inset && menuStyles.inset,
        variant === "destructive" && "text-system-red data-highlighted:bg-system-red",
        className,
      )}
      {...props}
    />
  )
}

function MenuCheckboxItem({
  className,
  children,
  ...props
}: WithClassName<MenuPrimitive.CheckboxItem.Props>) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menu-checkbox-item"
      className={cn("group/item", menuStyles.item, menuStyles.inset, className)}
      {...props}
    >
      <MenuPrimitive.CheckboxItemIndicator className={menuStyles.indicator}>
        <CheckmarkIcon />
      </MenuPrimitive.CheckboxItemIndicator>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />
}

function MenuRadioItem({ className, children, ...props }: WithClassName<MenuPrimitive.RadioItem.Props>) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="menu-radio-item"
      className={cn("group/item", menuStyles.item, menuStyles.inset, className)}
      {...props}
    >
      <MenuPrimitive.RadioItemIndicator className={menuStyles.indicator}>
        <CheckmarkIcon />
      </MenuPrimitive.RadioItemIndicator>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="menu-group" {...props} />
}

function MenuLabel({ className, ...props }: WithClassName<MenuPrimitive.GroupLabel.Props>) {
  return <MenuPrimitive.GroupLabel data-slot="menu-label" className={cn(menuStyles.label, className)} {...props} />
}

function MenuSeparator({ className, ...props }: WithClassName<MenuPrimitive.Separator.Props>) {
  return (
    <MenuPrimitive.Separator data-slot="menu-separator" className={cn(menuStyles.separator, className)} {...props} />
  )
}

/** A shortcut at the right of an item: `keys="Mod+Shift+K"` shows ⇧⌘K on a Mac, Ctrl+Shift+K elsewhere. */
function MenuShortcut({
  className,
  keys,
  children,
  ...props
}: React.ComponentProps<"span"> & { keys?: string }) {
  const platform = usePlatform()
  return (
    <span data-slot="menu-shortcut" className={cn(menuStyles.shortcut, className)} {...props}>
      {keys ? formatShortcut(keys, platform) : children}
    </span>
  )
}

function MenuSub(props: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="menu-sub" {...props} />
}

function MenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: WithClassName<MenuPrimitive.SubmenuTrigger.Props> & { inset?: boolean }) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menu-sub-trigger"
      className={cn(
        "group/item",
        menuStyles.item,
        inset && menuStyles.inset,
        "data-popup-open:bg-selection data-highlighted:data-popup-open:bg-tint",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto text-secondary-label group-data-highlighted/item:text-tint-foreground" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function MenuSubContent({
  className,
  ...props
}: WithClassName<MenuPrimitive.Popup.Props>) {
  return <MenuContent side="right" align="start" sideOffset={0} alignOffset={-5} className={className} {...props} />
}

export {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuGroup,
  MenuLabel,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubTrigger,
  MenuSubContent,
  menuStyles,
}
