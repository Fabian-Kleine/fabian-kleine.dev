"use client";

import { useCallback, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { CompassIcon, GearSixIcon, TerminalIcon } from "@phosphor-icons/react/ssr";

import { GlassDock, GlassDockItem, GlassDockSeparator } from "@/components/glassyui/glass-dock";
import { TechIcon } from "@/components/tech-icon";
import { DOCK_GAP, DOCK_PAD, useDesktop, type AppId } from "./state";

/** how far from the pointer icons still grow, in icon widths */
const REACH = 3;

/**
 * GlassyUI's dock with macOS magnification: icons grow under the pointer and their neighbours a little
 * less, falling off over REACH icon widths. Each icon's distance is measured from where it sits at rest
 * (the dock grows around its centre), so the growth never feeds back into itself. The scale goes into
 * the dock item's own --lg-dock-scale, so moving the pointer re-renders nothing.
 */
export function Dock() {
    const t = useTranslations("Desktop.apps");
    const desktop = useDesktop();
    const { dockSize, magnification, magnificationScale, indicators } = desktop.settings;
    const dockRef = useRef<HTMLDivElement>(null);
    /** each icon's centre at rest, relative to the dock's centre */
    const rest = useRef<number[]>([]);

    const items = useCallback(() => Array.from(dockRef.current?.querySelectorAll<HTMLElement>(".lg-dock-item") ?? []), []);

    const reset = useCallback(() => {
        for (const item of items()) item.style.removeProperty("--lg-dock-scale");
    }, [items]);

    // measures the resting layout whenever it can change: on mount, on resize and when the size setting moves
    useEffect(() => {
        const measure = () => {
            const dock = dockRef.current;
            if (!dock) return;
            reset();
            const box = dock.getBoundingClientRect();
            const centre = box.left + box.width / 2;
            rest.current = items().map((item) => {
                const r = item.getBoundingClientRect();
                return r.left + r.width / 2 - centre;
            });
        };
        measure();
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
    }, [dockSize, items, reset]);

    useEffect(() => {
        if (!magnification) reset();
    }, [magnification, reset]);

    const magnify = (event: React.PointerEvent) => {
        if (!magnification || event.pointerType !== "mouse" || !dockRef.current) return;
        const box = dockRef.current.getBoundingClientRect();
        const pointer = event.clientX - (box.left + box.width / 2);
        const reach = dockSize * REACH;
        items().forEach((item, i) => {
            const distance = Math.abs(pointer - (rest.current[i] ?? 0));
            const falloff = distance >= reach ? 0 : Math.cos((distance / reach) * (Math.PI / 2)) ** 2;
            item.style.setProperty("--lg-dock-scale", String(1 + (magnificationScale - 1) * falloff));
        });
    };

    const open = (app: AppId) => {
        const state = desktop.windows[app];
        if (state.open && !state.minimized && desktop.active === app) return;
        desktop.openApp(app);
    };

    const running = (app: AppId) => indicators && desktop.windows[app].open;

    return (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 z-[1000] flex justify-center">
            <GlassDock
                ref={dockRef}
                onPointerMove={magnify}
                onPointerLeave={reset}
                // the icons grow upward out of the shelf, so they sit on its bottom edge
                className="pointer-events-auto items-end"
                style={{ "--lg-dock-size": `${dockSize}px`, "--lg-dock-pad": `${DOCK_PAD}px`, "--lg-dock-gap": `${DOCK_GAP}px` } as React.CSSProperties}
            >
                <GlassDockItem label={t("browser")} active={running("browser")} onClick={() => open("browser")}>
                    <AppIcon className="bg-linear-to-b from-system-cyan to-system-blue">
                        <CompassIcon weight="fill" />
                    </AppIcon>
                </GlassDockItem>
                <GlassDockItem label={t("settings")} active={running("settings")} onClick={() => open("settings")}>
                    <AppIcon className="bg-linear-to-b from-system-gray/70 to-system-gray">
                        <GearSixIcon weight="fill" />
                    </AppIcon>
                </GlassDockItem>
                <GlassDockItem label={t("terminal")} active={running("terminal")} onClick={() => open("terminal")}>
                    {/* black in both themes, as Terminal's icon is */}
                    <AppIcon className="bg-black bg-linear-to-b from-system-gray/45 to-transparent">
                        <TerminalIcon weight="bold" />
                    </AppIcon>
                </GlassDockItem>
                <GlassDockSeparator />
                <GlassDockItem asChild label={t("github")}>
                    <a href="https://github.com/Fabian-Kleine" target="_blank" rel="noreferrer">
                        {/* the GitHub mark follows the theme (TechIcon's auto mode), so the tile does too */}
                        <AppIcon className="bg-content">
                            <TechIcon name="GitHub" icon="github" size={64} className="size-[62%]" />
                        </AppIcon>
                    </a>
                </GlassDockItem>
            </GlassDock>
        </div>
    );
}

/** app artwork: a rounded square with a glyph, in the proportions of a macOS icon */
function AppIcon({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <span
            aria-hidden
            className={`flex size-full items-center justify-center rounded-[22.5%] text-white shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.12),0_2px_6px_rgb(0_0_0/0.2)] [&>svg]:size-[62%] ${className ?? ""}`}
        >
            {children}
        </span>
    );
}
