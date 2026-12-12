"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { create } from "zustand";
import { AppWindowIcon, DesktopIcon, EnvelopeSimpleIcon, FolderIcon, GithubLogoIcon, HouseIcon, MagnifyingGlassIcon, MoonIcon, StarIcon, SunIcon, TranslateIcon, UserIcon } from "@phosphor-icons/react/ssr";

import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import ContactDialog from "@/components/contact-dialog";
import { locales } from "@/i18n/config";
import { setLocale } from "@/i18n/actions";
import { GITHUB_URL } from "@/lib/nav";
import { cn } from "@/lib/utils";

const useCommandMenu = create<{ open: boolean; setOpen: (open: boolean) => void }>((set) => ({
    open: false,
    setOpen: (open) => set({ open }),
}));

/** magnifier in the nav that opens the menu, like Spotlight */
export function CommandMenuTrigger({ className }: { className?: string }) {
    const t = useTranslations("Search");
    const setOpen = useCommandMenu((s) => s.setOpen);

    return (
        <Button variant="ghost" size="icon-sm" className={cn("text-foreground/80 hover:text-foreground", className)} onClick={() => setOpen(true)}>
            <MagnifyingGlassIcon />
            <span className="sr-only">{t("open")}</span>
        </Button>
    );
}

type Entry = { title: string; route: string; description: string };

/** Spotlight style quick navigation: pages, projects, apps, contact, theme and language. Opens with Cmd/Ctrl+K */
export function CommandMenu({ projects, apps }: { projects: Entry[]; apps: Entry[] }) {
    const t = useTranslations("Search");
    const tl = useTranslations("LocaleSwitcher");
    const router = useRouter();
    const locale = useLocale();
    const { setTheme } = useTheme();
    const { open, setOpen } = useCommandMenu();
    const [contactOpen, setContactOpen] = useState(false);
    const [, startTransition] = useTransition();

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen(!useCommandMenu.getState().open);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [setOpen]);

    const run = (action: () => void) => {
        setOpen(false);
        action();
    };

    const pages = [
        { label: t("home"), href: "/", icon: HouseIcon },
        { label: t("projects"), href: "/projects", icon: FolderIcon },
        { label: t("apps"), href: "/apps", icon: AppWindowIcon },
        { label: t("about"), href: "/#about", icon: UserIcon },
        { label: t("expertise"), href: "/#expertise", icon: StarIcon },
    ];

    return (
        <>
            <CommandDialog open={open} onOpenChange={setOpen} title={t("title")} description={t("description")} className="sm:max-w-xl">
                <Command>
                    <CommandInput placeholder={t("placeholder")} />
                    <CommandList>
                        <CommandEmpty>{t("empty")}</CommandEmpty>
                        <CommandGroup heading={t("pages")}>
                            {pages.map((page) => (
                                <CommandItem key={page.href} value={page.label} onSelect={() => run(() => router.push(page.href))}>
                                    <page.icon />
                                    {page.label}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading={t("projectsGroup")}>
                            {projects.map((project) => (
                                <CommandItem
                                    key={project.title}
                                    value={`${project.title} ${project.description}`}
                                    onSelect={() => run(() => router.push(`/projects/${project.route}`))}
                                >
                                    <FolderIcon />
                                    <span className="truncate">{project.title}</span>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading={t("appsGroup")}>
                            {apps.map((app) => (
                                <CommandItem
                                    key={app.route}
                                    value={`${app.title} ${app.description}`}
                                    onSelect={() => run(() => router.push(`/apps/${app.route}`))}
                                >
                                    <AppWindowIcon />
                                    <span className="truncate">{app.title}</span>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading={t("actions")}>
                            <CommandItem value={t("contact")} onSelect={() => run(() => setContactOpen(true))}>
                                <EnvelopeSimpleIcon />
                                {t("contact")}
                            </CommandItem>
                            <CommandItem value="GitHub" onSelect={() => run(() => window.open(GITHUB_URL, "_blank", "noopener,noreferrer"))}>
                                <GithubLogoIcon />
                                GitHub
                            </CommandItem>
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading={t("appearance")}>
                            <CommandItem value={t("light")} onSelect={() => run(() => setTheme("light"))}>
                                <SunIcon />
                                {t("light")}
                            </CommandItem>
                            <CommandItem value={t("dark")} onSelect={() => run(() => setTheme("dark"))}>
                                <MoonIcon />
                                {t("dark")}
                            </CommandItem>
                            <CommandItem value={t("system")} onSelect={() => run(() => setTheme("system"))}>
                                <DesktopIcon />
                                {t("system")}
                            </CommandItem>
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading={tl("label")}>
                            {locales.map((l) => (
                                <CommandItem
                                    key={l}
                                    value={tl(l)}
                                    data-checked={l === locale}
                                    onSelect={() => run(() => startTransition(() => setLocale(l)))}
                                >
                                    <TranslateIcon />
                                    <span lang={l}>{tl(l)}</span>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </CommandDialog>
            <ContactDialog open={contactOpen} onOpenChange={setContactOpen} onCloseAutoFocus={(e) => e.preventDefault()} />
        </>
    );
}
