"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { create } from "zustand";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    Award01Icon,
    ComputerIcon,
    Folder01Icon,
    GithubIcon,
    Home01Icon,
    LanguageSquareIcon,
    Mail01Icon,
    Moon02Icon,
    Search01Icon,
    Sun03Icon,
    UserIcon,
} from "@hugeicons/core-free-icons";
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
            <HugeiconsIcon icon={Search01Icon} strokeWidth={1.75} />
            <span className="sr-only">{t("open")}</span>
        </Button>
    );
}

/** Spotlight style quick navigation: pages, projects, contact, theme and language. Opens with Cmd/Ctrl+K */
export function CommandMenu({ projects }: { projects: { title: string; slug?: string; description: string; demo?: string; github?: string }[] }) {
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

    // projects without a write-up open their demo or source instead
    const openProject = (project: { slug?: string; demo?: string; github?: string }) => {
        if (project.slug) router.push(`/projects/${project.slug}`);
        else if (project.demo ?? project.github) window.open(project.demo ?? project.github, "_blank", "noopener,noreferrer");
    };

    const pages = [
        { label: t("home"), href: "/", icon: Home01Icon },
        { label: t("projects"), href: "/projects", icon: Folder01Icon },
        { label: t("about"), href: "/#about", icon: UserIcon },
        { label: t("awards"), href: "/#awards", icon: Award01Icon },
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
                                    <HugeiconsIcon icon={page.icon} strokeWidth={1.75} />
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
                                    onSelect={() => run(() => openProject(project))}
                                >
                                    <HugeiconsIcon icon={Folder01Icon} strokeWidth={1.75} />
                                    <span className="truncate">{project.title}</span>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading={t("actions")}>
                            <CommandItem value={t("contact")} onSelect={() => run(() => setContactOpen(true))}>
                                <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.75} />
                                {t("contact")}
                            </CommandItem>
                            <CommandItem value="GitHub" onSelect={() => run(() => window.open(GITHUB_URL, "_blank", "noopener,noreferrer"))}>
                                <HugeiconsIcon icon={GithubIcon} strokeWidth={1.75} />
                                GitHub
                            </CommandItem>
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading={t("appearance")}>
                            <CommandItem value={t("light")} onSelect={() => run(() => setTheme("light"))}>
                                <HugeiconsIcon icon={Sun03Icon} strokeWidth={1.75} />
                                {t("light")}
                            </CommandItem>
                            <CommandItem value={t("dark")} onSelect={() => run(() => setTheme("dark"))}>
                                <HugeiconsIcon icon={Moon02Icon} strokeWidth={1.75} />
                                {t("dark")}
                            </CommandItem>
                            <CommandItem value={t("system")} onSelect={() => run(() => setTheme("system"))}>
                                <HugeiconsIcon icon={ComputerIcon} strokeWidth={1.75} />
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
                                    <HugeiconsIcon icon={LanguageSquareIcon} strokeWidth={1.75} />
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
