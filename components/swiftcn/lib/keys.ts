// Vendored from the swiftcn registry (@swiftcn/keys). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import * as React from "react"

/**
 * Keyboard shortcuts written once, shown the way each platform does: `Mod+Shift+K`
 * reads ⇧⌘K on Apple devices and Ctrl+Shift+K elsewhere. `Mod` is ⌘ on Apple and
 * Ctrl elsewhere, the same convention as TanStack Hotkeys.
 */
export type Platform = "apple" | "other"

const APPLE: Record<string, string> = {
  mod: "⌘",
  meta: "⌘",
  cmd: "⌘",
  command: "⌘",
  control: "⌃",
  ctrl: "⌃",
  alt: "⌥",
  option: "⌥",
  shift: "⇧",
  enter: "↩",
  return: "↩",
  backspace: "⌫",
  delete: "⌦",
  escape: "⎋",
  esc: "⎋",
  tab: "⇥",
  space: "Space",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  pageup: "⇞",
  pagedown: "⇟",
  home: "↖",
  end: "↘",
}

const OTHER: Record<string, string> = {
  mod: "Ctrl",
  meta: "Win",
  cmd: "Ctrl",
  command: "Ctrl",
  control: "Ctrl",
  ctrl: "Ctrl",
  alt: "Alt",
  option: "Alt",
  shift: "Shift",
  enter: "Enter",
  return: "Enter",
  backspace: "Backspace",
  delete: "Del",
  escape: "Esc",
  esc: "Esc",
  tab: "Tab",
  space: "Space",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  pageup: "PgUp",
  pagedown: "PgDn",
  home: "Home",
  end: "End",
}

// macOS lists modifiers in this order: ⌃ ⌥ ⇧ ⌘.
const APPLE_ORDER = ["⌃", "⌥", "⇧", "⌘"]
const OTHER_ORDER = ["Ctrl", "Win", "Alt", "Shift"]

export function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "apple"
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const name = nav.userAgentData?.platform || nav.platform || nav.userAgent
  return /mac|iphone|ipad|ipod/i.test(name) ? "apple" : "other"
}

/** The keys of a shortcut such as `Mod+Shift+K`, as the platform labels them, modifiers first. */
export function shortcutKeys(shortcut: string, platform: Platform = detectPlatform()): string[] {
  const names = platform === "apple" ? APPLE : OTHER
  const order = platform === "apple" ? APPLE_ORDER : OTHER_ORDER
  const parts = shortcut
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => names[part.toLowerCase()] ?? (part.length === 1 ? part.toUpperCase() : part))
  const modifiers = parts.filter((part) => order.includes(part)).sort((a, b) => order.indexOf(a) - order.indexOf(b))
  const rest = parts.filter((part) => !order.includes(part))
  return [...modifiers, ...rest]
}

/** A shortcut as one string: `⇧⌘K` on Apple devices, `Ctrl+Shift+K` elsewhere. */
export function formatShortcut(shortcut: string, platform: Platform = detectPlatform()): string {
  return shortcutKeys(shortcut, platform).join(platform === "apple" ? "" : "+")
}

const subscribe = () => () => {}

/** The platform, without a hydration mismatch: the server and first render assume Apple. */
export function usePlatform(): Platform {
  return React.useSyncExternalStore(subscribe, detectPlatform, () => "apple")
}
