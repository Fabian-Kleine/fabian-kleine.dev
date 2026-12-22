"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowClockwiseIcon, ArrowSquareOutIcon, CaretLeftIcon, CaretRightIcon, GlobeSimpleXIcon, LockSimpleIcon } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/swiftcn/button";
import { ContentUnavailable } from "@/components/swiftcn/content-unavailable";
import { TextField } from "@/components/swiftcn/text-field";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/swiftcn/tooltip";
import { useDesktop } from "./state";

/** the site's own host also counts as this browser's, so fabian-kleine.dev/... typed on a preview deployment opens locally */
const siteHost = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://fabian-kleine.dev").hostname;

/** what the address field shows while it isn't being edited: the host and path, as Safari does */
function displayAddress(href: string) {
    try {
        const url = new URL(href);
        const path = url.pathname === "/" ? "" : url.pathname;
        return `${siteHost}${path}${url.search}${url.hash}`;
    } catch {
        return href;
    }
}

/** an address typed by the visitor, as a URL: a full URL, a host, or a path on this site */
function parseAddress(input: string): URL | null {
    const text = input.trim();
    if (!text) return null;
    try {
        if (/^[a-z][a-z\d+.-]*:\/\//i.test(text)) return new URL(text);
        if (!text.startsWith("/") && /^[^\s/]+\.[a-z]{2,}(\/|$)/i.test(text)) return new URL(`https://${text}`);
        return new URL(text.startsWith("/") ? text : `/${text}`, window.location.origin);
    } catch {
        return null;
    }
}

/**
 * A small browser that shows the portfolio in a same-origin iframe. It only opens this site: other
 * addresses get a page offering a real tab, so nothing third-party loads in here. It keeps its own
 * back and forward list, since the iframe's own history.back() would leave the desktop when there is
 * nothing to go back to; its own navigations replace the entry instead of adding to the tab's history.
 */
export function Browser() {
    const t = useTranslations("Desktop.browser");
    const tApps = useTranslations("Desktop.apps");
    const desktop = useDesktop();
    const frameRef = useRef<HTMLIFrameElement>(null);
    const [history, setHistory] = useState<{ entries: string[]; index: number }>({ entries: [], index: -1 });
    const historyRef = useRef(history);
    const pending = useRef<number | null>(null);
    const [blocked, setBlocked] = useState<URL | null>(null);
    const [editing, setEditing] = useState<string | null>(null);

    const current = history.entries[history.index] ?? "";

    const commit = useCallback((next: { entries: string[]; index: number }) => {
        historyRef.current = next;
        setHistory(next);
    }, []);

    // follows the iframe's location, including the site's client-side navigations, which fire no load event
    useEffect(() => {
        const read = () => {
            let href: string;
            try {
                href = frameRef.current?.contentWindow?.location.href ?? "";
            } catch {
                return; // a cross-origin page; this browser never opens one itself
            }
            if (!href || href === "about:blank") return;
            const { entries, index } = historyRef.current;
            if (href === entries[index]) return;
            const target = pending.current;
            pending.current = null;
            if (target !== null && entries[target] === href) commit({ entries, index: target });
            else commit({ entries: [...entries.slice(0, index + 1), href], index: index + 1 });
        };
        const timer = window.setInterval(read, 300);
        return () => window.clearInterval(timer);
    }, [commit]);

    // a click into the page focuses the iframe, which takes the events away from the desktop; this brings the window forward
    const { focus } = desktop;
    useEffect(() => {
        const onBlur = () => window.setTimeout(() => document.activeElement === frameRef.current && focus("browser"));
        window.addEventListener("blur", onBlur);
        return () => window.removeEventListener("blur", onBlur);
    }, [focus]);

    const load = (href: string) => {
        setBlocked(null);
        frameRef.current?.contentWindow?.location.replace(href);
    };

    const go = (offset: -1 | 1) => {
        const target = history.index + offset;
        const href = history.entries[target];
        if (!href) return;
        pending.current = target;
        load(href);
    };

    const reload = useCallback(() => frameRef.current?.contentWindow?.location.reload(), []);
    const openInTab = useCallback(() => {
        const href = blocked?.href ?? historyRef.current.entries[historyRef.current.index];
        if (href) window.open(href, "_blank", "noopener,noreferrer");
    }, [blocked]);

    const { registerBrowserReload, registerBrowserOpenInTab, registerBrowserNavigate } = desktop;
    useEffect(() => {
        registerBrowserReload(reload);
        registerBrowserOpenInTab(openInTab);
        registerBrowserNavigate((path) => {
            setBlocked(null);
            frameRef.current?.contentWindow?.location.replace(new URL(path, window.location.origin).href);
        });
        return () => {
            registerBrowserReload(null);
            registerBrowserOpenInTab(null);
            registerBrowserNavigate(null);
        };
    }, [openInTab, registerBrowserNavigate, registerBrowserOpenInTab, registerBrowserReload, reload]);
    // the iframe's first page; later pages go through its location, so React never resets it
    const [start] = useState(desktop.browserStart);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const url = editing === null ? null : parseAddress(editing);
        setEditing(null);
        (document.activeElement as HTMLElement | null)?.blur();
        if (!url) return;
        if (url.origin === window.location.origin || url.hostname === siteHost || url.hostname === `www.${siteHost}`) {
            load(new URL(`${url.pathname}${url.search}${url.hash}`, window.location.origin).href);
        } else {
            setBlocked(url);
        }
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div data-drag-region className="flex h-12 shrink-0 items-center gap-1 pr-3 pl-[86px]">
                <ToolbarButton label={t("back")} disabled={history.index <= 0} onClick={() => go(-1)}>
                    <CaretLeftIcon weight="bold" />
                </ToolbarButton>
                <ToolbarButton label={t("forward")} disabled={history.index >= history.entries.length - 1} onClick={() => go(1)}>
                    <CaretRightIcon weight="bold" />
                </ToolbarButton>
                <form role="search" onSubmit={submit} className="mx-2 flex min-w-0 flex-1 justify-center">
                    <div className="relative w-full max-w-[560px]">
                        {editing === null ? (
                            <LockSimpleIcon aria-hidden weight="fill" className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-secondary-label" />
                        ) : null}
                        <TextField
                            size="large"
                            aria-label={t("address")}
                            placeholder={t("placeholder")}
                            spellCheck={false}
                            autoComplete="off"
                            value={editing ?? displayAddress(blocked?.href ?? current)}
                            onFocus={(event) => {
                                setEditing(blocked?.href ?? current);
                                requestAnimationFrame(() => event.target.select());
                            }}
                            onBlur={() => setEditing(null)}
                            onChange={(event) => setEditing(event.target.value)}
                            onKeyDown={(event) => event.key === "Escape" && (event.currentTarget as HTMLInputElement).blur()}
                            className={editing === null ? "bg-fill pl-7 text-center shadow-none" : "bg-field"}
                        />
                    </div>
                </form>
                <ToolbarButton label={t("reload")} onClick={reload}>
                    <ArrowClockwiseIcon weight="bold" />
                </ToolbarButton>
                <ToolbarButton label={t("openInTab")} onClick={openInTab}>
                    <ArrowSquareOutIcon weight="bold" />
                </ToolbarButton>
            </div>
            <div className="relative min-h-0 flex-1 border-t border-separator bg-content">
                <iframe ref={frameRef} src={start} title={tApps("browser")} className="size-full border-0 bg-content" />
                {blocked ? (
                    <div className="absolute inset-0 bg-content">
                        <ContentUnavailable
                            icon={<GlobeSimpleXIcon />}
                            title={t("blockedTitle")}
                            description={t("blockedText", { host: blocked.hostname })}
                            actions={
                                <>
                                    <Button variant="bordered" onClick={() => setBlocked(null)}>
                                        {t("blockedBack")}
                                    </Button>
                                    <Button variant="prominent" onClick={openInTab}>
                                        {t("blockedAction")}
                                    </Button>
                                </>
                            }
                        />
                    </div>
                ) : null}
            </div>
        </div>
    );
}

function ToolbarButton({ label, children, ...props }: { label: string; children: React.ReactNode; disabled?: boolean; onClick?: () => void }) {
    return (
        <Tooltip>
            <TooltipTrigger render={<Button variant="plain" shape="circle" size="regular" aria-label={label} className="text-secondary-label hover:not-disabled:text-label" {...props} />}>
                {children}
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
        </Tooltip>
    );
}
