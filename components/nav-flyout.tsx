"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { CaretDownIcon } from "@phosphor-icons/react/ssr";

import { cn } from "@/lib/utils";

/** `download` is the link text of its download entry, e.g. "Download PowerToys Game Guard" */
type FlyoutApp = { title: string; route: string; icon: string; download: string };

type NavFlyoutProps = {
    href: string;
    label: string;
    /** the nav link's class, shared with the other top-level links */
    linkClassName: string;
    apps: FlyoutApp[];
    labels: { toggle: string; explore: string; download: string; more: string; all: string };
    githubUrl: string;
};

// true once hydrated on the client, where the scrim can go into document.body
const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

// Apple opens a menu only once the pointer rests on its trigger, so passing over the bar opens nothing
const OPEN_DELAY = 120;
// and keeps it while the pointer cuts across the bar on its way into the panel
const CLOSE_DELAY = 150;

/**
 * A top-level nav item with Apple's global nav flyout: hovering it (or its chevron button, shown on keyboard focus)
 * opens a full-width panel under the bar and dims and blurs the page behind it. Its first column lists the apps in
 * large type, the others hold small links. On touch screens the first tap opens it instead of following the link.
 */
export function NavFlyout({ href, label, linkClassName, apps, labels, githubUrl }: NavFlyoutProps) {
    const [open, setOpen] = useState(false);
    const timer = useRef<number | undefined>(undefined);
    const pointer = useRef<string>("mouse");
    const button = useRef<HTMLButtonElement>(null);

    const mounted = useHydrated();
    useEffect(() => () => window.clearTimeout(timer.current), []);

    const show = () => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setOpen(true), OPEN_DELAY);
    };
    const hide = () => {
        window.clearTimeout(timer.current);
        setOpen(false);
    };
    const leave = () => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
    };

    const small = "text-xs font-semibold text-foreground/80 transition-colors duration-320 ease-[cubic-bezier(0.4,0,0.6,1)] hover:text-foreground focus-visible:focus-ring rounded-control";
    const column = "text-xs text-muted-foreground";
    let item = 0;
    const next = () => ({ "data-flyout-item": true, style: { "--i": item++ } as React.CSSProperties });

    return (
        <li
            className="flex h-11 items-center"
            data-flyout-open={open || undefined}
            onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                if (open) window.clearTimeout(timer.current);
                else show();
            }}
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
                        setOpen(true);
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
                aria-controls="nav-flyout-apps"
                onClick={() => (open ? hide() : setOpen(true))}
                className="-mr-5 ml-1 flex size-4 items-center justify-center rounded-control text-foreground/80 opacity-0 transition-opacity duration-240 ease-[cubic-bezier(0.4,0,0.6,1)] focus-visible:opacity-100 focus-visible:focus-ring"
            >
                <CaretDownIcon weight="bold" className={cn("size-3 transition-transform", open && "-scale-y-100")} />
                <span className="sr-only">{labels.toggle}</span>
            </button>

            {/* the header is sticky, so it holds the panel: absolute and full width right under the bar */}
            <div
                id="nav-flyout-apps"
                data-open={open || undefined}
                className={cn(
                    "nav-flyout absolute inset-x-0 top-full border-b border-foreground/8 bg-background",
                    open ? "visible opacity-100" : "invisible opacity-0",
                )}
            >
                <div className="mx-auto grid max-w-[1024px] gap-x-16 gap-y-8 px-5 pt-10 pb-16 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] sm:px-6">
                    <div className="flex flex-col gap-3">
                        <p {...next()} className={column}>{labels.explore}</p>
                        <ul className="flex flex-col gap-2">
                            {apps.map((app) => (
                                <li key={app.route} {...next()}>
                                    <Link
                                        href={`/apps/${app.route}`}
                                        onClick={hide}
                                        className="flex items-center gap-3 rounded-control text-2xl font-semibold tracking-[0.009em] text-foreground/88 transition-colors duration-320 ease-[cubic-bezier(0.4,0,0.6,1)] hover:text-foreground focus-visible:focus-ring"
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={app.icon} alt="" className="size-8 flex-none" />
                                        {app.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="flex flex-col gap-3">
                        <p {...next()} className={column}>{labels.download}</p>
                        <ul className="flex flex-col gap-2.5">
                            {apps.map((app) => (
                                <li key={app.route} {...next()}>
                                    <Link href={`/apps/${app.route}#download`} onClick={hide} className={small}>
                                        {app.download}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="flex flex-col gap-3">
                        <p {...next()} className={column}>{labels.more}</p>
                        <ul className="flex flex-col gap-2.5">
                            <li {...next()}>
                                <Link href={href} onClick={hide} className={small}>{labels.all}</Link>
                            </li>
                            <li {...next()}>
                                <a href={githubUrl} target="_blank" rel="noopener noreferrer" className={small}>GitHub</a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* the page behind the open menu, dimmed and blurred; outside the header, whose backdrop filter would
                otherwise hold a fixed layer to its own box */}
            {mounted && createPortal(
                <div
                    aria-hidden
                    data-open={open || undefined}
                    onClick={hide}
                    // React counts the portal as part of this item, so reaching the scrim is no pointerleave of it
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") leave(); }}
                    className={cn(
                        "nav-flyout-scrim fixed inset-0 z-35 bg-black/10 backdrop-blur-xl dark:bg-black/40",
                        open ? "visible opacity-100" : "invisible opacity-0",
                    )}
                />,
                document.body,
            )}
        </li>
    );
}
