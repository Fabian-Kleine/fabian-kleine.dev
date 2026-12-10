"use client";

import "./desktop.css";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";

import { TooltipProvider } from "@/components/swiftcn/tooltip";
import { Browser } from "./browser";
import { Dock } from "./dock";
import { MenuBar } from "./menu-bar";
import { Settings } from "./settings";
import { Terminal } from "./terminal";
import { DesktopWindow } from "./window";
import {
    accents,
    apps,
    COMPACT_WIDTH,
    defaultSettings,
    DesktopContext,
    type AppId,
    type DesktopApi,
    type DesktopSettings,
    type Frame,
    type PaneId,
    type WindowState,
    windowKinds,
} from "./state";

/** the viewport as "width x height", so the snapshot only changes when the size does */
const subscribeResize = (onChange: () => void) => {
    window.addEventListener("resize", onChange);
    return () => window.removeEventListener("resize", onChange);
};
const readViewport = () => `${window.innerWidth}x${window.innerHeight}`;
const readServerViewport = () => null;

/**
 * A Mac-style desktop over the whole viewport: a menu bar, windows for the browser, System Settings and the terminal,
 * and the dock. Its controls are swiftcn components (themed through app/swiftcn.css, active while
 * [data-swiftcn] is on the page); the dock, switches and sliders are GlassyUI's, themed through data-lg-theme.
 */
export function Desktop() {
    const t = useTranslations("Desktop");
    const { resolvedTheme } = useTheme();
    const rootRef = useRef<HTMLDivElement>(null);

    // windows need the viewport, so they appear once mounted
    const size = useSyncExternalStore(subscribeResize, readViewport, readServerViewport);
    const viewport = useMemo(() => {
        if (!size) return null;
        const [width, height] = size.split("x").map(Number);
        return { width, height };
    }, [size]);
    // the browser starts open, with the portfolio in it; a window's frame is set where it first opens
    const [windows, setWindows] = useState<Record<AppId, WindowState>>(() => ({
        browser: { open: true, minimized: false, maximized: false, frame: null },
        settings: { open: false, minimized: false, maximized: false, frame: null },
        terminal: { open: false, minimized: false, maximized: false, frame: null },
    }));
    const [order, setOrder] = useState<AppId[]>(["terminal", "settings", "browser"]);
    const [settings, setSettings] = useState<DesktopSettings>(defaultSettings);
    const [pane, setPane] = useState<PaneId>("appearance");
    const browserReload = useRef<(() => void) | null>(null);
    const browserOpenInTab = useRef<(() => void) | null>(null);
    const browserNavigate = useRef<((path: string) => void) | null>(null);
    const [browserStart, setBrowserStart] = useState("/");

    // the accent tints swiftcn's controls, menus included, which Base UI portals to <body>
    useEffect(() => {
        const color = accents.find((a) => a.id === settings.accent)?.color;
        const root = document.documentElement;
        if (settings.accent === "blue" || !color) root.style.removeProperty("--tint");
        else root.style.setProperty("--tint", color);
        return () => {
            root.style.removeProperty("--tint");
        };
    }, [settings.accent]);

    const focus = useCallback((app: AppId) => {
        setOrder((current) => (current[current.length - 1] === app ? current : [...current.filter((a) => a !== app), app]));
    }, []);

    const patchWindow = useCallback((app: AppId, patch: Partial<WindowState>) => {
        setWindows((current) => ({ ...current, [app]: { ...current[app], ...patch } }));
    }, []);

    const openApp = useCallback(
        (app: AppId) => {
            patchWindow(app, { open: true, minimized: false });
            focus(app);
        },
        [focus, patchWindow],
    );

    const active = useMemo(() => {
        for (let i = order.length - 1; i >= 0; i--) {
            const w = windows[order[i]];
            if (w.open && !w.minimized) return order[i];
        }
        return null;
    }, [order, windows]);

    // actions that never change, so effects can depend on them without re-running on every render
    const actions = useMemo(
        () => ({
            closeApp: (app: AppId) => patchWindow(app, { open: false, minimized: false, maximized: false }),
            minimize: (app: AppId) => patchWindow(app, { minimized: true }),
            setFrame: (app: AppId, frame: Frame) => patchWindow(app, { frame }),
            setDragging: (dragging: boolean) => {
                if (dragging) rootRef.current?.setAttribute("data-dragging", "");
                else rootRef.current?.removeAttribute("data-dragging");
            },
            updateSettings: (patch: Partial<DesktopSettings>) => setSettings((current) => ({ ...current, ...patch })),
            reloadBrowser: () => browserReload.current?.(),
            registerBrowserReload: (reload: (() => void) | null) => {
                browserReload.current = reload;
            },
            registerBrowserNavigate: (navigate: ((path: string) => void) | null) => {
                browserNavigate.current = navigate;
            },
            openBrowserInTab: () => browserOpenInTab.current?.(),
            registerBrowserOpenInTab: (open: (() => void) | null) => {
                browserOpenInTab.current = open;
            },
        }),
        [patchWindow],
    );

    const api: DesktopApi = {
        ...actions,
        windows,
        order,
        active,
        compact: (viewport?.width ?? COMPACT_WIDTH) < COMPACT_WIDTH,
        settings,
        pane,
        openApp,
        focus,
        setPane,
        toggleMaximize: (app) => {
            if (!windowKinds[app].zoomable) return;
            setWindows((current) => ({ ...current, [app]: { ...current[app], maximized: !current[app].maximized } }));
            focus(app);
        },
        openInBrowser: (path) => {
            // a running browser navigates; a new one starts on the path
            if (windows.browser.open && browserNavigate.current) browserNavigate.current(path);
            else setBrowserStart(path);
            openApp("browser");
        },
        browserStart,
    };

    return (
        <DesktopContext.Provider value={api}>
            <TooltipProvider>
                <div
                    ref={rootRef}
                    data-swiftcn
                    data-desktop
                    data-lg-theme={resolvedTheme === "dark" ? "dark" : "light"}
                    role="application"
                    aria-label={t("label")}
                    className="fixed inset-0 z-45 overflow-hidden"
                >
                    <div aria-hidden data-wallpaper={settings.wallpaper} className="absolute inset-0 transition-[background] duration-500 dark:after:absolute dark:after:inset-0 dark:after:bg-black/35" />
                    <MenuBar />
                    {viewport
                        ? apps.map((app) =>
                              windows[app].open ? (
                                  <DesktopWindow key={app} app={app} viewport={viewport} zIndex={order.indexOf(app) + 1}>
                                      {app === "browser" ? <Browser /> : app === "settings" ? <Settings /> : <Terminal />}
                                  </DesktopWindow>
                              ) : null,
                          )
                        : null}
                    <Dock />
                </div>
            </TooltipProvider>
        </DesktopContext.Provider>
    );
}
