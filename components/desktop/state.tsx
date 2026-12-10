"use client";

import { createContext, useContext } from "react";

export type AppId = "browser" | "settings" | "terminal";
export const apps: AppId[] = ["browser", "settings", "terminal"];

export type Frame = { x: number; y: number; width: number; height: number };

/**
 * How each app's window behaves: whether it zooms to fill the screen, and which way it resizes.
 * System Settings keeps a fixed width and only grows taller, as in macOS.
 */
export const windowKinds: Record<AppId, { zoomable: boolean; resize: "both" | "vertical" }> = {
    browser: { zoomable: true, resize: "both" },
    settings: { zoomable: false, resize: "vertical" },
    terminal: { zoomable: true, resize: "both" },
};

/** System Settings' fixed width, in px */
export const SETTINGS_WIDTH = 700;

export interface WindowState {
    open: boolean;
    minimized: boolean;
    maximized: boolean;
    /** null until the window is first moved or resized: it then sits at initialFrame */
    frame: Frame | null;
}

export type WallpaperId = "sky" | "sunset" | "meadow" | "graphite";
export const wallpapers: WallpaperId[] = ["sky", "sunset", "meadow", "graphite"];

/** accent colors, as in System Settings; each tints swiftcn's controls through --tint */
export type AccentId = "blue" | "purple" | "pink" | "red" | "orange" | "green" | "graphite";
export const accents: { id: AccentId; color: string }[] = [
    { id: "blue", color: "var(--system-blue)" },
    { id: "purple", color: "var(--system-purple)" },
    { id: "pink", color: "var(--system-pink)" },
    { id: "red", color: "var(--system-red)" },
    { id: "orange", color: "var(--system-orange)" },
    { id: "green", color: "var(--system-green)" },
    { id: "graphite", color: "var(--system-gray)" },
];

export type PaneId = "appearance" | "wallpaper" | "dock" | "language" | "about";
export const panes: PaneId[] = ["appearance", "wallpaper", "dock", "language", "about"];

export interface DesktopSettings {
    wallpaper: WallpaperId;
    accent: AccentId;
    /** icon size in the dock, in px */
    dockSize: number;
    magnification: boolean;
    /** how large the icon under the pointer grows, as a multiple of `dockSize` */
    magnificationScale: number;
    indicators: boolean;
}

export const defaultSettings: DesktopSettings = {
    wallpaper: "sky",
    accent: "blue",
    dockSize: 48,
    magnification: true,
    magnificationScale: 1.6,
    indicators: true,
};

/** height of the menu bar, in px (h-7) */
export const MENU_BAR_HEIGHT = 28;

/** the dock's padding around its icons and its distance from the bottom edge, in px */
export const DOCK_PAD = 10;
export const DOCK_GAP = 8;

/** below this width every window fills the screen and can't be dragged */
export const COMPACT_WIDTH = 768;

export interface DesktopApi {
    windows: Record<AppId, WindowState>;
    /** front-most last */
    order: AppId[];
    /** the front-most open, unminimized window */
    active: AppId | null;
    compact: boolean;
    settings: DesktopSettings;
    pane: PaneId;
    openApp: (app: AppId) => void;
    closeApp: (app: AppId) => void;
    minimize: (app: AppId) => void;
    toggleMaximize: (app: AppId) => void;
    focus: (app: AppId) => void;
    setFrame: (app: AppId, frame: Frame) => void;
    setDragging: (dragging: boolean) => void;
    updateSettings: (patch: Partial<DesktopSettings>) => void;
    setPane: (pane: PaneId) => void;
    /** reloads the page shown in the browser, if it is open */
    reloadBrowser: () => void;
    /** registers the browser's reload, so the menu bar and settings can call it */
    registerBrowserReload: (reload: (() => void) | null) => void;
    /** opens a path of this site in the browser, starting it if needed */
    openInBrowser: (path: string) => void;
    /** the path a newly started browser opens */
    browserStart: string;
    registerBrowserNavigate: (navigate: ((path: string) => void) | null) => void;
    /** opens the browser's current page in a real tab */
    openBrowserInTab: () => void;
    registerBrowserOpenInTab: (open: (() => void) | null) => void;
}

export const DesktopContext = createContext<DesktopApi | null>(null);

export function useDesktop() {
    const api = useContext(DesktopContext);
    if (!api) throw new Error("useDesktop needs a <Desktop>");
    return api;
}

/** where a window opens: the browser large and centred, settings smaller and to the right of it, the terminal lower left */
export function initialFrame(app: AppId, width: number, height: number): Frame {
    const top = MENU_BAR_HEIGHT + 16;
    // room for the dock at its default size
    const bottom = 100;
    if (app === "browser") {
        const w = Math.min(1180, width - 96);
        const h = Math.min(820, height - top - bottom);
        return { x: Math.max(16, Math.round((width - w) / 2) - 40), y: top, width: w, height: h };
    }
    if (app === "terminal") {
        const w = Math.min(720, width - 48);
        const h = Math.min(460, height - top - bottom);
        return { x: Math.min(64, width - w - 24), y: Math.max(top, height - bottom - h - 24), width: w, height: h };
    }
    const w = Math.min(SETTINGS_WIDTH, width - 48);
    const h = Math.min(520, height - top - bottom);
    return { x: Math.max(24, width - w - 64), y: top + 64, width: w, height: h };
}
