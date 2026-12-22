"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { Command } from "cmdk";
import {
    AppWindowIcon,
    ArrowRightIcon,
    DesktopIcon,
    EnvelopeSimpleIcon,
    FolderIcon,
    GithubLogoIcon,
    HouseIcon,
    MagnifyingGlassIcon,
    MoonIcon,
    StarIcon,
    SunIcon,
    TranslateIcon,
    UserIcon,
} from "@phosphor-icons/react/ssr";

import ContactDialog from "@/components/contact-dialog";
import { closeNavFlyouts } from "@/components/nav-flyout";
import { locales } from "@/i18n/config";
import { setLocale } from "@/i18n/actions";
import { GITHUB_URL } from "@/lib/nav";
import { cn } from "@/lib/utils";

type Entry = { title: string; route: string; description: string };
type Action = { label: string; icon: React.ElementType; run: () => void; keywords?: string; checked?: boolean };

// true once hydrated on the client, where the scrim can go into document.body
const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/**
 * Apple's global nav search: the magnifier in the bar opens a full-width panel under it with a large input and
 * Quick Links, fades the nav links out and dims and blurs the page. Typing filters pages, projects, apps and
 * settings (theme, language) in the same list. Cmd/Ctrl+K toggles it, Escape closes it.
 */
export function CommandMenu({ projects, apps }: { projects: Entry[]; apps: Entry[] }) {
    const t = useTranslations("Search");
    const tl = useTranslations("LocaleSwitcher");
    const router = useRouter();
    const locale = useLocale();
    const { setTheme } = useTheme();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    // the first entry is only highlighted once there is a query or the arrow keys were used, as on apple.com
    const [navigated, setNavigated] = useState(false);
    const [contactOpen, setContactOpen] = useState(false);
    const [, startTransition] = useTransition();
    const input = useRef<HTMLInputElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const mounted = useHydrated();

    const show = () => {
        closeNavFlyouts();
        setQuery("");
        setNavigated(false);
        setOpen(true);
    };
    const hide = () => setOpen(false);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                if (open) hide();
                else show();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open]);

    // the panel turns visible at once on open, so the input can take focus on the next frame
    useEffect(() => {
        if (!open) return;
        const frame = requestAnimationFrame(() => input.current?.focus());
        return () => cancelAnimationFrame(frame);
    }, [open]);

    const run = (action: () => void) => {
        hide();
        action();
    };
    const go = (href: string) => run(() => router.push(href));

    const pages: Action[] = [
        { label: t("home"), icon: HouseIcon, run: () => go("/") },
        { label: t("projects"), icon: FolderIcon, run: () => go("/projects") },
        { label: t("apps"), icon: AppWindowIcon, run: () => go("/apps") },
        { label: t("about"), icon: UserIcon, run: () => go("/#about") },
        { label: t("expertise"), icon: StarIcon, run: () => go("/#expertise") },
    ];
    const contact: Action = { label: t("contact"), icon: EnvelopeSimpleIcon, run: () => run(() => setContactOpen(true)) };
    const actions: Action[] = [
        contact,
        { label: "GitHub", icon: GithubLogoIcon, run: () => run(() => window.open(GITHUB_URL, "_blank", "noopener,noreferrer")) },
    ];
    const appearance: Action[] = [
        { label: t("light"), icon: SunIcon, run: () => run(() => setTheme("light")) },
        { label: t("dark"), icon: MoonIcon, run: () => run(() => setTheme("dark")) },
        { label: t("system"), icon: DesktopIcon, run: () => run(() => setTheme("system")) },
    ];
    const languages: Action[] = locales.map((l) => ({
        label: tl(l),
        icon: TranslateIcon,
        checked: l === locale,
        run: () => run(() => startTransition(() => setLocale(l))),
    }));
    // Apple's five Quick Links
    const quickLinks = [...pages.slice(1), contact];

    const groups: { heading: string; items: Action[] }[] = query
        ? [
              { heading: t("pages"), items: pages },
              {
                  heading: t("projectsGroup"),
                  items: projects.map((p) => ({ label: p.title, keywords: p.description, icon: FolderIcon, run: () => go(`/projects/${p.route}`) })),
              },
              {
                  heading: t("appsGroup"),
                  items: apps.map((a) => ({ label: a.title, keywords: a.description, icon: AppWindowIcon, run: () => go(`/apps/${a.route}`) })),
              },
              { heading: t("actions"), items: actions },
              { heading: t("appearance"), items: appearance },
              { heading: tl("label"), items: languages },
          ]
        : [{ heading: t("quickLinks"), items: quickLinks.map((a) => ({ ...a, icon: ArrowRightIcon })) }];

    let item = 0;
    const next = () => ({ "data-flyout-item": true, style: { "--i": item++ } as React.CSSProperties });

    return (
        <div
            className="contents"
            onKeyDown={(e) => {
                if (e.key === "Escape" && open) {
                    hide();
                    trigger.current?.focus();
                }
            }}
            onBlur={(e) => {
                // a click on a blank part of the panel moves focus nowhere; only leaving it for another control closes it
                if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) hide();
            }}
        >
            <button
                ref={trigger}
                type="button"
                aria-expanded={open}
                aria-controls="site-search"
                onClick={() => (open ? hide() : show())}
                className="flex size-8 items-center justify-center rounded-control text-foreground/80 transition-colors duration-320 ease-[cubic-bezier(0.4,0,0.6,1)] hover:text-foreground focus-visible:focus-ring"
            >
                <MagnifyingGlassIcon className="size-4" />
                <span className="sr-only">{t("open")}</span>
            </button>

            {/* the header is sticky, so it holds the panel: absolute and full width right under the bar */}
            <div
                id="site-search"
                data-open={open || undefined}
                data-search-open={open || undefined}
                className={cn(
                    "nav-flyout absolute inset-x-0 top-full max-h-[calc(100dvh-2.75rem)] overflow-y-auto border-b border-foreground/8 bg-background",
                    open ? "visible opacity-100" : "invisible opacity-0",
                )}
            >
                <Command label={t("title")} className="mx-auto max-w-[1024px] px-5 pt-8 pb-14 outline-none sm:px-6">
                    <div {...next()} data-search-input className="flex items-center gap-3">
                        <MagnifyingGlassIcon className="size-5 flex-none text-muted-foreground" />
                        <Command.Input
                            ref={input}
                            value={query}
                            onValueChange={setQuery}
                            onKeyDown={(e) => {
                                if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) setNavigated(true);
                            }}
                            placeholder={t("placeholder")}
                            autoComplete="off"
                            className="h-10 w-full min-w-0 bg-transparent text-2xl font-semibold text-foreground/88 caret-foreground/88 outline-none placeholder:text-muted-foreground/70"
                        />
                    </div>
                    <Command.List className="mt-8 max-w-sm outline-none">
                        <Command.Empty className="text-xs text-muted-foreground">{t("empty")}</Command.Empty>
                        {groups.map((group) => (
                            <Command.Group
                                key={group.heading}
                                heading={<span {...next()} className="block">{group.heading}</span>}
                                className="mb-6 last:mb-0 **:[[cmdk-group-heading]]:mb-2 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:text-muted-foreground"
                            >
                                {group.items.map((entry) => (
                                    <Command.Item
                                        key={entry.label}
                                        value={entry.label}
                                        keywords={entry.keywords ? [entry.keywords] : undefined}
                                        onSelect={entry.run}
                                        {...next()}
                                        className={cn(
                                            // Apple's quick links switch color and fill at once (.02s)
                                            "-mx-3 flex cursor-pointer items-center gap-2.5 rounded-control px-3 py-1.5 text-xs font-semibold text-foreground/88 transition-[color,background-color] duration-20 select-none hover:bg-muted hover:text-foreground",
                                            (query || navigated) && "data-[selected=true]:bg-muted data-[selected=true]:text-foreground",
                                        )}
                                    >
                                        <entry.icon weight={entry.icon === ArrowRightIcon ? "bold" : "regular"} className="size-3.5 flex-none text-muted-foreground" />
                                        <span className="truncate">{entry.label}</span>
                                        {entry.checked && <span aria-hidden className="ml-auto size-1.5 rounded-full bg-foreground/60" />}
                                    </Command.Item>
                                ))}
                            </Command.Group>
                        ))}
                    </Command.List>
                </Command>
            </div>

            {/* the page behind the open panel, dimmed and blurred like under the flyouts */}
            {mounted && createPortal(
                <div
                    aria-hidden
                    data-open={open || undefined}
                    onClick={hide}
                    className={cn(
                        "nav-flyout-scrim fixed inset-0 z-35 bg-black/10 backdrop-blur-xl dark:bg-black/40",
                        open ? "visible opacity-100" : "invisible opacity-0",
                    )}
                />,
                document.body,
            )}

            <ContactDialog open={contactOpen} onOpenChange={setContactOpen} onCloseAutoFocus={(e) => e.preventDefault()} />
        </div>
    );
}
