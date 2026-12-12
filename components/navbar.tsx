import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ListIcon } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import ContactDialog from "@/components/contact-dialog";
import { CommandMenu } from "@/components/command-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { NavFlyout, NavFlyoutBackdrop } from "@/components/nav-flyout";
import { getApps } from "@/lib/apps";
import { getProjects } from "@/lib/projects";
import { config } from "@/config";
import { GITHUB_URL, NAV_ITEMS } from "@/lib/nav";

/** Apple style global nav: thin frosted bar, centered links, search and theme on the right */
export default async function Navbar() {
    const t = await getTranslations("Nav");
    const apps = await getApps();
    const projects = await getProjects();
    const featured = config.projects.featuredProjectsSlugs;
    // Apple's measured link hover: only the color, over .32s
    const link = "text-xs text-foreground/80 transition-colors duration-320 ease-[cubic-bezier(0.4,0,0.6,1)] hover:text-foreground";
    // every item is a full-height flex row, so the plain links and the flyout triggers share one baseline
    const item = "flex h-11 items-center";
    // Apple fades the bar's other items out while the search panel is open
    const fade = "transition-opacity duration-240 ease-[cubic-bezier(0.4,0,0.6,1)] group-has-data-search-open/header:pointer-events-none group-has-data-search-open/header:opacity-0";

    const flyouts = {
        projects: {
            toggle: t("flyout.projects.toggle"),
            primary: {
                heading: t("flyout.projects.explore"),
                links: featured.flatMap((slug) => projects.filter((p) => p.route === slug)).map((p) => ({ label: p.title, href: `/projects/${p.route}` })),
            },
            columns: [
                {
                    heading: t("flyout.projects.others"),
                    links: projects.filter((p) => !featured.includes(p.route)).map((p) => ({ label: p.title, href: `/projects/${p.route}` })),
                },
                {
                    heading: t("flyout.projects.more"),
                    links: [{ label: t("flyout.projects.all"), href: "/projects" }, { label: "GitHub", href: GITHUB_URL, external: true }],
                },
            ],
        },
        apps: {
            toggle: t("flyout.apps.toggle"),
            primary: {
                heading: t("flyout.apps.explore"),
                links: apps.map((a) => ({ label: a.title, href: `/apps/${a.route}`, icon: a.icon })),
            },
            columns: [
                {
                    heading: t("flyout.apps.download"),
                    links: apps.map((a) => ({ label: t("flyout.apps.downloadApp", { title: a.title }), href: `/apps/${a.route}#download` })),
                },
                {
                    heading: t("flyout.apps.more"),
                    links: [{ label: t("flyout.apps.all"), href: "/apps" }, { label: "GitHub", href: GITHUB_URL, external: true }],
                },
            ],
        },
    };

    // the bar turns solid while a flyout or the search is open, so it reads as one panel with it
    return (
        <header className="group/header glass sticky top-0 z-40 border-b border-foreground/8 has-data-flyout-open:bg-background has-data-search-open:bg-background">
            <nav aria-label={t("main")} className="mx-auto flex h-11 max-w-[1024px] items-center justify-between gap-6 px-3 sm:px-4">
                <Link href="/" className="px-2 text-[15px] font-semibold tracking-[-0.01em]">
                    Fabian Kleine
                </Link>

                <ul className={`hidden flex-1 items-center justify-center gap-9 md:flex ${fade}`}>
                    {NAV_ITEMS.map((entry) => entry.key === "projects" || entry.key === "apps" ? (
                        <NavFlyout
                            key={entry.href}
                            id={entry.key}
                            href={entry.href}
                            label={t(entry.key)}
                            linkClassName={link}
                            {...flyouts[entry.key]}
                        />
                    ) : (
                        <li key={entry.href} className={item}>
                            <Link href={entry.href} className={link}>{t(entry.key)}</Link>
                        </li>
                    ))}
                    <li className={item}>
                        <ContactDialog>
                            <button type="button" className={link}>{t("contact")}</button>
                        </ContactDialog>
                    </li>
                </ul>

                <div className="flex items-center">
                    <CommandMenu
                        projects={projects.map(({ title, route, description }) => ({ title, route, description }))}
                        apps={apps.map(({ title, route, description }) => ({ title, route, description }))}
                    />
                    <ThemeToggle className={fade} />
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon-sm" className={`text-foreground/80 md:hidden ${fade}`}>
                                <ListIcon />
                                <span className="sr-only">{t("toggle")}</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="top" className="glass border-none px-8 pt-14 pb-10 shadow-none">
                            <SheetHeader className="sr-only">
                                <SheetTitle>{t("main")}</SheetTitle>
                            </SheetHeader>
                            <ul className="flex flex-col gap-3">
                                {NAV_ITEMS.map((entry) => (
                                    <li key={entry.href}>
                                        <SheetClose asChild>
                                            <Link href={entry.href} className="type-title block py-1">{t(entry.key)}</Link>
                                        </SheetClose>
                                    </li>
                                ))}
                                <li>
                                    <ContactDialog>
                                        <button type="button" className="type-title block py-1 text-left">{t("contact")}</button>
                                    </ContactDialog>
                                </li>
                            </ul>
                        </SheetContent>
                    </Sheet>
                </div>
            </nav>
            <NavFlyoutBackdrop />
        </header>
    );
}
