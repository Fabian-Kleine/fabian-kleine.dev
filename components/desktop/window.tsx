"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowsOutSimpleIcon } from "@phosphor-icons/react/ssr";

import { cn } from "@/components/swiftcn/lib/cn";
import { MinusIcon, XMarkIcon } from "@/components/swiftcn/lib/icons";
import { DOCK_PAD, initialFrame, MENU_BAR_HEIGHT, useDesktop, windowKinds, type AppId, type Frame } from "./state";

const MIN_WIDTH = 420;
const MIN_HEIGHT = 300;

/** how long zooming in or out takes, in ms; matches the transition in desktop.css */
const ZOOM_MS = 380;

/** controls inside a drag region still get their own clicks */
const INTERACTIVE = "button, a, input, textarea, select, [role='tab'], [role='slider'], [role='switch'], [role='combobox'], [role='radio'], [data-no-drag]";

/** the edges and corners a window resizes from: which sides of the frame each one moves */
type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
const edges: { edge: Edge; className: string }[] = [
    { edge: "n", className: "inset-x-3 -top-1 h-2 cursor-ns-resize" },
    { edge: "s", className: "inset-x-3 -bottom-1 h-2 cursor-ns-resize" },
    { edge: "e", className: "inset-y-3 -right-1 w-2 cursor-ew-resize" },
    { edge: "w", className: "inset-y-3 -left-1 w-2 cursor-ew-resize" },
    { edge: "ne", className: "-top-1 -right-1 size-4 cursor-nesw-resize" },
    { edge: "nw", className: "-top-1 -left-1 size-4 cursor-nwse-resize" },
    { edge: "se", className: "-right-1 -bottom-1 size-4 cursor-nwse-resize" },
    { edge: "sw", className: "-bottom-1 -left-1 size-4 cursor-nesw-resize" },
];

/**
 * A macOS window: rounded, on the window background, with the traffic lights in its top left corner.
 * The app inside marks its title bar and toolbar with [data-drag-region]: dragging there moves the window,
 * double-clicking it zooms. Its edges and corners resize it, as far as its kind (windowKinds) allows,
 * and zooming animates between its frame and the full screen. Below COMPACT_WIDTH it fills the screen.
 */
export function DesktopWindow({ app, viewport, zIndex, children }: { app: AppId; viewport: { width: number; height: number }; zIndex: number; children: ReactNode }) {
    const t = useTranslations("Desktop");
    const desktop = useDesktop();
    const state = desktop.windows[app];
    const kind = windowKinds[app];
    const isActive = desktop.active === app;
    const filled = state.maximized || desktop.compact;
    const drag = useRef<{ mode: "move" | Edge; pointer: { x: number; y: number }; frame: Frame } | null>(null);
    const rootRef = useRef<HTMLDivElement>(null);

    // keeps a window reachable when the viewport shrinks
    const { setFrame } = desktop;
    const frame = useMemo(() => state.frame ?? initialFrame(app, viewport.width, viewport.height), [app, state.frame, viewport]);
    useEffect(() => {
        const width = Math.min(frame.width, viewport.width - 16);
        const height = Math.min(frame.height, viewport.height - MENU_BAR_HEIGHT - 16);
        const x = Math.min(Math.max(frame.x, 8 - width + 120), viewport.width - 120);
        const y = Math.min(Math.max(frame.y, MENU_BAR_HEIGHT), viewport.height - 60);
        if (width !== frame.width || height !== frame.height || x !== frame.x || y !== frame.y) setFrame(app, { x, y, width, height });
    }, [app, frame, setFrame, viewport]);

    // zooming in or out turns on the frame transition in the same render that changes the frame, so only
    // zooming animates: never dragging, resizing or the viewport changing
    const wasMaximized = useRef(state.maximized);
    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!root || wasMaximized.current === state.maximized) return;
        wasMaximized.current = state.maximized;
        root.setAttribute("data-zooming", "");
        const timer = window.setTimeout(() => root.removeAttribute("data-zooming"), ZOOM_MS);
        return () => window.clearTimeout(timer);
    }, [state.maximized]);

    // a zoomed window fills the screen between the menu bar and the dock, as in macOS
    const dockArea = desktop.settings.dockSize + DOCK_PAD * 2 + 16;
    const style = desktop.compact
        ? { left: 0, top: MENU_BAR_HEIGHT, width: viewport.width, height: viewport.height - MENU_BAR_HEIGHT - dockArea + 8 }
        : state.maximized
          ? { left: 8, top: MENU_BAR_HEIGHT + 8, width: viewport.width - 16, height: viewport.height - MENU_BAR_HEIGHT - dockArea - 8 }
          : { left: frame.x, top: frame.y, width: frame.width, height: frame.height };

    const start = (event: React.PointerEvent, mode: "move" | Edge) => {
        if (event.button !== 0 || filled) return;
        event.preventDefault();
        event.stopPropagation();
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
        drag.current = { mode, pointer: { x: event.clientX, y: event.clientY }, frame };
        desktop.setDragging(true);
    };

    const move = (event: React.PointerEvent) => {
        const d = drag.current;
        if (!d) return;
        const dx = event.clientX - d.pointer.x;
        const dy = event.clientY - d.pointer.y;
        const f = d.frame;
        if (d.mode === "move") {
            // the title bar never slides under the menu bar or off the screen
            const x = Math.min(Math.max(f.x + dx, 8 - f.width + 120), viewport.width - 120);
            const y = Math.min(Math.max(f.y + dy, MENU_BAR_HEIGHT), viewport.height - 60);
            desktop.setFrame(app, { ...f, x, y });
            return;
        }
        let { x, y, width, height } = f;
        if (d.mode.includes("e")) width = Math.min(Math.max(f.width + dx, MIN_WIDTH), viewport.width - f.x - 4);
        if (d.mode.includes("w")) {
            // the right edge stays put while the left one moves
            const left = Math.min(Math.max(f.x + dx, 4), f.x + f.width - MIN_WIDTH);
            width = f.x + f.width - left;
            x = left;
        }
        if (d.mode.includes("s")) height = Math.min(Math.max(f.height + dy, MIN_HEIGHT), viewport.height - f.y - 4);
        if (d.mode.includes("n")) {
            const top = Math.min(Math.max(f.y + dy, MENU_BAR_HEIGHT), f.y + f.height - MIN_HEIGHT);
            height = f.y + f.height - top;
            y = top;
        }
        desktop.setFrame(app, { x, y, width, height });
    };

    const end = () => {
        if (!drag.current) return;
        drag.current = null;
        desktop.setDragging(false);
    };

    const zoomable = kind.zoomable && !desktop.compact;
    const handles = filled ? [] : kind.resize === "both" ? edges : edges.filter(({ edge }) => edge === "n" || edge === "s");

    return (
        // the outer frame holds the resize handles, which reach a little past the window's edge as in macOS;
        // the inner surface is the rounded, clipped window
        <div
            ref={rootRef}
            role="dialog"
            aria-label={t(`apps.${app}`)}
            data-desktop-window
            data-active={isActive || undefined}
            data-minimized={state.minimized || undefined}
            style={{ ...style, zIndex }}
            onPointerDownCapture={() => desktop.focus(app)}
            onFocusCapture={() => desktop.focus(app)}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            className={cn(
                "group/window absolute",
                "animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none",
                // minimizing shrinks the window into the dock; it stays mounted so the browser keeps its page
                "origin-bottom data-minimized:pointer-events-none data-minimized:invisible data-minimized:translate-y-[40vh] data-minimized:scale-[0.15] data-minimized:opacity-0",
            )}
        >
            <div
                className={cn("relative flex size-full flex-col overflow-hidden bg-window text-label shadow-sheet", desktop.compact ? "rounded-none" : "rounded-window")}
                onPointerDown={(event) => {
                    const target = event.target as HTMLElement;
                    if (target.closest("[data-drag-region]") && !target.closest(INTERACTIVE)) start(event, "move");
                }}
                onDoubleClick={(event) => {
                    const target = event.target as HTMLElement;
                    if (zoomable && target.closest("[data-drag-region]") && !target.closest(INTERACTIVE)) desktop.toggleMaximize(app);
                }}
            >
                <TrafficLights app={app} zoomable={zoomable} />
                {children}
            </div>
            {handles.map(({ edge, className }) => (
                <div key={edge} aria-hidden className={cn("absolute z-10", className)} onPointerDown={(event) => start(event, edge)} />
            ))}
        </div>
    );
}

/** close, minimize and zoom; grey in a background window until the pointer is over them, as in macOS */
function TrafficLights({ app, zoomable }: { app: AppId; zoomable: boolean }) {
    const t = useTranslations("Desktop.window");
    const desktop = useDesktop();
    const light = cn(
        "flex size-3 items-center justify-center rounded-full text-black/60 outline-none",
        "shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.12)] focus-visible:sw-focus-ring",
        "[&_svg]:size-2 [&_svg]:opacity-0 group-hover/lights:[&_svg]:opacity-100 focus-visible:[&_svg]:opacity-100",
    );
    // grey until the window is active or the pointer is over the lights
    const idle = "bg-fill-secondary";

    return (
        <div data-no-drag className="group/lights absolute top-[18px] left-[18px] z-20 flex items-center gap-2">
            <button type="button" aria-label={t("close")} className={cn(light, idle, "group-hover/lights:bg-system-red group-data-active/window:bg-system-red")} onClick={() => desktop.closeApp(app)}>
                <XMarkIcon strokeWidth={2.5} />
            </button>
            <button type="button" aria-label={t("minimize")} className={cn(light, idle, "group-hover/lights:bg-system-yellow group-data-active/window:bg-system-yellow")} onClick={() => desktop.minimize(app)}>
                <MinusIcon strokeWidth={2.5} />
            </button>
            <button
                type="button"
                aria-label={t("zoom")}
                disabled={!zoomable}
                className={cn(light, idle, "group-hover/lights:bg-system-green group-data-active/window:bg-system-green disabled:bg-fill-secondary")}
                onClick={() => desktop.toggleMaximize(app)}
            >
                <ArrowsOutSimpleIcon weight="bold" />
            </button>
        </div>
    );
}
