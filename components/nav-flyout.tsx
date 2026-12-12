"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { create } from "zustand";
import { CaretDownIcon } from "@phosphor-icons/react/ssr";

import { cn } from "@/lib/utils";

/** a link in the panel; `icon` (an image URL) shows before it in the large first column */
export type FlyoutLink = { label: string; href: string; icon?: string; external?: boolean };
export type FlyoutColumn = { heading: string; links: FlyoutLink[] };

type NavFlyoutProps = {
    /** names the menu in the shared state and its panel for the chevron button's aria-controls */
    id: string;
    href: string;
    label: string;
    /** the chevron button's label, e.g. "Show apps" */
    toggle: string;
    /** the nav link's class, shared with the other top-level links */
    linkClassName: string;
    /** the first column, in large type */
    primary: FlyoutColumn;
    /** the columns after it, in small type */
    columns: FlyoutColumn[];
};

/** which menu is open, shared by all flyouts so moving between them keeps one panel open; and each menu's height */
const useNavMenu = create<{ open: string | null; heights: Record<string, number> }>(() => ({ open: null, heights: {} }));

// Apple opens a menu only once the pointer rests on its trigger, so passing over the bar opens nothing
const OPEN_DELAY = 120;
// and keeps it while the pointer cuts across the bar on its way into the panel, or over to the next menu
const CLOSE_DELAY = 150;
// one timer for all flyouts: reaching the next one cancels the previous one's close
let timer: number | undefined;

const setMenu = (open: string | null) => {
    window.clearTimeout(timer);
    useNavMenu.setState({ open });
};
/** closes whichever flyout is open, e.g. when the search opens */
export const closeNavFlyouts = () => setMenu(null);
const enter = (id: string) => {
    window.clearTimeout(timer);
    // with a menu already open the next one replaces it at once, the panel only resizing
    if (useNavMenu.getState().open) setMenu(id);
    else timer = window.setTimeout(() => setMenu(id), OPEN_DELAY);
};
const leave = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => setMenu(null), CLOSE_DELAY);
};

// true once hydrated on the client, where the scrim can go into document.body
const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/**
 * A top-level nav item with Apple's global nav flyout: hovering it (or its chevron button, shown on keyboard focus)
 * opens a full-width panel under the bar and dims and blurs the page behind it. Its first column lists its main
 * entries in large type, the others hold small links. On touch screens the first tap opens it instead of following
 * the link. The panel's background is the shared `NavFlyoutBackdrop`, so going from one menu to another only
 * resizes it while their entries cross-fade.
 */
export function NavFlyout({ id, href, label, toggle, linkClassName, primary, columns }: NavFlyoutProps) {
    const open = useNavMenu((s) => s.open === id);
    const pointer = useRef<string>("mouse");
    const button = useRef<HTMLButtonElement>(null);
    const panel = useRef<HTMLDivElement>(null);

    // the backdrop takes the open menu's height
    useEffect(() => {
        const el = panel.current;
        if (!el) return;
        const observer = new ResizeObserver(() => {
            useNavMenu.setState((s) => ({ heights: { ...s.heights, [id]: el.offsetHeight } }));
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, [id]);

    const hide = () => {
        if (useNavMenu.getState().open === id) setMenu(null);
    };

    const small = "text-xs font-semibold text-foreground/80 transition-colors duration-320 ease-[cubic-bezier(0.4,0,0.6,1)] hover:text-foreground focus-visible:focus-ring rounded-control";
    const column = "text-xs text-muted-foreground";
    let item = 0;
    const next = () => ({ "data-flyout-item": true, style: { "--i": item++ } as React.CSSProperties });

    return (
        <li
            className="flex h-11 items-center"
            data-flyout-open={open || undefined}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") enter(id); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") leave(); }}
            onKeyDown={(e) => {
                if (e.key === "Escape" && open) {
                    hide();
                    button.current?.focus();
                }
            }}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) hide();
            }}
        >
            <Link
                href={href}
                className={linkClassName}
                onPointerDown={(e) => { pointer.current = e.pointerType; }}
                onClick={(e) => {
                    // a touch has no hover, so its first tap shows the menu
                    if (pointer.current !== "mouse" && !open) {
                        e.preventDefault();
                        setMenu(id);
                    } else {
                        hide();
                    }
                }}
            >
                {label}
            </Link>
            <button
                ref={button}
                type="button"
                aria-expanded={open}
                aria-controls={`nav-flyout-${id}`}
                onClick={() => (open ? hide() : setMenu(id))}
                className="-mr-5 ml-1 flex size-4 items-center justify-center rounded-control text-foreground/80 opacity-0 transition-opacity duration-240 ease-[cubic-bezier(0.4,0,0.6,1)] focus-visible:opacity-100 focus-visible:focus-ring"
            >
                <CaretDownIcon weight="bold" className={cn("size-3 transition-transform", open && "-scale-y-100")} />
                <span className="sr-only">{toggle}</span>
            </button>

            {/* the header is sticky, so it holds the panel: absolute and full width right under the bar, over the
                shared backdrop */}
            <div
                ref={panel}
                id={`nav-flyout-${id}`}
                data-open={open || undefined}
                className={cn(
                    "nav-flyout absolute inset-x-0 top-full z-1",
                    open ? "visible opacity-100" : "invisible opacity-0",
                )}
            >
                <div className="mx-auto grid max-w-[1024px] gap-x-16 gap-y-8 px-5 pt-10 pb-16 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] sm:px-6">
                    <div className="flex flex-col gap-3">
                        <p {...next()} className={column}>{primary.heading}</p>
                        <ul className="flex flex-col gap-2">
                            {primary.links.map((link) => (
                                <li key={link.href} {...next()}>
                                    <Link
                                        href={link.href}
                                        onClick={hide}
                                        className="flex items-center gap-3 rounded-control text-2xl font-semibold tracking-[0.009em] text-foreground/88 transition-colors duration-320 ease-[cubic-bezier(0.4,0,0.6,1)] hover:text-foreground focus-visible:focus-ring"
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        {link.icon && <img src={link.icon} alt="" className="size-8 flex-none" />}
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    {columns.map((col) => (
                        <div key={col.heading} className="flex flex-col gap-3">
                            <p {...next()} className={column}>{col.heading}</p>
                            <ul className="flex flex-col gap-2.5">
                                {col.links.map((link) => (
                                    <li key={link.href} {...next()}>
                                        {link.external ? (
                                            <a href={link.href} target="_blank" rel="noopener noreferrer" className={small}>{link.label}</a>
                                        ) : (
                                            <Link href={link.href} onClick={hide} className={small}>{link.label}</Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </li>
    );
}

/**
 * The flyouts' shared panel background, growing to the open menu's height and resizing when another one takes
 * over, plus the dimmed and blurred page behind it. Goes in the header once, beside the nav.
 */
export function NavFlyoutBackdrop() {
    const height = useNavMenu((s) => (s.open ? s.heights[s.open] ?? 0 : 0));
    const open = useNavMenu((s) => s.open !== null);
    const mounted = useHydrated();
    useEffect(() => () => window.clearTimeout(timer), []);

    return (
        <>
            <div
                aria-hidden
                data-open={open || undefined}
                style={{ height }}
                className={cn(
                    "nav-flyout-bg absolute inset-x-0 top-full border-b border-foreground/8 bg-background",
                    open ? "visible" : "invisible",
                )}
            />
            {/* outside the header, whose backdrop filter would otherwise hold a fixed layer to its own box */}
            {mounted && createPortal(
                <div
                    aria-hidden
                    data-open={open || undefined}
                    onClick={closeNavFlyouts}
                    // over the page, the pointer has left the menus
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") leave(); }}
                    className={cn(
                        "nav-flyout-scrim fixed inset-0 z-35 bg-black/10 backdrop-blur-xl dark:bg-black/40",
                        open ? "visible opacity-100" : "invisible opacity-0",
                    )}
                />,
                document.body,
            )}
        </>
    );
}
